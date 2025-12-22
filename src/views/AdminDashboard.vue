<template>
  <div class="admin-dashboard-container">
    <nav class="navbar">
      <div class="nav-brand">
        <h2>Ticket System</h2>
        <div class="mode-toggle">
          <button 
            @click="toggleMode" 
            :class="['mode-btn', { 'admin-mode': isAdminMode }]"
          >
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
      <div class="page-header">
        <h1>用户管理</h1>
        <p>管理系统中的所有用户账户</p>
      </div>

      <div class="actions-bar">
        <div class="search-box">
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="搜索用户邮箱..." 
            class="search-input"
            @input="filterUsers"
          />
        </div>
        <div class="action-buttons">
          <button @click="refreshUsers" class="refresh-btn">
            🔄 刷新
          </button>
          <button @click="showAddUserModal = true" class="add-btn">
            ➕ 添加用户
          </button>
        </div>
      </div>

      <div class="users-table-container">
        <table class="users-table">
          <thead>
            <tr>
              <th>用户邮箱</th>
              <th>密码</th>
              <th>注册时间</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in filteredUsers" :key="user.id">
              <td class="user-email">{{ user.id }}</td>
              <td class="user-password">••••••••</td>
              <td class="user-date">{{ user.registerDate || '未知' }}</td>
              <td class="user-status">
                <span :class="['status-badge', user.status || 'active']">
                  {{ user.status || 'active' }}
                </span>
              </td>
              <td class="user-actions">
                <button @click="viewUser(user)" class="action-btn view-btn">
                  👁️ 查看
                </button>
                <button @click="deleteUser(user)" class="action-btn delete-btn">
                  🗑️ 删除
                </button>
              </td>
            </tr>
          </tbody>
        </table>
        
        <div v-if="filteredUsers.length === 0" class="no-data">
          <p>暂无用户数据</p>
        </div>
      </div>
    </main>

    <!-- 添加用户模态框 -->
    <div v-if="showAddUserModal" class="modal-overlay" @click="closeAddUserModal">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>添加新用户</h3>
          <button @click="closeAddUserModal" class="close-btn">×</button>
        </div>
        <form @submit.prevent="addUser" class="modal-form">
          <div class="form-group">
            <label>用户邮箱</label>
            <input 
              v-model="newUser.email" 
              type="email" 
              placeholder="user@example.com" 
              required
            />
          </div>
          <div class="form-group">
            <label>密码</label>
            <input 
              v-model="newUser.password" 
              type="password" 
              placeholder="输入密码" 
              required
            />
          </div>
          <div class="form-group">
            <label>确认密码</label>
            <input 
              v-model="newUser.confirmPassword" 
              type="password" 
              placeholder="确认密码" 
              required
            />
          </div>
          <div class="modal-actions">
            <button type="button" @click="closeAddUserModal" class="cancel-btn">
              取消
            </button>
            <button type="submit" class="submit-btn">
              添加
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- 用户详情模态框 -->
    <div v-if="showUserDetailModal" class="modal-overlay" @click="closeUserDetailModal">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>用户详情</h3>
          <button @click="closeUserDetailModal" class="close-btn">×</button>
        </div>
        <div class="user-detail">
          <div class="detail-item">
            <label>用户邮箱:</label>
            <span>{{ selectedUser?.id }}</span>
          </div>
          <div class="detail-item">
            <label>状态:</label>
            <span :class="['status-badge', selectedUser?.status || 'active']">
              {{ selectedUser?.status || 'active' }}
            </span>
          </div>
        </div>
        <div class="modal-actions">
          <button @click="closeUserDetailModal" class="submit-btn">
            关闭
          </button>
        </div>
      </div>
    </div>

    <!-- Toast 通知 -->
    <div v-if="toast.show" :class="['toast', toast.type]">
      <div class="toast-content">
        <span class="toast-message">{{ toast.message }}</span>
        <button @click="hideToast" class="toast-close">×</button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'AdminDashboardView', // 管理员仪表板页面组件
  data() {
    return {
      userEmail: '', // 用户邮箱
      isAdminMode: true, // 是否为管理员模式
      users: [], // 用户列表
      filteredUsers: [], // 过滤后的用户列表
      searchQuery: '', // 搜索查询
      showAddUserModal: false, // 是否显示添加用户对话框
      showUserDetailModal: false, // 是否显示用户详情对话框
      selectedUser: null, // 选中的用户
      newUser: { // 新用户数据
        email: '',
        password: '',
        confirmPassword: ''
      },
      toast: { // Toast提示通知
        show: false,
        message: '',
        type: 'success'
      }
    }
  },
  mounted() {
    this.userEmail = localStorage.getItem('userEmail') || 'Admin'
    this.isAdminMode = localStorage.getItem('isAdminMode') === 'true'
    this.loadUsers()
  },
  methods: {
    // 加载用户列表
    async loadUsers() {
      try {
        const API_BASE_URL = 'http://localhost:8888'
        const response = await axios.get(`${API_BASE_URL}/user/selectAll`)
        
        if (response.data.code === '200') {
          this.users = response.data.data.map(user => ({
            ...user,
            registerDate: '2024-01-01', // 模拟注册时间
            status: 'active' // 模拟状态
          }))
          this.filteredUsers = [...this.users]
        } else {
          this.showToast('加载用户数据失败: ' + response.data.msg, 'error')
        }
      } catch (error) {
        console.error('加载用户数据失败:', error)
        this.showToast('加载用户数据失败: ' + error.message, 'error')
        // 使用模拟数据作为后备
        this.users = [
          { id: 'admin@example.com', password: 'admin123', registerDate: '2024-01-01', status: 'active' },
          { id: 'user1@example.com', password: 'password1', registerDate: '2024-01-15', status: 'active' },
          { id: 'user2@example.com', password: 'password2', registerDate: '2024-01-20', status: 'inactive' }
        ]
        this.filteredUsers = [...this.users]
      }
    },
    // 过滤用户列表
    filterUsers() {
      if (!this.searchQuery) {
        this.filteredUsers = [...this.users]
      } else {
        this.filteredUsers = this.users.filter(user => 
          user.id.toLowerCase().includes(this.searchQuery.toLowerCase())
        )
      }
    },
    // 删除用户
    async deleteUser(user) {
      if (!confirm(`确定要删除用户 ${user.id} 吗？`)) {
        return
      }
      
      try {
        const API_BASE_URL = 'http://localhost:8888'
        const response = await axios.delete(`${API_BASE_URL}/user/deleteById/${user.id}`)
        
        if (response.data.code === '200') {
          this.showToast('用户删除成功', 'success')
          this.loadUsers()
        } else {
          this.showToast('删除失败: ' + response.data.msg, 'error')
        }
      } catch (error) {
        console.error('删除用户失败:', error)
        this.showToast('删除失败: ' + error.message, 'error')
      }
    },
    // 查看用户详情
    viewUser(user) {
      this.selectedUser = user
      this.showUserDetailModal = true
    },
    // 添加新用户
    async addUser() {
      if (this.newUser.password !== this.newUser.confirmPassword) {
        this.showToast('密码不匹配', 'error')
        return
      }
      
      try {
        const API_BASE_URL = 'http://localhost:8888'
        const response = await axios.post(`${API_BASE_URL}/user/addUser`, {
          id: this.newUser.email,
          password: this.newUser.password
        })
        
        if (response.data.code === '200') {
          this.showToast('用户添加成功', 'success')
          this.closeAddUserModal()
          this.loadUsers()
        } else {
          this.showToast('添加失败: ' + response.data.msg, 'error')
        }
      } catch (error) {
        console.error('添加用户失败:', error)
        this.showToast('添加失败: ' + error.message, 'error')
      }
    },
    // 刷新用户列表
    refreshUsers() {
      this.loadUsers()
    },
    // 切换用户/管理员模式
    toggleMode() {
      this.isAdminMode = !this.isAdminMode
      localStorage.setItem('isAdminMode', this.isAdminMode.toString())
      
      if (this.isAdminMode) {
        this.$router.push('/admin-dashboard')
      } else {
        this.$router.push('/dashboard')
      }
    },
    logout() {
      localStorage.removeItem('isAuthenticated')
      localStorage.removeItem('userEmail')
      localStorage.removeItem('isAdminMode')
      this.$router.push('/')
    },
    // 关闭添加用户对话框
    closeAddUserModal() {
      this.showAddUserModal = false
      this.newUser = {
        email: '',
        password: '',
        confirmPassword: ''
      }
    },
    closeUserDetailModal() {
      this.showUserDetailModal = false
      this.selectedUser = null
    },
    showToast(message, type = 'success') {
      this.toast = {
        show: true,
        message,
        type
      }
      
      setTimeout(() => {
        this.hideToast()
      }, 4000)
    },
    hideToast() {
      this.toast.show = false
    }
  }
}
</script>

<style scoped>
.admin-dashboard-container {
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
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-header h1 {
  color: white;
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.page-header p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.2rem;
}

.actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  gap: 1rem;
}

.search-box {
  flex: 1;
  max-width: 400px;
}

.search-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  color: white;
  font-size: 1rem;
  outline: none;
  transition: all 0.3s ease;
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.search-input:focus {
  border-color: rgba(255, 255, 255, 0.4);
  background: rgba(255, 255, 255, 0.12);
}

.action-buttons {
  display: flex;
  gap: 1rem;
}

.refresh-btn, .add-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
}

.refresh-btn {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.refresh-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.add-btn {
  background: rgba(76, 175, 80, 0.8);
  color: white;
}

.add-btn:hover {
  background: rgba(76, 175, 80, 1);
}

.users-table-container {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  overflow-x: auto;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table th {
  color: rgba(255, 255, 255, 0.8);
  font-weight: 600;
  text-align: left;
  padding: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.users-table td {
  color: white;
  padding: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.user-email {
  font-family: monospace;
  color: rgba(255, 255, 255, 0.9);
}

.user-password {
  color: rgba(255, 255, 255, 0.5);
  font-family: monospace;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.active {
  background: rgba(76, 175, 80, 0.2);
  color: #4caf50;
}

.status-badge.inactive {
  background: rgba(255, 67, 54, 0.2);
  color: #ff4336;
}

.user-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  padding: 0.4rem 0.8rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.8rem;
  transition: all 0.3s ease;
}

.view-btn {
  background: rgba(33, 150, 243, 0.8);
  color: white;
}

.view-btn:hover {
  background: rgba(33, 150, 243, 1);
}

.delete-btn {
  background: rgba(255, 67, 54, 0.8);
  color: white;
}

.delete-btn:hover {
  background: rgba(255, 67, 54, 1);
}

.no-data {
  text-align: center;
  padding: 3rem;
  color: rgba(255, 255, 255, 0.5);
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 16px;
  padding: 2rem;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.modal-header h3 {
  color: white;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.2s ease;
}

.close-btn:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.modal-form {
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
  font-weight: 500;
}

.form-group input {
  padding: 0.75rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  color: white;
  font-size: 1rem;
  outline: none;
  transition: all 0.3s ease;
}

.form-group input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.form-group input:focus {
  border-color: rgba(255, 255, 255, 0.4);
  background: rgba(255, 255, 255, 0.12);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1.5rem;
}

.cancel-btn, .submit-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
}

.cancel-btn {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.cancel-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.submit-btn {
  background: rgba(76, 175, 80, 0.8);
  color: white;
}

.submit-btn:hover {
  background: rgba(76, 175, 80, 1);
}

.user-detail {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.detail-item label {
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
}

.detail-item span {
  color: white;
}

/* Toast 通知样式 */
.toast {
  position: fixed;
  top: 20px;
  right: 20px;
  min-width: 300px;
  max-width: 400px;
  padding: 16px 20px;
  border-radius: 12px;
  backdrop-filter: blur(20px);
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

.toast.info {
  background: rgba(33, 150, 243, 0.9);
  border: 1px solid rgba(33, 150, 243, 0.3);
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

@media (max-width: 768px) {
  .navbar {
    flex-direction: column;
    gap: 1rem;
  }
  
  .nav-menu {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .actions-bar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-box {
    max-width: none;
  }
  
  .user-actions {
    flex-direction: column;
  }
}
</style>
