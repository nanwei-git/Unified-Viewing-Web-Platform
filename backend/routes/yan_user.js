/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 路由层：用户相关接口，统一以 /api/ 为前缀
const express = require('express');
const { yan_get_user_list } = require('../controllers/yan_user_controller');

const yan_user_router = express.Router();

// 可选用户列表
yan_user_router.get('/users', yan_get_user_list);

module.exports = { yan_user_router };
