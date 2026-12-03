/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 服务拓扑：按环境分组展示节点、下游依赖与被依赖关系

const yan_topo_env_order = ['prod', 'staging', 'test'];
const yan_topo_env_label = { prod: '生产环境', staging: '预发环境', test: '测试环境' };

const yan_topo_node_html = (yan_item) => {
  const yan_status_class =
    yan_item.status === 'warning' ? 'is-warning' : yan_item.status === 'down' ? 'is-danger' : '';
  const yan_status_icon =
    yan_item.status === 'warning' ? 'yan_warning' : yan_item.status === 'down' ? 'yan_close' : 'yan_check';
  const yan_dependencies = yan_item.dependencies || [];
  const yan_dependents = yan_item.dependents || [];

  const yan_deps_html = yan_dependencies.length
    ? yan_dependencies
        .map(
          (yan_dep) =>
            `<a class="yan-topo-dep-link" href="#yan-node-${yan_dep.id}">${yan_escape_html(yan_dep.name)}</a>`
        )
        .join('、')
    : '<span class="yan-muted">无下游依赖</span>';

  const yan_dependents_html = yan_dependents.length
    ? `<div class="yan-topo-deps"><i class="yan-icon yan_arrowup"></i>被依赖 ← ${yan_dependents
        .map(
          (yan_dep) =>
            `<a class="yan-topo-dep-link" href="#yan-node-${yan_dep.id}">${yan_escape_html(yan_dep.name)}</a>`
        )
        .join('、')}</div>`
    : '';

  return `
    <div class="yan-topo-node" id="yan-node-${yan_item.id}">
      <span class="yan-icon-circle ${yan_status_class}">
        <i class="yan-icon ${yan_node_type_icon[yan_item.nodeType] || 'yan_cloud-server'}"></i>
      </span>
      <div class="yan-topo-main">
        <div class="yan-topo-name">
          ${yan_escape_html(yan_item.name)}
          <code>${yan_escape_html(yan_item.code)}</code>
          <span class="yan-state ${yan_item.status === 'normal' ? 'is-success' : yan_item.status === 'warning' ? 'is-warning' : 'is-danger'}">
            <i class="yan-icon ${yan_status_icon}"></i>
            ${yan_item.status === 'normal' ? '正常' : yan_item.status === 'warning' ? '告警中' : '不可用'}
          </span>
        </div>
        <div class="yan-topo-meta">
          <span>${yan_node_type_text[yan_item.nodeType] || yan_item.nodeType}</span>
          ${yan_env_html(yan_item.env)}
          <span>负责团队：${yan_escape_html(yan_item.ownerTeam || '未分配')}</span>
        </div>
        <div class="yan-topo-deps"><i class="yan-icon yan_link"></i>依赖 → ${yan_deps_html}</div>
        ${yan_dependents_html}
      </div>
    </div>`;
};

const yan_topology_render = (yan_list) => {
  const yan_target = document.getElementById('yan-topology-list');
  const yan_warning_count = yan_list.filter((yan_item) => yan_item.status !== 'normal').length;

  document.getElementById('yan-topo-summary').textContent =
    `共 ${yan_list.length} 个节点 · ${yan_warning_count} 个异常`;

  if (yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">当前筛选条件下没有节点</div>';
    return;
  }

  const yan_groups = yan_topo_env_order
    .map((yan_env) => {
      const yan_nodes = yan_list.filter((yan_item) => yan_item.env === yan_env);

      if (yan_nodes.length === 0) {
        return '';
      }

      return `
        <div class="yan-topo-group">
          <div class="yan-topo-group-title">
            <i class="yan-icon yan_cloud-server"></i>${yan_topo_env_label[yan_env] || yan_env}
            <span class="yan-chip">${yan_nodes.length} 个节点</span>
          </div>
          ${yan_nodes.map(yan_topo_node_html).join('')}
        </div>`;
    })
    .join('');

  yan_target.innerHTML = yan_groups || '<div class="yan-empty-box">当前筛选条件下没有节点</div>';
};

const yan_load_topology = async () => {
  const yan_alert = document.getElementById('yan-list-alert');
  const yan_params = new URLSearchParams();
  const yan_env = document.getElementById('yan-filter-env').value;
  const yan_type = document.getElementById('yan-filter-type').value;

  if (yan_env) {
    yan_params.set('env', yan_env);
  }

  if (yan_type) {
    yan_params.set('nodeType', yan_type);
  }

  const yan_result = await yan_request('/api/topology?' + yan_params.toString());

  if (yan_result.code !== 0) {
    console.error('[服务拓扑加载失败]', yan_result.msg);
    document.getElementById('yan-topology-list').innerHTML =
      '<div class="yan-empty-box">加载失败，请稍后重试</div>';
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '服务拓扑加载失败：' + yan_result.msg;
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  yan_topology_render(yan_result.data.list);
  yan_shell_mark_updated();
};

const yan_topology_init = () => {
  const yan_env = yan_read_url_param('env');
  const yan_type = yan_read_url_param('nodeType');

  if (yan_env) {
    document.getElementById('yan-filter-env').value = yan_env;
  }

  if (yan_type) {
    document.getElementById('yan-filter-type').value = yan_type;
  }

  document.getElementById('yan-search-btn').addEventListener('click', yan_load_topology);
  document.getElementById('yan-refresh-btn').addEventListener('click', yan_load_topology);

  document.getElementById('yan-filter-env').addEventListener('change', yan_load_topology);
  document.getElementById('yan-filter-type').addEventListener('change', yan_load_topology);

  window.yan_page_refresh = yan_load_topology;

  yan_load_topology();
};

document.addEventListener('DOMContentLoaded', yan_topology_init);
