/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 全局主题：当前用户身份 + 用户自定义背景图
// 背景图存储在服务端并按用户隔离（backend/uploads/background/{用户ID}/），
// 因此换设备登录同一用户后背景依然跟随该用户。

const YAN_USER_STORAGE_KEY = 'yan_current_user_id';

// 读取本地保存的当前用户 ID
const yan_get_stored_user_id = () => {
  try {
    const yan_stored = window.localStorage.getItem(YAN_USER_STORAGE_KEY);
    const yan_parsed = parseInt(yan_stored, 10);
    return yan_parsed && yan_parsed > 0 ? yan_parsed : 0;
  } catch (yan_err) {
    console.error('[本地存储读取失败]', yan_err.message);
    return 0;
  }
};

// 保存当前用户 ID
const yan_store_user_id = (yan_user_id) => {
  try {
    window.localStorage.setItem(YAN_USER_STORAGE_KEY, String(yan_user_id));
  } catch (yan_err) {
    console.error('[本地存储写入失败]', yan_err.message);
  }
};

// 登录令牌本地存储键：登录成功后用于 Authorization 头
const YAN_AUTH_TOKEN_STORAGE_KEY = 'yan_auth_token';

// 读取登录令牌
const yan_get_auth_token = () => {
  try {
    return window.localStorage.getItem(YAN_AUTH_TOKEN_STORAGE_KEY) || '';
  } catch (yan_err) {
    console.error('[令牌读取失败]', yan_err.message);
    return '';
  }
};

// 保存登录令牌
const yan_store_auth_token = (yan_token) => {
  try {
    window.localStorage.setItem(YAN_AUTH_TOKEN_STORAGE_KEY, String(yan_token));
  } catch (yan_err) {
    console.error('[令牌写入失败]', yan_err.message);
  }
};

// 清除登录令牌
const yan_clear_auth_token = () => {
  try {
    window.localStorage.removeItem(YAN_AUTH_TOKEN_STORAGE_KEY);
  } catch (yan_err) {
    console.error('[令牌清除失败]', yan_err.message);
  }
};

// 是否已保存登录令牌
const yan_is_logged_in = () => Boolean(yan_get_auth_token());

// 供 yan_request 携带身份请求头：优先 Bearer 令牌，未登录时回退 X-Yan-User-Id
const yan_get_auth_headers = () => {
  const yan_token = yan_get_auth_token();

  if (yan_token) {
    return { Authorization: `Bearer ${yan_token}` };
  }

  const yan_user_id = yan_get_stored_user_id();

  if (!yan_user_id) {
    return {};
  }

  return { 'X-Yan-User-Id': String(yan_user_id) };
};

// 将背景图应用到壁纸层
const yan_apply_background = (yan_file_url) => {
  const yan_wallpaper = document.getElementById('yan-wallpaper');

  if (!yan_wallpaper) {
    return;
  }

  if (yan_file_url) {
    yan_wallpaper.style.backgroundImage = `url("${yan_file_url}")`;
    yan_wallpaper.classList.add('is-custom');
    document.body.classList.add('yan-has-custom-bg');
  } else {
    yan_wallpaper.style.backgroundImage = '';
    yan_wallpaper.classList.remove('is-custom');
    document.body.classList.remove('yan-has-custom-bg');
  }
};

// 拉取当前用户的背景并应用
const yan_load_user_background = async () => {
  const yan_user_id = yan_get_stored_user_id();

  if (!yan_user_id) {
    yan_apply_background(null);
    return null;
  }

  const yan_result = await yan_request('/api/user/background');

  if (yan_result.code !== 0) {
    console.error('[背景加载失败]', yan_result.msg);
    yan_apply_background(null);
    return null;
  }

  const yan_background = yan_result.data.background;

  if (yan_background) {
    yan_apply_background(yan_background.fileUrl);
  } else {
    yan_apply_background(null);
  }

  return yan_background;
};

// 渲染设置面板中的用户与背景信息
const yan_render_background_panel = (yan_background) => {
  const yan_thumb = document.getElementById('yan-bg-thumb');
  const yan_empty = document.getElementById('yan-bg-empty');
  const yan_origin = document.getElementById('yan-bg-origin');

  if (!yan_thumb) {
    return;
  }

  if (yan_background) {
    yan_thumb.src = yan_background.fileUrl;
    yan_thumb.classList.add('is-show');
    yan_empty.style.display = 'none';
    yan_origin.textContent = yan_background.originName || yan_background.fileName;
  } else {
    yan_thumb.removeAttribute('src');
    yan_thumb.classList.remove('is-show');
    yan_empty.style.display = 'inline';
    yan_origin.textContent = '';
  }
};

// 渲染当前用户信息
const yan_render_current_user = (yan_user) => {
  const yan_user_name = document.getElementById('yan-current-user-name');
  const yan_user_dot = document.getElementById('yan-user-dot');

  if (yan_user_name && yan_user) {
    yan_user_name.textContent = `${yan_user.realName}（${yan_user.username}）`;
  }

  if (yan_user_dot) {
    yan_user_dot.className = 'yan-status-dot' + (yan_user ? ' is-active' : '');
  }
};

// 加载可选用户列表到下拉框
const yan_load_user_options = async () => {
  const yan_select = document.getElementById('yan-user-select');

  if (!yan_select) {
    return [];
  }

  const yan_result = await yan_request('/api/users');

  if (yan_result.code !== 0) {
    console.error('[用户列表加载失败]', yan_result.msg);
    return [];
  }

  yan_select.innerHTML = yan_result.data
    .map(
      (yan_item) =>
        `<option value="${yan_item.id}">${yan_item.realName} · ${yan_item.deptName || '未分配部门'}</option>`
    )
    .join('');

  let yan_current_id = yan_get_stored_user_id();

  // 未选择过用户时默认采用列表首项，保证背景与身份始终可用
  if (!yan_current_id && yan_result.data.length > 0) {
    yan_current_id = yan_result.data[0].id;
    yan_store_user_id(yan_current_id);
  }

  if (yan_current_id) {
    yan_select.value = String(yan_current_id);
  }

  return yan_result.data;
};

// 切换当前用户：重新加载其背景
const yan_switch_user = async (yan_user_id) => {
  yan_store_user_id(yan_user_id);

  const yan_result = await yan_request('/api/user/background');

  if (yan_result.code === 0) {
    yan_render_current_user(yan_result.data.user);
    yan_render_background_panel(yan_result.data.background);
  }

  await yan_load_user_background();
};

// 上传背景图
const yan_upload_background = async (yan_file) => {
  const yan_form_data = new FormData();
  yan_form_data.append('file', yan_file);

  const yan_result = await yan_request('/api/user/background', {
    method: 'POST',
    body: yan_form_data,
    isFormData: true
  });

  if (yan_result.code === 0) {
    yan_apply_background(yan_result.data.fileUrl);
    yan_render_background_panel(yan_result.data);
  }

  return yan_result;
};

// 移除背景图
const yan_remove_background = async () => {
  const yan_result = await yan_request('/api/user/background', { method: 'DELETE' });

  if (yan_result.code === 0) {
    yan_apply_background(null);
    yan_render_background_panel(null);
  }

  return yan_result;
};

// 页面加载时自动应用当前用户的背景，使自定义背景跨页面生效
const yan_auto_apply_background = async () => {
  const yan_background = await yan_load_user_background();

  // 首页存在设置面板时同步渲染预览信息
  if (document.getElementById('yan-bg-thumb')) {
    yan_render_background_panel(yan_background);
  }

  return yan_background;
};

// 供其他脚本等待背景初始化完成，避免并发竞态
let yan_background_ready = null;

document.addEventListener('DOMContentLoaded', () => {
  yan_background_ready = yan_auto_apply_background();
});

// 等待背景初始化完成（若尚未开始则立即返回）
const yan_wait_background_ready = () => {
  return yan_background_ready || Promise.resolve(null);
};
