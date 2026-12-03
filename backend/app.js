/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 应用装配：Express + RESTful + MVC
const path = require('path');
const express = require('express');
const cors = require('cors');

const { yan_router } = require('./routes/yan_index');
const { yan_document_router } = require('./routes/yan_document');
const { yan_background_router } = require('./routes/yan_background');
const { yan_user_router } = require('./routes/yan_user');
const { yan_auth_router } = require('./routes/yan_auth');
const { yan_admin_router } = require('./routes/yan_admin');
const { yan_stats_router } = require('./routes/yan_stats');
const { yan_correlation_router } = require('./routes/yan_correlation');
const { yan_ai_router } = require('./routes/yan_ai');
const { yan_ops_router } = require('./routes/yan_ops');
const { yan_user_context } = require('./middlewares/yan_user_context');
const { yan_error_handler } = require('./middlewares/yan_error_handler');

const yan_app = express();

// 开发环境允许所有 Origin 访问；引入登录凭据后需改为 Origin 白名单，且改用 Authorization 头
yan_app.use(cors());

yan_app.use(express.json({ limit: '1mb' }));
yan_app.use(express.urlencoded({ extended: true }));

// 静态托管 frontend/ 目录
const yan_frontend_dir = path.join(__dirname, '..', 'frontend');
yan_app.use(express.static(yan_frontend_dir));

// 静态托管用户上传的自定义背景图
const yan_uploads_dir = path.join(__dirname, 'uploads');
yan_app.use('/uploads', express.static(yan_uploads_dir));

// 用户身份解析：背景图等个人资源随用户归属
yan_app.use('/api', yan_user_context);

// 业务接口统一前缀 /api/
yan_app.use('/api', yan_auth_router);
yan_app.use('/api', yan_admin_router);
yan_app.use('/api', yan_stats_router);
yan_app.use('/api', yan_correlation_router);
yan_app.use('/api', yan_ai_router);
yan_app.use('/api', yan_router);
yan_app.use('/api', yan_document_router);
yan_app.use('/api', yan_background_router);
yan_app.use('/api', yan_user_router);
yan_app.use('/api', yan_ops_router);

// 404 兜底：保持统一 JSON 响应格式
yan_app.use((yan_req, yan_res) => {
  yan_res.status(404).json({
    code: 404,
    msg: `接口不存在: ${yan_req.method} ${yan_req.originalUrl}`,
    data: null
  });
});

// 全局错误处理
yan_app.use(yan_error_handler);

module.exports = { yan_app };
