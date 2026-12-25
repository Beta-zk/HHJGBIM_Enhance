<template>
    <div v-if="store.visible" class="fixed inset-0 z-[2147483647] flex items-center justify-center bg-black/45 p-4" @click.self="store.close()">
        <div class="flex max-h-[70vh] w-[400px] max-w-[92vw] flex-col overflow-hidden rounded-lg border border-solid border-[#dcdfe6] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.28)]"
            role="dialog" aria-modal="true" aria-label="选择工序">
            <div class="flex h-[48px] shrink-0 items-center justify-between border-0 border-b border-solid border-[#ebeef5] bg-[#f5f7fa] px-4">
                <div class="flex items-center gap-2">
                    <span class="text-[15px] font-semibold text-[#303133]">选择工序</span>
                    <span v-if="store.loadedPageType === store.pageType && !store.loading && !store.errorMessage"
                        class="text-[12px] text-[#909399]">已启用 {{ store.processes.length }} 个</span>
                </div>
                <button type="button" class="flex h-7 w-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-[20px] leading-none text-[#909399] transition-colors duration-150 hover:bg-[#e4e7ed] hover:text-[#303133]"
                    title="关闭" aria-label="关闭" @click="store.close()">×</button>
            </div>

            <div class="min-h-[120px] flex-1 overflow-auto p-3" style="max-height: calc(70vh - 92px);">
                <div v-if="store.loading && store.processes.length === 0" class="px-4 py-12 text-center text-[13px] text-[#909399]">
                    正在加载已启用工序...
                </div>
                <div v-else-if="store.errorMessage && store.processes.length === 0" class="px-4 py-10 text-center text-[13px] text-[#606266]">
                    <div>{{ store.errorMessage }}</div>
                    <button type="button" class="mt-3 cursor-pointer rounded border border-solid border-[#409eff] bg-white px-3 py-1 text-[12px] text-[#409eff] transition-colors duration-150 hover:bg-[#ecf5ff]"
                        :disabled="store.loading" @click="store.retry()">重新加载</button>
                </div>
                <div v-else-if="store.processes.length === 0" class="px-4 py-12 text-center text-[13px] text-[#909399]">
                    暂无已启用的工序
                </div>
                <div v-else class="flex flex-col gap-2">
                    <button v-for="process in store.processes" :key="process.id || process.name" type="button"
                        class="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-md border border-solid border-[#ebeef5] bg-white px-3 py-2.5 text-left transition-colors duration-150 hover:border-[#409eff] hover:bg-[#ecf5ff] focus:border-[#409eff] focus:outline-none"
                        :title="`${process.name}：${teamNames(process) || '未配置班组'}`" @click="store.select(process)">
                        <span class="min-w-0 flex-1">
                            <span class="block truncate text-[13px] font-medium text-[#303133] group-hover:text-[#409eff]">{{ process.name }}</span>
                            <span class="mt-1 block truncate text-[12px] text-[#909399]">
                                共 {{ process.teams.length }} 个班组{{ process.teams.length ? ' · ' + teamNames(process) : '' }}
                            </span>
                        </span>
                        <svg class="h-4 w-4 shrink-0 text-[#c0c4cc] transition-colors duration-150 group-hover:text-[#409eff]" viewBox="0 0 24 24"
                            fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M9 18l6-6-6-6"></path>
                        </svg>
                    </button>
                    <div v-if="store.loading" class="py-2 text-center text-[12px] text-[#909399]">正在更新工序信息...</div>
                </div>
            </div>

            <div class="flex shrink-0 items-center justify-between border-0 border-t border-solid border-[#ebeef5] bg-white px-4 py-2.5 text-[12px] text-[#909399]">
                <span>点击工序后自动勾选对应班组并应用</span>
                <span class="text-[#c0c4cc]">Esc 关闭</span>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import type { IProcessOption } from '../../../services/ProcessCatalogService';
import { processSelectStore } from '../store';

const store = processSelectStore;

const teamNames = (process: IProcessOption): string => process.teams
    .map(team => team.name)
    .filter(Boolean)
    .join('、');

const handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && store.visible) {
        store.close();
    }
};

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>
