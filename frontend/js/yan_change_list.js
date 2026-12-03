/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 变更记录列表：关键字 / 环境 / 风险等级 / 状态筛选 + 分页

let yan_change_page = 1;
const YAN_CHANGE_PAGE_SIZE = 10;

const yan_change_build_query = () => {
  const yan_params = new URLSearchParams();
  const yan_keyword = document.getElementById('yan-filter-keyword').value.trim();
  const yan_env = document.getElementById('yan-filter-env').value;
  const yan_risk = document.getElementById('yan-filter-risk').value;
  const yan_status = document.getElementById('yan-filter-status').value;

  yan_params.set('page', yan_change_page);
  yan_params.set('pageSize', YAN_CHANGE_PAGE_SIZE);

  if (yan_keyword) {
    yan_params.set('keyword', yan_keyword);
  }

  if (yan_env) {
    yan_params.set('env', yan_env);
  }

  if (yan_risk) {
    yan_params.set('riskLevel', yan_risk);
  }

  if (yan_status) {
    yan_params.set('status', yan_status);
  }

  return yan_params;
};

const yan_change_render = (yan_list) => {
  const yan_tbody = document.getElementById('yan-change-tbody');

  if (!yan_list || yan_list.length === 0) {
    yan_tbody.innerHTML = '<tr><td colspan="9" class="yan-table-empty">暂无符合条件的变更</td></tr>';
    return;
  }

  yan_tbody.innerHTML = yan_list
    .map(
      (yan_item) => `
      <tr>
        <td class="yan-mono">${yan_escape_html(yan_item.code)}</td>
        <td class="yan-cell-title">
          <a href="./yan_change_detail.html?id=${yan_item.id}">${yan_escape_html(yan_item.title)}</a>
          <div class="yan-cell-sub">${yan_escape_html(yan_item.approvalStatus === 'approved' ? '审批已通过' : yan_item.approvalStatus)}</div>
        </td>
        <td><span class="yan-tag">${yan_escape_html(yan_item.version)}</span></td>
        <td>${yan_env_html(yan_item.env)}</td>
        <td>${yan_risk_html(yan_item.riskLevel)}</td>
        <td>${yan_status_html(yan_item.status)}</td>
        <td class="is-nowrap">${yan_format_datetime(yan_item.plannedAt)}</td>
        <td class="is-nowrap">${yan_format_datetime(yan_item.releasedAt)}</td>
        <td>
          <a class="yan-icon-action" href="./yan_change_detail.html?id=${yan_item.id}" title="查看变更详情" aria-label="查看变更详情">
            <i class="yan-icon yan_file-text"></i>
          </a>
        </td>
      </tr>`
    )
    .join('');
};

const yan_load_change_list = async () => {
  const yan_alert = document.getElementById('yan-list-alert');
  const yan_tbody = document.getElementById('yan-change-tbody');

  yan_tbody.innerHTML = '<tr><td colspan="9" class="yan-table-empty">加载中...</td></tr>';

  const yan_result = await yan_request('/api/changes?' + yan_change_build_query().toString());

  if (yan_result.code !== 0) {
    console.error('[变更列表加载失败]', yan_result.msg);
    yan_tbody.innerHTML = '<tr><td colspan="9" class="yan-table-empty">加载失败，请稍后重试</td></tr>';
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '变更列表加载失败：' + yan_result.msg;
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  const yan_data = yan_result.data;
  const yan_total_page = Math.max(Math.ceil(yan_data.total / yan_data.pageSize), 1);

  yan_change_render(yan_data.list);

  document.getElementById('yan-total-text').textContent = `共 ${yan_format_number(yan_data.total)} 条`;
  document.getElementById('yan-list-summary').textContent = `共 ${yan_format_number(yan_data.total)} 条`;
  document.getElementById('yan-page-text').textContent = `第 ${yan_data.page} / ${yan_total_page} 页`;
  document.getElementById('yan-prev-btn').disabled = yan_data.page <= 1;
  document.getElementById('yan-next-btn').disabled = yan_data.page >= yan_total_page;

  yan_shell_mark_updated();
};

const yan_change_init = () => {
  const yan_keyword = yan_read_url_param('keyword');
  const yan_env = yan_read_url_param('env');
  const yan_risk = yan_read_url_param('riskLevel');
  const yan_status = yan_read_url_param('status');

  if (yan_keyword) {
    document.getElementById('yan-filter-keyword').value = yan_keyword;
  }

  if (yan_env) {
    document.getElementById('yan-filter-env').value = yan_env;
  }

  if (yan_risk) {
    document.getElementById('yan-filter-risk').value = yan_risk;
  }

  if (yan_status) {
    document.getElementById('yan-filter-status').value = yan_status;
  }

  document.getElementById('yan-search-btn').addEventListener('click', () => {
    yan_change_page = 1;
    yan_load_change_list();
  });

  document.getElementById('yan-filter-keyword').addEventListener('keydown', (yan_event) => {
    if (yan_event.key === 'Enter') {
      yan_event.preventDefault();
      yan_change_page = 1;
      yan_load_change_list();
    }
  });

  document.getElementById('yan-reset-btn').addEventListener('click', () => {
    document.getElementById('yan-filter-keyword').value = '';
    document.getElementById('yan-filter-env').value = '';
    document.getElementById('yan-filter-risk').value = '';
    document.getElementById('yan-filter-status').value = '';
    yan_change_page = 1;
    yan_load_change_list();
  });

  document.getElementById('yan-prev-btn').addEventListener('click', () => {
    if (yan_change_page > 1) {
      yan_change_page -= 1;
      yan_load_change_list();
    }
  });

  document.getElementById('yan-next-btn').addEventListener('click', () => {
    yan_change_page += 1;
    yan_load_change_list();
  });

  window.yan_page_search = (yan_value) => {
    document.getElementById('yan-filter-keyword').value = yan_value;
    yan_change_page = 1;
    yan_load_change_list();
  };

  window.yan_page_refresh = yan_load_change_list;

  yan_load_change_list();
};

document.addEventListener('DOMContentLoaded', yan_change_init);
