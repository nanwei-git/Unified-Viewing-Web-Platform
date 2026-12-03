/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 系统设置：只读平台参数、浏览器本地偏好、当前用户与自定义背景

const yan_settings_alert = (yan_kind, yan_message) => {
  const yan_target = document.getElementById('yan-settings-alert');

  yan_target.className = `yan-alert is-show ${yan_kind}`;
  yan_target.textContent = yan_message;
};

const yan_background_alert = (yan_kind, yan_message) => {
  const yan_target = document.getElementById('yan-bg-alert');

  yan_target.className = `yan-alert is-show ${yan_kind}`;
  yan_target.textContent = yan_message;
};

const yan_load_platform_settings = async () => {
  const yan_result = await yan_request('/api/settings');

  if (yan_result.code !== 0) {
    console.error('[系统设置加载失败]', yan_result.msg);
    yan_settings_alert('is-error', '系统设置加载失败：' + yan_result.msg);
    return;
  }

  const yan_data = yan_result.data;

  document.getElementById('yan-platform-name').textContent = yan_data.platformName;
  document.getElementById('yan-platform-subtitle').textContent = yan_data.platformSubtitle;
  document.getElementById('yan-platform-version').textContent = `v${yan_data.version} · 端口 ${yan_data.port}`;

  const yan_db_state = document.getElementById('yan-db-state');

  if (yan_data.database === 'connected') {
    yan_db_state.innerHTML = '<span class="yan-status-dot is-active"></span>数据库已连接';
  } else {
    yan_db_state.innerHTML = '<span class="yan-status-dot is-error"></span>数据库连接异常';
  }

  yan_shell_mark_updated();
};

const yan_load_preferences = () => {
  const yan_refresh = parseInt(window.localStorage.getItem('yan_refresh_interval'), 10);
  const yan_range = window.localStorage.getItem('yan_default_time_range') || 'all';
  const yan_refresh_select = document.getElementById('yan-refresh-interval');
  const yan_range_select = document.getElementById('yan-default-range');

  if ([15, 30, 60, 120, 300].includes(yan_refresh)) {
    yan_refresh_select.value = String(yan_refresh);
  } else {
    yan_refresh_select.value = '60';
  }

  if (['all', '1h', '24h', '7d'].includes(yan_range)) {
    yan_range_select.value = yan_range;
  } else {
    yan_range_select.value = 'all';
  }
};

const yan_save_preferences = () => {
  const yan_refresh = parseInt(document.getElementById('yan-refresh-interval').value, 10);
  const yan_range = document.getElementById('yan-default-range').value;

  try {
    window.localStorage.setItem('yan_refresh_interval', String(yan_refresh));
    window.localStorage.setItem('yan_default_time_range', yan_range);
    window.sessionStorage.setItem('yan_time_range', yan_range);
  } catch (yan_err) {
    console.error('[本地偏好保存失败]', yan_err.message);
    yan_settings_alert('is-error', '本地偏好保存失败，请检查浏览器存储权限');
    return;
  }

  const yan_topbar_range = document.getElementById('yan-topbar-range');

  if (yan_topbar_range) {
    yan_topbar_range.value = yan_range;
  }

  yan_settings_alert('is-success', `本地偏好已保存：状态轮询 ${yan_refresh} 秒，默认时间范围已更新`);
};

const yan_settings_load_users = async () => {
  const yan_users = await yan_load_user_options();
  const yan_select = document.getElementById('yan-user-select');
  const yan_current_id = parseInt(yan_select.value, 10);
  const yan_user = yan_users.find((yan_item) => yan_item.id === yan_current_id);

  if (yan_user) {
    document.getElementById('yan-current-user-name').textContent =
      `${yan_user.realName}（${yan_user.deptName || '未分配部门'}）`;
  }

  // 身份确定后重新拉取该用户的背景，避免首次进入设置页时背景未应用
  const yan_background = await yan_load_user_background();
  yan_render_background_panel(yan_background);

  yan_select.addEventListener('change', () => {
    yan_store_user_id(parseInt(yan_select.value, 10));
    window.location.reload();
  });
};

const yan_settings_init = async () => {
  yan_load_preferences();
  await yan_load_platform_settings();
  await yan_settings_load_users();

  document.getElementById('yan-save-settings').addEventListener('click', yan_save_preferences);

  document.getElementById('yan-bg-file').addEventListener('change', async (yan_event) => {
    const yan_file = yan_event.target.files && yan_event.target.files[0];

    if (!yan_file) {
      return;
    }

    const yan_allowed_types = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    if (!yan_allowed_types.includes(yan_file.type)) {
      yan_background_alert('is-error', '仅支持 JPG、PNG、WEBP、GIF 格式的图片');
      yan_event.target.value = '';
      return;
    }

    if (yan_file.size > 8 * 1024 * 1024) {
      yan_background_alert('is-error', '图片大小不能超过 8MB');
      yan_event.target.value = '';
      return;
    }

    const yan_result = await yan_upload_background(yan_file);

    if (yan_result.code === 0) {
      yan_background_alert('is-success', `背景已更新：${yan_result.data.originName || yan_result.data.fileName}`);
    } else {
      console.error('[背景上传失败]', yan_result.msg);
      yan_background_alert('is-error', '背景上传失败：' + yan_result.msg);
    }

    yan_event.target.value = '';
  });

  document.getElementById('yan-bg-remove').addEventListener('click', async () => {
    const yan_result = await yan_remove_background();

    if (yan_result.code === 0) {
      yan_background_alert('is-success', '自定义背景已移除');
    } else {
      console.error('[背景移除失败]', yan_result.msg);
      yan_background_alert('is-error', '背景移除失败：' + yan_result.msg);
    }
  });

  window.yan_page_refresh = yan_load_platform_settings;
};

document.addEventListener('DOMContentLoaded', yan_settings_init);
