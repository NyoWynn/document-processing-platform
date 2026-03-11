import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

// ── Full ES / EN translation map ──────────────────────────────────────────────
const LABELS: Record<string, Record<string, string>> = {
  es: {
    // Sidebar nav
    dashboard: 'Dashboard',
    records: 'Registros',
    analytics: 'Analytics',
    settings: 'Settings',
    search_placeholder: 'Buscar...',
    logout: 'Cerrar sesión',

    // Page titles / breadcrumbs
    admin_panel: 'Panel de Admin',
    page_dashboard: 'Procesamiento de Documentos',
    page_dashboard_sub: 'Sube tus archivos PDF para análisis automático e integración de datos.',
    page_records: 'Registros',
    page_analytics: 'Analytics',
    page_settings: 'Settings',

    // Records table
    col_id: 'ID',
    col_source_id: 'SOURCE ID',
    col_date: 'FECHA',
    col_category: 'CATEGORÍA',
    col_amount: 'MONTO',
    col_status: 'ESTADO',
    col_description: 'DESCRIPCIÓN',
    col_actions: 'ACCIONES',

    // Records buttons & UI
    import_pdf: 'Importar PDF',
    importing: 'Importando...',
    new_record: 'Nuevo Registro',
    search_records: 'Buscar registros...',
    filter_active: 'Activo',
    filter_pending: 'Pendiente',
    filter_cancelled: 'Cancelado',
    no_records: 'No hay registros',
    no_records_hint: 'No se encontraron registros con los filtros actuales.',
    page_of: 'de',
    rows_per_page: 'Filas',

    // Dialog
    dialog_new: 'Nuevo Registro',
    dialog_edit: 'Editar Registro',
    field_source_id: 'Source ID',
    field_date: 'Fecha',
    field_category: 'Categoría',
    field_amount: 'Monto',
    field_status: 'Estado',
    field_description: 'Descripción',
    btn_cancel: 'Cancelar',
    btn_save: 'Guardar',
    btn_saving: 'Guardando...',
    confirm_delete: '¿Está seguro de eliminar este registro?',

    // Analytics
    kpi_total_records: 'Total Registros',
    kpi_total_amount: 'Monto Total',
    kpi_active_pct: 'Registros Activos',
    kpi_pending: 'Pendientes',
    kpi_total_hint: 'Total acumulado',
    kpi_all_hint: 'Todos los registros',
    kpi_active_hint: 'activos',
    kpi_pending_hint: 'Por procesar',
    chart_by_month: 'Registros por Mes',
    chart_by_month_sub: 'Últimos 12 meses',
    chart_by_status: 'Distribución por Estado',
    chart_by_status_sub: 'Porcentaje del total',
    chart_top_cat: 'Top Categorías por Monto',
    chart_top_cat_sub: 'Las 5 categorías con mayor volumen total',
    btn_refresh: 'Actualizar',
    analytics_error: 'No se pudieron cargar los datos de analytics.',
    btn_retry: 'Reintentar',

    // Upload
    upload_title: 'Arrastra tu PDF aquí o haz clic para buscar',
    upload_hint: 'Soporta archivos PDF de hasta 50MB. Los datos se procesan automáticamente.',
    btn_select_file: 'Seleccionar Archivo',
    upload_processing: 'Procesamiento en tiempo real',
    upload_no_files: 'No hay archivos en procesamiento',
    upload_status_processing: 'Procesando...',
    upload_status_done: 'Completado',
    upload_status_error: 'Error',

    // Settings
    settings_appearance: 'Apariencia',
    settings_appearance_desc: 'Personaliza la interfaz visual del sistema.',
    settings_title_language: 'Idioma',
    settings_hint_language: 'Idioma de la interfaz (ES/EN)',
    settings_title_darkmode: 'Modo oscuro',
    settings_hint_darkmode: 'Alternar entre tema claro y oscuro',
    settings_title_color: 'Color primario',
    settings_hint_color: 'Color principal de botones y elementos activos',
    settings_records: 'Preferencias de Registros',
    settings_records_desc: 'Configura la vista y comportamiento de la tabla.',
    settings_rows: 'Filas por página',
    settings_rows_hint: 'Cantidad de registros por página',
    settings_columns: 'Columnas visibles',
    settings_columns_hint: 'Selecciona qué columnas mostrar',
    settings_sort: 'Orden por defecto',
    settings_sort_hint: 'Campo de ordenamiento al cargar',
    settings_filter: 'Filtro inicial',
    settings_filter_hint: 'Estado seleccionado al entrar a Registros',
    settings_date_fmt: 'Formato de fecha',
    settings_currency: 'Símbolo de moneda',
    settings_all: 'Todos',
    settings_account: 'Cuenta',
    settings_account_desc: 'Administra tu perfil y credenciales.',
    settings_personal: 'Información personal',
    settings_name: 'Nombre completo',
    settings_position: 'Cargo / Posición',
    settings_name_ph: 'Tu nombre',
    settings_position_ph: 'Ej: Analista de datos',
    btn_save_changes: 'Guardar cambios',
    btn_saving_changes: 'Guardando...',
    profile_saved: 'Perfil actualizado',
    settings_change_pw: 'Cambiar contraseña',
    current_pw: 'Contraseña actual',
    new_pw: 'Nueva contraseña',
    confirm_pw: 'Confirmar contraseña',
    pw_placeholder: '••••••••',
    pw_min: 'Mínimo 6 caracteres',
    btn_update_pw: 'Actualizar contraseña',
    btn_updating_pw: 'Actualizando...',
    pw_updated: 'Contraseña actualizada',
    logout_title: 'Cerrar sesión',
    logout_desc: 'Se cerrará la sesión actual y se redirigirá al login.',
    btn_logout: 'Cerrar sesión',

    // Sort options
    sort_date: 'Fecha',
    sort_amount: 'Monto',
    sort_status: 'Estado',
    sort_id: 'ID',
  },

  en: {
    // Sidebar nav
    dashboard: 'Dashboard',
    records: 'Records',
    analytics: 'Analytics',
    settings: 'Settings',
    search_placeholder: 'Search...',
    logout: 'Log out',

    // Page titles / breadcrumbs
    admin_panel: 'Admin Panel',
    page_dashboard: 'Document Processing',
    page_dashboard_sub: 'Upload your PDF files for automatic analysis and data integration.',
    page_records: 'Records',
    page_analytics: 'Analytics',
    page_settings: 'Settings',

    // Records table
    col_id: 'ID',
    col_source_id: 'SOURCE ID',
    col_date: 'DATE',
    col_category: 'CATEGORY',
    col_amount: 'AMOUNT',
    col_status: 'STATUS',
    col_description: 'DESCRIPTION',
    col_actions: 'ACTIONS',

    // Records buttons & UI
    import_pdf: 'Import PDF',
    importing: 'Importing...',
    new_record: 'New Record',
    search_records: 'Search records...',
    filter_active: 'Active',
    filter_pending: 'Pending',
    filter_cancelled: 'Cancelled',
    no_records: 'No records',
    no_records_hint: 'No records found with the current filters.',
    page_of: 'of',
    rows_per_page: 'Rows',

    // Dialog
    dialog_new: 'New Record',
    dialog_edit: 'Edit Record',
    field_source_id: 'Source ID',
    field_date: 'Date',
    field_category: 'Category',
    field_amount: 'Amount',
    field_status: 'Status',
    field_description: 'Description',
    btn_cancel: 'Cancel',
    btn_save: 'Save',
    btn_saving: 'Saving...',
    confirm_delete: 'Are you sure you want to delete this record?',

    // Analytics
    kpi_total_records: 'Total Records',
    kpi_total_amount: 'Total Amount',
    kpi_active_pct: 'Active Records',
    kpi_pending: 'Pending',
    kpi_total_hint: 'Cumulative total',
    kpi_all_hint: 'All records',
    kpi_active_hint: 'active',
    kpi_pending_hint: 'To process',
    chart_by_month: 'Records per Month',
    chart_by_month_sub: 'Last 12 months',
    chart_by_status: 'Distribution by Status',
    chart_by_status_sub: 'Percentage of total',
    chart_top_cat: 'Top Categories by Amount',
    chart_top_cat_sub: 'Top 5 categories by total volume',
    btn_refresh: 'Refresh',
    analytics_error: 'Could not load analytics data.',
    btn_retry: 'Retry',

    // Upload
    upload_title: 'Drag your PDF here or click to browse',
    upload_hint: 'Supports PDF files up to 50MB. Data is processed automatically.',
    btn_select_file: 'Select File',
    upload_processing: 'Real-time processing',
    upload_no_files: 'No files being processed',
    upload_status_processing: 'Processing...',
    upload_status_done: 'Completed',
    upload_status_error: 'Error',

    // Settings
    settings_appearance: 'Appearance',
    settings_appearance_desc: 'Customize the visual interface of the system.',
    settings_title_language: 'Language',
    settings_hint_language: 'Interface language (ES/EN)',
    settings_title_darkmode: 'Dark mode',
    settings_hint_darkmode: 'Toggle between light and dark theme',
    settings_title_color: 'Primary color',
    settings_hint_color: 'Main color for buttons and active elements',
    settings_records: 'Records Preferences',
    settings_records_desc: 'Configure the table view and behavior.',
    settings_rows: 'Rows per page',
    settings_rows_hint: 'Number of records per page',
    settings_columns: 'Visible columns',
    settings_columns_hint: 'Select which columns to show',
    settings_sort: 'Default sort',
    settings_sort_hint: 'Sort field when loading records',
    settings_filter: 'Initial filter',
    settings_filter_hint: 'Status selected when entering Records',
    settings_date_fmt: 'Date format',
    settings_currency: 'Currency symbol',
    settings_all: 'All',
    settings_account: 'Account',
    settings_account_desc: 'Manage your profile and credentials.',
    settings_personal: 'Personal information',
    settings_name: 'Full name',
    settings_position: 'Position / Role',
    settings_name_ph: 'Your name',
    settings_position_ph: 'e.g. Data analyst',
    btn_save_changes: 'Save changes',
    btn_saving_changes: 'Saving...',
    profile_saved: 'Profile updated',
    settings_change_pw: 'Change password',
    current_pw: 'Current password',
    new_pw: 'New password',
    confirm_pw: 'Confirm password',
    pw_placeholder: '••••••••',
    pw_min: 'At least 6 characters',
    btn_update_pw: 'Update password',
    btn_updating_pw: 'Updating...',
    pw_updated: 'Password updated',
    logout_title: 'Log out',
    logout_desc: 'The current session will be closed and you will be redirected to login.',
    btn_logout: 'Log out',

    // Sort options
    sort_date: 'Date',
    sort_amount: 'Amount',
    sort_status: 'Status',
    sort_id: 'ID',
  },
};

function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(`settings_${key}`);
    return v !== null ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function persist<T>(key: string, value: T) {
  localStorage.setItem(`settings_${key}`, JSON.stringify(value));
}

export const useSettingsStore = defineStore('settings', () => {
  // ── Appearance ──
  const language     = ref<'es' | 'en'>(load('language', 'es'));
  const darkMode     = ref<boolean>(load('darkMode', false));
  const primaryColor = ref<string>(load('primaryColor', '#2563eb'));

  // ── Records Preferences ──
  const rowsPerPage    = ref<number>(load('rowsPerPage', 25));
  const visibleColumns = ref<string[]>(
    load('visibleColumns', ['id', 'sourceId', 'date', 'category', 'amount', 'status', 'description'])
  );
  const defaultSort    = ref<string>(load('defaultSort', 'date'));
  const defaultSortDir = ref<'asc' | 'desc'>(load('defaultSortDir', 'desc'));
  const initialFilter  = ref<string>(load('initialFilter', ''));
  const dateFormat     = ref<string>(load('dateFormat', 'DD/MM/YYYY'));
  const currencySymbol = ref<string>(load('currencySymbol', '$'));

  // Translation helper — reactive to language changes
  const t = (key: string): string => LABELS[language.value]?.[key] ?? key;

  // Auto-persist watchers
  const fields: Array<[() => any, (v: any) => void]> = [
    [() => language.value,       (v) => persist('language', v)],
    [() => darkMode.value,       (v) => persist('darkMode', v)],
    [() => primaryColor.value,   (v) => persist('primaryColor', v)],
    [() => rowsPerPage.value,    (v) => persist('rowsPerPage', v)],
    [() => visibleColumns.value, (v) => persist('visibleColumns', v)],
    [() => defaultSort.value,    (v) => persist('defaultSort', v)],
    [() => defaultSortDir.value, (v) => persist('defaultSortDir', v)],
    [() => initialFilter.value,  (v) => persist('initialFilter', v)],
    [() => dateFormat.value,     (v) => persist('dateFormat', v)],
    [() => currencySymbol.value, (v) => persist('currencySymbol', v)],
  ];

  fields.forEach(([getter, cb]) => watch(getter, cb));

  return {
    language, darkMode, primaryColor,
    rowsPerPage, visibleColumns, defaultSort, defaultSortDir,
    initialFilter, dateFormat, currencySymbol,
    t,
  };
});
