<template>
  <aside
    class="hh-side-panel"
    :class="[`hh-side-panel--${side}`, { 'is-open': modelValue }]"
    :style="panelStyle"
    :aria-label="ariaLabel || title || '侧边面板'"
  >
    <button
      type="button"
      class="hh-side-panel__handle"
      :title="modelValue ? '收起面板' : '展开面板'"
      :aria-label="modelValue ? '收起面板' : '展开面板'"
      :aria-expanded="modelValue"
      @click="toggle"
    >
      <span class="hh-side-panel__handle-icon" aria-hidden="true">{{ handleText }}</span>
    </button>
    <div class="hh-side-panel__inner">
      <header v-if="title || $slots.header" class="hh-side-panel__header">
        <slot name="header">
          <h3 class="hh-side-panel__title">{{ title }}</h3>
        </slot>
      </header>
      <div class="hh-side-panel__body hh-scroll">
        <slot />
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
/**
 * @component BaseSidePanel
 * @description 可折叠侧边悬浮面板（当前用于 Shell 入口面板）。预留 side / width / zIndex / modelValue 参数。
 */
import { computed } from 'vue';
import { Z_INDEX } from '../tokens';
import { toCssSize } from '../utils';

const props = withDefaults(defineProps<{
    modelValue?: boolean;
    side?: 'left' | 'right';
    title?: string;
    width?: string | number;
    zIndex?: number;
    ariaLabel?: string;
}>(), {
    modelValue: false,
    side: 'right',
    title: '',
    width: 220,
    zIndex: Z_INDEX.panel,
    ariaLabel: ''
});

const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void;
}>();

const panelStyle = computed<Record<string, string | undefined>>(() => ({
    width: toCssSize(props.width),
    zIndex: String(props.zIndex)
}));

const handleText = computed<string>(() => {
    if (props.side === 'right') return props.modelValue ? '›' : '‹';
    return props.modelValue ? '‹' : '›';
});

const toggle = (): void => {
    emit('update:modelValue', !props.modelValue);
};
</script>

<style scoped>
.hh-side-panel {
    position: fixed;
    top: 50%;
    display: flex;
    flex-direction: column;
    max-height: 75vh;
    box-sizing: border-box;
    font-family: var(--hh-font-family);
    color: var(--hh-text);
    background: var(--hh-bg);
    border: 1px solid var(--hh-border);
    box-shadow: var(--hh-shadow-lg);
    transition: transform var(--hh-duration-slow) var(--hh-ease);
}

.hh-side-panel--right {
    right: 0;
    border-right: none;
    border-radius: var(--hh-radius-lg) 0 0 var(--hh-radius-lg);
    transform: translate(100%, -50%);
}

.hh-side-panel--right.is-open {
    transform: translate(0, -50%);
}

.hh-side-panel--left {
    left: 0;
    border-left: none;
    border-radius: 0 var(--hh-radius-lg) var(--hh-radius-lg) 0;
    transform: translate(-100%, -50%);
}

.hh-side-panel--left.is-open {
    transform: translate(0, -50%);
}

.hh-side-panel__handle {
    position: absolute;
    top: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 48px;
    margin: 0;
    padding: 0;
    font-family: inherit;
    color: var(--hh-color-primary);
    background: var(--hh-bg);
    border: 1px solid var(--hh-border);
    box-shadow: var(--hh-shadow-md);
    cursor: pointer;
    outline: none;
    transform: translateY(-50%);
    transition:
        background-color var(--hh-duration-fast) var(--hh-ease),
        color var(--hh-duration-fast) var(--hh-ease),
        box-shadow var(--hh-duration-fast) var(--hh-ease);
}

.hh-side-panel--right .hh-side-panel__handle {
    left: -36px;
    border-right: none;
    border-radius: 10px 0 0 10px;
}

.hh-side-panel--left .hh-side-panel__handle {
    right: -36px;
    border-left: none;
    border-radius: 0 10px 10px 0;
}

.hh-side-panel__handle:hover {
    background: var(--hh-color-primary-soft);
}

.hh-side-panel__handle:focus-visible {
    box-shadow: var(--hh-shadow-focus);
}

.hh-side-panel__handle-icon {
    font-size: 20px;
    font-weight: 700;
    line-height: 1;
    transform: translateY(-1px);
}

.hh-side-panel__inner {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    overflow: hidden;
}

.hh-side-panel__header {
    flex-shrink: 0;
    padding: 14px 16px;
    border-bottom: 1px solid var(--hh-border);
}

.hh-side-panel__title {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--hh-text);
    text-align: center;
}

.hh-side-panel__body {
    flex: 1;
    min-height: 0;
    overflow: auto;
    padding: 12px;
}
</style>
