# EasyChat Web - AI对话界面

仿照ChatGPT风格的AI对话前端项目，使用Vue 3 + Vite构建。

## 功能特性

- 🎨 ChatGPT风格的现代化UI设计
- 💬 实时对话界面
- 📱 响应式布局
- ⚡ 基于Vite的快速开发体验

## 项目结构

```
easychat-web/
├── src/
│   ├── App.vue          # 主应用组件
│   ├── main.js          # 入口文件
│   └── style.css        # 全局样式
├── index.html           # HTML模板
├── vite.config.js       # Vite配置
└── package.json         # 项目配置
```

## 安装依赖

```bash
npm install
```

## 开发

启动开发服务器（默认端口3000）：

```bash
npm run dev
```

## 构建

构建生产版本：

```bash
npm run build
```

## 预览构建结果

预览生产构建：

```bash
npm run preview
```

## 配置

1. 复制环境变量配置文件：
```bash
cp .env.example .env
```

2. 编辑 `.env` 文件，配置后端API地址：
```
VITE_API_BASE_URL=http://localhost:5050/api
VITE_WS_BASE_URL=ws://localhost:5051
```

## 功能说明

- **登录功能**：使用邮箱和密码登录，登录成功后自动连接WebSocket
- **AI对话**：发送消息给AI用户（Urobot），通过WebSocket接收AI回复
- **消息类型**：支持文本消息（messageType=2）
- **WebSocket**：自动重连机制，每5秒发送心跳保持连接

## 后端API说明

项目已集成以下后端API：
- `/api/account/login` - 用户登录
- `/api/chat/sendMessage` - 发送消息
- `/api/userInfo/getUserInfo` - 获取用户信息
- WebSocket: `ws://host:port/ws?token=xxx` - WebSocket连接

## 技术栈

- Vue 3 (Composition API)
- Vite
- 原生CSS（无UI框架依赖）

