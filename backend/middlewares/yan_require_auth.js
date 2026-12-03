/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 登录鉴权中间件：只认 Authorization: Bearer <token>
const { yan_resolve_token } = require('../services/yan_auth_service');
const { yan_extract_bearer_token } = require('./yan_user_context');

// 未登录统一响应，保持与接口文档一致的 JSON 结构
const yan_unauthorized = (yan_res) => {
  return yan_res.status(401).json({
    code: 401,
    msg: '未登录或登录已过期',
    data: null
  });
};

const yan_require_auth = async (yan_req, yan_res, yan_next) => {
  try {
    // 上游 yan_user_context 已通过 Bearer 解析出用户，直接复用，避免重复查询
    // 仅凭 X-Yan-User-Id 解析出的用户没有令牌摘要，不能视为已登录
    if (yan_req.yan_current_user && yan_req.yan_current_token_hash) {
      if (!yan_req.yan_current_user_id) {
        yan_req.yan_current_user_id = yan_req.yan_current_user.yan_user_id;
      }
      return yan_next();
    }

    const yan_token = yan_extract_bearer_token(yan_req);

    if (!yan_token) {
      return yan_unauthorized(yan_res);
    }

    const yan_resolved = await yan_resolve_token(yan_token);

    if (!yan_resolved) {
      return yan_unauthorized(yan_res);
    }

    yan_req.yan_current_user = yan_resolved.user;
    yan_req.yan_current_user_id = yan_resolved.user.yan_user_id;
    yan_req.yan_current_token_hash = yan_resolved.tokenHash;

    return yan_next();
  } catch (yan_err) {
    console.error('[鉴权解析失败]', yan_err && yan_err.message ? yan_err.message : '未知错误');
    return yan_next(yan_err);
  }
};

// 后台管理鉴权：必须先通过 yan_require_auth，再校验角色为管理员
const yan_require_admin = (yan_req, yan_res, yan_next) => {
  if (!yan_req.yan_current_user) {
    return yan_unauthorized(yan_res);
  }

  if (yan_req.yan_current_user.yan_role !== 'yan_admin') {
    return yan_res.status(403).json({
      code: 403,
      msg: '无权访问后台管理',
      data: null
    });
  }

  return yan_next();
};

module.exports = { yan_require_auth, yan_require_admin };
