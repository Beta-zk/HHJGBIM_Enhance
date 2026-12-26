<template>
  <BaseSidePanel v-model="isExpanded" title="增强面板" :width="220" :z-index="Z_INDEX.panel">
    <div class="shell-entries">
      <BaseButton
        v-for="entry in sortedEntries"
        :key="entry.id"
        class="shell-entry"
        variant="default"
        size="md"
        block
        align="left"
        :disabled="entry.disabled ? entry.disabled() : false"
        @click="entry.action()"
      >
        {{ entry.text ? entry.text() : (entry.icon ? entry.icon + ' ' : '') + entry.label }}
      </BaseButton>
    </div>
  </BaseSidePanel>

  <!-- 全局插件组件动态装配区（沙箱映射） -->
  <component v-for="[id, comp] in uiStore.activeComponents" :is="comp" :key="id" />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { BaseButton, BaseSidePanel, Z_INDEX } from '../../ui';
import { uiStore } from './uiStore';
import { panelStore } from './panelStore';

const isExpanded = ref(false);

const sortedEntries = computed(() => panelStore.sorted);
</script>

<style scoped>
.shell-entries {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.shell-entry :deep(.hh-btn__label) {
    width: 100%;
}
</style>
