/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 */

// 登录页：账号密码换取令牌，成功后跳转白名单内的本站相对页面

const yan_login_handle = async (yan_event) => {
  yan_event.preventDefault();

  const yan_button = document.getElementById('yan-login-submit');
  const yan_username = document.getElementById('yan-login-username').value.trim();
  const yan_password = document.getElementById('yan-login-password').value;

  yan_auth_notice_reset();

  if (!yan_username || !yan_password) {
    yan_auth_notice('is-error', '请输入账号与密码');
    return;
  }

  yan_auth_loading(yan_button, true, '登录中...');

  const yan_result = await yan_auth_login_submit(yan_username, yan_password);

  if (yan_result.code === 0 && yan_auth_store_session(yan_result.data)) {
    yan_auth_notice('is-success', '登录成功，正在进入平台...');
    window.location.href = yan_auth_redirect_target();
    return;
  }

  yan_auth_loading(yan_button, false);

  let yan_message = yan_result.msg;

  if (yan_result.httpStatus === 401) {
    yan_message = '账号或密码错误';
  }

  yan_auth_notice('is-error', '登录失败：' + yan_message);
};

const yan_login_init = () => {
  // 已登录访问登录页时直接进入目标页面
  if (typeof yan_is_logged_in === 'function' && yan_is_logged_in()) {
    window.location.replace(yan_auth_redirect_target());
    return;
  }

  // 从注册页跳回时带上账号，便于直接输入密码
  const yan_username_input = document.getElementById('yan-login-username');
  const yan_prefill = new URLSearchParams(window.location.search).get('username') || '';

  if (yan_username_input && yan_prefill) {
    yan_username_input.value = yan_prefill;
    document.getElementById('yan-login-password').focus();
  }

  document.getElementById('yan-login-form').addEventListener('submit', yan_login_handle);
};

document.addEventListener('DOMContentLoaded', yan_login_init);
