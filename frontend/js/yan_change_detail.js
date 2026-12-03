/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 变更详情：变更信息、回滚方案、影响节点与依赖、关联告警与故障

const yan_change_approval_text = {
  approved: '已通过',
  pending: '待审批',
  rejected: '已驳回'
};

const yan_change_detail_nodes = (yan_list) => {
  const yan_target = document.getElementById('yan-affected-nodes');

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">暂无受影响节点记录</div>';
    return;
  }

  yan_target.innerHTML = yan_list
    .map(
      (yan_item) => `
      <div class="yan-topo-node">
        <span class="yan-icon-circle"><i class="yan-icon ${yan_node_type_icon[yan_item.nodeType] || 'yan_cloud-server'}"></i></span>
        <div class="yan-topo-main">
          <div class="yan-topo-name">
            ${yan_escape_html(yan_item.name)}
            <code>${yan_escape_html(yan_item.code)}</code>
            ${yan_status_html(yan_item.status)}
          </div>
          <div class="yan-topo-meta">
            <span>${yan_node_type_text[yan_item.nodeType] || yan_item.nodeType}</span>
            ${yan_env_html(yan_item.env)}
            <span>${yan_escape_html(yan_item.ownerTeam || '未分配团队')}</span>
            <span class="yan-tag">${yan_escape_html(yan_rel_type_text[yan_item.relType] || yan_item.relType)}</span>
          </div>
        </div>
      </div>`
    )
    .join('');
};

const yan_change_detail_dependencies = (yan_list) => {
  const yan_target = document.getElementById('yan-affected-dependencies');

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">暂无服务依赖记录</div>';
    return;
  }

  yan_target.innerHTML = `<div class="yan-link-list">${yan_list
    .map(
      (yan_item) => `
      <div class="yan-link-row">
        <i class="yan-icon yan_link"></i>
        <span class="yan-link-row-title">
          ${yan_escape_html(yan_item.upstreamName)}
          <span class="yan-muted">→</span>
          ${yan_escape_html(yan_item.downstreamName)}
        </span>
        <span class="yan-tag">${yan_escape_html(yan_dep_type_text[yan_item.depType] || yan_item.depType)}</span>
      </div>`
    )
    .join('')}</div>`;
};

const yan_change_detail_alerts = (yan_list) => {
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

const yan_change_detail_incidents = (yan_list) => {
  const yan_target = document.getElementById('yan-related-incidents');

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">暂无关联故障</div>';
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

const yan_load_change_detail = async () => {
  const yan_alert = document.getElementById('yan-detail-alert');
  const yan_change_id = parseInt(yan_read_url_param('id'), 10);

  if (!yan_change_id || yan_change_id <= 0) {
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '缺少有效的变更 ID，请从变更记录列表进入详情页';
    document.getElementById('yan-detail-title').textContent = '未找到变更';
    return;
  }

  const yan_result = await yan_request(`/api/changes/${yan_change_id}`);

  if (yan_result.code !== 0) {
    console.error('[变更详情加载失败]', yan_result.msg);
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '变更详情加载失败：' + yan_result.msg;
    document.getElementById('yan-detail-title').textContent = '未找到变更';
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  const yan_data = yan_result.data;

  document.getElementById('yan-detail-title').textContent = yan_data.title;
  document.getElementById('yan-detail-status').innerHTML = yan_status_html(yan_data.status);
  document.getElementById('yan-detail-env').innerHTML = yan_env_html(yan_data.env);
  document.getElementById('yan-detail-risk').innerHTML = yan_risk_html(yan_data.riskLevel);
  document.getElementById('yan-detail-code').textContent = yan_data.code;

  document.getElementById('yan-detail-kv').innerHTML = `
    <dt>变更编号</dt><dd class="yan-mono">${yan_escape_html(yan_data.code)}</dd>
    <dt>版本号</dt><dd>${yan_escape_html(yan_data.version)}</dd>
    <dt>审批状态</dt><dd>${yan_escape_html(yan_change_approval_text[yan_data.approvalStatus] || yan_data.approvalStatus)}</dd>
    <dt>计划时间</dt><dd>${yan_format_datetime(yan_data.plannedAt)}</dd>
    <dt>实际发布</dt><dd>${yan_format_datetime(yan_data.releasedAt)}</dd>`;

  document.getElementById('yan-rollback-plan').textContent = yan_data.rollbackPlan || '暂无回滚方案';

  yan_change_detail_nodes(yan_data.affectedNodes);
  yan_change_detail_dependencies(yan_data.dependencies);
  yan_change_detail_alerts(yan_data.relatedAlerts);
  yan_change_detail_incidents(yan_data.relatedIncidents);

  yan_shell_mark_updated();
};

document.addEventListener('DOMContentLoaded', () => {
  window.yan_page_refresh = yan_load_change_detail;
  yan_load_change_detail();
});
