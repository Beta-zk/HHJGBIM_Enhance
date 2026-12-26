<template>
  <div
    class="hh-alert"
    :class="[`hh-alert--${tone}`, `hh-alert--${size}`, { 'is-dashed': borderStyle === 'dashed' }]"
    role="note"
  >
    <span v-if="showIcon" class="hh-alert__icon" aria-hidden="true">
      <slot name="icon">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9"></circle>
          <path d="M12 11v5"></path>
          <circle cx="12" cy="7.5" r="0.8" fill="currentColor" stroke="none"></circle>
        </svg>
      </slot>
    </span>
    <div class="hh-alert__content">
      <div v-if="title || $slots.title" class="hh-alert__title">
        <slot name="title">{{ title }}</slot>
      </div>
      <div class="hh-alert__desc">
        <slot />
      </div>
    </div>
    <BaseButton
      v-if="closable"
      class="hh-alert__close"
      variant="ghost"
      size="xs"
      icon-only
      title="关闭"
      aria-label="关闭"
      @click="$emit('close')"
    >
      <span aria-hidden="true">×</span>
    </BaseButton>
  </div>
</template>

<script setup lang="ts">
/**
 * @component BaseAlert
 * @description 通用提示条。预留 tone / size / title / closable / borderStyle / showIcon 参数。
 */
import type { AlertTone } from '../types';
import BaseButton from './BaseButton.vue';

withDefaults(defineProps<{
    tone?: AlertTone;
    size?: 'sm' | 'md';
    title?: string;
    closable?: boolean;
    borderStyle?: 'solid' | 'dashed';
    showIcon?: boolean;
}>(), {
    tone: 'info',
    size: 'md',
    title: '',
    closable: false,
    borderStyle: 'solid',
    showIcon: true
});

defineEmits<{
    (e: 'close'): void;
}>();
</script>

<style scoped>
.hh-alert {
    --_color: var(--hh-color-info);
    --_bg: var(--hh-color-info-soft);
    --_border: var(--hh-color-info-border);
    box-sizing: border-box;
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 10px 14px;
    font-family: inherit;
    font-size: 13px;
    line-height: 1.6;
    color: var(--_color);
    background: var(--_bg);
    border: 1px solid var(--_border);
    border-radius: var(--hh-radius-md);
}

.hh-alert.is-dashed {
    border-style: dashed;
}

.hh-alert--sm {
    padding: 8px 12px;
    font-size: 12px;
}

.hh-alert--primary {
    --_color: var(--hh-color-primary);
    --_bg: var(--hh-color-primary-soft);
    --_border: var(--hh-color-primary-border);
}

.hh-alert--success {
    --_color: var(--hh-color-success);
    --_bg: var(--hh-color-success-soft);
    --_border: var(--hh-color-success-border);
}

.hh-alert--warning {
    --_color: var(--hh-color-warning);
    --_bg: var(--hh-color-warning-soft);
    --_border: var(--hh-color-warning-border);
}

.hh-alert--danger {
    --_color: var(--hh-color-danger);
    --_bg: var(--hh-color-danger-soft);
    --_border: var(--hh-color-danger-border);
}

.hh-alert__icon {
    display: inline-flex;
    align-items: center;
    margin-top: 1px;
    flex-shrink: 0;
}

.hh-alert__content {
    flex: 1;
    min-width: 0;
}

.hh-alert__title {
    margin-bottom: 2px;
    font-weight: 600;
}

.hh-alert__desc {
    word-break: break-word;
}

.hh-alert__close {
    flex-shrink: 0;
    margin-top: -2px;
}
</style>
