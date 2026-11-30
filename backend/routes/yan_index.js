/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 路由层：统一以 /api/ 为前缀
const express = require('express');
const { yan_health } = require('../controllers/yan_health_controller');

const yan_router = express.Router();

// 健康检查：确认 8509 端口与数据库连接状态
yan_router.get('/health', yan_health);

module.exports = { yan_router };
