/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 个人中心：资料展示与修改、改密、退出登录
// 未登录时只显示可见提示，不发起受保护请求

const yan_profile_role_map = {
  yan_admin: '平台管理员',
  yan_maintain: '运维工程师',
  yan_develop: '研发工程师',
  yan_test: '测试工程师',
  yan_viewer: '只读查阅'
};

const yan_profile_alert = (yan_kind, yan_message) => {
  const yan_target = document.getElementById('yan-profile-alert');

  if (!yan_target) {
    return;
  }

  yan_target.className = `yan-alert is-show ${yan_kind}`;
  yan_target.textContent = yan_message;
};

const yan_profile_alert_reset = () => {
  const yan_target = document.getElementById('yan-profile-alert');

  if (!yan_target) {
    return;
  }

  yan_target.className = 'yan-alert';
  yan_target.textContent = '';
};

const yan_profile_set_loading = (yan_button, yan_is_loading, yan_loading_text) => {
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

const yan_profile_show_guest = (yan_message) => {
  const yan_guest = document.getElementById('yan-profile-guest');
  const yan_content = document.getElementById('yan-profile-content');

  if (yan_guest) {
    yan_guest.hidden = false;
  }

  if (yan_content) {
    yan_content.hidden = true;
  }

  if (yan_message) {
    yan_profile_alert('is-error', yan_message);
  }
};

const yan_profile_format_datetime = (yan_value) => {
  if (!yan_value) {
    return '-';
  }

  if (typeof yan_format_datetime === 'function') {
    return yan_format_datetime(yan_value);
  }

  return String(yan_value).slice(0, 16);
};

const yan_profile_render = (yan_user) => {
  if (!yan_user) {
    return;
  }

  const yan_set_text = (yan_id, yan_text) => {
    const yan_target = document.getElementById(yan_id);

    if (yan_target) {
      yan_target.textContent = yan_text;
    }
  };

  yan_set_text('yan-profile-username', yan_user.username || '-');
  yan_set_text('yan-profile-realname', yan_user.realName || '-');
  yan_set_text('yan-profile-role', yan_profile_role_map[yan_user.role] || yan_user.role || '-');
  yan_set_text('yan-profile-dept', yan_user.deptName || '未分配部门');
  yan_set_text('yan-profile-email', yan_user.email || '-');
  yan_set_text('yan-profile-created', yan_profile_format_datetime(yan_user.createdAt));

  const yan_realname = document.getElementById('yan-profile-form-realname');
  const yan_dept = document.getElementById('yan-profile-form-dept');
  const yan_email = document.getElementById('yan-profile-form-email');

  if (yan_realname) {
    yan_realname.value = yan_user.realName || '';
  }

  if (yan_dept) {
    yan_dept.value = yan_user.deptName || '';
  }

  if (yan_email) {
    yan_email.value = yan_user.email || '';
  }
};

const yan_profile_load = async () => {
  const yan_result = await yan_request('/api/auth/profile');

  if (yan_result.code !== 0) {
    if (yan_result.httpStatus === 401) {
      yan_clear_auth_token();
      yan_profile_show_guest('登录状态已失效，请重新登录');
      return;
    }

    yan_profile_alert('is-error', '资料加载失败：' + yan_result.msg);
    return;
  }

  yan_profile_render(yan_result.data);

  if (typeof yan_shell_mark_updated === 'function') {
    yan_shell_mark_updated();
  }
};

const yan_profile_handle_save = async (yan_event) => {
  yan_event.preventDefault();

  const yan_button = document.getElementById('yan-profile-save');
  const yan_real_name = document.getElementById('yan-profile-form-realname').value.trim();
  const yan_dept_name = document.getElementById('yan-profile-form-dept').value.trim();
  const yan_email = document.getElementById('yan-profile-form-email').value.trim();

  yan_profile_alert_reset();

  if (!yan_real_name) {
    yan_profile_alert('is-error', '姓名不能为空');
    return;
  }

  yan_profile_set_loading(yan_button, true, '保存中...');

  const yan_result = await yan_request('/api/auth/profile', {
    method: 'PUT',
    body: {
      realName: yan_real_name,
      deptName: yan_dept_name,
      email: yan_email
    }
  });

  yan_profile_set_loading(yan_button, false);

  if (yan_result.code !== 0) {
    if (yan_result.httpStatus === 401) {
      yan_clear_auth_token();
      yan_profile_show_guest('登录状态已失效，请重新登录');
      return;
    }

    yan_profile_alert('is-error', '资料修改失败：' + yan_result.msg);
    return;
  }

  yan_profile_render(yan_result.data);
  yan_profile_alert('is-success', '个人资料已更新');

  // 同步顶栏与侧边栏的用户名
  if (typeof yan_shell_load_user === 'function') {
    yan_shell_load_user();
  }
};

const yan_profile_handle_password = async (yan_event) => {
  yan_event.preventDefault();

  const yan_button = document.getElementById('yan-profile-password-save');
  const yan_form = document.getElementById('yan-profile-password-form');
  const yan_old_password = document.getElementById('yan-profile-old-password').value;
  const yan_new_password = document.getElementById('yan-profile-new-password').value;

  yan_profile_alert_reset();

  if (!yan_old_password || !yan_new_password) {
    yan_profile_alert('is-error', '请填写原密码与新密码');
    return;
  }

  if (yan_new_password.length < 8) {
    yan_profile_alert('is-error', '新密码长度不少于 8 位');
    return;
  }

  yan_profile_set_loading(yan_button, true, '更新中...');

  const yan_result = await yan_request('/api/auth/password', {
    method: 'PUT',
    body: {
      oldPassword: yan_old_password,
      newPassword: yan_new_password
    }
  });

  yan_profile_set_loading(yan_button, false);

  if (yan_result.code !== 0) {
    if (yan_result.httpStatus === 401) {
      yan_clear_auth_token();
      yan_profile_show_guest('登录状态已失效，请重新登录');
      return;
    }

    yan_profile_alert('is-error', '密码修改失败：' + yan_result.msg);
    return;
  }

  yan_form.reset();
  yan_profile_alert('is-success', '密码已更新，其它设备上的登录已失效');
};

// 退出登录：无论服务端结果如何，都清除本地令牌与当前用户 ID
const yan_profile_handle_logout = async () => {
  const yan_button = document.getElementById('yan-profile-logout');

  yan_profile_set_loading(yan_button, true, '退出中...');

  await yan_request('/api/auth/logout', { method: 'POST' });

  yan_clear_auth_token();

  try {
    window.localStorage.removeItem('yan_current_user_id');
  } catch (yan_err) {
    console.error('[用户身份清除失败]', yan_err.message);
  }

  window.location.href = './yan_login.html';
};

const yan_profile_init = () => {
  if (typeof yan_is_logged_in !== 'function' || !yan_is_logged_in()) {
    yan_profile_show_guest('');
    return;
  }

  document.getElementById('yan-profile-guest').hidden = true;
  document.getElementById('yan-profile-content').hidden = false;

  document.getElementById('yan-profile-form').addEventListener('submit', yan_profile_handle_save);
  document.getElementById('yan-profile-password-form').addEventListener('submit', yan_profile_handle_password);
  document.getElementById('yan-profile-logout').addEventListener('click', yan_profile_handle_logout);

  yan_profile_load();
};

document.addEventListener('DOMContentLoaded', yan_profile_init);
