<template>
  <div class="settings-page" :class="{ 'settings-page--dark': settings.darkMode }">
    <!-- Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ settings.t('page_settings') }}</h1>
        <nav class="breadcrumb">
          <span>{{ settings.t('admin_panel') }}</span>
          <span class="bc-sep">/</span>
          <span class="bc-cur">{{ settings.t('page_settings') }}</span>
        </nav>
      </div>
    </div>

    <!-- Tabs -->
    <div class="settings-layout">
      <!-- Sidebar tabs -->
      <nav class="settings-nav">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="settings-tab"
          :class="{ 'settings-tab--active': activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <v-icon size="18">{{ tab.icon }}</v-icon>
          {{ tab.label }}
        </button>
      </nav>

      <!-- Content -->
      <div class="settings-content">

        <!-- ── APPEARANCE ── -->
        <section v-show="activeTab === 'appearance'" class="settings-section">
          <h2 class="section-title">{{ settings.t('settings_appearance') }}</h2>
          <p class="section-desc">{{ settings.t('settings_appearance_desc') }}</p>

          <div class="settings-grid">

            <!-- Language -->
            <div class="setting-row">
              <div class="setting-info">
                <div class="setting-label">{{ settings.t('settings_title_language') }}</div>
                <div class="setting-hint">{{ settings.t('settings_hint_language') }}</div>
              </div>
              <div class="setting-control">
                <div class="toggle-group">
                  <button
                    class="toggle-btn"
                    :class="{ 'toggle-btn--active': settings.language === 'es' }"
                    @click="settings.language = 'es'"
                  >Español</button>
                  <button
                    class="toggle-btn"
                    :class="{ 'toggle-btn--active': settings.language === 'en' }"
                    @click="settings.language = 'en'"
                  >English</button>
                </div>
              </div>
            </div>

            <!-- Dark Mode -->
            <div class="setting-row">
              <div class="setting-info">
                <div class="setting-label">{{ settings.t('settings_title_darkmode') }}</div>
                <div class="setting-hint">{{ settings.t('settings_hint_darkmode') }}</div>
              </div>
              <div class="setting-control">
                <button class="switch" :class="{ 'switch--on': settings.darkMode }" @click="settings.darkMode = !settings.darkMode">
                  <span class="switch-thumb"></span>
                </button>
              </div>
            </div>

            <!-- Primary Color -->
            <div class="setting-row setting-row--last">
              <div class="setting-info">
                <div class="setting-label">{{ settings.t('settings_title_color') }}</div>
                <div class="setting-hint">{{ settings.t('settings_hint_color') }}</div>
              </div>
              <div class="setting-control color-options">
                <button
                  v-for="c in colorPalette"
                  :key="c"
                  class="color-swatch"
                  :style="{ background: c }"
                  :class="{ 'color-swatch--active': settings.primaryColor === c }"
                  @click="settings.primaryColor = c"
                >
                  <v-icon v-if="settings.primaryColor === c" size="14" color="white">mdi-check</v-icon>
                </button>
              </div>
            </div>

          </div>
        </section>

        <!-- ── RECORDS PREFERENCES ── -->
        <section v-show="activeTab === 'records'" class="settings-section">
          <h2 class="section-title">{{ settings.t('settings_records') }}</h2>
          <p class="section-desc">{{ settings.t('settings_records_desc') }}</p>

          <div class="settings-grid">

            <!-- Rows per page -->
            <div class="setting-row">
              <div class="setting-info">
                <div class="setting-label">{{ settings.t('settings_rows') }}</div>
                <div class="setting-hint">{{ settings.t('settings_rows_hint') }}</div>
              </div>
              <div class="setting-control">
                <div class="toggle-group">
                  <button
                    v-for="n in [10, 25, 50, 100]"
                    :key="n"
                    class="toggle-btn"
                    :class="{ 'toggle-btn--active': settings.rowsPerPage === n }"
                    @click="settings.rowsPerPage = n"
                  >{{ n }}</button>
                </div>
              </div>
            </div>

            <!-- Visible columns -->
            <div class="setting-row setting-row--col">
              <div class="setting-info">
                <div class="setting-label">{{ settings.t('settings_columns') }}</div>
                <div class="setting-hint">{{ settings.t('settings_columns_hint') }}</div>
              </div>
              <div class="cols-grid">
                <label
                  v-for="col in allColumns"
                  :key="col.key"
                  class="col-check"
                >
                  <input
                    type="checkbox"
                    :value="col.key"
                    v-model="settings.visibleColumns"
                    class="checkbox-input"
                  />
                  <span>{{ col.label }}</span>
                </label>
              </div>
            </div>

            <!-- Default sort -->
            <div class="setting-row">
              <div class="setting-info">
                <div class="setting-label">{{ settings.t('settings_sort') }}</div>
                <div class="setting-hint">{{ settings.t('settings_sort_hint') }}</div>
              </div>
              <div class="setting-control">
                <div class="toggle-group">
                  <button
                    v-for="s in sortOptions"
                    :key="s.value"
                    class="toggle-btn"
                    :class="{ 'toggle-btn--active': settings.defaultSort === s.value }"
                    @click="settings.defaultSort = s.value"
                  >{{ s.label }}</button>
                </div>
                <div class="toggle-group">
                  <button
                    class="toggle-btn"
                    :class="{ 'toggle-btn--active': settings.defaultSortDir === 'asc' }"
                    @click="settings.defaultSortDir = 'asc'"
                  ><v-icon size="14">mdi-arrow-up</v-icon></button>
                  <button
                    class="toggle-btn"
                    :class="{ 'toggle-btn--active': settings.defaultSortDir === 'desc' }"
                    @click="settings.defaultSortDir = 'desc'"
                  ><v-icon size="14">mdi-arrow-down</v-icon></button>
                </div>
              </div>
            </div>

            <!-- Initial filter -->
            <div class="setting-row">
              <div class="setting-info">
                <div class="setting-label">{{ settings.t('settings_filter') }}</div>
                <div class="setting-hint">{{ settings.t('settings_filter_hint') }}</div>
              </div>
              <div class="setting-control">
                <div class="toggle-group">
                  <button
                    class="toggle-btn"
                    :class="{ 'toggle-btn--active': settings.initialFilter === '' }"
                    @click="settings.initialFilter = ''"
                  >{{ settings.t('settings_all') }}</button>
                  <button
                    v-for="st in ['activo', 'pendiente', 'cancelado']"
                    :key="st"
                    class="toggle-btn"
                    :class="{ 'toggle-btn--active': settings.initialFilter === st }"
                    @click="settings.initialFilter = st"
                  >{{ st }}</button>
                </div>
              </div>
            </div>

            <!-- Date format -->
            <div class="setting-row">
              <div class="setting-info">
                <div class="setting-label">{{ settings.t('settings_date_fmt') }}</div>
              </div>
              <div class="setting-control">
                <div class="toggle-group">
                  <button
                    v-for="f in dateFormats"
                    :key="f"
                    class="toggle-btn"
                    :class="{ 'toggle-btn--active': settings.dateFormat === f }"
                    @click="settings.dateFormat = f"
                  >{{ f }}</button>
                </div>
              </div>
            </div>

            <!-- Currency symbol -->
            <div class="setting-row setting-row--last">
              <div class="setting-info">
                <div class="setting-label">{{ settings.t('settings_currency') }}</div>
              </div>
              <div class="setting-control">
                <div class="toggle-group">
                  <button
                    v-for="c in ['$', '€', 'Q', 'S/.', '£']"
                    :key="c"
                    class="toggle-btn"
                    :class="{ 'toggle-btn--active': settings.currencySymbol === c }"
                    @click="settings.currencySymbol = c"
                  >{{ c }}</button>
                </div>
              </div>
            </div>

          </div>
        </section>

        <!-- ── ACCOUNT ── -->
        <section v-show="activeTab === 'account'" class="settings-section">
          <h2 class="section-title">{{ settings.t('settings_account') }}</h2>
          <p class="section-desc">{{ settings.t('settings_account_desc') }}</p>

          <!-- Profile card -->
          <div class="profile-card">
            <div class="avatar-circle">
              {{ avatarInitials }}
            </div>
            <div class="profile-meta">
              <div class="profile-name">{{ authStore.user?.name || 'Sin nombre' }}</div>
              <div class="profile-email">{{ authStore.user?.email }}</div>
              <div class="role-badge" :class="`role-badge--${roleClass}`">{{ authStore.user?.role }}</div>
            </div>
          </div>

          <!-- Profile edit form -->
          <div class="form-card">
            <h3 class="form-card-title">{{ settings.t('settings_personal') }}</h3>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">{{ settings.t('settings_name') }}</label>
                <input
                  v-model="profileForm.name"
                  type="text"
                  :placeholder="settings.t('settings_name_ph')"
                  class="form-input"
                />
              </div>
              <div class="form-group">
                <label class="form-label">{{ settings.t('settings_position') }}</label>
                <input
                  v-model="profileForm.position"
                  type="text"
                  :placeholder="settings.t('settings_position_ph')"
                  class="form-input"
                />
              </div>
            </div>
            <div class="form-footer">
              <div v-if="profileSuccess" class="success-msg">
                <v-icon size="15" color="#16a34a">mdi-check-circle</v-icon>
                {{ settings.t('profile_saved') }}
              </div>
              <div v-if="profileError" class="error-msg">{{ profileError }}</div>
              <button class="btn-primary" @click="saveProfile" :disabled="savingProfile">
                {{ savingProfile ? settings.t('btn_saving_changes') : settings.t('btn_save_changes') }}
              </button>
            </div>
          </div>

          <!-- Change password -->
          <div class="form-card">
            <h3 class="form-card-title">{{ settings.t('settings_change_pw') }}</h3>
            <div class="form-group">
              <label class="form-label">{{ settings.t('current_pw') }}</label>
              <div class="input-wrap">
                <input
                  v-model="pwForm.current"
                  :type="showCurrent ? 'text' : 'password'"
                  :placeholder="settings.t('pw_placeholder')"
                  class="form-input"
                />
                <button class="eye-btn" @click="showCurrent = !showCurrent">
                  <v-icon size="16" color="#94a3b8">{{ showCurrent ? 'mdi-eye-off-outline' : 'mdi-eye-outline' }}</v-icon>
                </button>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">{{ settings.t('new_pw') }}</label>
                <div class="input-wrap">
                  <input
                    v-model="pwForm.newPw"
                    :type="showNew ? 'text' : 'password'"
                    :placeholder="settings.t('pw_min')"
                    class="form-input"
                  />
                  <button class="eye-btn" @click="showNew = !showNew">
                    <v-icon size="16" color="#94a3b8">{{ showNew ? 'mdi-eye-off-outline' : 'mdi-eye-outline' }}</v-icon>
                  </button>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">{{ settings.t('confirm_pw') }}</label>
                <div class="input-wrap">
                  <input
                    v-model="pwForm.confirm"
                    :type="showConfirm ? 'text' : 'password'"
                    :placeholder="settings.t('pw_placeholder')"
                    class="form-input"
                  />
                  <button class="eye-btn" @click="showConfirm = !showConfirm">
                    <v-icon size="16" color="#94a3b8">{{ showConfirm ? 'mdi-eye-off-outline' : 'mdi-eye-outline' }}</v-icon>
                  </button>
                </div>
              </div>
            </div>
            <div class="form-footer">
              <div v-if="pwSuccess" class="success-msg">
                <v-icon size="15" color="#16a34a">mdi-check-circle</v-icon>
                {{ settings.t('pw_updated') }}
              </div>
              <div v-if="pwError" class="error-msg">{{ pwError }}</div>
              <button class="btn-primary" @click="changePassword" :disabled="savingPw">
                {{ savingPw ? settings.t('btn_updating_pw') : settings.t('btn_update_pw') }}
              </button>
            </div>
          </div>

          <!-- Danger zone -->
          <div class="danger-card">
            <div class="danger-info">
              <div class="danger-title">{{ settings.t('logout_title') }}</div>
              <div class="danger-sub">{{ settings.t('logout_desc') }}</div>
            </div>
            <button class="btn-danger" @click="authStore.logout()">
              <v-icon size="16">mdi-logout</v-icon>
              {{ settings.t('btn_logout') }}
            </button>
          </div>
        </section>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useSettingsStore } from '../stores/settings';

const authStore = useAuthStore();
const settings = useSettingsStore();

type TabId = 'appearance' | 'records' | 'account';
const activeTab = ref<TabId>('appearance');

const tabs = computed(() => [
  { id: 'appearance' as TabId, label: settings.t('settings_appearance'), icon: 'mdi-palette-outline' },
  { id: 'records' as TabId,    label: settings.t('settings_records'),    icon: 'mdi-table-cog' },
  { id: 'account' as TabId,    label: settings.t('settings_account'),    icon: 'mdi-account-circle-outline' },
]);

const colorPalette = ['#2563eb', '#7c3aed', '#db2777', '#059669', '#d97706', '#dc2626', '#0891b2'];

const allColumns = computed(() => [
  { key: 'id',          label: settings.t('col_id') },
  { key: 'sourceId',    label: settings.t('col_source_id') },
  { key: 'date',        label: settings.t('col_date') },
  { key: 'category',    label: settings.t('col_category') },
  { key: 'amount',      label: settings.t('col_amount') },
  { key: 'status',      label: settings.t('col_status') },
  { key: 'description', label: settings.t('col_description') },
]);

const sortOptions = computed(() => [
  { value: 'date',   label: settings.t('sort_date') },
  { value: 'amount', label: settings.t('sort_amount') },
  { value: 'status', label: settings.t('sort_status') },
  { value: 'id',     label: settings.t('sort_id') },
]);

const dateFormats = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'];

// ── Account ──
const avatarInitials = computed(() => {
  const name = authStore.user?.name;
  if (!name) return authStore.user?.email?.charAt(0)?.toUpperCase() ?? '?';
  const parts = name.trim().split(' ');
  return parts.length >= 2
    ? ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase()
    : (parts[0] ?? '').substring(0, 2).toUpperCase();
});

const roleClass = computed(() => {
  const r = authStore.user?.role?.toLowerCase() ?? '';
  if (r.includes('super')) return 'super';
  return 'admin';
});

const profileForm = ref({
  name: authStore.user?.name ?? '',
  position: authStore.user?.position ?? '',
});

const savingProfile = ref(false);
const profileSuccess = ref(false);
const profileError = ref('');

const saveProfile = async () => {
  savingProfile.value = true;
  profileSuccess.value = false;
  profileError.value = '';
  try {
    await authStore.updateProfile(profileForm.value);
    profileSuccess.value = true;
    setTimeout(() => { profileSuccess.value = false; }, 3000);
  } catch (e: any) {
    profileError.value = e.response?.data?.message || e.message || 'Error al guardar';
  } finally {
    savingProfile.value = false;
  }
};

const pwForm = ref({ current: '', newPw: '', confirm: '' });
const savingPw = ref(false);
const pwSuccess = ref(false);
const pwError = ref('');
const showCurrent = ref(false);
const showNew = ref(false);
const showConfirm = ref(false);

const changePassword = async () => {
  pwError.value = '';
  if (!pwForm.value.current) { pwError.value = 'Ingresa tu contraseña actual'; return; }
  if (pwForm.value.newPw.length < 6) { pwError.value = 'La nueva contraseña debe tener al menos 6 caracteres'; return; }
  if (pwForm.value.newPw !== pwForm.value.confirm) { pwError.value = 'Las contraseñas no coinciden'; return; }

  savingPw.value = true;
  try {
    await authStore.changePassword(pwForm.value.current, pwForm.value.newPw);
    pwSuccess.value = true;
    pwForm.value = { current: '', newPw: '', confirm: '' };
    setTimeout(() => { pwSuccess.value = false; }, 3000);
  } catch (e: any) {
    pwError.value = e.response?.data?.message || e.message || 'Error al cambiar contraseña';
  } finally {
    savingPw.value = false;
  }
};
</script>

<style scoped>
.settings-page {
  padding: 32px;
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-title {
  font-size: 22px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px;
  letter-spacing: -0.02em;
}

.settings-page--dark .page-title { color: #f1f5f9; }

.breadcrumb { font-size: 12.5px; color: #94a3b8; display: flex; align-items: center; gap: 6px; }
.bc-sep { color: #cbd5e1; }
.bc-cur { color: #334155; font-weight: 600; }
.settings-page--dark .bc-cur { color: #94a3b8; }

/* Layout */
.settings-layout {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

@media (max-width: 700px) {
  .settings-layout { flex-direction: column; }
}

/* Nav */
.settings-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 180px;
  background: #fff;
  border: 1px solid #f1f5f9;
  border-radius: 16px;
  padding: 10px;
  position: sticky;
  top: 20px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}

.settings-page--dark .settings-nav { background: #1e293b; border-color: #334155; }

.settings-tab {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border: none;
  background: transparent;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  text-align: left;
}

.settings-page--dark .settings-tab { color: #94a3b8; }
.settings-tab:hover { background: #f8fafc; color: #334155; }
.settings-page--dark .settings-tab:hover { background: #334155; color: #e2e8f0; }

.settings-tab--active { background: #eff6ff; color: #2563eb; font-weight: 700; }
.settings-page--dark .settings-tab--active { background: rgba(37,99,235,0.2); color: #60a5fa; }

/* Content */
.settings-content { flex: 1; }

.settings-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-title {
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.settings-page--dark .section-title { color: #f1f5f9; }
.section-desc { font-size: 13.5px; color: #64748b; margin: -14px 0 0; }

/* Settings grid */
.settings-grid {
  display: flex;
  flex-direction: column;
  gap: 0;
  background: #fff;
  border: 1px solid #f1f5f9;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}

.settings-page--dark .settings-grid { background: #1e293b; border-color: #334155; }

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 18px 20px;
  border-bottom: 1px solid #f8fafc;
  flex-wrap: wrap;
}

.settings-page--dark .setting-row { border-color: #334155; }

.setting-row:last-child, .setting-row--last { border-bottom: none; }

.setting-row--col {
  flex-direction: column;
  align-items: flex-start;
}

.setting-info { flex: 1; min-width: 160px; }
.setting-label { font-size: 13.5px; font-weight: 600; color: #334155; }
.settings-page--dark .setting-label { color: #e2e8f0; }
.setting-hint { font-size: 12px; color: #94a3b8; margin-top: 2px; }

.setting-control {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  flex-wrap: wrap;
}

/* Toggle group */
.toggle-group {
  display: flex;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
}

.settings-page--dark .toggle-group { border-color: #475569; }

.toggle-btn {
  padding: 7px 14px;
  border: none;
  background: #fff;
  font-size: 12.5px;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  border-right: 1px solid #e2e8f0;
  transition: background 0.12s, color 0.12s;
  display: flex;
  align-items: center;
  gap: 4px;
}

.settings-page--dark .toggle-btn { background: #1e293b; color: #94a3b8; border-color: #475569; }
.toggle-btn:last-child { border-right: none; }
.toggle-btn:hover:not(.toggle-btn--active) { background: #f8fafc; }
.settings-page--dark .toggle-btn:hover:not(.toggle-btn--active) { background: #334155; }

.toggle-btn--active { background: #2563eb; color: #fff; }
.settings-page--dark .toggle-btn--active { background: #2563eb; color: #fff; }

/* Switch */
.switch {
  width: 42px; height: 24px;
  background: #e2e8f0; border: none; border-radius: 999px;
  cursor: pointer; position: relative; transition: background 0.2s; padding: 0;
}
.switch--on { background: #2563eb; }
.switch-thumb {
  position: absolute; top: 3px; left: 3px;
  width: 18px; height: 18px; background: #fff; border-radius: 50%;
  transition: transform 0.2s; box-shadow: 0 1px 3px rgba(0,0,0,0.2);
}
.switch--on .switch-thumb { transform: translateX(18px); }

/* Color swatches */
.color-options { display: flex; gap: 8px; flex-wrap: wrap; }

.color-swatch {
  width: 30px; height: 30px; border-radius: 8px;
  border: 2px solid transparent; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: transform 0.15s, box-shadow 0.15s;
}
.color-swatch--active { border-color: #0f172a; transform: scale(1.1); box-shadow: 0 0 0 3px rgba(0,0,0,0.1); }
.settings-page--dark .color-swatch--active { border-color: #fff; }

/* Columns grid */
.cols-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 8px;
  width: 100%;
  padding-top: 12px;
}

.col-check {
  display: flex; align-items: center; gap: 8px;
  font-size: 13px; color: #475569; cursor: pointer;
}
.settings-page--dark .col-check { color: #94a3b8; }
.checkbox-input { accent-color: #2563eb; width: 16px; height: 16px; }

/* Account */
.profile-card {
  display: flex; align-items: center; gap: 16px;
  background: #fff; border: 1px solid #f1f5f9;
  border-radius: 16px; padding: 20px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}
.settings-page--dark .profile-card { background: #1e293b; border-color: #334155; }

.avatar-circle {
  width: 56px; height: 56px; border-radius: 16px;
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #fff; font-size: 20px; font-weight: 800;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}

.profile-name { font-size: 16px; font-weight: 700; color: #0f172a; }
.settings-page--dark .profile-name { color: #f1f5f9; }
.profile-email { font-size: 13px; color: #94a3b8; margin-top: 2px; }

.role-badge {
  display: inline-block; margin-top: 6px; padding: 2px 10px;
  border-radius: 999px; font-size: 10.5px; font-weight: 700;
  letter-spacing: 0.07em;
}
.role-badge--super { background: #fef3c7; color: #d97706; }
.role-badge--admin { background: #eff6ff; color: #2563eb; }

.form-card {
  background: #fff; border: 1px solid #f1f5f9;
  border-radius: 16px; padding: 20px;
  display: flex; flex-direction: column; gap: 14px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}
.settings-page--dark .form-card { background: #1e293b; border-color: #334155; }

.form-card-title { font-size: 14.5px; font-weight: 700; color: #0f172a; margin: 0; }
.settings-page--dark .form-card-title { color: #f1f5f9; }

.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; flex-wrap: wrap; }
@media (max-width: 640px) { .form-row { grid-template-columns: 1fr; } }

.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-label { font-size: 12.5px; font-weight: 600; color: #475569; }
.settings-page--dark .form-label { color: #94a3b8; }

.form-input {
  border: 1px solid #e2e8f0; border-radius: 10px;
  padding: 10px 14px; font-size: 13.5px; color: #334155;
  background: #f8fafc; outline: none;
  transition: border-color 0.15s;
}
.settings-page--dark .form-input { background: #0f172a; color: #e2e8f0; border-color: #334155; }
.form-input:focus { border-color: #2563eb; }

.input-wrap { position: relative; }
.input-wrap .form-input { width: 100%; padding-right: 40px; box-sizing: border-box; }
.eye-btn {
  position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
  background: none; border: none; cursor: pointer; padding: 2px;
}

.form-footer { display: flex; align-items: center; justify-content: flex-end; gap: 12px; flex-wrap: wrap; }

.success-msg { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #16a34a; font-weight: 500; }
.error-msg { font-size: 13px; color: #dc2626; font-weight: 500; }

.btn-primary {
  padding: 10px 20px; background: #2563eb; color: #fff;
  font-size: 13px; font-weight: 600; border: none; border-radius: 10px;
  cursor: pointer; transition: background 0.15s;
  box-shadow: 0 2px 8px rgba(37,99,235,0.3);
}
.btn-primary:hover { background: #1d4ed8; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }

.danger-card {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  background: #fff8f8; border: 1px solid #fecaca;
  border-radius: 16px; padding: 20px; flex-wrap: wrap;
}
.settings-page--dark .danger-card { background: #1a0e0e; border-color: #7f1d1d; }

.danger-title { font-size: 14px; font-weight: 700; color: #dc2626; }
.danger-sub { font-size: 12.5px; color: #ef4444; margin-top: 2px; }

.btn-danger {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 10px 18px; background: #dc2626; color: #fff;
  border: none; border-radius: 10px; font-size: 13px; font-weight: 600;
  cursor: pointer; transition: background 0.15s;
}
.btn-danger:hover { background: #b91c1c; }

/* ── Responsive ── */
@media (max-width: 900px) {
  .settings-page { padding: 16px; }
  .settings-layout { flex-direction: column; }
  .settings-nav {
    flex-direction: row;
    width: 100%;
    overflow-x: auto;
    gap: 4px;
    padding-bottom: 4px;
    border-right: none;
    border-bottom: 1px solid #e2e8f0;
  }
  .settings-tab { white-space: nowrap; flex: none; }
  .settings-content { width: 100%; }
}

@media (max-width: 600px) {
  .settings-page { padding: 12px; }
  .section-grid, .form-row { grid-template-columns: 1fr !important; }
  .page-title { font-size: 20px; }
  .section-card { padding: 18px 16px; }
  .color-palette { flex-wrap: wrap; }
}
</style>
