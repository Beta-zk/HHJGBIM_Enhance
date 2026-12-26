<template>
  <div
    v-if="show"
    class="hh-modal-overlay hh-scroll"
    :style="{ zIndex: String(zIndex) }"
    @click.self="handleMaskClick"
  >
    <div
      class="hh-modal-panel"
      :style="panelStyle"
      role="dialog"
      aria-modal="true"
      :aria-label="ariaLabel || title || '对话框'"
    >
      <header v-if="showHeader" class="hh-modal-header">
        <div class="hh-modal-header-main">
          <slot name="header">
            <h3 v-if="title" class="hh-modal-title">{{ title }}</h3>
          </slot>
        </div>
        <div v-if="$slots['header-extra']" class="hh-modal-header-extra">
          <slot name="header-extra" />
        </div>
        <BaseButton
          v-if="closable"
          class="hh-modal-close"
          variant="ghost"
          size="sm"
          icon-only
          title="关闭"
          aria-label="关闭"
          @click="requestClose"
        >
          <span class="hh-modal-close-icon" aria-hidden="true">×</span>
        </BaseButton>
      </header>

      <div
        class="hh-modal-body"
        :class="{
          'is-padded': padded,
          'is-scrollable': scrollable,
          'hh-scroll': scrollable
        }"
      >
        <slot />
      </div>

      <footer v-if="$slots.footer" class="hh-modal-footer">
        <slot name="footer" />
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * @component BaseModal
 * @description 通用模态弹窗。预留 show / width / minWidth / maxWidth / maxHeight / zIndex /
 * closable / closeOnMask / closeOnEsc / padded / scrollable 等参数；
 * 内置遮罩点击、Esc 栈顶关闭、aria 语义与关闭按钮。
 */
import { computed, onBeforeUnmount, onMounted, watch } from 'vue';
import { createModalId, isTopModal, pushModal, removeModal } from '../modalStack';
import { Z_INDEX } from '../tokens';
import { toCssSize } from '../utils';
import BaseButton from './BaseButton.vue';

const props = withDefaults(defineProps<{
    /** 显隐（支持 v-model:show） */
    show: boolean;
    title?: string;
    width?: string | number;
    minWidth?: string | number;
    maxWidth?: string | number;
    maxHeight?: string | number;
    /** 弹窗层级 */
    zIndex?: number;
    closable?: boolean;
    closeOnMask?: boolean;
    closeOnEsc?: boolean;
    /** 弹窗内容区是否保留默认内边距 */
    padded?: boolean;
    /** 内容区是否自带滚动（弹窗内部自定义布局时可关闭） */
    scrollable?: boolean;
    showHeader?: boolean;
    ariaLabel?: string;
}>(), {
    title: '',
    width: '480px',
    maxWidth: '94vw',
    maxHeight: '86vh',
    zIndex: Z_INDEX.modal,
    closable: true,
    closeOnMask: true,
    closeOnEsc: true,
    padded: true,
    scrollable: true,
    showHeader: true,
    ariaLabel: ''
});

const emit = defineEmits<{
    (e: 'update:show', value: boolean): void;
    (e: 'close'): void;
}>();

const modalId = createModalId();

const panelStyle = computed<Record<string, string | undefined>>(() => ({
    width: toCssSize(props.width),
    minWidth: toCssSize(props.minWidth),
    maxWidth: toCssSize(props.maxWidth),
    maxHeight: toCssSize(props.maxHeight)
}));

const requestClose = (): void => {
    emit('update:show', false);
    emit('close');
};

const handleMaskClick = (): void => {
    if (!props.closeOnMask) return;
    requestClose();
};

const handleKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !props.show || !props.closeOnEsc) return;
    if (!isTopModal(modalId)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    requestClose();
};

watch(
    () => props.show,
    (visible) => {
        if (visible) pushModal(modalId);
        else removeModal(modalId);
    },
    { immediate: true }
);

onMounted(() => {
    window.addEventListener('keydown', handleKeydown, true);
});

onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown, true);
    removeModal(modalId);
});
</script>

<style scoped>
.hh-modal-overlay {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: var(--hh-overlay);
    backdrop-filter: blur(var(--hh-overlay-blur));
    font-family: var(--hh-font-family);
    color: var(--hh-text);
    animation: hh-modal-overlay-in var(--hh-duration-normal) var(--hh-ease);
}

.hh-modal-panel {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    width: 480px;
    max-width: 94vw;
    max-height: 86vh;
    overflow: hidden;
    background: var(--hh-bg);
    border: 1px solid var(--hh-border);
    border-radius: var(--hh-radius-xl);
    box-shadow: var(--hh-shadow-lg);
    animation: hh-modal-panel-in var(--hh-duration-normal) var(--hh-ease);
}

.hh-modal-header {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
    padding: 16px 20px;
    background: var(--hh-bg);
    border-bottom: 1px solid var(--hh-border);
}

.hh-modal-header-main {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
    min-width: 0;
}

.hh-modal-title {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--hh-text);
}

.hh-modal-header-extra {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
}

.hh-modal-close {
    flex-shrink: 0;
}

.hh-modal-close-icon {
    display: inline-block;
    font-size: 20px;
    line-height: 1;
    font-weight: 400;
    transform: translateY(-1px);
}

.hh-modal-body {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    overflow: hidden;
}

.hh-modal-body.is-padded {
    padding: 20px;
}

.hh-modal-body.is-scrollable {
    overflow: auto;
}

.hh-modal-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    flex-shrink: 0;
    padding: 14px 20px;
    background: var(--hh-bg);
    border-top: 1px solid var(--hh-border);
}

@keyframes hh-modal-overlay-in {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

@keyframes hh-modal-panel-in {
    from {
        opacity: 0;
        transform: translateY(8px) scale(0.98);
    }
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}
</style>
