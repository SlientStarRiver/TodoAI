# CONTEXT

> 最后更新：2026-03-26
> 本文件由进度追踪器自动维护，合并了项目全部上下文，供开发智能体每次会话开始时加载。
> **开发会话开始时，发送：读取 docs/CONTEXT.md，然后告诉我你对当前项目的理解**
---

## 一、架构设计（来自 architecture.md）
# architecture.md
> 本文件由项目启动架构师生成，描述系统架构、模块职责和关键设计决策。

## 项目概述（基于需求确认）
这是一个纯 H5（纯 Web）待办生成工具：用户输入一句想法/目标，前端调用 DeepSeek 生成待办条目并渲染到页面；待办内容仅保存在浏览器本地，不需要登录账号。

## 需求确认清单
### 已确认项
1. **目标端**：H5（纯 Web），`Vue3 + Vite + TypeScript`
2. **AI 生成 todo**：用户输入想法/目标 -> 调用 DeepSeek -> 生成待办列表
3. **账号与数据**：不登录；待办仅本地存储（浏览器 `localStorage`）
4. **DeepSeek Key**：Key 由用户在页面输入，并保存到本地/会话；前端直连 DeepSeek
5. **待办条目能力**：待办列表支持查看、添加（来自 AI）、编辑、完成/撤销、删除

### [假设] 数据与交互格式
1. **待办条目结构**
   - `title`：必填，`string`
   - `detail`：可选，`string`
   - `done`：布尔值，`boolean`
   - `createdAt`：时间戳，`number`（毫秒，Unix epoch ms）
2. **AI 输出格式**
   - DeepSeek 返回一个“可解析的 JSON 数组”，数组元素为待办条目对象
   - 期望字段：`title` / `detail`（可选）/ `done`（可选）/ `createdAt`（可选）
   - 解析容错：若 `done` 缺失则默认 `false`；若 `createdAt` 缺失或非数字则由前端用 `Date.now()` 补齐

## 项目目录结构（可直接用于创建项目）
```text
src/
  api/
    deepseek.ts                 # DeepSeek 请求封装（直连 / 代理模式切换点）
  stores/
    todos.ts                    # 待办 CRUD、完成/撤销、排序与本地持久化
    settings.ts                # DeepSeek Key、模式（direct/proxy）、基础配置
    aiStatus.ts                # AI 生成的加载态/错误态/当前请求标记
  pages/
    index.vue                  # 首页：AI 输入 + 待办列表展示
    settings.vue              # 设置页/弹窗入口：输入/切换 DeepSeek Key 与模式
  components/
    AiGenerateForm.vue         # AI 输入表单（textarea + 生成按钮）
    TodoList.vue               # 待办列表渲染（checkbox + 编辑/删除入口）
    TodoEditorModal.vue       # 待办编辑弹窗
    DeepSeekKeyModal.vue      # DeepSeek Key 输入弹窗（密码输入遮罩）
  types/
    todo.ts                    # Todo 类型定义（与 [假设] 同步）
    deepseek.ts               # DeepSeek 请求/响应的类型与归一化结果类型
  utils/
    prompt.ts                  # 组装提示词（要求 JSON 输出格式）
    storage.ts                 # localStorage 读写封装（统一 key、序列化、容错）
    validate.ts                # AI 结果结构校验与归一化（不引入重依赖时可用纯 TS）
  router/
    index.ts                   # Vue Router 路由表
  App.vue
  main.ts
```

## 模块职责说明
| 模块/目录 | 职责 | 关键点 |
|-----------|------|--------|
| `src/api/deepseek.ts` | 负责所有 DeepSeek 调用 | 只暴露“生成待办”的函数；内部根据设置选择直连或代理 |
| `src/utils/prompt.ts` | 组装提示词 | 明确要求返回“JSON 数组”，并给出字段约束 |
| `src/utils/validate.ts` | 解析 + 校验 AI 返回结果 | 负责容错与字段补齐，输出与 `types/todo.ts` 一致的结构 |
| `src/stores/todos.ts` | 待办 CRUD 与持久化 | store 更新后同步写入 `localStorage` |
| `src/stores/settings.ts` | Key 与模式配置 | 持久化 Key 与模式，提供读取/更新方法 |
| `src/stores/aiStatus.ts` | 生成状态管理 | 管理 `loading`、`errorMessage`、`requestId` 防止竞态 |
| `src/components/*` | 纯 UI 与事件触发 | 不直接写 DeepSeek 调用逻辑，所有请求走 `src/api/deepseek.ts` |

## 核心数据流（Mermaid）
```mermaid
flowchart TD
  UserInput[用户输入想法/目标] --> BuildPrompt[前端组装提示词（要求 JSON 输出）]
  BuildPrompt --> CallDeepSeek[调用 DeepSeek（direct 或 proxy 模式）]
  CallDeepSeek --> ParseResult[解析/校验返回 JSON 并归一化待办结构]
  ParseResult --> StoreUpdate[Pinia 写入 todos（并更新 aiStatus）]
  StoreUpdate --> Render[页面渲染待办列表]
  Render --> EditTodo[用户编辑/完成/删除]
  EditTodo --> StoreUpdate[更新 todos 并持久化到 localStorage]
```

## 关键设计决策（最多 3 条）
1. **DeepSeek 调用集中封装在 `src/api/deepseek.ts`**
   - 原因：避免把请求/解析逻辑散落到组件中，便于统一处理错误、竞态与 CORS 兼容策略。
2. **AI 输出使用“强约束 JSON 数组”，并在前端做结构校验与补齐**
   - 原因：模型输出可能带有解释文字；前端统一归一化可以保证待办结构稳定、UI 渲染可靠。
3. **直连为默认策略，保留“可插拔代理模式”切换点**
   - 原因：同一架构下可应对部分环境的 CORS 限制；切换仅影响 `deepseek.ts` 的 baseURL/请求路径，不影响组件与 store 的职责划分。

## 外部依赖与集成点
| 服务/能力 | 用途 | 接入方式 |
|-----------|------|----------|
| DeepSeek API | 生成待办条目 | 前端 fetch 直连（可切换代理模式） |
| 浏览器 `localStorage` | 持久化待办与 Key 配置 | 统一通过 `src/utils/storage.ts` 读写 |

## 开发注意事项
1. **不把 DeepSeek Key 打进日志**：任何错误信息都要避免打印完整 Key。
2. **AI 生成竞态处理**：如果用户重复点击生成，后续请求的结果要根据 `requestId` 判定是否覆盖当前状态。
3. **本地持久化的写入时机**：建议在 `todos` store 的统一 action 中写入，保证所有变更路径都一致。

---

## 二、开发规范（来自 rules.md）
# rules.md
> 本文件由项目启动架构师生成，供开发智能体在整个开发过程中遵守。

## 项目概述
这是一个纯 H5（纯 Web）待办生成工具：用户输入一句想法/目标，前端调用 DeepSeek 生成待办条目并在页面中编辑；整个过程不需要登录，待办与 Key 配置仅保存在浏览器本地。

## 技术栈约束
不可替换的核心技术：
1. 前端框架：Vue 3（Composition API，`<script setup>`）
2. 语言：TypeScript
3. 构建与开发：Vite
4. 状态管理：Pinia
5. 路由：Vue Router
6. AI 接入：DeepSeek API（默认前端直连，提供代理模式作为 CORS 后备）
7. 数据持久化：浏览器 `localStorage`

## 代码风格
1. TypeScript 使用要求
   - 开启严格类型检查（禁止使用 `any`；必要时用更精确类型或类型守卫）
   - 对外部输入（AI 返回、localStorage 读取）必须进行结构校验与容错
2. 组件写法
   - Vue 组件全部使用 `<script setup>`，禁止 Options API
3. 逻辑分层
   - 组件只负责 UI 与事件触发
   - 所有 DeepSeek 调用必须通过 `src/api/deepseek.ts` 完成
   - 所有本地持久化读写必须通过 `src/utils/storage.ts` 完成
4. 注释要求
   - 公共函数（会被其他模块复用）必须提供简短 JSDoc，解释输入输出与关键约束

## 命名规范
1. 页面组件：`src/pages/<page>/index.vue`
   - `<page>` 建议使用英文小写与短横线风格，例如 `index.vue`、`settings.vue`
2. 通用组件：`src/components/<ComponentName>/index.vue`
   - `<ComponentName>` 使用 PascalCase，例如 `AiGenerateForm`、`TodoList`
3. API 请求：`src/api/<module>.ts`
   - 示例：`src/api/deepseek.ts`
4. Pinia Store：`src/stores/<storeName>.ts`
   - `<storeName>` 使用语义化小写命名，例如 `todos.ts`、`settings.ts`、`aiStatus.ts`
5. 类型定义：`src/types/<module>.ts`
   - 示例：`src/types/todo.ts`、`src/types/deepseek.ts`
6. 工具函数：`src/utils/<module>.ts`

## UI/UX 规范
1. 所有 UI 样式必须来自 `docs/design-system.md`
   - 开发时统一使用 CSS 变量（建议命名为 `--ds-*`）
2. 禁止在组件中硬编码未经确认的颜色、字体、间距、圆角等视觉参数
3. 适配性
   - 以移动端为主（H5），确保核心按钮与输入在小屏可用

## 安全与隐私规范（与 DeepSeek Key 相关）
1. Key 输入
   - 使用密码遮罩输入（`type="password"`）
2. 传输与日志
   - 任何错误处理/日志中禁止打印完整 Key（必要时只打印是否存在、或打印 Key 的前后截断）
3. 代理模式提醒
   - 若用户选择代理模式，需明确代理由服务端转发（Key 会经过服务端），并在 UI 中给出简短提示

## 本地存储规范
1. 序列化与容错
   - localStorage 读取必须 try/catch，解析失败则回退到默认值
2. 版本化
   - 每个存储 key 需要带版本号后缀（例如 `.v1`），便于后续结构升级

## Git 提交规范
提交信息格式：`<type>(<scope>): <subject>`
类型：
- `feat`：新功能
- `fix`：修复 bug
- `docs`：文档变更
- `style`：样式调整（不影响逻辑）
- `refactor`：重构（不改变外部行为）
- `test`：测试
- `chore`：构建/依赖/脚手架

---

## 三、技术栈（来自 tech-stack.md）
# tech-stack.md
> 本文件由项目启动架构师生成，记录项目技术选型及配置基准。

## 技术选型确认表

| 层级 | 选型 | 版本要求 | 用途 | 选用理由 |
|------|------|----------|------|----------|
| 前端框架 | Vue 3 | Vue 3.x | 页面与组件渲染 | 与纯 H5 需求匹配，生态成熟 |
| 语言 | TypeScript | 4.9+（建议） | 类型约束与安全解析 | 待办结构与 AI 输出解析需要类型保障 |
| 构建工具 | Vite | 最新稳定版（建议） | H5 构建与开发服务 | 快启动、热更新体验好，适合小型项目 |
| 状态管理 | Pinia | 2.x（建议） | todos、settings、AI 状态 | 结构清晰、上手成本低，适合本项目数据流 |
| 路由 | Vue Router | 4.x（建议） | 首页与设置页 | 入口明确，便于后续扩展（如导入导出） |
| 数据持久化 | `localStorage` | 浏览器原生 | 待办与 Key 配置 | 无登录、纯前端可实现 |
| DeepSeek 接入 | `fetch`（直连/代理模式切换） | 浏览器原生 | 调用 DeepSeek API | 直连实现简单；代理模式作为 CORS 后备 |

## DeepSeek Key 输入方案
1. 在页面提供 “DeepSeek Key” 设置入口（推荐用弹窗或设置页）
2. 输入框使用密码遮罩（`type="password"`）
3. 保存策略：默认保存到 `localStorage`（便于刷新后继续使用），同时预留 “仅本次会话” 的切换位
4. 使用原则：仅在发起请求时读取 Key；所有日志避免打印完整 Key

## CORS 后备切换点（直连失败时可用）
为了在同一架构下应对直连 CORS 限制，DeepSeek 客户端支持两种模式：
1. `direct`：请求 DeepSeek 官方地址（前端 fetch）
2. `proxy`：请求同源后端/代理路径（例如 `/api/deepseek`），由服务端转发给 DeepSeek

切换机制建议放在 `src/stores/settings.ts`：
- UI 允许手动切换（设置页中给出当前模式）
- 也可在检测到 CORS/网络错误后提示用户启用代理模式（只提示，不自动静默切换，避免用户困惑）

对应代码的“切换点”集中在 `src/api/deepseek.ts`：
- 依据当前 `settings.mode` 决定请求 baseURL 与路径

## 学习成本评估
按“你需要额外学什么”来估算：
| 模块 | 预期难度 | 估算学习/落地时间 |
|------|----------|------------------|
| Vue3 + Composition API + `<script setup>` | 低（若已有前端基础） | 0.5-1 天 |
| TypeScript 类型与基础泛型/类型守卫 | 中等 | 0.5-1 天 |
| Pinia store（state/actions/persist） | 低 | 0.5 天 |
| Vue Router 基础页面组织 | 低 | 0.25-0.5 天 |
| DeepSeek 直连 fetch + 基础错误处理 | 低 | 0.25-0.5 天 |
| AI 返回结构校验与容错归一化 | 中等 | 0.5-1 天 |
| 代理模式（同源转发） | 中等（需要最少后端/脚本知识） | 0.5-1.5 天 |

## 关键依赖与约束（不引入“本项目之外”的复杂度）
- 不依赖重型后端框架：H5 先用直连；代理模式只作为后备接入点（后续再补对应实现）
- AI 输出解析尽量用前端纯 TS 实现结构校验，避免为“解析”额外引入不必要依赖

---

## 四、当前进度（来自 progress.md）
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

