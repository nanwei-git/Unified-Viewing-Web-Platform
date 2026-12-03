/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 业务服务层：后台管理 CRUD 的字段白名单、必填校验、枚举校验与日期校验
// 输入统一使用 camelCase 字段，审计字段 createdBy / updatedBy 由控制器注入 operator 后写入
const {
  yan_admin_list_alerts: yan_model_list_alerts,
  yan_admin_get_alert: yan_model_get_alert,
  yan_admin_create_alert: yan_model_create_alert,
  yan_admin_update_alert: yan_model_update_alert,
  yan_admin_delete_alert: yan_model_delete_alert,
  yan_admin_list_incidents: yan_model_list_incidents,
  yan_admin_get_incident: yan_model_get_incident,
  yan_admin_create_incident: yan_model_create_incident,
  yan_admin_update_incident: yan_model_update_incident,
  yan_admin_delete_incident: yan_model_delete_incident,
  yan_admin_list_changes: yan_model_list_changes,
  yan_admin_get_change: yan_model_get_change,
  yan_admin_create_change: yan_model_create_change,
  yan_admin_update_change: yan_model_update_change,
  yan_admin_delete_change: yan_model_delete_change
} = require('../models/yan_admin_model');

// 枚举白名单
const yan_severity_values = ['critical', 'warning', 'info'];
const yan_alert_status_values = ['firing', 'resolved', 'suppressed'];
const yan_incident_status_values = ['open', 'diagnosing', 'resolved', 'closed'];
const yan_change_env_values = ['test', 'staging', 'prod'];
const yan_change_status_values = ['draft', 'approved', 'released', 'failed', 'rolled_back'];
const yan_change_risk_values = ['high', 'medium', 'low'];
const yan_change_approval_values = ['pending', 'approved', 'rejected'];

// 统一构造带业务 code 的错误，供控制器映射 HTTP 状态
const yan_create_error = (yan_code, yan_message) => {
  const yan_err = new Error(yan_message);
  yan_err.code = yan_code;
  return yan_err;
};

const yan_invalid = (yan_message) => yan_create_error('YAN_INVALID_INPUT', yan_message);

const yan_has = (yan_source, yan_key) => Object.prototype.hasOwnProperty.call(yan_source, yan_key);

const yan_normalize_string = (yan_value) => (typeof yan_value === 'string' ? yan_value.trim() : '');

// 必填字符串：去首尾空白后校验非空与最大长度
const yan_require_string = (yan_raw, yan_key, yan_label, yan_max_length) => {
  const yan_value = yan_normalize_string(yan_raw[yan_key]);

  if (!yan_value) {
    throw yan_invalid(`${yan_label}不能为空`);
  }

  if (yan_value.length > yan_max_length) {
    throw yan_invalid(`${yan_label}不能超过 ${yan_max_length} 个字符`);
  }

  return yan_value;
};

// 可选字符串：空值归一为 null
const yan_optional_string = (yan_raw, yan_key, yan_label, yan_max_length) => {
  const yan_value = yan_normalize_string(yan_raw[yan_key]);

  if (!yan_value) {
    return null;
  }

  if (yan_value.length > yan_max_length) {
    throw yan_invalid(`${yan_label}不能超过 ${yan_max_length} 个字符`);
  }

  return yan_value;
};

// 长文本：去首尾空白，空值归一为 null
const yan_optional_text = (yan_raw, yan_key) => {
  const yan_value = yan_normalize_string(yan_raw[yan_key]);
  return yan_value ? yan_value : null;
};

// 枚举：未提供时返回默认值；提供时必须在白名单内
const yan_require_enum = (yan_raw, yan_key, yan_label, yan_allowed, yan_default_value) => {
  const yan_value = yan_normalize_string(yan_raw[yan_key]);

  if (!yan_value) {
    if (yan_default_value !== undefined) {
      return yan_default_value;
    }
    throw yan_invalid(`${yan_label}不能为空`);
  }

  if (!yan_allowed.includes(yan_value)) {
    throw yan_invalid(`${yan_label}需为 ${yan_allowed.join('/')} 之一`);
  }

  return yan_value;
};

// 日期格式：YYYY-MM-DD HH:mm 或 YYYY-MM-DD HH:mm:ss
const yan_datetime_pattern = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})(?::(\d{2}))?$/;

const yan_normalize_datetime = (yan_value, yan_label) => {
  if (yan_value === null || yan_value === undefined || yan_value === '') {
    return null;
  }

  if (typeof yan_value !== 'string') {
    throw yan_invalid(`${yan_label}格式应为 YYYY-MM-DD HH:mm 或 YYYY-MM-DD HH:mm:ss`);
  }

  const yan_text = yan_value.trim();
  const yan_parts = yan_text.match(yan_datetime_pattern);

  if (!yan_parts) {
    throw yan_invalid(`${yan_label}格式应为 YYYY-MM-DD HH:mm 或 YYYY-MM-DD HH:mm:ss`);
  }

  // 逐项校验日历合法性，避免 2026-02-31 这类日期被 Date 自动进位
  const yan_year = Number(yan_parts[1]);
  const yan_month = Number(yan_parts[2]);
  const yan_day = Number(yan_parts[3]);
  const yan_hour = Number(yan_parts[4]);
  const yan_minute = Number(yan_parts[5]);
  const yan_second = yan_parts[6] ? Number(yan_parts[6]) : 0;
  const yan_parsed = new Date(Date.UTC(yan_year, yan_month - 1, yan_day, yan_hour, yan_minute, yan_second));

  if (
    yan_year < 1000 ||
    yan_parsed.getUTCFullYear() !== yan_year ||
    yan_parsed.getUTCMonth() !== yan_month - 1 ||
    yan_parsed.getUTCDate() !== yan_day ||
    yan_parsed.getUTCHours() !== yan_hour ||
    yan_parsed.getUTCMinutes() !== yan_minute ||
    yan_parsed.getUTCSeconds() !== yan_second
  ) {
    throw yan_invalid(`${yan_label}不是有效时间`);
  }

  return yan_text;
};

// 必填日期
const yan_require_datetime = (yan_raw, yan_key, yan_label) => {
  const yan_value = yan_normalize_datetime(yan_raw[yan_key], yan_label);

  if (!yan_value) {
    throw yan_invalid(`${yan_label}不能为空`);
  }

  return yan_value;
};

// 可选日期：空值归一为 null
const yan_optional_datetime = (yan_raw, yan_key, yan_label) => {
  return yan_normalize_datetime(yan_raw[yan_key], yan_label);
};

// 可选服务节点ID：空值归一为 null，否则必须为正整数
const yan_normalize_node_id = (yan_value) => {
  if (yan_value === null || yan_value === undefined || yan_value === '') {
    return null;
  }

  const yan_number = Number(yan_value);

  if (!Number.isInteger(yan_number) || yan_number <= 0) {
    throw yan_invalid('服务节点ID需为正整数');
  }

  return yan_number;
};

// 操作人：只接受字符串，最长 64 字符，可空
const yan_resolve_operator = (yan_data) => {
  const yan_operator = yan_normalize_string(yan_data.operator);
  return yan_operator ? yan_operator.slice(0, 64) : null;
};

// 唯一键冲突转换为业务错误，便于控制器返回 409
const yan_is_duplicate_error = (yan_err) => {
  return Boolean(yan_err) && (yan_err.code === 'ER_DUP_ENTRY' || yan_err.errno === 1062);
};

const yan_execute_or_duplicate = async (yan_action, yan_message) => {
  try {
    return await yan_action();
  } catch (yan_err) {
    if (yan_is_duplicate_error(yan_err)) {
      throw yan_create_error('YAN_DUPLICATE', yan_message);
    }
    throw yan_err;
  }
};

// ============================================================
// 告警
// ============================================================

const yan_admin_list_alerts = async (yan_page, yan_page_size, yan_filters = {}) => {
  return yan_model_list_alerts(yan_page, yan_page_size, {
    keyword: yan_normalize_string(yan_filters.keyword),
    severity: yan_normalize_string(yan_filters.severity),
    status: yan_normalize_string(yan_filters.status)
  });
};

const yan_admin_get_alert = async (yan_alert_id) => {
  return yan_model_get_alert(yan_alert_id);
};

const yan_admin_create_alert = async (yan_data = {}) => {
  const yan_operator = yan_resolve_operator(yan_data);
  const yan_payload = {
    code: yan_require_string(yan_data, 'code', '告警编号', 64),
    title: yan_require_string(yan_data, 'title', '告警标题', 200),
    severity: yan_require_enum(yan_data, 'severity', '告警级别', yan_severity_values, 'warning'),
    status: yan_require_enum(yan_data, 'status', '告警状态', yan_alert_status_values, 'firing'),
    source: yan_require_string(yan_data, 'source', '告警来源', 64),
    fingerprint: yan_require_string(yan_data, 'fingerprint', '告警指纹', 128),
    firedAt: yan_require_datetime(yan_data, 'firedAt', '发生时间'),
    resolvedAt: yan_optional_datetime(yan_data, 'resolvedAt', '恢复时间'),
    nodeId: yan_normalize_node_id(yan_data.nodeId),
    createdBy: yan_operator,
    updatedBy: yan_operator
  };

  const yan_alert_id = await yan_execute_or_duplicate(
    () => yan_model_create_alert(yan_payload),
    '告警编号或指纹已存在'
  );

  return yan_model_get_alert(yan_alert_id);
};

const yan_admin_update_alert = async (yan_alert_id, yan_data = {}) => {
  const yan_existing = await yan_model_get_alert(yan_alert_id);

  if (!yan_existing) {
    throw yan_create_error('YAN_NOT_FOUND', '告警不存在');
  }

  const yan_payload = {};

  if (yan_has(yan_data, 'code')) {
    yan_payload.code = yan_require_string(yan_data, 'code', '告警编号', 64);
  }
  if (yan_has(yan_data, 'title')) {
    yan_payload.title = yan_require_string(yan_data, 'title', '告警标题', 200);
  }
  if (yan_has(yan_data, 'severity')) {
    yan_payload.severity = yan_require_enum(yan_data, 'severity', '告警级别', yan_severity_values);
  }
  if (yan_has(yan_data, 'status')) {
    yan_payload.status = yan_require_enum(yan_data, 'status', '告警状态', yan_alert_status_values);
  }
  if (yan_has(yan_data, 'source')) {
    yan_payload.source = yan_require_string(yan_data, 'source', '告警来源', 64);
  }
  if (yan_has(yan_data, 'fingerprint')) {
    yan_payload.fingerprint = yan_require_string(yan_data, 'fingerprint', '告警指纹', 128);
  }
  if (yan_has(yan_data, 'firedAt')) {
    yan_payload.firedAt = yan_require_datetime(yan_data, 'firedAt', '发生时间');
  }
  if (yan_has(yan_data, 'resolvedAt')) {
    yan_payload.resolvedAt = yan_optional_datetime(yan_data, 'resolvedAt', '恢复时间');
  }
  if (yan_has(yan_data, 'nodeId')) {
    yan_payload.nodeId = yan_normalize_node_id(yan_data.nodeId);
  }

  if (Object.keys(yan_payload).length === 0) {
    throw yan_invalid('没有可更新的字段');
  }

  yan_payload.updatedBy = yan_resolve_operator(yan_data);

  await yan_execute_or_duplicate(
    () => yan_model_update_alert(yan_alert_id, yan_payload),
    '告警编号或指纹已存在'
  );

  return yan_model_get_alert(yan_alert_id);
};

const yan_admin_remove_alert = async (yan_alert_id) => {
  const yan_affected = await yan_model_delete_alert(yan_alert_id);

  if (!yan_affected) {
    throw yan_create_error('YAN_NOT_FOUND', '告警不存在');
  }

  return { id: yan_alert_id };
};

// ============================================================
// 故障
// ============================================================

const yan_admin_list_incidents = async (yan_page, yan_page_size, yan_filters = {}) => {
  return yan_model_list_incidents(yan_page, yan_page_size, {
    keyword: yan_normalize_string(yan_filters.keyword),
    severity: yan_normalize_string(yan_filters.severity),
    status: yan_normalize_string(yan_filters.status)
  });
};

const yan_admin_get_incident = async (yan_incident_id) => {
  return yan_model_get_incident(yan_incident_id);
};

const yan_admin_create_incident = async (yan_data = {}) => {
  const yan_operator = yan_resolve_operator(yan_data);
  const yan_payload = {
    code: yan_require_string(yan_data, 'code', '故障编号', 64),
    title: yan_require_string(yan_data, 'title', '故障标题', 200),
    status: yan_require_enum(yan_data, 'status', '故障状态', yan_incident_status_values, 'open'),
    severity: yan_require_enum(yan_data, 'severity', '故障级别', yan_severity_values, 'warning'),
    startedAt: yan_require_datetime(yan_data, 'startedAt', '开始时间'),
    resolvedAt: yan_optional_datetime(yan_data, 'resolvedAt', '恢复时间'),
    rootCauseSummary: yan_optional_text(yan_data, 'rootCauseSummary'),
    nodeId: yan_normalize_node_id(yan_data.nodeId),
    createdBy: yan_operator,
    updatedBy: yan_operator
  };

  const yan_incident_id = await yan_execute_or_duplicate(
    () => yan_model_create_incident(yan_payload),
    '故障编号已存在'
  );

  return yan_model_get_incident(yan_incident_id);
};

const yan_admin_update_incident = async (yan_incident_id, yan_data = {}) => {
  const yan_existing = await yan_model_get_incident(yan_incident_id);

  if (!yan_existing) {
    throw yan_create_error('YAN_NOT_FOUND', '故障不存在');
  }

  const yan_payload = {};

  if (yan_has(yan_data, 'code')) {
    yan_payload.code = yan_require_string(yan_data, 'code', '故障编号', 64);
  }
  if (yan_has(yan_data, 'title')) {
    yan_payload.title = yan_require_string(yan_data, 'title', '故障标题', 200);
  }
  if (yan_has(yan_data, 'status')) {
    yan_payload.status = yan_require_enum(yan_data, 'status', '故障状态', yan_incident_status_values);
  }
  if (yan_has(yan_data, 'severity')) {
    yan_payload.severity = yan_require_enum(yan_data, 'severity', '故障级别', yan_severity_values);
  }
  if (yan_has(yan_data, 'startedAt')) {
    yan_payload.startedAt = yan_require_datetime(yan_data, 'startedAt', '开始时间');
  }
  if (yan_has(yan_data, 'resolvedAt')) {
    yan_payload.resolvedAt = yan_optional_datetime(yan_data, 'resolvedAt', '恢复时间');
  }
  if (yan_has(yan_data, 'rootCauseSummary')) {
    yan_payload.rootCauseSummary = yan_optional_text(yan_data, 'rootCauseSummary');
  }
  if (yan_has(yan_data, 'nodeId')) {
    yan_payload.nodeId = yan_normalize_node_id(yan_data.nodeId);
  }

  if (Object.keys(yan_payload).length === 0) {
    throw yan_invalid('没有可更新的字段');
  }

  yan_payload.updatedBy = yan_resolve_operator(yan_data);

  await yan_execute_or_duplicate(
    () => yan_model_update_incident(yan_incident_id, yan_payload),
    '故障编号已存在'
  );

  return yan_model_get_incident(yan_incident_id);
};

const yan_admin_remove_incident = async (yan_incident_id) => {
  const yan_affected = await yan_model_delete_incident(yan_incident_id);

  if (!yan_affected) {
    throw yan_create_error('YAN_NOT_FOUND', '故障不存在');
  }

  return { id: yan_incident_id };
};

// ============================================================
// 变更
// ============================================================

const yan_admin_list_changes = async (yan_page, yan_page_size, yan_filters = {}) => {
  return yan_model_list_changes(yan_page, yan_page_size, {
    keyword: yan_normalize_string(yan_filters.keyword),
    env: yan_normalize_string(yan_filters.env),
    status: yan_normalize_string(yan_filters.status),
    riskLevel: yan_normalize_string(yan_filters.riskLevel)
  });
};

const yan_admin_get_change = async (yan_change_id) => {
  return yan_model_get_change(yan_change_id);
};

const yan_admin_create_change = async (yan_data = {}) => {
  const yan_operator = yan_resolve_operator(yan_data);
  const yan_payload = {
    code: yan_require_string(yan_data, 'code', '变更编号', 64),
    title: yan_require_string(yan_data, 'title', '变更标题', 200),
    version: yan_require_string(yan_data, 'version', '版本号', 64),
    env: yan_require_enum(yan_data, 'env', '变更环境', yan_change_env_values, 'prod'),
    status: yan_require_enum(yan_data, 'status', '变更状态', yan_change_status_values, 'draft'),
    riskLevel: yan_require_enum(yan_data, 'riskLevel', '风险等级', yan_change_risk_values, 'medium'),
    plannedAt: yan_optional_datetime(yan_data, 'plannedAt', '计划时间'),
    releasedAt: yan_optional_datetime(yan_data, 'releasedAt', '发布时间'),
    rollbackPlan: yan_optional_text(yan_data, 'rollbackPlan'),
    approvalStatus: yan_require_enum(yan_data, 'approvalStatus', '审批状态', yan_change_approval_values, 'pending'),
    createdBy: yan_operator,
    updatedBy: yan_operator
  };

  const yan_change_id = await yan_execute_or_duplicate(
    () => yan_model_create_change(yan_payload),
    '变更编号已存在'
  );

  return yan_model_get_change(yan_change_id);
};

const yan_admin_update_change = async (yan_change_id, yan_data = {}) => {
  const yan_existing = await yan_model_get_change(yan_change_id);

  if (!yan_existing) {
    throw yan_create_error('YAN_NOT_FOUND', '变更不存在');
  }

  const yan_payload = {};

  if (yan_has(yan_data, 'code')) {
    yan_payload.code = yan_require_string(yan_data, 'code', '变更编号', 64);
  }
  if (yan_has(yan_data, 'title')) {
    yan_payload.title = yan_require_string(yan_data, 'title', '变更标题', 200);
  }
  if (yan_has(yan_data, 'version')) {
    yan_payload.version = yan_require_string(yan_data, 'version', '版本号', 64);
  }
  if (yan_has(yan_data, 'env')) {
    yan_payload.env = yan_require_enum(yan_data, 'env', '变更环境', yan_change_env_values);
  }
  if (yan_has(yan_data, 'status')) {
    yan_payload.status = yan_require_enum(yan_data, 'status', '变更状态', yan_change_status_values);
  }
  if (yan_has(yan_data, 'riskLevel')) {
    yan_payload.riskLevel = yan_require_enum(yan_data, 'riskLevel', '风险等级', yan_change_risk_values);
  }
  if (yan_has(yan_data, 'plannedAt')) {
    yan_payload.plannedAt = yan_optional_datetime(yan_data, 'plannedAt', '计划时间');
  }
  if (yan_has(yan_data, 'releasedAt')) {
    yan_payload.releasedAt = yan_optional_datetime(yan_data, 'releasedAt', '发布时间');
  }
  if (yan_has(yan_data, 'rollbackPlan')) {
    yan_payload.rollbackPlan = yan_optional_text(yan_data, 'rollbackPlan');
  }
  if (yan_has(yan_data, 'approvalStatus')) {
    yan_payload.approvalStatus = yan_require_enum(yan_data, 'approvalStatus', '审批状态', yan_change_approval_values);
  }

  if (Object.keys(yan_payload).length === 0) {
    throw yan_invalid('没有可更新的字段');
  }

  yan_payload.updatedBy = yan_resolve_operator(yan_data);

  await yan_execute_or_duplicate(
    () => yan_model_update_change(yan_change_id, yan_payload),
    '变更编号已存在'
  );

  return yan_model_get_change(yan_change_id);
};

const yan_admin_remove_change = async (yan_change_id) => {
  const yan_affected = await yan_model_delete_change(yan_change_id);

  if (!yan_affected) {
    throw yan_create_error('YAN_NOT_FOUND', '变更不存在');
  }

  return { id: yan_change_id };
};

module.exports = {
  yan_admin_list_alerts,
  yan_admin_get_alert,
  yan_admin_create_alert,
  yan_admin_update_alert,
  yan_admin_remove_alert,
  yan_admin_list_incidents,
  yan_admin_get_incident,
  yan_admin_create_incident,
  yan_admin_update_incident,
  yan_admin_remove_incident,
  yan_admin_list_changes,
  yan_admin_get_change,
  yan_admin_create_change,
  yan_admin_update_change,
  yan_admin_remove_change
};
