/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 故障诊断详情：故障信息、根因摘要、诊断会话、关联告警 / 变更 / 知识

const yan_incident_detail_sessions = (yan_list) => {
  const yan_target = document.getElementById('yan-session-list');

  document.getElementById('yan-session-count').textContent = `${yan_list ? yan_list.length : 0} 个会话`;

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">暂无诊断会话</div>';
    return;
  }

  yan_target.innerHTML = `
    <div class="yan-table-wrap">
      <table class="yan-data-table">
        <thead>
          <tr>
            <th>执行 Agent</th>
            <th style="width: 104px;">角色</th>
            <th style="width: 108px;">状态</th>
            <th style="width: 156px;">开始时间</th>
            <th style="width: 120px;">耗时</th>
            <th style="width: 120px; text-align: right;">Token</th>
            <th style="width: 72px;">操作</th>
          </tr>
        </thead>
        <tbody>
          ${yan_list
            .map(
              (yan_item) => `
              <tr>
                <td>${yan_escape_html(yan_item.agentName)}</td>
                <td>${yan_role_html(yan_item.agentRole)}</td>
                <td>${yan_status_html(yan_item.status)}</td>
                <td class="is-nowrap">${yan_format_datetime(yan_item.startedAt)}</td>
                <td class="is-nowrap">${yan_item.endedAt ? yan_format_duration(yan_item.durationMinutes) : '进行中'}</td>
                <td class="is-num">${yan_format_number(yan_item.tokenTotal)}</td>
                <td>
                  <a class="yan-icon-action" href="./yan_session_detail.html?id=${yan_item.id}" title="查看会话详情" aria-label="查看会话详情">
                    <i class="yan-icon yan_chat"></i>
                  </a>
                </td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>`;
};

const yan_incident_detail_alerts = (yan_list) => {
  const yan_target = document.getElementById('yan-related-alerts');

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">暂无关联告警</div>';
    return;
  }

  yan_target.innerHTML = `<div class="yan-link-list">${yan_list
    .map(
      (yan_item) => `
      <a class="yan-link-row" href="./yan_alert_detail.html?id=${yan_item.id}">
        ${yan_severity_html(yan_item.severity)}
        <span class="yan-link-row-title">${yan_escape_html(yan_item.title)}</span>
        <span class="yan-tag">${yan_escape_html(yan_rel_type_text[yan_item.relType] || yan_item.relType)}</span>
        ${yan_status_html(yan_item.status)}
      </a>`
    )
    .join('')}</div>`;
};

const yan_incident_detail_changes = (yan_list) => {
  const yan_target = document.getElementById('yan-related-changes');

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">暂无关联变更</div>';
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

const yan_incident_detail_knowledge = (yan_list) => {
  const yan_target = document.getElementById('yan-related-knowledge');

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">暂无关联知识条目</div>';
    return;
  }

  yan_target.innerHTML = `<div class="yan-link-list">${yan_list
    .map(
      (yan_item) => `
      <a class="yan-link-row" href="./yan_knowledge_detail.html?id=${yan_item.id}">
        ${yan_category_html(yan_item.category)}
        <span class="yan-link-row-title">${yan_escape_html(yan_item.title)}</span>
        <span class="yan-tag">${yan_escape_html(yan_rel_type_text[yan_item.relType] || yan_item.relType)}</span>
        ${yan_status_html(yan_item.status)}
      </a>`
    )
    .join('')}</div>`;
};

const yan_load_incident_detail = async () => {
  const yan_alert = document.getElementById('yan-detail-alert');
  const yan_incident_id = parseInt(yan_read_url_param('id'), 10);

  if (!yan_incident_id || yan_incident_id <= 0) {
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '缺少有效的故障 ID，请从故障事件列表进入详情页';
    document.getElementById('yan-detail-title').textContent = '未找到故障';
    return;
  }

  const yan_result = await yan_request(`/api/incidents/${yan_incident_id}`);

  if (yan_result.code !== 0) {
    console.error('[故障详情加载失败]', yan_result.msg);
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '故障详情加载失败：' + yan_result.msg;
    document.getElementById('yan-detail-title').textContent = '未找到故障';
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  const yan_data = yan_result.data;

  document.getElementById('yan-detail-title').textContent = yan_data.title;
  document.getElementById('yan-detail-severity').innerHTML = yan_severity_html(yan_data.severity);
  document.getElementById('yan-detail-status').innerHTML = yan_status_html(yan_data.status);
  document.getElementById('yan-detail-code').textContent = yan_data.code;
  document.getElementById('yan-open-alerts').href = `./yan_alert_list.html?incidentId=${yan_data.id}`;

  document.getElementById('yan-detail-kv').innerHTML = `
    <dt>故障编号</dt><dd class="yan-mono">${yan_escape_html(yan_data.code)}</dd>
    <dt>开始时间</dt><dd>${yan_format_datetime(yan_data.startedAt)}</dd>
    <dt>恢复时间</dt><dd>${yan_format_datetime(yan_data.resolvedAt)}</dd>
    <dt>持续时长</dt><dd>${yan_format_duration(yan_data.durationMinutes)}</dd>
    <dt>关联告警</dt><dd>${yan_format_number(yan_data.alertCount)} 条</dd>
    <dt>诊断会话</dt><dd>${yan_format_number(yan_data.sessionCount)} 个</dd>`;

  document.getElementById('yan-root-cause').textContent =
    yan_data.rootCauseSummary || '暂无根因摘要，等待诊断会话或人工补充。';

  yan_incident_detail_sessions(yan_data.sessions);
  yan_incident_detail_alerts(yan_data.relatedAlerts);
  yan_incident_detail_changes(yan_data.relatedChanges);
  yan_incident_detail_knowledge(yan_data.relatedKnowledge);

  yan_shell_mark_updated();
};

document.addEventListener('DOMContentLoaded', () => {
  window.yan_page_refresh = yan_load_incident_detail;
  yan_load_incident_detail();
});
