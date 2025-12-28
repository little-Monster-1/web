<template>
  <div class="login-container">
    <div class="login-box">
      <h2 class="login-title">心理急救包</h2>
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label>邮箱</label>
          <input 
            v-model="email" 
            type="email" 
            placeholder="请输入邮箱"
            required
          />
        </div>
        <div class="form-group">
          <label>密码</label>
          <input 
            v-model="password" 
            type="password" 
            placeholder="请输入密码"
            required
          />
        </div>
        <button type="submit" class="login-btn" :disabled="loading">
          {{ loading ? '登录中...' : '登录' }}
        </button>
        <div v-if="error" class="error-message">{{ error }}</div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, defineEmits } from 'vue';
import api from '../utils/api.js';
import wsClient from '../utils/wsClient.js';
import { emit as emitEvent } from '../utils/eventBus.js';

const emit = defineEmits(['login-success']);

const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');

const handleLogin = async () => {
  if (!email.value || !password.value) {
    error.value = '请输入邮箱和密码';
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    const result = await api.login(email.value, password.value);
    
    // 初始化WebSocket连接
    wsClient.init(result.token);
    
    // 设置WebSocket消息回调
    wsClient.onMessage((message) => {
      emitEvent('ws-message', message);
    });
    
    // 触发登录成功事件
    emit('login-success', result);
  } catch (err) {
    error.value = err.message || '登录失败，请检查邮箱和密码';
    console.error('登录失败:', err);
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

.login-title {
  text-align: center;
  margin-bottom: 30px;
  color: #353740;
  font-size: 28px;
  font-weight: 600;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  color: #353740;
  font-weight: 500;
}

.form-group input {
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 15px;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #10a37f;
}

.login-btn {
  padding: 12px;
  background-color: #10a37f;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  margin-top: 10px;
}

.login-btn:hover:not(:disabled) {
  background-color: #0d8f6e;
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-message {
  color: #ef4444;
  font-size: 14px;
  text-align: center;
  margin-top: 10px;
}
</style>

