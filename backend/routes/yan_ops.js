/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 路由层：运维支撑域接口，统一以 /api/ 为前缀
const express = require('express');
const {
  yan_overview,
  yan_nav_summary,
  yan_search,
  yan_alert_list,
  yan_alert_detail,
  yan_incident_list,
  yan_incident_detail,
  yan_change_list,
  yan_change_detail,
  yan_agent_list,
  yan_session_list,
  yan_session_detail,
  yan_knowledge_list,
  yan_knowledge_detail,
  yan_topology,
  yan_settings
} = require('../controllers/yan_ops_controller');

const yan_ops_router = express.Router();

// 平台总览与导航汇总
yan_ops_router.get('/overview', yan_overview);
yan_ops_router.get('/nav/summary', yan_nav_summary);

// 全局搜索：跨实体聚合
yan_ops_router.get('/search', yan_search);

// 告警中心
yan_ops_router.get('/alerts', yan_alert_list);
yan_ops_router.get('/alerts/:id', yan_alert_detail);

// 故障事件
yan_ops_router.get('/incidents', yan_incident_list);
yan_ops_router.get('/incidents/:id', yan_incident_detail);

// 变更记录
yan_ops_router.get('/changes', yan_change_list);
yan_ops_router.get('/changes/:id', yan_change_detail);

// Agent 与诊断会话
yan_ops_router.get('/agents', yan_agent_list);
yan_ops_router.get('/sessions', yan_session_list);
yan_ops_router.get('/sessions/:id', yan_session_detail);

// 知识库
yan_ops_router.get('/knowledge', yan_knowledge_list);
yan_ops_router.get('/knowledge/:id', yan_knowledge_detail);

// 服务拓扑与系统设置
yan_ops_router.get('/topology', yan_topology);
yan_ops_router.get('/settings', yan_settings);

module.exports = { yan_ops_router };
