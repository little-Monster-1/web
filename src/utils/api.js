import config from './config.js';

/**
 * API请求工具类
 */
class ApiClient {
  constructor() {
    this.baseUrl = config.apiBaseUrl;
    this.token = localStorage.getItem('token') || null;
  }

  // 设置token
  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  // 获取token
  getToken() {
    return this.token || localStorage.getItem('token');
  }

  // 通用请求方法
  async request(url, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (this.token) {
      headers['token'] = this.token;
    }

    const response = await fetch(`${this.baseUrl}${url}`, {
      ...options,
      headers
    });

    const data = await response.json();
    
    if (data.status === 'success') {
      return data.data;
    } else {
      throw new Error(data.info || '请求失败');
    }
  }

  // GET请求
  async get(url, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const fullUrl = queryString ? `${url}?${queryString}` : url;
    return this.request(fullUrl, { method: 'GET' });
  }

  // POST请求
  async post(url, data = {}) {
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // 登录
  async login(email, password, checkCodeKey = '', checkCode = '') {
    const result = await this.post('/account/login', {
      email,
      password,
      checkCodeKey,
      checkCode
    });
    if (result.token) {
      this.setToken(result.token);
    }
    return result;
  }

  // 发送消息
  async sendMessage(contactId, messageContent, messageType = 2) {
    return this.post('/chat/sendMessage', {
      contactId,
      messageContent,
      messageType
    });
  }

  // 获取用户信息
  async getUserInfo() {
    return this.get('/userInfo/getUserInfo');
  }

  // 获取系统设置
  async getSysSetting() {
    return this.get('/account/getSysSetting');
  }

  // 获取AI信息列表
  async getAiInfo() {
    return this.get('/userInfo/getAiInfo');
  }

  // 获取聊天历史消息
  async getChatMessage(userId, contactId) {
    return this.post('/chat/getChatMessage', {
      userId,
      contactId
    });
  }
}

export default new ApiClient();

