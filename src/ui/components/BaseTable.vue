<template>
  <div class="hh-table-wrap" :class="`hh-table--${size}`">
    <div class="hh-table-scroll hh-scroll" :style="scrollStyle">
      <table class="hh-table">
        <colgroup v-if="columns.length">
          <col v-for="column in columns" :key="`col-${column.key}`" :style="colStyle(column)" />
        </colgroup>
        <thead v-if="showHeader" class="hh-table__head">
          <tr>
            <th
              v-for="column in columns"
              :key="`th-${column.key}`"
              :class="column.headerClass"
              :style="cellStyle(column, true)"
            >
              {{ column.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading && rows.length === 0">
            <td :colspan="colspan" class="hh-table__state">
              <div class="hh-table__state-inner">
                <slot name="loading">
                  <BaseSpinner :size="18" />
                  <span>{{ loadingText }}</span>
                </slot>
              </div>
            </td>
          </tr>
          <tr v-else-if="error">
            <td :colspan="colspan" class="hh-table__state">
              <div class="hh-table__state-inner">
                <slot name="error" :retry="handleRetry" :message="error">
                  <div class="hh-table__error">
                    <span>{{ error }}</span>
                    <BaseButton variant="default" size="sm" @click="handleRetry">重新加载</BaseButton>
                  </div>
                </slot>
              </div>
            </td>
          </tr>
          <tr v-else-if="rows.length === 0">
            <td :colspan="colspan" class="hh-table__state">
              <div class="hh-table__state-inner">
                <slot name="empty">
                  <BaseEmpty :description="emptyText" size="sm" />
                </slot>
              </div>
            </td>
          </tr>
          <template v-else>
            <tr
              v-for="(row, rowIndex) in rows"
              :key="rowKeyOf(row, rowIndex)"
              class="hh-table__row"
              :class="{ 'is-hoverable': hover }"
            >
              <td
                v-for="column in columns"
                :key="`td-${column.key}`"
                :class="column.cellClass"
                :style="cellStyle(column, false)"
              >
                <slot
                  :name="`cell-${column.slot || column.key}`"
                  :row="row"
                  :value="cellValue(row, column.key)"
                  :index="rowIndex"
                  :column="column"
                >{{ formatCell(cellValue(row, column.key)) }}</slot>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <div v-if="loading && rows.length > 0" class="hh-table__overlay" :style="overlayStyle">
      <slot name="loading-overlay">
        <BaseSpinner :size="18" />
        <span>{{ loadingOverlayText }}</span>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * @component BaseTable
 * @description 通用数据表格：列配置 + 行数据 + 自定义单元格插槽，内置加载/错误/空态、粘性表头与加载遮罩。
 * 预留 size / height / maxHeight / minHeight / stickyHeader / headerZIndex / loading / error 等参数。
 */
import { computed } from 'vue';
import type { ComponentSize, TableColumn } from '../types';
import { toCssSize } from '../utils';
import BaseButton from './BaseButton.vue';
import BaseEmpty from './BaseEmpty.vue';
import BaseSpinner from './BaseSpinner.vue';

const props = withDefaults(defineProps<{
    columns: TableColumn[];
    rows: Record<string, any>[];
    rowKey?: string | ((row: Record<string, any>, index: number) => string | number);
    loading?: boolean;
    error?: string;
    loadingText?: string;
    loadingOverlayText?: string;
    emptyText?: string;
    size?: Extract<ComponentSize, 'sm' | 'md'>;
    stickyHeader?: boolean;
    /** 粘性表头在表格滚动容器内的层级 */
    headerZIndex?: number;
    height?: string | number;
    maxHeight?: string | number;
    minHeight?: string | number;
    hover?: boolean;
    showHeader?: boolean;
}>(), {
    rowKey: undefined,
    loading: false,
    error: '',
    loadingText: '正在加载...',
    loadingOverlayText: '加载中...',
    emptyText: '暂无数据',
    size: 'md',
    stickyHeader: true,
    headerZIndex: 10,
    height: undefined,
    maxHeight: undefined,
    minHeight: undefined,
    hover: true,
    showHeader: true
});

const emit = defineEmits<{
    (e: 'retry'): void;
}>();

const colspan = computed<number>(() => Math.max(1, props.columns.length));

const scrollStyle = computed<Record<string, string | undefined>>(() => ({
    height: toCssSize(props.height),
    maxHeight: toCssSize(props.maxHeight),
    minHeight: toCssSize(props.minHeight)
}));

const overlayStyle = computed<Record<string, string>>(() => ({
    zIndex: String(props.headerZIndex + 10)
}));

const rowKeyOf = (row: Record<string, any>, index: number): string | number => {
    if (typeof props.rowKey === 'function') return props.rowKey(row, index);
    if (typeof props.rowKey === 'string') {
        const value = row[props.rowKey];
        if (value !== undefined && value !== null) return value;
    }
    const id = row?.id;
    if (id !== undefined && id !== null) return id;
    return index;
};

const cellValue = (row: Record<string, any>, key: string): any => row?.[key];

const formatCell = (value: any): string => {
    if (value === null || value === undefined || value === '') return '-';
    return String(value);
};

const colStyle = (column: TableColumn): Record<string, string | undefined> => ({
    width: toCssSize(column.width)
});

const cellStyle = (column: TableColumn, header: boolean): Record<string, string | undefined> => {
    const style: Record<string, string | undefined> = {
        minWidth: toCssSize(column.minWidth),
        maxWidth: toCssSize(column.maxWidth),
        textAlign: column.align
    };
    if (column.nowrap) style.whiteSpace = 'nowrap';
    if (header && props.stickyHeader) {
        style.position = 'sticky';
        style.top = '0';
        style.zIndex = String(props.headerZIndex);
    }
    return style;
};

const handleRetry = (): void => {
    emit('retry');
};
</script>

<style scoped>
.hh-table-wrap {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
    min-height: 0;
    font-family: var(--hh-font-family);
    color: var(--hh-text-secondary);
}

.hh-table-scroll {
    flex: 1;
    min-height: 0;
    width: 100%;
    overflow: auto;
}

.hh-table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    text-align: left;
    font-size: 13px;
}

.hh-table__head th {
    padding: 10px 16px;
    font-size: 12px;
    font-weight: 600;
    color: var(--hh-text);
    background: var(--hh-bg-subtle);
    border-bottom: 1px solid var(--hh-border);
    white-space: nowrap;
}

.hh-table--sm .hh-table__head th {
    padding: 8px 12px;
}

.hh-table td {
    padding: 10px 16px;
    color: var(--hh-text-secondary);
    vertical-align: middle;
    border-bottom: 1px solid var(--hh-border);
    word-break: break-word;
    overflow-wrap: anywhere;
}

.hh-table--sm td {
    padding: 8px 12px;
    font-size: 12px;
}

.hh-table__row.is-hoverable:hover td {
    background: var(--hh-bg-subtle);
}

.hh-table__state td {
    padding: 40px 16px;
    text-align: center;
    border-bottom: none;
}

.hh-table__state-inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    color: var(--hh-text-muted);
    font-size: 13px;
}

.hh-table__error {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    color: var(--hh-text-secondary);
}

.hh-table__overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: rgba(255, 255, 255, 0.72);
    backdrop-filter: blur(1px);
    color: var(--hh-text-secondary);
    font-size: 13px;
}
</style>
