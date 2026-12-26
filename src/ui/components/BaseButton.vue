<template>
  <button
    class="hh-btn"
    :class="[
      `hh-btn--${size}`,
      `hh-btn--${variant}`,
      `hh-btn--align-${align}`,
      {
        'hh-btn--block': block,
        'hh-btn--icon': iconOnly,
        'is-loading': loading
      }
    ]"
    :type="nativeType"
    :disabled="disabled || loading"
    :title="title || ariaLabel || undefined"
    :aria-label="ariaLabel || title || undefined"
    :aria-busy="loading || undefined"
    :style="buttonStyle"
  >
    <span v-if="loading || $slots.icon" class="hh-btn__icon">
      <BaseSpinner v-if="loading" :size="spinnerSize" color="currentColor" />
      <slot v-else name="icon" />
    </span>
    <span v-if="$slots.default && !(iconOnly && loading)" class="hh-btn__label">
      <slot />
    </span>
  </button>
</template>

<script setup lang="ts">
/**
 * @component BaseButton
 * @description 通用按钮。预留 variant / size / color / block / iconOnly / align 参数，
 * 支持图标插槽与加载态；加载中自动禁用并切换为 spinner。
 */
import { computed } from 'vue';
import type { ButtonVariant, ComponentSize } from '../types';
import BaseSpinner from './BaseSpinner.vue';

const props = withDefaults(defineProps<{
    /** 视觉语义 */
    variant?: ButtonVariant;
    /** 尺寸档位 */
    size?: ComponentSize;
    disabled?: boolean;
    loading?: boolean;
    block?: boolean;
    iconOnly?: boolean;
    /** 文本对齐方式（大块入口按钮可使用 left） */
    align?: 'left' | 'center';
    nativeType?: 'button' | 'submit' | 'reset';
    title?: string;
    ariaLabel?: string;
    /** 单次调用覆盖主题色（十六进制等合法 CSS 颜色） */
    color?: string;
}>(), {
    variant: 'default',
    size: 'md',
    disabled: false,
    loading: false,
    block: false,
    iconOnly: false,
    align: 'center',
    nativeType: 'button',
    title: '',
    ariaLabel: ''
});

const spinnerSize = computed<number>(() => (props.size === 'xs' || props.size === 'sm' ? 12 : 14));

const buttonStyle = computed<Record<string, string>>(() => {
    const style: Record<string, string> = {};
    if (!props.color) return style;

    const color = props.color;
    style['--hh-btn-accent'] = color;
    style['--hh-btn-accent-hover'] = `color-mix(in srgb, ${color} 86%, #000)`;
    style['--hh-btn-accent-soft'] = `color-mix(in srgb, ${color} 12%, #fff)`;
    style['--hh-btn-accent-border'] = `color-mix(in srgb, ${color} 32%, #fff)`;
    style['--hh-btn-accent-ring'] = `color-mix(in srgb, ${color} 22%, transparent)`;
    return style;
});
</script>

<style scoped>
.hh-btn {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: var(--_h, 34px);
    margin: 0;
    padding: 0 14px;
    font-family: inherit;
    font-size: 13px;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    border: 1px solid transparent;
    border-radius: var(--hh-radius-md);
    cursor: pointer;
    user-select: none;
    outline: none;
    appearance: none;
    -webkit-appearance: none;
    transition:
        background-color var(--hh-duration-fast) var(--hh-ease),
        border-color var(--hh-duration-fast) var(--hh-ease),
        color var(--hh-duration-fast) var(--hh-ease),
        box-shadow var(--hh-duration-fast) var(--hh-ease);
}

.hh-btn:focus-visible {
    box-shadow: var(--hh-btn-accent-ring, var(--hh-shadow-focus));
}

.hh-btn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
}

.hh-btn--block {
    width: 100%;
}

.hh-btn--icon {
    width: var(--_h, 34px);
    padding: 0;
}

.hh-btn--align-left {
    justify-content: flex-start;
    text-align: left;
}

.hh-btn--align-left .hh-btn__label {
    flex: 1;
    min-width: 0;
}

.hh-btn--xs {
    --_h: 24px;
    padding: 0 8px;
    font-size: 12px;
    border-radius: var(--hh-radius-sm);
}

.hh-btn--sm {
    --_h: 28px;
    padding: 0 10px;
    font-size: 12px;
    border-radius: var(--hh-radius-sm);
}

.hh-btn--md {
    --_h: 34px;
    padding: 0 14px;
    font-size: 13px;
    border-radius: var(--hh-radius-md);
}

.hh-btn--lg {
    --_h: 40px;
    padding: 0 18px;
    font-size: 14px;
    border-radius: var(--hh-radius-md);
}

.hh-btn--primary {
    background: var(--hh-btn-accent, var(--hh-color-primary));
    border-color: var(--hh-btn-accent, var(--hh-color-primary));
    color: var(--hh-text-on-primary);
}

.hh-btn--primary:hover:not(:disabled) {
    background: var(--hh-btn-accent-hover, var(--hh-color-primary-hover));
    border-color: var(--hh-btn-accent-hover, var(--hh-color-primary-hover));
}

.hh-btn--default {
    background: var(--hh-bg);
    border-color: var(--hh-border-strong);
    color: var(--hh-text-secondary);
}

.hh-btn--default:hover:not(:disabled) {
    background: var(--hh-btn-accent-soft, var(--hh-color-primary-soft));
    border-color: var(--hh-btn-accent, var(--hh-color-primary));
    color: var(--hh-btn-accent, var(--hh-color-primary));
}

.hh-btn--ghost {
    background: transparent;
    border-color: transparent;
    color: var(--hh-text-secondary);
}

.hh-btn--ghost:hover:not(:disabled) {
    background: var(--hh-bg-muted);
    color: var(--hh-text);
}

.hh-btn--danger {
    background: var(--hh-btn-accent, var(--hh-color-danger));
    border-color: var(--hh-btn-accent, var(--hh-color-danger));
    color: var(--hh-text-on-primary);
}

.hh-btn--danger:hover:not(:disabled) {
    background: var(--hh-btn-accent-hover, color-mix(in srgb, var(--hh-color-danger) 86%, #000));
    border-color: var(--hh-btn-accent-hover, color-mix(in srgb, var(--hh-color-danger) 86%, #000));
}

.hh-btn--success {
    background: var(--hh-btn-accent, var(--hh-color-success));
    border-color: var(--hh-btn-accent, var(--hh-color-success));
    color: var(--hh-text-on-primary);
}

.hh-btn--success:hover:not(:disabled) {
    background: var(--hh-btn-accent-hover, color-mix(in srgb, var(--hh-color-success) 86%, #000));
    border-color: var(--hh-btn-accent-hover, color-mix(in srgb, var(--hh-color-success) 86%, #000));
}

.hh-btn--warning {
    background: var(--hh-btn-accent, var(--hh-color-warning));
    border-color: var(--hh-btn-accent, var(--hh-color-warning));
    color: var(--hh-text-on-primary);
}

.hh-btn--warning:hover:not(:disabled) {
    background: var(--hh-btn-accent-hover, color-mix(in srgb, var(--hh-color-warning) 86%, #000));
    border-color: var(--hh-btn-accent-hover, color-mix(in srgb, var(--hh-color-warning) 86%, #000));
}

.hh-btn__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.hh-btn__label {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
}
</style>
