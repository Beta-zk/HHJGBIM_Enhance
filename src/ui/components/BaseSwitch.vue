<template>
  <button
    type="button"
    class="hh-switch"
    :class="[`hh-switch--${size}`, { 'is-checked': modelValue }]"
    role="switch"
    :aria-checked="modelValue"
    :aria-label="ariaLabel || undefined"
    :disabled="disabled"
    :style="switchStyle"
    @click="toggle"
  >
    <span class="hh-switch__thumb" aria-hidden="true"></span>
  </button>
</template>

<script setup lang="ts">
/**
 * @component BaseSwitch
 * @description 通用开关。预留 size / activeColor / inactiveColor / disabled 参数。
 */
import { computed } from 'vue';
import type { ComponentSize } from '../types';

const props = withDefaults(defineProps<{
    modelValue?: boolean;
    size?: Extract<ComponentSize, 'sm' | 'md' | 'lg'>;
    disabled?: boolean;
    activeColor?: string;
    inactiveColor?: string;
    ariaLabel?: string;
}>(), {
    modelValue: false,
    size: 'md',
    disabled: false,
    activeColor: '',
    inactiveColor: '',
    ariaLabel: ''
});

const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void;
    (e: 'change', value: boolean): void;
}>();

const switchStyle = computed<Record<string, string | undefined>>(() => ({
    '--hh-switch-active': props.activeColor || undefined,
    '--hh-switch-inactive': props.inactiveColor || undefined
}));

const toggle = (): void => {
    if (props.disabled) return;
    const next = !props.modelValue;
    emit('update:modelValue', next);
    emit('change', next);
};
</script>

<style scoped>
.hh-switch {
    --_w: 40px;
    --_h: 22px;
    --_thumb: 18px;
    position: relative;
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    box-sizing: border-box;
    width: var(--_w);
    height: var(--_h);
    margin: 0;
    padding: 0;
    background: var(--hh-switch-inactive, var(--hh-border-strong));
    border: none;
    border-radius: 999px;
    cursor: pointer;
    outline: none;
    transition: background-color var(--hh-duration-normal) var(--hh-ease), box-shadow var(--hh-duration-fast) var(--hh-ease);
}

.hh-switch--sm {
    --_w: 32px;
    --_h: 18px;
    --_thumb: 14px;
}

.hh-switch--md {
    --_w: 40px;
    --_h: 22px;
    --_thumb: 18px;
}

.hh-switch--lg {
    --_w: 48px;
    --_h: 26px;
    --_thumb: 22px;
}

.hh-switch.is-checked {
    background: var(--hh-switch-active, var(--hh-color-primary));
}

.hh-switch:focus-visible {
    box-shadow: var(--hh-shadow-focus);
}

.hh-switch:disabled {
    opacity: 0.55;
    cursor: not-allowed;
}

.hh-switch__thumb {
    position: absolute;
    top: 2px;
    left: 2px;
    width: var(--_thumb);
    height: var(--_thumb);
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.25);
    transition: transform var(--hh-duration-normal) var(--hh-ease);
}

.hh-switch.is-checked .hh-switch__thumb {
    transform: translateX(calc(var(--_w) - var(--_thumb) - 4px));
}
</style>
