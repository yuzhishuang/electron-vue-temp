# Repository Guidelines

This document distills the must-know practices for contributing to the electron-vue-temp project so newcomers can move quickly without breaking the build.

## Language

以下几种情况下，需要使用中文：

- 任务执行结果、报错信息等
- 当有需要我确认的信息时，用中文提示、询问
- 提供方案时，方案信息使用中文
- 创建 to-do 时，to-do 信息使用中文
- code review 结果使用中文显示

## Project Structure & Module Organization

- `src/common` 存放主进程和渲染进程共享的同构代码（pinia、util、config），必须保持环境无关性，不能依赖浏览器或 Node 专有 API。
- `src/main` 存放 Electron 主进程代码，包含窗口管理、系统集成、IPC 监听等。
- `src/preload` 存放预加载脚本，通过 `contextBridge` 安全地向渲染进程暴露 API。
- `src/renderer` 存放 Vue 3 渲染进程代码，采用多页应用架构（sub/index、sub/setting、sub/ui），包含共享组件、路由页面和渲染进程专用 stores。
- 构建产物在 `out/`（Electron）和 `dist/`（web），不要提交自动生成的文件。

### Pinia 三层分层

| 层级 | 目录 | 命名前缀 | 适用范围 |
|------|------|---------|---------|
| 通用层 | `src/common/pinia/module/` | `common.*` | 主进程和渲染进程共享 |
| 主进程层 | `src/main/pinia/module/` | `main.*` | 仅主进程使用 |
| 渲染进程层 | `src/renderer/pinia/module/` | `renderer.*` | 仅渲染进程使用 |

新增 store 必须放在对应层级目录，并在同级 `index.ts` 中导出。

## Build, Test, and Development Commands

- `npm run dev`：启动 electron-vite 开发环境，支持热更新。
- `npm run build`：先执行类型检查（`typecheck`），再执行 `electron-vite build`。
- `npm run build:win`、`npm run build:mac`、`npm run build:linux`：平台特定打包。
- `npm run typecheck`：执行完整类型检查（`typecheck:node` + `typecheck:web`）。
- `npm run lint`：ESLint 检查（带缓存）。
- `npm run format`：Prettier 格式化全部文件。

## TypeScript Configuration

项目使用 Project References 模式，根 `tsconfig.json` 引用两个子配置：

- **tsconfig.node.json**：编译主进程（`src/main/`）和预加载脚本（`src/preload/`），继承 `@electron-toolkit/tsconfig/tsconfig.node.json`。
- **tsconfig.web.json**：编译渲染进程（`src/renderer/`）和通用代码（`src/common/`），继承 `@electron-toolkit/tsconfig/tsconfig.web.json`。

两者都配置了路径别名 `@/*` → `src/*`。

## Coding Style & Naming Conventions

- 使用 TypeScript 严格模式，优先使用命名导出。
- Vue 单文件组件使用 `<script setup lang="ts">` 语法（ESLint 强制）。
- Prettier 配置：单引号、无分号、打印宽度 100、无尾随逗号。
- 共享逻辑放在 `src/common`，确保在浏览器和 Node 环境都能运行；主进程专用模块放在 `src/main`。
- 编辑代码后运行 `npm run lint` / `npm run format`；不要手动编辑 `out/` 或 `dist/` 中的生成文件。

### Vue 组件规范

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'

// Props 使用泛型类型定义
const props = defineProps<{
  title?: string
  disabled?: boolean
}>()

// Emits 使用泛型类型定义
const emit = defineEmits<{
  click: []
  update: [value: string]
}>()
</script>
```

### Pinia Store 规范

```typescript
// 使用 Composition API 风格定义 store
export const useExampleStore = defineStore('common.example', () => {
  const data = ref('')

  function updateData(val: string): void {
    data.value = val
  }

  return { data, updateData }
})
```

## Testing Guidelines

- 项目暂无单元测试框架，通过 `npm run typecheck:node`、`npm run typecheck:web` 和 ESLint 保障代码质量。
- 通过 `npm run dev` 启动开发环境进行手动验证。
- 提交代码前务必确保 `npm run typecheck` 和 `npm run lint` 通过。

## Commit & Pull Request Guidelines

- 使用 Conventional Commits 格式：`<type>(<scope>): <subject>`
- Type 类型：
  - `feat`: 新功能
  - `fix`: 修复 bug
  - `docs`: 文档更新
  - `style`: 代码格式调整（不影响逻辑）
  - `refactor`: 重构
  - `perf`: 性能优化
  - `test`: 增加测试
  - `chore`: 构建或辅助工具变动
- 每个 commit 聚焦单一关注点，PR 描述中包含相关构建/测试命令的输出。
- PR 需描述变更的影响范围，UI 变更附带截图。

## Architecture Decisions

### 多进程通信

渲染进程通过 `window.electron.ipcRenderer` 与主进程通信，API 由 preload 脚本通过 `contextBridge` 安全暴露。不要绕过 preload 直接在渲染进程中使用 Node API。

### UI 弹窗队列系统

弹窗通过 `uiCommonStore` 管理，基于 UUID + Promise 模式：
1. 调用 `uiCommonStore.confirm()` 创建弹窗参数，返回 Promise
2. `Ui.vue` 容器组件监听 `paramList` 渲染弹窗
3. 用户交互触发 `updateResult()`，Promise resolve
4. 弹窗在 250ms 延迟后自动销毁

扩展新弹窗类型时需同步修改：`types.ts` → 弹窗组件 → `Item.vue` 注册 → `uiCommonStore` 快捷方法。

### 构建与打包

- 使用 `electron-vite` 统一管理 main/preload/renderer 三端构建。
- 使用 `electron-builder` 进行多平台打包（NSIS/DMG/AppImage）。
- 自动更新通过 `electron-updater` 实现，发布配置在 `electron-builder.yml` 中。
- Electron 二进制下载使用 npmmirror 镜像加速。

## Security & Configuration Tips

- Preload 脚本启用 Context Isolation，通过 `contextBridge` 暴露最小化 API。
- 主窗口禁用 `sandbox: false`（当前配置），生产环境建议评估启用沙箱。
- 外部链接通过 `shell.openExternal` 打开，窗口 `setWindowOpenHandler` 拦截新窗口创建。
- 不要在渲染进程中直接使用 `require` 或 `process` 等 Node API。
