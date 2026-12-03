/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 会话记录列表：关键字 / 状态 / Agent / 关联故障筛选 + 分页

let yan_session_page = 1;
const YAN_SESSION_PAGE_SIZE = 10;
let yan_session_incident_id = 0;

const yan_session_build_query = () => {
  const yan_params = new URLSearchParams();
  const yan_keyword = document.getElementById('yan-filter-keyword').value.trim();
  const yan_status = document.getElementById('yan-filter-status').value;
  const yan_agent_id = document.getElementById('yan-filter-agent').value;

  yan_params.set('page', yan_session_page);
  yan_params.set('pageSize', YAN_SESSION_PAGE_SIZE);

  if (yan_keyword) {
    yan_params.set('keyword', yan_keyword);
  }

  if (yan_status) {
    yan_params.set('status', yan_status);
  }

  if (yan_agent_id) {
    yan_params.set('agentId', yan_agent_id);
  }

  if (yan_session_incident_id) {
    yan_params.set('incidentId', yan_session_incident_id);
  }

  return yan_params;
};

const yan_session_render = (yan_list) => {
  const yan_tbody = document.getElementById('yan-session-tbody');

  if (!yan_list || yan_list.length === 0) {
    yan_tbody.innerHTML = '<tr><td colspan="8" class="yan-table-empty">暂无符合条件的会话</td></tr>';
    return;
  }

  yan_tbody.innerHTML = yan_list
    .map(
      (yan_item) => `
      <tr>
        <td class="yan-mono">${yan_escape_html(yan_item.code)}</td>
        <td class="yan-cell-title">
          <a href="./yan_incident_detail.html?id=${yan_item.incidentId}">${yan_escape_html(yan_item.incidentTitle)}</a>
          <div class="yan-cell-sub yan-mono">${yan_escape_html(String(yan_item.incidentId))}</div>
        </td>
        <td class="yan-cell-title">
          ${yan_escape_html(yan_item.agentName)}
          <div class="yan-cell-sub">${yan_role_html(yan_item.agentRole)}</div>
        </td>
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
    .join('');
};

const yan_load_session_list = async () => {
  const yan_alert = document.getElementById('yan-list-alert');
  const yan_tbody = document.getElementById('yan-session-tbody');

  yan_tbody.innerHTML = '<tr><td colspan="8" class="yan-table-empty">加载中...</td></tr>';

  const yan_result = await yan_request('/api/sessions?' + yan_session_build_query().toString());

  if (yan_result.code !== 0) {
    console.error('[会话列表加载失败]', yan_result.msg);
    yan_tbody.innerHTML = '<tr><td colspan="8" class="yan-table-empty">加载失败，请稍后重试</td></tr>';
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '会话列表加载失败：' + yan_result.msg;
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  const yan_data = yan_result.data;
  const yan_total_page = Math.max(Math.ceil(yan_data.total / yan_data.pageSize), 1);

  yan_session_render(yan_data.list);

  document.getElementById('yan-total-text').textContent = `共 ${yan_format_number(yan_data.total)} 条`;
  document.getElementById('yan-list-summary').textContent = `共 ${yan_format_number(yan_data.total)} 条`;
  document.getElementById('yan-page-text').textContent = `第 ${yan_data.page} / ${yan_total_page} 页`;
  document.getElementById('yan-prev-btn').disabled = yan_data.page <= 1;
  document.getElementById('yan-next-btn').disabled = yan_data.page >= yan_total_page;

  yan_shell_mark_updated();
};

const yan_session_load_agents = async () => {
  const yan_result = await yan_request('/api/agents');

  if (yan_result.code !== 0) {
    console.error('[Agent 下拉加载失败]', yan_result.msg);
    return;
  }

  const yan_select = document.getElementById('yan-filter-agent');
  const yan_options = yan_result.data.list
    .map((yan_item) => `<option value="${yan_item.id}">${yan_escape_html(yan_item.name)}</option>`)
    .join('');

  yan_select.insertAdjacentHTML('beforeend', yan_options);
};

const yan_session_clear_incident = () => {
  yan_session_incident_id = 0;
  document.getElementById('yan-incident-filter-chip').hidden = true;
  document.getElementById('yan-clear-incident').hidden = true;
  window.history.replaceState(null, '', './yan_session_list.html');
};

const yan_session_init = async () => {
  const yan_keyword = yan_read_url_param('keyword');
  const yan_status = yan_read_url_param('status');
  const yan_agent_id = yan_read_url_param('agentId');
  const yan_incident_id = parseInt(yan_read_url_param('incidentId'), 10);

  if (yan_keyword) {
    document.getElementById('yan-filter-keyword').value = yan_keyword;
  }

  if (yan_status) {
    document.getElementById('yan-filter-status').value = yan_status;
  }

  if (yan_incident_id > 0) {
    yan_session_incident_id = yan_incident_id;
    document.getElementById('yan-incident-filter-chip').textContent = `已按关联故障 #${yan_incident_id} 筛选`;
    document.getElementById('yan-incident-filter-chip').hidden = false;
    document.getElementById('yan-clear-incident').hidden = false;
  }

  await yan_session_load_agents();

  if (yan_agent_id) {
    document.getElementById('yan-filter-agent').value = yan_agent_id;
  }

  document.getElementById('yan-search-btn').addEventListener('click', () => {
    yan_session_page = 1;
    yan_load_session_list();
  });

  document.getElementById('yan-filter-keyword').addEventListener('keydown', (yan_event) => {
    if (yan_event.key === 'Enter') {
      yan_event.preventDefault();
      yan_session_page = 1;
      yan_load_session_list();
    }
  });

  document.getElementById('yan-reset-btn').addEventListener('click', () => {
    document.getElementById('yan-filter-keyword').value = '';
    document.getElementById('yan-filter-status').value = '';
    document.getElementById('yan-filter-agent').value = '';
    yan_session_clear_incident();
    yan_session_page = 1;
    yan_load_session_list();
  });

  document.getElementById('yan-clear-incident').addEventListener('click', () => {
    yan_session_clear_incident();
    yan_session_page = 1;
    yan_load_session_list();
  });

  document.getElementById('yan-prev-btn').addEventListener('click', () => {
    if (yan_session_page > 1) {
      yan_session_page -= 1;
      yan_load_session_list();
    }
  });

  document.getElementById('yan-next-btn').addEventListener('click', () => {
    yan_session_page += 1;
    yan_load_session_list();
  });

  window.yan_page_search = (yan_value) => {
    document.getElementById('yan-filter-keyword').value = yan_value;
    yan_session_page = 1;
    yan_load_session_list();
  };

  window.yan_page_refresh = yan_load_session_list;

  yan_load_session_list();
};

document.addEventListener('DOMContentLoaded', yan_session_init);
