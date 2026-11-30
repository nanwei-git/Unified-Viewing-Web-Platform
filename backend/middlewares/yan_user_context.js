/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 用户身份中间件：第一阶段不启用登录，凭据预留由二期鉴权接管
// 当前通过请求头 X-Yan-User-Id 或查询参数 userId 识别用户，背景图随用户归属
const { yan_query } = require('../config/yan_db');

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
    const yan_user_id = yan_resolve_user_id(yan_req);
    yan_req.yan_current_user_id = yan_user_id;

    if (yan_user_id > 0) {
      const yan_user = await yan_check_user_exists(yan_user_id);
      yan_req.yan_current_user = yan_user;
    }

    return yan_next();
  } catch (yan_err) {
    console.error('[用户身份解析失败]', yan_err.message);
    return yan_next(yan_err);
  }
};

module.exports = { yan_user_context, yan_resolve_user_id, yan_check_user_exists };
