<template>
  <div class="records-page" :class="{ 'records-page--dark': settings.darkMode }">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ settings.t('page_records') }}</h1>
        <nav class="breadcrumb">
          <span>{{ settings.t('admin_panel') }}</span>
          <span class="breadcrumb-sep">/</span>
          <span class="breadcrumb-current">{{ settings.t('page_records') }}</span>
        </nav>
      </div>

      <div class="header-actions">
      

        <button class="btn-primary" @click="openDialog()">
          <v-icon size="16" class="btn-icon">mdi-plus</v-icon>
          <span>{{ settings.t('new_record') }}</span>
        </button>
      </div>
    </div>

    <!-- Main card -->
    <div class="table-card">
      <!-- Toolbar -->
      <div class="table-toolbar">
        <div class="search-wrapper">
          <v-icon size="18" color="#94a3b8" class="search-icon">mdi-magnify</v-icon>
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="settings.t('search_records')"
            class="table-search"
          />
        </div>

        <div class="filter-chips">
          <button
            class="filter-chip"
            :class="{ 'filter-chip--activo': statusFilter === 'activo' }"
            @click="toggleFilter('activo')"
          >
            {{ settings.t('filter_active') }}
          </button>
          <button
            class="filter-chip"
            :class="{ 'filter-chip--pendiente': statusFilter === 'pendiente' }"
            @click="toggleFilter('pendiente')"
          >
            {{ settings.t('filter_pending') }}
          </button>
          <button
            class="filter-chip"
            :class="{ 'filter-chip--cancelado': statusFilter === 'cancelado' }"
            @click="toggleFilter('cancelado')"
          >
            {{ settings.t('filter_cancelled') }}
          </button>
        </div>
      </div>

      <!-- Loading bar -->
      <div v-if="loading" class="loading-bar">
        <div class="loading-bar-inner"></div>
      </div>

      <!-- Table (desktop) -->
      <div class="table-wrapper d-none d-md-block">
        <table class="data-table">
          <thead>
            <tr>
              <th v-if="colVisible('id')">{{ settings.t('col_id') }}</th>
              <th v-if="colVisible('sourceId')">{{ settings.t('col_source_id') }}</th>
              <th v-if="colVisible('date')" class="sortable" @click="toggleSort('date')">
                {{ settings.t('col_date') }}
                <v-icon size="12" class="sort-icon">{{ sortIcon('date') }}</v-icon>
              </th>
              <th v-if="colVisible('category')">{{ settings.t('col_category') }}</th>
              <th v-if="colVisible('amount')" class="sortable" @click="toggleSort('amount')">
                {{ settings.t('col_amount') }}
                <v-icon size="12" class="sort-icon">{{ sortIcon('amount') }}</v-icon>
              </th>
              <th v-if="colVisible('status')">{{ settings.t('col_status') }}</th>
              <th v-if="colVisible('description')">{{ settings.t('col_description') }}</th>
              <th class="col-actions">{{ settings.t('col_actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in paginatedRecords"
              :key="item.id"
              class="table-row"
            >
              <td v-if="colVisible('id')" class="td-id">{{ item.id }}</td>
              <td v-if="colVisible('sourceId')" class="td-bold">{{ item.sourceId }}</td>
              <td v-if="colVisible('date')" class="td-muted">{{ formatDate(item.date) }}</td>
              <td v-if="colVisible('category')" class="td-muted">{{ item.category }}</td>
              <td v-if="colVisible('amount')" class="td-amount">{{ formatAmount(item.amount) }}</td>
              <td v-if="colVisible('status')">
                <span class="status-badge" :class="`status-badge--${item.status.toLowerCase()}`">
                  {{ item.status }}
                </span>
              </td>
              <td v-if="colVisible('description')" class="td-desc">{{ item.description || '—' }}</td>
              <td class="td-actions">
                <div class="action-btns">
                  <button class="action-btn action-btn--edit" @click="editRecord(item)" title="Editar">
                    <v-icon size="15">mdi-pencil</v-icon>
                  </button>
                  <button class="action-btn action-btn--delete" @click="deleteRecord(item.id)" title="Eliminar">
                    <v-icon size="15">mdi-delete</v-icon>
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredRecords.length === 0 && !loading">
              <td colspan="8" class="empty-state">
                <v-icon size="40" color="#cbd5e1" class="mb-2">mdi-table-search</v-icon>
                <div>{{ settings.t('no_records') }}</div>
                <div style="font-size:12px;margin-top:4px">{{ settings.t('no_records_hint') }}</div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile cards -->
      <div class="d-md-none mobile-cards">
        <div v-for="item in paginatedRecords" :key="item.id" class="mobile-card">
          <div class="mobile-card-header">
            <div>
              <div class="mobile-card-title">{{ item.sourceId }}</div>
              <div class="mobile-card-date">{{ formatDate(item.date) }}</div>
            </div>
            <div class="d-flex gap-1">
              <button class="action-btn action-btn--edit" @click="editRecord(item)">
                <v-icon size="15">mdi-pencil</v-icon>
              </button>
              <button class="action-btn action-btn--delete" @click="deleteRecord(item.id)">
                <v-icon size="15">mdi-delete</v-icon>
              </button>
            </div>
          </div>
          <div class="mobile-card-row">
            <span class="mobile-label">{{ settings.t('col_category') }}</span>
            <span>{{ item.category }}</span>
          </div>
          <div class="mobile-card-row">
            <span class="mobile-label">{{ settings.t('col_amount') }}</span>
            <span class="td-amount">{{ formatAmount(item.amount) }}</span>
          </div>
          <div class="mobile-card-row">
            <span class="mobile-label">{{ settings.t('col_status') }}</span>
            <span class="status-badge" :class="`status-badge--${item.status.toLowerCase()}`">
              {{ item.status }}
            </span>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div class="table-pagination">
        <span class="pagination-info">
          {{ filteredRecords.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1 }}–{{ Math.min(currentPage * itemsPerPage, filteredRecords.length) }}
          {{ settings.t('page_of') }} {{ filteredRecords.length }}
        </span>
        <div class="pagination-controls">
          <label class="pagination-label">{{ settings.t('rows_per_page') }}:</label>
          <select v-model="itemsPerPage" class="pagination-select">
            <option :value="10">10</option>
            <option :value="25">25</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
          </select>
          <button class="pag-btn" :disabled="currentPage === 1" @click="currentPage--">
            <v-icon size="16">mdi-chevron-left</v-icon>
          </button>
          <button class="pag-btn" :disabled="currentPage >= totalPages" @click="currentPage++">
            <v-icon size="16">mdi-chevron-right</v-icon>
          </button>
        </div>
      </div>
    </div>

    <!-- Create/Edit Dialog -->
    <v-dialog v-model="dialog" max-width="560" persistent theme="light" :fullscreen="mobile">
      <div class="dialog-card">
        <div class="dialog-header">
          <h2 class="dialog-title">{{ editingRecord ? settings.t('dialog_edit') : settings.t('dialog_new') }}</h2>
          <button class="dialog-close" @click="dialog = false">
            <v-icon size="18">mdi-close</v-icon>
          </button>
        </div>

        <div class="dialog-body">
          <v-form ref="formRef">
            <div class="form-group">
              <label class="form-label">{{ settings.t('field_source_id') }}</label>
              <v-text-field
                v-model="form.sourceId"
                variant="outlined"
                density="compact"
                :rules="[v => !!v || 'Requerido']"
                hide-details="auto"
                class="stitch-field"
              />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">{{ settings.t('field_date') }}</label>
                <v-text-field
                  v-model="form.date"
                  type="date"
                  variant="outlined"
                  density="compact"
                  :rules="[v => !!v || 'Requerido']"
                  hide-details="auto"
                  class="stitch-field"
                />
              </div>
              <div class="form-group">
                <label class="form-label">{{ settings.t('field_category') }}</label>
                <v-text-field
                  v-model="form.category"
                  variant="outlined"
                  density="compact"
                  :rules="[v => !!v || 'Requerido']"
                  hide-details="auto"
                  class="stitch-field"
                />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">{{ settings.t('field_amount') }}</label>
                <v-text-field
                  v-model.number="form.amount"
                  type="number"
                  variant="outlined"
                  density="compact"
                  :rules="[v => !!v || 'Requerido']"
                  hide-details="auto"
                  class="stitch-field"
                />
              </div>
              <div class="form-group">
                <label class="form-label">{{ settings.t('field_status') }}</label>
                <v-select
                  v-model="form.status"
                  :items="['activo', 'pendiente', 'cancelado']"
                  variant="outlined"
                  density="compact"
                  :rules="[v => !!v || 'Requerido']"
                  hide-details="auto"
                  class="stitch-field"
                />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">{{ settings.t('field_description') }}</label>
              <v-textarea
                v-model="form.description"
                variant="outlined"
                density="compact"
                rows="3"
                hide-details
                class="stitch-field"
              />
            </div>
          </v-form>
        </div>

        <div class="dialog-footer">
          <button class="btn-ghost" @click="dialog = false">{{ settings.t('btn_cancel') }}</button>
          <button class="btn-primary" @click="saveRecord" :disabled="saving">
            {{ saving ? settings.t('btn_saving') : settings.t('btn_save') }}
          </button>
        </div>
      </div>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { useDisplay } from 'vuetify';
import api from '../services/api';
import { useSettingsStore } from '../stores/settings';

const settings = useSettingsStore();
const { mobile } = useDisplay();

interface Record {
  id: number;
  sourceId: string;
  date: string;
  category: string;
  amount: number;
  status: string;
  description?: string;
}

const records = ref<Record[]>([]);
const loading = ref(false);
const ingesting = ref(false);
const dialog = ref(false);
const editingRecord = ref<Record | null>(null);
const saving = ref(false);
const formRef = ref<any>(null);
const fileInput = ref<HTMLInputElement | null>(null);
const searchQuery = ref('');
const debouncedSearchQuery = ref('');
const statusFilter = ref<string | null>(settings.initialFilter || null);
const currentPage = ref(1);
const itemsPerPage = ref(settings.rowsPerPage);

// Active sort (driven by header clicks OR defaultSort setting)
const activeSort = ref(settings.defaultSort);
const sortDir = ref<'asc' | 'desc'>(settings.defaultSortDir);

let searchTimeout: ReturnType<typeof setTimeout> | null = null;

const form = ref({
  sourceId: '',
  date: '',
  category: '',
  amount: 0,
  status: '',
  description: '',
});

// ── Sync settings changes live ──
watch(() => settings.rowsPerPage,   (v) => { itemsPerPage.value = v; currentPage.value = 1; });
watch(() => settings.initialFilter, (v) => { statusFilter.value = v || null; currentPage.value = 1; });
watch(() => settings.defaultSort,   (v) => { activeSort.value = v; currentPage.value = 1; });
watch(() => settings.defaultSortDir,(v) => { sortDir.value = v; currentPage.value = 1; });

// Debounce search
watch(searchQuery, (val) => {
  if (searchTimeout) clearTimeout(searchTimeout);
  if (!val?.trim()) { debouncedSearchQuery.value = ''; return; }
  searchTimeout = setTimeout(() => { debouncedSearchQuery.value = val; }, 280);
});

watch([debouncedSearchQuery, statusFilter], () => { currentPage.value = 1; });

// ── Column visibility ──
const colVisible = (key: string) => settings.visibleColumns.includes(key);

// ── Sorting ──
const toggleSort = (field: string) => {
  if (activeSort.value === field) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc';
  } else {
    activeSort.value = field;
    sortDir.value = 'desc';
  }
  currentPage.value = 1;
};

const sortIcon = (field: string) => {
  if (activeSort.value !== field) return 'mdi-unfold-more-horizontal';
  return sortDir.value === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down';
};

// ── Filter toggle ──
const toggleFilter = (status: string) => {
  statusFilter.value = statusFilter.value === status ? null : status;
};

// ── Filtered + sorted records ──
const filteredRecords = computed(() => {
  let result = [...records.value];
  const q = debouncedSearchQuery.value.toLowerCase().trim();

  if (q.length >= 2) {
    result = result.filter(r =>
      r.sourceId?.toLowerCase().includes(q) ||
      r.category?.toLowerCase().includes(q) ||
      r.status?.toLowerCase().includes(q) ||
      r.description?.toLowerCase().includes(q) ||
      formatDate(r.date).includes(q) ||
      String(r.amount).includes(q)
    );
  }

  if (statusFilter.value) {
    result = result.filter(r => r.status.toLowerCase() === statusFilter.value);
  }

  // Apply sort
  result.sort((a, b) => {
    let va: any = (a as any)[activeSort.value];
    let vb: any = (b as any)[activeSort.value];
    if (activeSort.value === 'date') { va = new Date(va).getTime(); vb = new Date(vb).getTime(); }
    if (typeof va === 'string') { va = va.toLowerCase(); vb = vb.toLowerCase(); }
    if (va < vb) return sortDir.value === 'asc' ? -1 : 1;
    if (va > vb) return sortDir.value === 'asc' ? 1 : -1;
    return 0;
  });

  return result;
});

const totalPages = computed(() => Math.ceil(filteredRecords.value.length / itemsPerPage.value));

const paginatedRecords = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  return filteredRecords.value.slice(start, start + itemsPerPage.value);
});

onMounted(() => loadRecords());

const loadRecords = async () => {
  loading.value = true;
  try {
    const response = await api.get<Record[]>('/records');
    records.value = response.data;
  } catch (error) {
    console.error('Error al cargar registros:', error);
  } finally {
    loading.value = false;
  }
};



const openDialog = (record?: Record) => {
  if (record) {
    editingRecord.value = record;
    let dateValue = '';
    if (record.date) {
      dateValue = typeof record.date === 'string'
        ? (record.date.includes('T') ? (record.date.split('T')[0] ?? '') : record.date)
        : (new Date(record.date).toISOString().split('T')[0] ?? '');
    }
    form.value = { sourceId: record.sourceId || '', date: dateValue, category: record.category || '', amount: record.amount || 0, status: record.status || '', description: record.description || '' };
  } else {
    editingRecord.value = null;
    form.value = { sourceId: '', date: '', category: '', amount: 0, status: '', description: '' };
  }
  dialog.value = true;
};

const editRecord = (record: Record) => openDialog(record);

const saveRecord = async () => {
  if (!formRef.value?.validate()) return;
  saving.value = true;
  try {
    if (editingRecord.value?.id) {
      await api.patch(`/records/${editingRecord.value.id}`, form.value);
    } else {
      await api.post('/records', form.value);
    }
    dialog.value = false;
    await loadRecords();
  } catch (error: any) {
    alert(error.response?.data?.message || error.message || 'Error al guardar registro');
  } finally {
    saving.value = false;
  }
};

const deleteRecord = async (id: number) => {
  if (!confirm(settings.t('confirm_delete'))) return;
  try {
    await api.delete(`/records/${id}`);
    await loadRecords();
  } catch (error: any) {
    alert(error.response?.data?.message || error.message || 'Error al eliminar registro');
  }
};

// ── Format helpers (use settings) ──
const formatAmount = (amount: number | string) => {
  const n = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(n)) return `${settings.currencySymbol}0`;
  return settings.currencySymbol + new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(n);
};

const formatDate = (date: string | Date) => {
  if (!date) return '';
  let d: Date;
  if (typeof date === 'string') {
    d = date.includes('T') ? new Date(date) : (() => { const parts = date.split('-'); const y = parseInt(parts[0] ?? '2000'); const m = parseInt(parts[1] ?? '1'); const day = parseInt(parts[2] ?? '1'); return new Date(y, m - 1, day); })();
  } else {
    d = date;
  }
  const dd  = String(d.getDate()).padStart(2, '0');
  const mm  = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  switch (settings.dateFormat) {
    case 'MM/DD/YYYY': return `${mm}/${dd}/${yyyy}`;
    case 'YYYY-MM-DD': return `${yyyy}-${mm}-${dd}`;
    default:           return `${dd}/${mm}/${yyyy}`;
  }
};
</script>

<style scoped>
/* ── Page ── */
.records-page {
  padding: 32px;
  max-width: 1280px;
  margin: 0 auto;
}

/* Header */
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.page-title {
  font-size: 22px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px;
  letter-spacing: -0.02em;
}

.records-page--dark .page-title { color: #f1f5f9; }

.breadcrumb {
  font-size: 12.5px;
  color: #94a3b8;
  display: flex;
  align-items: center;
  gap: 6px;
}

.breadcrumb-sep { color: #cbd5e1; }
.breadcrumb-current { color: #334155; font-weight: 600; }
.records-page--dark .breadcrumb-current { color: #94a3b8; }

.header-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

/* Buttons */
.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 18px;
  background: #2563eb;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.3);
}

.btn-primary:hover { background: #1d4ed8; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4); }
.btn-primary:active { transform: scale(0.98); }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 18px;
  background: #fff;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}

.records-page--dark .btn-secondary {
  background: #1e293b;
  color: #e2e8f0;
  border-color: #334155;
}

.btn-secondary:hover { background: #f8fafc; border-color: #cbd5e1; }
.records-page--dark .btn-secondary:hover { background: #334155; }
.btn-secondary:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-ghost {
  padding: 9px 18px;
  background: transparent;
  color: #64748b;
  font-size: 13px;
  font-weight: 500;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.15s;
}
.btn-ghost:hover { background: #f8fafc; }

.btn-icon { margin-right: 2px; }

/* ── Table Card ── */
.table-card {
  background: #fff;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.records-page--dark .table-card {
  background: #1e293b;
  border-color: #334155;
}

/* Toolbar */
.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px;
  border-bottom: 1px solid #f1f5f9;
  gap: 16px;
  flex-wrap: wrap;
}

.records-page--dark .table-toolbar { border-color: #334155; }

.search-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 0 14px;
  height: 40px;
  flex: 1;
  min-width: 220px;
  max-width: 380px;
  transition: border-color 0.15s;
}

.records-page--dark .search-wrapper { background: #0f172a; border-color: #334155; }
.search-wrapper:focus-within { border-color: #2563eb; }

.table-search {
  background: transparent;
  border: none;
  outline: none;
  font-size: 13.5px;
  color: #334155;
  flex: 1;
}

.records-page--dark .table-search { color: #e2e8f0; }
.table-search::placeholder { color: #94a3b8; }

/* Filter chips */
.filter-chips { display: flex; gap: 8px; flex-wrap: wrap; }

.filter-chip {
  padding: 6px 14px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
  border: 1.5px solid transparent;
  cursor: pointer;
  transition: all 0.15s;
  background: #f1f5f9;
  color: #64748b;
}

.records-page--dark .filter-chip { background: #0f172a; color: #94a3b8; }
.filter-chip:hover { background: #e2e8f0; }
.records-page--dark .filter-chip:hover { background: #334155; }

.filter-chip--activo { background: #dcfce7; color: #16a34a; border-color: #86efac; }
.filter-chip--pendiente { background: #fef9c3; color: #ca8a04; border-color: #fde047; }
.filter-chip--cancelado { background: #fee2e2; color: #dc2626; border-color: #fca5a5; }

/* Dark active chips keep distinct hue with lower brightness */
.records-page--dark .filter-chip--activo   { background: rgba(22,163,74,0.2);  color: #4ade80; border-color: #4ade80; }
.records-page--dark .filter-chip--pendiente{ background: rgba(202,138,4,0.2);  color: #fbbf24; border-color: #fbbf24; }
.records-page--dark .filter-chip--cancelado{ background: rgba(220,38,38,0.2);  color: #f87171; border-color: #f87171; }

/* Loading bar */
.loading-bar { height: 2px; background: #e2e8f0; overflow: hidden; }
.loading-bar-inner {
  height: 100%;
  width: 40%;
  background: #2563eb;
  animation: loading-slide 1.2s ease-in-out infinite;
}
@keyframes loading-slide {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(350%); }
}

/* ── Data Table ── */
.table-wrapper { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; }

.data-table thead tr { background: #f8fafc; }
.records-page--dark .data-table thead tr { background: #0f172a; }

.data-table th {
  padding: 12px 18px;
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  letter-spacing: 0.07em;
  text-align: left;
  white-space: nowrap;
  border-bottom: 1px solid #f1f5f9;
  user-select: none;
}

.records-page--dark .data-table th { border-color: #334155; }

.sortable { cursor: pointer; }
.sortable:hover { color: #64748b; }
.records-page--dark .sortable:hover { color: #cbd5e1; }
.sort-icon { margin-left: 4px; opacity: 0.5; }

.table-row { border-bottom: 1px solid #f8fafc; transition: background 0.12s; }
.records-page--dark .table-row { border-color: #334155; }
.table-row:hover { background: #f8fafc; }
.records-page--dark .table-row:hover { background: #334155; }
.table-row:hover .action-btns { opacity: 1; }
.table-row:last-child { border-bottom: none; }

.data-table td {
  padding: 13px 18px;
  font-size: 13.5px;
  color: #475569;
  vertical-align: middle;
}

.records-page--dark .data-table td { color: #cbd5e1; }

.td-id { color: #94a3b8; font-size: 13px; }
.td-bold { font-weight: 600; color: #0f172a; }
.records-page--dark .td-bold { color: #f1f5f9; }
.td-muted { color: #64748b; }
.records-page--dark .td-muted { color: #94a3b8; }
.td-amount { font-weight: 700; color: #0f172a; }
.records-page--dark .td-amount { color: #f1f5f9; }
.td-desc { color: #94a3b8; font-size: 13px; max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.col-actions { width: 80px; text-align: right; }
.td-actions { text-align: right; }

/* Status badges */
.status-badge {
  display: inline-block;
  padding: 3px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  text-transform: capitalize;
}

.status-badge--activo { background: #dcfce7; color: #16a34a; }
.status-badge--pendiente { background: #fef9c3; color: #ca8a04; }
.status-badge--cancelado { background: #fee2e2; color: #dc2626; }
.status-badge--completado { background: #dbeafe; color: #1d4ed8; }

/* Action buttons */
.action-btns {
  display: flex;
  justify-content: flex-end;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.15s;
}

.action-btn {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 7px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s, color 0.15s;
}

.action-btn--edit { background: #eff6ff; color: #3b82f6; }
.action-btn--edit:hover { background: #dbeafe; }
.action-btn--delete { background: #fff1f2; color: #f43f5e; }
.action-btn--delete:hover { background: #ffe4e6; }

/* Empty state */
.empty-state {
  padding: 56px 20px;
  text-align: center;
  color: #94a3b8;
  font-size: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

/* Pagination */
.table-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  border-top: 1px solid #f1f5f9;
  flex-wrap: wrap;
  gap: 12px;
}

.records-page--dark .table-pagination { border-color: #334155; }

.pagination-info { font-size: 12.5px; color: #94a3b8; }

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-label { font-size: 12.5px; color: #64748b; }
.records-page--dark .pagination-label { color: #94a3b8; }

.pagination-select {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 4px 10px;
  font-size: 12.5px;
  color: #334155;
  background: #fff;
  outline: none;
  cursor: pointer;
}

.records-page--dark .pagination-select {
  background: #0f172a;
  color: #e2e8f0;
  border-color: #334155;
}

.pag-btn {
  width: 30px;
  height: 30px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #64748b;
  transition: background 0.15s;
}

.records-page--dark .pag-btn { background: #0f172a; color: #94a3b8; border-color: #334155; }
.pag-btn:hover:not(:disabled) { background: #f1f5f9; }
.records-page--dark .pag-btn:hover:not(:disabled) { background: #334155; }
.pag-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* ── Mobile cards ── */
.mobile-cards { padding: 12px; display: flex; flex-direction: column; gap: 10px; }

.mobile-card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.records-page--dark .mobile-card { background: #0f172a; border-color: #334155; }

.mobile-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 4px;
}

.mobile-card-title { font-size: 14px; font-weight: 700; color: #0f172a; }
.records-page--dark .mobile-card-title { color: #f1f5f9; }
.mobile-card-date { font-size: 12px; color: #94a3b8; margin-top: 2px; }

.mobile-card-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.mobile-label { color: #94a3b8; font-size: 12px; }

/* ── Dialog ── */
.dialog-card {
  background: #fff;
  border-radius: 20px;
  overflow: hidden;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px 16px;
  border-bottom: 1px solid #f1f5f9;
}

.dialog-title { font-size: 17px; font-weight: 700; color: #0f172a; margin: 0; }

.dialog-close {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  background: #f8fafc;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}

.dialog-close:hover { background: #f1f5f9; color: #334155; }

.dialog-body { padding: 20px 24px; display: flex; flex-direction: column; gap: 14px; }

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px 24px;
  border-top: 1px solid #f1f5f9;
}

.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.form-label { font-size: 12.5px; font-weight: 600; color: #475569; }

:deep(.stitch-field .v-field) {
  border-radius: 10px !important;
  background: #f8fafc !important;
}

:deep(.stitch-field .v-field__outline) {
  --v-field-border-color: #e2e8f0;
}

:deep(.stitch-field .v-field--focused .v-field__outline) {
  --v-field-border-color: #2563eb;
}

/* Force light colors inside dialog regardless of dark mode page CSS */
.dialog-card :deep(.v-field__input),
.dialog-card :deep(.v-field__input input),
.dialog-card :deep(input),
.dialog-card :deep(textarea) {
  color: #0f172a !important;
}

.dialog-card :deep(.v-label),
.dialog-card :deep(.v-field-label) {
  color: #64748b !important;
}

.dialog-card :deep(.v-field) {
  background: #f8fafc !important;
  color: #0f172a !important;
}

.dialog-card :deep(.v-select__selection-text) {
  color: #0f172a !important;
}

.dialog-footer .btn-ghost {
  color: #475569;
}
</style>
/* ── Responsive ── */
@media (max-width: 768px) {
  .records-page {
    padding: 16px;
  }
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  .header-actions {
    width: 100%;
  }
  .header-actions .btn-primary {
    width: 100%;
    justify-content: center;
  }
  .table-toolbar {
    flex-direction: column;
    gap: 10px;
  }
  .search-wrapper {
    max-width: 100%;
    width: 100%;
  }
  .table-card {
    border-radius: 14px;
  }
  .table-pagination {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  .pagination-controls {
    width: 100%;
    justify-content: flex-end;
  }
}

@media (max-width: 480px) {
  .page-title { font-size: 20px; }
  .table-card { border-radius: 10px; }
}
