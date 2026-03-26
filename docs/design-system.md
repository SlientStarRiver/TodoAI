# design-system.md
> 本文件由项目启动阶段在风格确认后从 UI 预览中提炼生成。
> 本项目当前确认使用：现代极简质感（深靛蓝系），数值来源于 `docs/ui-preview/style-A.html` 的 CSS 变量与样式规则。

## 风格基调
- 风格名称：现代极简质感（Deep Indigo Minimal）
- 一句话描述：低饱和暖灰背景 + 深靛蓝文字与主按钮，细边框与轻阴影提供精致“克制”质感。

## 配色系统
- 主色：`#1A1B2E`（`--ds-primary`）
- 主色深色（hover/active 参考）：`#0F1027`（`--ds-primary-600`）
- 辅色：`rgba(26, 27, 46, 0.62)`（`--ds-muted`，次要文字）
- 背景色（页面）：`#F9F8F6`（`--ds-bg`）
- 背景色（卡片/容器）：`rgba(255, 255, 255, 0.65)`（`--ds-card`）
- 主文字色：`#1A1B2E`（`--ds-text`）
- 次要文字色：`rgba(26, 27, 46, 0.62)`（`--ds-muted`）
- 占位文字色：`rgba(26, 27, 46, 0.62)`（使用与次要文字一致的弱化色）
- 分割线色：`#E5E5E5`（`--ds-border` 与输入细边框）
- 成功色：`#16A34A`（`--ds-success`）
- 警告色：`#D92D20`（本预览中危险态颜色复用为警告展示）
- 错误色：`#D92D20`（`--ds-danger`）

## 字体规范
> 预览采用 Web 字体栈；H5/UniApp 开发中可按此字体栈实现。
- 字体：`Inter, PingFang SC, "PingFang SC", "Microsoft YaHei", "Apple SD Gothic Neo", system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif`
- 基础字号：`14px`
- 大标题字号：`20px`
- 小标题字号：`13px`
- 辅助/说明文字字号：`12px`（如 `.hint`）
- 基础行高：`1.5`

## 间距系统
- 页面水平边距：`20px`（`.wrap` 的左右 padding）
- 组件内部间距（padding）：`18px`（`.container` padding）
- 组件之间间距（margin）：`16px`（`.divider` 的上下间距）
- 列表项间距：`10px`（`.list` gap）

## 组件风格
- 圆角（小，如待办项/输入）：`12px`（`--ds-radius-sm`）
- 圆角（中，如主容器）：`16px`（`--ds-radius-md`）
- 圆角（大，如弹窗）：`20px`（`--ds-radius-lg`）
- 主按钮高度（视觉约等于）：`padding: 10px 12px` + `font-size: 14px`（以预览样式为准）
- 按钮圆角：`12px`（`.btn` border-radius）
- 卡片阴影：`0 10px 30px rgba(26, 27, 46, 0.07)`（`--ds-shadow`）
- 导航栏内边距：`14px`（`.topbar-inner` 的上/下 padding）

## 交互细则
- 统一过渡：`0.3s ease-in-out`（`--ds-transition`）
- 主按钮 hover：`transform: scale(1.02)` + `box-shadow: 0 18px 42px rgba(26, 27, 46, 0.16)`（`.btn:hover`）
- 输入聚焦：`box-shadow: 0 0 0 3px rgba(26, 27, 46, 0.14)`（`--ds-focus`）

## 图标规范
- 图标方式：内联 SVG（不依赖外部库）
- 常用图标尺寸：`24px`（空状态图标 `.empty-icon`）

