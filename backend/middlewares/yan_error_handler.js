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

  return yan_res.status(500).json({
    code: 500,
    msg: '服务器内部错误，请稍后重试',
    data: null
  });
};

module.exports = { yan_error_handler };
