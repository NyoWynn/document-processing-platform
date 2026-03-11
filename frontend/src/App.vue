<script setup lang="ts">
import { watch, onMounted } from 'vue';
import { useTheme } from 'vuetify';
import { useSettingsStore } from './stores/settings';

const settings = useSettingsStore();
const theme = useTheme();

// Apply theme mode
const applyMode = (dark: boolean) => {
  theme.global.name.value = dark ? 'dark' : 'light';
};

// Apply primary color by mutating the current theme colors
const applyColor = (color: string) => {
  if (theme.themes.value.light) theme.themes.value.light.colors.primary = color;
  if (theme.themes.value.dark)  theme.themes.value.dark.colors.primary = color;
};

// Initial apply
onMounted(() => {
  applyMode(settings.darkMode);
  applyColor(settings.primaryColor);
});

// Reactive watchers
watch(() => settings.darkMode,     applyMode);
watch(() => settings.primaryColor, applyColor);
</script>

<template>
  <router-view />
</template>
