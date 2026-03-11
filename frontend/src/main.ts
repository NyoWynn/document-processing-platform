import { createApp } from 'vue'
import { createPinia } from 'pinia'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'

import App from './App.vue'
import router from './router'

// Read persisted preference before app boot
const isDark = (() => {
  try {
    return JSON.parse(localStorage.getItem('settings_darkMode') ?? 'false') === true;
  } catch { return false; }
})();

const primaryColor = (() => {
  try {
    return JSON.parse(localStorage.getItem('settings_primaryColor') ?? '"#2563eb"') as string;
  } catch { return '#2563eb'; }
})();

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: isDark ? 'dark' : 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          primary: primaryColor,
          secondary: '#7c3aed',
          accent: '#ec4899',
          error: '#ef4444',
          warning: '#f59e0b',
          info: '#3b82f6',
          success: '#10b981',
          background: '#f8fafc',
          surface: '#ffffff',
        },
      },
      dark: {
        dark: true,
        colors: {
          primary: primaryColor,
          secondary: '#8b5cf6',
          accent: '#ec4899',
          error: '#ef4444',
          warning: '#f59e0b',
          info: '#3b82f6',
          success: '#10b981',
          background: '#0f172a',
          surface: '#1e293b',
          'surface-variant': '#334155',
          'on-surface': '#f1f5f9',
          'on-primary': '#ffffff',
        },
      },
    },
  },
})

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(vuetify)

app.mount('#app')
