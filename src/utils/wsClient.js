import config from './config.js';

/**
 * WebSocket客户端
 */
class WebSocketClient {
  constructor() {
    this.ws = null;
    this.token = null;
    this.url = null;
    this.reconnectTimer = null;
    this.heartbeatTimer = null;
    this.maxReconnectTimes = 5;
    this.reconnectCount = 0;
    this.lockReconnect = false;
    this.needReconnect = true;
    this.onMessageCallback = null;
    this.onOpenCallback = null;
    this.onCloseCallback = null;
    this.onErrorCallback = null;
  }

  // 初始化WebSocket
  init(token) {
    this.token = token;
    // 如果配置的URL已经包含协议，直接使用；否则根据当前页面协议自动判断
    if (config.wsBaseUrl.startsWith('ws://') || config.wsBaseUrl.startsWith('wss://')) {
      this.url = `${config.wsBaseUrl}/ws?token=${token}`;
    } else {
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsHost = config.wsBaseUrl.replace(/^https?:/, '').replace(/^wss?:/, '');
      this.url = `${wsProtocol}${wsHost}/ws?token=${token}`;
    }
    this.connect();
  }

  // 连接WebSocket
  connect() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return;
    }

    try {
      this.ws = new WebSocket(this.url);
      this.ws.onopen = this.handleOpen.bind(this);
      this.ws.onmessage = this.handleMessage.bind(this);
      this.ws.onclose = this.handleClose.bind(this);
      this.ws.onerror = this.handleError.bind(this);
    } catch (error) {
      console.error('WebSocket连接失败:', error);
      this.reconnect();
    }
  }

  // 连接打开
  handleOpen() {
    console.log('WebSocket连接成功');
    this.reconnectCount = 0;
    this.lockReconnect = false;
    
    // 发送心跳
    this.send('heart beat');
    
    // 启动心跳定时器（每5秒发送一次）
    this.startHeartbeat();
    
    if (this.onOpenCallback) {
      this.onOpenCallback();
    }
  }

  // 接收消息
  handleMessage(event) {
    try {
      const message = JSON.parse(event.data);
      console.log('收到服务器消息:', message);
      
      if (this.onMessageCallback) {
        this.onMessageCallback(message);
      }
    } catch (error) {
      console.error('解析消息失败:', error);
    }
  }

  // 连接关闭
  handleClose(event) {
    console.log('WebSocket连接关闭', event);
    this.stopHeartbeat();
    
    if (this.onCloseCallback) {
      this.onCloseCallback(event);
    }
    
    if (this.needReconnect) {
      this.reconnect();
    }
  }

  // 连接错误
  handleError(error) {
    console.error('WebSocket连接错误:', error);
    this.stopHeartbeat();
    
    if (this.onErrorCallback) {
      this.onErrorCallback(error);
    }
    
    if (this.needReconnect) {
      this.reconnect();
    }
  }

  // 重连
  reconnect() {
    if (this.lockReconnect || !this.needReconnect) {
      return;
    }

    if (this.reconnectCount >= this.maxReconnectTimes) {
      console.log('重连次数已达上限');
      return;
    }

    this.lockReconnect = true;
    this.reconnectCount++;
    
    console.log(`准备重连，剩余重连次数: ${this.maxReconnectTimes - this.reconnectCount}`);
    
    this.reconnectTimer = setTimeout(() => {
      this.connect();
      this.lockReconnect = false;
    }, 5000);
  }

  // 启动心跳
  startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send('heart beat');
      }
    }, 5000);
  }

  // 停止心跳
  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  // 发送消息
  send(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(data);
    } else {
      console.warn('WebSocket未连接，无法发送消息');
    }
  }

  // 关闭连接
  close() {
    this.needReconnect = false;
    this.stopHeartbeat();
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  // 设置消息回调
  onMessage(callback) {
    this.onMessageCallback = callback;
  }

  // 设置连接打开回调
  onOpen(callback) {
    this.onOpenCallback = callback;
  }

  // 设置连接关闭回调
  onClose(callback) {
    this.onCloseCallback = callback;
  }

  // 设置错误回调
  onError(callback) {
    this.onErrorCallback = callback;
  }

  // 获取连接状态
  getReadyState() {
    if (!this.ws) return WebSocket.CLOSED;
    return this.ws.readyState;
  }

  // 是否已连接
  isConnected() {
    return this.ws && this.ws.readyState === WebSocket.OPEN;
  }
}

export default new WebSocketClient();

