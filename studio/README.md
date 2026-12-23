# PM3 Studio 2.0 Alpha

这个目录是 v2 分支的 Tauri 2、Vue 3 和 TypeScript 工作区。仓库根目录仍是旧版 Flutter 工程。新版的前端和桌面端共享同一套内存模拟数据，暂不使用真实串口、外部客户端或固件。

## 浏览器开发

从仓库根目录进入 studio。建议使用 Node.js 22.12+ 或 24 和 npm。

```sh
cd studio
npm ci
npm run dev
```

浏览器打开 [本地开发地址](http://localhost:1420)。端口固定为 1420，避免桌面窗口连接到其他服务。若已启动此服务，请先停止它再运行桌面开发命令。

## 在本机运行桌面版

按 [Tauri 2 环境准备](https://v2.tauri.app/start/prerequisites/) 安装 Rust stable 与平台依赖。Windows 使用 MSVC 工具链及 WebView2。Linux 需要 GTK 3 和 WebKitGTK 4.1 开发库。

在已执行过 npm ci 的 studio 目录里，运行以下命令启动桌面开发窗口。Tauri 会自动启动前端。

```sh
npm run tauri -- dev
```

## 验证

```sh
npm test
npm run build
npm run tauri -- build --debug --no-bundle
```

前两条分别执行模拟会话测试和前端类型检查与构建。最后一条生成本机调试程序，输出目录为 src-tauri/target/debug。当前阶段不制作安装包。

| 检查 | 操作 | 应看到的结果 |
| --- | --- | --- |
| 正常诊断 | 连接设备，在终端执行预填的 hw version，立即切到任务中心 | 同一编号从执行中变为成功，兼容性仍显示未验证 |
| 中断 | 再次诊断，点击中断并确认 | 会话关闭，未完成的诊断标为未知 |
| 固件不匹配 | 断开后选择该场景并连接 | 版本读取成功，兼容性显示不兼容 |
| 版本字段缺失 | 选择该场景并连接 | 设备在线，OS 未获取，任务结果未知 |
| 诊断时掉线 | 选择该场景，连接后再次诊断 | 断开后保留该次记录，不自动重发 |

模拟任务和偏好仅保留到当前窗口刷新或退出。终端只识别单条 hw version，没有系统命令执行能力。

## 下一步验证范围

接入真实设备前，先为 Rust 客户端会话补充录制输出回放测试。之后分别验证 Windows 发行包启动脚本和 Linux 原生客户端的只读连接、版本识别、断开及进程退出。模拟场景不能作为硬件兼容性依据。
