/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 路由层：后台管理 CRUD 接口，统一要求登录且具备管理员角色，前缀由上层挂载为 /api
const express = require('express');
const { yan_require_auth, yan_require_admin } = require('../middlewares/yan_require_auth');
const {
  yan_admin_alert_list,
  yan_admin_alert_detail,
  yan_admin_alert_create,
  yan_admin_alert_update,
  yan_admin_alert_delete,
  yan_admin_incident_list,
  yan_admin_incident_detail,
  yan_admin_incident_create,
  yan_admin_incident_update,
  yan_admin_incident_delete,
  yan_admin_change_list,
  yan_admin_change_detail,
  yan_admin_change_create,
  yan_admin_change_update,
  yan_admin_change_delete
} = require('../controllers/yan_admin_controller');

const yan_admin_router = express.Router();

// 后台管理接口统一登录鉴权 + 管理员校验：限定 /admin 前缀，避免拦截同层其它路由
yan_admin_router.use('/admin', yan_require_auth, yan_require_admin);

// 告警管理
yan_admin_router.get('/admin/alerts', yan_admin_alert_list);
yan_admin_router.post('/admin/alerts', yan_admin_alert_create);
yan_admin_router.get('/admin/alerts/:id', yan_admin_alert_detail);
yan_admin_router.put('/admin/alerts/:id', yan_admin_alert_update);
yan_admin_router.delete('/admin/alerts/:id', yan_admin_alert_delete);

// 故障管理
yan_admin_router.get('/admin/incidents', yan_admin_incident_list);
yan_admin_router.post('/admin/incidents', yan_admin_incident_create);
yan_admin_router.get('/admin/incidents/:id', yan_admin_incident_detail);
yan_admin_router.put('/admin/incidents/:id', yan_admin_incident_update);
yan_admin_router.delete('/admin/incidents/:id', yan_admin_incident_delete);

// 变更管理
yan_admin_router.get('/admin/changes', yan_admin_change_list);
yan_admin_router.post('/admin/changes', yan_admin_change_create);
yan_admin_router.get('/admin/changes/:id', yan_admin_change_detail);
yan_admin_router.put('/admin/changes/:id', yan_admin_change_update);
yan_admin_router.delete('/admin/changes/:id', yan_admin_change_delete);

module.exports = { yan_admin_router };
