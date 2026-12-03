/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 知识库卡片列表：标题 / 标签检索 + 分类与状态筛选 + 分页

let yan_knowledge_page = 1;
const YAN_KNOWLEDGE_PAGE_SIZE = 9;

const yan_knowledge_build_query = () => {
  const yan_params = new URLSearchParams();
  const yan_keyword = document.getElementById('yan-filter-keyword').value.trim();
  const yan_category = document.getElementById('yan-filter-category').value;
  const yan_status = document.getElementById('yan-filter-status').value;

  yan_params.set('page', yan_knowledge_page);
  yan_params.set('pageSize', YAN_KNOWLEDGE_PAGE_SIZE);

  if (yan_keyword) {
    yan_params.set('keyword', yan_keyword);
  }

  if (yan_category) {
    yan_params.set('category', yan_category);
  }

  if (yan_status) {
    yan_params.set('status', yan_status);
  }

  return yan_params;
};

const yan_knowledge_render = (yan_list) => {
  const yan_grid = document.getElementById('yan-knowledge-grid');

  if (!yan_list || yan_list.length === 0) {
    yan_grid.innerHTML = '<div class="yan-empty-box" style="grid-column: 1 / -1;">暂无符合条件的知识条目</div>';
    return;
  }

  yan_grid.innerHTML = yan_list
    .map((yan_item) => {
      const yan_tags = (yan_item.tags || '')
        .split(',')
        .map((yan_tag) => yan_tag.trim())
        .filter(Boolean)
        .slice(0, 4)
        .map((yan_tag) => `<span class="yan-tag">${yan_escape_html(yan_tag)}</span>`)
        .join('');

      return `
        <a class="yan-knowledge-card yan-glass" href="./yan_knowledge_detail.html?id=${yan_item.id}">
          <div class="yan-knowledge-title">${yan_escape_html(yan_item.title)}</div>
          <div style="margin-bottom: 8px;">${yan_category_html(yan_item.category)}</div>
          <div class="yan-knowledge-summary">${yan_escape_html(yan_item.summary || '暂无摘要')}</div>
          <div class="yan-knowledge-foot">
            ${yan_tags}
            <span class="yan-pager-spacer"></span>
            ${yan_status_html(yan_item.status)}
            <span>更新于 ${yan_format_datetime(yan_item.updatedAt)}</span>
          </div>
        </a>`;
    })
    .join('');
};

const yan_load_knowledge_list = async () => {
  const yan_alert = document.getElementById('yan-list-alert');
  const yan_result = await yan_request('/api/knowledge?' + yan_knowledge_build_query().toString());

  if (yan_result.code !== 0) {
    console.error('[知识库列表加载失败]', yan_result.msg);
    document.getElementById('yan-knowledge-grid').innerHTML =
      '<div class="yan-empty-box" style="grid-column: 1 / -1;">加载失败，请稍后重试</div>';
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '知识库列表加载失败：' + yan_result.msg;
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  const yan_data = yan_result.data;
  const yan_total_page = Math.max(Math.ceil(yan_data.total / yan_data.pageSize), 1);

  yan_knowledge_render(yan_data.list);

  document.getElementById('yan-total-text').textContent = `共 ${yan_format_number(yan_data.total)} 条`;
  document.getElementById('yan-list-summary').textContent = `共 ${yan_format_number(yan_data.total)} 条`;
  document.getElementById('yan-page-text').textContent = `第 ${yan_data.page} / ${yan_total_page} 页`;
  document.getElementById('yan-prev-btn').disabled = yan_data.page <= 1;
  document.getElementById('yan-next-btn').disabled = yan_data.page >= yan_total_page;

  yan_shell_mark_updated();
};

const yan_knowledge_init = () => {
  const yan_keyword = yan_read_url_param('keyword');
  const yan_category = yan_read_url_param('category');
  const yan_status = yan_read_url_param('status');

  if (yan_keyword) {
    document.getElementById('yan-filter-keyword').value = yan_keyword;
  }

  if (yan_category) {
    document.getElementById('yan-filter-category').value = yan_category;
  }

  if (yan_status) {
    document.getElementById('yan-filter-status').value = yan_status;
  }

  document.getElementById('yan-search-btn').addEventListener('click', () => {
    yan_knowledge_page = 1;
    yan_load_knowledge_list();
  });

  document.getElementById('yan-filter-keyword').addEventListener('keydown', (yan_event) => {
    if (yan_event.key === 'Enter') {
      yan_event.preventDefault();
      yan_knowledge_page = 1;
      yan_load_knowledge_list();
    }
  });

  document.getElementById('yan-reset-btn').addEventListener('click', () => {
    document.getElementById('yan-filter-keyword').value = '';
    document.getElementById('yan-filter-category').value = '';
    document.getElementById('yan-filter-status').value = '';
    yan_knowledge_page = 1;
    yan_load_knowledge_list();
  });

  document.getElementById('yan-prev-btn').addEventListener('click', () => {
    if (yan_knowledge_page > 1) {
      yan_knowledge_page -= 1;
      yan_load_knowledge_list();
    }
  });

  document.getElementById('yan-next-btn').addEventListener('click', () => {
    yan_knowledge_page += 1;
    yan_load_knowledge_list();
  });

  window.yan_page_search = (yan_value) => {
    document.getElementById('yan-filter-keyword').value = yan_value;
    yan_knowledge_page = 1;
    yan_load_knowledge_list();
  };

  window.yan_page_refresh = yan_load_knowledge_list;

  yan_load_knowledge_list();
};

document.addEventListener('DOMContentLoaded', yan_knowledge_init);
