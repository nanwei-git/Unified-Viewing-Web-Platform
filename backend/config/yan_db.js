/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-12-03
 * 大模型：Space Bunny
 */

// MySQL 连接池配置：统一使用环境变量，密码不落代码
const yan_mysql = require('mysql2/promise');

const yan_pool = yan_mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: '+08:00',
  enableKeepAlive: true,
  // 本地开发使用 caching_sha2_password 时需要；生产环境请改用 TLS 连接
  allowPublicKeyRetrieval: true
});

// 执行参数化查询：禁止拼接 SQL
const yan_query = async (yan_sql, yan_params = []) => {
  const [yan_rows] = await yan_pool.query(yan_sql, yan_params);
  return yan_rows;
};

// 健康检查：验证数据库连通性
const yan_ping = async () => {
  const yan_rows = await yan_query('SELECT 1 AS yan_ok');
  return yan_rows.length > 0;
};

module.exports = { yan_pool, yan_query, yan_ping };
