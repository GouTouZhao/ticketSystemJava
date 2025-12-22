<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="app-container">
    <div class="login-card">
      <div class="card-header">
        <h2>{{ isSignIn ? '登录' : isSignUp ? '注册' : '修改密码' }}</h2>
      </div>
      
      <form @submit.prevent="handleSubmit" class="login-form">
        <div class="form-group">
          <input
            v-model="email"
            type="email"
            placeholder="邮箱"
            class="form-input"
            required
          />
        </div>
        
        <div v-if="isSignIn || isSignUp" class="form-group">
          <input
            v-model="password"
            type="password"
            placeholder="密码"
            class="form-input"
            required
          />
        </div>
        
        <div v-if="isSignUp" class="form-group">
          <input
            v-model="confirmPassword"
            type="password"
            placeholder="确认密码"
            class="form-input"
            required
          />
        </div>
        
        <div v-if="!isSignIn && !isSignUp" class="form-group">
          <input
            v-model="newPassword"
            type="password"
            placeholder="新密码"
            class="form-input"
            required
          />
        </div>
        
        <div v-if="!isSignIn && !isSignUp" class="form-group">
          <input
            v-model="confirmNewPassword"
            type="password"
            placeholder="确认新密码"
            class="form-input"
            required
          />
        </div>
        
        <button type="submit" class="submit-btn">
          {{ isSignIn ? '登录' : isSignUp ? '注册' : '修改密码' }}
        </button>
      </form>
      
      <div class="switch-mode">
        <span v-if="isSignIn">还没有账号？ <button @click="setSignUpMode" class="switch-btn">注册</button> 或 <button @click="setChangePasswordMode" class="switch-btn">修改密码</button></span>
        <span v-else-if="isSignUp">已有账号？ <button @click="setSignInMode" class="switch-btn">登录</button> 或 <button @click="setChangePasswordMode" class="switch-btn">修改密码</button></span>
        <span v-else>记住密码了？ <button @click="setSignInMode" class="switch-btn">登录</button> 或 <button @click="setSignUpMode" class="switch-btn">注册</button></span>
      </div>
    </div>
    
    <div v-if="toast.show" :class="['toast', toast.type]">
      <div class="toast-content">
        <span class="toast-message">{{ toast.message }}</span>
        <button @click="hideToast" class="toast-close">×</button>
      </div>
    </div>
  </div>
</template>

<script setup name="LoginView">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const newPassword = ref('')
const confirmNewPassword = ref('')
const isSignIn = ref(true)
const isSignUp = ref(false)
const toast = ref({
  show: false,
  message: '',
  type: 'success'
})
let toastTimer = null

const API_BASE_URL = 'http://localhost:8888'

const handleSubmit = async () => {
  if (isSignUp.value && password.value !== confirmPassword.value) {
    showToast('Passwords do not match!', 'error')
    return
  }
  
  if (!isSignIn.value && !isSignUp.value) {
    if (newPassword.value !== confirmNewPassword.value) {
      showToast('New passwords do not match!', 'error')
      return
    }
  }
  
  try {
    if (isSignIn.value) {
      // Login logic - using POST /user/login
      const response = await axios.post(`${API_BASE_URL}/user/login`, {
        id: email.value,
        password: password.value
      })
      
      if (response.data.code === '200') {
        localStorage.setItem('isAuthenticated', 'true')
        localStorage.setItem('userEmail', email.value)
        showToast('登录成功！', 'success')
        router.push('/dashboard')
      } else {
        showToast('登录失败：' + response.data.msg, 'error')
      }
    } else if (isSignUp.value) {
      const response = await axios.post(`${API_BASE_URL}/user/addUser`, {
        id: email.value,
        password: password.value
      })
      
      if (response.data.code === '200') {
        showToast('注册成功！', 'success')
        localStorage.setItem('isAuthenticated', 'true')
        localStorage.setItem('userEmail', email.value)
        router.push('/dashboard')
      } else {
        showToast('注册失败：' + response.data.msg, 'error')
      }
    } else {
      const response = await axios.put(`${API_BASE_URL}/user/updateById`, {
        id: email.value,
        password: newPassword.value
      })
      
      if (response.data.code === '200') {
        showToast('密码修改成功！', 'success')
        setSignInMode()
      } else {
        showToast('密码修改失败：' + response.data.msg, 'error')
      }
    }
  } catch (error) {
    console.error('Error:', error)
    const action = isSignIn.value ? '登录' : isSignUp.value ? '注册' : '修改密码'
    showToast(`${action}失败：${error.response?.data?.msg || error.message}`, 'error')
  }
}

const setSignInMode = () => {
  isSignIn.value = true
  isSignUp.value = false
  clearForm()
}

const setSignUpMode = () => {
  isSignIn.value = false
  isSignUp.value = true
  clearForm()
}

const setChangePasswordMode = () => {
  isSignIn.value = false
  isSignUp.value = false
  clearForm()
}

const clearForm = () => {
  email.value = ''
  password.value = ''
  confirmPassword.value = ''
  newPassword.value = ''
  confirmNewPassword.value = ''
}

const showToast = (message, type = 'success') => {
  // Clear any existing timer
  if (toastTimer) {
    clearTimeout(toastTimer)
  }
  
  toast.value = {
    show: true,
    message,
    type
  }
  
  // Auto-hide after 4 seconds
  toastTimer = setTimeout(() => {
    hideToast()
  }, 4000)
}

const hideToast = () => {
  toast.value.show = false
  if (toastTimer) {
    clearTimeout(toastTimer)
    toastTimer = null
  }
}
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.app-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a1a 0%, #4a4a4a 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  position: relative;
  overflow: hidden;
}

.app-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.05) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.05) 0%, transparent 50%),
    radial-gradient(circle at 40% 40%, rgba(255, 255, 255, 0.02) 0%, transparent 50%);
  pointer-events: none;
}

.login-card {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  padding: 40px;
  width: 400px;
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.15);
  position: relative;
  z-index: 1;
}

.card-header h2 {
  color: white;
  text-align: center;
  margin-bottom: 30px;
  font-size: 28px;
  font-weight: 600;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  position: relative;
}

.form-input {
  width: 100%;
  padding: 15px 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  color: white;
  font-size: 16px;
  outline: none;
  transition: all 0.3s ease;
}

.form-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.form-input:focus {
  border-color: rgba(255, 255, 255, 0.4);
  background: rgba(255, 255, 255, 0.12);
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.08);
}

.submit-btn {
  width: 100%;
  padding: 15px;
  border: none;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.85);
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.submit-btn:hover {
  background: rgba(0, 0, 0, 0.95);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.5);
}

.submit-btn:active {
  transform: translateY(0);
}

.switch-mode {
  text-align: center;
  margin-top: 25px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.switch-btn {
  background: none;
  border: none;
  color: white;
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
  margin-left: 5px;
  transition: opacity 0.3s ease;
}

.switch-btn:hover {
  opacity: 0.8;
}

/* Toast Notification Styles */
.toast {
  position: fixed;
  top: 20px;
  right: 20px;
  min-width: 300px;
  max-width: 400px;
  padding: 16px 20px;
  border-radius: 12px;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  animation: slideIn 0.3s ease-out;
  transition: all 0.3s ease;
}

.toast.success {
  background: rgba(34, 197, 94, 0.9);
  border: 1px solid rgba(34, 197, 94, 0.3);
  color: white;
}

.toast.error {
  background: rgba(239, 68, 68, 0.9);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: white;
}

.toast-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.toast-message {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
}

.toast-close {
  background: none;
  border: none;
  color: white;
  font-size: 20px;
  font-weight: bold;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.2s ease;
  opacity: 0.8;
}

.toast-close:hover {
  background-color: rgba(255, 255, 255, 0.2);
  opacity: 1;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideOut {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
}

/* Responsive design */
@media (max-width: 480px) {
  .login-card {
    width: 90%;
    padding: 30px 20px;
  }
  
  .card-header h2 {
    font-size: 24px;
  }
}
</style>
