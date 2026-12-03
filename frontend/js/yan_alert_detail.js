/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 告警详情：告警信息、证据引用、关联故障与关联变更
// 追加算法推荐关联与智能诊断简报：证据由关联算法筛选，模型只做归纳

let yan_alert_fingerprint = '';
let yan_alert_ai_loading = false;

const YAN_AI_EMPTY_HTML = '<div class="yan-empty-box">点击生成，获取结构化诊断简报</div>';

const YAN_AI_CONFIDENCE_META = {
  high: { text: '高置信', className: 'is-danger' },
  medium: { text: '中置信', className: 'is-warning' },
  low: { text: '低置信', className: 'is-success' }
};

const yan_alert_detail_refs = (yan_target_id, yan_list, yan_icon) => {
  const yan_target = document.getElementById(yan_target_id);

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">暂无引用记录</div>';
    return;
  }

  yan_target.innerHTML = yan_list
    .map(
      (yan_item) => `
      <div class="yan-ref-item">
        <i class="yan-icon ${yan_icon}"></i>
        <div class="yan-ref-main">
          <strong>${yan_escape_html(yan_item.label || '未命名引用')}</strong>
          <code>${yan_escape_html(yan_item.ref || '-')}</code>
        </div>
        <button class="yan-copy" type="button" data-copy="${yan_escape_html(yan_item.ref || '')}">复制</button>
      </div>`
    )
    .join('');
};

const yan_alert_detail_incidents = (yan_list) => {
  const yan_target = document.getElementById('yan-related-incidents');

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">暂未关联故障</div>';
    return;
  }

  yan_target.innerHTML = `<div class="yan-link-list">${yan_list
    .map(
      (yan_item) => `
      <a class="yan-link-row" href="./yan_incident_detail.html?id=${yan_item.id}">
        ${yan_severity_html(yan_item.severity)}
        <span class="yan-link-row-title">${yan_escape_html(yan_item.title)}</span>
        <span class="yan-tag">${yan_escape_html(yan_rel_type_text[yan_item.relType] || yan_item.relType)}</span>
        ${yan_status_html(yan_item.status)}
      </a>`
    )
    .join('')}</div>`;
};

const yan_alert_detail_changes = (yan_list) => {
  const yan_target = document.getElementById('yan-related-changes');

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">暂未关联变更</div>';
    return;
  }

  yan_target.innerHTML = `<div class="yan-link-list">${yan_list
    .map(
      (yan_item) => `
      <a class="yan-link-row" href="./yan_change_detail.html?id=${yan_item.id}">
        <span class="yan-link-row-title">${yan_escape_html(yan_item.title)}</span>
        <span class="yan-tag">${yan_escape_html(yan_item.version)}</span>
        ${yan_env_html(yan_item.env)}
        ${yan_risk_html(yan_item.riskLevel)}
        ${yan_status_html(yan_item.status)}
      </a>`
    )
    .join('')}</div>`;
};

// ============================================================
// 算法推荐关联
// ============================================================

const yan_score_text = (yan_value) => {
  const yan_number = Number(yan_value);

  return Number.isFinite(yan_number) ? yan_number.toFixed(2) : '0.00';
};

// 评分条：宽度取 totalScore * 100%，单色系统蓝，不加发光
const yan_score_bar_html = (yan_score) => {
  const yan_number = Number(yan_score);
  const yan_ratio = Number.isFinite(yan_number) ? Math.max(0, Math.min(1, yan_number)) : 0;

  return `<div class="yan-score-track"><span class="yan-score-fill" style="width: ${(yan_ratio * 100).toFixed(0)}%"></span></div>`;
};

const yan_algo_meta_html = (yan_item) => {
  const yan_delta_minutes = Math.round(Math.abs(Number(yan_item.deltaMinutes) || 0));

  return `<div class="yan-algo-meta">
      <span><i class="yan-icon yan_clock"></i>时间差 ${yan_delta_minutes} 分钟</span>
      <span><i class="yan-icon yan_topology"></i>拓扑亲和 ${yan_score_text(yan_item.topologyScore)}</span>
      <span><i class="yan-icon yan_chart-bar"></i>综合评分 ${yan_score_text(yan_item.totalScore)}</span>
    </div>`;
};

const yan_algo_changes_html = (yan_list) => {
  if (!Array.isArray(yan_list) || yan_list.length === 0) {
    return '<div class="yan-empty-box">暂无算法推荐关联</div>';
  }

  return yan_list
    .map(
      (yan_item) => `
      <a class="yan-algo-item" href="./yan_change_detail.html?id=${encodeURIComponent(String(yan_item.id || ''))}">
        <div class="yan-algo-item-head">
          <span class="yan-algo-title">${yan_escape_html(yan_item.title || '未命名变更')}</span>
          ${yan_item.version ? `<span class="yan-tag">${yan_escape_html(yan_item.version)}</span>` : ''}
          ${yan_env_html(yan_item.env)}
          ${yan_risk_html(yan_item.riskLevel)}
          ${yan_status_html(yan_item.status)}
        </div>
        ${yan_algo_meta_html(yan_item)}
        ${yan_score_bar_html(yan_item.totalScore)}
      </a>`
    )
    .join('');
};

const yan_algo_incidents_html = (yan_list) => {
  if (!Array.isArray(yan_list) || yan_list.length === 0) {
    return '<div class="yan-empty-box">暂无算法推荐关联</div>';
  }

  return yan_list
    .map(
      (yan_item) => `
      <a class="yan-algo-item" href="./yan_incident_detail.html?id=${encodeURIComponent(String(yan_item.id || ''))}">
        <div class="yan-algo-item-head">
          <span class="yan-algo-title">${yan_escape_html(yan_item.title || '未命名故障')}</span>
          ${yan_severity_html(yan_item.severity)}
          ${yan_status_html(yan_item.status)}
        </div>
        ${yan_algo_meta_html(yan_item)}
        ${yan_score_bar_html(yan_item.totalScore)}
      </a>`
    )
    .join('');
};

const yan_load_alert_correlations = async (yan_alert_id) => {
  const yan_changes_target = document.getElementById('yan-algo-changes');
  const yan_incidents_target = document.getElementById('yan-algo-incidents');
  const yan_hint = document.getElementById('yan-algo-hint');

  if (!yan_changes_target || !yan_incidents_target) {
    return;
  }

  yan_changes_target.innerHTML = '<div class="yan-empty-box">加载中...</div>';
  yan_incidents_target.innerHTML = '<div class="yan-empty-box">加载中...</div>';

  if (yan_hint) {
    yan_hint.hidden = true;
    yan_hint.innerHTML = '';
  }

  const yan_result = await yan_request(`/api/alerts/${yan_alert_id}/correlations`);

  if (yan_result.code !== 0 || !yan_result.data) {
    const yan_error_html = `<div class="yan-alert is-error is-show">算法推荐关联加载失败：${yan_escape_html(
      yan_result.msg || '未知错误'
    )}</div>`;

    yan_changes_target.innerHTML = yan_error_html;
    yan_incidents_target.innerHTML = yan_error_html;
    console.error('[算法推荐关联加载失败]', yan_result.msg);
    return;
  }

  const yan_data = yan_result.data;

  if (yan_hint && yan_data.hasStrongEvidence === false) {
    yan_hint.hidden = false;
    yan_hint.innerHTML = '<div class="yan-alert is-info is-show">未发现强关联证据</div>';
  }

  yan_changes_target.innerHTML = yan_algo_changes_html(yan_data.changes);
  yan_incidents_target.innerHTML = yan_algo_incidents_html(yan_data.incidents);
};

// ============================================================
// 智能诊断简报
// ============================================================

const yan_ai_status_tags_html = (yan_data) => {
  const yan_tags = [];

  if (yan_data.status === 'fallback') {
    yan_tags.push('<span class="yan-tag is-warning">已降级为纯文本摘要</span>');
  }

  if (yan_data.human_review_required) {
    yan_tags.push('<span class="yan-tag is-danger">需人工复核</span>');
  }

  return yan_tags.length > 0 ? `<div class="yan-ai-tags">${yan_tags.join('')}</div>` : '';
};

const yan_ai_causes_html = (yan_list) => {
  if (!Array.isArray(yan_list) || yan_list.length === 0) {
    return '<div class="yan-empty-box">未给出可能原因</div>';
  }

  return `<ul class="yan-ai-causes">${yan_list
    .map((yan_item) => {
      const yan_meta = YAN_AI_CONFIDENCE_META[yan_item.confidence] || {
        text: yan_item.confidence || '未知',
        className: ''
      };
      const yan_evidence = yan_item.evidence
        ? `<div class="yan-ai-evidence">依据：${yan_escape_html(yan_item.evidence)}</div>`
        : '';

      return `
      <li class="yan-ai-cause">
        <div class="yan-ai-cause-head">
          <span class="yan-ai-cause-text">${yan_escape_html(yan_item.cause || '未给出原因')}</span>
          <span class="yan-tag ${yan_meta.className}">${yan_escape_html(yan_meta.text)}</span>
        </div>
        ${yan_evidence}
      </li>`;
    })
    .join('')}</ul>`;
};

const yan_ai_actions_html = (yan_list) => {
  if (!Array.isArray(yan_list) || yan_list.length === 0) {
    return '<div class="yan-empty-box">未给出建议动作</div>';
  }

  return `<ol class="yan-ai-actions">${yan_list
    .map((yan_item) => `<li>${yan_escape_html(yan_item)}</li>`)
    .join('')}</ol>`;
};

// 模型输出一律先 yan_escape_html 再拼接 innerHTML
const yan_render_ai_summary = (yan_data) => {
  const yan_target = document.getElementById('yan-ai-summary');

  if (!yan_target) {
    return;
  }

  if (!yan_data) {
    yan_target.innerHTML = YAN_AI_EMPTY_HTML;
    return;
  }

  const yan_summary = yan_data.summary
    ? `<p class="yan-ai-summary-text">${yan_escape_html(yan_data.summary)}</p>`
    : '<div class="yan-empty-box">未给出诊断摘要</div>';
  const yan_foot_parts = [];

  if (yan_data.model) {
    yan_foot_parts.push(`模型：${yan_escape_html(yan_data.model)}`);
  }

  if (yan_data.generatedAt) {
    yan_foot_parts.push(`生成时间：${yan_escape_html(yan_format_datetime(yan_data.generatedAt))}`);
  }

  const yan_foot = yan_foot_parts.length > 0 ? `<div class="yan-ai-foot">${yan_foot_parts.join(' · ')}</div>` : '';

  yan_target.innerHTML = `
    ${yan_ai_status_tags_html(yan_data)}
    ${yan_summary}
    <div class="yan-ai-block">
      <div class="yan-ai-block-title"><i class="yan-icon is-sm yan_bx-brain"></i>可能原因</div>
      ${yan_ai_causes_html(yan_data.possible_causes)}
    </div>
    <div class="yan-ai-block">
      <div class="yan-ai-block-title"><i class="yan-icon is-sm yan_check"></i>建议动作</div>
      ${yan_ai_actions_html(yan_data.suggested_actions)}
    </div>
    ${yan_foot}`;
};

// 匿名访问 AI 简报接口会被拒绝，此处统一判断 401
const yan_ai_is_unauthorized = (yan_result) => {
  return yan_result.httpStatus === 401 || yan_result.code === 401;
};

// 登录提示：带上当前页地址，登录后可回到本告警详情
const yan_ai_login_prompt_html = (yan_alert_id) => {
  const yan_redirect = encodeURIComponent(`yan_alert_detail.html?id=${yan_alert_id}`);

  return `<div class="yan-alert is-info is-show">登录后可查看与生成诊断简报
      <a class="yan-link-action" href="./yan_login.html?redirect=${yan_redirect}">前往登录</a>
    </div>`;
};

const yan_load_ai_summary = async (yan_alert_id) => {
  const yan_target = document.getElementById('yan-ai-summary');

  if (!yan_target || yan_alert_ai_loading) {
    return;
  }

  const yan_result = await yan_request(`/api/alerts/${yan_alert_id}/ai-summary`);

  if (yan_ai_is_unauthorized(yan_result)) {
    console.error('[智能诊断简报加载失败] 未登录');
    yan_target.innerHTML = yan_ai_login_prompt_html(yan_alert_id);
    return;
  }

  if (yan_result.code !== 0) {
    console.error('[智能诊断简报加载失败]', yan_result.msg);
    yan_target.innerHTML = `<div class="yan-alert is-error is-show">智能诊断简报加载失败：${yan_escape_html(
      yan_result.msg || '未知错误'
    )}</div>`;
    return;
  }

  if (!yan_result.data) {
    yan_target.innerHTML = YAN_AI_EMPTY_HTML;
    return;
  }

  yan_render_ai_summary(yan_result.data);
};

const yan_generate_ai_summary = async (yan_alert_id, yan_refresh) => {
  const yan_button = document.getElementById('yan-ai-generate');
  const yan_target = document.getElementById('yan-ai-summary');

  if (!yan_target || yan_alert_ai_loading) {
    return;
  }

  // 未登录直接提示，不发起必然 401 的请求
  if (typeof yan_is_logged_in !== 'function' || !yan_is_logged_in()) {
    yan_target.innerHTML = yan_ai_login_prompt_html(yan_alert_id);
    return;
  }

  yan_alert_ai_loading = true;

  if (yan_button) {
    yan_button.disabled = true;
  }

  yan_target.innerHTML = '<div class="yan-empty-box">模型生成中...</div>';

  const yan_result = await yan_request(`/api/alerts/${yan_alert_id}/ai-summary`, {
    method: 'POST',
    body: { refresh: yan_refresh === true }
  });

  yan_alert_ai_loading = false;

  if (yan_button) {
    yan_button.disabled = false;
  }

  if (yan_ai_is_unauthorized(yan_result)) {
    console.error('[智能诊断简报生成失败] 未登录');
    yan_target.innerHTML = yan_ai_login_prompt_html(yan_alert_id);
    return;
  }

  if (yan_result.httpStatus === 503 || yan_result.code === 503) {
    yan_target.innerHTML =
      '<div class="yan-alert is-error is-show">大模型服务未配置，请在 backend/.env 配置 LLM_API_KEY</div>';
    return;
  }

  if (yan_result.code !== 0 || !yan_result.data) {
    console.error('[智能诊断简报生成失败]', yan_result.msg);
    yan_target.innerHTML = `<div class="yan-alert is-error is-show">${yan_escape_html(
      yan_result.msg || '智能诊断简报生成失败'
    )}</div>`;
    return;
  }

  yan_render_ai_summary(yan_result.data);
};

const yan_load_alert_detail = async () => {
  const yan_alert = document.getElementById('yan-detail-alert');
  const yan_alert_id = parseInt(yan_read_url_param('id'), 10);

  if (!yan_alert_id || yan_alert_id <= 0) {
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '缺少有效的告警 ID，请从告警中心进入详情页';
    document.getElementById('yan-detail-title').textContent = '未找到告警';
    return;
  }

  const yan_result = await yan_request(`/api/alerts/${yan_alert_id}`);

  if (yan_result.code !== 0) {
    console.error('[告警详情加载失败]', yan_result.msg);
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '告警详情加载失败：' + yan_result.msg;
    document.getElementById('yan-detail-title').textContent = '未找到告警';
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  const yan_data = yan_result.data;
  yan_alert_fingerprint = yan_data.fingerprint || '';

  document.getElementById('yan-detail-title').textContent = yan_data.title;
  document.getElementById('yan-detail-severity').innerHTML = yan_severity_html(yan_data.severity);
  document.getElementById('yan-detail-status').innerHTML = yan_status_html(yan_data.status);
  document.getElementById('yan-detail-code').textContent = yan_data.code;

  document.getElementById('yan-detail-kv').innerHTML = `
    <dt>告警编号</dt><dd class="yan-mono">${yan_escape_html(yan_data.code)}</dd>
    <dt>来源系统</dt><dd>${yan_escape_html(yan_data.source)}</dd>
    <dt>发生时间</dt><dd>${yan_format_datetime(yan_data.firedAt)}</dd>
    <dt>恢复时间</dt><dd>${yan_format_datetime(yan_data.resolvedAt)}</dd>
    <dt>幂等指纹</dt><dd class="yan-mono">${yan_escape_html(yan_data.fingerprint)}</dd>`;

  yan_alert_detail_refs('yan-evidence-logs', yan_data.evidence.logs, 'yan_Report');
  yan_alert_detail_refs('yan-evidence-metrics', yan_data.evidence.metrics, 'yan_chart-bar');
  yan_alert_detail_incidents(yan_data.relatedIncidents);
  yan_alert_detail_changes(yan_data.relatedChanges);

  await Promise.all([yan_load_alert_correlations(yan_alert_id), yan_load_ai_summary(yan_alert_id)]);

  yan_shell_mark_updated();
};

const yan_alert_detail_init = () => {
  document.getElementById('yan-copy-fingerprint').addEventListener('click', async () => {
    const yan_alert = document.getElementById('yan-detail-alert');

    if (!yan_alert_fingerprint) {
      yan_alert.className = 'yan-alert is-show is-info';
      yan_alert.textContent = '当前告警没有可复制的指纹';
      return;
    }

    const yan_ok = await yan_copy_text(yan_alert_fingerprint);

    yan_alert.className = `yan-alert is-show ${yan_ok ? 'is-success' : 'is-error'}`;
    yan_alert.textContent = yan_ok ? '告警指纹已复制到剪贴板' : '复制失败，请手动选择指纹复制';
  });

  document.getElementById('yan-ai-generate').addEventListener('click', () => {
    const yan_alert_id = parseInt(yan_read_url_param('id'), 10);

    if (!yan_alert_id || yan_alert_id <= 0) {
      document.getElementById('yan-ai-summary').innerHTML =
        '<div class="yan-alert is-error is-show">缺少有效的告警 ID，无法生成诊断简报</div>';
      return;
    }

    yan_generate_ai_summary(yan_alert_id, true);
  });

  document.addEventListener('click', async (yan_event) => {
    const yan_button = yan_event.target.closest('[data-copy]');

    if (!yan_button) {
      return;
    }

    const yan_ok = await yan_copy_text(yan_button.dataset.copy);
    const yan_old_text = yan_button.textContent;

    yan_button.textContent = yan_ok ? '已复制' : '复制失败';
    window.setTimeout(() => {
      yan_button.textContent = yan_old_text;
    }, 1500);
  });

  window.yan_page_refresh = yan_load_alert_detail;
  yan_load_alert_detail();
};

document.addEventListener('DOMContentLoaded', yan_alert_detail_init);
