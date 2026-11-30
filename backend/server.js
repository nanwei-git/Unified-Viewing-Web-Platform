/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 服务入口：加载并校验环境变量后启动，端口固定 8509
const { yan_load_env } = require('./config/yan_env');

// 必须先加载环境变量，再初始化数据库连接池
yan_load_env();

const { yan_app } = require('./app');
const { yan_pool } = require('./config/yan_db');

const YAN_PORT = 8509;

const yan_server = yan_app.listen(YAN_PORT, () => {
  console.log(`[服务启动] 统一阅览平台后端已监听 http://localhost:${YAN_PORT}`);
  console.log(`[静态资源] 已托管 frontend/ 目录`);
  console.log(`[健康检查] http://localhost:${YAN_PORT}/api/health`);
});

// 优雅退出：关闭连接池与 HTTP 服务
const yan_shutdown = (yan_signal) => {
  console.log(`[服务关闭] 收到信号 ${yan_signal}，正在关闭...`);
  yan_server.close(async () => {
    await yan_pool.end();
    console.log('[服务关闭] 已释放数据库连接池，进程退出。');
    process.exit(0);
  });
};

process.on('SIGINT', () => yan_shutdown('SIGINT'));
process.on('SIGTERM', () => yan_shutdown('SIGTERM'));

module.exports = { yan_server };
