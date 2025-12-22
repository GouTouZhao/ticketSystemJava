<template>
  <div class="flight-management-container">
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
        <h1>航班管理</h1>
        <p>添加和管理航班信息</p>
      </div>

      <div class="add-flight-section">
        <h2>添加新航班</h2>
        <form @submit.prevent="addFlight" class="flight-form">
          <div class="form-row">
            <div class="form-group">
              <label for="flightNumber">航班号</label>
              <input 
                v-model="flightForm.flightNumber" 
                type="text" 
                id="flightNumber"
                placeholder="例如：CA1234"
                required
              >
            </div>
            <div class="form-group">
              <label for="departureLocation">出发地</label>
              <input 
                v-model="flightForm.departureLocation" 
                type="text" 
                id="departureLocation"
                placeholder="例如：北京"
                required
              >
            </div>
            <div class="form-group">
              <label for="arrivalLocation">目的地</label>
              <input 
                v-model="flightForm.arrivalLocation" 
                type="text" 
                id="arrivalLocation"
                placeholder="例如：上海"
                required
              >
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="departureDate">出发日期</label>
              <input 
                v-model="flightForm.departureDate" 
                type="text" 
                id="departureDate"
                placeholder="年/月/日  例:2025/02/09"
                pattern="[0-9]{4}/[0-9]{2}/[0-9]{2}"
                title="请输入年/月/日格式，例如：2025/12/25"
                required
              >
            </div>
            <div class="form-group">
              <label for="arrivalDate">到达日期</label>
              <input 
                v-model="flightForm.arrivalDate" 
                type="text" 
                id="arrivalDate"
                placeholder="年/月/日  例:2025/02/09"
                pattern="[0-9]{4}/[0-9]{2}/[0-9]{2}"
                title="请输入年/月/日格式，例如：2025/12/25"
                required
              >
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="departureTime">出发时间</label>
              <input 
                v-model="flightForm.departureTime" 
                type="time" 
                id="departureTime"
                required
              >
            </div>
            <div class="form-group">
              <label for="arrivalTime">到达时间</label>
              <input 
                v-model="flightForm.arrivalTime" 
                type="time" 
                id="arrivalTime"
                required
              >
            </div>
            <div class="form-group">
              <label for="price">价格</label>
              <input 
                v-model="flightForm.price" 
                type="number" 
                id="price"
                placeholder="例如：1200"
                min="0"
                required
              >
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="remainingSeats">余票数量</label>
              <input 
                v-model="flightForm.remainingSeats" 
                type="number" 
                id="remainingSeats"
                placeholder="例如：50"
                min="0"
                required
              >
            </div>
          </div>
          <button type="submit" class="add-btn" :disabled="adding">
            {{ adding ? '正在添加...' : '添加航班' }}
          </button>
        </form>
      </div>

      <div v-if="successMessage" class="success-message">
        {{ successMessage }}
      </div>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>
    </main>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'FlightManagementView', // 航班管理页面组件
  data() {
    return {
      userEmail: '', // 用户邮箱
      isAdminMode: false, // 是否为管理员模式
      adding: false, // 是否正在添加航班
      successMessage: '', // 成功消息
      error: null, // 错误信息
      flightForm: { // 航班表单数据
        flightNumber: '',
        departureLocation: '',
        arrivalLocation: '',
        departureDate: '2025/02/09',
        departureTime: '08:00',
        arrivalDate: '2025/02/09',
        arrivalTime: '10:30',
        price: 1200,
        remainingSeats: 50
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
        // 切换到管理员模式 - 需要密码验证
        const password = prompt('请输入管理员密码：')
        if (!password) return
        
        try {
          const response = await axios.post(`${this.API_BASE_URL}/admin/login`, {
            id: 'admin',
            password: password
          })
          
          if (response.data.code === '200') {
            this.isAdminMode = true
            localStorage.setItem('isAdminMode', 'true')
            this.$router.push('/admin-dashboard')
          } else {
            alert('密码错误，无法切换到管理员模式')
          }
        } catch (error) {
          console.error('Admin login error:', error)
          alert('验证失败，请稍后重试')
        }
      } else {
        // 切换到用户模式
        this.isAdminMode = false
        localStorage.setItem('isAdminMode', 'false')
        this.$router.push('/dashboard')
      }
    },
    // 添加航班
    async addFlight() {
      if (!this.isAdminMode) {
        this.error = '需要管理员权限才能添加航班'
        return
      }

      this.adding = true
      this.error = null
      this.successMessage = ''

      try {
        // 将日期从年/月/日格式转换为YYYY-MM-DD格式用于API
        let formattedDepartureDate = this.flightForm.departureDate
        let formattedArrivalDate = this.flightForm.arrivalDate
        
        if (formattedDepartureDate && formattedDepartureDate.includes('/')) {
          const parts = formattedDepartureDate.split('/')
          if (parts.length === 3) {
            formattedDepartureDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
          }
        }
        
        if (formattedArrivalDate && formattedArrivalDate.includes('/')) {
          const parts = formattedArrivalDate.split('/')
          if (parts.length === 3) {
            formattedArrivalDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
          }
        }

        const flightData = {
          ...this.flightForm,
          departureDate: formattedDepartureDate,
          arrivalDate: formattedArrivalDate
        }

        const response = await axios.post(`${this.API_BASE_URL}/admin/flight/add`, flightData)
        
        if (response.data.code === '200') {
          this.successMessage = '航班添加成功！'
          this.resetForm()
        } else {
          this.error = response.data.msg || '添加航班失败'
        }
      } catch (error) {
        console.error('Add flight error:', error)
        this.error = '添加航班失败，请稍后重试'
      } finally {
        this.adding = false
      }
    },
    // 重置表单
    resetForm() {
      this.flightForm = {
        flightNumber: '',
        departureLocation: '',
        arrivalLocation: '',
        departureDate: '2025/02/09',
        departureTime: '08:00',
        arrivalDate: '2025/02/09',
        arrivalTime: '10:30',
        price: 1200,
        remainingSeats: 50
      }
    }
  }
}
</script>

<style scoped>
.flight-management-container {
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
  max-width: 1200px;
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

.add-flight-section {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
}

.add-flight-section h2 {
  color: white;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
}

.flight-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.form-group input {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.form-group input:focus {
  outline: none;
  border-color: rgba(76, 175, 80, 0.6);
  background: rgba(255, 255, 255, 0.15);
}

.form-group input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.add-btn {
  background: rgba(76, 175, 80, 0.8);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  font-size: 1rem;
  align-self: flex-start;
}

.add-btn:hover:not(:disabled) {
  background: rgba(76, 175, 80, 1);
  transform: translateY(-1px);
}

.add-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.success-message {
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.3);
  color: #22c55e;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 2rem;
}

.error-message {
  background: rgba(255, 67, 54, 0.1);
  border: 1px solid rgba(255, 67, 54, 0.3);
  color: #ff4336;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 2rem;
}
</style>
