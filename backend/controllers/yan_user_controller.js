/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 控制器层：可选用户列表，供第一阶段免密身份选择使用
const { yan_query } = require('../config/yan_db');
const { yan_success, yan_fail } = require('../utils/yan_response');

// 查询启用状态的用户
const yan_get_user_list = async (yan_req, yan_res) => {
  try {
    const yan_rows = await yan_query(
      `SELECT yan_user_id AS id,
              yan_username AS username,
              yan_real_name AS realName,
              yan_role AS role,
              yan_dept_name AS deptName
         FROM yan_users
        WHERE yan_status = 1
        ORDER BY yan_user_id ASC`
    );

    return yan_success(yan_res, yan_rows, '查询成功');
  } catch (yan_err) {
    console.error('[用户列表查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '用户列表查询失败', 500);
  }
};

module.exports = { yan_get_user_list };
