/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 数据访问层：告警与变更 / 故障 / 拓扑的关联评分所需基础数据
// 全部使用参数化查询，禁止拼接用户输入
const { yan_query } = require('../config/yan_db');

// 读取告警简要信息，供评分服务定位时间基准与拓扑起点
const yan_select_alert_brief = async (yan_alert_id) => {
  const yan_rows = await yan_query(
    `SELECT a.yan_alert_id AS id,
            a.yan_alert_code AS code,
            a.yan_title AS title,
            a.yan_severity AS severity,
            a.yan_status AS status,
            a.yan_source AS source,
            DATE_FORMAT(a.yan_fired_at, '%Y-%m-%d %H:%i:%s') AS firedAt,
            a.yan_node_id AS nodeId
       FROM yan_alert a
      WHERE a.yan_alert_id = ?`,
    [yan_alert_id]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

// 时间窗内的候选变更：以实际发布时间优先，未发布则取计划时间
const yan_select_candidate_changes = async (yan_from_time, yan_to_time) => {
  return yan_query(
    `SELECT c.yan_change_id AS id,
            c.yan_change_code AS code,
            c.yan_title AS title,
            c.yan_version AS version,
            c.yan_env AS env,
            c.yan_status AS status,
            c.yan_risk_level AS riskLevel,
            DATE_FORMAT(COALESCE(c.yan_released_at, c.yan_planned_at), '%Y-%m-%d %H:%i:%s') AS happenedAt
       FROM yan_change c
      WHERE COALESCE(c.yan_released_at, c.yan_planned_at) BETWEEN ? AND ?
      ORDER BY COALESCE(c.yan_released_at, c.yan_planned_at) ASC, c.yan_change_id ASC`,
    [yan_from_time, yan_to_time]
  );
};

// 时间窗内的候选故障
const yan_select_candidate_incidents = async (yan_from_time, yan_to_time) => {
  return yan_query(
    `SELECT i.yan_incident_id AS id,
            i.yan_incident_code AS code,
            i.yan_title AS title,
            i.yan_severity AS severity,
            i.yan_status AS status,
            i.yan_root_cause_summary AS rootCauseSummary,
            DATE_FORMAT(i.yan_started_at, '%Y-%m-%d %H:%i:%s') AS happenedAt,
            i.yan_node_id AS nodeId
       FROM yan_incident i
      WHERE i.yan_started_at BETWEEN ? AND ?
      ORDER BY i.yan_started_at ASC, i.yan_incident_id ASC`,
    [yan_from_time, yan_to_time]
  );
};

// 变更受影响节点：用于计算变更的拓扑亲和度
const yan_select_change_node_ids = async (yan_change_ids) => {
  if (!yan_change_ids || yan_change_ids.length === 0) {
    return [];
  }

  const yan_placeholders = yan_change_ids.map(() => '?').join(', ');

  return yan_query(
    `SELECT r.yan_change_id AS changeId,
            r.yan_node_id AS nodeId
       FROM yan_change_node_rel r
      WHERE r.yan_change_id IN (${yan_placeholders})`,
    [...yan_change_ids]
  );
};

// 故障节点：自身节点优先，为空时回退到关联告警的全部节点
const yan_select_incident_node_ids = async (yan_incident_ids) => {
  if (!yan_incident_ids || yan_incident_ids.length === 0) {
    return [];
  }

  const yan_placeholders = yan_incident_ids.map(() => '?').join(', ');

  return yan_query(
    `SELECT i.yan_incident_id AS incidentId,
            i.yan_node_id AS nodeId
       FROM yan_incident i
      WHERE i.yan_incident_id IN (${yan_placeholders})
        AND i.yan_node_id IS NOT NULL
      UNION
     SELECT r.yan_incident_id AS incidentId,
            a.yan_node_id AS nodeId
       FROM yan_alert_incident_rel r
       JOIN yan_alert a ON a.yan_alert_id = r.yan_alert_id
       JOIN yan_incident i ON i.yan_incident_id = r.yan_incident_id
      WHERE r.yan_incident_id IN (${yan_placeholders})
        AND i.yan_node_id IS NULL
        AND a.yan_node_id IS NOT NULL`,
    [...yan_incident_ids, ...yan_incident_ids]
  );
};

// 全部服务依赖边，用于构造无向邻接表并做 BFS
const yan_select_dependency_edges = async () => {
  return yan_query(
    `SELECT d.yan_upstream_node_id AS upstreamId,
            d.yan_downstream_node_id AS downstreamId
       FROM yan_service_dependency d`
  );
};

module.exports = {
  yan_select_alert_brief,
  yan_select_candidate_changes,
  yan_select_candidate_incidents,
  yan_select_change_node_ids,
  yan_select_incident_node_ids,
  yan_select_dependency_edges
};
