/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 数据访问层：运维支撑域（总览、告警、故障、变更、Agent、会话、知识库、拓扑）
// 全部使用参数化查询，禁止拼接用户输入
const { yan_query } = require('../config/yan_db');

// 把可选的等值过滤条件追加到 WHERE 片段
const yan_push_equal = (yan_where, yan_params, yan_column, yan_value) => {
  if (yan_value) {
    yan_where.push(`${yan_column} = ?`);
    yan_params.push(yan_value);
  }
};

// 把可选的时间范围条件追加到 WHERE 片段
const yan_push_range = (yan_where, yan_params, yan_column, yan_start, yan_end) => {
  if (yan_start) {
    yan_where.push(`${yan_column} >= ?`);
    yan_params.push(yan_start);
  }

  if (yan_end) {
    yan_where.push(`${yan_column} <= ?`);
    yan_params.push(yan_end);
  }
};

// 生成 WHERE 关键字，保持调用方 SQL 可读
const yan_where_sql = (yan_where) => (yan_where.length > 0 ? `WHERE ${yan_where.join(' AND ')}` : '');

// ============================================================
// 总览
// ============================================================

const yan_select_overview_metrics = async () => {
  const yan_rows = await yan_query(
    `SELECT
       (SELECT COUNT(*) FROM yan_alert WHERE yan_fired_at >= CURDATE()) AS todayAlerts,
       (SELECT COUNT(*) FROM yan_alert
         WHERE yan_fired_at >= CURDATE() - INTERVAL 1 DAY AND yan_fired_at < CURDATE()) AS yesterdayAlerts,
       (SELECT COUNT(*) FROM yan_incident WHERE yan_status IN ('open', 'diagnosing')) AS activeIncidents,
       (SELECT COUNT(*) FROM yan_incident WHERE yan_started_at >= NOW() - INTERVAL 24 HOUR) AS newIncidents,
       (SELECT COUNT(*) FROM yan_incident
         WHERE yan_started_at >= NOW() - INTERVAL 48 HOUR
           AND yan_started_at < NOW() - INTERVAL 24 HOUR) AS prevIncidents,
       (SELECT COUNT(*) FROM yan_change WHERE yan_released_at >= NOW() - INTERVAL 7 DAY) AS recentChanges,
       (SELECT COUNT(*) FROM yan_change
         WHERE yan_released_at >= NOW() - INTERVAL 14 DAY
           AND yan_released_at < NOW() - INTERVAL 7 DAY) AS prevChanges,
       (SELECT COUNT(*) FROM yan_agent WHERE yan_status = 'active') AS activeAgents,
       (SELECT COUNT(*) FROM yan_session WHERE yan_status = 'running') AS runningSessions`
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

const yan_select_recent_alerts = async (yan_limit) => {
  return yan_query(
    `SELECT a.yan_alert_id AS id,
            a.yan_alert_code AS code,
            a.yan_title AS title,
            a.yan_severity AS severity,
            a.yan_status AS status,
            a.yan_source AS source,
            DATE_FORMAT(a.yan_fired_at, '%Y-%m-%d %H:%i:%s') AS firedAt
       FROM yan_alert a
      ORDER BY a.yan_fired_at DESC, a.yan_alert_id DESC
      LIMIT ?`,
    [yan_limit]
  );
};

const yan_select_active_incidents = async (yan_limit) => {
  return yan_query(
    `SELECT i.yan_incident_id AS id,
            i.yan_incident_code AS code,
            i.yan_title AS title,
            i.yan_status AS status,
            i.yan_severity AS severity,
            DATE_FORMAT(i.yan_started_at, '%Y-%m-%d %H:%i:%s') AS startedAt,
            TIMESTAMPDIFF(MINUTE, i.yan_started_at, COALESCE(i.yan_resolved_at, NOW())) AS durationMinutes
       FROM yan_incident i
      WHERE i.yan_status IN ('open', 'diagnosing')
      ORDER BY FIELD(i.yan_severity, 'critical', 'warning', 'info'), i.yan_started_at DESC
      LIMIT ?`,
    [yan_limit]
  );
};

const yan_select_recent_changes = async (yan_limit) => {
  return yan_query(
    `SELECT c.yan_change_id AS id,
            c.yan_change_code AS code,
            c.yan_title AS title,
            c.yan_version AS version,
            c.yan_env AS env,
            c.yan_status AS status,
            c.yan_risk_level AS riskLevel,
            DATE_FORMAT(c.yan_planned_at, '%Y-%m-%d %H:%i:%s') AS plannedAt,
            DATE_FORMAT(c.yan_released_at, '%Y-%m-%d %H:%i:%s') AS releasedAt
       FROM yan_change c
      ORDER BY COALESCE(c.yan_released_at, c.yan_planned_at) DESC, c.yan_change_id DESC
      LIMIT ?`,
    [yan_limit]
  );
};

// ============================================================
// 导航汇总：顶栏铃铛与侧边栏角标
// ============================================================

const yan_select_nav_summary = async () => {
  const yan_rows = await yan_query(
    `SELECT
       (SELECT COUNT(*) FROM yan_alert WHERE yan_status = 'firing') AS firingAlerts,
       (SELECT COUNT(*) FROM yan_alert WHERE yan_status = 'firing' AND yan_severity = 'critical') AS criticalAlerts,
       (SELECT COUNT(*) FROM yan_incident WHERE yan_status IN ('open', 'diagnosing')) AS activeIncidents`
  );

  return yan_rows.length > 0 ? yan_rows[0] : { firingAlerts: 0, criticalAlerts: 0, activeIncidents: 0 };
};

// ============================================================
// 告警
// ============================================================

const yan_select_alert_list = async (yan_page, yan_page_size, yan_keyword, yan_severity, yan_status, yan_start, yan_end, yan_incident_id) => {
  const yan_offset = (yan_page - 1) * yan_page_size;
  const yan_where = [];
  const yan_params = [];

  if (yan_keyword) {
    yan_where.push('(a.yan_title LIKE ? OR a.yan_alert_code LIKE ? OR a.yan_source LIKE ?)');
    yan_params.push(`%${yan_keyword}%`, `%${yan_keyword}%`, `%${yan_keyword}%`);
  }

  yan_push_equal(yan_where, yan_params, 'a.yan_severity', yan_severity);
  yan_push_equal(yan_where, yan_params, 'a.yan_status', yan_status);
  yan_push_range(yan_where, yan_params, 'a.yan_fired_at', yan_start, yan_end);

  if (yan_incident_id) {
    yan_where.push(
      'EXISTS (SELECT 1 FROM yan_alert_incident_rel air WHERE air.yan_alert_id = a.yan_alert_id AND air.yan_incident_id = ?)'
    );
    yan_params.push(yan_incident_id);
  }

  const yan_filter = yan_where_sql(yan_where);

  const yan_rows = await yan_query(
    `SELECT a.yan_alert_id AS id,
            a.yan_alert_code AS code,
            a.yan_title AS title,
            a.yan_severity AS severity,
            a.yan_status AS status,
            a.yan_source AS source,
            DATE_FORMAT(a.yan_fired_at, '%Y-%m-%d %H:%i:%s') AS firedAt,
            DATE_FORMAT(a.yan_resolved_at, '%Y-%m-%d %H:%i:%s') AS resolvedAt,
            (SELECT COUNT(*) FROM yan_alert_incident_rel r
              WHERE r.yan_alert_id = a.yan_alert_id) AS incidentCount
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

const yan_select_alert_detail = async (yan_alert_id) => {
  const yan_rows = await yan_query(
    `SELECT a.yan_alert_id AS id,
            a.yan_alert_code AS code,
            a.yan_title AS title,
            a.yan_severity AS severity,
            a.yan_status AS status,
            a.yan_source AS source,
            a.yan_fingerprint AS fingerprint,
            DATE_FORMAT(a.yan_fired_at, '%Y-%m-%d %H:%i:%s') AS firedAt,
            DATE_FORMAT(a.yan_resolved_at, '%Y-%m-%d %H:%i:%s') AS resolvedAt,
            a.yan_detail_json AS detailJson
       FROM yan_alert a
      WHERE a.yan_alert_id = ?`,
    [yan_alert_id]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

const yan_select_alert_incidents = async (yan_alert_id) => {
  return yan_query(
    `SELECT i.yan_incident_id AS id,
            i.yan_incident_code AS code,
            i.yan_title AS title,
            i.yan_status AS status,
            i.yan_severity AS severity,
            DATE_FORMAT(i.yan_started_at, '%Y-%m-%d %H:%i:%s') AS startedAt,
            r.yan_rel_type AS relType
       FROM yan_alert_incident_rel r
       JOIN yan_incident i ON r.yan_incident_id = i.yan_incident_id
      WHERE r.yan_alert_id = ?
      ORDER BY i.yan_started_at DESC`,
    [yan_alert_id]
  );
};

const yan_select_alert_changes = async (yan_alert_id) => {
  return yan_query(
    `SELECT c.yan_change_id AS id,
            c.yan_change_code AS code,
            c.yan_title AS title,
            c.yan_version AS version,
            c.yan_env AS env,
            c.yan_status AS status,
            c.yan_risk_level AS riskLevel,
            DATE_FORMAT(c.yan_planned_at, '%Y-%m-%d %H:%i:%s') AS plannedAt,
            DATE_FORMAT(c.yan_released_at, '%Y-%m-%d %H:%i:%s') AS releasedAt,
            r.yan_rel_type AS relType
       FROM yan_change_alert_rel r
       JOIN yan_change c ON r.yan_change_id = c.yan_change_id
      WHERE r.yan_alert_id = ?
      ORDER BY c.yan_planned_at DESC`,
    [yan_alert_id]
  );
};

// ============================================================
// 故障
// ============================================================

const yan_select_incident_list = async (yan_page, yan_page_size, yan_keyword, yan_severity, yan_status, yan_start, yan_end) => {
  const yan_offset = (yan_page - 1) * yan_page_size;
  const yan_where = [];
  const yan_params = [];

  if (yan_keyword) {
    yan_where.push('(i.yan_title LIKE ? OR i.yan_incident_code LIKE ?)');
    yan_params.push(`%${yan_keyword}%`, `%${yan_keyword}%`);
  }

  yan_push_equal(yan_where, yan_params, 'i.yan_severity', yan_severity);
  yan_push_equal(yan_where, yan_params, 'i.yan_status', yan_status);
  yan_push_range(yan_where, yan_params, 'i.yan_started_at', yan_start, yan_end);

  const yan_filter = yan_where_sql(yan_where);

  const yan_rows = await yan_query(
    `SELECT i.yan_incident_id AS id,
            i.yan_incident_code AS code,
            i.yan_title AS title,
            i.yan_severity AS severity,
            i.yan_status AS status,
            DATE_FORMAT(i.yan_started_at, '%Y-%m-%d %H:%i:%s') AS startedAt,
            DATE_FORMAT(i.yan_resolved_at, '%Y-%m-%d %H:%i:%s') AS resolvedAt,
            TIMESTAMPDIFF(MINUTE, i.yan_started_at, COALESCE(i.yan_resolved_at, NOW())) AS durationMinutes,
            (SELECT COUNT(*) FROM yan_alert_incident_rel r
              WHERE r.yan_incident_id = i.yan_incident_id) AS alertCount
       FROM yan_incident i
       ${yan_filter}
      ORDER BY FIELD(i.yan_status, 'open', 'diagnosing', 'resolved', 'closed'), i.yan_started_at DESC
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

const yan_select_incident_detail = async (yan_incident_id) => {
  const yan_rows = await yan_query(
    `SELECT i.yan_incident_id AS id,
            i.yan_incident_code AS code,
            i.yan_title AS title,
            i.yan_status AS status,
            i.yan_severity AS severity,
            DATE_FORMAT(i.yan_started_at, '%Y-%m-%d %H:%i:%s') AS startedAt,
            DATE_FORMAT(i.yan_resolved_at, '%Y-%m-%d %H:%i:%s') AS resolvedAt,
            TIMESTAMPDIFF(MINUTE, i.yan_started_at, COALESCE(i.yan_resolved_at, NOW())) AS durationMinutes,
            i.yan_root_cause_summary AS rootCauseSummary,
            (SELECT COUNT(*) FROM yan_alert_incident_rel r
              WHERE r.yan_incident_id = i.yan_incident_id) AS alertCount,
            (SELECT COUNT(*) FROM yan_session s
              WHERE s.yan_incident_id = i.yan_incident_id) AS sessionCount
       FROM yan_incident i
      WHERE i.yan_incident_id = ?`,
    [yan_incident_id]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

const yan_select_incident_sessions = async (yan_incident_id) => {
  return yan_query(
    `SELECT s.yan_session_id AS id,
            s.yan_session_code AS code,
            a.yan_agent_name AS agentName,
            a.yan_agent_role AS agentRole,
            s.yan_status AS status,
            DATE_FORMAT(s.yan_started_at, '%Y-%m-%d %H:%i:%s') AS startedAt,
            DATE_FORMAT(s.yan_ended_at, '%Y-%m-%d %H:%i:%s') AS endedAt,
            TIMESTAMPDIFF(MINUTE, s.yan_started_at, COALESCE(s.yan_ended_at, NOW())) AS durationMinutes,
            (s.yan_token_input + s.yan_token_output) AS tokenTotal,
            s.yan_summary AS summary
       FROM yan_session s
       JOIN yan_agent a ON s.yan_agent_id = a.yan_agent_id
      WHERE s.yan_incident_id = ?
      ORDER BY s.yan_started_at DESC`,
    [yan_incident_id]
  );
};

const yan_select_incident_alerts = async (yan_incident_id) => {
  return yan_query(
    `SELECT a.yan_alert_id AS id,
            a.yan_alert_code AS code,
            a.yan_title AS title,
            a.yan_severity AS severity,
            a.yan_status AS status,
            a.yan_source AS source,
            DATE_FORMAT(a.yan_fired_at, '%Y-%m-%d %H:%i:%s') AS firedAt,
            r.yan_rel_type AS relType
       FROM yan_alert_incident_rel r
       JOIN yan_alert a ON r.yan_alert_id = a.yan_alert_id
      WHERE r.yan_incident_id = ?
      ORDER BY a.yan_fired_at DESC`,
    [yan_incident_id]
  );
};

const yan_select_incident_changes = async (yan_incident_id) => {
  return yan_query(
    `SELECT c.yan_change_id AS id,
            c.yan_change_code AS code,
            c.yan_title AS title,
            c.yan_version AS version,
            c.yan_env AS env,
            c.yan_status AS status,
            c.yan_risk_level AS riskLevel,
            DATE_FORMAT(c.yan_planned_at, '%Y-%m-%d %H:%i:%s') AS plannedAt,
            DATE_FORMAT(c.yan_released_at, '%Y-%m-%d %H:%i:%s') AS releasedAt,
            r.yan_rel_type AS relType
       FROM yan_change_incident_rel r
       JOIN yan_change c ON r.yan_change_id = c.yan_change_id
      WHERE r.yan_incident_id = ?
      ORDER BY c.yan_planned_at DESC`,
    [yan_incident_id]
  );
};

const yan_select_incident_knowledge = async (yan_incident_id) => {
  return yan_query(
    `SELECT k.yan_knowledge_id AS id,
            k.yan_title AS title,
            k.yan_category AS category,
            k.yan_status AS status,
            r.yan_rel_type AS relType
       FROM yan_incident_knowledge_rel r
       JOIN yan_knowledge k ON r.yan_knowledge_id = k.yan_knowledge_id
      WHERE r.yan_incident_id = ?
      ORDER BY k.yan_knowledge_id ASC`,
    [yan_incident_id]
  );
};

// ============================================================
// 变更
// ============================================================

const yan_select_change_list = async (yan_page, yan_page_size, yan_keyword, yan_env, yan_risk_level, yan_status) => {
  const yan_offset = (yan_page - 1) * yan_page_size;
  const yan_where = [];
  const yan_params = [];

  if (yan_keyword) {
    yan_where.push('(c.yan_title LIKE ? OR c.yan_change_code LIKE ? OR c.yan_version LIKE ?)');
    yan_params.push(`%${yan_keyword}%`, `%${yan_keyword}%`, `%${yan_keyword}%`);
  }

  yan_push_equal(yan_where, yan_params, 'c.yan_env', yan_env);
  yan_push_equal(yan_where, yan_params, 'c.yan_risk_level', yan_risk_level);
  yan_push_equal(yan_where, yan_params, 'c.yan_status', yan_status);

  const yan_filter = yan_where_sql(yan_where);

  const yan_rows = await yan_query(
    `SELECT c.yan_change_id AS id,
            c.yan_change_code AS code,
            c.yan_title AS title,
            c.yan_version AS version,
            c.yan_env AS env,
            c.yan_status AS status,
            c.yan_risk_level AS riskLevel,
            c.yan_approval_status AS approvalStatus,
            DATE_FORMAT(c.yan_planned_at, '%Y-%m-%d %H:%i:%s') AS plannedAt,
            DATE_FORMAT(c.yan_released_at, '%Y-%m-%d %H:%i:%s') AS releasedAt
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

const yan_select_change_detail = async (yan_change_id) => {
  const yan_rows = await yan_query(
    `SELECT c.yan_change_id AS id,
            c.yan_change_code AS code,
            c.yan_title AS title,
            c.yan_version AS version,
            c.yan_env AS env,
            c.yan_status AS status,
            c.yan_risk_level AS riskLevel,
            c.yan_approval_status AS approvalStatus,
            DATE_FORMAT(c.yan_planned_at, '%Y-%m-%d %H:%i:%s') AS plannedAt,
            DATE_FORMAT(c.yan_released_at, '%Y-%m-%d %H:%i:%s') AS releasedAt,
            c.yan_rollback_plan AS rollbackPlan
       FROM yan_change c
      WHERE c.yan_change_id = ?`,
    [yan_change_id]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

const yan_select_change_nodes = async (yan_change_id) => {
  return yan_query(
    `SELECT n.yan_node_id AS id,
            n.yan_node_code AS code,
            n.yan_node_name AS name,
            n.yan_node_type AS nodeType,
            n.yan_env AS env,
            n.yan_status AS status,
            n.yan_owner_team AS ownerTeam,
            r.yan_rel_type AS relType
       FROM yan_change_node_rel r
       JOIN yan_service_node n ON r.yan_node_id = n.yan_node_id
      WHERE r.yan_change_id = ?
      ORDER BY n.yan_node_type ASC, n.yan_node_id ASC`,
    [yan_change_id]
  );
};

const yan_select_node_dependencies = async (yan_node_ids) => {
  if (!yan_node_ids || yan_node_ids.length === 0) {
    return [];
  }

  const yan_placeholders = yan_node_ids.map(() => '?').join(', ');

  return yan_query(
    `SELECT up.yan_node_id AS upstreamId,
            up.yan_node_name AS upstreamName,
            down.yan_node_id AS downstreamId,
            down.yan_node_name AS downstreamName,
            d.yan_dep_type AS depType
       FROM yan_service_dependency d
       JOIN yan_service_node up ON d.yan_upstream_node_id = up.yan_node_id
       JOIN yan_service_node down ON d.yan_downstream_node_id = down.yan_node_id
      WHERE up.yan_node_id IN (${yan_placeholders})
         OR down.yan_node_id IN (${yan_placeholders})
      ORDER BY d.yan_rel_id ASC`,
    [...yan_node_ids, ...yan_node_ids]
  );
};

const yan_select_change_alerts = async (yan_change_id) => {
  return yan_query(
    `SELECT a.yan_alert_id AS id,
            a.yan_alert_code AS code,
            a.yan_title AS title,
            a.yan_severity AS severity,
            a.yan_status AS status,
            a.yan_source AS source,
            DATE_FORMAT(a.yan_fired_at, '%Y-%m-%d %H:%i:%s') AS firedAt,
            r.yan_rel_type AS relType
       FROM yan_change_alert_rel r
       JOIN yan_alert a ON r.yan_alert_id = a.yan_alert_id
      WHERE r.yan_change_id = ?
      ORDER BY a.yan_fired_at DESC`,
    [yan_change_id]
  );
};

const yan_select_change_incidents = async (yan_change_id) => {
  return yan_query(
    `SELECT i.yan_incident_id AS id,
            i.yan_incident_code AS code,
            i.yan_title AS title,
            i.yan_status AS status,
            i.yan_severity AS severity,
            DATE_FORMAT(i.yan_started_at, '%Y-%m-%d %H:%i:%s') AS startedAt,
            r.yan_rel_type AS relType
       FROM yan_change_incident_rel r
       JOIN yan_incident i ON r.yan_incident_id = i.yan_incident_id
      WHERE r.yan_change_id = ?
      ORDER BY i.yan_started_at DESC`,
    [yan_change_id]
  );
};

// ============================================================
// Agent
// ============================================================

const yan_select_agent_list = async (yan_status) => {
  const yan_where = [];
  const yan_params = [];

  yan_push_equal(yan_where, yan_params, 'a.yan_status', yan_status);

  const yan_filter = yan_where_sql(yan_where);

  return yan_query(
    `SELECT a.yan_agent_id AS id,
            a.yan_agent_code AS code,
            a.yan_agent_name AS name,
            a.yan_agent_role AS role,
            a.yan_model_name AS modelName,
            a.yan_status AS status,
            a.yan_description AS description,
            DATE_FORMAT(a.yan_created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
            (SELECT COUNT(*) FROM yan_session s
              WHERE s.yan_agent_id = a.yan_agent_id) AS sessionCount,
            (SELECT COUNT(*) FROM yan_session s
              WHERE s.yan_agent_id = a.yan_agent_id AND s.yan_status = 'running') AS runningSessionCount
       FROM yan_agent a
       ${yan_filter}
      ORDER BY FIELD(a.yan_status, 'active', 'inactive'), a.yan_agent_id ASC`,
    yan_params
  );
};

// ============================================================
// 诊断会话
// ============================================================

const yan_select_session_list = async (yan_page, yan_page_size, yan_keyword, yan_status, yan_agent_id, yan_incident_id) => {
  const yan_offset = (yan_page - 1) * yan_page_size;
  const yan_where = [];
  const yan_params = [];

  if (yan_keyword) {
    yan_where.push('(s.yan_session_code LIKE ? OR i.yan_title LIKE ? OR a.yan_agent_name LIKE ?)');
    yan_params.push(`%${yan_keyword}%`, `%${yan_keyword}%`, `%${yan_keyword}%`);
  }

  yan_push_equal(yan_where, yan_params, 's.yan_status', yan_status);
  yan_push_equal(yan_where, yan_params, 's.yan_agent_id', yan_agent_id);
  yan_push_equal(yan_where, yan_params, 's.yan_incident_id', yan_incident_id);

  const yan_filter = yan_where_sql(yan_where);

  const yan_rows = await yan_query(
    `SELECT s.yan_session_id AS id,
            s.yan_session_code AS code,
            s.yan_incident_id AS incidentId,
            i.yan_title AS incidentTitle,
            s.yan_agent_id AS agentId,
            a.yan_agent_name AS agentName,
            a.yan_agent_role AS agentRole,
            s.yan_status AS status,
            DATE_FORMAT(s.yan_started_at, '%Y-%m-%d %H:%i:%s') AS startedAt,
            DATE_FORMAT(s.yan_ended_at, '%Y-%m-%d %H:%i:%s') AS endedAt,
            TIMESTAMPDIFF(MINUTE, s.yan_started_at, COALESCE(s.yan_ended_at, NOW())) AS durationMinutes,
            s.yan_token_input AS tokenInput,
            s.yan_token_output AS tokenOutput,
            (s.yan_token_input + s.yan_token_output) AS tokenTotal
       FROM yan_session s
       JOIN yan_incident i ON s.yan_incident_id = i.yan_incident_id
       JOIN yan_agent a ON s.yan_agent_id = a.yan_agent_id
       ${yan_filter}
      ORDER BY s.yan_started_at DESC, s.yan_session_id DESC
      LIMIT ? OFFSET ?`,
    [...yan_params, yan_page_size, yan_offset]
  );

  const yan_total_rows = await yan_query(
    `SELECT COUNT(*) AS total
       FROM yan_session s
       JOIN yan_incident i ON s.yan_incident_id = i.yan_incident_id
       JOIN yan_agent a ON s.yan_agent_id = a.yan_agent_id
       ${yan_filter}`,
    yan_params
  );

  return {
    list: yan_rows,
    total: yan_total_rows.length > 0 ? yan_total_rows[0].total : 0
  };
};

const yan_select_session_detail = async (yan_session_id) => {
  const yan_rows = await yan_query(
    `SELECT s.yan_session_id AS id,
            s.yan_session_code AS code,
            s.yan_incident_id AS incidentId,
            i.yan_title AS incidentTitle,
            i.yan_status AS incidentStatus,
            s.yan_agent_id AS agentId,
            a.yan_agent_name AS agentName,
            a.yan_agent_role AS agentRole,
            a.yan_model_name AS modelName,
            s.yan_status AS status,
            DATE_FORMAT(s.yan_started_at, '%Y-%m-%d %H:%i:%s') AS startedAt,
            DATE_FORMAT(s.yan_ended_at, '%Y-%m-%d %H:%i:%s') AS endedAt,
            TIMESTAMPDIFF(MINUTE, s.yan_started_at, COALESCE(s.yan_ended_at, NOW())) AS durationMinutes,
            s.yan_token_input AS tokenInput,
            s.yan_token_output AS tokenOutput,
            (s.yan_token_input + s.yan_token_output) AS tokenTotal,
            s.yan_summary AS summary
       FROM yan_session s
       JOIN yan_incident i ON s.yan_incident_id = i.yan_incident_id
       JOIN yan_agent a ON s.yan_agent_id = a.yan_agent_id
      WHERE s.yan_session_id = ?`,
    [yan_session_id]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

const yan_select_session_messages = async (yan_session_id) => {
  return yan_query(
    `SELECT m.yan_message_id AS id,
            m.yan_message_role AS role,
            m.yan_tool_name AS toolName,
            m.yan_tool_call_id AS toolCallId,
            m.yan_content AS content,
            m.yan_token_count AS tokenCount,
            m.yan_duration_ms AS durationMs,
            DATE_FORMAT(m.yan_created_at, '%Y-%m-%d %H:%i:%s') AS createdAt
       FROM yan_session_message m
      WHERE m.yan_session_id = ?
      ORDER BY m.yan_created_at ASC, m.yan_message_id ASC`,
    [yan_session_id]
  );
};

// ============================================================
// 知识库
// ============================================================

const yan_select_knowledge_list = async (yan_page, yan_page_size, yan_keyword, yan_category, yan_status) => {
  const yan_offset = (yan_page - 1) * yan_page_size;
  const yan_where = [];
  const yan_params = [];

  if (yan_keyword) {
    yan_where.push('(k.yan_title LIKE ? OR k.yan_tags LIKE ?)');
    yan_params.push(`%${yan_keyword}%`, `%${yan_keyword}%`);
  }

  yan_push_equal(yan_where, yan_params, 'k.yan_category', yan_category);
  yan_push_equal(yan_where, yan_params, 'k.yan_status', yan_status);

  const yan_filter = yan_where_sql(yan_where);

  const yan_rows = await yan_query(
    `SELECT k.yan_knowledge_id AS id,
            k.yan_title AS title,
            k.yan_category AS category,
            LEFT(k.yan_content, 160) AS summary,
            k.yan_tags AS tags,
            k.yan_source_ref AS sourceRef,
            k.yan_status AS status,
            DATE_FORMAT(k.yan_updated_at, '%Y-%m-%d %H:%i:%s') AS updatedAt
       FROM yan_knowledge k
       ${yan_filter}
      ORDER BY k.yan_updated_at DESC, k.yan_knowledge_id DESC
      LIMIT ? OFFSET ?`,
    [...yan_params, yan_page_size, yan_offset]
  );

  const yan_total_rows = await yan_query(
    `SELECT COUNT(*) AS total FROM yan_knowledge k ${yan_filter}`,
    yan_params
  );

  return {
    list: yan_rows,
    total: yan_total_rows.length > 0 ? yan_total_rows[0].total : 0
  };
};

const yan_select_knowledge_detail = async (yan_knowledge_id) => {
  const yan_rows = await yan_query(
    `SELECT k.yan_knowledge_id AS id,
            k.yan_title AS title,
            k.yan_category AS category,
            k.yan_content AS content,
            k.yan_tags AS tags,
            k.yan_source_ref AS sourceRef,
            k.yan_status AS status,
            DATE_FORMAT(k.yan_created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
            DATE_FORMAT(k.yan_updated_at, '%Y-%m-%d %H:%i:%s') AS updatedAt
       FROM yan_knowledge k
      WHERE k.yan_knowledge_id = ?`,
    [yan_knowledge_id]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

const yan_select_knowledge_incidents = async (yan_knowledge_id) => {
  return yan_query(
    `SELECT i.yan_incident_id AS id,
            i.yan_incident_code AS code,
            i.yan_title AS title,
            i.yan_status AS status,
            i.yan_severity AS severity,
            DATE_FORMAT(i.yan_started_at, '%Y-%m-%d %H:%i:%s') AS startedAt,
            r.yan_rel_type AS relType
       FROM yan_incident_knowledge_rel r
       JOIN yan_incident i ON r.yan_incident_id = i.yan_incident_id
      WHERE r.yan_knowledge_id = ?
      ORDER BY i.yan_started_at DESC`,
    [yan_knowledge_id]
  );
};

// ============================================================
// 服务拓扑
// ============================================================

const yan_select_topology_nodes = async (yan_env, yan_node_type) => {
  const yan_where = [];
  const yan_params = [];

  yan_push_equal(yan_where, yan_params, 'n.yan_env', yan_env);
  yan_push_equal(yan_where, yan_params, 'n.yan_node_type', yan_node_type);

  const yan_filter = yan_where_sql(yan_where);

  return yan_query(
    `SELECT n.yan_node_id AS id,
            n.yan_node_code AS code,
            n.yan_node_name AS name,
            n.yan_node_type AS nodeType,
            n.yan_env AS env,
            n.yan_status AS status,
            n.yan_owner_team AS ownerTeam
       FROM yan_service_node n
       ${yan_filter}
      ORDER BY FIELD(n.yan_env, 'prod', 'staging', 'test'), FIELD(n.yan_node_type, 'service', 'database', 'container', 'host'), n.yan_node_id ASC`,
    yan_params
  );
};

const yan_select_topology_dependencies = async () => {
  return yan_query(
    `SELECT d.yan_upstream_node_id AS upstreamId,
            up.yan_node_name AS upstreamName,
            d.yan_downstream_node_id AS downstreamId,
            down.yan_node_name AS downstreamName,
            d.yan_dep_type AS depType
       FROM yan_service_dependency d
       JOIN yan_service_node up ON d.yan_upstream_node_id = up.yan_node_id
       JOIN yan_service_node down ON d.yan_downstream_node_id = down.yan_node_id
      ORDER BY d.yan_rel_id ASC`
  );
};

module.exports = {
  yan_select_overview_metrics,
  yan_select_recent_alerts,
  yan_select_active_incidents,
  yan_select_recent_changes,
  yan_select_nav_summary,
  yan_select_alert_list,
  yan_select_alert_detail,
  yan_select_alert_incidents,
  yan_select_alert_changes,
  yan_select_incident_list,
  yan_select_incident_detail,
  yan_select_incident_sessions,
  yan_select_incident_alerts,
  yan_select_incident_changes,
  yan_select_incident_knowledge,
  yan_select_change_list,
  yan_select_change_detail,
  yan_select_change_nodes,
  yan_select_node_dependencies,
  yan_select_change_alerts,
  yan_select_change_incidents,
  yan_select_agent_list,
  yan_select_session_list,
  yan_select_session_detail,
  yan_select_session_messages,
  yan_select_knowledge_list,
  yan_select_knowledge_detail,
  yan_select_knowledge_incidents,
  yan_select_topology_nodes,
  yan_select_topology_dependencies
};
