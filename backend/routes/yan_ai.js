/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 路由层：告警智能诊断简报，统一以 /api/ 为前缀
// AI 接口需登录：消耗大模型额度，未登录请求一律拒绝
const express = require('express');
const { yan_require_auth } = require('../middlewares/yan_require_auth');
const {
  yan_alert_ai_summary_get,
  yan_alert_ai_summary_generate
} = require('../controllers/yan_ai_controller');

const yan_ai_router = express.Router();

// 查询最近一次简报
yan_ai_router.get('/alerts/:id/ai-summary', yan_require_auth, yan_alert_ai_summary_get);

// 生成简报：refresh=true 强制重新生成，否则 5 分钟内复用
yan_ai_router.post('/alerts/:id/ai-summary', yan_require_auth, yan_alert_ai_summary_generate);

module.exports = { yan_ai_router };
