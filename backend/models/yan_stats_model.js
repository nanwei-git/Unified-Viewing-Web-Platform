/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 数据访问层：平台统计（告警趋势、级别分布、故障状态、变更风险）
// 全部使用参数化查询，禁止拼接用户输入
const { yan_query } = require('../config/yan_db');

// 近 N 天告警趋势：按天 + 级别聚合
const yan_select_alert_trend = async (yan_days) => {
  return yan_query(
    `SELECT DATE_FORMAT(yan_fired_at, '%Y-%m-%d') AS date,
            yan_severity AS severity,
            COUNT(*) AS count
       FROM yan_alert
      WHERE yan_fired_at >= CURDATE() - INTERVAL ? DAY
      GROUP BY date, yan_severity
      ORDER BY date ASC, yan_severity ASC`,
    [yan_days]
  );
};

// 近 N 天告警级别分布
const yan_select_severity_distribution = async (yan_days) => {
  return yan_query(
    `SELECT yan_severity AS severity,
            COUNT(*) AS count
       FROM yan_alert
      WHERE yan_fired_at >= CURDATE() - INTERVAL ? DAY
      GROUP BY yan_severity
      ORDER BY FIELD(yan_severity, 'critical', 'warning', 'info')`,
    [yan_days]
  );
};

// 故障状态分布
const yan_select_incident_status = async () => {
  return yan_query(
    `SELECT yan_status AS status,
            COUNT(*) AS count
       FROM yan_incident
      GROUP BY yan_status
      ORDER BY FIELD(yan_status, 'open', 'diagnosing', 'resolved', 'closed')`
  );
};

// 变更风险等级分布
const yan_select_change_risk = async () => {
  return yan_query(
    `SELECT yan_risk_level AS riskLevel,
            COUNT(*) AS count
       FROM yan_change
      GROUP BY yan_risk_level
      ORDER BY FIELD(yan_risk_level, 'high', 'medium', 'low')`
  );
};

module.exports = {
  yan_select_alert_trend,
  yan_select_severity_distribution,
  yan_select_incident_status,
  yan_select_change_risk
};
