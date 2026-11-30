/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 首页逻辑：健康检查 + 个性化设置（当前用户、自定义背景、背景动画开关）
// 统一请求方法由 js/yan_request.js 提供，身份与背景由 js/yan_theme.js 提供

// 更新健康检查状态
const yan_render_health = (yan_state, yan_text, yan_extra) => {
  const yan_status_tag = document.getElementById('yan-health-tag');
  const yan_status_text = document.getElementById('yan-health-text');
  const yan_status_dot = document.getElementById('yan-health-dot');

  yan_status_tag.className = 'yan-chip ' + yan_state;
  yan_status_tag.textContent = yan_text;
  yan_status_text.textContent = yan_extra || '';

  if (yan_status_dot) {
    yan_status_dot.className = 'yan-status-dot ' + (yan_state === 'is-success' ? 'is-active' : 'is-error');
  }
};

// 调用 /api/health 检查后端与数据库状态
const yan_check_health = async () => {
  const yan_btn = document.getElementById('yan-health-btn');
  const yan_status_tag = document.getElementById('yan-health-tag');

  yan_btn.disabled = true;
  yan_status_tag.className = 'yan-chip is-info';
  yan_status_tag.textContent = '检查中';
  document.getElementById('yan-health-text').textContent = '检查中...';

  const yan_result = await yan_request('/api/health');

  yan_btn.disabled = false;

  if (yan_result.code === 0) {
    yan_render_health('is-success', '服务正常', '数据库：' + yan_result.data.database + ' | 服务器时间：' + yan_result.data.serverTime);
  } else {
    yan_render_health('is-danger', '服务异常', yan_result.msg);
  }
};

// 设置面板提示
const yan_show_settings_alert = (yan_state, yan_text) => {
  const yan_alert = document.getElementById('yan-settings-alert');

  if (!yan_alert) {
    return;
  }

  yan_alert.className = 'yan-alert is-show ' + yan_state;
  yan_alert.textContent = yan_text;
};

// 清空设置面板提示
const yan_clear_settings_alert = () => {
  const yan_alert = document.getElementById('yan-settings-alert');

  if (yan_alert) {
    yan_alert.className = 'yan-alert';
    yan_alert.textContent = '';
  }
};

// Canvas 粒子动画开关
const yan_toggle_canvas = (yan_enabled) => {
  const yan_canvas = document.getElementById('yan-bg-canvas');

  if (!yan_canvas) {
    return;
  }

  yan_canvas.style.display = yan_enabled ? 'block' : 'none';
};

// 背景动画开关状态持久化
const YAN_CANVAS_STORAGE_KEY = 'yan_canvas_enabled';

const yan_get_canvas_preference = () => {
  try {
    const yan_stored = window.localStorage.getItem(YAN_CANVAS_STORAGE_KEY);
    return yan_stored === null ? true : yan_stored === '1';
  } catch (yan_err) {
    console.error('[本地存储读取失败]', yan_err.message);
    return true;
  }
};

const yan_store_canvas_preference = (yan_enabled) => {
  try {
    window.localStorage.setItem(YAN_CANVAS_STORAGE_KEY, yan_enabled ? '1' : '0');
  } catch (yan_err) {
    console.error('[本地存储写入失败]', yan_err.message);
  }
};

// 处理背景文件选择
const yan_handle_file_change = async (yan_event) => {
  const yan_file = yan_event.target.files && yan_event.target.files[0];

  if (!yan_file) {
    return;
  }

  if (yan_file.size > 8 * 1024 * 1024) {
    yan_show_settings_alert('is-error', '图片大小超过 8MB 上限，请选择更小的文件。');
    yan_event.target.value = '';
    return;
  }

  yan_show_settings_alert('is-info', '正在上传背景图片...');

  const yan_result = await yan_upload_background(yan_file);

  if (yan_result.code === 0) {
    yan_show_settings_alert('is-success', '背景上传成功，已应用到当前用户。');
  } else {
    yan_show_settings_alert('is-error', '背景上传失败：' + yan_result.msg);
  }

  yan_event.target.value = '';
};

// 页面初始化
const yan_init_page = async () => {
  const yan_btn = document.getElementById('yan-health-btn');

  if (yan_btn) {
    yan_btn.addEventListener('click', () => {
      yan_check_health();
    });
  }

  // 恢复背景动画开关偏好
  const yan_canvas_switch = document.getElementById('yan-canvas-switch');
  if (yan_canvas_switch) {
    yan_canvas_switch.checked = yan_get_canvas_preference();
    yan_toggle_canvas(yan_canvas_switch.checked);

    yan_canvas_switch.addEventListener('change', () => {
      yan_store_canvas_preference(yan_canvas_switch.checked);
      yan_toggle_canvas(yan_canvas_switch.checked);
    });
  }

  // 加载可选用户并恢复当前用户背景
  await yan_load_user_options();

  const yan_user_select = document.getElementById('yan-user-select');
  if (yan_user_select) {
    yan_user_select.addEventListener('change', () => {
      yan_switch_user(yan_user_select.value);
    });
  }

  const yan_bg_file = document.getElementById('yan-bg-file');
  if (yan_bg_file) {
    yan_bg_file.addEventListener('change', yan_handle_file_change);
  }

  const yan_bg_remove = document.getElementById('yan-bg-remove');
  if (yan_bg_remove) {
    yan_bg_remove.addEventListener('click', async () => {
      yan_clear_settings_alert();
      const yan_result = await yan_remove_background();

      if (yan_result.code === 0) {
        yan_show_settings_alert('is-success', '已移除当前用户的自定义背景。');
      } else {
        yan_show_settings_alert('is-error', '移除失败：' + yan_result.msg);
      }
    });
  }

  // 等待背景初始化完成后再读取用户信息，避免竞态
  await yan_wait_background_ready();

  const yan_user_id = yan_get_stored_user_id();
  if (yan_user_id) {
    const yan_result = await yan_request('/api/user/background');
    if (yan_result.code === 0) {
      yan_render_current_user(yan_result.data.user);
    }
  }

  await yan_check_health();
};

document.addEventListener('DOMContentLoaded', yan_init_page);
