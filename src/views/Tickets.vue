<template>
  <div class="tickets-container">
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
      <div class="search-form">
        <div class="form-row">
          <div class="form-group">
            <label for="departureLocation">出发地</label>
            <input 
              v-model="searchForm.departureLocation" 
              type="text" 
              id="departureLocation" 
              placeholder="例如：北京"
              required
            >
          </div>
          <div class="form-group">
            <label for="arrivalLocation">目的地</label>
            <input 
              v-model="searchForm.arrivalLocation" 
              type="text" 
              id="arrivalLocation" 
              placeholder="例如：上海"
              required
            >
          </div>
          <div class="form-group">
            <label for="departureDate">出发日期</label>
            <input 
              v-model="searchForm.departureDate" 
              type="text" 
              id="departureDate"
              placeholder="年/月/日  例:2025/02/09"
              pattern="[0-9]{4}/[0-9]{2}/[0-9]{2}"
              title="请输入年/月/日格式，例如：2025/12/25"
              required
            >
          </div>
        </div>
        <button @click="searchFlights" class="search-btn" :disabled="loading">
          {{ loading ? '正在搜索...' : '搜索航班' }}
        </button>
      </div>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <div v-if="flights.length > 0" class="flights-results">
        <h2>搜索结果 (找到 {{ flights.length }} 个航班)</h2>
        <div class="flights-layout">
          <div class="flights-list">
            <div 
              class="flight-card" 
              v-for="flight in flights" 
              :key="flight.flightNumber"
              :class="{ active: selectedFlight?.flightNumber === flight.flightNumber }"
              @click="selectFlight(flight)"
            >
              <div class="flight-header">
                <span class="flight-number">{{ flight.flightNumber }}</span>
                <div class="flight-info">
                  <span class="remaining-seats">余票: {{ flight.remainingSeats || 0 }}张</span>
                  <span class="flight-price">¥{{ flight.price }}</span>
                </div>
              </div>
              <div class="flight-route">
                <div class="location">
                  <div class="city">{{ flight.departureLocation }}</div>
                  <div class="time">{{ flight.departureTime }}</div>
                </div>
                <div class="arrow">→</div>
                <div class="location">
                  <div class="city">{{ flight.arrivalLocation }}</div>
                  <div class="time">
                    {{ flight.arrivalTime }}
                    <span v-if="flight.arrivalNextDay" class="next-day-indicator">+1</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="flight-details-panel" v-if="selectedFlight">
            <div class="details-header">
              <h3>航班详情</h3>
              <button @click="selectedFlight = null" class="close-details">&times;</button>
            </div>
            <div class="details-content">
              <div class="detail-item">
                <label>航班号：</label>
                <span>{{ selectedFlight.flightNumber }}</span>
              </div>
              <div class="detail-item">
                <label>航线：</label>
                <span>{{ selectedFlight.departureLocation }} → {{ selectedFlight.arrivalLocation }}</span>
              </div>
              <div class="detail-item">
                <label>出发：</label>
                <span>{{ selectedFlight.departureDate }} {{ selectedFlight.departureTime }}</span>
              </div>
              <div class="detail-item">
                <label>到达：</label>
                <span>{{ selectedFlight.arrivalDate }} {{ selectedFlight.arrivalTime }}<span v-if="selectedFlight.arrivalNextDay" class="next-day-indicator"> +1</span></span>
              </div>
              <div class="detail-item">
                <label>价格：</label>
                <span class="price-highlight">¥{{ selectedFlight.price }}</span>
              </div>
              <div class="detail-item">
                <label>余票：</label>
                <span class="seats-info">{{ selectedFlight.remainingSeats || 0 }}张</span>
              </div>
              <button @click="buyTicket" class="buy-btn" :disabled="buying">
                {{ buying ? '正在处理...' : '购买机票' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="!loading && hasSearched" class="no-results">
        未找到符合条件航班。
      </div>
    </main>
    <div v-if="toast.show" :class="['toast', toast.type]">
      <div class="toast-content">
        <span class="toast-message">{{ toast.message }}</span>
        <button @click="hideToast" class="toast-close">×</button>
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
  name: 'TicketsView', // 机票查询页面组件
  data() {
    return {
      userEmail: '', // 用户邮箱
      isAdminMode: false, // 是否为管理员模式
      searchForm: { // 搜索表单数据
        departureLocation: '', // 出发地
        arrivalLocation: '', // 目的地
        departureDate: '' // 出发日期
      },
      flights: [], // 航班列表
      loading: false, // 是否正在加载
      error: null, // 错误信息
      hasSearched: false, // 是否已经搜索
      selectedFlight: null, // 选中的航班
      buying: false, // 是否正在购买
      toast: { // 提示信息
        show: false,
        message: '',
        type: 'success'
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
    let toastTimer = null
    return {
      API_BASE_URL,
      toastTimer
    }
  },
  mounted() {
    this.userEmail = localStorage.getItem('userEmail') || 'User'
    this.isAdminMode = localStorage.getItem('isAdminMode') === 'true'
  },
  methods: {
    // 退出登录
    logout() {
      localStorage.removeItem('isAuthenticated')
      localStorage.removeItem('userEmail')
      this.$router.push('/')
    },
    // 选中航班
    selectFlight(flight) {
      this.selectedFlight = flight
    },
    // 购买机票
    async buyTicket() {
      if (!this.selectedFlight) return
      
      this.buying = true
      
      try {
        const userEmail = localStorage.getItem('userEmail')
        if (!userEmail) {
          this.showToast('请先登录', 'error')
          this.$router.push('/')
          return
        }

        const response = await axios.post(
          `${this.API_BASE_URL}/ticket/buy/${this.selectedFlight.flightNumber}?userId=${userEmail}`
        )
        
        if (response.data.code === '200') {
          this.showToast('机票购买成功！', 'success')
          this.selectedFlight = null
        } else {
          this.showToast(response.data.msg || '购买失败', 'error')
        }
      } catch (error) {
        console.error('Purchase error:', error)
        this.showToast('购买机票失败', 'error')
      } finally {
        this.buying = false
      }
    },
    // 搜索航班
    async searchFlights() {
      if (!this.searchForm.departureLocation || !this.searchForm.arrivalLocation || !this.searchForm.departureDate) {
        this.error = '请填写所有搜索字段'
        return
      }

      this.loading = true
      this.error = null
      this.hasSearched = true
      this.selectedFlight = null

      try {
        // 将日期从年/月/日格式转换为YYYY-MM-DD格式用于API
        let formattedDate = this.searchForm.departureDate
        if (formattedDate && formattedDate.includes('/')) {
          const parts = formattedDate.split('/')
          if (parts.length === 3) {
            formattedDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
          }
        }

        const params = new URLSearchParams({
          departureLocation: this.searchForm.departureLocation,
          arrivalLocation: this.searchForm.arrivalLocation,
          departureDate: formattedDate
        })

        const response = await axios.get(`${this.API_BASE_URL}/ticket/search?${params}`)
        
        if (response.data.code === '200') {
          this.flights = response.data.data || []
        } else {
          this.error = response.data.msg || '搜索失败'
          this.flights = []
        }
      } catch (error) {
        console.error('Search error:', error)
        this.error = '连接服务器失败'
        this.flights = []
      } finally {
        this.loading = false
      }
    },
    showToast(message, type = 'success') {
      // 清除任何现有的定时器
      if (this.toastTimer) {
        clearTimeout(this.toastTimer)
      }
      
      this.toast = {
        show: true,
        message,
        type
      }
      
      this.toastTimer = setTimeout(() => {
        this.hideToast()
      }, 4000)
    },
    hideToast() {
      this.toast.show = false
      if (this.toastTimer) {
        clearTimeout(this.toastTimer)
        this.toastTimer = null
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
    }
  }
}
</script>

<style scoped>
.tickets-container {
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

.tickets-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.tickets-header h1 {
  color: white;
  margin: 0;
}

.search-form {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  color: white;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.form-group input {
  padding: 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  backdrop-filter: blur(10px);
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

.search-btn {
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

.search-btn:hover:not(:disabled) {
  background: rgba(76, 175, 80, 1);
  transform: translateY(-1px);
}

.search-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-message {
  background: rgba(255, 67, 54, 0.1);
  border: 1px solid rgba(255, 67, 54, 0.3);
  color: #ff4336;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 2rem;
}

.flights-results h2 {
  color: white;
  margin-bottom: 1.5rem;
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
  background: rgba(255, 255, 255, 0.08);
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
  border-color: rgba(76, 175, 80, 0.3);
}

.flight-card.active {
  border-color: rgba(76, 175, 80, 0.6);
  background: rgba(76, 175, 80, 0.1);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(76, 175, 80, 0.2);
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
  max-width: 420px;
  min-height: 350px;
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
  color: white;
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

.buy-btn {
  background: rgba(76, 175, 80, 0.8);
  color: white;
  border: none;
  padding: 1rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  font-size: 1rem;
  margin-top: 1rem;
}

.buy-btn:hover:not(:disabled) {
  background: rgba(76, 175, 80, 1);
  transform: translateY(-1px);
}

.buy-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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

.flight-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.flight-number {
  color: rgba(255, 255, 255, 0.9);
  font-family: monospace;
  font-size: 1.1rem;
  font-weight: 600;
}

.flight-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
}

.remaining-seats {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.85rem;
  font-weight: 500;
}

.flight-price {
  color: #4caf50;
  font-size: 1.2rem;
  font-weight: 700;
}

.seats-info {
  color: #ff9800;
  font-weight: 600;
  font-size: 1.1rem;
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

@media (max-width: 768px) {
  .navbar {
    flex-direction: column;
    gap: 1rem;
  }
  
  .nav-menu {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .tickets-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .form-row {
    grid-template-columns: 1fr;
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
</style>
