<!--
  姓名：杨庆鸿
  学号：24002120509
  时间：创建日期 2026-11-30，最后修改日期 2026-12-03
  大模型：DeepSeek-V4.1-Flash
-->

# 图标语义映射表

图标库来源：`icon-source/font_5257183_dzgyv5pxdp/`（iconfont 项目 5257183）

- 字体族：`yan_`，CSS 类名形如 `yan_xxx`，符合项目「CSS 类名以 `yan_` 开头」约定。
- 字体文件部署于 `frontend/fonts/`，样式入口 `frontend/css/yan_icon.css`，不引用任何 CDN。
- 实际可用图标共 43 个，下表列出与页面语义对应的映射关系。

## 一、语义映射（文档语义 → 实际类名）

| 语义 | 文档建议关键词 | 实际类名 | 备注 |
| --- | --- | --- | --- |
| 仪表盘 | dashboard | `yan_dashboard` | 直接命中 |
| 告警 | alert | `yan_alert` | 直接命中 |
| 故障 | critical | `yan_critical-role` | 实际类名为 critical-role |
| 警告 | warning | `yan_warning` | 直接命中 |
| 信息 | info | `yan_info` | 直接命中 |
| 变更 | change | `yan_a-nav_Self-developedworkflow` | 自研工作流图标承担变更语义 |
| Agent | robot | `yan_robot` | 直接命中 |
| 会话 / 对话 | chat | `yan_chat` | 直接命中 |
| 知识库 | book | `yan_knowledge` | 实际类名为 knowledge |
| 拓扑 | topology | `yan_topology` | 直接命中 |
| 设置 | setting | `yan_setting` | 直接命中 |
| 搜索 | search | `yan_fenxiang` | 实际类名为 fenxiang（分享图标） |
| 通知 | bell | `yan_bell` | 直接命中 |
| 用户 | user | `yan_user` | 直接命中 |
| 帮助 | help | `yan_help` | 直接命中 |
| 退出 | logout | `yan_logout` | 直接命中 |
| 菜单折叠 | menu | `yan_menu` | 直接命中 |
| 刷新 | refresh | `yan_refresh` | 直接命中 |
| 筛选 | filter | `yan_filter` | 直接命中 |
| 排序 | sort | `yan_sorting` | 实际类名为 sorting |
| 时钟 | clock | `yan_clock` | 直接命中 |
| 日志 | log | `yan_Report` | 以报告图标承担日志语义 |
| 指标 / 图表 | chart | `yan_chart-bar` | 实际类名为 chart-bar |
| 服务器 | server | `yan_cloud-server` | 实际类名为 cloud-server |
| 数据库 | database | `yan_database` | 直接命中 |
| 容器 | container | `yan_container` | 直接命中 |
| 链接 | link | `yan_link` | 直接命中 |
| 推理 / 分析 | brain | `yan_bx-brain` | 实际类名为 bx-brain |
| 详情 / 文档 | document | `yan_file-text` | 实际类名为 file-text |
| 复制 | copy | `yan_copy` | 直接命中 |
| 下载 | download | `yan_download` | 直接命中 |
| 返回 | arrow-left | `yan_arrowup` | 图标库暂无左箭头，以 arrowup 旋转 90° 模拟 |
| 分页左 | chevron-left | `yan_pagination` | 图标库无左右之分，旋转实现 |
| 分页右 | chevron-right | `yan_pagination` | 同上 |
| 趋势上 | arrow-up | `yan_arrowup` | 实际类名为 arrowup |
| 趋势下 | arrow-down | `yan_arrowup` | 以 arrowup 旋转 180° 模拟 |
| 成功 / 完成 | check-circle | `yan_check` | 实际类名为 check |
| 失败 / 异常 | close-circle | `yan_close` | 实际类名为 close |

## 二、其余可用图标（暂无对应页面语义，备用）

| 类名 | 名称 | 备注 |
| --- | --- | --- |
| `yan_delete` | delete | 删除操作 |
| `yan_edit` | edit | 编辑操作 |
| `yan_more` | more | 更多操作 |
| `yan_add` | add | 新增操作 |
| `yan_upload` | upload | 上传操作 |
| `yan_approval` | 审批 | 审批流程 |
| `yan_monitoring` | monitoring | 监控 |
| `yan_details` | details | 详情 |

## 三、使用方式

```html
<!-- 基础用法：需同时带上字体族类 yan_ 与图标类 -->
<i class="yan_ yan_alert"></i>

<!-- 项目封装：推荐 -->
<i class="yan-icon yan_alert"></i>
<i class="yan-icon is-accent yan_refresh"></i>
<i class="yan-icon-circle is-danger yan_critical-role"></i>
```

封装类说明：

| 类名 | 作用 |
| --- | --- |
| `.yan-icon` | 图标基础样式，默认 17px（正文级） |
| `.yan-icon.is-sm` | 13px（脚注级） |
| `.yan-icon.is-lg` | 22px（标题级） |
| `.yan-icon.is-accent` | 系统蓝强调色 |
| `.yan-icon.is-success` / `.is-danger` / `.is-warning` / `.is-info` | 语义色 |
| `.yan-icon-prefix` / `.yan-icon-suffix` | 与相邻文字的间距 |
| `.yan-icon-btn` | 图标按钮，44×44 触控目标 |
| `.yan-icon-circle` | 圆形图标容器，用于指标卡与节点图例 |
| `.yan-icon-action` | 表格行内操作图标链接 |
| `.yan-nav-icon` | 导航项图标容器 |

## 四、页面使用约定

- 页面标题左侧使用 `.yan-icon-circle` 承载页面标识图标。
- 工具栏与筛选栏的按钮使用 `.yan-icon-btn`，确保触控目标不小于 44×44px。
- 表格行内「查看详情」使用 `.yan-icon-action` 搭配 `yan_file-text`。
- 分页按钮使用 `yan_pagination` 配合 `.yan-icon-action` 与旋转角度区分左右。
- 图标颜色继承所在文字层级，仅状态标识使用语义色，不得使用彩色外发光。
