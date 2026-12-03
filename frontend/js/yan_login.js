/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 登录 / 注册页：令牌写入 localStorage，成功后跳转白名单内的本站相对页面

const yan_login_alert = (yan_kind, yan_message) => {
  const yan_target = document.getElementById('yan-auth-alert');

  if (!yan_target) {
    return;
  }

  yan_target.className = `yan-alert is-show ${yan_kind}`;
  yan_target.textContent = yan_message;
};

const yan_login_alert_reset = () => {
  const yan_target = document.getElementById('yan-auth-alert');

  if (!yan_target) {
    return;
  }

  yan_target.className = 'yan-alert';
  yan_target.textContent = '';
};

// 按钮 loading 态：禁用并提示进行中，结束后恢复原文案
const yan_login_set_loading = (yan_button, yan_is_loading, yan_loading_text) => {
  if (!yan_button) {
    return;
  }

  if (yan_is_loading) {
    yan_button.dataset.yanLabel = yan_button.textContent;
    yan_button.disabled = true;
    yan_button.textContent = yan_loading_text;
    return;
  }

  yan_button.disabled = false;
  yan_button.textContent = yan_button.dataset.yanLabel || '提交';
};

// 仅允许本站相对路径：以 ./ 开头或以 .html 结尾，拒绝协议、协议相对地址与路径穿越
const yan_login_is_safe_redirect = (yan_target) => {
  if (!yan_target || typeof yan_target !== 'string') {
    return false;
  }

  if (yan_target.startsWith('//') || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(yan_target)) {
    return false;
  }

  if (yan_target.includes('..')) {
    return false;
  }

  return yan_target.startsWith('./') || /^[A-Za-z0-9_-]+\.html(\?.*)?$/.test(yan_target);
};

// 读取 redirect 查询参数，非法时回到平台总览
const yan_login_redirect_target = () => {
  const yan_target = new URLSearchParams(window.location.search).get('redirect') || '';

  return yan_login_is_safe_redirect(yan_target) ? yan_target : './index.html';
};

const yan_login_switch_tab = (yan_tab_name) => {
  const yan_is_login = yan_tab_name === 'login';
  const yan_login_tab = document.getElementById('yan-tab-login');
  const yan_register_tab = document.getElementById('yan-tab-register');
  const yan_login_form = document.getElementById('yan-login-form');
  const yan_register_form = document.getElementById('yan-register-form');

  if (!yan_login_tab || !yan_register_tab || !yan_login_form || !yan_register_form) {
    return;
  }

  yan_login_tab.classList.toggle('is-active', yan_is_login);
  yan_register_tab.classList.toggle('is-active', !yan_is_login);
  yan_login_tab.setAttribute('aria-selected', yan_is_login ? 'true' : 'false');
  yan_register_tab.setAttribute('aria-selected', yan_is_login ? 'false' : 'true');
  yan_login_form.classList.toggle('is-active', yan_is_login);
  yan_register_form.classList.toggle('is-active', !yan_is_login);
  yan_login_alert_reset();
};

// 登录成功后保存令牌与用户 ID，并跳转
const yan_login_apply_session = (yan_data) => {
  if (!yan_data || !yan_data.token) {
    return false;
  }

  yan_store_auth_token(yan_data.token);

  if (yan_data.user && yan_data.user.id) {
    yan_store_user_id(yan_data.user.id);
  }

  return true;
};

const yan_login_submit = async (yan_username, yan_password) => {
  return yan_request('/api/auth/login', {
    method: 'POST',
    body: { username: yan_username, password: yan_password }
  });
};

const yan_login_handle_login = async (yan_event) => {
  yan_event.preventDefault();

  const yan_button = document.getElementById('yan-login-submit');
  const yan_username = document.getElementById('yan-login-username').value.trim();
  const yan_password = document.getElementById('yan-login-password').value;

  yan_login_alert_reset();

  if (!yan_username || !yan_password) {
    yan_login_alert('is-error', '请输入账号与密码');
    return;
  }

  yan_login_set_loading(yan_button, true, '登录中...');

  const yan_result = await yan_login_submit(yan_username, yan_password);

  if (yan_result.code === 0 && yan_login_apply_session(yan_result.data)) {
    yan_login_alert('is-success', '登录成功，正在进入平台...');
    window.location.href = yan_login_redirect_target();
    return;
  }

  yan_login_set_loading(yan_button, false);

  let yan_message = yan_result.msg;

  if (yan_result.httpStatus === 401) {
    yan_message = '账号或密码错误';
  } else if (yan_result.httpStatus === 409) {
    yan_message = '账号已存在';
  }

  yan_login_alert('is-error', '登录失败：' + yan_message);
};

// 注册成功后用刚填的账号密码自动登录；失败则切回登录标签并预填账号
const yan_login_handle_register = async (yan_event) => {
  yan_event.preventDefault();

  const yan_button = document.getElementById('yan-register-submit');
  const yan_username = document.getElementById('yan-register-username').value.trim();
  const yan_real_name = document.getElementById('yan-register-realname').value.trim();
  const yan_password = document.getElementById('yan-register-password').value;
  const yan_dept_name = document.getElementById('yan-register-dept').value.trim();
  const yan_email = document.getElementById('yan-register-email').value.trim();

  yan_login_alert_reset();

  if (yan_username.length < 3) {
    yan_login_alert('is-error', '账号长度需为 3-64 个字符');
    return;
  }

  if (!yan_real_name) {
    yan_login_alert('is-error', '请输入姓名');
    return;
  }

  if (yan_password.length < 8) {
    yan_login_alert('is-error', '密码长度不少于 8 位');
    return;
  }

  yan_login_set_loading(yan_button, true, '注册中...');

  const yan_register_result = await yan_request('/api/auth/register', {
    method: 'POST',
    body: {
      username: yan_username,
      realName: yan_real_name,
      password: yan_password,
      deptName: yan_dept_name,
      email: yan_email
    }
  });

  if (yan_register_result.code !== 0) {
    yan_login_set_loading(yan_button, false);

    let yan_message = yan_register_result.msg;

    if (yan_register_result.httpStatus === 409) {
      yan_message = '账号已存在';
    }

    yan_login_alert('is-error', '注册失败：' + yan_message);
    return;
  }

  yan_login_alert('is-success', '注册成功，正在自动登录...');

  const yan_login_result = await yan_login_submit(yan_username, yan_password);

  if (yan_login_result.code === 0 && yan_login_apply_session(yan_login_result.data)) {
    window.location.href = yan_login_redirect_target();
    return;
  }

  yan_login_set_loading(yan_button, false);
  yan_login_switch_tab('login');
  document.getElementById('yan-login-username').value = yan_username;
  document.getElementById('yan-login-password').focus();
  yan_login_alert('is-error', '注册成功，但自动登录失败，请使用刚注册的账号手动登录');
};

const yan_login_init = () => {
  // 已登录访问登录页时直接进入目标页面
  if (typeof yan_is_logged_in === 'function' && yan_is_logged_in()) {
    window.location.replace(yan_login_redirect_target());
    return;
  }

  document.getElementById('yan-tab-login').addEventListener('click', () => yan_login_switch_tab('login'));
  document.getElementById('yan-tab-register').addEventListener('click', () => yan_login_switch_tab('register'));
  document.getElementById('yan-login-form').addEventListener('submit', yan_login_handle_login);
  document.getElementById('yan-register-form').addEventListener('submit', yan_login_handle_register);
};

document.addEventListener('DOMContentLoaded', yan_login_init);
