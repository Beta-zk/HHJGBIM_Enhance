<template>
  <BaseFloatingPanel
    :show="store.visible"
    :title="`构件清单（共 ${store.items.length} 条）`"
    :width="380"
    :height="420"
    :z-index="Z_INDEX.floating"
    @update:show="handleVisible"
  >
    <div v-if="store.items.length === 0" class="result-empty">
      <BaseEmpty description="暂无构件数据" size="sm" />
    </div>
    <div v-else class="result-list">
      <div
        v-for="(code, index) in store.items"
        :key="`${index}-${code}`"
        class="result-item"
        :title="code"
      >{{ code }}</div>
    </div>
  </BaseFloatingPanel>
</template>

<script setup lang="ts">
import { BaseEmpty, BaseFloatingPanel, Z_INDEX } from '../../../ui';
import { barcodeResultStore } from '../resultStore';

const store = barcodeResultStore;

const handleVisible = (visible: boolean): void => {
    if (!visible) store.close();
};
</script>

<style scoped>
.result-list {
    display: flex;
    flex-direction: column;
}

.result-item {
    padding: 8px 12px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 13px;
    line-height: 1.5;
    color: var(--hh-text-secondary);
    border-bottom: 1px solid var(--hh-border);
    word-break: break-all;
    user-select: text;
}

.result-item:last-child {
    border-bottom: none;
}

.result-empty {
    padding: 16px 12px;
}
</style>
