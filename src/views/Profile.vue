<template>
  <div class="profile-container">
    <nav class="navbar">
      <div class="nav-brand">
        <h2>Ticket System</h2>
        <div class="mode-toggle">
          <button @click="toggleMode" class="mode-btn" :class="{ 'admin-mode': isAdminMode }">
            {{ isAdminMode ? '管理员模式' : '用户模式' }}
          </button>
        </div>
      </div>
      <div class="nav-menu">
        <router-link v-if="!isAdminMode" to="/dashboard" class="nav-link">我的机票</router-link>
        <router-link v-if="!isAdminMode" to="/tickets" class="nav-link">机票查询</router-link>
        <router-link v-if="!isAdminMode" to="/profile" class="nav-link">个人资料</router-link>
        <router-link v-if="isAdminMode" to="/admin-dashboard" class="nav-link">用户管理</router-link>
        <router-link v-if="isAdminMode" to="/flight-management" class="nav-link">航班管理</router-link>
        <router-link v-if="isAdminMode" to="/order-management" class="nav-link">订单管理</router-link>
        <button @click="logout" class="logout-btn">退出登录</button>
      </div>
    </nav>

    <main class="main-content">
      <div class="user-info-card">
        <h2 class="section-title">个人信息</h2>
        <div class="info-grid">
          <div class="info-item">
            <label>邮箱</label>
            <div class="info-value">{{ userEmail }}</div>
          </div>
          <div class="info-item">
            <label>密码</label>
            <div class="info-value password-hidden">••••••••</div>
          </div>
        </div>
        <button @click="showPasswordDialog = true" class="modify-password-btn">
          修改密码
        </button>
      </div>

      <div class="team-section">
        <h2 class="section-title">设计团队</h2>
        <div class="team-grid">
          <div class="team-member" v-for="member in teamMembers" :key="member.id">
            <div class="member-avatar">
              <img :src="member.avatar" :alt="member.name">
            </div>
            <div class="member-info">
              <h3 class="member-name">{{ member.name }}</h3>
              <p class="member-role">{{ member.role }}</p>
              <p class="member-bio">{{ member.bio }}</p>
            </div>
          </div>
        </div>
      </div>
    </main>

    <div v-if="showPasswordDialog" class="dialog-overlay" @click="showPasswordDialog = false">
      <div class="dialog-content" @click.stop>
        <div class="dialog-header">
          <h3>修改密码</h3>
          <button @click="showPasswordDialog = false" class="dialog-close">&times;</button>
        </div>
        <form @submit.prevent="updatePassword" class="password-form">
          <div class="form-group">
            <label>新密码</label>
            <input 
              v-model="passwordForm.newPassword" 
              type="password" 
              placeholder="请输入新密码"
              required
            >
          </div>
          <div class="form-group">
            <label>确认新密码</label>
            <input 
              v-model="passwordForm.confirmPassword" 
              type="password" 
              placeholder="请确认新密码"
              required
            >
          </div>
          <div class="dialog-actions">
            <button type="button" @click="showPasswordDialog = false" class="cancel-btn">取消</button>
            <button type="submit" class="submit-btn" :disabled="updating">
              {{ updating ? '正在更新...' : '更新密码' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Password Verification Modal -->
    <div v-if="passwordDialog.show" class="dialog-overlay" @click="hidePasswordDialog">
      <div class="dialog-content" @click.stop>
        <div class="dialog-header">
          <h3>管理员验证</h3>
          <button @click="hidePasswordDialog" class="dialog-close">&times;</button>
        </div>
        <div class="dialog-body">
          <p>请输入管理员密码以切换到管理员模式：</p>
          <div class="password-input-group">
            <input 
              v-model="passwordDialog.password" 
              type="password" 
              placeholder="请输入密码"
              class="password-input"
              @keyup.enter="confirmPassword"
              ref="passwordInput"
            >
          </div>
          <div v-if="passwordDialog.error" class="error-text">
            {{ passwordDialog.error }}
          </div>
        </div>
        <div class="dialog-footer">
          <button type="button" @click="hidePasswordDialog" class="cancel-btn">取消</button>
          <button type="button" @click="confirmPassword" class="confirm-password-btn" :disabled="passwordDialog.verifying">
            {{ passwordDialog.verifying ? '验证中...' : '确认' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'ProfileView', // 个人资料页面组件
  data() {
    return {
      userEmail: '', // 用户邮箱
      isAdminMode: false, // 是否为管理员模式
      showPasswordDialog: false, // 是否显示修改密码对话框
      updating: false, // 是否正在更新密码
      passwordForm: { // 密码表单数据
        newPassword: '',
        confirmPassword: ''
      },
      teamMembers: [ // 团队成员信息
        {
          id: 1,
          name: 'Mountain',
          role: 'Java后端开发工程师',
          bio: '负责Spring Boot、数据库、后端的基本框架设计、系统架构设计和用户端API接口主要开发。',
          avatar: '/Mountain.jpg'
        },
        {
          id: 2,
          name: '只一刹的花火',
          role: 'Java后端开发工程师',
          bio: '负责服务器端业务逻辑实现和性能优化工作，以及管理员端API接口主要开发。',
          avatar: '/2.jpg'
        },
        {
          id: 3,
          name: '~',
          role: '项目协调员',
          bio: '负责项目统筹设计与文档写作，协调团队协作，制定开发计划，确保项目按时高质量交付。',
          avatar: '/3.jpg'
        },
        {
          id: 4,
          name: 'GouTou',
          role: 'Vue前端开发工程师',
          bio: 'Vue.js前端开发，负责前端界面设计和交互功能实现、前后端接口连接协调。',
          avatar: '/4.jpg'
        }
      ],
      passwordDialog: { // 管理员密码验证对话框
        show: false,
        password: '',
        verifying: false,
        error: ''
      }
    }
  },
  setup() {
    const API_BASE_URL = 'http://localhost:8888' // API基础地址
    return {
      API_BASE_URL
    }
  },
  mounted() {
    this.userEmail = localStorage.getItem('userEmail') || 'user@example.com'
    this.isAdminMode = localStorage.getItem('isAdminMode') === 'true'
  },
  methods: {
    // 退出登录
    logout() {
      localStorage.removeItem('isAuthenticated')
      localStorage.removeItem('userEmail')
      this.$router.push('/')
    },
    // 更新用户密码
    async updatePassword() {
      if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
        alert('新密码不匹配！')
        return
      }

      if (this.passwordForm.newPassword.length < 6) {
        alert('密码长度至少6位！')
        return
      }

      this.updating = true

      try {
        const response = await axios.put(`${this.API_BASE_URL}/user/updateById`, {
          id: this.userEmail,
          password: this.passwordForm.newPassword
        })

        if (response.data.code === '200') {
          alert('密码更新成功！')
          this.showPasswordDialog = false
          this.passwordForm = {
            newPassword: '',
            confirmPassword: ''
          }
        } else {
          alert(response.data.msg || '密码更新失败')
        }
      } catch (error) {
        console.error('Password update error:', error)
        alert('密码更新失败')
      } finally {
        this.updating = false
      }
    },
    // 切换用户/管理员模式
    async toggleMode() {
      if (!this.isAdminMode) {
        // 切换到管理员模式 - 显示密码验证对话框
        this.showAdminPasswordDialog()
      } else {
        // 切换到用户模式
        this.isAdminMode = false
        localStorage.setItem('isAdminMode', 'false')
        this.$router.push('/dashboard')
      }
    },
    // 显示管理员密码验证对话框
    showAdminPasswordDialog() {
      this.passwordDialog = {
        show: true,
        password: '',
        verifying: false,
        error: ''
      }
      this.$nextTick(() => {
        if (this.$refs.passwordInput) {
          this.$refs.passwordInput.focus()
        }
      })
    },
    // 隐藏管理员密码验证对话框
    hidePasswordDialog() {
      this.passwordDialog.show = false
    },
    // 确认管理员密码
    async confirmPassword() {
      if (!this.passwordDialog.password.trim()) {
        this.passwordDialog.error = '请输入密码'
        return
      }

      this.passwordDialog.verifying = true
      this.passwordDialog.error = ''

      try {
        const response = await axios.post(`${this.API_BASE_URL}/admin/login`, {
          id: 'admin',
          password: this.passwordDialog.password
        })
        
        if (response.data.code === '200') {
          this.isAdminMode = true
          localStorage.setItem('isAdminMode', 'true')
          this.hidePasswordDialog()
          this.$router.push('/admin-dashboard')
        } else {
          this.passwordDialog.error = '密码错误，无法切换到管理员模式'
        }
      } catch (error) {
        console.error('Admin login error:', error)
        this.passwordDialog.error = '验证失败，请稍后重试'
      } finally {
        this.passwordDialog.verifying = false
      }
    }
  }
}
</script>

<style scoped>
.profile-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a1a 0%, #4a4a4a 100%);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.navbar {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-brand h2 {
  color: white;
  margin: 0;
}

.mode-toggle {
  display: flex;
  align-items: center;
}

.mode-btn {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0.4rem 0.8rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
  font-weight: 500;
}

.mode-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.mode-btn.admin-mode {
  background: rgba(255, 67, 54, 0.8);
  color: white;
  border-color: rgba(255, 67, 54, 0.9);
}

.mode-btn.admin-mode:hover {
  background: rgba(255, 67, 54, 1);
}

.nav-menu {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.nav-link {
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.nav-link:hover,
.nav-link.router-link-active {
  color: white;
  background: rgba(255, 255, 255, 0.1);
}

.logout-btn {
  background: rgba(255, 67, 54, 0.8);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background: rgba(255, 67, 54, 1);
}

.main-content {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 3rem;
}

.user-info-card {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 2rem;
}

.section-title {
  color: #4caf50;
  font-size: 1.8rem;
  margin-bottom: 2rem;
  font-weight: 600;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.info-item label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  font-weight: 500;
}

.info-value {
  color: white;
  font-size: 1.1rem;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.password-hidden {
  letter-spacing: 0.2rem;
  font-family: monospace;
}

.modify-password-btn {
  background: rgba(76, 175, 80, 0.8);
  color: white;
  border: none;
  padding: 0.75rem 2rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  font-size: 1rem;
}

.modify-password-btn:hover {
  background: rgba(76, 175, 80, 1);
  transform: translateY(-1px);
}

.team-section {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 2rem;
}

.team-grid {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.team-member {
  display: flex;
  align-items: center;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
  text-align: left;
}

.team-member:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  border-color: rgba(76, 175, 80, 0.3);
}

.member-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 1.5rem;
  border: 3px solid rgba(76, 175, 80, 0.5);
  flex-shrink: 0;
}

.member-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.member-info {
  flex: 1;
}

.member-name {
  color: #4caf50;
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.member-role {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.member-bio {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.85rem;
  line-height: 1.4;
}

/* Dialog Styles */
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog-content {
  background: rgba(26, 26, 26, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.dialog-header h3 {
  color: white;
  margin: 0;
  font-size: 1.3rem;
}

.dialog-close {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.5rem;
  cursor: pointer;
  transition: color 0.3s ease;
}

.dialog-close:hover {
  color: white;
}

.password-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
  font-weight: 500;
}

.form-group input {
  padding: 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.form-group input:focus {
  outline: none;
  border-color: rgba(76, 175, 80, 0.6);
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.form-group input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.dialog-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;
}

.cancel-btn {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.cancel-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

/* Password Dialog Styles */
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog-content {
  background: rgba(26, 26, 26, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.dialog-header h3 {
  color: white;
  margin: 0;
  font-size: 1.3rem;
}

.dialog-close {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.5rem;
  cursor: pointer;
  transition: color 0.3s ease;
}

.dialog-close:hover {
  color: white;
}

.dialog-body {
  margin-bottom: 1.5rem;
}

.dialog-body p {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 1.5rem;
  font-size: 1rem;
}

.password-input-group {
  margin: 1.5rem 0;
}

.password-input {
  width: 100%;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.password-input:focus {
  outline: none;
  border-color: rgba(76, 175, 80, 0.6);
  background: rgba(255, 255, 255, 0.15);
}

.password-input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.error-text {
  color: #ff4336;
  font-size: 0.9rem;
  margin-top: 0.5rem;
}

.dialog-footer {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.confirm-password-btn {
  background: rgba(76, 175, 80, 0.8);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.confirm-password-btn:hover:not(:disabled) {
  background: rgba(76, 175, 80, 1);
}

.confirm-password-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.submit-btn {
  background: rgba(76, 175, 80, 0.8);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.submit-btn:hover:not(:disabled) {
  background: rgba(76, 175, 80, 1);
  transform: translateY(-1px);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .navbar {
    flex-direction: column;
    gap: 1rem;
  }
  
  .nav-menu {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .team-grid {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
  }
}
</style>
