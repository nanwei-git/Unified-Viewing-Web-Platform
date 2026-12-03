/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 数据访问层：告警智能诊断简报与 Runbook 检索
// 全部使用参数化查询，禁止拼接用户输入
const { yan_query } = require('../config/yan_db');

// JSON 列兼容解析：mysql2 可能返回对象，也可能返回字符串
const yan_parse_json_column = (yan_value, yan_fallback) => {
  if (yan_value === undefined || yan_value === null) {
    return yan_fallback;
  }

  if (typeof yan_value === 'string') {
    try {
      return JSON.parse(yan_value);
    } catch (yan_err) {
      return yan_fallback;
    }
  }

  return yan_value;
};

// 写入一条简报记录，返回自增主键
const yan_insert_ai_summary = async ({
  alertId,
  summary,
  possibleCauses,
  suggestedActions,
  humanReviewRequired,
  status,
  modelName,
  createdBy
}) => {
  const yan_result = await yan_query(
    `INSERT INTO yan_alert_ai_summary
       (yan_alert_id, yan_summary, yan_possible_causes, yan_suggested_actions,
        yan_human_review_required, yan_status, yan_model_name, yan_created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      alertId,
      summary || null,
      JSON.stringify(Array.isArray(possibleCauses) ? possibleCauses : []),
      JSON.stringify(Array.isArray(suggestedActions) ? suggestedActions : []),
      humanReviewRequired ? 1 : 0,
      status || 'success',
      modelName || null,
      createdBy || null
    ]
  );

  return yan_result.insertId;
};

// 查询某条告警最近一次简报，无记录返回 null
const yan_select_latest_ai_summary = async (yan_alert_id) => {
  const yan_rows = await yan_query(
    `SELECT yan_summary_id AS id,
            yan_alert_id AS alertId,
            yan_summary AS summary,
            yan_possible_causes AS possibleCauses,
            yan_suggested_actions AS suggestedActions,
            yan_human_review_required AS humanReviewRequired,
            yan_status AS status,
            yan_model_name AS modelName,
            DATE_FORMAT(yan_created_at, '%Y-%m-%d %H:%i:%s') AS createdAt
       FROM yan_alert_ai_summary
      WHERE yan_alert_id = ?
      ORDER BY yan_created_at DESC, yan_summary_id DESC
      LIMIT 1`,
    [yan_alert_id]
  );

  if (yan_rows.length === 0) {
    return null;
  }

  const yan_row = yan_rows[0];

  return {
    id: yan_row.id,
    alertId: yan_row.alertId,
    summary: yan_row.summary,
    possibleCauses: yan_parse_json_column(yan_row.possibleCauses, []),
    suggestedActions: yan_parse_json_column(yan_row.suggestedActions, []),
    humanReviewRequired: Boolean(yan_row.humanReviewRequired),
    status: yan_row.status,
    modelName: yan_row.modelName,
    createdAt: yan_row.createdAt
  };
};

// 按关键字匹配 Runbook：标题、标签、正文任一命中
const yan_select_runbooks = async (yan_keyword, yan_limit = 5) => {
  const yan_like = `%${yan_keyword || ''}%`;
  const yan_limit_value = Math.max(parseInt(yan_limit, 10) || 5, 1);

  return yan_query(
    `SELECT yan_knowledge_id AS id,
            yan_title AS title,
            LEFT(yan_content, 200) AS summary
       FROM yan_knowledge
      WHERE yan_category = 'runbook'
        AND (yan_title LIKE ? OR yan_tags LIKE ? OR yan_content LIKE ?)
      ORDER BY yan_updated_at DESC, yan_knowledge_id DESC
      LIMIT ?`,
    [yan_like, yan_like, yan_like, yan_limit_value]
  );
};

module.exports = {
  yan_insert_ai_summary,
  yan_select_latest_ai_summary,
  yan_select_runbooks
};
