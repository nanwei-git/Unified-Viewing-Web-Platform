/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 业务服务层：平台统计看板数据编排
// 趋势按本地日期补齐为连续 N 天（含 0 值），避免时区偏差
const {
  yan_select_alert_trend,
  yan_select_severity_distribution,
  yan_select_incident_status,
  yan_select_change_risk
} = require('../models/yan_stats_model');

// 以本地时间格式化为 YYYY-MM-DD
const yan_format_date = (yan_date) => {
  const yan_year = yan_date.getFullYear();
  const yan_month = String(yan_date.getMonth() + 1).padStart(2, '0');
  const yan_day = String(yan_date.getDate()).padStart(2, '0');

  return `${yan_year}-${yan_month}-${yan_day}`;
};

// 生成以今天结尾、长度为 N 天的本地日期序列
const yan_build_date_sequence = (yan_days) => {
  const yan_today = new Date();
  yan_today.setHours(0, 0, 0, 0);

  const yan_dates = [];

  for (let yan_index = yan_days - 1; yan_index >= 0; yan_index -= 1) {
    const yan_current = new Date(yan_today);
    yan_current.setDate(yan_today.getDate() - yan_index);
    yan_dates.push(yan_format_date(yan_current));
  }

  return yan_dates;
};

// 统计看板：趋势 + 级别分布 + 故障状态 + 变更风险
const yan_get_dashboard_stats = async (yan_days) => {
  const yan_trend_rows = await yan_select_alert_trend(yan_days);
  const yan_severity_distribution = await yan_select_severity_distribution(yan_days);
  const yan_incident_status = await yan_select_incident_status();
  const yan_change_risk = await yan_select_change_risk();

  const yan_date_sequence = yan_build_date_sequence(yan_days);
  const yan_day_map = new Map();

  yan_date_sequence.forEach((yan_date) => {
    yan_day_map.set(yan_date, { date: yan_date, critical: 0, warning: 0, info: 0, total: 0 });
  });

  yan_trend_rows.forEach((yan_row) => {
    const yan_day = yan_day_map.get(yan_row.date);

    if (!yan_day) {
      return;
    }

    const yan_count = Number(yan_row.count) || 0;

    if (yan_row.severity === 'critical' || yan_row.severity === 'warning' || yan_row.severity === 'info') {
      yan_day[yan_row.severity] += yan_count;
    }

    yan_day.total += yan_count;
  });

  const yan_alert_trend = yan_date_sequence.map((yan_date) => yan_day_map.get(yan_date));

  return {
    days: yan_days,
    alertTrend: yan_alert_trend,
    severityDistribution: yan_severity_distribution.map((yan_row) => ({
      severity: yan_row.severity,
      count: Number(yan_row.count) || 0
    })),
    incidentStatus: yan_incident_status.map((yan_row) => ({
      status: yan_row.status,
      count: Number(yan_row.count) || 0
    })),
    changeRisk: yan_change_risk.map((yan_row) => ({
      riskLevel: yan_row.riskLevel,
      count: Number(yan_row.count) || 0
    }))
  };
};

module.exports = { yan_get_dashboard_stats };
