# Progress

> 最后更新：2026-03-26
> 当前阶段：阶段五风格提炼完成；`src/pages/index.vue` 首页已落地；继续从架构草图推进其余模块

## 已完成模块
- [x] 需求确认固化（已写入 `docs/architecture.md`：端能力、AI 生成 todo、无登录本地存储、直连 Key 与 [假设]）
- [x] 技术选型与学习成本评估（已写入 `docs/tech-stack.md`：Vue3 + TS + Pinia + Router、DeepSeek 封装策略、Key 输入、CORS 后备切换点）
- [x] 架构设计草图（已写入 `docs/architecture.md`：可落地目录结构、模块职责、Mermaid 数据流、关键设计决策）
- [x] 生成规则与阶段文档（已写入 `docs/rules.md` 与本文件 `docs/progress.md`）
- [x] 阶段五：风格提炼与 CONTEXT 合并（已生成 `docs/design-system.md` 与 `docs/CONTEXT.md`）
- [x] 阶段六（启动编码）：完成 `src/pages/index.vue`（首页极简 UI、待办渲染、编辑/完成/删除、本地 localStorage 持久化骨架）
- [x] 阶段六（继续）：新增 `src/stores/settings.ts`、`src/stores/todos.ts`、`src/stores/aiStatus.ts` 与 `src/utils/storage.ts`，并重构 `src/pages/index.vue` / `src/pages/settings.vue` 统一走 store 读写
- [x] 阶段六（继续）：实现 `src/api/deepseek.ts`（direct/proxy 切换点）+ `src/utils/prompt.ts` + `src/utils/validate.ts`，并接入首页“生成待办”（失败回退本地 Demo + 页面错误提示）；同时在 `vite.config.ts` 配置 `/api/deepseek` 开发代理以支持 proxy 模式

## 未开始
- [ ] 深度接入增强：把 `proxy` 模式落到实际同源后端路由/转发（需要你提供或让我继续补一个最小 Node 代理）

## 已知 Bug
暂无已知 Bug。

## 关键决策变更
暂无变更记录。

## 下次会话建议起点
下一步优先：实现/补齐 `proxy` 模式的同源转发后端，这样 CORS 受限时可一键切换继续使用（之后再考虑：增加模型选择、生成结果优先级/截止时间扩展）。

## 给开发智能体的注意事项
- 所有 UI 实现前必须先读取 `docs/design-system.md`，并只使用其中的颜色/字体/间距/圆角等数值。
- DeepSeek 调用必须通过 `src/api/deepseek.ts` 完成，组件只负责 UI 与触发事件。
- Key 与待办数据均仅保存在浏览器本地；错误日志不得包含完整 Key。

