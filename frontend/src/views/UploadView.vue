<template>
  <div class="upload-page" :class="{ 'upload-page--dark': settings.darkMode }">
    <!-- Page Header -->
    <div class="page-header">
      <h1 class="page-title">{{ settings.t('page_dashboard') }}</h1>
      <p class="page-subtitle">{{ settings.t('page_dashboard_sub') }}</p>
    </div>

    <!-- Drop Zone -->
    <div
      class="drop-zone"
      :class="{ 'drop-zone--dragging': isDragging, 'drop-zone--loading': ingesting }"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="handleDrop"
      @click="!ingesting && fileInput?.click()"
    >
      <input
        ref="fileInput"
        type="file"
        accept=".pdf,application/pdf"
        style="display: none"
        @change="handleFileSelect"
      />

      <div class="drop-zone-content">
        <div class="upload-icon-wrapper" :class="{ 'upload-icon-wrapper--dragging': isDragging }">
          <v-icon color="white" size="36">
            {{ ingesting ? 'mdi-loading' : 'mdi-cloud-upload' }}
          </v-icon>
        </div>

        <template v-if="!ingesting">
          <h2 class="drop-title">{{ settings.t('upload_title') }}</h2>
          <p class="drop-subtitle">{{ settings.t('upload_hint') }}</p>
          <button class="btn-upload" @click.stop="fileInput?.click()">
            <v-icon size="16" class="mr-2">mdi-folder-open-outline</v-icon>
            {{ settings.t('btn_select_file') }}
          </button>
        </template>

        <template v-else>
          <h2 class="drop-title">Procesando archivo...</h2>
          <p class="drop-subtitle">{{ uploadingFileName }}</p>
          <div class="upload-progress-wrapper">
            <div class="upload-progress-bar">
              <div class="upload-progress-fill" :style="{ width: uploadProgress + '%' }"></div>
            </div>
            <span class="upload-progress-text">{{ uploadProgress }}%</span>
          </div>
        </template>
      </div>
    </div>

    <!-- Success / Error alert -->
    <div v-if="successMessage" class="alert alert--success">
      <v-icon size="18" color="#16a34a">mdi-check-circle</v-icon>
      <span>{{ successMessage }}</span>
      <button class="alert-close" @click="successMessage = ''">
        <v-icon size="16">mdi-close</v-icon>
      </button>
    </div>

    <div v-if="errorMessage" class="alert alert--error">
      <v-icon size="18" color="#dc2626">mdi-alert-circle</v-icon>
      <span>{{ errorMessage }}</span>
      <button class="alert-close" @click="errorMessage = ''">
        <v-icon size="16">mdi-close</v-icon>
      </button>
    </div>

    <!-- Processing list -->
    <div class="processing-section">
      <div class="section-header">
        <h3 class="section-title">{{ settings.t('upload_processing') }}</h3>
        <span v-if="activeJobs.length" class="active-badge">
          {{ activeJobs.length }} {{ activeJobs.length === 1 ? 'archivo activo' : 'archivos activos' }}
        </span>
      </div>

      <!-- Demo items + real ones -->
      <div class="processing-list">
        <div
          v-for="job in displayedJobs"
          :key="job.id"
          class="processing-item"
        >
          <div class="file-icon">
            <v-icon color="#ef4444" size="22">mdi-file-pdf-box</v-icon>
          </div>

          <div class="file-info">
            <div class="file-header">
              <span class="file-name">{{ job.name }}</span>
              <span class="file-size">{{ job.size }}</span>
            </div>
            <div class="file-progress">
              <div class="progress-track">
                <div
                  class="progress-fill"
                  :class="`progress-fill--${job.progress === 100 ? 'done' : 'active'}`"
                  :style="{ width: job.progress + '%', transition: 'width 0.6s ease' }"
                ></div>
              </div>
              <span class="progress-pct">{{ job.progress }}%</span>
            </div>
          </div>

          <div class="file-status-wrapper">
            <span class="status-pill" :class="`status-pill--${job.statusType}`">
              <v-icon size="12" :class="job.progress < 100 ? 'spin' : ''">
                {{ job.progress < 100 ? 'mdi-loading' : 'mdi-check-circle' }}
              </v-icon>
              {{ job.status }}
            </span>
            <button class="item-menu-btn">
              <v-icon size="18" color="#94a3b8">mdi-dots-horizontal</v-icon>
            </button>
          </div>
        </div>

        <div v-if="displayedJobs.length === 0" class="empty-jobs">
          <v-icon size="36" color="#cbd5e1">mdi-file-clock-outline</v-icon>
          <p>{{ settings.t('upload_no_files') }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue';
import api from '../services/api';
import { useSettingsStore } from '../stores/settings';

const settings = useSettingsStore();

const fileInput = ref<HTMLInputElement | null>(null);
const isDragging = ref(false);
const ingesting = ref(false);
const uploadProgress = ref(0);
const uploadingFileName = ref('');
const successMessage = ref('');
const errorMessage = ref('');

interface Job {
  id: string;
  name: string;
  size: string;
  progress: number;
  status: string;
  statusType: 'blue' | 'amber' | 'green';
}

// Demo jobs to show the design (replace with real data as needed)


const activeJobs = ref<Job[]>([]);

const displayedJobs = computed(() => [...activeJobs.value]);

let progressInterval: ReturnType<typeof setInterval> | null = null;

const simulateProgress = () => {
  uploadProgress.value = 0;
  progressInterval = setInterval(() => {
    if (uploadProgress.value < 90) {
      uploadProgress.value += Math.random() * 8 + 2;
      if (uploadProgress.value > 90) uploadProgress.value = 90;
    }
  }, 400);
};

const handleDrop = (e: DragEvent) => {
  isDragging.value = false;
  const file = e.dataTransfer?.files?.[0];
  if (!file) return;
  if (file.type !== 'application/pdf') {
    errorMessage.value = 'Por favor arrastra un archivo PDF válido.';
    return;
  }
  processFile(file);
};

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;
  processFile(file);
  if (target) target.value = '';
};

const processFile = async (file: File) => {
  ingesting.value = true;
  uploadingFileName.value = file.name;
  successMessage.value = '';
  errorMessage.value = '';
  simulateProgress();

  // Add to active jobs
  const jobId = Date.now().toString();
  const jobEntry: Job = {
    id: jobId,
    name: file.name,
    size: formatFileSize(file.size),
    progress: 0,
    status: 'Extrayendo texto',
    statusType: 'blue',
  };
  activeJobs.value.unshift(jobEntry);

  try {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/records/ingest', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

    if (progressInterval) clearInterval(progressInterval);
    uploadProgress.value = 100;

    // Update job to completed
    const job = activeJobs.value.find(j => j.id === jobId);
    if (job) { job.progress = 100; job.status = 'Completado'; job.statusType = 'green'; }

    successMessage.value = `PDF importado exitosamente. ${response.data.imported ?? 0} registros importados, ${response.data.updated ?? 0} actualizados.`;
  } catch (error: any) {
    if (progressInterval) clearInterval(progressInterval);
    const job = activeJobs.value.find(j => j.id === jobId);
    if (job) { job.status = 'Error'; job.statusType = 'amber'; }
    errorMessage.value = error.response?.data?.message || error.message || 'Error al procesar el PDF.';
  } finally {
    ingesting.value = false;
    uploadProgress.value = 0;
    uploadingFileName.value = '';
  }
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

onUnmounted(() => { if (progressInterval) clearInterval(progressInterval); });
</script>

<style scoped>
/* ── Page ── */
.upload-page {
  padding: 32px;
  max-width: 900px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.page-header { display: flex; flex-direction: column; gap: 6px; }
.page-title {
  font-size: 22px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  letter-spacing: -0.02em;
}
.upload-page--dark .page-title { color: #f1f5f9; }
.page-subtitle { font-size: 14px; color: #64748b; margin: 0; }

/* ── Drop Zone ── */
.drop-zone {
  border: 2px dashed #cbd5e1;
  border-radius: 24px;
  background: #fff;
  padding: 56px 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
}
.upload-page--dark .drop-zone { background: #1e293b; border-color: #334155; }

.drop-zone:hover {
  border-color: #93c5fd;
  background: #f8fafc;
}
.upload-page--dark .drop-zone:hover { background: #334155; border-color: #3b82f6; }

.drop-zone--dragging {
  border-color: #2563eb;
  background: #eff6ff;
  transform: scale(1.005);
  box-shadow: 0 0 0 6px rgba(37, 99, 235, 0.08);
}
.upload-page--dark .drop-zone--dragging { background: rgba(37,99,235,0.15); }

.drop-zone--loading {
  cursor: not-allowed;
  opacity: 0.9;
}

.drop-zone-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
  max-width: 380px;
}

.upload-icon-wrapper {
  width: 76px;
  height: 76px;
  background: #2563eb;
  border-radius: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 24px rgba(37, 99, 235, 0.35);
  transition: transform 0.2s ease, box-shadow 0.2s;
  margin-bottom: 8px;
}

.upload-icon-wrapper--dragging {
  transform: translateY(-4px) scale(1.05);
  box-shadow: 0 14px 32px rgba(37, 99, 235, 0.45);
}

.drop-title {
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}
.upload-page--dark .drop-title { color: #f1f5f9; }

.drop-subtitle {
  font-size: 13.5px;
  color: #94a3b8;
  margin: 0;
  line-height: 1.5;
}

.btn-upload {
  display: inline-flex;
  align-items: center;
  padding: 11px 28px;
  background: #2563eb;
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  margin-top: 8px;
  transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
  box-shadow: 0 2px 10px rgba(37, 99, 235, 0.3);
}

.btn-upload:hover { background: #1d4ed8; box-shadow: 0 4px 14px rgba(37, 99, 235, 0.4); }
.btn-upload:active { transform: scale(0.97); }

/* Upload progress */
.upload-progress-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  margin-top: 4px;
}

.upload-progress-bar {
  flex: 1;
  height: 6px;
  background: #e2e8f0;
  border-radius: 999px;
  overflow: hidden;
}

.upload-progress-fill {
  height: 100%;
  background: #2563eb;
  border-radius: 999px;
  transition: width 0.4s ease;
}

.upload-progress-text {
  font-size: 13px;
  font-weight: 600;
  color: #2563eb;
  min-width: 36px;
}

/* ── Alerts ── */
.alert {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 13.5px;
  font-weight: 500;
}

.alert--success { background: #f0fdf4; border: 1px solid #86efac; color: #166534; }
.alert--error { background: #fff1f2; border: 1px solid #fca5a5; color: #991b1b; }

.alert span { flex: 1; }

.alert-close {
  background: transparent;
  border: none;
  cursor: pointer;
  color: inherit;
  opacity: 0.6;
  display: flex;
  align-items: center;
}
.alert-close:hover { opacity: 1; }

/* ── Processing Section ── */
.processing-section { display: flex; flex-direction: column; gap: 16px; }

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}
.upload-page--dark .section-title { color: #f1f5f9; }

.active-badge {
  font-size: 12px;
  font-weight: 600;
  color: #2563eb;
  background: #eff6ff;
  padding: 4px 12px;
  border-radius: 999px;
}

.processing-list { display: flex; flex-direction: column; gap: 12px; }

.processing-item {
  background: #fff;
  border: 1px solid #f1f5f9;
  border-radius: 16px;
  padding: 16px 18px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  transition: box-shadow 0.15s;
}

.upload-page--dark .processing-item { background: #1e293b; border-color: #334155; }
.processing-item:hover { box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08); }

.file-icon {
  width: 44px;
  height: 44px;
  background: #fff1f0;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.file-info { flex: 1; min-width: 0; }

.file-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.file-name {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 260px;
}
.upload-page--dark .file-name { color: #f1f5f9; }

.file-size { font-size: 12px; color: #94a3b8; flex-shrink: 0; }

.file-progress { display: flex; align-items: center; gap: 12px; }

.progress-track {
  flex: 1;
  height: 6px;
  background: #f1f5f9;
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
}

.progress-fill--active { background: #2563eb; }
.progress-fill--done { background: #10b981; }

.progress-pct {
  font-size: 12.5px;
  font-weight: 700;
  color: #475569;
  min-width: 32px;
  text-align: right;
}

.file-status-wrapper { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  border-radius: 8px;
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
}

.status-pill--blue { background: #eff6ff; color: #2563eb; }
.status-pill--amber { background: #fffbeb; color: #d97706; }
.status-pill--green { background: #f0fdf4; color: #16a34a; }

.item-menu-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}

.item-menu-btn:hover { background: #f1f5f9; }

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.spin { animation: spin 1s linear infinite; }

/* ── Responsive ── */
@media (max-width: 768px) {
  .upload-page { padding: 16px; gap: 20px; }
  .drop-zone { padding: 36px 20px; }
  .drop-title { font-size: 16px; }
  .section-header { flex-direction: column; align-items: flex-start; gap: 6px; }
}

@media (max-width: 480px) {
  .upload-page { padding: 12px; }
  .drop-zone { padding: 28px 16px; }
  .drop-title { font-size: 15px; }
  .page-title { font-size: 20px; }
  .processing-item { flex-wrap: wrap; }
  .file-name { max-width: 180px; }
}

.empty-jobs {
  padding: 40px;
  text-align: center;
  color: #94a3b8;
  font-size: 13.5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
</style>
