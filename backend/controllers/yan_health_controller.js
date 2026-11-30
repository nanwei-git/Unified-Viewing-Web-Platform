/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 控制器层：负责取参与组装统一响应
const { yan_get_health_status } = require('../services/yan_health_service');
const { yan_success, yan_fail } = require('../utils/yan_response');

const yan_health = async (yan_req, yan_res) => {
  try {
    const yan_data = await yan_get_health_status();

    if (yan_data.database !== 'connected') {
      return yan_fail(yan_res, 503, '数据库连接异常', 503);
    }

    return yan_success(yan_res, yan_data, '服务与数据库运行正常');
  } catch (yan_err) {
    console.error('[健康检查失败]', yan_err.message);
    return yan_fail(yan_res, 500, '健康检查执行失败', 500);
  }
};

module.exports = { yan_health };
