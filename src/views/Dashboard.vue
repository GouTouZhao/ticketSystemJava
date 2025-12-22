<template>
  <div class="dashboard-container">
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
      <div class="welcome-section">
        <h1>欢迎回来，{{ userEmail }}！</h1>
        <p>以下是您购买的机票</p>
      </div>

      <div v-if="loading" class="loading-message">
        正在加载您的机票...
      </div>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <div v-if="userTickets.length > 0" class="tickets-results">
        <h2 class="green-text">您的机票 ({{ userTickets.length }} 张)</h2>
        <div class="flights-layout">
          <div class="flights-list">
            <div 
              class="flight-card" 
              v-for="ticket in userTickets" 
              :key="ticket.orderId || ticket.id || ticket.flightNumber"
              :class="{ active: selectedTicket?.orderId === ticket.orderId || selectedTicket?.id === ticket.id }"
              @click="selectTicket(ticket)"
            >
              <div class="flight-header">
                <span class="flight-number">{{ ticket.flightNumber }}</span>
              </div>
              <div class="flight-route">
                <div class="location">
                  <div class="city">{{ ticket.departureLocation }}</div>
                  <div class="time">{{ ticket.departureTime }}</div>
                </div>
                <div class="arrow">→</div>
                <div class="location">
                  <div class="city">{{ ticket.arrivalLocation }}</div>
                  <div class="time">
                    {{ ticket.arrivalTime }}
                    <span v-if="ticket.arrivalNextDay" class="next-day-indicator">+1</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="flight-details-panel" v-if="selectedTicket">
            <div class="details-header">
              <h3 class="green-text">机票详情</h3>
              <button @click="selectedTicket = null" class="close-details">&times;</button>
            </div>
            <div class="details-content">
              <div class="detail-item">
                <label>航班号：</label>
                <span>{{ selectedTicket.flightNumber }}</span>
              </div>
              <div class="detail-item">
                <label>航线：</label>
                <span>{{ selectedTicket.departureLocation }} → {{ selectedTicket.arrivalLocation }}</span>
              </div>
              <div class="detail-item">
                <label>出发日期：</label>
                <span>{{ selectedTicket.departureDate }}</span>
              </div>
              <div class="detail-item">
                <label>出发时间：</label>
                <span>{{ selectedTicket.departureTime }}</span>
              </div>
              <button @click="showRefundDialog" class="refund-btn" :disabled="refunding">
                {{ refunding ? '正在处理...' : '退票' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!loading && !error && userTickets.length === 0" class="no-results">
        <p>您还没有购买任何机票</p>
        <router-link to="/tickets" class="link">去查询机票</router-link>
      </div>
    </main>
  </div>

  <div v-if="refundDialog.show" class="dialog-overlay" @click="hideRefundDialog">
    <div class="dialog-content" @click.stop>
      <div class="dialog-header">
        <h3>确认退票</h3>
        <button @click="hideRefundDialog" class="dialog-close">&times;</button>
      </div>
      <div class="dialog-body">
        <p>您确定要退掉以下机票吗？此操作无法撤销。</p>
        <div class="refund-summary">
          <div class="summary-item">
            <label>订单号：</label>
            <span>{{ refundDialog.orderId }}</span>
          </div>
          <div class="summary-item">
            <label>航班号：</label>
            <span>{{ refundDialog.flightNumber }}</span>
          </div>
          <div class="summary-item">
            <label>航线：</label>
            <span>{{ refundDialog.route }}</span>
          </div>
        </div>
      </div>
      <div class="dialog-footer">
        <button type="button" @click="hideRefundDialog" class="cancel-btn">取消</button>
        <button type="button" @click="confirmRefund" class="confirm-refund-btn" :disabled="refunding">
          {{ refunding ? '正在退票...' : '确认退票' }}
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
</template>

<script>
import axios from 'axios'

export default {
  name: 'DashboardView', // 仪表板页面组件
  data() {
    return {
      userEmail: '', // 用户邮箱
      isAdminMode: false, // 是否为管理员模式
      userTickets: [], // 用户机票列表
      selectedTicket: null, // 选中的机票
      refunding: false, // 是否正在退票
      refundDialog: { // 退票对话框
        show: false,
        orderId: '',
        flightNumber: '',
        route: '',
        price: 0
      },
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
    this.userEmail = localStorage.getItem('userEmail') || 'User'
    this.isAdminMode = localStorage.getItem('isAdminMode') === 'true'
    this.loadUserTickets()
  },
  methods: {
    // 加载用户机票列表
    async loadUserTickets() {
      this.loading = true
      this.error = null
      
      try {
        const userEmail = localStorage.getItem('userEmail')
        if (!userEmail) {
          this.error = '请先登录'
          this.$router.push('/')
          return
        }

        const response = await axios.get(`${this.API_BASE_URL}/order/orders/${userEmail}`)
        
        if (response.data.code === '200') {
          this.userTickets = response.data.data || []
          console.log('Loaded tickets:', this.userTickets)
        } else {
          this.error = response.data.msg || '加载机票失败'
          this.userTickets = []
        }
      } catch (error) {
        console.error('Load tickets error:', error)
        this.error = '连接服务器失败'
        this.userTickets = []
      } finally {
        this.loading = false
      }
    },
    // 选中机票
    selectTicket(ticket) {
      this.selectedTicket = ticket
    },
    // 显示退票对话框
    showRefundDialog() {
      if (!this.selectedTicket) return
      
      console.log('Selected ticket data:', this.selectedTicket)
      console.log('Available fields:', Object.keys(this.selectedTicket))
      
      this.refundDialog = {
        show: true,
        orderId: this.selectedTicket.orderId || this.selectedTicket.id || this.selectedTicket.orderId,
        flightNumber: this.selectedTicket.flightNumber,
        route: `${this.selectedTicket.departureLocation} → ${this.selectedTicket.arrivalLocation}`,
        price: this.selectedTicket.price
      }
    },
    hideRefundDialog() {
      this.refundDialog.show = false
    },
    async confirmRefund() {
      if (!this.selectedTicket) return
      
      this.refunding = true
      
      try {
        const orderId = this.selectedTicket.orderId || this.selectedTicket.id
        console.log('Attempting to cancel order with ID:', orderId)
        
        const response = await axios.delete(`${this.API_BASE_URL}/ticket/cancel/${orderId}`)
        
        if (response.data.code === '200') {
          this.hideRefundDialog()
          this.selectedTicket = null
          await this.loadUserTickets()
        } else {
          alert(response.data.msg || '退票失败')
        }
      } catch (error) {
        console.error('Refund error:', error)
        alert('处理退票失败')
      } finally {
        this.refunding = false
      }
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
    logout() {
      localStorage.removeItem('isAuthenticated')
      localStorage.removeItem('userEmail')
      localStorage.removeItem('isAdminMode')
      this.$router.push('/')
    }
  }
}
</script>

<style scoped>
.dashboard-container {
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

.welcome-section {
  text-align: center;
  margin-bottom: 3rem;
}

.welcome-section h1 {
  color: white;
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.welcome-section p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.2rem;
}

.loading-message {
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  padding: 2rem;
  font-size: 1.1rem;
}

.error-message {
  background: rgba(255, 67, 54, 0.1);
  border: 1px solid rgba(255, 67, 54, 0.3);
  color: #ff4336;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 2rem;
}

.tickets-results h2 {
  color: #4caf50;
  margin-bottom: 1.5rem;
}

.green-text {
  color: #4caf50;
}

.flights-layout {
  display: flex;
  gap: 2rem;
  align-items: flex-start;
}

.flights-list {
  flex: 1;
  max-width: 550px;
}

.flight-card {
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 1.5rem;
  margin-bottom: 1rem;
  transition: all 0.3s ease;
  cursor: pointer;
}

.flight-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  border-color: rgba(255, 255, 255, 0.2);
}

.flight-card.active {
  border-color: rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
}

.flight-details-panel {
  flex: 1;
  position: sticky;
  top: 2rem;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 2rem;
  max-width: 400px;
  min-height: 300px;
}

.details-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.details-header h3 {
  color: #4caf50;
  margin: 0;
}

.close-details {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.5rem;
  cursor: pointer;
  transition: color 0.3s ease;
}

.close-details:hover {
  color: white;
}

.details-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.detail-item label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  font-weight: 500;
}

.detail-item span {
  color: white;
  font-size: 1rem;
}

.price-highlight {
  color: #4caf50;
  font-size: 1.2rem;
  font-weight: 700;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  display: inline-block;
}

.status-badge.confirmed {
  background: rgba(76, 175, 80, 0.2);
  color: #4caf50;
}

.flight-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.flight-number {
  color: #4caf50;
  font-family: monospace;
  font-size: 1.1rem;
  font-weight: 600;
}

.flight-price {
  color: #4caf50;
  font-size: 1.2rem;
  font-weight: 700;
}

.flight-route {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.location {
  text-align: center;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.location .city {
  color: white;
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  text-align: center;
}

.location .time {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  text-align: center;
}

.next-day-indicator {
  color: #4caf50;
  font-size: 0.8rem;
  font-weight: 600;
  background: rgba(76, 175, 80, 0.1);
  padding: 0.1rem 0.3rem;
  border-radius: 4px;
}

.arrow {
  color: rgba(255, 255, 255, 0.5);
  font-size: 1.5rem;
  margin: 0 1rem;
}

.no-results {
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  padding: 3rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.link {
  color: #4caf50;
  text-decoration: none;
  font-weight: 600;
}

.link:hover {
  text-decoration: underline;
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
  
  .flights-layout {
    flex-direction: column;
  }
  
  .flights-list {
    max-width: 100%;
  }
  
  .flight-details-panel {
    position: static;
    max-width: 100%;
  }
  
  .flight-route {
    flex-direction: column;
    gap: 1rem;
  }
  
  .arrow {
    transform: rotate(90deg);
    margin: 0;
  }
}

/* Refund Button Styles */
.refund-btn {
  background: rgba(255, 67, 54, 0.8);
  color: white;
  border: none;
  padding: 1rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  font-size: 1rem;
  margin-top: 1rem;
  width: 100%;
}

.refund-btn:hover:not(:disabled) {
  background: rgba(255, 67, 54, 1);
  transform: translateY(-1px);
}

.refund-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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

.refund-summary {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.summary-item:last-child {
  margin-bottom: 0;
}

.summary-item label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  font-weight: 500;
}

.summary-item span {
  color: white;
  font-size: 0.9rem;
  font-weight: 600;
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

.confirm-refund-btn {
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

.confirm-refund-btn:hover:not(:disabled) {
  background: rgba(255, 67, 54, 1);
}

.confirm-refund-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Password Dialog Styles */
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
</style>
