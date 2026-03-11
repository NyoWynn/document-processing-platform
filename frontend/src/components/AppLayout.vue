<template>
  <v-app :class="{ 'app--dark': settings.darkMode }">
    <!-- Responsive Sidebar -->
    <v-navigation-drawer
      v-model="drawerOpen"
      :permanent="!isMobile"
      :temporary="isMobile"
      :width="240"
      color="#0f172a"
      class="sidebar"
      theme="dark"
    >

      <!-- Logo -->
      <div class="sidebar-logo px-5 py-5">
        <div class="logo-icon mb-2">
          <v-icon color="#2563eb" size="22">mdi-file-document-multiple</v-icon>
        </div>
        <span class="logo-title">Document Processing</span>
        <span class="logo-subtitle">&amp; Analytics Platform</span>
      </div>

      <!-- Nav -->
      <v-list class="px-3 py-2" nav :density="navDensity">
        <v-list-item
          v-for="item in navItems"
          :key="item.label"
          :to="item.route ? { name: item.route } : undefined"
          :prepend-icon="item.icon"
          :title="item.label"
          rounded="lg"
          class="nav-item mb-1"
          :class="{ 'nav-item--disabled': !item.route }"
          active-class="nav-item--active"
        ></v-list-item>
      </v-list>

      <!-- Bottom user -->
      <template #append>
        <div class="sidebar-user px-4 py-4">
          <div class="d-flex align-center gap-3">
            <div class="user-initials-sm">{{ initials }}</div>
            <div class="flex-1" style="min-width:0">
              <div class="user-email">{{ displayName }}</div>
              <div class="user-role">{{ authStore.user?.role ?? 'ADMIN' }}</div>
            </div>
            <v-btn icon="mdi-logout" variant="text" size="small" class="logout-btn" @click="authStore.logout()"></v-btn>
          </div>
        </div>
      </template>
    </v-navigation-drawer>

    <!-- Main -->
    <v-main :class="['main-content', settings.darkMode ? 'main-content--dark' : 'main-content--light']">
      <!-- Top Header -->
      <div class="top-header">
        <!-- Hamburger on mobile -->
        <button v-if="isMobile" class="hamburger-btn" @click="drawerOpen = !drawerOpen" aria-label="Menu">
          <v-icon size="22" :color="settings.darkMode ? '#e2e8f0' : '#64748b'">mdi-menu</v-icon>
        </button>
        <!-- Global Search -->
        <div class="search-wrapper" ref="searchWrap">
          <v-icon size="17" color="#94a3b8">mdi-magnify</v-icon>
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="settings.t('search_placeholder')"
            class="search-input"
            @focus="searchFocused = true"
            @blur="hideSearchDropdown"
            @keydown.enter="navigateTop"
            @keydown.escape="searchFocused = false; searchQuery = ''"
          />
          <kbd v-if="!searchQuery" class="search-kbd">Ctrl+K</kbd>

          <!-- Dropdown -->
          <div v-if="searchFocused && searchResults.length" class="search-dropdown">
            <div
              v-for="res in searchResults"
              :key="res.route"
              class="search-result"
              @mousedown.prevent="navigateTo(res.route)"
            >
              <v-icon size="16" :color="res.color">{{ res.icon }}</v-icon>
              <div class="result-body">
                <div class="result-label">{{ res.label }}</div>
                <div class="result-hint">{{ res.hint }}</div>
              </div>
              <v-icon size="14" color="#cbd5e1">mdi-arrow-right</v-icon>
            </div>
          </div>
        </div>

        <!-- Right -->
        <div class="header-right">
          <!-- Bell -->
          <button class="icon-btn" title="Notificaciones">
            <v-icon size="19" color="#64748b">mdi-bell-outline</v-icon>
            <span class="notif-dot"></span>
          </button>

          <div class="divider-v"></div>

          <!-- User dropdown -->
          <div class="user-menu-wrap" ref="userMenuRef">
            <button class="user-info-btn" @click="userMenuOpen = !userMenuOpen">
              <div class="header-avatar">{{ initials }}</div>
              <div class="user-text d-none d-sm-block">
                <div class="user-name-sm">{{ displayName }}</div>
                <div class="user-role-sm">{{ authStore.user?.role ?? 'ADMIN' }}</div>
              </div>
              <v-icon size="14" color="#94a3b8">{{ userMenuOpen ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
            </button>

            <!-- Dropdown -->
            <div v-if="userMenuOpen" class="user-dropdown">
              <div class="user-dropdown-header">
                <div class="ud-avatar">{{ initials }}</div>
                <div>
                  <div class="ud-name">{{ displayName }}</div>
                  <div class="ud-email">{{ authStore.user?.email }}</div>
                </div>
              </div>
              <hr class="ud-sep" />
              <button class="ud-item" @click="navigateTo('settings'); userMenuOpen = false">
                <v-icon size="16">mdi-account-circle-outline</v-icon>
                Mi perfil
              </button>
              <button class="ud-item" @click="navigateTo('settings'); userMenuOpen = false">
                <v-icon size="16">mdi-cog-outline</v-icon>
                Configuración
              </button>
              <hr class="ud-sep" />
              <button class="ud-item ud-item--danger" @click="authStore.logout()">
                <v-icon size="16">mdi-logout</v-icon>
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Page -->
      <div class="page-wrapper">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useSettingsStore } from '../stores/settings';
import { useDisplay } from 'vuetify';

const settings = useSettingsStore();
const authStore = useAuthStore();
const router = useRouter();
const { mobile: isMobile } = useDisplay();
const drawerOpen = ref(true); // desktop default open

// ── Nav items — use computed array so labels are plain strings ──
const navItems = computed(() => [
  { route: 'upload',    label: settings.t('dashboard'),  icon: 'mdi-view-dashboard-outline' },
  { route: 'records',   label: settings.t('records'),    icon: 'mdi-table-large' },
  { route: 'analytics', label: settings.t('analytics'),  icon: 'mdi-chart-bar' },
  { route: 'settings',  label: settings.t('settings'),   icon: 'mdi-cog-outline' },
]);

// Nav density — fixed compact (density setting removed)
const navDensity = computed(() => 'compact' as const);

// ── User info ──
const initials = computed(() => {
  const name = authStore.user?.name;
  if (!name) return authStore.user?.email?.charAt(0)?.toUpperCase() ?? '?';
  const parts = name.trim().split(' ');
  return parts.length >= 2
    ? ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase()
    : (parts[0] ?? '').substring(0, 2).toUpperCase();
});

const displayName = computed(() => authStore.user?.name || authStore.user?.email || 'Usuario');

// ── Global search ──
const searchQuery = ref('');
const searchFocused = ref(false);
const searchWrap = ref<HTMLElement | null>(null);

const allNavOptions = [
  { route: 'upload',    label: 'Dashboard',  hint: 'Carga de documentos PDF y ETL',     icon: 'mdi-view-dashboard-outline', color: '#2563eb', keys: ['dashboard', 'upload', 'carga', 'pdf'] },
  { route: 'records',   label: 'Registros',  hint: 'Ver y gestionar registros',          icon: 'mdi-table-large',            color: '#059669', keys: ['records', 'registros', 'tabla', 'datos'] },
  { route: 'analytics', label: 'Analytics',  hint: 'KPIs, gráficos y estadísticas',      icon: 'mdi-chart-bar',              color: '#7c3aed', keys: ['analytics', 'charts', 'kpi', 'graficos', 'estadisticas'] },
  { route: 'settings',  label: 'Settings',   hint: 'Preferencias y cuenta',             icon: 'mdi-cog-outline',            color: '#d97706', keys: ['settings', 'configuracion', 'cuenta', 'perfil', 'apariencia'] },
];

const searchResults = computed(() => {
  const q = searchQuery.value.toLowerCase().trim();
  if (!q) return allNavOptions; // show all when focused+empty
  return allNavOptions.filter((opt) =>
    opt.label.toLowerCase().includes(q) ||
    opt.hint.toLowerCase().includes(q) ||
    opt.keys.some((k) => k.includes(q))
  );
});

const navigateTo = (route: string) => {
  router.push({ name: route });
  searchQuery.value = '';
  searchFocused.value = false;
};

const navigateTop = () => {
  if (searchResults.value.length) {
    navigateTo(searchResults.value[0].route);
  }
};

const hideSearchDropdown = () => {
  setTimeout(() => { searchFocused.value = false; }, 150);
};

// Ctrl+K shortcut
const handleKeydown = (e: KeyboardEvent) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    const input = searchWrap.value?.querySelector('input') as HTMLInputElement;
    input?.focus();
    searchFocused.value = true;
  }
};

onMounted(() => document.addEventListener('keydown', handleKeydown));
onBeforeUnmount(() => document.removeEventListener('keydown', handleKeydown));

// ── User menu ──
const userMenuOpen = ref(false);
const userMenuRef = ref<HTMLElement | null>(null);

const handleClickOutside = (e: MouseEvent) => {
  if (userMenuRef.value && !userMenuRef.value.contains(e.target as Node)) {
    userMenuOpen.value = false;
  }
};

onMounted(() => document.addEventListener('click', handleClickOutside));
onBeforeUnmount(() => document.removeEventListener('click', handleClickOutside));
</script>

<style scoped>
/* ── Sidebar ── */
.sidebar { border-right: 1px solid rgba(255,255,255,0.05) !important; }

.sidebar-logo {
  border-bottom: 1px solid rgba(255,255,255,0.06);
}

.logo-icon {
  width: 36px; height: 36px;
  background: rgba(37,99,235,0.15);
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
}

.logo-title  { display: block; color: #f1f5f9; font-size: 13px; font-weight: 700; line-height: 1.3; }
.logo-subtitle { display: block; color: #3b82f6; font-size: 12px; font-weight: 500; }

.nav-item { color: #94a3b8 !important; font-size: 13.5px; font-weight: 500; transition: all 0.15s; min-height: 40px !important; }
.nav-item:hover { background: rgba(255,255,255,0.06) !important; color: #f1f5f9 !important; }
.nav-item--active { background: #2563eb !important; color: #fff !important; box-shadow: 0 4px 12px rgba(37,99,235,0.35) !important; }
.nav-item--disabled { opacity: 0.5; pointer-events: none; }
:deep(.nav-item--active .v-icon) { color: #fff !important; }
:deep(.nav-item .v-icon) { color: #64748b; }

/* User bottom */
.sidebar-user { border-top: 1px solid rgba(255,255,255,0.07); }

.user-initials-sm {
  width: 34px; height: 34px; border-radius: 10px;
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #fff; font-size: 13px; font-weight: 800;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.user-email { color: #e2e8f0; font-size: 12px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 120px; }
.user-role  { color: #475569; font-size: 10px; font-weight: 600; letter-spacing: 0.08em; }
.logout-btn { color: #475569 !important; }
.logout-btn:hover { color: #ef4444 !important; }

/* ── Main ── */
.main-content { background: #f8fafc !important; }
.main-content--light { background: #f8fafc !important; }
.main-content--dark  { background: #0f172a !important; }

/* Top Header */
.top-header {
  position: sticky; top: 0; z-index: 50;
  height: 56px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 28px;
  gap: 16px;
  transition: background 0.2s, border-color 0.2s;
}

.app--dark .top-header {
  background: #0f172a;
  border-color: #1e293b;
}

/* Search */
.search-wrapper {
  position: relative;
  display: flex; align-items: center; gap: 10px;
  flex: 1; max-width: 380px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 0 14px;
  height: 36px;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.2s;
}

.app--dark .search-wrapper {
  background: #1e293b;
  border-color: #334155;
}

.search-wrapper:focus-within {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37,99,235,0.08);
  background: #fff;
}

.app--dark .search-wrapper:focus-within {
  background: #1e293b;
}

.search-input {
  background: transparent; border: none; outline: none;
  font-size: 13px; color: #334155; flex: 1;
}
.app--dark .search-input { color: #e2e8f0; }
.search-input::placeholder { color: #94a3b8; }

.search-kbd {
  padding: 2px 7px;
  border: 1px solid #e2e8f0;
  border-radius: 5px;
  font-size: 11px;
  color: #94a3b8;
  background: #f1f5f9;
  white-space: nowrap;
}
.app--dark .search-kbd { background: #0f172a; border-color: #334155; }

.search-dropdown {
  position: absolute;
  top: calc(100% + 6px);
  left: 0; right: 0;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 6px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.12);
  z-index: 100;
}
.app--dark .search-dropdown { background: #1e293b; border-color: #334155; }

.search-result {
  display: flex; align-items: center; gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.12s;
}

.search-result:hover { background: #f8fafc; }
.app--dark .search-result:hover { background: #334155; }

.result-body { flex: 1; min-width: 0; }
.result-label { font-size: 13.5px; font-weight: 600; color: #0f172a; }
.app--dark .result-label { color: #f1f5f9; }
.result-hint  { font-size: 12px; color: #94a3b8; margin-top: 1px; }

/* Right */
.header-right { display: flex; align-items: center; gap: 6px; }

.icon-btn {
  position: relative;
  width: 34px; height: 34px;
  background: transparent; border: none;
  border-radius: 9px; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: background 0.15s;
}
.icon-btn:hover { background: #f1f5f9; }
.app--dark .icon-btn:hover { background: #1e293b; }

.notif-dot {
  position: absolute; top: 6px; right: 7px;
  width: 7px; height: 7px;
  background: #ef4444;
  border-radius: 50%; border: 2px solid #fff;
}
.app--dark .notif-dot { border-color: #0f172a; }

.divider-v { width: 1px; height: 24px; background: #e2e8f0; margin: 0 6px; }
.app--dark .divider-v { background: #334155; }

/* User menu */
.user-menu-wrap { position: relative; }

.user-info-btn {
  display: flex; align-items: center; gap: 9px;
  background: transparent; border: none;
  padding: 6px 8px;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.15s;
}
.user-info-btn:hover { background: #f1f5f9; }
.app--dark .user-info-btn:hover { background: #1e293b; }

.header-avatar {
  width: 30px; height: 30px;
  border-radius: 8px;
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #fff; font-size: 12px; font-weight: 800;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.user-name-sm  { font-size: 12.5px; font-weight: 600; color: #334155; line-height: 1; }
.app--dark .user-name-sm { color: #e2e8f0; }
.user-role-sm  { font-size: 10px; font-weight: 600; color: #94a3b8; letter-spacing: 0.06em; margin-top: 3px; }

/* User dropdown */
.user-dropdown {
  position: absolute;
  top: calc(100% + 8px); right: 0;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 8px;
  min-width: 220px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.12);
  z-index: 100;
}
.app--dark .user-dropdown { background: #1e293b; border-color: #334155; }

.user-dropdown-header {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 10px 12px;
}

.ud-avatar {
  width: 38px; height: 38px;
  border-radius: 11px;
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #fff; font-size: 14px; font-weight: 800;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.ud-name  { font-size: 13.5px; font-weight: 700; color: #0f172a; }
.app--dark .ud-name { color: #f1f5f9; }
.ud-email { font-size: 12px; color: #94a3b8; margin-top: 1px; }

.ud-sep { border: none; border-top: 1px solid #f1f5f9; margin: 4px 0; }
.app--dark .ud-sep { border-color: #334155; }

.ud-item {
  display: flex; align-items: center; gap: 10px;
  width: 100%; padding: 10px 12px;
  background: transparent; border: none;
  font-size: 13.5px; color: #475569; font-weight: 500;
  border-radius: 10px; cursor: pointer;
  transition: background 0.12s;
  text-align: left;
}
.ud-item:hover { background: #f8fafc; color: #334155; }
.app--dark .ud-item { color: #94a3b8; }
.app--dark .ud-item:hover { background: #334155; color: #e2e8f0; }
.ud-item--danger { color: #ef4444; }
.ud-item--danger:hover { background: #fff1f2; }
.app--dark .ud-item--danger:hover { background: rgba(239,68,68,0.1); }

/* Page */
.page-wrapper { padding: 0; }

.fade-slide-enter-active, .fade-slide-leave-active { transition: opacity 0.18s ease, transform 0.18s ease; }
.fade-slide-enter-from { opacity: 0; transform: translateY(8px); }
.fade-slide-leave-to   { opacity: 0; transform: translateY(-8px); }

/* Hamburger */
.hamburger-btn {
  width: 36px; height: 36px;
  background: transparent; border: none;
  border-radius: 9px; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  transition: background 0.15s;
}
.hamburger-btn:hover { background: #f1f5f9; }
.app--dark .hamburger-btn:hover { background: #1e293b; }

/* Responsive top header */
@media (max-width: 960px) {
  .top-header { padding: 0 16px; gap: 10px; }
  .search-wrapper { max-width: 220px; }
  .search-kbd { display: none; }
}

@media (max-width: 600px) {
  .top-header { padding: 0 12px; }
  .search-wrapper { max-width: 160px; }
  .user-name-sm, .user-role-sm { display: none; }
}
</style>
