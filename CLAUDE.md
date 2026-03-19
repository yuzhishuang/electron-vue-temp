# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

这是一个纯净的 Electron + Vue 3 + TypeScript 桌面应用模板，基于 electron-vite 构建，提供 Pinia 状态管理、IPC 通信、自动更新和多平台打包支持。

## Key Commands

### Development
```bash
npm run dev              # 启动开发环境（electron-vite dev）
npm run start            # 预览 Electron 应用
```

### Building
```bash
npm run build            # 构建（含类型检查 + electron-vite build）
npm run build:unpack     # 构建无打包版本
npm run build:win        # Windows 打包
npm run build:mac        # macOS 打包
npm run build:linux      # Linux 打包
```

### Code Quality
```bash
npm run lint             # ESLint 检查
npm run typecheck        # TypeScript 类型检查（主进程 + 渲染进程）
npm run typecheck:node   # 主进程类型检查
npm run typecheck:web    # 渲染进程类型检查
npm run format           # Prettier 格式化
```

## Architecture

### Multi-Process Electron Architecture
```
Main Process (src/main/)
├── 窗口管理（BrowserWindow）
├── 原生系统集成
└── IPC 主进程监听

↓ IPC

Preload Scripts (src/preload/)
├── 安全 IPC 桥接
├── contextBridge API 暴露
└── 进程隔离保障

↓ IPC

Renderer Process (src/renderer/)
├── Vue 3 + TypeScript
├── Composition API（<script setup>）
└── Pinia 状态管理
```

### Critical Patterns

1. **同构代码（Isomorphic Code）**: `src/common/` 中的代码可在主进程和渲染进程中共享运行
2. **状态分层**: Pinia stores 分为 common（共享）、main（主进程专用）、renderer（渲染进程专用）三层
3. **IPC 通信**: 通过 `@electron-toolkit/preload` 暴露 `window.electron` API
4. **UI 弹窗队列**: `src/common/pinia/module/ui.ts` 提供基于 UUID + Promise 的弹窗管理系统

## Technology Stack

- **Vue 3.5** - Composition API + `<script setup>` 语法
- **TypeScript 5.8** - 严格类型检查
- **Electron 35** - 多进程架构
- **Vue Router 4** - 路由管理（hash 模式）
- **Pinia 3** - 状态管理（三层架构）
- **electron-vite 3** - 构建工具
- **electron-updater** - 自动更新
- **electron-builder** - 多平台打包

## Project Structure

```
src/
├── common/                    # 主进程和渲染进程共享的同构代码
│   ├── pinia/                 # 通用 Pinia stores
│   │   ├── pinia.ts           # Pinia 实例
│   │   ├── index.ts           # Store 导出
│   │   └── module/
│   │       ├── data.ts        # 通用数据 store
│   │       └── ui.ts          # UI 弹窗队列 store
│   ├── util/
│   │   └── types.ts           # 共享类型定义
│   └── config/                # 共享配置
├── main/                      # Electron 主进程
│   ├── index.ts               # 主进程入口
│   └── pinia/                 # 主进程专用 stores
│       ├── index.ts
│       └── module/
│           └── data.ts
├── preload/                   # Preload 脚本
│   ├── index.ts               # contextBridge 暴露 API
│   └── index.d.ts             # 全局类型声明
└── renderer/                  # Vue 渲染进程（多页应用架构）
    ├── index.html             # 主应用入口 → /sub/index/main.ts
    ├── index.setting.html     # 设置页入口 → /sub/setting/main.ts
    ├── index.ui.html          # 弹窗容器入口 → /sub/ui/main.ts
    ├── env.d.ts               # TypeScript 类型定义
    ├── router.ts              # Vue Router（仅主应用使用）
    ├── sub/                   # 子应用目录
    │   ├── index/             # 主应用
    │   │   ├── main.ts
    │   │   └── App.vue
    │   ├── setting/           # 设置窗口
    │   │   ├── main.ts
    │   │   └── App.vue
    │   └── ui/                # 弹窗容器窗口
    │       ├── main.ts
    │       └── App.vue
    ├── pages/                 # 路由页面
    │   └── home/
    │       └── index.vue
    ├── components/            # 共享组件
    │   ├── Versions.vue       # 版本信息
    │   ├── ui/                # UI 弹窗容器
    │   │   ├── Ui.vue
    │   │   └── Item.vue
    │   └── popup/             # 弹窗具体实现
    │       └── PopupConfirm.vue
    ├── hook/                  # 自定义 Hooks
    ├── pinia/                 # 渲染进程专用 stores
    │   ├── index.ts
    │   └── module/
    │       └── layout.ts
    └── assets/                # 静态资源
        ├── css/
        │   ├── base.css
        │   └── main.css
        └── image/
            ├── electron.svg
            └── wavy-lines.svg
```

## Coding Patterns

### Pinia Store 分层

项目采用三层 Pinia 架构，新增 store 时需放置在对应层级：

```typescript
// 1. 通用层（src/common/pinia/module/）- 主进程和渲染进程共享
export const useDataCommonStore = defineStore('common.data', () => {
  const baseInfo = ref({ user: 'yzs' })
  function updateBaseInfo(val: Record<string, unknown>): void {
    baseInfo.value = { ...baseInfo.value, ...val }
  }
  return { baseInfo, updateBaseInfo }
})

// 2. 主进程层（src/main/pinia/module/）- 仅主进程使用
export const useDataStore = defineStore('main.data', () => { /* ... */ })

// 3. 渲染进程层（src/renderer/pinia/module/）- 仅渲染进程使用
export const useLayoutStore = defineStore('renderer.layout', () => { /* ... */ })
```

### UI 弹窗系统

通过 `uiCommonStore.confirm()` 调用弹窗，返回 Promise：

```typescript
import { uiCommonStore } from '@/common/pinia/index'

const result = await uiCommonStore.confirm({
  title: '确认操作',
  content: '是否确认？'
})
// result: { ok: boolean, value?: any }
```

新增弹窗类型时：
1. 在 `src/common/util/types.ts` 中扩展 `IUiParamType`
2. 在 `src/renderer/components/popup/` 下新增弹窗组件
3. 在 `src/renderer/components/ui/Item.vue` 的 `componentMap` 中注册
4. 在 `uiCommonStore` 中添加对应的快捷方法

### IPC 通信

```typescript
// 渲染进程发送
window.electron.ipcRenderer.send('ping')

// 主进程监听
ipcMain.on('ping', () => {
  console.log('pong')
})
```

### Vue 组件规范

使用 `<script setup lang="ts">` 语法：

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  title?: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  click: []
  update: [value: string]
}>()
</script>
```

## Code Style

### Formatting（Prettier）
- 单引号，无分号
- 打印宽度 100 字符
- 无尾随逗号

### ESLint Rules
- `vue/block-lang`: 强制 `<script>` 使用 TypeScript
- `vue/require-default-prop`: off
- `vue/multi-word-component-names`: off

### Path Aliases
- `@/*` → `src/*`（渲染进程 + common 中可用）

## File Modifications

修改文件时：

1. 遵循相邻文件的既有模式和风格
2. 确保通过 TypeScript 严格模式检查
3. 遵守多进程架构 — 不要绕过 IPC 直接跨进程调用
4. 同构代码放在 `src/common/`，进程专用代码放在对应目录
5. 新增 Pinia store 时遵循三层分层规则

## Key File Reference

| 需求 | 文件/目录 |
|------|---------|
| 添加通用 Pinia store | `src/common/pinia/module/` |
| 添加主进程 store | `src/main/pinia/module/` |
| 添加渲染进程 store | `src/renderer/pinia/module/` |
| 添加 Vue 组件 | `src/renderer/components/` |
| 添加弹窗组件 | `src/renderer/components/popup/` |
| 添加路由页面 | `src/renderer/pages/` |
| 添加子应用 | `src/renderer/sub/` |
| 共享类型定义 | `src/common/util/types.ts` |
| 共享配置 | `src/common/config/` |
| 主进程入口 | `src/main/index.ts` |
| Preload 脚本 | `src/preload/index.ts` |
| 主应用入口 | `src/renderer/sub/index/main.ts` |
| 路由配置 | `src/renderer/router.ts` |

## Language

以下几种情况下，需要使用中文：

- 任务执行结果、报错信息等
- 当有需要我确认的信息时，用中文提示、询问
- 提供方案时，方案信息使用中文
- 创建 to-do 时，to-do 信息使用中文
