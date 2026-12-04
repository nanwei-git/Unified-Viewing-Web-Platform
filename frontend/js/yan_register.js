/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-04，最后修改日期 2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 */

// 注册页：注册成功后自动登录，失败时回到登录页并预填账号

const yan_register_handle = async (yan_event) => {
  yan_event.preventDefault();

  const yan_button = document.getElementById('yan-register-submit');
  const yan_username = document.getElementById('yan-register-username').value.trim();
  const yan_real_name = document.getElementById('yan-register-realname').value.trim();
  const yan_password = document.getElementById('yan-register-password').value;
  const yan_dept_name = document.getElementById('yan-register-dept').value.trim();
  const yan_email = document.getElementById('yan-register-email').value.trim();

  yan_auth_notice_reset();

  if (yan_username.length < 3) {
    yan_auth_notice('is-error', '账号长度需为 3-64 个字符');
    return;
  }

  if (!yan_real_name) {
    yan_auth_notice('is-error', '请输入姓名');
    return;
  }

  if (yan_password.length < 8) {
    yan_auth_notice('is-error', '密码长度不少于 8 位');
    return;
  }

  yan_auth_loading(yan_button, true, '注册中...');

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
    yan_auth_loading(yan_button, false);

    let yan_message = yan_register_result.msg;

    if (yan_register_result.httpStatus === 409) {
      yan_message = '账号已存在';
    }

    yan_auth_notice('is-error', '注册失败：' + yan_message);
    return;
  }

  yan_auth_notice('is-success', '注册成功，正在自动登录...');

  const yan_login_result = await yan_auth_login_submit(yan_username, yan_password);

  if (yan_login_result.code === 0 && yan_auth_store_session(yan_login_result.data)) {
    window.location.href = yan_auth_redirect_target();
    return;
  }

  // 自动登录失败时回到登录页，账号已预填
  window.location.href = './yan_login.html?username=' + encodeURIComponent(yan_username);
};

const yan_register_init = () => {
  if (typeof yan_is_logged_in === 'function' && yan_is_logged_in()) {
    window.location.replace(yan_auth_redirect_target());
    return;
  }

  document.getElementById('yan-register-form').addEventListener('submit', yan_register_handle);
};

document.addEventListener('DOMContentLoaded', yan_register_init);
