<template>
  <!-- 登录页面 -->
  <Login v-if="!isLoggedIn" @login-success="handleLoginSuccess" />
  
  <!-- 主应用 -->
  <div v-else class="app-container">
    <!-- 左侧边栏 -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
            <path d="M12 6v6l4 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
      </div>
      
      <button class="sidebar-btn new-chat" @click="newChat">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <span>新聊天</span>
      </button>
      
      <button class="sidebar-btn">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="7" cy="7" r="4" stroke="currentColor" stroke-width="2"/>
          <path d="m11 11 3 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <span>搜索聊天</span>
      </button>
      
      <button class="sidebar-btn">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M3 4h10M3 8h10M3 12h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <span>库</span>
      </button>
    </aside>

    <!-- 主内容区 -->
    <main class="main-content">
      <!-- 顶部栏 -->
      <header class="top-bar">
        <div class="top-bar-left">
          <div class="ai-selector" @click.stop="toggleAiDropdown">
            <span class="model-name">{{ currentAi ? currentAi.contactName : 'EasyChat AI' }}</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" class="dropdown-icon" :class="{ 'rotate': showAiDropdown }">
              <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <!-- AI下拉列表 -->
            <div v-if="showAiDropdown" class="ai-dropdown">
              <div 
                v-for="ai in aiList" 
                :key="ai.contactId"
                class="ai-dropdown-item"
                :class="{ 'active': currentAi && currentAi.contactId === ai.contactId }"
                @click.stop="selectAi(ai)"
              >
                {{ ai.contactName }}
              </div>
            </div>
          </div>
        </div>
        <div class="top-bar-right">
          <button class="icon-btn" @click="handleLogout">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="7" r="3" stroke="currentColor" stroke-width="2"/>
              <path d="M5 18c0-2.8 2.2-5 5-5s5 2.2 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
          <button class="icon-btn">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="4" y="4" width="12" height="12" rx="2" stroke="currentColor" stroke-width="2"/>
              <rect x="7" y="7" width="6" height="6" rx="1" stroke="currentColor" stroke-width="2"/>
            </svg>
          </button>
        </div>
      </header>

      <!-- 对话区域 -->
      <div class="chat-container">
        <div v-if="loadingHistory" class="loading-history">
          正在加载历史对话...
        </div>
        <div class="welcome-section" v-else-if="messages.length === 0">
          <h1 class="welcome-title">有什么可以帮忙的？</h1>
        </div>
        
        <div class="messages" v-else>
          <div 
            v-for="(message, index) in messages" 
            :key="message.messageId || index" 
            :class="['message', message.role, { 'streaming': message.isStreaming }]"
          >
            <div class="message-content">
              {{ message.content }}
              <span v-if="message.isStreaming" class="streaming-cursor">▊</span>
            </div>
            <div v-if="message.sendTime && !message.isStreaming" class="message-time">
              {{ formatTime(message.sendTime) }}
            </div>
          </div>
        </div>
      </div>

      <!-- 输入区域 -->
      <div class="input-container">
        <div class="input-wrapper">
          <button class="attach-btn" type="button">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
          <textarea 
            v-model="inputText"
            @keydown.enter.exact.prevent="sendMessage"
            @keydown.enter.shift.exact="inputText += '\n'"
            class="chat-input" 
            placeholder="询问任何问题"
            :disabled="sending"
            rows="1"
            ref="inputRef"
          ></textarea>
          <div class="input-actions">
            <button class="voice-btn" type="button" v-if="!inputText.trim()">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 3v6M6 7h8M6 11h8M10 15v2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>
            <button 
              v-else
              class="send-btn" 
              @click="sendMessage" 
              :disabled="!inputText.trim() || sending"
              type="button"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M13.5 2.5L7 9M13.5 2.5l-5 6.5M13.5 2.5H8l-1.5 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
        <div v-if="connectionStatus" class="connection-status" :class="connectionStatus">
          {{ connectionStatusText }}
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import Login from './components/Login.vue';
import api from './utils/api.js';
import wsClient from './utils/wsClient.js';
import config from './utils/config.js';
import { on, off, emit } from './utils/eventBus.js';

const isLoggedIn = ref(false);
const inputText = ref('');
const messages = ref([]);
const sending = ref(false);
const connectionStatus = ref('');
const connectionStatusText = ref('');
const aiList = ref([]);
const currentAi = ref(null);
const showAiDropdown = ref(false);
const currentUserId = ref(null);
const loadingHistory = ref(false);
const inputRef = ref(null);

// 检查是否已登录
const checkLogin = async () => {
  const token = api.getToken();
  if (token) {
    isLoggedIn.value = true;
    // 初始化WebSocket连接
    wsClient.init(token);
    setupWebSocketHandlers();
    // 获取用户信息
    try {
      const userInfo = await api.getUserInfo();
      currentUserId.value = userInfo.userId;
    } catch (error) {
      console.error('获取用户信息失败:', error);
    }
    // 加载AI列表
    await loadAiList();
  }
};

// 设置WebSocket处理器
const setupWebSocketHandlers = () => {
  // 监听WebSocket消息
  wsClient.onMessage((message) => {
    handleWebSocketMessage(message);
  });

  // 监听连接状态
  wsClient.onOpen(() => {
    connectionStatus.value = 'connected';
    connectionStatusText.value = '已连接';
  });

  wsClient.onClose(() => {
    connectionStatus.value = 'disconnected';
    connectionStatusText.value = '连接断开';
  });

  wsClient.onError(() => {
    connectionStatus.value = 'error';
    connectionStatusText.value = '连接错误';
  });

  // 监听事件总线的消息
  on('ws-message', handleWebSocketMessage);
};

// 处理WebSocket消息
const handleWebSocketMessage = (message) => {
  console.log('收到WebSocket消息:', message);
  
  const messageType = message.messageType;
  
  // 处理不同类型的消息
  switch (messageType) {
    case 0: // 初始化消息
      console.log('WebSocket初始化成功');
      break;
    case 2: // 聊天消息
    case 5: // 媒体消息
      // 只处理来自当前选中AI的消息
      const currentContactId = currentAi.value ? currentAi.value.contactId : 'U71031632292';
      if (message.sendUserId === currentContactId || message.contactId === currentContactId) {
        // 检查是否是流式消息（明确判断，确保不影响现有功能）
        if (message.isStream === true) {
          handleStreamMessage(message);
        } else {
          // 普通消息（默认处理方式，兼容现有后端）
          messages.value.push({
            role: 'assistant',
            content: message.messageContent,
            messageId: message.messageId,
            sendTime: message.sendTime
          });
        }
      }
      break;
    case 7: // 强制下线
      handleLogout();
      break;
    default:
      console.log('未处理的消息类型:', messageType);
  }
};

// 处理流式消息
const handleStreamMessage = (message) => {
  const currentContactId = currentAi.value ? currentAi.value.contactId : 'U71031632292';
  const streamMessageId = message.messageId || `stream_${Date.now()}`;
  
  // 查找是否已存在流式消息
  let streamMessage = messages.value.find(msg => msg.messageId === streamMessageId && msg.role === 'assistant');
  
  if (!streamMessage) {
    // 创建新的流式消息
    streamMessage = {
      role: 'assistant',
      content: '',
      messageId: streamMessageId,
      sendTime: message.sendTime || Date.now(),
      isStreaming: true
    };
    messages.value.push(streamMessage);
  }
  
  // 更新消息内容
  if (message.messageContent) {
    streamMessage.content += message.messageContent;
  }
  
  // 如果是流式结束
  if (message.streamDone) {
    streamMessage.isStreaming = false;
    streamMessage.sendTime = message.sendTime || Date.now();
  }
  
  // 自动滚动到底部
  nextTick(() => {
    const chatContainer = document.querySelector('.chat-container');
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  });
};

// 登录成功处理
const handleLoginSuccess = async (userInfo) => {
  console.log('登录成功:', userInfo);
  isLoggedIn.value = true;
  // 保存用户ID
  currentUserId.value = userInfo.userId;
  setupWebSocketHandlers();
  // 加载AI列表
  await loadAiList();
};

// 加载AI列表
const loadAiList = async () => {
  try {
    const list = await api.getAiInfo();
    aiList.value = list || [];
    // 如果列表不为空且没有选中AI，默认选择第一个并加载历史消息
    if (aiList.value.length > 0 && !currentAi.value) {
      currentAi.value = aiList.value[0];
      await loadChatHistory(currentAi.value.contactId);
    }
  } catch (error) {
    console.error('加载AI列表失败:', error);
  }
};

// 切换下拉框显示
const toggleAiDropdown = () => {
  showAiDropdown.value = !showAiDropdown.value;
};

// 选择AI
const selectAi = async (ai) => {
  currentAi.value = ai;
  showAiDropdown.value = false;
  // 切换AI时加载历史对话
  await loadChatHistory(ai.contactId);
};

// 加载聊天历史
const loadChatHistory = async (contactId) => {
  if (!currentUserId.value || !contactId) {
    return;
  }

  loadingHistory.value = true;
  try {
    const historyMessages = await api.getChatMessage(currentUserId.value, contactId);
    
    // 将历史消息转换为前端显示格式
    messages.value = (historyMessages || []).map(msg => {
      // 判断是用户消息还是AI消息
      const isUserMessage = msg.sendUserId === currentUserId.value;
      return {
        role: isUserMessage ? 'user' : 'assistant',
        content: msg.messageContent,
        messageId: msg.messageId,
        sendTime: msg.sendTime,
        sendUserId: msg.sendUserId
      };
    });

    // 滚动到底部
    setTimeout(() => {
      const chatContainer = document.querySelector('.chat-container');
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }, 100);
  } catch (error) {
    console.error('加载历史消息失败:', error);
    messages.value = [];
  } finally {
    loadingHistory.value = false;
  }
};

// 发送消息
const sendMessage = async () => {
  if (!inputText.value.trim() || sending.value) return;
  
  const messageContent = inputText.value.trim();
  inputText.value = '';
  sending.value = true;
  
  try {
    // 添加用户消息到界面
    const userMessage = {
      role: 'user',
      content: messageContent,
      messageId: Date.now(),
      sendTime: Date.now()
    };
    messages.value.push(userMessage);
    
    // 发送消息到后端
    const contactId = currentAi.value ? currentAi.value.contactId : 'U71031632292';
    await api.sendMessage(contactId, messageContent, config.messageType.CHAT);
    
    // 消息发送成功，等待AI回复（通过WebSocket接收）
  } catch (error) {
    console.error('发送消息失败:', error);
    // 移除用户消息
    messages.value.pop();
    alert('发送消息失败: ' + error.message);
  } finally {
    sending.value = false;
  }
};

// 新聊天
const newChat = () => {
  messages.value = [];
  inputText.value = '';
};

// 登出
const handleLogout = () => {
  wsClient.close();
  api.setToken(null);
  isLoggedIn.value = false;
  messages.value = [];
  inputText.value = '';
};

// 格式化时间
const formatTime = (timestamp) => {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
};

// 点击外部关闭下拉框
const handleClickOutside = (event) => {
  if (!event.target.closest('.ai-selector')) {
    showAiDropdown.value = false;
  }
};

onMounted(() => {
  checkLogin();
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  off('ws-message', handleWebSocketMessage);
  wsClient.close();
  document.removeEventListener('click', handleClickOutside);
});
</script>

