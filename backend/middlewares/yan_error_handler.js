/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 全局错误处理中间件：对外只返回概要信息，不泄露堆栈与连接信息
const yan_error_handler = (yan_err, yan_req, yan_res, yan_next) => {
  console.error('[服务异常]', yan_err && yan_err.message ? yan_err.message : yan_err);

  if (yan_res.headersSent) {
    return yan_next(yan_err);
  }

  // 文件上传校验类错误属于客户端输入问题，返回 400 而非 500
  const yan_err_code = yan_err && yan_err.code;
  const yan_is_upload_error =
    yan_err instanceof Error &&
    (yan_err_code === 'LIMIT_FILE_SIZE' ||
      yan_err_code === 'LIMIT_UNEXPECTED_FILE' ||
      yan_err_code === 'LIMIT_FILE_COUNT' ||
      /仅支持上传|不支持的文件类型/.test(yan_err.message));

  if (yan_is_upload_error) {
    return yan_res.status(400).json({
      code: 400,
      msg: yan_err.message,
      data: null
    });
  }

  return yan_res.status(500).json({
    code: 500,
    msg: '服务器内部错误，请稍后重试',
    data: null
  });
};

module.exports = { yan_error_handler };
