/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 分类目录页逻辑：展示分类并跳转到对应文档列表
// 统一请求方法由 js/yan_request.js 提供（相对路径 /api/...）

// 页面初始化
const yan_init_page = async () => {
  const yan_alert = document.getElementById('yan-category-alert');
  const yan_category_grid = document.getElementById('yan-category-grid');

  const yan_result = await yan_request('/api/categories');

  if (yan_result.code !== 0) {
    console.error('[分类列表加载失败]', yan_result.msg);
    yan_category_grid.innerHTML = '<span class="yan-empty-tip">加载失败，请稍后重试</span>';
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '分类列表加载失败：' + yan_result.msg;
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  if (!yan_result.data || yan_result.data.length === 0) {
    yan_category_grid.innerHTML = '<span class="yan-empty-tip">暂无分类数据</span>';
    return;
  }

  yan_category_grid.innerHTML = yan_result.data
    .map(
      (yan_item) =>
        `<a class="yan-category-link" href="./yan_document_list.html?categoryId=${yan_item.id}"><i class="yan-icon is-sm yan-icon-prefix yan_knowledge"></i>${yan_item.name}</a>`
    )
    .join('');
};

document.addEventListener('DOMContentLoaded', yan_init_page);
