/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 业务服务层：健康检查编排
const { yan_check_db } = require('../models/yan_health_model');

const yan_get_health_status = async () => {
  const yan_db_ok = await yan_check_db();

  return {
    status: yan_db_ok ? 'healthy' : 'degraded',
    database: yan_db_ok ? 'connected' : 'disconnected',
    serverTime: new Date().toISOString(),
    uptime: Math.round(process.uptime())
  };
};

module.exports = { yan_get_health_status };
