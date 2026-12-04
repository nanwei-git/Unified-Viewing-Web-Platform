/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-04，最后修改日期 2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 */

// 登录页与注册页共用：提示条、按钮进行态、跳转白名单与令牌落地

const yan_auth_notice = (yan_kind, yan_message) => {
  const yan_target = document.getElementById('yan-auth-alert');

  if (!yan_target) {
    return;
  }

  yan_target.className = `yan-alert is-show ${yan_kind}`;
  yan_target.textContent = yan_message;
};

const yan_auth_notice_reset = () => {
  const yan_target = document.getElementById('yan-auth-alert');

  if (!yan_target) {
    return;
  }

  yan_target.className = 'yan-alert';
  yan_target.textContent = '';
};

// 按钮 loading 态：禁用并提示进行中，结束后恢复原文案
const yan_auth_loading = (yan_button, yan_is_loading, yan_loading_text) => {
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
const yan_auth_safe_redirect = (yan_target) => {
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
const yan_auth_redirect_target = () => {
  const yan_target = new URLSearchParams(window.location.search).get('redirect') || '';

  return yan_auth_safe_redirect(yan_target) ? yan_target : './index.html';
};

// 登录成功后保存令牌与用户 ID
const yan_auth_store_session = (yan_data) => {
  if (!yan_data || !yan_data.token) {
    return false;
  }

  yan_store_auth_token(yan_data.token);

  if (yan_data.user && yan_data.user.id) {
    yan_store_user_id(yan_data.user.id);
  }

  return true;
};

const yan_auth_login_submit = (yan_username, yan_password) => {
  return yan_request('/api/auth/login', {
    method: 'POST',
    body: { username: yan_username, password: yan_password }
  });
};
