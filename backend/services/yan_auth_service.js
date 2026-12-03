/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 业务服务层：注册、登录、退出、资料、改密与令牌校验
// 口令使用 Node 内置 crypto.scrypt 加盐哈希，令牌仅以 SHA-256 摘要入库
const crypto = require('crypto');

const {
  yan_find_user_by_username,
  yan_find_user_by_id,
  yan_find_active_user_by_id,
  yan_create_user,
  yan_update_profile: yan_model_update_profile,
  yan_update_password,
  yan_insert_session,
  yan_find_session_by_hash,
  yan_revoke_session,
  yan_revoke_user_sessions
} = require('../models/yan_auth_model');

// 口令哈希算法标识与参数
const yan_scrypt_prefix = 'scrypt';
const yan_scrypt_key_length = 64;
const yan_scrypt_salt_length = 16;

// 允许的角色白名单
const yan_role_whitelist = ['yan_admin', 'yan_maintain', 'yan_develop', 'yan_test', 'yan_viewer'];

// 令牌有效期：7 天
const yan_token_ttl_ms = 7 * 24 * 60 * 60 * 1000;

// 统一构造带业务 code 的错误，供控制器区分响应状态
const yan_create_error = (yan_code, yan_message) => {
  const yan_err = new Error(yan_message);
  yan_err.code = yan_code;
  return yan_err;
};

// 字符串归一化：仅接受字符串，去首尾空白
const yan_normalize_string = (yan_value) => {
  return typeof yan_value === 'string' ? yan_value.trim() : '';
};

// 口令哈希：salt=randomBytes(16)，scrypt(password, salt, 64)
const yan_hash_password = (yan_password) => {
  const yan_salt = crypto.randomBytes(yan_scrypt_salt_length);
  const yan_hash = crypto.scryptSync(yan_password, yan_salt, yan_scrypt_key_length);
  return `${yan_scrypt_prefix}$${yan_salt.toString('hex')}$${yan_hash.toString('hex')}`;
};

// 口令校验：格式非法或长度不一致时返回 false，比较使用 timingSafeEqual
const yan_verify_password = (yan_password, yan_stored) => {
  if (typeof yan_password !== 'string' || typeof yan_stored !== 'string') {
    return false;
  }

  const yan_parts = yan_stored.split('$');
  if (yan_parts.length !== 3 || yan_parts[0] !== yan_scrypt_prefix) {
    return false;
  }

  try {
    const yan_salt = Buffer.from(yan_parts[1], 'hex');
    const yan_expected = Buffer.from(yan_parts[2], 'hex');

    if (yan_salt.length === 0 || yan_expected.length === 0) {
      return false;
    }

    const yan_actual = crypto.scryptSync(yan_password, yan_salt, yan_expected.length);

    if (yan_actual.length !== yan_expected.length) {
      return false;
    }

    return crypto.timingSafeEqual(yan_actual, yan_expected);
  } catch (yan_err) {
    return false;
  }
};

// 生成原始令牌：32 字节随机数的十六进制
const yan_generate_token = () => {
  return crypto.randomBytes(32).toString('hex');
};

// 令牌摘要：SHA-256 十六进制
const yan_hash_token = (yan_token) => {
  return crypto.createHash('sha256').update(String(yan_token)).digest('hex');
};

// 输出脱敏用户对象，绝不含口令哈希
const yan_sanitize_user = (yan_row) => {
  if (!yan_row) {
    return null;
  }

  return {
    id: yan_row.yan_user_id,
    username: yan_row.yan_username,
    realName: yan_row.yan_real_name,
    role: yan_row.yan_role,
    deptName: yan_row.yan_dept_name,
    email: yan_row.yan_email,
    status: yan_row.yan_status,
    createdAt: yan_row.yan_created_at
  };
};

// 注册：校验字段后写入用户，重名抛 YAN_USER_EXISTS
const yan_register = async (yan_payload = {}) => {
  const yan_username = yan_normalize_string(yan_payload.username);
  const yan_real_name = yan_normalize_string(yan_payload.realName);
  const yan_password = typeof yan_payload.password === 'string' ? yan_payload.password : '';
  const yan_role = yan_normalize_string(yan_payload.role) || 'yan_viewer';
  const yan_dept_name = yan_normalize_string(yan_payload.deptName) || null;
  const yan_email = yan_normalize_string(yan_payload.email) || null;

  if (yan_username.length < 3 || yan_username.length > 64) {
    throw yan_create_error('YAN_INVALID_INPUT', '账号长度需为 3-64 个字符');
  }

  if (yan_real_name.length < 1 || yan_real_name.length > 64) {
    throw yan_create_error('YAN_INVALID_INPUT', '姓名长度需为 1-64 个字符');
  }

  if (yan_password.length < 8) {
    throw yan_create_error('YAN_INVALID_INPUT', '密码长度不少于 8 位');
  }

  if (!yan_role_whitelist.includes(yan_role)) {
    throw yan_create_error('YAN_INVALID_INPUT', '角色不在允许范围内');
  }

  if (yan_dept_name && yan_dept_name.length > 64) {
    throw yan_create_error('YAN_INVALID_INPUT', '部门名称不能超过 64 个字符');
  }

  if (yan_email && yan_email.length > 128) {
    throw yan_create_error('YAN_INVALID_INPUT', '邮箱不能超过 128 个字符');
  }

  const yan_existing = await yan_find_user_by_username(yan_username);
  if (yan_existing) {
    throw yan_create_error('YAN_USER_EXISTS', '账号已存在');
  }

  const yan_user_id = await yan_create_user({
    username: yan_username,
    realName: yan_real_name,
    passwordHash: yan_hash_password(yan_password),
    role: yan_role,
    deptName: yan_dept_name,
    email: yan_email
  });

  const yan_created = await yan_find_user_by_id(yan_user_id);

  return yan_sanitize_user(yan_created);
};

// 登录：账号不存在、停用或口令错误统一抛 YAN_AUTH_FAILED
const yan_login = async (yan_username, yan_password, yan_meta = {}) => {
  const yan_name = yan_normalize_string(yan_username);
  const yan_pwd = typeof yan_password === 'string' ? yan_password : '';

  if (!yan_name || !yan_pwd) {
    throw yan_create_error('YAN_INVALID_INPUT', '请输入账号与密码');
  }

  const yan_user = await yan_find_user_by_username(yan_name);

  if (
    !yan_user ||
    yan_user.yan_status !== 1 ||
    !yan_verify_password(yan_pwd, yan_user.yan_password_hash)
  ) {
    throw yan_create_error('YAN_AUTH_FAILED', '账号或密码错误');
  }

  const yan_token = yan_generate_token();
  const yan_token_hash = yan_hash_token(yan_token);
  const yan_expires_at = new Date(Date.now() + yan_token_ttl_ms);

  await yan_insert_session({
    userId: yan_user.yan_user_id,
    tokenHash: yan_token_hash,
    expiresAt: yan_expires_at,
    clientIp: yan_meta.clientIp || null,
    userAgent: yan_meta.userAgent ? String(yan_meta.userAgent).slice(0, 255) : null
  });

  return {
    token: yan_token,
    expiresAt: yan_expires_at.toISOString(),
    user: yan_sanitize_user(yan_user)
  };
};

// 退出登录：按令牌摘要吊销会话
const yan_logout = async (yan_token_hash) => {
  if (!yan_token_hash) {
    return true;
  }

  await yan_revoke_session(yan_token_hash);

  return true;
};

// 查询个人资料
const yan_get_profile = async (yan_user_id) => {
  const yan_user = await yan_find_user_by_id(yan_user_id);

  return yan_sanitize_user(yan_user);
};

// 修改个人资料：未提供的字段沿用原值
const yan_update_profile = async (yan_user_id, yan_payload = {}) => {
  const yan_user = await yan_find_user_by_id(yan_user_id);

  if (!yan_user) {
    throw yan_create_error('YAN_USER_NOT_FOUND', '用户不存在');
  }

  const yan_real_name =
    yan_payload.realName === undefined
      ? yan_user.yan_real_name
      : yan_normalize_string(yan_payload.realName);
  const yan_dept_name =
    yan_payload.deptName === undefined
      ? yan_user.yan_dept_name
      : yan_normalize_string(yan_payload.deptName) || null;
  const yan_email =
    yan_payload.email === undefined
      ? yan_user.yan_email
      : yan_normalize_string(yan_payload.email) || null;

  if (yan_real_name.length < 1 || yan_real_name.length > 64) {
    throw yan_create_error('YAN_INVALID_INPUT', '姓名长度需为 1-64 个字符');
  }

  if (yan_dept_name && yan_dept_name.length > 64) {
    throw yan_create_error('YAN_INVALID_INPUT', '部门名称不能超过 64 个字符');
  }

  if (yan_email && yan_email.length > 128) {
    throw yan_create_error('YAN_INVALID_INPUT', '邮箱不能超过 128 个字符');
  }

  await yan_model_update_profile(yan_user_id, {
    realName: yan_real_name,
    deptName: yan_dept_name,
    email: yan_email
  });

  const yan_updated = await yan_find_user_by_id(yan_user_id);

  return yan_sanitize_user(yan_updated);
};

// 修改密码：校验旧口令后更新哈希，并吊销该用户其它令牌（保留当前）
const yan_change_password = async (
  yan_user_id,
  yan_old_password,
  yan_new_password,
  yan_current_token_hash
) => {
  const yan_old_pwd = typeof yan_old_password === 'string' ? yan_old_password : '';
  const yan_new_pwd = typeof yan_new_password === 'string' ? yan_new_password : '';

  if (!yan_old_pwd || !yan_new_pwd) {
    throw yan_create_error('YAN_INVALID_INPUT', '请填写原密码与新密码');
  }

  if (yan_new_pwd.length < 8) {
    throw yan_create_error('YAN_INVALID_INPUT', '新密码长度不少于 8 位');
  }

  const yan_user = await yan_find_user_by_id(yan_user_id);

  if (!yan_user) {
    throw yan_create_error('YAN_USER_NOT_FOUND', '用户不存在');
  }

  if (!yan_verify_password(yan_old_pwd, yan_user.yan_password_hash)) {
    throw yan_create_error('YAN_INVALID_INPUT', '原密码不正确');
  }

  await yan_update_password(yan_user_id, yan_hash_password(yan_new_pwd));

  // 保留当前令牌，吊销其它已登录会话
  await yan_revoke_user_sessions(yan_user_id, yan_current_token_hash || null);

  return true;
};

// 校验原始令牌：返回 { user, tokenHash }，无效则返回 null
const yan_resolve_token = async (yan_token) => {
  if (!yan_token || typeof yan_token !== 'string') {
    return null;
  }

  const yan_token_hash = yan_hash_token(yan_token);
  const yan_session = await yan_find_session_by_hash(yan_token_hash);

  if (!yan_session) {
    return null;
  }

  const yan_user = await yan_find_active_user_by_id(yan_session.yan_user_id);

  if (!yan_user) {
    return null;
  }

  return { user: yan_user, tokenHash: yan_token_hash };
};

module.exports = {
  yan_hash_password,
  yan_verify_password,
  yan_generate_token,
  yan_hash_token,
  yan_register,
  yan_login,
  yan_logout,
  yan_get_profile,
  yan_update_profile,
  yan_change_password,
  yan_resolve_token,
  yan_sanitize_user
};
