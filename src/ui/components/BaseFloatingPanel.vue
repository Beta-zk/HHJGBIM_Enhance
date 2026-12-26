<template>
  <div
    v-if="show"
    ref="panelRef"
    class="hh-floating-panel"
    :class="{ 'is-dragging': isDragging }"
    :style="panelStyle"
    role="dialog"
    aria-modal="false"
    :aria-label="ariaLabel || title || '悬浮面板'"
  >
    <header
      class="hh-floating-panel__header"
      :class="{ 'is-draggable': draggable }"
      @mousedown="handleHeaderMouseDown"
    >
      <div class="hh-floating-panel__title">
        <slot name="header">{{ title }}</slot>
      </div>
      <div class="hh-floating-panel__extra">
        <slot name="header-extra" />
        <BaseButton
          v-if="closable"
          variant="ghost"
          size="xs"
          icon-only
          title="关闭"
          aria-label="关闭"
          @mousedown.stop
          @click="requestClose"
        >
          <span class="hh-floating-panel__close" aria-hidden="true">×</span>
        </BaseButton>
      </div>
    </header>
    <div class="hh-floating-panel__body hh-scroll" :class="{ 'is-padded': padded }">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * @component BaseFloatingPanel
 * @description 可拖拽悬浮面板。预留 show / title / width / height / maxHeight / initialX / initialY /
 * zIndex / draggable / closable / padded 参数；基于 useDraggable 实现视口边界钳制。
 */
import { computed, ref } from 'vue';
import { useDraggable } from '../composables/useDraggable';
import { Z_INDEX } from '../tokens';
import { toCssSize } from '../utils';
import BaseButton from './BaseButton.vue';

const props = withDefaults(defineProps<{
    show: boolean;
    title?: string;
    width?: string | number;
    height?: string | number;
    maxHeight?: string | number;
    initialX?: number;
    initialY?: number;
    zIndex?: number;
    draggable?: boolean;
    closable?: boolean;
    padded?: boolean;
    ariaLabel?: string;
}>(), {
    title: '',
    width: 380,
    height: undefined,
    maxHeight: 'calc(100vh - 16px)',
    initialX: 40,
    initialY: 90,
    zIndex: Z_INDEX.floating,
    draggable: true,
    closable: true,
    padded: false,
    ariaLabel: ''
});

const emit = defineEmits<{
    (e: 'update:show', value: boolean): void;
    (e: 'close'): void;
}>();

const panelRef = ref<HTMLElement | null>(null);
const { position, startDrag, isDragging } = useDraggable({
    initialX: props.initialX,
    initialY: props.initialY,
    containerRef: panelRef
});

const panelStyle = computed<Record<string, string | undefined>>(() => ({
    left: `${position.value.x}px`,
    top: `${position.value.y}px`,
    width: toCssSize(props.width),
    height: toCssSize(props.height),
    maxHeight: toCssSize(props.maxHeight),
    zIndex: String(props.zIndex)
}));

const handleHeaderMouseDown = (event: MouseEvent): void => {
    if (!props.draggable) return;
    const target = event.target as HTMLElement | null;
    if (target && typeof target.closest === 'function' && target.closest('button, a, input, select, textarea, [data-no-drag]')) {
        return;
    }
    startDrag(event);
};

const requestClose = (): void => {
    emit('update:show', false);
    emit('close');
};
</script>

<style scoped>
.hh-floating-panel {
    position: fixed;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-sizing: border-box;
    font-family: var(--hh-font-family);
    color: var(--hh-text);
    background: var(--hh-bg);
    border: 1px solid var(--hh-border);
    border-radius: var(--hh-radius-lg);
    box-shadow: var(--hh-shadow-lg);
}

.hh-floating-panel.is-dragging {
    user-select: none;
}

.hh-floating-panel__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-shrink: 0;
    height: 44px;
    padding: 0 10px 0 14px;
    background: var(--hh-bg-subtle);
    border-bottom: 1px solid var(--hh-border);
    user-select: none;
}

.hh-floating-panel__header.is-draggable {
    cursor: move;
}

.hh-floating-panel__title {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    font-size: 14px;
    font-weight: 600;
    color: var(--hh-text);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.hh-floating-panel__extra {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
}

.hh-floating-panel__close {
    display: inline-block;
    font-size: 18px;
    font-weight: 400;
    line-height: 1;
}

.hh-floating-panel__body {
    flex: 1;
    min-height: 0;
    overflow: auto;
    cursor: default;
}

.hh-floating-panel__body.is-padded {
    padding: 12px;
}
</style>
