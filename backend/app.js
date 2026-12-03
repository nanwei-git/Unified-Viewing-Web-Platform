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

// 跨域白名单：启用 Authorization 凭据后禁止使用通配符 *，生产环境改为实际域名
// 在 origin 回调内部读取 process.env.CORS_ORIGINS，规避 dotenv 加载顺序问题
const yan_cors_default_origins = ['http://localhost:8509', 'http://127.0.0.1:8509'];

const yan_resolve_cors_origins = () => {
  const yan_raw = process.env.CORS_ORIGINS;

  if (typeof yan_raw === 'string' && yan_raw.trim() !== '') {
    return yan_raw
      .split(',')
      .map((yan_item) => yan_item.trim())
      .filter((yan_item) => yan_item !== '');
  }

  return yan_cors_default_origins;
};

yan_app.use(
  cors({
    origin: (yan_origin, yan_callback) => {
      // 无 Origin（curl、服务端调用）直接放行
      if (!yan_origin) {
        return yan_callback(null, true);
      }

      // 未命中白名单不抛错，仅不返回跨域头
      if (!yan_resolve_cors_origins().includes(yan_origin)) {
        return yan_callback(null, false);
      }

      return yan_callback(null, true);
    }
  })
);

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
