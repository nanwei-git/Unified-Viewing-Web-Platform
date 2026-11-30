/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 文件上传配置：图片类型白名单、单文件大小上限、按用户隔离存储目录
const path = require('path');
const fs = require('fs');
const multer = require('multer');

// 允许上传的图片类型
const YAN_ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// 单文件大小上限 8MB
const YAN_MAX_FILE_SIZE = 8 * 1024 * 1024;

// 上传根目录：backend/uploads/background/{yan_user_id}/
const YAN_UPLOAD_ROOT = path.join(__dirname, '..', 'uploads', 'background');

// 确保目录存在
const yan_ensure_dir = (yan_dir) => {
  if (!fs.existsSync(yan_dir)) {
    fs.mkdirSync(yan_dir, { recursive: true });
  }
  return yan_dir;
};

// 生成安全的服务器文件名，避免用户原始文件名造成路径穿越
const yan_build_file_name = (yan_user_id, yan_original_name) => {
  const yan_ext = path.extname(yan_original_name || '').toLowerCase() || '.png';
  const yan_stamp = Date.now();
  const yan_rand = Math.random().toString(36).slice(2, 10);
  return `yan_bg_${yan_user_id}_${yan_stamp}_${yan_rand}${yan_ext}`;
};

// multer 存储引擎：磁盘存储，按用户分目录
const yan_storage = multer.diskStorage({
  destination: (yan_req, yan_file, yan_callback) => {
    try {
      const yan_user_id = yan_req.yan_current_user_id;
      const yan_dir = yan_ensure_dir(path.join(YAN_UPLOAD_ROOT, String(yan_user_id)));
      return yan_callback(null, yan_dir);
    } catch (yan_err) {
      return yan_callback(yan_err);
    }
  },
  filename: (yan_req, yan_file, yan_callback) => {
    try {
      const yan_user_id = yan_req.yan_current_user_id;
      return yan_callback(null, yan_build_file_name(yan_user_id, yan_file.originalname));
    } catch (yan_err) {
      return yan_callback(yan_err);
    }
  }
});

// multer 实例：限制单文件数量与大小
const yan_upload = multer({
  storage: yan_storage,
  limits: {
    fileSize: YAN_MAX_FILE_SIZE,
    files: 1
  },
  fileFilter: (yan_req, yan_file, yan_callback) => {
    if (!YAN_ALLOWED_IMAGE_TYPES.includes(yan_file.mimetype)) {
      return yan_callback(new Error('仅支持上传 JPG、PNG、WEBP、GIF 格式的图片'));
    }
    return yan_callback(null, true);
  }
});

module.exports = {
  yan_upload,
  yan_ensure_dir,
  YAN_UPLOAD_ROOT,
  YAN_ALLOWED_IMAGE_TYPES,
  YAN_MAX_FILE_SIZE
};
