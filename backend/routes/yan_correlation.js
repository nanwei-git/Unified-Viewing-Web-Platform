/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 路由层：告警关联评分接口，统一以 /api/ 为前缀
const express = require('express');
const { yan_alert_correlations } = require('../controllers/yan_correlation_controller');

const yan_correlation_router = express.Router();

// 单个告警的变更 / 故障关联评分
yan_correlation_router.get('/alerts/:id/correlations', yan_alert_correlations);

module.exports = { yan_correlation_router };
