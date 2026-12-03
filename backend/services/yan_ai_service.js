/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 业务服务层：告警智能诊断简报（LLM）
// 证据由确定性关联算法与 Runbook 检索给出，模型只负责归纳解释，避免编造
const { yan_select_alert_detail } = require('../models/yan_ops_model');
const {
  yan_insert_ai_summary,
  yan_select_latest_ai_summary,
  yan_select_runbooks
} = require('../models/yan_ai_model');
const { yan_call_llm, yan_llm_is_configured } = require('./yan_llm_client');
const { rankCandidates } = require('./yan_correlation_service');

// 最近简报复用窗口：5 分钟
const YAN_SUMMARY_CACHE_MS = 5 * 60 * 1000;
// 降级摘要最大长度
const YAN_FALLBACK_SUMMARY_MAX = 2000;
// 允许的置信度取值
const YAN_CONFIDENCE_LEVELS = ['high', 'medium', 'low'];

// 系统提示词：限定角色与输出格式
const YAN_SYSTEM_PROMPT = [
  '你是一名电信研发运维诊断助手。',
  '你只能依据用户提供的结构化证据进行归纳和解释，不得编造证据中未出现的信息。',
  '所有结论必须能对应到提供的告警、关联变更、关联故障或 Runbook 内容。',
  '只输出一个 JSON 对象，不要输出 Markdown 代码围栏、解释性前后缀或多余文本。'
].join('');

// 构造带业务错误码的 Error，便于控制器区分 503 与 404
const yan_create_error = (yan_message, yan_code) => {
  const yan_err = new Error(yan_message);
  yan_err.code = yan_code;

  return yan_err;
};

// 缺失字段统一显示为「未知」，避免提示词出现 undefined
const yan_display = (yan_value) => {
  if (yan_value === undefined || yan_value === null || yan_value === '') {
    return '未知';
  }

  return String(yan_value);
};

// 时间差展示为整数分钟
const yan_display_minutes = (yan_value) => {
  const yan_number = Number(yan_value);

  if (!Number.isFinite(yan_number)) {
    return '未知';
  }

  return `${Math.round(yan_number)} 分钟`;
};

// 评分保留两位小数
const yan_display_score = (yan_value) => {
  const yan_number = Number(yan_value);

  if (!Number.isFinite(yan_number)) {
    return '未知';
  }

  return yan_number.toFixed(2);
};

// 取第一个存在的字段值，兼容不同命名风格
const yan_pick = (yan_item, yan_keys) => {
  for (const yan_key of yan_keys) {
    if (yan_item && yan_item[yan_key] !== undefined && yan_item[yan_key] !== null) {
      return yan_item[yan_key];
    }
  }

  return undefined;
};

// Top 3 关联变更：标题、风险等级、时间差、评分
const yan_format_changes = (yan_changes) => {
  if (!Array.isArray(yan_changes) || yan_changes.length === 0) {
    return '无';
  }

  return yan_changes
    .slice(0, 3)
    .map((yan_item, yan_index) => {
      const yan_title = yan_display(yan_item.title);
      const yan_risk = yan_display(yan_pick(yan_item, ['riskLevel', 'risk_level']));
      const yan_time_diff = yan_display_minutes(
        yan_pick(yan_item, ['deltaMinutes', 'timeDiffMinutes', 'time_diff_minutes'])
      );
      const yan_score = yan_display_score(yan_pick(yan_item, ['totalScore', 'total_score']));

      return `${yan_index + 1}. 标题：${yan_title}；风险等级：${yan_risk}；时间差：${yan_time_diff}；评分：${yan_score}`;
    })
    .join('\n');
};

// Top 3 关联故障：标题、根因摘要、时间邻近度、评分
const yan_format_incidents = (yan_incidents) => {
  if (!Array.isArray(yan_incidents) || yan_incidents.length === 0) {
    return '无';
  }

  return yan_incidents
    .slice(0, 3)
    .map((yan_item, yan_index) => {
      const yan_title = yan_display(yan_item.title);
      const yan_root_cause = yan_display(yan_pick(yan_item, ['rootCauseSummary', 'root_cause_summary']));
      const yan_time_score = yan_display_score(yan_pick(yan_item, ['timeScore', 'time_score']));
      const yan_score = yan_display_score(yan_pick(yan_item, ['totalScore', 'total_score']));

      return `${yan_index + 1}. 标题：${yan_title}；根因摘要：${yan_root_cause}；时间邻近度：${yan_time_score}；评分：${yan_score}`;
    })
    .join('\n');
};

// 匹配到的 Runbook：标题与摘要
const yan_format_runbooks = (yan_runbooks) => {
  if (!Array.isArray(yan_runbooks) || yan_runbooks.length === 0) {
    return '无';
  }

  return yan_runbooks
    .slice(0, 5)
    .map((yan_item, yan_index) => `${yan_index + 1}. 标题：${yan_display(yan_item.title)}；摘要：${yan_display(yan_item.summary)}`)
    .join('\n');
};

// 组装用户消息：结构化证据 + 输出约定
const yan_build_user_prompt = ({ alert, changes, incidents, runbooks, hasStrongEvidence }) => {
  const yan_output_shape = {
    summary: '不超过 300 字的诊断摘要',
    possible_causes: [
      { cause: '可能原因', confidence: 'high | medium | low', evidence: '引用的证据' }
    ],
    suggested_actions: ['可执行的处置动作'],
    human_review_required: true
  };

  return [
    '以下是本次告警的结构化证据：',
    '',
    '【告警信息】',
    `- 标题：${yan_display(alert.title)}`,
    `- 级别：${yan_display(alert.severity)}`,
    `- 发生时间：${yan_display(alert.firedAt)}`,
    `- 来源系统：${yan_display(alert.source)}`,
    '',
    '【Top 3 关联变更】',
    yan_format_changes(changes),
    '',
    '【Top 3 关联故障】',
    yan_format_incidents(incidents),
    '',
    '【匹配到的 Runbook】',
    yan_format_runbooks(runbooks),
    '',
    `【关联证据强度】${hasStrongEvidence ? '存在强关联证据。' : '未发现强关联证据。'}`,
    '',
    '请严格按以下 JSON 结构输出：',
    JSON.stringify(yan_output_shape, null, 2),
    '',
    '要求：',
    '1. possible_causes 的 confidence 只能是 high、medium、low；',
    '2. summary 与每一条可能原因都必须引用上述证据，禁止编造；',
    '3. 若证据不足，请如实说明并建议人工复核；',
    '4. 只输出 JSON，不要输出 ```json 围栏。'
  ].join('\n');
};

// 构建提示词：告警详情 + 算法 Top3 关联 + Runbook
// 告警不存在时返回 null，由调用方决定错误语义
const yan_build_prompt = async (yan_alert_id) => {
  const yan_alert = await yan_select_alert_detail(yan_alert_id);

  if (!yan_alert) {
    return null;
  }

  const yan_correlation = await rankCandidates(yan_alert_id);
  const yan_changes = yan_correlation && Array.isArray(yan_correlation.changes)
    ? yan_correlation.changes
    : [];
  const yan_incidents = yan_correlation && Array.isArray(yan_correlation.incidents)
    ? yan_correlation.incidents
    : [];
  const yan_has_strong_evidence = Boolean(yan_correlation && yan_correlation.hasStrongEvidence);
  const yan_runbooks = await yan_select_runbooks(yan_alert.title, 3);

  const yan_messages = [
    { role: 'system', content: YAN_SYSTEM_PROMPT },
    {
      role: 'user',
      content: yan_build_user_prompt({
        alert: yan_alert,
        changes: yan_changes,
        incidents: yan_incidents,
        runbooks: yan_runbooks,
        hasStrongEvidence: yan_has_strong_evidence
      })
    }
  ];

  return { alert: yan_alert, messages: yan_messages };
};

// 去除 ```json 围栏，兼容模型输出习惯
const yan_strip_json_fence = (yan_text) => {
  const yan_value = String(yan_text || '').trim();
  const yan_match = yan_value.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);

  return yan_match ? yan_match[1].trim() : yan_value;
};

// 校验可能原因：必须是数组，且每项含合法 cause 与 confidence
const yan_normalize_causes = (yan_list) => {
  if (!Array.isArray(yan_list)) {
    return null;
  }

  const yan_causes = [];

  for (const yan_item of yan_list) {
    if (!yan_item || typeof yan_item !== 'object') {
      return null;
    }

    const yan_cause = typeof yan_item.cause === 'string' ? yan_item.cause.trim() : '';
    const yan_confidence = typeof yan_item.confidence === 'string'
      ? yan_item.confidence.trim().toLowerCase()
      : '';
    const yan_evidence = yan_item.evidence === undefined || yan_item.evidence === null
      ? ''
      : String(yan_item.evidence).trim();

    if (!yan_cause || !YAN_CONFIDENCE_LEVELS.includes(yan_confidence)) {
      return null;
    }

    yan_causes.push({ cause: yan_cause, confidence: yan_confidence, evidence: yan_evidence });
  }

  return yan_causes;
};

// 校验建议动作：必须是字符串数组
const yan_normalize_actions = (yan_list) => {
  if (!Array.isArray(yan_list)) {
    return null;
  }

  const yan_actions = [];

  for (const yan_item of yan_list) {
    if (typeof yan_item !== 'string' || !yan_item.trim()) {
      return null;
    }

    yan_actions.push(yan_item.trim());
  }

  return yan_actions;
};

// 解析并校验模型 JSON；任一字段类型不符返回 null，进入降级
const yan_parse_model_output = (yan_raw_content) => {
  try {
    const yan_payload = JSON.parse(yan_strip_json_fence(yan_raw_content));
    const yan_summary = typeof yan_payload.summary === 'string' ? yan_payload.summary.trim() : '';
    const yan_possible_causes = yan_normalize_causes(yan_payload.possible_causes);
    const yan_suggested_actions = yan_normalize_actions(yan_payload.suggested_actions);
    const yan_human_review_required = yan_payload.human_review_required;

    if (
      !yan_summary ||
      !yan_possible_causes ||
      !yan_suggested_actions ||
      typeof yan_human_review_required !== 'boolean'
    ) {
      return null;
    }

    return {
      summary: yan_summary,
      possible_causes: yan_possible_causes,
      suggested_actions: yan_suggested_actions,
      human_review_required: yan_human_review_required,
      status: 'success'
    };
  } catch (yan_err) {
    return null;
  }
};

// 降级输出：纯文本摘要，强制人工复核
const yan_build_fallback_output = (yan_raw_content) => ({
  summary: String(yan_raw_content || '').trim().slice(0, YAN_FALLBACK_SUMMARY_MAX),
  possible_causes: [],
  suggested_actions: [],
  human_review_required: true,
  status: 'fallback'
});

// 生成当前时间字符串，格式 YYYY-MM-DD HH:mm:ss
const yan_format_now = () => {
  const yan_now = new Date();
  const yan_pad = (yan_value) => String(yan_value).padStart(2, '0');

  return [
    `${yan_now.getFullYear()}-${yan_pad(yan_now.getMonth() + 1)}-${yan_pad(yan_now.getDate())}`,
    `${yan_pad(yan_now.getHours())}:${yan_pad(yan_now.getMinutes())}:${yan_pad(yan_now.getSeconds())}`
  ].join(' ');
};

// 判断最近一条简报是否仍在 5 分钟复用窗口内
const yan_is_fresh = (yan_record) => {
  if (!yan_record || !yan_record.createdAt) {
    return false;
  }

  const yan_created_time = new Date(String(yan_record.createdAt).replace(' ', 'T')).getTime();

  if (!Number.isFinite(yan_created_time)) {
    return false;
  }

  return Date.now() - yan_created_time < YAN_SUMMARY_CACHE_MS;
};

// 数据库记录 → 接口返回结构（JSON 字段使用 snake_case）
const yan_to_result = (yan_record) => ({
  summary: yan_record.summary || '',
  possible_causes: Array.isArray(yan_record.possibleCauses) ? yan_record.possibleCauses : [],
  suggested_actions: Array.isArray(yan_record.suggestedActions) ? yan_record.suggestedActions : [],
  human_review_required: Boolean(yan_record.humanReviewRequired),
  status: yan_record.status || 'success',
  model: yan_record.modelName || null,
  generatedAt: yan_record.createdAt || null
});

// 生成简报：未要求 refresh 时优先复用 5 分钟内的最近结果
const yan_generate_summary = async (yan_alert_id, yan_created_by = 'anonymous', yan_refresh = false) => {
  if (!yan_llm_is_configured()) {
    throw yan_create_error('大模型服务未配置', 'YAN_LLM_NOT_CONFIGURED');
  }

  if (!yan_refresh) {
    const yan_latest = await yan_select_latest_ai_summary(yan_alert_id);

    if (yan_latest && yan_is_fresh(yan_latest)) {
      return yan_to_result(yan_latest);
    }
  }

  const yan_prompt = await yan_build_prompt(yan_alert_id);

  if (!yan_prompt) {
    throw yan_create_error('告警不存在', 'YAN_ALERT_NOT_FOUND');
  }

  const yan_llm_result = await yan_call_llm(yan_prompt.messages);
  const yan_parsed = yan_parse_model_output(yan_llm_result.content);
  const yan_output = yan_parsed || yan_build_fallback_output(yan_llm_result.content);
  const yan_model = yan_llm_result.model || process.env.LLM_MODEL || 'deepseek-chat';

  await yan_insert_ai_summary({
    alertId: yan_alert_id,
    summary: yan_output.summary,
    possibleCauses: yan_output.possible_causes,
    suggestedActions: yan_output.suggested_actions,
    humanReviewRequired: yan_output.human_review_required,
    status: yan_output.status,
    modelName: yan_model,
    createdBy: yan_created_by
  });

  return {
    summary: yan_output.summary,
    possible_causes: yan_output.possible_causes,
    suggested_actions: yan_output.suggested_actions,
    human_review_required: yan_output.human_review_required,
    status: yan_output.status,
    model: yan_model,
    generatedAt: yan_format_now()
  };
};

// 查询最近一条简报，无记录返回 null
const yan_get_summary = async (yan_alert_id) => {
  const yan_latest = await yan_select_latest_ai_summary(yan_alert_id);

  return yan_latest ? yan_to_result(yan_latest) : null;
};

module.exports = {
  yan_build_prompt,
  yan_generate_summary,
  yan_get_summary
};
