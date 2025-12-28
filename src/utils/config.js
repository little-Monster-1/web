// 配置文件
const config = {
  // API基础地址
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5050/api',
  // WebSocket地址
  wsBaseUrl: import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:5051',
  // AI用户ID
  robotUid: 'Urobot',
  // 消息类型
  messageType: {
    INIT: 0,           // 初始化
    ADD_FRIEND: 1,    // 添加好友
    CHAT: 2,          // 聊天消息
    GROUP_CREATE: 3,  // 创建群组
    CONTACT_APPLY: 4, // 好友申请
    MEDIA_CHAT: 5,    // 媒体消息
    FILE_UPLOAD: 6,   // 文件上传
    FORCE_OFF_LINE: 7 // 强制下线
  }
};

export default config;

