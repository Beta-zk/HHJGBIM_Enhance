<template>
  <div class="hh-pagination" :class="[`hh-pagination--${size}`, { 'is-disabled': disabled }]">
    <span v-if="showSummary" class="hh-pagination__summary">{{ summaryText }}</span>
    <div class="hh-pagination__controls">
      <BaseSelect
        :model-value="pageSize"
        :options="sizeOptions"
        :size="size === 'sm' ? 'sm' : 'md'"
        :disabled="disabled"
        :aria-label="'每页条数'"
        :width="size === 'sm' ? '104px' : '112px'"
        @update:model-value="handleSizeChange"
      />
      <BaseButton
        variant="default"
        :size="size === 'sm' ? 'sm' : 'md'"
        :disabled="disabled || page <= 1"
        @click="goTo(page - 1)"
      >上一页</BaseButton>
      <BaseButton
        variant="default"
        :size="size === 'sm' ? 'sm' : 'md'"
        :disabled="disabled || page >= totalPages"
        @click="goTo(page + 1)"
      >下一页</BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * @component BasePagination
 * @description 通用分页条：支持页码/每页条数受控、页码变化与条数变化事件，预留 size / pageSizes / showSummary 参数。
 */
import { computed } from 'vue';
import BaseButton from './BaseButton.vue';
import BaseSelect from './BaseSelect.vue';

const props = withDefaults(defineProps<{
    page: number;
    pageSize: number;
    total: number;
    pageSizes?: number[];
    size?: 'sm' | 'md';
    disabled?: boolean;
    showSummary?: boolean;
}>(), {
    pageSizes: () => [10, 20, 50, 100],
    size: 'sm',
    disabled: false,
    showSummary: true
});

const emit = defineEmits<{
    (e: 'update:page', page: number): void;
    (e: 'update:pageSize', pageSize: number): void;
    (e: 'page-change', page: number): void;
    (e: 'page-size-change', pageSize: number): void;
    (e: 'change', payload: { page: number; pageSize: number }): void;
}>();

const totalPages = computed<number>(() => {
    const pageSize = Math.max(1, Number(props.pageSize) || 1);
    const total = Math.max(0, Number(props.total) || 0);
    return Math.max(1, Math.ceil(total / pageSize));
});

const summaryText = computed<string>(() => `共 ${props.total} 条，第 ${props.page} / ${totalPages.value} 页`);

const sizeOptions = computed(() => props.pageSizes.map(size => ({
    label: `${size} 条/页`,
    value: size
})));

const goTo = (targetPage: number): void => {
    if (props.disabled) return;
    const next = Math.min(Math.max(1, targetPage), totalPages.value);
    if (next === props.page) return;
    emit('update:page', next);
    emit('page-change', next);
    emit('change', { page: next, pageSize: props.pageSize });
};

const handleSizeChange = (value: string | number): void => {
    if (props.disabled) return;
    const nextSize = Number(value);
    if (!Number.isFinite(nextSize) || nextSize <= 0 || nextSize === props.pageSize) return;
    emit('update:pageSize', nextSize);
    emit('update:page', 1);
    emit('page-size-change', nextSize);
    emit('change', { page: 1, pageSize: nextSize });
};
</script>

<style scoped>
.hh-pagination {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    font-family: var(--hh-font-family);
    font-size: 12px;
    color: var(--hh-text-muted);
}

.hh-pagination__summary {
    line-height: 1.5;
}

.hh-pagination__controls {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
}
</style>
