/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 路由层：平台统计接口，统一以 /api/ 为前缀
const express = require('express');
const { yan_stats_dashboard } = require('../controllers/yan_stats_controller');

const yan_stats_router = express.Router();

// 统计看板：告警趋势 / 级别分布 / 故障状态 / 变更风险
yan_stats_router.get('/stats/dashboard', yan_stats_dashboard);

module.exports = { yan_stats_router };
