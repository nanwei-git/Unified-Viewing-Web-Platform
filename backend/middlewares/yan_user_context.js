/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 用户身份中间件：优先解析 Authorization: Bearer <token>，无令牌时回退 X-Yan-User-Id
// 回退逻辑保持背景图等个人资源接口向后兼容
const { yan_query } = require('../config/yan_db');
const { yan_resolve_token } = require('../services/yan_auth_service');

// 从 Authorization 头提取 Bearer 令牌，格式不合法时返回空串
const yan_extract_bearer_token = (yan_req) => {
  const yan_header = yan_req.headers.authorization;

  if (!yan_header) {
    return '';
  }

  const yan_parts = String(yan_header).split(' ');

  if (yan_parts.length !== 2 || yan_parts[0].toLowerCase() !== 'bearer') {
    return '';
  }

  return yan_parts[1].trim();
};

// 从请求中解析用户 ID
const yan_resolve_user_id = (yan_req) => {
  const yan_header_value = yan_req.headers['x-yan-user-id'];
  const yan_query_value = yan_req.query && yan_req.query.userId;

  const yan_raw = yan_header_value || yan_query_value;
  const yan_parsed = parseInt(yan_raw, 10);

  if (!yan_parsed || yan_parsed <= 0) {
    return 0;
  }

  return yan_parsed;
};

// 校验用户存在且启用
const yan_check_user_exists = async (yan_user_id) => {
  const yan_rows = await yan_query(
    'SELECT yan_user_id, yan_username, yan_real_name, yan_role FROM yan_users WHERE yan_user_id = ? AND yan_status = 1',
    [yan_user_id]
  );
  return yan_rows.length > 0 ? yan_rows[0] : null;
};

// 挂载当前用户信息
const yan_user_context = async (yan_req, yan_res, yan_next) => {
  try {
    const yan_token = yan_extract_bearer_token(yan_req);

    // 有 Bearer 时只按令牌识别，令牌无效也不回退请求头，避免身份降级
    if (yan_token) {
      const yan_resolved = await yan_resolve_token(yan_token);

      if (yan_resolved) {
        yan_req.yan_current_user = yan_resolved.user;
        yan_req.yan_current_user_id = yan_resolved.user.yan_user_id;
        yan_req.yan_current_token_hash = yan_resolved.tokenHash;
      } else {
        yan_req.yan_current_user = null;
        yan_req.yan_current_user_id = 0;
      }

      return yan_next();
    }

    const yan_user_id = yan_resolve_user_id(yan_req);
    yan_req.yan_current_user_id = yan_user_id;
    yan_req.yan_current_user = null;

    if (yan_user_id > 0) {
      yan_req.yan_current_user = await yan_check_user_exists(yan_user_id);
    }

    return yan_next();
  } catch (yan_err) {
    console.error('[用户身份解析失败]', yan_err.message);
    return yan_next(yan_err);
  }
};

module.exports = {
  yan_user_context,
  yan_resolve_user_id,
  yan_check_user_exists,
  yan_extract_bearer_token
};
