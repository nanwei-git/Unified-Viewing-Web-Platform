/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 数据访问层：后台管理 CRUD（告警 / 故障 / 变更），全部使用参数化查询
// 列表返回 { list, total }，字段统一使用 camelCase 别名
const { yan_query } = require('../config/yan_db');

// 追加可选等值过滤条件
const yan_push_equal = (yan_where, yan_params, yan_column, yan_value) => {
  if (yan_value) {
    yan_where.push(`${yan_column} = ?`);
    yan_params.push(yan_value);
  }
};

// 生成 WHERE 片段
const yan_where_sql = (yan_where) => (yan_where.length > 0 ? `WHERE ${yan_where.join(' AND ')}` : '');

// 按字段映射生成 UPDATE 的 SET 片段，列名来自固定白名单，不接受外部列名
const yan_build_update = (yan_field_map, yan_data) => {
  const yan_sets = [];
  const yan_params = [];

  Object.keys(yan_field_map).forEach((yan_key) => {
    if (Object.prototype.hasOwnProperty.call(yan_data, yan_key)) {
      yan_sets.push(`${yan_field_map[yan_key]} = ?`);
      yan_params.push(yan_data[yan_key]);
    }
  });

  return { yan_sets, yan_params };
};

// ============================================================
// 告警
// ============================================================

const yan_alert_list_columns = `a.yan_alert_id AS id,
       a.yan_alert_code AS code,
       a.yan_title AS title,
       a.yan_severity AS severity,
       a.yan_status AS status,
       a.yan_source AS source,
       a.yan_fingerprint AS fingerprint,
       DATE_FORMAT(a.yan_fired_at, '%Y-%m-%d %H:%i:%s') AS firedAt,
       DATE_FORMAT(a.yan_resolved_at, '%Y-%m-%d %H:%i:%s') AS resolvedAt,
       a.yan_node_id AS nodeId`;

const yan_alert_detail_columns = `${yan_alert_list_columns},
       a.yan_created_by AS createdBy,
       DATE_FORMAT(a.yan_created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
       a.yan_updated_by AS updatedBy,
       DATE_FORMAT(a.yan_updated_at, '%Y-%m-%d %H:%i:%s') AS updatedAt`;

const yan_alert_update_map = {
  code: 'yan_alert_code',
  title: 'yan_title',
  severity: 'yan_severity',
  status: 'yan_status',
  source: 'yan_source',
  fingerprint: 'yan_fingerprint',
  firedAt: 'yan_fired_at',
  resolvedAt: 'yan_resolved_at',
  nodeId: 'yan_node_id'
};

const yan_admin_list_alerts = async (yan_page, yan_page_size, yan_filters = {}) => {
  const yan_offset = (yan_page - 1) * yan_page_size;
  const yan_where = [];
  const yan_params = [];

  if (yan_filters.keyword) {
    yan_where.push('(a.yan_title LIKE ? OR a.yan_alert_code LIKE ? OR a.yan_source LIKE ?)');
    yan_params.push(`%${yan_filters.keyword}%`, `%${yan_filters.keyword}%`, `%${yan_filters.keyword}%`);
  }

  yan_push_equal(yan_where, yan_params, 'a.yan_severity', yan_filters.severity);
  yan_push_equal(yan_where, yan_params, 'a.yan_status', yan_filters.status);

  const yan_filter = yan_where_sql(yan_where);

  const yan_rows = await yan_query(
    `SELECT ${yan_alert_list_columns}
       FROM yan_alert a
       ${yan_filter}
      ORDER BY a.yan_fired_at DESC, a.yan_alert_id DESC
      LIMIT ? OFFSET ?`,
    [...yan_params, yan_page_size, yan_offset]
  );

  const yan_total_rows = await yan_query(
    `SELECT COUNT(*) AS total FROM yan_alert a ${yan_filter}`,
    yan_params
  );

  return {
    list: yan_rows,
    total: yan_total_rows.length > 0 ? yan_total_rows[0].total : 0
  };
};

const yan_admin_get_alert = async (yan_alert_id) => {
  const yan_rows = await yan_query(
    `SELECT ${yan_alert_detail_columns}
       FROM yan_alert a
      WHERE a.yan_alert_id = ?`,
    [yan_alert_id]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

const yan_admin_create_alert = async (yan_data) => {
  const yan_result = await yan_query(
    `INSERT INTO yan_alert
      (yan_alert_code, yan_title, yan_severity, yan_status, yan_source, yan_fingerprint,
       yan_fired_at, yan_resolved_at, yan_node_id, yan_created_by, yan_updated_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      yan_data.code,
      yan_data.title,
      yan_data.severity,
      yan_data.status,
      yan_data.source,
      yan_data.fingerprint,
      yan_data.firedAt,
      yan_data.resolvedAt,
      yan_data.nodeId,
      yan_data.createdBy,
      yan_data.updatedBy
    ]
  );

  return yan_result.insertId;
};

const yan_admin_update_alert = async (yan_alert_id, yan_data) => {
  const { yan_sets, yan_params } = yan_build_update(yan_alert_update_map, yan_data);

  yan_sets.push('yan_updated_by = ?');
  yan_params.push(yan_data.updatedBy || null);
  yan_params.push(yan_alert_id);

  await yan_query(`UPDATE yan_alert SET ${yan_sets.join(', ')} WHERE yan_alert_id = ?`, yan_params);
};

const yan_admin_delete_alert = async (yan_alert_id) => {
  const yan_result = await yan_query('DELETE FROM yan_alert WHERE yan_alert_id = ?', [yan_alert_id]);
  return yan_result.affectedRows;
};

// ============================================================
// 故障
// ============================================================

const yan_incident_list_columns = `i.yan_incident_id AS id,
       i.yan_incident_code AS code,
       i.yan_title AS title,
       i.yan_status AS status,
       i.yan_severity AS severity,
       DATE_FORMAT(i.yan_started_at, '%Y-%m-%d %H:%i:%s') AS startedAt,
       DATE_FORMAT(i.yan_resolved_at, '%Y-%m-%d %H:%i:%s') AS resolvedAt,
       i.yan_root_cause_summary AS rootCauseSummary,
       i.yan_node_id AS nodeId`;

const yan_incident_detail_columns = `${yan_incident_list_columns},
       i.yan_created_by AS createdBy,
       DATE_FORMAT(i.yan_created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
       i.yan_updated_by AS updatedBy,
       DATE_FORMAT(i.yan_updated_at, '%Y-%m-%d %H:%i:%s') AS updatedAt`;

const yan_incident_update_map = {
  code: 'yan_incident_code',
  title: 'yan_title',
  status: 'yan_status',
  severity: 'yan_severity',
  startedAt: 'yan_started_at',
  resolvedAt: 'yan_resolved_at',
  rootCauseSummary: 'yan_root_cause_summary',
  nodeId: 'yan_node_id'
};

const yan_admin_list_incidents = async (yan_page, yan_page_size, yan_filters = {}) => {
  const yan_offset = (yan_page - 1) * yan_page_size;
  const yan_where = [];
  const yan_params = [];

  if (yan_filters.keyword) {
    yan_where.push('(i.yan_title LIKE ? OR i.yan_incident_code LIKE ?)');
    yan_params.push(`%${yan_filters.keyword}%`, `%${yan_filters.keyword}%`);
  }

  yan_push_equal(yan_where, yan_params, 'i.yan_severity', yan_filters.severity);
  yan_push_equal(yan_where, yan_params, 'i.yan_status', yan_filters.status);

  const yan_filter = yan_where_sql(yan_where);

  const yan_rows = await yan_query(
    `SELECT ${yan_incident_list_columns}
       FROM yan_incident i
       ${yan_filter}
      ORDER BY i.yan_started_at DESC, i.yan_incident_id DESC
      LIMIT ? OFFSET ?`,
    [...yan_params, yan_page_size, yan_offset]
  );

  const yan_total_rows = await yan_query(
    `SELECT COUNT(*) AS total FROM yan_incident i ${yan_filter}`,
    yan_params
  );

  return {
    list: yan_rows,
    total: yan_total_rows.length > 0 ? yan_total_rows[0].total : 0
  };
};

const yan_admin_get_incident = async (yan_incident_id) => {
  const yan_rows = await yan_query(
    `SELECT ${yan_incident_detail_columns}
       FROM yan_incident i
      WHERE i.yan_incident_id = ?`,
    [yan_incident_id]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

const yan_admin_create_incident = async (yan_data) => {
  const yan_result = await yan_query(
    `INSERT INTO yan_incident
      (yan_incident_code, yan_title, yan_status, yan_severity, yan_started_at, yan_resolved_at,
       yan_root_cause_summary, yan_node_id, yan_created_by, yan_updated_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      yan_data.code,
      yan_data.title,
      yan_data.status,
      yan_data.severity,
      yan_data.startedAt,
      yan_data.resolvedAt,
      yan_data.rootCauseSummary,
      yan_data.nodeId,
      yan_data.createdBy,
      yan_data.updatedBy
    ]
  );

  return yan_result.insertId;
};

const yan_admin_update_incident = async (yan_incident_id, yan_data) => {
  const { yan_sets, yan_params } = yan_build_update(yan_incident_update_map, yan_data);

  yan_sets.push('yan_updated_by = ?');
  yan_params.push(yan_data.updatedBy || null);
  yan_params.push(yan_incident_id);

  await yan_query(`UPDATE yan_incident SET ${yan_sets.join(', ')} WHERE yan_incident_id = ?`, yan_params);
};

const yan_admin_delete_incident = async (yan_incident_id) => {
  const yan_result = await yan_query('DELETE FROM yan_incident WHERE yan_incident_id = ?', [yan_incident_id]);
  return yan_result.affectedRows;
};

// ============================================================
// 变更
// ============================================================

const yan_change_list_columns = `c.yan_change_id AS id,
       c.yan_change_code AS code,
       c.yan_title AS title,
       c.yan_version AS version,
       c.yan_env AS env,
       c.yan_status AS status,
       c.yan_risk_level AS riskLevel,
       DATE_FORMAT(c.yan_planned_at, '%Y-%m-%d %H:%i:%s') AS plannedAt,
       DATE_FORMAT(c.yan_released_at, '%Y-%m-%d %H:%i:%s') AS releasedAt,
       c.yan_rollback_plan AS rollbackPlan,
       c.yan_approval_status AS approvalStatus`;

const yan_change_detail_columns = `${yan_change_list_columns},
       c.yan_created_by AS createdBy,
       DATE_FORMAT(c.yan_created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
       c.yan_updated_by AS updatedBy,
       DATE_FORMAT(c.yan_updated_at, '%Y-%m-%d %H:%i:%s') AS updatedAt`;

const yan_change_update_map = {
  code: 'yan_change_code',
  title: 'yan_title',
  version: 'yan_version',
  env: 'yan_env',
  status: 'yan_status',
  riskLevel: 'yan_risk_level',
  plannedAt: 'yan_planned_at',
  releasedAt: 'yan_released_at',
  rollbackPlan: 'yan_rollback_plan',
  approvalStatus: 'yan_approval_status'
};

const yan_admin_list_changes = async (yan_page, yan_page_size, yan_filters = {}) => {
  const yan_offset = (yan_page - 1) * yan_page_size;
  const yan_where = [];
  const yan_params = [];

  if (yan_filters.keyword) {
    yan_where.push('(c.yan_title LIKE ? OR c.yan_change_code LIKE ? OR c.yan_version LIKE ?)');
    yan_params.push(`%${yan_filters.keyword}%`, `%${yan_filters.keyword}%`, `%${yan_filters.keyword}%`);
  }

  yan_push_equal(yan_where, yan_params, 'c.yan_env', yan_filters.env);
  yan_push_equal(yan_where, yan_params, 'c.yan_status', yan_filters.status);
  yan_push_equal(yan_where, yan_params, 'c.yan_risk_level', yan_filters.riskLevel);

  const yan_filter = yan_where_sql(yan_where);

  const yan_rows = await yan_query(
    `SELECT ${yan_change_list_columns}
       FROM yan_change c
       ${yan_filter}
      ORDER BY COALESCE(c.yan_released_at, c.yan_planned_at) DESC, c.yan_change_id DESC
      LIMIT ? OFFSET ?`,
    [...yan_params, yan_page_size, yan_offset]
  );

  const yan_total_rows = await yan_query(
    `SELECT COUNT(*) AS total FROM yan_change c ${yan_filter}`,
    yan_params
  );

  return {
    list: yan_rows,
    total: yan_total_rows.length > 0 ? yan_total_rows[0].total : 0
  };
};

const yan_admin_get_change = async (yan_change_id) => {
  const yan_rows = await yan_query(
    `SELECT ${yan_change_detail_columns}
       FROM yan_change c
      WHERE c.yan_change_id = ?`,
    [yan_change_id]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

const yan_admin_create_change = async (yan_data) => {
  const yan_result = await yan_query(
    `INSERT INTO yan_change
      (yan_change_code, yan_title, yan_version, yan_env, yan_status, yan_risk_level,
       yan_planned_at, yan_released_at, yan_rollback_plan, yan_approval_status,
       yan_created_by, yan_updated_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      yan_data.code,
      yan_data.title,
      yan_data.version,
      yan_data.env,
      yan_data.status,
      yan_data.riskLevel,
      yan_data.plannedAt,
      yan_data.releasedAt,
      yan_data.rollbackPlan,
      yan_data.approvalStatus,
      yan_data.createdBy,
      yan_data.updatedBy
    ]
  );

  return yan_result.insertId;
};

const yan_admin_update_change = async (yan_change_id, yan_data) => {
  const { yan_sets, yan_params } = yan_build_update(yan_change_update_map, yan_data);

  yan_sets.push('yan_updated_by = ?');
  yan_params.push(yan_data.updatedBy || null);
  yan_params.push(yan_change_id);

  await yan_query(`UPDATE yan_change SET ${yan_sets.join(', ')} WHERE yan_change_id = ?`, yan_params);
};

const yan_admin_delete_change = async (yan_change_id) => {
  const yan_result = await yan_query('DELETE FROM yan_change WHERE yan_change_id = ?', [yan_change_id]);
  return yan_result.affectedRows;
};

module.exports = {
  yan_admin_list_alerts,
  yan_admin_get_alert,
  yan_admin_create_alert,
  yan_admin_update_alert,
  yan_admin_delete_alert,
  yan_admin_list_incidents,
  yan_admin_get_incident,
  yan_admin_create_incident,
  yan_admin_update_incident,
  yan_admin_delete_incident,
  yan_admin_list_changes,
  yan_admin_get_change,
  yan_admin_create_change,
  yan_admin_update_change,
  yan_admin_delete_change
};
