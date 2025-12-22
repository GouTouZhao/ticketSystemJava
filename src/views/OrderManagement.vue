<template>
  <div class="order-management-container">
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
        <h1>订单管理</h1>
        <p>管理系统中的所有订单</p>
      </div>

      <div class="actions-bar">
        <div class="search-box">
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="搜索订单号、用户邮箱或航班号..."
            class="search-input"
            @input="searchOrders"
          >
        </div>
        <button @click="loadOrders" class="refresh-btn" :disabled="loading">
          {{ loading ? '刷新中...' : '刷新列表' }}
        </button>
      </div>

      <div v-if="loading" class="loading-message">
        正在加载订单列表...
      </div>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <div v-if="orders.length > 0" class="orders-results">
        <h2 class="section-title">所有订单 ({{ orders.length }} 条)</h2>
        <div class="orders-table">
          <table>
            <thead>
              <tr>
                <th>订单号</th>
                <th>用户邮箱</th>
                <th>航班号</th>
                <th>航线</th>
                <th>出发日期</th>
                <th>出发时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in filteredOrders" :key="order.orderId || order.id">
                <td class="order-id">{{ order.orderId || order.id }}</td>
                <td class="user-email">{{ order.userEmail || order.userId }}</td>
                <td class="flight-number">{{ order.flightNumber }}</td>
                <td class="route">{{ order.departureLocation }} → {{ order.arrivalLocation }}</td>
                <td class="date">{{ order.departureDate }}</td>
                <td class="time">{{ order.departureTime }}</td>
                <td class="actions">
                  <button 
                    @click="deleteOrder(order.orderId || order.id)" 
                    class="delete-btn"
                    :disabled="deleting"
                  >
                    {{ deleting ? '删除中...' : '删除' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="!loading && !error && orders.length === 0" class="no-results">
        <p>暂无订单数据</p>
      </div>
    </main>

    <!-- Delete Confirmation Modal -->
    <div v-if="deleteDialog.show" class="dialog-overlay" @click="hideDeleteDialog">
      <div class="dialog-content" @click.stop>
        <div class="dialog-header">
          <h3>删除订单确认</h3>
          <button @click="hideDeleteDialog" class="dialog-close">&times;</button>
        </div>
        <div class="dialog-body">
          <p>确定要删除订单 <strong>{{ deleteDialog.orderId }}</strong> 吗？</p>
          <p class="warning-text">此操作无法撤销，请谨慎操作。</p>
        </div>
        <div class="dialog-footer">
          <button type="button" @click="hideDeleteDialog" class="cancel-btn">取消</button>
          <button type="button" @click="confirmDelete" class="delete-confirm-btn" :disabled="deleteDialog.deleting">
            {{ deleteDialog.deleting ? '删除中...' : '确认删除' }}
          </button>
        </div>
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
  name: 'OrderManagementView', // 订单管理页面组件
  data() {
    return {
      userEmail: '', // 用户邮箱
      isAdminMode: false, // 是否为管理员模式
      orders: [], // 订单列表
      searchQuery: '', // 搜索查询
      loading: false, // 是否正在加载
      deleting: false, // 是否正在删除
      error: null, // 错误信息
      passwordDialog: { // 管理员密码验证对话框
        show: false,
        password: '',
        verifying: false,
        error: ''
      },
      deleteDialog: { // 删除确认对话框
        show: false,
        orderId: '',
        deleting: false
      }
    }
  },
  setup() {
    const API_BASE_URL = 'http://localhost:8888' // API基础地址
    return {
      API_BASE_URL
    }
  },
  computed: {
    filteredOrders() {
      if (!this.searchQuery) {
        return this.orders
      }
      const query = this.searchQuery.toLowerCase()
      return this.orders.filter(order => 
        (order.orderId && order.orderId.toLowerCase().includes(query)) ||
        (order.id && order.id.toLowerCase().includes(query)) ||
        (order.userEmail && order.userEmail.toLowerCase().includes(query)) ||
        (order.userId && order.userId.toLowerCase().includes(query)) ||
        (order.flightNumber && order.flightNumber.toLowerCase().includes(query))
      )
    }
  },
  mounted() {
    this.userEmail = localStorage.getItem('userEmail') || 'User'
    this.isAdminMode = localStorage.getItem('isAdminMode') === 'true'
    this.loadOrders()
  },
  methods: {
    // 退出登录
    logout() {
      localStorage.removeItem('isAuthenticated')
      localStorage.removeItem('userEmail')
      localStorage.removeItem('isAdminMode')
      this.$router.push('/')
    },
    // 切换用户/管理员模式
    async toggleMode() {
      if (!this.isAdminMode) {
        // 切换到管理员模式 - 显示密码验证对话框
        this.showPasswordDialog()
      } else {
        // 切换到用户模式
        this.isAdminMode = false
        localStorage.setItem('isAdminMode', 'false')
        this.$router.push('/dashboard')
      }
    },
    // 显示管理员密码验证对话框
    showPasswordDialog() {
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
    },
    // 加载订单列表
    async loadOrders() {
      if (!this.isAdminMode) {
        this.error = '需要管理员权限才能查看订单'
        return
      }

      this.loading = true
      this.error = null

      try {
        const response = await axios.get(`${this.API_BASE_URL}/admin/orders/all`)
        
        if (response.data.code === '200') {
          this.orders = response.data.data || []
        } else {
          this.error = response.data.msg || '加载订单失败'
          this.orders = []
        }
      } catch (error) {
        console.error('Load orders error:', error)
        this.error = '连接服务器失败'
        this.orders = []
      } finally {
        this.loading = false
      }
    },
    // 搜索订单
    searchOrders() {
      // 过滤由计算属性处理
    },
    // 删除订单
    async deleteOrder(orderId) {
      if (!this.isAdminMode) {
        this.error = '需要管理员权限才能删除订单'
        return
      }

      this.showDeleteDialog(orderId)
    },
    // 显示删除对话框
    showDeleteDialog(orderId) {
      this.deleteDialog = {
        show: true,
        orderId: orderId,
        deleting: false
      }
    },
    // 隐藏删除对话框
    hideDeleteDialog() {
      this.deleteDialog.show = false
    },
    // 确认删除
    async confirmDelete() {
      this.deleteDialog.deleting = true

      try {
        const response = await axios.delete(`${this.API_BASE_URL}/admin/order/delete/${this.deleteDialog.orderId}`)
        
        if (response.data.code === '200') {
          this.hideDeleteDialog()
          await this.loadOrders() // 重新加载订单列表
        } else {
          alert(response.data.msg || '删除订单失败')
        }
      } catch (error) {
        console.error('Delete order error:', error)
        alert('删除订单失败，请稍后重试')
      } finally {
        this.deleteDialog.deleting = false
      }
    }
  }
}
</script>

<style scoped>
.order-management-container {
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
  font-weight: 500;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}

.nav-link.router-link-active {
  background: rgba(76, 175, 80, 0.2);
  color: #4caf50;
}

.logout-btn {
  background: rgba(255, 67, 54, 0.8);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
}

.logout-btn:hover {
  background: rgba(255, 67, 54, 1);
}

.main-content {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 2rem;
  text-align: center;
}

.page-header h1 {
  color: white;
  margin-bottom: 0.5rem;
  font-size: 2.5rem;
}

.page-header p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.1rem;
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
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: rgba(76, 175, 80, 0.6);
  background: rgba(255, 255, 255, 0.15);
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.refresh-btn {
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

.refresh-btn:hover:not(:disabled) {
  background: rgba(76, 175, 80, 1);
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-message {
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.1rem;
  padding: 2rem;
}

.error-message {
  background: rgba(255, 67, 54, 0.1);
  border: 1px solid rgba(255, 67, 54, 0.3);
  color: #ff4336;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 2rem;
}

.orders-results {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 2rem;
}

.section-title {
  color: white;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
}

.orders-table {
  overflow-x: auto;
}

.orders-table table {
  width: 100%;
  border-collapse: collapse;
}

.orders-table th {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.9);
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.orders-table td {
  color: rgba(255, 255, 255, 0.8);
  padding: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.orders-table tr:hover {
  background: rgba(255, 255, 255, 0.05);
}

.order-id {
  font-family: monospace;
  font-weight: 600;
  color: #4caf50;
}

.user-email {
  color: rgba(255, 255, 255, 0.9);
}

.flight-number {
  font-family: monospace;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}

.route {
  color: rgba(255, 255, 255, 0.8);
}

.date {
  color: rgba(255, 255, 255, 0.8);
}

.time {
  color: rgba(255, 255, 255, 0.8);
}

.price {
  color: #ff9800;
  font-weight: 600;
}

.actions {
  text-align: center;
}

.delete-btn {
  background: rgba(255, 67, 54, 0.8);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  font-size: 0.85rem;
}

.delete-btn:hover:not(:disabled) {
  background: rgba(255, 67, 54, 1);
}

.delete-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.no-results {
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  padding: 3rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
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

/* Delete Confirmation Modal Styles */
.warning-text {
  color: #ff9800;
  font-size: 0.9rem;
  margin-top: 0.5rem;
}

.delete-confirm-btn {
  background: rgba(255, 67, 54, 0.8);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.delete-confirm-btn:hover:not(:disabled) {
  background: rgba(255, 67, 54, 1);
}

.delete-confirm-btn:disabled {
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
  
  .actions-bar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-box {
    max-width: none;
  }
  
  .orders-table {
    font-size: 0.85rem;
  }
  
  .orders-table th,
  .orders-table td {
    padding: 0.5rem;
  }
}
</style>
