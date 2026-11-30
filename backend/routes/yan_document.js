/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 路由层：文档相关接口，统一以 /api/ 为前缀
const express = require('express');
const {
  yan_document_list,
  yan_document_detail,
  yan_category_list
} = require('../controllers/yan_document_controller');

const yan_document_router = express.Router();

// 文档列表
yan_document_router.get('/documents', yan_document_list);

// 文档详情
yan_document_router.get('/documents/:id', yan_document_detail);

// 分类列表
yan_document_router.get('/categories', yan_category_list);

module.exports = { yan_document_router };
