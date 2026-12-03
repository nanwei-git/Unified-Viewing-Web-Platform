/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 环境变量校验：必需变量缺失时立即退出，避免运行期连接失败
// LLM_API_KEY / LLM_BASE_URL / LLM_MODEL / LLM_TIMEOUT_MS 为可选配置，缺失时不影响启动
const yan_required_env_keys = ['DB_USER', 'DB_PASSWORD', 'DB_HOST', 'DB_NAME'];

const yan_load_env = () => {
  // .env 只存放于本地开发机，禁止提交版本库
  require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

  const yan_missing_keys = yan_required_env_keys.filter(
    (yan_key) => !process.env[yan_key] || String(process.env[yan_key]).trim() === ''
  );

  if (yan_missing_keys.length > 0) {
    console.error(
      `[配置校验失败] 缺少必需环境变量: ${yan_missing_keys.join(', ')}。请检查 backend/.env 是否已配置。`
    );
    process.exit(1);
  }

  console.log('[配置校验通过] 已加载 backend/.env 中的必需环境变量。');
};

module.exports = { yan_load_env };
