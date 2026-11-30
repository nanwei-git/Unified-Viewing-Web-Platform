/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 文档列表页逻辑：分页 + 关键字 + 分类筛选
// 统一请求方法由 js/yan_request.js 提供（相对路径 /api/...）

let yan_current_page = 1;
const yan_page_size = 10;

// 将状态值转换为可读文本与样式类
const yan_status_text_map = { 0: '已下架', 1: '已发布', 2: '草稿' };
const yan_status_class_map = { 0: 'is-danger', 1: 'is-success', 2: '' };

// 状态值转中文
const yan_status_text = (yan_status) => {
  return yan_status_text_map[yan_status] || '未知';
};

// 状态值转样式类
const yan_status_class = (yan_status) => {
  return yan_status_class_map[yan_status] || '';
};

// 状态值转图标类
const yan_status_icon = (yan_status) => {
  const yan_icon_map = { 0: 'yan_close', 1: 'yan_check', 2: 'yan_info' };
  return yan_icon_map[yan_status] || 'yan_info';
};

// 文件大小转可读文本
const yan_format_size = (yan_size) => {
  if (!yan_size) {
    return '-';
  }
  if (yan_size < 1024) {
    return yan_size + ' B';
  }
  if (yan_size < 1024 * 1024) {
    return (yan_size / 1024).toFixed(1) + ' KB';
  }
  return (yan_size / 1024 / 1024).toFixed(2) + ' MB';
};

// 渲染表格
const yan_render_table = (yan_list) => {
  const yan_table_body = document.getElementById('yan-table-body');

  if (!yan_list || yan_list.length === 0) {
    yan_table_body.innerHTML = '<tr><td colspan="8" class="yan-empty-tip">暂无符合条件的文档</td></tr>';
    return;
  }

  const yan_rows_html = yan_list
    .map(
      (yan_item) => `
      <tr>
        <td>${yan_item.id}</td>
        <td>${yan_item.title}</td>
        <td>${yan_item.categoryName || '-'}</td>
        <td>${yan_item.fileType || '-'}</td>
        <td>${yan_item.viewCount}</td>
        <td>${yan_item.publishDate || '-'}</td>
        <td><span class="yan-chip ${yan_status_class(yan_item.status)}"><i class="yan-icon is-sm yan-icon-prefix ${yan_status_icon(yan_item.status)}"></i>${yan_status_text(yan_item.status)}</span></td>
        <td><a class="yan-icon-action" href="./yan_document_detail.html?id=${yan_item.id}" title="查看详情" aria-label="查看详情"><i class="yan-icon yan_file-text"></i></a></td>
      </tr>`
    )
    .join('');

  yan_table_body.innerHTML = yan_rows_html;
};

// 加载文档列表
const yan_load_document_list = async () => {
  const yan_alert = document.getElementById('yan-list-alert');
  const yan_keyword = document.getElementById('yan-keyword').value.trim();
  const yan_category_id = document.getElementById('yan-category').value;

  const yan_query_params = new URLSearchParams();
  yan_query_params.set('page', yan_current_page);
  yan_query_params.set('pageSize', yan_page_size);

  if (yan_keyword) {
    yan_query_params.set('keyword', yan_keyword);
  }

  if (yan_category_id) {
    yan_query_params.set('categoryId', yan_category_id);
  }

  const yan_result = await yan_request('/api/documents?' + yan_query_params.toString());

  if (yan_result.code !== 0) {
    console.error('[文档列表加载失败]', yan_result.msg);
    document.getElementById('yan-table-body').innerHTML =
      '<tr><td colspan="8" class="yan-empty-tip">加载失败，请稍后重试</td></tr>';
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '文档列表加载失败：' + yan_result.msg;
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  const yan_data = yan_result.data;
  yan_render_table(yan_data.list);

  const yan_total_page = Math.max(Math.ceil(yan_data.total / yan_data.pageSize), 1);

  document.getElementById('yan-total-text').textContent = '共 ' + yan_data.total + ' 条';
  document.getElementById('yan-page-text').textContent =
    '第 ' + yan_data.page + ' / ' + yan_total_page + ' 页';

  document.getElementById('yan-prev-btn').disabled = yan_data.page <= 1;
  document.getElementById('yan-next-btn').disabled = yan_data.page >= yan_total_page;
};

// 加载分类下拉项
const yan_load_categories = async () => {
  const yan_result = await yan_request('/api/categories');

  if (yan_result.code !== 0) {
    console.error('[分类列表加载失败]', yan_result.msg);
    return;
  }

  const yan_select = document.getElementById('yan-category');
  const yan_options_html = yan_result.data
    .map((yan_item) => `<option value="${yan_item.id}">${yan_item.name}</option>`)
    .join('');

  yan_select.insertAdjacentHTML('beforeend', yan_options_html);
};

// 页面初始化
const yan_init_page = async () => {
  // 支持从分类目录带 categoryId 参数进入
  const yan_url_category_id = new URLSearchParams(window.location.search).get('categoryId');
  if (yan_url_category_id) {
    document.getElementById('yan-category').value = yan_url_category_id;
  }

  await yan_load_categories();
  await yan_load_document_list();

  document.getElementById('yan-search-btn').addEventListener('click', () => {
    yan_current_page = 1;
    yan_load_document_list();
  });

  document.getElementById('yan-reset-btn').addEventListener('click', () => {
    document.getElementById('yan-keyword').value = '';
    document.getElementById('yan-category').value = '';
    yan_current_page = 1;
    yan_load_document_list();
  });

  document.getElementById('yan-prev-btn').addEventListener('click', () => {
    if (yan_current_page > 1) {
      yan_current_page -= 1;
      yan_load_document_list();
    }
  });

  document.getElementById('yan-next-btn').addEventListener('click', () => {
    yan_current_page += 1;
    yan_load_document_list();
  });
};

document.addEventListener('DOMContentLoaded', yan_init_page);
