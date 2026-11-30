/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 前端请求统一封装：使用相对路径 /api/...，不硬编码主机与端口
// 统一处理 code 与 HTTP 状态码，正常数据 console.log，错误 console.error

// 需要脱敏的敏感字段，输出前先屏蔽
const YAN_SENSITIVE_KEYS = ['password', 'password_hash', 'token', 'authorization', 'apikey', 'api_key', 'secret'];

// 递归脱敏，避免打印口令、Token 等敏感字段
const yan_desensitize = (yan_value) => {
  if (Array.isArray(yan_value)) {
    return yan_value.map((yan_item) => yan_desensitize(yan_item));
  }

  if (yan_value !== null && typeof yan_value === 'object') {
    const yan_result = {};
    Object.keys(yan_value).forEach((yan_key) => {
      if (YAN_SENSITIVE_KEYS.includes(yan_key.toLowerCase())) {
        yan_result[yan_key] = '***';
      } else {
        yan_result[yan_key] = yan_desensitize(yan_value[yan_key]);
      }
    });
    return yan_result;
  }

  return yan_value;
};

// 统一请求方法
const yan_request = async (yan_url, yan_options = {}) => {
  const yan_method = (yan_options.method || 'GET').toUpperCase();
  const yan_is_form_data = yan_options.isFormData === true;

  const yan_request_init = {
    method: yan_method,
    headers: {
      ...(yan_is_form_data ? {} : { 'Content-Type': 'application/json' }),
      ...yan_get_auth_headers()
    }
  };

  if (yan_options.body !== undefined && yan_method !== 'GET') {
    // FormData 由浏览器自行设置 multipart 边界，不可手动指定 Content-Type
    yan_request_init.body = yan_is_form_data ? yan_options.body : JSON.stringify(yan_options.body);
  }

  let yan_response;

  try {
    yan_response = await fetch(yan_url, yan_request_init);
  } catch (yan_err) {
    console.error('[请求失败] 网络异常:', yan_err.message);
    return { code: -1, msg: '网络请求失败，请检查后端服务是否已启动', data: null, httpStatus: 0 };
  }

  const yan_http_status = yan_response.status;
  let yan_payload = null;

  try {
    yan_payload = await yan_response.json();
  } catch (yan_parse_err) {
    console.error('[响应解析失败] 状态码:', yan_http_status, yan_parse_err.message);
    return { code: -1, msg: '服务器返回了非 JSON 数据', data: null, httpStatus: yan_http_status };
  }

  // 同时处理 code 与 HTTP 状态码
  if (yan_http_status !== 200 || yan_payload.code !== 0) {
    console.error('[接口错误] 接口:', yan_url, 'HTTP状态码:', yan_http_status, '错误信息:', yan_payload.msg);
    return {
      code: yan_payload.code === undefined ? -1 : yan_payload.code,
      msg: yan_payload.msg || '请求失败',
      data: null,
      httpStatus: yan_http_status
    };
  }

  console.log('[接口响应] 接口:', yan_url, '数据:', yan_desensitize(yan_payload.data));
  return {
    code: 0,
    msg: yan_payload.msg || '成功',
    data: yan_payload.data,
    httpStatus: yan_http_status
  };
};
