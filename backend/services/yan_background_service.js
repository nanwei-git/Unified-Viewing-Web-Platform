/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 业务服务层：用户背景图上传、查询、删除
const fs = require('fs');
const path = require('path');

const {
  yan_select_active_background,
  yan_select_background_list,
  yan_deactivate_background,
  yan_insert_background,
  yan_delete_background
} = require('../models/yan_background_model');
const { YAN_UPLOAD_ROOT } = require('../config/yan_upload');

// 将相对路径转换为访问 URL
const yan_build_file_url = (yan_file_path) => {
  return `/uploads/background/${yan_file_path.split(path.sep).join('/')}`;
};

// 查询用户当前背景
const yan_get_active_background = async (yan_user_id) => {
  const yan_record = await yan_select_active_background(yan_user_id);

  if (!yan_record) {
    return null;
  }

  return {
    id: yan_record.id,
    fileName: yan_record.fileName,
    originName: yan_record.originName,
    fileType: yan_record.fileType,
    fileSize: yan_record.fileSize,
    fileUrl: yan_build_file_url(yan_record.filePath),
    createdAt: yan_record.createdAt
  };
};

// 查询用户背景列表
const yan_get_background_list = async (yan_user_id) => {
  const yan_records = await yan_select_background_list(yan_user_id);

  return yan_records.map((yan_item) => ({
    id: yan_item.id,
    fileName: yan_item.fileName,
    originName: yan_item.originName,
    fileType: yan_item.fileType,
    fileSize: yan_item.fileSize,
    isActive: yan_item.isActive === 1,
    fileUrl: yan_build_file_url(yan_item.filePath),
    createdAt: yan_item.createdAt
  }));
};

// 保存上传文件并记录，替换用户原有背景
const yan_save_background = async (yan_user_id, yan_file) => {
  // 原有记录置为历史
  await yan_deactivate_background(yan_user_id);

  const yan_relative_path = path.join(String(yan_user_id), yan_file.filename);

  await yan_insert_background(
    yan_user_id,
    yan_file.filename,
    yan_file.originalname,
    yan_relative_path,
    yan_file.mimetype,
    yan_file.size
  );

  return yan_get_active_background(yan_user_id);
};

// 删除用户背景：清理数据库记录与磁盘文件
const yan_remove_background = async (yan_user_id) => {
  const yan_records = await yan_select_background_list(yan_user_id);

  // 清理该用户目录下的实际文件
  const yan_user_dir = path.join(YAN_UPLOAD_ROOT, String(yan_user_id));
  if (fs.existsSync(yan_user_dir)) {
    const yan_files = fs.readdirSync(yan_user_dir);
    yan_files.forEach((yan_file_name) => {
      try {
        fs.unlinkSync(path.join(yan_user_dir, yan_file_name));
      } catch (yan_err) {
        console.error('[背景文件删除失败]', yan_file_name, yan_err.message);
      }
    });
  }

  await yan_delete_background(yan_user_id);

  return true;
};

module.exports = {
  yan_get_active_background,
  yan_get_background_list,
  yan_save_background,
  yan_remove_background
};
