/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 健康检查页：调用 /api/health，展示服务、数据库、服务器时间与运行时长
// 统一请求方法由 js/yan_request.js 提供（相对路径 /api/...）

const yan_health_set_status = (yan_status, yan_database) => {
  const yan_status_target = document.getElementById('yan-health-status');
  const yan_db_target = document.getElementById('yan-health-db');

  if (yan_status_target) {
    yan_status_target.textContent = yan_status === 'healthy' ? '正常' : '异常';
  }

  if (yan_db_target) {
    const yan_connected = yan_database === 'connected';
    yan_db_target.innerHTML = `<span class="yan-status-dot${yan_connected ? ' is-active' : ' is-error'}"></span>${
      yan_connected ? '已连接' : '未连接'
    }`;
  }
};

const yan_format_uptime = (yan_seconds) => {
  const yan_value = Number(yan_seconds);

  if (!Number.isFinite(yan_value) || yan_value < 0) {
    return '-';
  }

  if (yan_value < 60) {
    return `${Math.round(yan_value)} 秒`;
  }

  const yan_minutes = Math.floor(yan_value / 60);
  const yan_rest_seconds = Math.round(yan_value % 60);

  if (yan_minutes < 60) {
    return `${yan_minutes} 分钟 ${yan_rest_seconds} 秒`;
  }

  const yan_hours = Math.floor(yan_minutes / 60);
  const yan_rest_minutes = yan_minutes % 60;

  return `${yan_hours} 小时 ${yan_rest_minutes} 分钟`;
};

const yan_load_health = async () => {
  const yan_alert = document.getElementById('yan-health-alert');
  const yan_result = await yan_request('/api/health');

  if (yan_result.code !== 0) {
    console.error('[健康检查失败]', yan_result.msg);
    yan_health_set_status('degraded', 'disconnected');

    if (yan_alert) {
      yan_alert.className = 'yan-alert is-show is-error';
      yan_alert.textContent = '健康检查失败：' + yan_result.msg;
    }

    return;
  }

  if (yan_alert) {
    yan_alert.className = 'yan-alert';
    yan_alert.textContent = '';
  }

  const yan_data = yan_result.data;
  yan_health_set_status(yan_data.status, yan_data.database);

  const yan_time_target = document.getElementById('yan-health-time');
  const yan_uptime_target = document.getElementById('yan-health-uptime');

  if (yan_time_target) {
    yan_time_target.textContent = yan_data.serverTime
      ? new Date(yan_data.serverTime).toLocaleString('zh-CN', { hour12: false })
      : '-';
  }

  if (yan_uptime_target) {
    yan_uptime_target.textContent = yan_format_uptime(yan_data.uptime);
  }

  if (typeof yan_shell_mark_updated === 'function') {
    yan_shell_mark_updated();
  }
};

const yan_init_health_page = () => {
  const yan_button = document.getElementById('yan-health-btn');

  if (yan_button) {
    yan_button.addEventListener('click', yan_load_health);
  }

  yan_load_health();
};

window.yan_page_refresh = yan_load_health;

document.addEventListener('DOMContentLoaded', yan_init_health_page);
