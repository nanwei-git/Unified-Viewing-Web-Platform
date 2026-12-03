/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 大模型客户端：调用 OpenAI 兼容的 /chat/completions 接口
// 使用 Node 18 全局 fetch，不新增依赖；密钥只从 process.env 读取，不打印
const YAN_DEFAULT_BASE_URL = 'https://api.deepseek.com';
const YAN_DEFAULT_MODEL = 'deepseek-chat';
const YAN_DEFAULT_TIMEOUT_MS = 30000;

// 密钥是否存在：仅判断非空，不做网络探测
const yan_llm_is_configured = () => Boolean(process.env.LLM_API_KEY && process.env.LLM_API_KEY.trim());

// 读取超时配置，非法值回退默认 30 秒
const yan_read_timeout_ms = () => {
  const yan_value = parseInt(process.env.LLM_TIMEOUT_MS, 10);

  return yan_value && yan_value > 0 ? yan_value : YAN_DEFAULT_TIMEOUT_MS;
};

// 构造可识别的未配置错误，供控制器映射为 503
const yan_create_not_configured_error = () => {
  const yan_err = new Error('大模型服务未配置');
  yan_err.code = 'YAN_LLM_NOT_CONFIGURED';

  return yan_err;
};

// 调用大模型：返回 { content, model }
// 抛错信息只包含状态码或失败原因，绝不携带请求头与密钥
const yan_call_llm = async (yan_messages, yan_options = {}) => {
  const yan_api_key = (process.env.LLM_API_KEY || '').trim();

  if (!yan_api_key) {
    throw yan_create_not_configured_error();
  }

  const yan_base_url = (process.env.LLM_BASE_URL || YAN_DEFAULT_BASE_URL).replace(/\/$/, '');
  const yan_model = process.env.LLM_MODEL || YAN_DEFAULT_MODEL;
  const yan_timeout_ms = yan_options.timeoutMs && yan_options.timeoutMs > 0
    ? yan_options.timeoutMs
    : yan_read_timeout_ms();

  const yan_controller = new AbortController();
  const yan_timer = setTimeout(() => yan_controller.abort(), yan_timeout_ms);

  try {
    const yan_response = await fetch(`${yan_base_url}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${yan_api_key}`
      },
      body: JSON.stringify({
        model: yan_model,
        messages: yan_messages,
        temperature: 0.2,
        response_format: { type: 'json_object' }
      }),
      signal: yan_controller.signal
    });

    if (!yan_response.ok) {
      throw new Error(`大模型请求失败，HTTP 状态码 ${yan_response.status}`);
    }

    const yan_payload = await yan_response.json();
    const yan_choice = yan_payload && Array.isArray(yan_payload.choices) ? yan_payload.choices[0] : null;

    if (!yan_choice || !yan_choice.message || typeof yan_choice.message.content !== 'string') {
      throw new Error('大模型响应格式异常');
    }

    return {
      content: yan_choice.message.content,
      model: yan_payload.model || yan_model
    };
  } catch (yan_err) {
    if (yan_err.name === 'AbortError') {
      throw new Error('大模型请求超时');
    }

    throw yan_err;
  } finally {
    clearTimeout(yan_timer);
  }
};

module.exports = { yan_llm_is_configured, yan_call_llm };
