/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 数据访问层：仅参数化查询，禁止拼接 SQL
const { yan_query, yan_ping } = require('../config/yan_db');

// 健康检查数据模型
const yan_select_health = async () => {
  const yan_rows = await yan_query('SELECT 1 AS yan_ok');
  return yan_rows;
};

const yan_check_db = async () => {
  const yan_ok = await yan_ping();
  return yan_ok;
};

module.exports = { yan_select_health, yan_check_db };
