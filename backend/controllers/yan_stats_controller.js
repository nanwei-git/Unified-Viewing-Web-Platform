/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 控制器层：平台统计接口参数校验与统一响应
const { yan_get_dashboard_stats } = require('../services/yan_stats_service');
const { yan_success, yan_fail } = require('../utils/yan_response');

// 看板统计：days 限制 1-30，默认 7
const yan_stats_dashboard = async (yan_req, yan_res) => {
  try {
    const yan_days = Math.min(Math.max(parseInt(yan_req.query.days, 10) || 7, 1), 30);
    const yan_data = await yan_get_dashboard_stats(yan_days);

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    // 只记录错误摘要，不向前端泄露堆栈
    console.error('[平台统计查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '平台统计查询失败', 500);
  }
};

module.exports = { yan_stats_dashboard };
