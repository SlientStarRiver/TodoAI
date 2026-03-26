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

