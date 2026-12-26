<template>
  <input
    class="hh-input"
    :class="[`hh-input--${size}`, { 'is-invalid': invalid }]"
    :style="inputStyle"
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :maxlength="maxlength"
    :aria-label="ariaLabel"
    :aria-invalid="invalid || undefined"
    @input="handleInput"
    @change="handleChange"
  />
</template>

<script setup lang="ts">
/**
 * @component BaseInput
 * @description 通用输入框。预留 type / size / width / color / invalid 等参数；
 * 根节点即原生 input，未声明的原生事件（blur / focus / keydown 等）可直接透传。
 */
import { computed } from 'vue';
import type { ComponentSize } from '../types';
import { toCssSize } from '../utils';

const props = withDefaults(defineProps<{
    modelValue?: string | number;
    type?: string;
    placeholder?: string;
    size?: ComponentSize;
    disabled?: boolean;
    readonly?: boolean;
    invalid?: boolean;
    /** 输入框宽度（数字自动补 px） */
    width?: string | number;
    maxlength?: number;
    ariaLabel?: string;
    /** 单次调用覆盖聚焦主色 */
    color?: string;
}>(), {
    modelValue: '',
    type: 'text',
    placeholder: '',
    size: 'md',
    disabled: false,
    readonly: false,
    invalid: false,
    maxlength: undefined,
    ariaLabel: '',
    color: ''
});

const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void;
    (e: 'change', value: string, event: Event): void;
}>();

const inputStyle = computed<Record<string, string | undefined>>(() => ({
    width: toCssSize(props.width),
    '--hh-input-accent': props.color || undefined
}));

const handleInput = (event: Event): void => {
    emit('update:modelValue', (event.target as HTMLInputElement).value);
};

const handleChange = (event: Event): void => {
    emit('change', (event.target as HTMLInputElement).value, event);
};
</script>

<style scoped>
.hh-input {
    box-sizing: border-box;
    display: block;
    width: 100%;
    min-width: 0;
    margin: 0;
    font-family: inherit;
    font-size: 13px;
    color: var(--hh-text);
    background: var(--hh-bg);
    border: 1px solid var(--hh-border-strong);
    border-radius: var(--hh-radius-md);
    outline: none;
    appearance: none;
    -webkit-appearance: none;
    transition:
        border-color var(--hh-duration-fast) var(--hh-ease),
        box-shadow var(--hh-duration-fast) var(--hh-ease),
        background-color var(--hh-duration-fast) var(--hh-ease);
}

.hh-input--xs {
    height: 24px;
    padding: 0 8px;
    font-size: 12px;
    border-radius: var(--hh-radius-sm);
}

.hh-input--sm {
    height: 28px;
    padding: 0 10px;
    font-size: 12px;
    border-radius: var(--hh-radius-sm);
}

.hh-input--md {
    height: 34px;
    padding: 0 12px;
    font-size: 13px;
    border-radius: var(--hh-radius-md);
}

.hh-input--lg {
    height: 40px;
    padding: 0 14px;
    font-size: 14px;
    border-radius: var(--hh-radius-md);
}

.hh-input::placeholder {
    color: var(--hh-text-muted);
}

.hh-input:hover:not(:disabled):not(:focus) {
    border-color: var(--hh-border-hover);
}

.hh-input:focus {
    border-color: var(--hh-input-accent, var(--hh-color-primary));
    box-shadow: var(--hh-shadow-focus);
}

.hh-input:disabled {
    background: var(--hh-bg-muted);
    color: var(--hh-text-muted);
    cursor: not-allowed;
    opacity: 0.75;
}

.hh-input.is-invalid {
    border-color: var(--hh-color-danger);
}

.hh-input.is-invalid:focus {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--hh-color-danger) 18%, transparent);
}
</style>
