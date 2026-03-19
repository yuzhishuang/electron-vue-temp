import { contextBridge } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// 预加载脚本会在渲染器的网页加载之前注入。 如果你想向渲染器加入需要特殊权限的功能，你可以通过 contextBridge 接口定义 全局对象。
// 预加载脚本的作用：
// * 增强渲染器：预加载脚本运行在具有HTML DOM APIs和Node.js、Electron APIs的有限子集访问权限的环境中。
// * 在主进程和渲染进程之间通信：使用Electron的ipcMain和ipcRenderer模块进行进程间通信（IPC）
// * 安全限制：预加载脚本不能直接访问主进程的API，但可以通过contextBridge接口与主进程通信。
// * 性能优化：预加载脚本在渲染器进程加载之前执行，可以提前处理一些逻辑，提高渲染性能。

// Custom APIs for renderer
const api = {}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
