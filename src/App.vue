<template>
  <div class="app-container">
    <div class="login-card">
      <div class="card-header">
        <h2>{{ isSignIn ? 'Sign In' : 'Sign Up' }}</h2>
      </div>
      
      <form @submit.prevent="handleSubmit" class="login-form">
        <div class="form-group">
          <input
            v-model="email"
            type="email"
            placeholder="Email"
            class="form-input"
            required
          />
        </div>
        
        <div class="form-group">
          <input
            v-model="password"
            type="password"
            placeholder="Password"
            class="form-input"
            required
          />
        </div>
        
        <div v-if="!isSignIn" class="form-group">
          <input
            v-model="confirmPassword"
            type="password"
            placeholder="Confirm Password"
            class="form-input"
            required
          />
        </div>
        
        <button type="submit" class="submit-btn">
          {{ isSignIn ? 'Sign In' : 'Sign Up' }}
        </button>
      </form>
      
      <div class="switch-mode">
        <span>{{ isSignIn ? "Don't have an account?" : "Already have an account?" }}</span>
        <button @click="toggleMode" class="switch-btn">
          {{ isSignIn ? 'Sign Up' : 'Sign In' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      email: '',
      password: '',
      confirmPassword: '',
      isSignIn: true
    }
  },
  methods: {
    handleSubmit() {
      if (!this.isSignIn && this.password !== this.confirmPassword) {
        alert('Passwords do not match!')
        return
      }
      
      console.log('Form submitted:', {
        email: this.email,
        password: this.password,
        mode: this.isSignIn ? 'signin' : 'signup'
      })
      
      // Handle authentication logic here
      alert(`${this.isSignIn ? 'Sign In' : 'Sign Up'} successful!`)
    },
    toggleMode() {
      this.isSignIn = !this.isSignIn
      this.clearForm()
    },
    clearForm() {
      this.email = ''
      this.password = ''
      this.confirmPassword = ''
    }
  }
}
</script>

<style>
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
