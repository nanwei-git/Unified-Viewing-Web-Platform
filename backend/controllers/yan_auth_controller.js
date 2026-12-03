/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 控制器层：账号注册、登录、退出、个人资料与改密
const {
  yan_register,
  yan_login,
  yan_logout,
  yan_get_profile,
  yan_update_profile,
  yan_change_password
} = require('../services/yan_auth_service');
const { yan_success, yan_fail } = require('../utils/yan_response');

// 业务错误归一化为统一响应；日志只记录错误码与概要信息，不打印口令与令牌
const yan_handle_auth_error = (yan_res, yan_err, yan_default_msg) => {
  const yan_code = yan_err && yan_err.code;
  const yan_message = yan_err && yan_err.message ? yan_err.message : '未知错误';

  console.error('[认证失败]', yan_code || 'YAN_UNKNOWN', yan_message);

  if (yan_code === 'YAN_USER_EXISTS') {
    return yan_fail(yan_res, 409, '账号已存在，请更换账号', 409);
  }

  if (yan_code === 'YAN_AUTH_FAILED') {
    return yan_fail(yan_res, 401, '账号或密码错误', 401);
  }

  if (yan_code === 'YAN_USER_NOT_FOUND') {
    return yan_fail(yan_res, 404, '用户不存在', 404);
  }

  if (yan_code === 'YAN_INVALID_INPUT') {
    return yan_fail(yan_res, 400, yan_message, 400);
  }

  return yan_fail(yan_res, 500, yan_default_msg, 500);
};

// 注册
const yan_auth_register = async (yan_req, yan_res) => {
  try {
    const yan_user = await yan_register(yan_req.body || {});
    return yan_success(yan_res, yan_user, '注册成功');
  } catch (yan_err) {
    return yan_handle_auth_error(yan_res, yan_err, '注册失败');
  }
};

// 登录
const yan_auth_login = async (yan_req, yan_res) => {
  try {
    const yan_body = yan_req.body || {};
    const yan_result = await yan_login(yan_body.username, yan_body.password, {
      clientIp: yan_req.ip,
      userAgent: yan_req.headers['user-agent']
    });

    return yan_success(yan_res, yan_result, '登录成功');
  } catch (yan_err) {
    return yan_handle_auth_error(yan_res, yan_err, '登录失败');
  }
};

// 退出登录：吊销当前令牌
const yan_auth_logout = async (yan_req, yan_res) => {
  try {
    await yan_logout(yan_req.yan_current_token_hash);
    return yan_success(yan_res, null, '已退出登录');
  } catch (yan_err) {
    return yan_handle_auth_error(yan_res, yan_err, '退出登录失败');
  }
};

// 查询个人资料
const yan_auth_profile_get = async (yan_req, yan_res) => {
  try {
    const yan_profile = await yan_get_profile(yan_req.yan_current_user_id);

    if (!yan_profile) {
      return yan_fail(yan_res, 404, '用户不存在', 404);
    }

    return yan_success(yan_res, yan_profile, '查询成功');
  } catch (yan_err) {
    return yan_handle_auth_error(yan_res, yan_err, '资料查询失败');
  }
};

// 修改个人资料
const yan_auth_profile_update = async (yan_req, yan_res) => {
  try {
    const yan_profile = await yan_update_profile(yan_req.yan_current_user_id, yan_req.body || {});
    return yan_success(yan_res, yan_profile, '资料修改成功');
  } catch (yan_err) {
    return yan_handle_auth_error(yan_res, yan_err, '资料修改失败');
  }
};

// 修改密码
const yan_auth_password_update = async (yan_req, yan_res) => {
  try {
    const yan_body = yan_req.body || {};
    await yan_change_password(
      yan_req.yan_current_user_id,
      yan_body.oldPassword,
      yan_body.newPassword,
      yan_req.yan_current_token_hash
    );

    return yan_success(yan_res, null, '密码修改成功');
  } catch (yan_err) {
    return yan_handle_auth_error(yan_res, yan_err, '密码修改失败');
  }
};

module.exports = {
  yan_auth_register,
  yan_auth_login,
  yan_auth_logout,
  yan_auth_profile_get,
  yan_auth_profile_update,
  yan_auth_password_update
};
