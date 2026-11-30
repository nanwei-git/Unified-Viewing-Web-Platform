/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 路由层：用户背景图接口，统一以 /api/ 为前缀
const express = require('express');
const { yan_upload } = require('../config/yan_upload');
const {
  yan_get_background,
  yan_query_background_list,
  yan_upload_background,
  yan_delete_background
} = require('../controllers/yan_background_controller');

const yan_background_router = express.Router();

// 查询当前用户背景
yan_background_router.get('/user/background', yan_get_background);

// 查询当前用户背景列表
yan_background_router.get('/user/backgrounds', yan_query_background_list);

// 上传并启用背景（multipart/form-data，字段名 file）
yan_background_router.post('/user/background', yan_upload.single('file'), yan_upload_background);

// 删除当前用户背景
yan_background_router.delete('/user/background', yan_delete_background);

module.exports = { yan_background_router };
