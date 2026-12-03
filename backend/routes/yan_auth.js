/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 路由层：账号认证与个人中心，统一以 /api/ 为前缀
const express = require('express');
const { yan_require_auth } = require('../middlewares/yan_require_auth');
const {
  yan_auth_register,
  yan_auth_login,
  yan_auth_logout,
  yan_auth_profile_get,
  yan_auth_profile_update,
  yan_auth_password_update
} = require('../controllers/yan_auth_controller');

const yan_auth_router = express.Router();

// 注册与登录无需登录
yan_auth_router.post('/auth/register', yan_auth_register);
yan_auth_router.post('/auth/login', yan_auth_login);

// 退出、资料与改密需要登录
yan_auth_router.post('/auth/logout', yan_require_auth, yan_auth_logout);
yan_auth_router.get('/auth/profile', yan_require_auth, yan_auth_profile_get);
yan_auth_router.put('/auth/profile', yan_require_auth, yan_auth_profile_update);
yan_auth_router.put('/auth/password', yan_require_auth, yan_auth_password_update);

module.exports = { yan_auth_router };
