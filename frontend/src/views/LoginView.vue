<template>
  <div class="login-page">
    <!-- Left panel — branding -->
    <div class="login-left">
      <div class="brand">
        <div class="brand-icon">
          <v-icon color="white" size="28">mdi-file-document-multiple</v-icon>
        </div>
        <div>
          <div class="brand-name">DocuAnalyze</div>
          <div class="brand-tag">Document Processing Platform</div>
        </div>
      </div>

      <div class="hero-content">
        <h1 class="hero-title">Procesa documentos inteligentemente</h1>
        <p class="hero-sub">Extrae, mapea y analiza datos de tus PDFs de manera automática y eficiente.</p>
      </div>

      <div class="features">
        <div class="feature" v-for="f in features" :key="f.icon">
          <div class="feature-icon">
            <v-icon color="#93c5fd" size="18">{{ f.icon }}</v-icon>
          </div>
          <span>{{ f.label }}</span>
        </div>
      </div>
    </div>

    <!-- Right panel — form -->
    <div class="login-right">
      <div class="login-card">
        <div class="login-card-header">
          <h2 class="card-title">Iniciar Sesión</h2>
          <p class="card-sub">Ingresa a tu cuenta para continuar</p>
        </div>

        <form @submit.prevent="handleLogin" class="login-form">
          <div class="form-group">
            <label class="form-label">Email</label>
            <div class="input-wrapper" :class="{ 'input-wrapper--focus': emailFocus, 'input-wrapper--error': emailError }">
              <v-icon size="18" color="#94a3b8" class="input-icon">mdi-email-outline</v-icon>
              <input
                v-model="email"
                type="email"
                placeholder="admin@example.com"
                class="form-input"
                @focus="emailFocus = true; emailError = ''"
                @blur="emailFocus = false"
                required
              />
            </div>
            <span v-if="emailError" class="field-error">{{ emailError }}</span>
          </div>

          <div class="form-group">
            <label class="form-label">Contraseña</label>
            <div class="input-wrapper" :class="{ 'input-wrapper--focus': passFocus, 'input-wrapper--error': passError }">
              <v-icon size="18" color="#94a3b8" class="input-icon">mdi-lock-outline</v-icon>
              <input
                v-model="password"
                :type="showPass ? 'text' : 'password'"
                placeholder="••••••••"
                class="form-input"
                @focus="passFocus = true; passError = ''"
                @blur="passFocus = false"
                required
              />
              <button type="button" class="eye-btn" @click="showPass = !showPass">
                <v-icon size="18" color="#94a3b8">{{ showPass ? 'mdi-eye-off-outline' : 'mdi-eye-outline' }}</v-icon>
              </button>
            </div>
            <span v-if="passError" class="field-error">{{ passError }}</span>
          </div>

          <div v-if="error" class="error-alert">
            <v-icon size="16" color="#dc2626">mdi-alert-circle</v-icon>
            <span>{{ error }}</span>
          </div>

          <button class="btn-login" type="submit" :disabled="loading">
            <span v-if="!loading">Iniciar Sesión</span>
            <span v-else class="loading-dots">
              <span></span><span></span><span></span>
            </span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore } from '../stores/auth';

const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);
const showPass = ref(false);
const emailFocus = ref(false);
const passFocus = ref(false);
const emailError = ref('');
const passError = ref('');

const features = [
  { icon: 'mdi-lightning-bolt', label: 'Procesamiento ETL automático' },
  { icon: 'mdi-shield-check', label: 'Autenticación JWT segura' },
  { icon: 'mdi-chart-bar', label: 'Analítica en tiempo real' },
  { icon: 'mdi-cloud-upload', label: 'Carga masiva de PDFs' },
];

const handleLogin = async () => {
  error.value = '';
  emailError.value = '';
  passError.value = '';

  if (!email.value || !/.+@.+\..+/.test(email.value)) {
    emailError.value = 'Ingresa un email válido';
    return;
  }
  if (password.value.length < 6) {
    passError.value = 'Mínimo 6 caracteres';
    return;
  }

  loading.value = true;
  try {
    await authStore.login(email.value, password.value);
  } catch (err: any) {
    error.value = err.message || 'Credenciales incorrectas. Intenta nuevamente.';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
}

/* ── Left panel ── */
.login-left {
  display: none;
  width: 44%;
  background: linear-gradient(145deg, #0f172a 0%, #1e3a8a 60%, #1d4ed8 100%);
  padding: 48px 52px;
  flex-direction: column;
  gap: 48px;
  position: relative;
  overflow: hidden;
}

@media (min-width: 900px) {
  .login-left { display: flex; }
}

/* Decorative circles */
.login-left::before,
.login-left::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.04);
}

.login-left::before {
  width: 420px;
  height: 420px;
  top: -120px;
  right: -140px;
}

.login-left::after {
  width: 280px;
  height: 280px;
  bottom: -80px;
  left: -80px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 14px;
  position: relative;
  z-index: 1;
}

.brand-icon {
  width: 46px;
  height: 46px;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.brand-name {
  font-size: 18px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.02em;
}

.brand-tag {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin-top: 2px;
}

.hero-content { position: relative; z-index: 1; }

.hero-title {
  font-size: 32px;
  font-weight: 800;
  color: #fff;
  line-height: 1.2;
  letter-spacing: -0.03em;
  margin: 0 0 16px;
}

.hero-sub {
  font-size: 15px;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.6;
  margin: 0;
}

.features {
  display: flex;
  flex-direction: column;
  gap: 14px;
  position: relative;
  z-index: 1;
}

.feature {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.75);
}

.feature-icon {
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* ── Right panel ── */
.login-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
  padding: 32px 20px;
}

.login-card {
  width: 100%;
  max-width: 400px;
  background: #fff;
  border-radius: 24px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
  padding: 36px;
}

.login-card-header { margin-bottom: 28px; }

.card-title {
  font-size: 24px;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.03em;
  margin: 0 0 6px;
}

.card-sub { font-size: 14px; color: #94a3b8; margin: 0; }

/* Form */
.login-form { display: flex; flex-direction: column; gap: 18px; }

.form-group { display: flex; flex-direction: column; gap: 7px; }

.form-label {
  font-size: 12.5px;
  font-weight: 600;
  color: #475569;
}

.input-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 0 14px;
  height: 46px;
  background: #f8fafc;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.input-wrapper--focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  background: #fff;
}

.input-wrapper--error {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.08);
}

.form-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  font-size: 14px;
  color: #0f172a;
}

.form-input::placeholder { color: #cbd5e1; }

.eye-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 0;
  opacity: 0.7;
  transition: opacity 0.15s;
}
.eye-btn:hover { opacity: 1; }

.field-error { font-size: 11.5px; color: #ef4444; font-weight: 500; }

.error-alert {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fff1f2;
  border: 1px solid #fca5a5;
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 13px;
  color: #991b1b;
}

.btn-login {
  width: 100%;
  height: 48px;
  background: #2563eb;
  color: #fff;
  font-size: 14.5px;
  font-weight: 700;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  margin-top: 4px;
  transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
  box-shadow: 0 3px 12px rgba(37, 99, 235, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-login:hover { background: #1d4ed8; box-shadow: 0 5px 16px rgba(37, 99, 235, 0.45); }
.btn-login:active { transform: scale(0.99); }
.btn-login:disabled { opacity: 0.7; cursor: not-allowed; }

/* Loading dots */
.loading-dots { display: flex; gap: 5px; align-items: center; }
.loading-dots span {
  width: 6px;
  height: 6px;
  background: rgba(255,255,255,0.8);
  border-radius: 50%;
  animation: bounce 1.2s infinite ease-in-out;
}
.loading-dots span:nth-child(2) { animation-delay: 0.2s; }
.loading-dots span:nth-child(3) { animation-delay: 0.4s; }

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0.7); opacity: 0.5; }
  40% { transform: scale(1); opacity: 1; }
}

/* ════════════════════════════════════════
   MOBILE — full-screen gradient + floating card
   ════════════════════════════════════════ */
@media (max-width: 900px) {

  /* Full page becomes the gradient */
  .login-page {
    flex-direction: column;
    align-items: stretch;
    background: linear-gradient(155deg, #0f172a 0%, #1e3a8a 55%, #2563eb 100%);
    min-height: 100vh;
    position: relative;
  }

  /* ── Brand strip (top gradient section) ── */
  .login-left {
    display: flex !important;       /* override the display:none set at desktop */
    flex: none;
    width: 100%;
    background: transparent;        /* let the page gradient show through */
    padding: 52px 28px 100px;       /* extra bottom padding — card overlaps here */
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 16px;
    position: relative;
    z-index: 1;
  }

  /* Show hero text on mobile */
  .hero-content {
    display: block;
    text-align: center;
  }

  .hero-title {
    font-size: 24px;
    margin-bottom: 10px;
  }

  .hero-sub {
    font-size: 14px;
    opacity: 0.75;
  }

  .features { display: none; }

  /* brand row: center icon + text */
  .brand {
    flex-direction: column;
    align-items: center;
    gap: 10px;
    margin-bottom: 4px;
  }

  .brand-icon {
    width: 54px;
    height: 54px;
    border-radius: 16px;
  }

  .brand-name {
    font-size: 22px;
    text-align: center;
  }

  .brand-tag {
    text-align: center;
    font-size: 12px;
  }

  /* ── Floating form card ── */
  .login-right {
    flex: none;
    width: 100%;
    padding: 0 16px 40px;
    margin-top: -60px;              /* pull card up to overlap the gradient */
    position: relative;
    z-index: 2;                     /* above the gradient layer */
    background: transparent;
    display: flex;
    justify-content: center;
  }

  .login-card {
    width: 100%;
    max-width: 440px;
    border-radius: 24px;
    box-shadow: 0 8px 40px rgba(0, 0, 0, 0.20);
    border: none;
    padding: 32px 24px;
  }
}

/* extra-small phones */
@media (max-width: 480px) {
  .login-left {
    padding: 44px 20px 90px;
  }
  .brand-name  { font-size: 20px; }
  .hero-title  { font-size: 21px; }
  .login-card  { padding: 28px 20px; border-radius: 20px; }
  .card-title  { font-size: 20px; }
}
</style>
