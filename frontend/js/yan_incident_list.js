/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 故障事件列表：关键字 / 级别 / 状态 / 开始时间筛选 + 分页

let yan_incident_page = 1;
const YAN_INCIDENT_PAGE_SIZE = 10;

const yan_incident_read_filters = () => {
  return {
    keyword: document.getElementById('yan-filter-keyword').value.trim(),
    severity: document.getElementById('yan-filter-severity').value,
    status: document.getElementById('yan-filter-status').value,
    startDate: document.getElementById('yan-filter-start').value,
    endDate: document.getElementById('yan-filter-end').value
  };
};

const yan_incident_build_query = () => {
  const yan_filter = yan_incident_read_filters();
  const yan_params = new URLSearchParams();

  yan_params.set('page', yan_incident_page);
  yan_params.set('pageSize', YAN_INCIDENT_PAGE_SIZE);

  if (yan_filter.keyword) {
    yan_params.set('keyword', yan_filter.keyword);
  }

  if (yan_filter.severity) {
    yan_params.set('severity', yan_filter.severity);
  }

  if (yan_filter.status) {
    yan_params.set('status', yan_filter.status);
  }

  if (yan_filter.startDate) {
    yan_params.set('startTime', `${yan_filter.startDate} 00:00:00`);
  }

  if (yan_filter.endDate) {
    yan_params.set('endTime', `${yan_filter.endDate} 23:59:59`);
  }

  return yan_params;
};

const yan_incident_render = (yan_list) => {
  const yan_tbody = document.getElementById('yan-incident-tbody');

  if (!yan_list || yan_list.length === 0) {
    yan_tbody.innerHTML = '<tr><td colspan="7" class="yan-table-empty">暂无符合条件的故障</td></tr>';
    return;
  }

  yan_tbody.innerHTML = yan_list
    .map(
      (yan_item) => `
      <tr>
        <td class="yan-cell-title">
          <a href="./yan_incident_detail.html?id=${yan_item.id}">${yan_escape_html(yan_item.title)}</a>
          <div class="yan-cell-sub yan-mono">${yan_escape_html(yan_item.code)}</div>
        </td>
        <td>${yan_severity_html(yan_item.severity)}</td>
        <td>${yan_status_html(yan_item.status)}</td>
        <td class="is-nowrap">${yan_format_datetime(yan_item.startedAt)}</td>
        <td class="is-nowrap">${yan_format_duration(yan_item.durationMinutes)}</td>
        <td>
          <a class="yan-link-action" href="./yan_alert_list.html?incidentId=${yan_item.id}" title="查看该故障的关联告警">
            ${yan_format_number(yan_item.alertCount)} 条
          </a>
        </td>
        <td>
          <a class="yan-icon-action" href="./yan_incident_detail.html?id=${yan_item.id}" title="查看故障诊断详情" aria-label="查看故障诊断详情">
            <i class="yan-icon yan_file-text"></i>
          </a>
        </td>
      </tr>`
    )
    .join('');
};

const yan_load_incident_list = async () => {
  const yan_alert = document.getElementById('yan-list-alert');
  const yan_tbody = document.getElementById('yan-incident-tbody');

  yan_tbody.innerHTML = '<tr><td colspan="7" class="yan-table-empty">加载中...</td></tr>';

  const yan_result = await yan_request('/api/incidents?' + yan_incident_build_query().toString());

  if (yan_result.code !== 0) {
    console.error('[故障列表加载失败]', yan_result.msg);
    yan_tbody.innerHTML = '<tr><td colspan="7" class="yan-table-empty">加载失败，请稍后重试</td></tr>';
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '故障列表加载失败：' + yan_result.msg;
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  const yan_data = yan_result.data;
  const yan_total_page = Math.max(Math.ceil(yan_data.total / yan_data.pageSize), 1);

  yan_incident_render(yan_data.list);

  document.getElementById('yan-total-text').textContent = `共 ${yan_format_number(yan_data.total)} 条`;
  document.getElementById('yan-list-summary').textContent = `共 ${yan_format_number(yan_data.total)} 条`;
  document.getElementById('yan-page-text').textContent = `第 ${yan_data.page} / ${yan_total_page} 页`;
  document.getElementById('yan-prev-btn').disabled = yan_data.page <= 1;
  document.getElementById('yan-next-btn').disabled = yan_data.page >= yan_total_page;

  yan_shell_mark_updated();
};

const yan_incident_apply_time_range = (yan_range) => {
  if (yan_range === 'all') {
    document.getElementById('yan-filter-start').value = '';
    document.getElementById('yan-filter-end').value = '';
    return;
  }

  const yan_now = new Date();
  const yan_offset = yan_range === '1h' ? 3600000 : yan_range === '24h' ? 86400000 : 7 * 86400000;
  const yan_start = new Date(yan_now.getTime() - yan_offset);
  const yan_pad = (yan_value) => String(yan_value).padStart(2, '0');
  const yan_format_date = (yan_date) =>
    `${yan_date.getFullYear()}-${yan_pad(yan_date.getMonth() + 1)}-${yan_pad(yan_date.getDate())}`;

  document.getElementById('yan-filter-start').value = yan_format_date(yan_start);
  document.getElementById('yan-filter-end').value = yan_format_date(yan_now);
};

const yan_incident_init = () => {
  const yan_keyword = yan_read_url_param('keyword');
  const yan_severity = yan_read_url_param('severity');
  const yan_status = yan_read_url_param('status');
  const yan_start = yan_read_url_param('startTime');
  const yan_end = yan_read_url_param('endTime');

  if (yan_keyword) {
    document.getElementById('yan-filter-keyword').value = yan_keyword;
  }

  if (yan_severity) {
    document.getElementById('yan-filter-severity').value = yan_severity;
  }

  if (yan_status) {
    document.getElementById('yan-filter-status').value = yan_status;
  }

  if (yan_start) {
    document.getElementById('yan-filter-start').value = yan_start.slice(0, 10);
  }

  if (yan_end) {
    document.getElementById('yan-filter-end').value = yan_end.slice(0, 10);
  }

  if (!yan_start && !yan_end) {
    yan_incident_apply_time_range(window.sessionStorage.getItem('yan_time_range') || 'all');
  }

  document.getElementById('yan-search-btn').addEventListener('click', () => {
    yan_incident_page = 1;
    yan_load_incident_list();
  });

  document.getElementById('yan-filter-keyword').addEventListener('keydown', (yan_event) => {
    if (yan_event.key === 'Enter') {
      yan_event.preventDefault();
      yan_incident_page = 1;
      yan_load_incident_list();
    }
  });

  document.getElementById('yan-reset-btn').addEventListener('click', () => {
    document.getElementById('yan-filter-keyword').value = '';
    document.getElementById('yan-filter-severity').value = '';
    document.getElementById('yan-filter-status').value = '';
    document.getElementById('yan-filter-start').value = '';
    document.getElementById('yan-filter-end').value = '';
    document.getElementById('yan-topbar-range').value = 'all';
    window.sessionStorage.setItem('yan_time_range', 'all');
    yan_incident_page = 1;
    yan_load_incident_list();
  });

  document.getElementById('yan-prev-btn').addEventListener('click', () => {
    if (yan_incident_page > 1) {
      yan_incident_page -= 1;
      yan_load_incident_list();
    }
  });

  document.getElementById('yan-next-btn').addEventListener('click', () => {
    yan_incident_page += 1;
    yan_load_incident_list();
  });

  window.yan_page_search = (yan_value) => {
    document.getElementById('yan-filter-keyword').value = yan_value;
    yan_incident_page = 1;
    yan_load_incident_list();
  };

  window.yan_page_refresh = yan_load_incident_list;

  window.yan_page_time_range = (yan_value) => {
    yan_incident_apply_time_range(yan_value);
    yan_incident_page = 1;
    yan_load_incident_list();
  };

  yan_load_incident_list();
};

document.addEventListener('DOMContentLoaded', yan_incident_init);
