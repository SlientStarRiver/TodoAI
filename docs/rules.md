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

