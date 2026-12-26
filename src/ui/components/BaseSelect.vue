<template>
  <div
    class="hh-select"
    :class="[`hh-select--${size}`, { 'is-disabled': disabled }]"
    :style="wrapperStyle"
  >
    <select
      class="hh-select__native"
      :value="selectedValue"
      :disabled="disabled"
      :aria-label="ariaLabel || undefined"
      @change="handleChange"
    >
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <option
        v-for="option in options"
        :key="String(option.value)"
        :value="String(option.value)"
        :disabled="option.disabled"
      >
        {{ option.label }}
      </option>
    </select>
    <svg class="hh-select__chevron" viewBox="0 0 24 24" width="14" height="14" fill="none"
      stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 9l6 6 6-6"></path>
    </svg>
  </div>
</template>

<script setup lang="ts">
/**
 * @component BaseSelect
 * @description 通用下拉选择器（原生 select 增强样式）。预留 size / width / disabled / placeholder 参数。
 */
import { computed } from 'vue';
import type { ComponentSize, SelectOption } from '../types';
import { toCssSize } from '../utils';

const props = withDefaults(defineProps<{
    modelValue?: string | number;
    options: SelectOption[];
    size?: ComponentSize;
    disabled?: boolean;
    placeholder?: string;
    width?: string | number;
    ariaLabel?: string;
}>(), {
    modelValue: '',
    size: 'md',
    disabled: false,
    placeholder: '',
    width: undefined,
    ariaLabel: ''
});

const emit = defineEmits<{
    (e: 'update:modelValue', value: string | number): void;
    (e: 'change', value: string | number, option?: SelectOption): void;
}>();

const selectedValue = computed<string>(() => {
    if (props.modelValue === undefined || props.modelValue === null) return '';
    return String(props.modelValue);
});

const wrapperStyle = computed<Record<string, string | undefined>>(() => ({
    width: toCssSize(props.width)
}));

const handleChange = (event: Event): void => {
    const raw = (event.target as HTMLSelectElement).value;
    const matched = props.options.find(option => String(option.value) === raw);
    const value = matched ? matched.value : raw;
    emit('update:modelValue', value);
    emit('change', value, matched);
};
</script>

<style scoped>
.hh-select {
    position: relative;
    display: inline-block;
    width: 100%;
    font-family: inherit;
}

.hh-select__native {
    box-sizing: border-box;
    display: block;
    width: 100%;
    height: 34px;
    margin: 0;
    padding: 0 28px 0 12px;
    font-family: inherit;
    font-size: 13px;
    color: var(--hh-text);
    background: var(--hh-bg);
    border: 1px solid var(--hh-border-strong);
    border-radius: var(--hh-radius-md);
    outline: none;
    cursor: pointer;
    appearance: none;
    -webkit-appearance: none;
    transition:
        border-color var(--hh-duration-fast) var(--hh-ease),
        box-shadow var(--hh-duration-fast) var(--hh-ease),
        background-color var(--hh-duration-fast) var(--hh-ease);
}

.hh-select--xs .hh-select__native {
    height: 24px;
    padding: 0 24px 0 8px;
    font-size: 12px;
    border-radius: var(--hh-radius-sm);
}

.hh-select--sm .hh-select__native {
    height: 28px;
    padding: 0 26px 0 10px;
    font-size: 12px;
    border-radius: var(--hh-radius-sm);
}

.hh-select--md .hh-select__native {
    height: 34px;
    font-size: 13px;
}

.hh-select--lg .hh-select__native {
    height: 40px;
    font-size: 14px;
}

.hh-select__native:hover:not(:disabled) {
    border-color: var(--hh-border-hover);
}

.hh-select__native:focus {
    border-color: var(--hh-color-primary);
    box-shadow: var(--hh-shadow-focus);
}

.hh-select__native:disabled {
    background: var(--hh-bg-muted);
    color: var(--hh-text-muted);
    cursor: not-allowed;
    opacity: 0.75;
}

.hh-select__chevron {
    position: absolute;
    top: 50%;
    right: 9px;
    transform: translateY(-50%);
    color: var(--hh-text-muted);
    pointer-events: none;
}

.hh-select.is-disabled .hh-select__chevron {
    opacity: 0.6;
}
</style>
