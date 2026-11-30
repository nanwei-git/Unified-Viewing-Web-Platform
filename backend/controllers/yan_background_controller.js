/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 控制器层：用户背景图上传、查询、删除
const {
  yan_get_active_background,
  yan_get_background_list,
  yan_save_background,
  yan_remove_background
} = require('../services/yan_background_service');
const { yan_success, yan_fail } = require('../utils/yan_response');
// 校验用户身份是否有效
const yan_ensure_user = (yan_req, yan_res) => {
  if (!yan_req.yan_current_user_id || !yan_req.yan_current_user) {
    yan_fail(yan_res, 401, '未识别的用户身份，请先在页面中选择当前用户', 401);
    return false;
  }
  return true;
};

// 查询当前用户的背景
const yan_get_background = async (yan_req, yan_res) => {
  try {
    if (!yan_ensure_user(yan_req, yan_res)) {
      return;
    }

    const yan_data = await yan_get_active_background(yan_req.yan_current_user_id);

    return yan_success(yan_res, {
      background: yan_data,
      user: {
        id: yan_req.yan_current_user.yan_user_id,
        username: yan_req.yan_current_user.yan_username,
        realName: yan_req.yan_current_user.yan_real_name,
        role: yan_req.yan_current_user.yan_role
      }
    }, '查询成功');
  } catch (yan_err) {
    console.error('[背景查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '背景查询失败', 500);
  }
};

// 查询当前用户的背景列表
const yan_query_background_list = async (yan_req, yan_res) => {
  try {
    if (!yan_ensure_user(yan_req, yan_res)) {
      return;
    }

    const yan_data = await yan_get_background_list(yan_req.yan_current_user_id);

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    console.error('[背景列表查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '背景列表查询失败', 500);
  }
};

// 上传并启用新背景
const yan_upload_background = async (yan_req, yan_res) => {
  try {
    if (!yan_ensure_user(yan_req, yan_res)) {
      return;
    }

    if (!yan_req.file) {
      return yan_fail(yan_res, 400, '未接收到上传文件', 400);
    }

    const yan_data = await yan_save_background(yan_req.yan_current_user_id, yan_req.file);

    console.log('[背景上传成功] 用户:', yan_req.yan_current_user.yan_username, '文件:', yan_req.file.filename);

    return yan_success(yan_res, yan_data, '背景上传成功');
  } catch (yan_err) {
    console.error('[背景上传失败]', yan_err.message);
    return yan_fail(yan_res, 500, '背景上传失败：' + yan_err.message, 500);
  }
};

// 删除当前用户背景
const yan_delete_background = async (yan_req, yan_res) => {
  try {
    if (!yan_ensure_user(yan_req, yan_res)) {
      return;
    }

    await yan_remove_background(yan_req.yan_current_user_id);

    return yan_success(yan_res, null, '背景已移除');
  } catch (yan_err) {
    console.error('[背景删除失败]', yan_err.message);
    return yan_fail(yan_res, 500, '背景删除失败', 500);
  }
};

module.exports = {
  yan_get_background,
  yan_query_background_list,
  yan_upload_background,
  yan_delete_background
};
