/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 统一 JSON 响应格式：{ code, msg, data }
// code = 0 表示成功，非 0 表示失败；失败时 data 为 null
const yan_success = (yan_res, yan_data = {}, yan_msg = '操作成功') => {
  return yan_res.status(200).json({ code: 0, msg: yan_msg, data: yan_data });
};

const yan_fail = (yan_res, yan_code = 1, yan_msg = '操作失败', yan_http_status = 400) => {
  return yan_res.status(yan_http_status).json({ code: yan_code, msg: yan_msg, data: null });
};

// 列表数据统一返回 list / total / page / pageSize
const yan_list_success = (
  yan_res,
  yan_list = [],
  yan_total = 0,
  yan_page = 1,
  yan_page_size = 10,
  yan_msg = '查询成功'
) => {
  return yan_res.status(200).json({
    code: 0,
    msg: yan_msg,
    data: {
      list: yan_list,
      total: yan_total,
      page: yan_page,
      pageSize: yan_page_size
    }
  });
};

module.exports = { yan_success, yan_fail, yan_list_success };
