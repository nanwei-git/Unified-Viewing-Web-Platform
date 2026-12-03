/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 告警中心：关键字 / 级别 / 状态 / 时间范围筛选 + 分页 + 当前页导出

let yan_alert_page = 1;
const YAN_ALERT_PAGE_SIZE = 10;
let yan_alert_list_cache = [];
let yan_alert_incident_id = 0;

const yan_alert_read_filters = () => {
  return {
    keyword: document.getElementById('yan-filter-keyword').value.trim(),
    severity: document.getElementById('yan-filter-severity').value,
    status: document.getElementById('yan-filter-status').value,
    startDate: document.getElementById('yan-filter-start').value,
    endDate: document.getElementById('yan-filter-end').value
  };
};

const yan_alert_build_query = () => {
  const yan_filter = yan_alert_read_filters();
  const yan_params = new URLSearchParams();

  yan_params.set('page', yan_alert_page);
  yan_params.set('pageSize', YAN_ALERT_PAGE_SIZE);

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

  if (yan_alert_incident_id) {
    yan_params.set('incidentId', yan_alert_incident_id);
  }

  return yan_params;
};

const yan_alert_render = (yan_list) => {
  const yan_tbody = document.getElementById('yan-alert-tbody');

  yan_alert_list_cache = yan_list || [];

  if (!yan_list || yan_list.length === 0) {
    yan_tbody.innerHTML = '<tr><td colspan="6" class="yan-table-empty">暂无符合条件的告警</td></tr>';
    return;
  }

  yan_tbody.innerHTML = yan_list
    .map(
      (yan_item) => `
      <tr>
        <td>${yan_severity_html(yan_item.severity)}</td>
        <td class="yan-cell-title">
          <a href="./yan_alert_detail.html?id=${yan_item.id}">${yan_escape_html(yan_item.title)}</a>
          <div class="yan-cell-sub yan-mono">${yan_escape_html(yan_item.code)}</div>
        </td>
        <td>${yan_escape_html(yan_item.source)}</td>
        <td>${yan_status_html(yan_item.status)}</td>
        <td class="is-nowrap">${yan_format_datetime(yan_item.firedAt)}</td>
        <td>
          <a class="yan-icon-action" href="./yan_alert_detail.html?id=${yan_item.id}" title="查看告警详情" aria-label="查看告警详情">
            <i class="yan-icon yan_file-text"></i>
          </a>
        </td>
      </tr>`
    )
    .join('');
};

const yan_load_alert_list = async () => {
  const yan_alert = document.getElementById('yan-list-alert');
  const yan_tbody = document.getElementById('yan-alert-tbody');

  yan_tbody.innerHTML = '<tr><td colspan="6" class="yan-table-empty">加载中...</td></tr>';

  const yan_result = await yan_request('/api/alerts?' + yan_alert_build_query().toString());

  if (yan_result.code !== 0) {
    console.error('[告警列表加载失败]', yan_result.msg);
    yan_tbody.innerHTML = '<tr><td colspan="6" class="yan-table-empty">加载失败，请稍后重试</td></tr>';
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '告警列表加载失败：' + yan_result.msg;
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  const yan_data = yan_result.data;
  const yan_total_page = Math.max(Math.ceil(yan_data.total / yan_data.pageSize), 1);

  yan_alert_render(yan_data.list);

  document.getElementById('yan-total-text').textContent = `共 ${yan_format_number(yan_data.total)} 条`;
  document.getElementById('yan-list-summary').textContent = `共 ${yan_format_number(yan_data.total)} 条`;
  document.getElementById('yan-page-text').textContent = `第 ${yan_data.page} / ${yan_total_page} 页`;
  document.getElementById('yan-prev-btn').disabled = yan_data.page <= 1;
  document.getElementById('yan-next-btn').disabled = yan_data.page >= yan_total_page;

  yan_shell_mark_updated();
};

// 顶栏时间范围联动到起止日期，保持筛选条件可见
const yan_alert_range_to_dates = (yan_range) => {
  if (yan_range === 'all') {
    return { start: '', end: '' };
  }

  const yan_now = new Date();
  const yan_offset = yan_range === '1h' ? 3600000 : yan_range === '24h' ? 86400000 : 7 * 86400000;
  const yan_start = new Date(yan_now.getTime() - yan_offset);
  const yan_pad = (yan_value) => String(yan_value).padStart(2, '0');
  const yan_format_date = (yan_date) =>
    `${yan_date.getFullYear()}-${yan_pad(yan_date.getMonth() + 1)}-${yan_pad(yan_date.getDate())}`;

  return { start: yan_format_date(yan_start), end: yan_format_date(yan_now) };
};

const yan_alert_apply_time_range = (yan_range) => {
  const yan_dates = yan_alert_range_to_dates(yan_range);

  document.getElementById('yan-filter-start').value = yan_dates.start;
  document.getElementById('yan-filter-end').value = yan_dates.end;
};

const yan_alert_export = () => {
  if (yan_alert_list_cache.length === 0) {
    const yan_alert = document.getElementById('yan-list-alert');
    yan_alert.className = 'yan-alert is-show is-info';
    yan_alert.textContent = '当前页没有可导出的告警数据';
    return;
  }

  const yan_headers = ['级别', '告警编号', '告警标题', '来源系统', '状态', '发生时间', '恢复时间'];
  const yan_rows = yan_alert_list_cache.map((yan_item) => [
    yan_severity_meta[yan_item.severity] ? yan_severity_meta[yan_item.severity].text : yan_item.severity,
    yan_item.code,
    yan_item.title,
    yan_item.source,
    yan_status_meta[yan_item.status] ? yan_status_meta[yan_item.status].text : yan_item.status,
    yan_format_datetime(yan_item.firedAt),
    yan_format_datetime(yan_item.resolvedAt)
  ]);

  yan_download_csv(`告警列表_${new Date().toISOString().slice(0, 10)}.csv`, yan_headers, yan_rows);
};

const yan_alert_init = () => {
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

  const yan_incident_param = parseInt(yan_read_url_param('incidentId'), 10);

  if (yan_incident_param > 0) {
    yan_alert_incident_id = yan_incident_param;
    document.getElementById('yan-incident-filter-chip').textContent = `已按关联故障 #${yan_incident_param} 筛选`;
    document.getElementById('yan-incident-filter-chip').hidden = false;
    document.getElementById('yan-clear-incident').hidden = false;
  }

  // 无地址栏时间条件时，沿用顶栏保存的时间范围
  if (!yan_start && !yan_end) {
    const yan_saved_range = window.sessionStorage.getItem('yan_time_range') || 'all';
    yan_alert_apply_time_range(yan_saved_range);
  }

  document.getElementById('yan-search-btn').addEventListener('click', () => {
    yan_alert_page = 1;
    yan_load_alert_list();
  });

  document.getElementById('yan-filter-keyword').addEventListener('keydown', (yan_event) => {
    if (yan_event.key === 'Enter') {
      yan_event.preventDefault();
      yan_alert_page = 1;
      yan_load_alert_list();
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
    yan_alert_incident_id = 0;
    document.getElementById('yan-incident-filter-chip').hidden = true;
    document.getElementById('yan-clear-incident').hidden = true;
    window.history.replaceState(null, '', './yan_alert_list.html');
    yan_alert_page = 1;
    yan_load_alert_list();
  });

  document.getElementById('yan-clear-incident').addEventListener('click', () => {
    yan_alert_incident_id = 0;
    document.getElementById('yan-incident-filter-chip').hidden = true;
    document.getElementById('yan-clear-incident').hidden = true;
    window.history.replaceState(null, '', './yan_alert_list.html');
    yan_alert_page = 1;
    yan_load_alert_list();
  });

  document.getElementById('yan-export-btn').addEventListener('click', yan_alert_export);

  document.getElementById('yan-prev-btn').addEventListener('click', () => {
    if (yan_alert_page > 1) {
      yan_alert_page -= 1;
      yan_load_alert_list();
    }
  });

  document.getElementById('yan-next-btn').addEventListener('click', () => {
    yan_alert_page += 1;
    yan_load_alert_list();
  });

  window.yan_page_search = (yan_value) => {
    document.getElementById('yan-filter-keyword').value = yan_value;
    yan_alert_page = 1;
    yan_load_alert_list();
  };

  window.yan_page_refresh = yan_load_alert_list;

  window.yan_page_time_range = (yan_value) => {
    yan_alert_apply_time_range(yan_value);
    yan_alert_page = 1;
    yan_load_alert_list();
  };

  yan_load_alert_list();
};

document.addEventListener('DOMContentLoaded', yan_alert_init);
