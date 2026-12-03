/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 全局搜索页：调用 /api/search，聚合告警、故障、变更、知识与文档
// 统一请求方法由 js/yan_request.js 提供（相对路径 /api/...）

const YAN_SEARCH_PAGE_SIZE = 10;

const YAN_SEARCH_TYPE_META = {
  alert: { label: '告警', icon: 'yan_alert', href: (yan_id) => `./yan_alert_detail.html?id=${yan_id}` },
  incident: { label: '故障', icon: 'yan_critical-role', href: (yan_id) => `./yan_incident_detail.html?id=${yan_id}` },
  change: { label: '变更', icon: 'yan_a-nav_Self-developedworkflow', href: (yan_id) => `./yan_change_detail.html?id=${yan_id}` },
  knowledge: { label: '知识', icon: 'yan_knowledge', href: (yan_id) => `./yan_knowledge_detail.html?id=${yan_id}` },
  document: { label: '文档', icon: 'yan_file-text', href: (yan_id) => `./yan_document_detail.html?id=${yan_id}` }
};

let yan_search_page = 1;
let yan_search_keyword = '';

const yan_search_get_input = () => document.getElementById('yan-search-keyword');

const yan_search_update_url = (yan_keyword) => {
  const yan_url = yan_keyword ? `./yan_search.html?keyword=${encodeURIComponent(yan_keyword)}` : './yan_search.html';

  window.history.replaceState(null, '', yan_url);
};

const yan_search_render_results = (yan_data) => {
  const yan_target = document.getElementById('yan-search-results');
  const yan_summary = document.getElementById('yan-search-summary');
  const yan_total_text = document.getElementById('yan-search-total-text');
  const yan_page_text = document.getElementById('yan-search-page-text');
  const yan_prev = document.getElementById('yan-search-prev');
  const yan_next = document.getElementById('yan-search-next');

  if (!yan_target) {
    return;
  }

  const yan_counts = yan_data.counts || {};
  const yan_count_text = [
    `告警 ${yan_counts.alert || 0}`,
    `故障 ${yan_counts.incident || 0}`,
    `变更 ${yan_counts.change || 0}`,
    `知识 ${yan_counts.knowledge || 0}`,
    `文档 ${yan_counts.document || 0}`
  ].join(' / ');

  if (!yan_data.list || yan_data.list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">没有找到匹配结果，请更换关键词</div>';
  } else {
    yan_target.innerHTML = yan_data.list
      .map((yan_item) => {
        const yan_meta = YAN_SEARCH_TYPE_META[yan_item.type] || {
          label: yan_item.typeLabel || '结果',
          icon: 'yan_info',
          href: () => './index.html'
        };

        return `
          <a class="yan-feed-item" href="${yan_meta.href(yan_item.id)}">
            <span class="yan-chip is-accent">${yan_escape_html(yan_meta.label)}</span>
            <div class="yan-feed-main">
              <div class="yan-feed-title">${yan_escape_html(yan_item.title)}</div>
              <div class="yan-feed-meta">${yan_escape_html(yan_item.subtitle)}</div>
            </div>
            <div class="yan-feed-side">
              <i class="yan-icon ${yan_meta.icon}"></i>
            </div>
          </a>`;
      })
      .join('');
  }

  if (yan_summary) {
    yan_summary.textContent = `关键词「${yan_data.keyword}」· ${yan_count_text}`;
  }

  if (yan_total_text) {
    yan_total_text.textContent = `共 ${yan_data.total} 条`;
  }

  const yan_total_page = Math.max(Math.ceil(yan_data.total / yan_data.pageSize), 1);

  if (yan_page_text) {
    yan_page_text.textContent = `第 ${yan_data.page} / ${yan_total_page} 页`;
  }

  if (yan_prev) {
    yan_prev.disabled = yan_data.page <= 1;
  }

  if (yan_next) {
    yan_next.disabled = yan_data.page >= yan_total_page;
  }
};

const yan_load_search = async () => {
  const yan_input = yan_search_get_input();
  const yan_alert = document.getElementById('yan-search-alert');
  const yan_target = document.getElementById('yan-search-results');

  if (!yan_input || !yan_target) {
    return;
  }

  yan_search_keyword = yan_input.value.trim();

  if (!yan_search_keyword) {
    yan_target.innerHTML = '<div class="yan-empty-box">输入关键词后展示跨实体搜索结果</div>';

    const yan_summary = document.getElementById('yan-search-summary');
    const yan_total_text = document.getElementById('yan-search-total-text');
    const yan_page_text = document.getElementById('yan-search-page-text');
    const yan_prev = document.getElementById('yan-search-prev');
    const yan_next = document.getElementById('yan-search-next');

    if (yan_summary) {
      yan_summary.textContent = '输入关键词开始搜索';
    }

    if (yan_total_text) {
      yan_total_text.textContent = '共 0 条';
    }

    if (yan_page_text) {
      yan_page_text.textContent = '第 1 / 1 页';
    }

    if (yan_prev) {
      yan_prev.disabled = true;
    }

    if (yan_next) {
      yan_next.disabled = true;
    }

    return;
  }

  const yan_query = new URLSearchParams();
  yan_query.set('keyword', yan_search_keyword);
  yan_query.set('page', yan_search_page);
  yan_query.set('pageSize', YAN_SEARCH_PAGE_SIZE);

  const yan_result = await yan_request('/api/search?' + yan_query.toString());

  if (yan_result.code !== 0) {
    console.error('[全局搜索失败]', yan_result.msg);
    yan_target.innerHTML = '<div class="yan-empty-box">搜索失败，请稍后重试</div>';

    if (yan_alert) {
      yan_alert.className = 'yan-alert is-show is-error';
      yan_alert.textContent = '搜索失败：' + yan_result.msg;
    }

    return;
  }

  if (yan_alert) {
    yan_alert.className = 'yan-alert';
    yan_alert.textContent = '';
  }

  yan_search_update_url(yan_search_keyword);
  yan_search_render_results(yan_result.data);

  if (typeof yan_shell_mark_updated === 'function') {
    yan_shell_mark_updated();
  }
};

const yan_init_search_page = () => {
  const yan_input = yan_search_get_input();
  const yan_button = document.getElementById('yan-search-btn');
  const yan_reset = document.getElementById('yan-search-reset-btn');
  const yan_prev = document.getElementById('yan-search-prev');
  const yan_next = document.getElementById('yan-search-next');

  const yan_url_keyword = new URLSearchParams(window.location.search).get('keyword') || '';

  if (yan_input && yan_url_keyword) {
    yan_input.value = yan_url_keyword;
  }

  if (yan_input) {
    yan_input.addEventListener('keydown', (yan_event) => {
      if (yan_event.key === 'Enter') {
        yan_event.preventDefault();
        yan_search_page = 1;
        yan_load_search();
      }
    });
  }

  if (yan_button) {
    yan_button.addEventListener('click', () => {
      yan_search_page = 1;
      yan_load_search();
    });
  }

  if (yan_reset) {
    yan_reset.addEventListener('click', () => {
      if (yan_input) {
        yan_input.value = '';
      }

      yan_search_page = 1;
      yan_search_keyword = '';
      yan_search_update_url('');
      yan_load_search();
    });
  }

  if (yan_prev) {
    yan_prev.addEventListener('click', () => {
      if (yan_search_page > 1) {
        yan_search_page -= 1;
        yan_load_search();
      }
    });
  }

  if (yan_next) {
    yan_next.addEventListener('click', () => {
      yan_search_page += 1;
      yan_load_search();
    });
  }

  if (yan_url_keyword) {
    yan_load_search();
  }
};

window.yan_page_search = (yan_keyword) => {
  const yan_input = yan_search_get_input();

  if (yan_input) {
    yan_input.value = yan_keyword || '';
  }

  yan_search_page = 1;
  yan_load_search();
};

window.yan_page_refresh = () => {
  yan_search_page = 1;
  return yan_load_search();
};

document.addEventListener('DOMContentLoaded', yan_init_search_page);
