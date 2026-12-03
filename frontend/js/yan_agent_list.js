/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// Agent 卡片列表：在线状态、角色、模型、会话数量与内联配置展开

const yan_agent_render = (yan_list) => {
  const yan_grid = document.getElementById('yan-agent-grid');
  const yan_active_count = yan_list.filter((yan_item) => yan_item.status === 'active').length;

  document.getElementById('yan-agent-summary').textContent =
    `在线 ${yan_active_count} / 共 ${yan_list.length} 个 Agent`;

  if (yan_list.length === 0) {
    yan_grid.innerHTML = '<div class="yan-empty-box">暂无 Agent 记录</div>';
    return;
  }

  yan_grid.innerHTML = yan_list
    .map(
      (yan_item) => `
      <article class="yan-agent-card yan-glass">
        <div class="yan-agent-head">
          <span class="yan-icon-circle ${yan_item.status === 'active' ? 'is-accent' : ''}">
            <i class="yan-icon yan_robot"></i>
          </span>
          <div class="yan-agent-title">
            <div class="yan-agent-name">${yan_escape_html(yan_item.name)}</div>
            <div class="yan-agent-code">${yan_escape_html(yan_item.code)}</div>
          </div>
          ${yan_status_html(yan_item.status)}
        </div>

        <p class="yan-agent-desc">${yan_escape_html(yan_item.description || '暂无职责说明')}</p>

        <div class="yan-agent-meta">
          <div>角色<strong>${yan_role_html(yan_item.role)}</strong></div>
          <div>模型<strong>${yan_escape_html(yan_item.modelName)}</strong></div>
          <div>会话总数<strong>${yan_format_number(yan_item.sessionCount)}</strong></div>
          <div>运行中<strong>${yan_format_number(yan_item.runningSessionCount)}</strong></div>
        </div>

        <div class="yan-agent-actions">
          <button class="yan-btn is-glass" type="button" data-agent-config="${yan_item.id}">
            <i class="yan-icon yan-icon-prefix yan_setting"></i><span>查看配置</span>
          </button>
          <a class="yan-btn is-tinted" href="./yan_session_list.html?agentId=${yan_item.id}">
            <i class="yan-icon yan-icon-prefix yan_chat"></i>查看会话
          </a>
        </div>

        <div class="yan-agent-config" id="yan-agent-config-${yan_item.id}">
          <div>Agent 编号：<span class="yan-mono">${yan_escape_html(yan_item.code)}</span></div>
          <div>角色定义：${yan_escape_html(yan_role_text[yan_item.role] || yan_item.role)}</div>
          <div>使用模型：${yan_escape_html(yan_item.modelName)}</div>
          <div>创建时间：${yan_format_datetime(yan_item.createdAt)}</div>
          <div>会话统计：共 ${yan_format_number(yan_item.sessionCount)} 个，运行中 ${yan_format_number(yan_item.runningSessionCount)} 个</div>
        </div>
      </article>`
    )
    .join('');
};

const yan_load_agent_list = async () => {
  const yan_alert = document.getElementById('yan-list-alert');
  const yan_result = await yan_request('/api/agents');

  if (yan_result.code !== 0) {
    console.error('[Agent 列表加载失败]', yan_result.msg);
    document.getElementById('yan-agent-grid').innerHTML =
      '<div class="yan-empty-box">加载失败，请稍后重试</div>';
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = 'Agent 列表加载失败：' + yan_result.msg;
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  yan_agent_render(yan_result.data.list);
  yan_shell_mark_updated();
};

const yan_agent_init = () => {
  document.getElementById('yan-agent-grid').addEventListener('click', (yan_event) => {
    const yan_button = yan_event.target.closest('[data-agent-config]');

    if (!yan_button) {
      return;
    }

    const yan_panel = document.getElementById(`yan-agent-config-${yan_button.dataset.agentConfig}`);
    const yan_label = yan_button.querySelector('span');

    if (!yan_panel) {
      return;
    }

    yan_panel.classList.toggle('is-show');

    if (yan_label) {
      yan_label.textContent = yan_panel.classList.contains('is-show') ? '收起配置' : '查看配置';
    }
  });

  window.yan_page_refresh = yan_load_agent_list;
  yan_load_agent_list();
};

document.addEventListener('DOMContentLoaded', yan_agent_init);
