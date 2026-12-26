<template>
  <BaseModal
    :show="store.visible"
    width="1040px"
    max-width="94vw"
    max-height="86vh"
    :z-index="Z_INDEX.modal"
    :padded="false"
    :scrollable="false"
    aria-label="加工进度"
    @update:show="handleVisible"
  >
    <template #header>
      <div class="progress-heading">
        <span class="progress-heading__title">加工进度</span>
        <BaseTag tone="neutral" size="sm">共 {{ store.total }} 条</BaseTag>
      </div>
    </template>

    <template #header-extra>
      <BaseButton
        variant="default"
        size="sm"
        title="刷新数据"
        :disabled="store.loading"
        @click="store.refresh()"
      >
        <template #icon>
          <svg
            class="refresh-icon"
            :class="{ 'is-spinning': store.loading }"
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 1 1-2.64-6.36"></path>
            <path d="M21 3v6h-6"></path>
          </svg>
        </template>
        刷新
      </BaseButton>
    </template>

    <div class="progress-content">
      <div class="progress-table-area">
        <BaseTable
          :columns="COLUMNS"
          :rows="store.rows"
          :row-key="rowKey"
          height="100%"
          :loading="store.loading"
          :error="store.errorMessage"
          :sticky-header="true"
          :header-z-index="10"
          size="md"
          loading-text="正在加载加工进度数据..."
          loading-overlay-text="加载中..."
          empty-text="暂无加工进度数据"
          @retry="store.retry()"
        >
          <template #cell-code="{ row }">
            <span class="code-cell">
              <span class="code-text" :title="displayText(row.Schduling_Code)">{{ displayText(row.Schduling_Code) }}</span>
              <BaseButton
                class="copy-btn"
                variant="ghost"
                size="xs"
                icon-only
                title="复制排产单号"
                aria-label="复制排产单号"
                :disabled="!row.Schduling_Code"
                @click="handleCopy(row.Schduling_Code)"
              >
                <svg
                  class="copy-icon"
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="9" y="9" width="11" height="11" rx="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
              </BaseButton>
            </span>
          </template>

          <template #cell-project="{ row }">
            <span :title="displayText(row.ProjectName)">{{ displayText(row.ProjectName) }}</span>
          </template>

          <template #cell-area="{ row }">
            <span :title="displayText(row.AreaName)">{{ displayText(row.AreaName) }}</span>
          </template>

          <template #cell-status="{ row }">
            <BaseTag
              :tone="statusTone(row.Schduling_Status)"
              dot
              :title="displayText(row.Schduling_Status)"
            >{{ displayText(row.Schduling_Status) }}</BaseTag>
          </template>

          <template #cell-date="{ row }">
            <span class="date-cell">{{ displayText(row.Order_Date) }}</span>
          </template>
        </BaseTable>
      </div>

      <footer class="progress-footer">
        <BasePagination
          :page="store.page"
          :page-size="store.pageSize"
          :total="store.total"
          :page-sizes="PAGE_SIZES"
          :disabled="store.loading"
          @page-change="handlePageChange"
          @page-size-change="handlePageSizeChange"
        />
      </footer>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import {
  BaseButton,
  BaseModal,
  BasePagination,
  BaseTable,
  BaseTag,
  Z_INDEX,
  showToast,
  type TableColumn,
  type TagTone
} from '../../../ui';
import { processingProgressStore } from '../store';

const store = processingProgressStore;

const PAGE_SIZES = [10, 20, 50, 100];

const COLUMNS: TableColumn[] = [
    { key: 'Schduling_Code', slot: 'code', label: '排产单号', nowrap: true },
    { key: 'ProjectName', slot: 'project', label: '项目名称', minWidth: 150, maxWidth: 220 },
    { key: 'AreaName', slot: 'area', label: '区域', minWidth: 240, maxWidth: 360 },
    { key: 'Schduling_Status', slot: 'status', label: '加工进度', nowrap: true },
    { key: 'Order_Date', slot: 'date', label: '下达时间', nowrap: true }
];

const rowKey = (row: Record<string, any>, index: number): string | number => {
    return row?.id ?? row?.Schduling_Code ?? index;
};

const displayText = (value: any): string => {
    return value === null || value === undefined || value === '' ? '-' : String(value);
};

const statusTone = (status?: string): TagTone => {
    if (status === '已完成') return 'success';
    if (status === '未完成') return 'danger';
    return 'neutral';
};

const copyText = async (text: string): Promise<boolean> => {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        }
    } catch {
        // 剪贴板 API 不可用时回退到 execCommand
    }

    try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.top = '-9999px';
        textarea.style.left = '-9999px';
        textarea.setAttribute('readonly', '');
        document.body.appendChild(textarea);
        textarea.select();
        const success = document.execCommand('copy');
        document.body.removeChild(textarea);
        return success;
    } catch {
        return false;
    }
};

const handleCopy = async (text: string): Promise<void> => {
    if (!text) return;
    const copied = await copyText(String(text));
    if (copied) {
        showToast(`已复制排产单号：${text}`, true);
    } else {
        showToast('复制失败，请手动复制排产单号', false);
    }
};

const handleVisible = (visible: boolean): void => {
    if (!visible) store.close();
};

// 事件处理器必须用方法调用包裹，避免模板把 store.changePage 作为裸函数引用传入后丢失 this 绑定
const handlePageChange = (page: number): void => {
    store.changePage(page);
};

const handlePageSizeChange = (pageSize: number): void => {
    store.changePageSize(pageSize);
};
</script>

<style scoped>
.progress-heading {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
}

.progress-heading__title {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--hh-text);
}

.refresh-icon {
    display: block;
}

.refresh-icon.is-spinning {
    animation: hh-refresh-spin 0.9s linear infinite;
}

.progress-content {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    height: 100%;
}

.progress-table-area {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    padding: 0 0 0 0;
}

.progress-table-area :deep(.hh-table-wrap) {
    height: 100%;
}

.progress-footer {
    flex-shrink: 0;
    padding: 12px 20px;
    background: var(--hh-bg);
    border-top: 1px solid var(--hh-border);
}

.code-cell {
    display: inline-flex;
    align-items: center;
    gap: 6px;
}

.code-text {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 12px;
    font-weight: 500;
    color: var(--hh-color-primary);
}

.copy-btn {
    color: var(--hh-text-muted);
}

.copy-btn:hover:not(:disabled) {
    color: var(--hh-color-primary);
    background: var(--hh-color-primary-soft);
}

.copy-icon {
    display: block;
}

.date-cell {
    font-variant-numeric: tabular-nums;
}

@keyframes hh-refresh-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
