<template>
  <BaseModal
    :show="store.visible"
    width="400px"
    max-width="92vw"
    max-height="70vh"
    :z-index="Z_INDEX.modal"
    :padded="false"
    :scrollable="false"
    aria-label="选择工序"
    @update:show="handleVisible"
  >
    <template #header>
      <div class="select-heading">
        <span class="select-heading__title">选择工序</span>
        <BaseTag v-if="showCount" tone="neutral" size="sm">
          已启用 {{ store.processes.length }} 个
        </BaseTag>
      </div>
    </template>

    <div class="select-content">
      <div class="select-list hh-scroll">
        <div v-if="store.loading && store.processes.length === 0" class="select-state">
          <BaseSpinner :size="18" />
          <span>正在加载已启用工序...</span>
        </div>

        <div v-else-if="store.errorMessage && store.processes.length === 0" class="select-state">
          <span class="select-state__error">{{ store.errorMessage }}</span>
          <BaseButton
            variant="default"
            size="sm"
            :disabled="store.loading"
            @click="store.retry()"
          >重新加载</BaseButton>
        </div>

        <BaseEmpty
          v-else-if="store.processes.length === 0"
          description="暂无已启用的工序"
          size="sm"
        />

        <div v-else class="process-list">
          <button
            v-for="process in store.processes"
            :key="process.id || process.name"
            type="button"
            class="process-item"
            :title="processTitle(process)"
            @click="store.select(process)"
          >
            <span class="process-item__main">
              <span class="process-item__name">{{ process.name }}</span>
              <span class="process-item__meta">{{ processMeta(process) }}</span>
            </span>
            <svg
              class="process-item__arrow"
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18l6-6-6-6"></path>
            </svg>
          </button>

          <div v-if="store.loading" class="select-updating">
            <BaseSpinner :size="14" />
            <span>正在更新工序信息...</span>
          </div>
        </div>
      </div>

      <footer class="select-footer">
        <span>点击工序后自动勾选对应班组并应用</span>
        <span class="select-footer__hint">Esc 关闭</span>
      </footer>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
    BaseButton,
    BaseEmpty,
    BaseModal,
    BaseSpinner,
    BaseTag,
    Z_INDEX
} from '../../../ui';
import type { IProcessOption } from '../../../services/ProcessCatalogService';
import { processSelectStore } from '../store';

const store = processSelectStore;

const showCount = computed<boolean>(() => {
    return store.loadedPageType === store.pageType && !store.loading && !store.errorMessage;
});

const teamNames = (process: IProcessOption): string => {
    return process.teams.map(team => team.name).filter(Boolean).join('、');
};

const processTitle = (process: IProcessOption): string => {
    return `${process.name}：${teamNames(process) || '未配置班组'}`;
};

const processMeta = (process: IProcessOption): string => {
    return `共 ${process.teams.length} 个班组${process.teams.length ? ' · ' + teamNames(process) : ''}`;
};

const handleVisible = (visible: boolean): void => {
    if (!visible) store.close();
};
</script>

<style scoped>
.select-heading {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
}

.select-heading__title {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--hh-text);
}

.select-content {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    height: 100%;
}

.select-list {
    flex: 1;
    min-height: 0;
    overflow: auto;
    padding: 12px;
}

.select-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 40px 12px;
    font-size: 13px;
    color: var(--hh-text-muted);
    text-align: center;
}

.select-state__error {
    color: var(--hh-text-secondary);
    line-height: 1.6;
}

.process-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.process-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    margin: 0;
    padding: 10px 12px;
    font-family: inherit;
    text-align: left;
    background: var(--hh-bg);
    border: 1px solid var(--hh-border);
    border-radius: var(--hh-radius-md);
    cursor: pointer;
    outline: none;
    transition:
        border-color var(--hh-duration-fast) var(--hh-ease),
        background-color var(--hh-duration-fast) var(--hh-ease),
        box-shadow var(--hh-duration-fast) var(--hh-ease);
}

.process-item:hover,
.process-item:focus-visible {
    background: var(--hh-color-primary-soft);
    border-color: var(--hh-color-primary);
}

.process-item:focus-visible {
    box-shadow: var(--hh-shadow-focus);
}

.process-item__main {
    flex: 1;
    min-width: 0;
}

.process-item__name {
    display: block;
    overflow: hidden;
    font-size: 13px;
    font-weight: 500;
    color: var(--hh-text);
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: color var(--hh-duration-fast) var(--hh-ease);
}

.process-item:hover .process-item__name,
.process-item:focus-visible .process-item__name {
    color: var(--hh-color-primary);
}

.process-item__meta {
    display: block;
    margin-top: 4px;
    overflow: hidden;
    font-size: 12px;
    color: var(--hh-text-muted);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.process-item__arrow {
    flex-shrink: 0;
    color: var(--hh-text-muted);
    transition: color var(--hh-duration-fast) var(--hh-ease);
}

.process-item:hover .process-item__arrow,
.process-item:focus-visible .process-item__arrow {
    color: var(--hh-color-primary);
}

.select-updating {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 6px 0 2px;
    font-size: 12px;
    color: var(--hh-text-muted);
}

.select-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-shrink: 0;
    padding: 10px 16px;
    font-size: 12px;
    color: var(--hh-text-muted);
    background: var(--hh-bg);
    border-top: 1px solid var(--hh-border);
}

.select-footer__hint {
    flex-shrink: 0;
    color: var(--hh-text-muted);
    opacity: 0.8;
}
</style>
