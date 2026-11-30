/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 文档详情页逻辑：根据地址栏 id 参数请求 /api/documents/:id
// 统一请求方法由 js/yan_request.js 提供（相对路径 /api/...）

// 将状态值转换为可读文本
const yan_status_text = (yan_status) => {
  const yan_map = { 0: '已下架', 1: '已发布', 2: '草稿' };
  return yan_map[yan_status] || '未知';
};

// 将阅览范围转换为可读文本
const yan_audience_text = (yan_level) => {
  const yan_map = { 1: '公开', 2: '内部', 3: '受限' };
  return yan_map[yan_level] || '未知';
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

// 渲染详情内容
const yan_render_detail = (yan_data) => {
  const yan_detail_body = document.getElementById('yan-detail-body');

  const yan_detail_rows = [
    ['文档编号', yan_data.id],
    ['文档标题', yan_data.title],
    ['所属分类', yan_data.categoryName || '-'],
    ['责任人', yan_data.ownerName || '-'],
    ['文件名称', yan_data.fileName || '-'],
    ['文件类型', yan_data.fileType || '-'],
    ['文件大小', yan_format_size(yan_data.fileSize)],
    ['存储路径', yan_data.storagePath || '-'],
    ['阅览次数', yan_data.viewCount],
    ['阅览范围', yan_audience_text(yan_data.audienceLevel)],
    ['发布状态', yan_status_text(yan_data.status)],
    ['发布日期', yan_data.publishDate || '未发布'],
    ['创建时间', yan_data.createdAt || '-'],
    ['修改时间', yan_data.updatedAt || '-']
  ];

  yan_detail_body.innerHTML = yan_detail_rows
    .map(
      (yan_row) =>
        `<div class="yan-detail-label">${yan_row[0]}</div><div class="yan-detail-value">${yan_row[1]}</div>`
    )
    .join('');
};

// 页面初始化
const yan_init_page = async () => {
  const yan_alert = document.getElementById('yan-detail-alert');
  const yan_detail_body = document.getElementById('yan-detail-body');
  let yan_result = null;

  const yan_id = new URLSearchParams(window.location.search).get('id');

  if (!yan_id) {
    // 未带 id 参数时（由首页导航直接进入）默认展示首篇文档，避免出现死链
    yan_detail_body.innerHTML = '<div class="yan-detail-label">提示</div><div>默认展示首篇文档</div>';
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '未指定文档ID，已默认展示首篇文档；如需查看其他文档请从文档列表进入。';
    yan_result = await yan_request('/api/documents/1');
  } else {
    yan_result = await yan_request('/api/documents/' + encodeURIComponent(yan_id));
  }

  if (yan_result.code !== 0) {
    console.error('[文档详情加载失败]', yan_result.msg);
    yan_detail_body.innerHTML = '<div class="yan-detail-label">错误</div><div>加载失败</div>';
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '文档详情加载失败：' + yan_result.msg;
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';
  yan_render_detail(yan_result.data);
};

document.addEventListener('DOMContentLoaded', yan_init_page);
