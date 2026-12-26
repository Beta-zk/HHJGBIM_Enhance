<template>
  <span
    class="hh-tag"
    :class="[`hh-tag--${tone}`, `hh-tag--${size}`]"
    :style="tagStyle"
  >
    <span v-if="dot" class="hh-tag__dot" aria-hidden="true"></span>
    <span class="hh-tag__label"><slot /></span>
  </span>
</template>

<script setup lang="ts">
/**
 * @component BaseTag
 * @description 通用状态标签。预留 tone / size / dot / color / bgColor / borderColor 参数。
 */
import { computed } from 'vue';
import type { TagTone } from '../types';

const props = withDefaults(defineProps<{
    tone?: TagTone;
    size?: 'sm' | 'md';
    dot?: boolean;
    /** 单次调用覆盖文字与圆点颜色 */
    color?: string;
    /** 单次调用覆盖背景色 */
    bgColor?: string;
    /** 单次调用覆盖边框色 */
    borderColor?: string;
}>(), {
    tone: 'neutral',
    size: 'sm',
    dot: false,
    color: '',
    bgColor: '',
    borderColor: ''
});

const tagStyle = computed<Record<string, string | undefined>>(() => ({
    '--_color': props.color || undefined,
    '--_bg': props.bgColor || undefined,
    '--_border': props.borderColor || undefined
}));
</script>

<style scoped>
.hh-tag {
    --_color: var(--hh-color-neutral);
    --_bg: var(--hh-color-neutral-soft);
    --_border: var(--hh-color-neutral-border);
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    max-width: 100%;
    padding: 3px 8px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    line-height: 1.2;
    color: var(--_color);
    background: var(--_bg);
    border: 1px solid var(--_border);
    border-radius: var(--hh-radius-sm);
    white-space: nowrap;
}

.hh-tag--md {
    padding: 4px 10px;
    font-size: 12px;
}

.hh-tag--primary {
    --_color: var(--hh-color-primary);
    --_bg: var(--hh-color-primary-soft);
    --_border: var(--hh-color-primary-border);
}

.hh-tag--info {
    --_color: var(--hh-color-info);
    --_bg: var(--hh-color-info-soft);
    --_border: var(--hh-color-info-border);
}

.hh-tag--success {
    --_color: var(--hh-color-success);
    --_bg: var(--hh-color-success-soft);
    --_border: var(--hh-color-success-border);
}

.hh-tag--warning {
    --_color: var(--hh-color-warning);
    --_bg: var(--hh-color-warning-soft);
    --_border: var(--hh-color-warning-border);
}

.hh-tag--danger {
    --_color: var(--hh-color-danger);
    --_bg: var(--hh-color-danger-soft);
    --_border: var(--hh-color-danger-border);
}

.hh-tag--neutral {
    --_color: var(--hh-color-neutral);
    --_bg: var(--hh-color-neutral-soft);
    --_border: var(--hh-color-neutral-border);
}

.hh-tag__dot {
    width: 6px;
    height: 6px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--_color);
}

.hh-tag__label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
}
</style>
