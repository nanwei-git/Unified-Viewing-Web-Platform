/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 首页逻辑：调用 /api/health 检查后端与数据库状态
// 统一请求方法由 js/yan_request.js 提供（相对路径 /api/...）

// 更新健康检查状态标签与提示
const yan_render_health = (yan_state, yan_text, yan_extra) => {
  const yan_status_tag = document.getElementById('yan-health-tag');
  const yan_status_text = document.getElementById('yan-health-text');

  yan_status_tag.className = 'yan-status-tag ' + yan_state;
  yan_status_tag.textContent = yan_text;
  yan_status_text.textContent = yan_extra || '';
};

// 调用 /api/health 检查后端与数据库状态
const yan_check_health = async () => {
  const yan_btn = document.getElementById('yan-health-btn');
  const yan_status_tag = document.getElementById('yan-health-tag');
  const yan_alert = document.getElementById('yan-health-alert');

  yan_btn.disabled = true;
  yan_status_tag.className = 'yan-status-tag is-loading';
  document.getElementById('yan-health-text').textContent = '检查中...';

  const yan_result = await yan_request('/api/health');

  yan_btn.disabled = false;

  if (yan_result.code === 0) {
    yan_render_health('is-success', '服务正常', '数据库：' + yan_result.data.database + ' | 服务器时间：' + yan_result.data.serverTime);
    yan_alert.className = 'yan-alert is-show is-success';
    yan_alert.textContent = '后端服务与数据库连接正常。';
  } else {
    yan_render_health('is-error', '服务异常', yan_result.msg);
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '健康检查失败：' + yan_result.msg;
  }
};

// 页面初始化
const yan_init_page = () => {
  const yan_btn = document.getElementById('yan-health-btn');

  if (yan_btn) {
    yan_btn.addEventListener('click', () => {
      yan_check_health();
    });
  }

  yan_check_health();
};

document.addEventListener('DOMContentLoaded', yan_init_page);
