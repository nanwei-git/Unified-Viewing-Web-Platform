/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 平台总览：指标卡、最近告警、活跃故障、最近变更
// 指标值与趋势文案均由 /api/overview 返回，前端不做二次计算

const yan_render_metric = (yan_key, yan_metric) => {
  const yan_value = document.getElementById(`yan-metric-${yan_key}-value`);
  const yan_trend = document.getElementById(`yan-metric-${yan_key}-trend`);

  if (yan_value) {
    yan_value.textContent = yan_format_number(yan_metric.value);
  }

  if (!yan_trend) {
    return;
  }

  const yan_direction = yan_metric.trend ? yan_metric.trend.direction : 'flat';
  const yan_icon =
    yan_direction === 'up' ? 'yan_arrowup' : yan_direction === 'down' ? 'yan_arrowup is-trend-down' : 'yan_info';
  const yan_class = yan_direction === 'up' ? ' is-up' : yan_direction === 'down' ? ' is-down' : '';

  yan_trend.className = `yan-metric-trend${yan_class}`;
  yan_trend.innerHTML = `<i class="yan-icon ${yan_icon}"></i>${yan_escape_html(
    yan_metric.trend ? yan_metric.trend.text : ''
  )}`;
};

const yan_render_recent_alerts = (yan_list) => {
  const yan_target = document.getElementById('yan-recent-alerts');

  if (!yan_target) {
    return;
  }

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-feed-empty">暂无告警记录</div>';
    return;
  }

  yan_target.innerHTML = yan_list
    .map(
      (yan_item) => `
      <a class="yan-feed-item" href="./yan_alert_detail.html?id=${yan_item.id}">
        ${yan_severity_html(yan_item.severity)}
        <div class="yan-feed-main">
          <div class="yan-feed-title">${yan_escape_html(yan_item.title)}</div>
          <div class="yan-feed-meta">
            <span class="yan-mono">${yan_escape_html(yan_item.code)}</span>
            <span>${yan_escape_html(yan_item.source)}</span>
          </div>
        </div>
        <div class="yan-feed-side">
          ${yan_format_datetime_short(yan_item.firedAt)}<br>
          ${yan_status_html(yan_item.status)}
        </div>
      </a>`
    )
    .join('');
};

const yan_render_active_incidents = (yan_list) => {
  const yan_target = document.getElementById('yan-active-incidents');

  if (!yan_target) {
    return;
  }

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-feed-empty">当前没有活跃故障</div>';
    return;
  }

  yan_target.innerHTML = yan_list
    .map(
      (yan_item) => `
      <a class="yan-feed-item" href="./yan_incident_detail.html?id=${yan_item.id}">
        ${yan_severity_html(yan_item.severity)}
        <div class="yan-feed-main">
          <div class="yan-feed-title">${yan_escape_html(yan_item.title)}</div>
          <div class="yan-feed-meta">
            <span class="yan-mono">${yan_escape_html(yan_item.code)}</span>
            <span>已持续 ${yan_format_duration(yan_item.durationMinutes)}</span>
          </div>
        </div>
        <div class="yan-feed-side">${yan_status_html(yan_item.status)}</div>
      </a>`
    )
    .join('');
};

const yan_render_recent_changes = (yan_list) => {
  const yan_target = document.getElementById('yan-recent-changes');

  if (!yan_target) {
    return;
  }

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-feed-empty">暂无变更记录</div>';
    return;
  }

  yan_target.innerHTML = yan_list
    .map(
      (yan_item) => `
      <a class="yan-feed-item" href="./yan_change_detail.html?id=${yan_item.id}">
        <div class="yan-feed-main">
          <div class="yan-feed-title">${yan_escape_html(yan_item.title)}</div>
          <div class="yan-feed-meta">
            <span class="yan-tag">${yan_escape_html(yan_item.version)}</span>
            ${yan_env_html(yan_item.env)}
            ${yan_risk_html(yan_item.riskLevel)}
          </div>
        </div>
        <div class="yan-feed-side">
          ${yan_format_datetime_short(yan_item.releasedAt || yan_item.plannedAt)}<br>
          ${yan_status_html(yan_item.status)}
        </div>
      </a>`
    )
    .join('');
};

const yan_load_overview = async () => {
  const yan_alert = document.getElementById('yan-dashboard-alert');

  const yan_result = await yan_request('/api/overview');

  if (yan_result.code !== 0) {
    console.error('[平台总览加载失败]', yan_result.msg);

    if (yan_alert) {
      yan_alert.className = 'yan-alert is-show is-error';
      yan_alert.textContent = '平台总览加载失败：' + yan_result.msg;
    }

    document.getElementById('yan-recent-alerts').innerHTML =
      '<div class="yan-feed-empty">数据加载失败，请稍后重试</div>';
    document.getElementById('yan-active-incidents').innerHTML =
      '<div class="yan-feed-empty">数据加载失败，请稍后重试</div>';
    document.getElementById('yan-recent-changes').innerHTML =
      '<div class="yan-feed-empty">数据加载失败，请稍后重试</div>';
    return;
  }

  if (yan_alert) {
    yan_alert.className = 'yan-alert';
    yan_alert.textContent = '';
  }

  const yan_data = yan_result.data;

  yan_render_metric('alert', yan_data.metrics.alert);
  yan_render_metric('incident', yan_data.metrics.incident);
  yan_render_metric('change', yan_data.metrics.change);
  yan_render_metric('agent', yan_data.metrics.agent);

  yan_render_recent_alerts(yan_data.recentAlerts);
  yan_render_active_incidents(yan_data.activeIncidents);
  yan_render_recent_changes(yan_data.recentChanges);

  yan_shell_mark_updated();
};

const yan_chart_severity_order = [
  { key: 'critical', label: '严重', color: '#FF453A' },
  { key: 'warning', label: '警告', color: '#FF9F0A' },
  { key: 'info', label: '提示', color: '#0A84FF' }
];

const yan_render_chart_error = (yan_container_id, yan_message) => {
  const yan_target = document.getElementById(yan_container_id);

  if (!yan_target) {
    return;
  }

  yan_target.className = 'yan-chart-box';
  yan_target.innerHTML = `<div class="yan-chart-empty">${yan_escape_html(yan_message)}</div>`;
};

// 仪表盘图表：告警趋势与级别分布，失败不影响原有指标卡
const yan_load_dashboard_stats = async () => {
  const yan_result = await yan_request('/api/stats/dashboard?days=7');

  if (yan_result.code !== 0) {
    console.error('[仪表盘统计加载失败]', yan_result.msg);
    yan_render_chart_error('yan-chart-alert-trend', '告警趋势加载失败，请稍后重试');
    yan_render_chart_error('yan-chart-severity', '级别分布加载失败，请稍后重试');
    return;
  }

  const yan_data = yan_result.data || {};
  const yan_count_map = {};

  (yan_data.severityDistribution || []).forEach((yan_item) => {
    yan_count_map[yan_item.severity] = Number(yan_item.count) || 0;
  });

  const yan_segments = yan_chart_severity_order.map((yan_entry) => ({
    label: yan_entry.label,
    value: yan_count_map[yan_entry.key] || 0,
    color: yan_entry.color
  }));

  yan_render_stacked_bar_chart('yan-chart-alert-trend', yan_data.alertTrend || []);
  yan_render_donut_chart('yan-chart-severity', yan_segments);

  yan_shell_mark_updated();
};

// 顶栏刷新按钮与页面内刷新共用同一入口
window.yan_page_refresh = () => Promise.all([yan_load_overview(), yan_load_dashboard_stats()]);

document.addEventListener('DOMContentLoaded', () => {
  yan_load_overview();
  yan_load_dashboard_stats();
});
