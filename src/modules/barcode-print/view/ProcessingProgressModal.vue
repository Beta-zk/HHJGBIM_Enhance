<template>
    <div v-if="store.visible" class="fixed inset-0 z-[2147483647] flex items-center justify-center bg-black/45 p-4" @click.self="store.close()">
        <div class="flex max-h-[86vh] w-[1040px] max-w-[94vw] flex-col overflow-hidden rounded-lg border border-solid border-[#dcdfe6] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.28)]"
            role="dialog" aria-modal="true" aria-label="加工进度">
            <div class="flex h-[52px] shrink-0 items-center justify-between border-0 border-b border-solid border-[#ebeef5] bg-[#f5f7fa] px-5">
                <div class="flex items-center gap-3">
                    <span class="text-[15px] font-semibold text-[#303133]">加工进度</span>
                    <span class="text-[12px] text-[#909399]">共 {{ store.total }} 条</span>
                </div>
                <div class="flex items-center gap-2">
                    <button type="button" class="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-solid border-[#dcdfe6] bg-white px-2.5 text-[12px] text-[#606266] transition-colors duration-150 hover:border-[#409eff] hover:text-[#409eff] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-[#dcdfe6] disabled:hover:text-[#606266]"
                        :disabled="store.loading" title="刷新数据" aria-label="刷新数据" @click="store.refresh()">
                        <svg class="h-3.5 w-3.5" :class="{ 'animate-spin': store.loading }" viewBox="0 0 24 24" width="14" height="14"
                            fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M21 12a9 9 0 1 1-2.64-6.36"></path>
                            <path d="M21 3v6h-6"></path>
                        </svg>
                        <span>刷新</span>
                    </button>
                    <button type="button" class="flex h-7 w-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-[20px] leading-none text-[#909399] transition-colors duration-150 hover:bg-[#e4e7ed] hover:text-[#303133]"
                        title="关闭" aria-label="关闭" @click="store.close()">×</button>
                </div>
            </div>

            <div class="relative min-h-[200px] flex-1 overflow-auto" style="max-height: calc(86vh - 104px);">
                <table class="w-full border-collapse text-left text-[13px] text-[#606266]">
                    <thead class="sticky top-0 z-10 bg-[#f5f7fa] text-[#303133]">
                        <tr>
                            <th class="whitespace-nowrap border-0 border-b border-solid border-[#ebeef5] px-4 py-2.5 font-semibold">排产单号</th>
                            <th class="min-w-[150px] whitespace-nowrap border-0 border-b border-solid border-[#ebeef5] px-4 py-2.5 font-semibold">项目名称</th>
                            <th class="min-w-[240px] whitespace-nowrap border-0 border-b border-solid border-[#ebeef5] px-4 py-2.5 font-semibold">区域</th>
                            <th class="whitespace-nowrap border-0 border-b border-solid border-[#ebeef5] px-4 py-2.5 font-semibold">加工进度</th>
                            <th class="whitespace-nowrap border-0 border-b border-solid border-[#ebeef5] px-4 py-2.5 font-semibold">下达时间</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-if="store.loading && store.rows.length === 0">
                            <td colspan="5" class="px-4 py-16 text-center text-[13px] text-[#909399]">正在加载加工进度数据...</td>
                        </tr>
                        <tr v-else-if="store.errorMessage">
                            <td colspan="5" class="px-4 py-16 text-center text-[13px] text-[#606266]">
                                <div>{{ store.errorMessage }}</div>
                                <button type="button" class="mt-3 cursor-pointer rounded border border-solid border-[#409eff] bg-white px-3 py-1 text-[12px] text-[#409eff] transition-colors duration-150 hover:bg-[#ecf5ff]"
                                    @click="store.retry()">重新加载</button>
                            </td>
                        </tr>
                        <tr v-else-if="store.rows.length === 0">
                            <td colspan="5" class="px-4 py-16 text-center text-[13px] text-[#909399]">暂无加工进度数据</td>
                        </tr>
                        <template v-else>
                            <tr v-for="(row, index) in store.rows" :key="row.id || row.Schduling_Code || index"
                                class="transition-colors duration-150 hover:bg-[#f5f7fa]">
                                <td class="whitespace-nowrap border-0 border-b border-solid border-[#ebeef5] px-4 py-2.5">
                                    <span class="inline-flex items-center gap-1.5">
                                        <span class="font-mono text-[#277ff0]">{{ displayText(row.Schduling_Code) }}</span>
                                        <button type="button" class="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-[#909399] transition-colors duration-150 hover:bg-[#ecf5ff] hover:text-[#409eff] disabled:cursor-not-allowed disabled:opacity-40"
                                            :disabled="!row.Schduling_Code" title="复制排产单号" aria-label="复制排产单号"
                                            @click="handleCopy(row.Schduling_Code)">
                                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"
                                                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                                <rect x="9" y="9" width="12" height="12" rx="2"></rect>
                                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                            </svg>
                                        </button>
                                    </span>
                                </td>
                                <td class="max-w-[220px] break-all border-0 border-b border-solid border-[#ebeef5] px-4 py-2.5"
                                    :title="displayText(row.ProjectName)">{{ displayText(row.ProjectName) }}</td>
                                <td class="min-w-[240px] max-w-[360px] break-all border-0 border-b border-solid border-[#ebeef5] px-4 py-2.5"
                                    :title="displayText(row.AreaName)">{{ displayText(row.AreaName) }}</td>
                                <td class="whitespace-nowrap border-0 border-b border-solid border-[#ebeef5] px-4 py-2.5">
                                    <span class="inline-flex items-center gap-1.5 rounded border border-solid px-2 py-0.5 text-[12px]"
                                        :class="statusClass(row.Schduling_Status)">
                                        <span class="h-1.5 w-1.5 rounded-full bg-current"></span>
                                        {{ displayText(row.Schduling_Status) }}
                                    </span>
                                </td>
                                <td class="whitespace-nowrap border-0 border-b border-solid border-[#ebeef5] px-4 py-2.5 tabular-nums">
                                    {{ displayText(row.Order_Date) }}
                                </td>
                            </tr>
                        </template>
                    </tbody>
                </table>

                <div v-if="store.loading && store.rows.length > 0" class="absolute inset-0 z-20 flex items-center justify-center bg-white/70">
                    <span class="text-[13px] text-[#606266]">加载中...</span>
                </div>
            </div>

            <div class="flex shrink-0 flex-wrap items-center justify-between gap-3 border-0 border-t border-solid border-[#ebeef5] bg-white px-5 py-3">
                <span class="text-[12px] text-[#909399]">共 {{ store.total }} 条，第 {{ store.page }} / {{ totalPages }} 页</span>
                <div class="flex items-center gap-2">
                    <select class="h-7 cursor-pointer rounded border border-solid border-[#dcdfe6] bg-white px-2 text-[12px] text-[#606266] outline-none transition-colors duration-150 hover:border-[#c0c4cc] focus:border-[#409eff] disabled:cursor-not-allowed disabled:opacity-50"
                        :value="store.pageSize" :disabled="store.loading" aria-label="每页条数" @change="handlePageSizeChange">
                        <option v-for="size in PAGE_SIZES" :key="size" :value="size">{{ size }} 条/页</option>
                    </select>
                    <button type="button" class="h-7 cursor-pointer rounded border border-solid border-[#dcdfe6] bg-white px-3 text-[12px] text-[#606266] transition-colors duration-150 hover:border-[#409eff] hover:text-[#409eff] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-[#dcdfe6] disabled:hover:text-[#606266]"
                        :disabled="store.loading || store.page <= 1" @click="store.changePage(store.page - 1)">上一页</button>
                    <button type="button" class="h-7 cursor-pointer rounded border border-solid border-[#dcdfe6] bg-white px-3 text-[12px] text-[#606266] transition-colors duration-150 hover:border-[#409eff] hover:text-[#409eff] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-[#dcdfe6] disabled:hover:text-[#606266]"
                        :disabled="store.loading || store.page >= totalPages" @click="store.changePage(store.page + 1)">下一页</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { processingProgressStore } from '../store';
import { showToast } from '../../../utils/helpers';

const PAGE_SIZES = [10, 20, 50, 100];
const store = processingProgressStore;

const totalPages = computed(() => Math.max(1, Math.ceil(store.total / store.pageSize)));

const displayText = (value: unknown): string => {
    if (value === null || value === undefined || value === '') return '-';
    return String(value);
};

const statusClass = (status?: string): string => {
    if (status === '已完成') return 'border-[#e1f3d8] bg-[#f0f9eb] text-[#67c23a]';
    if (status === '未完成') return 'border-[#fde2e2] bg-[#fef0f0] text-[#f56c6c]';
    return 'border-[#e9e9eb] bg-[#f4f4f5] text-[#909399]';
};

/**
 * @function copyText
 * @description 复制文本到剪贴板：优先使用 Clipboard API，受限环境降级到临时 textarea + execCommand。
 * @param {string} text 待复制文本
 * @returns {Promise<boolean>} 是否复制成功
 */
const copyText = async (text: string): Promise<boolean> => {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            // 剪贴板权限受限时走降级链路
        }
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
    document.body.appendChild(textarea);
    textarea.select();
    let copied = false;
    try {
        copied = document.execCommand('copy');
    } catch {
        copied = false;
    }
    textarea.remove();
    return copied;
};

const handleCopy = async (code?: string): Promise<void> => {
    const text = (code || '').trim();
    if (!text) return;
    const copied = await copyText(text);
    if (copied) {
        showToast(`已复制排产单号：${text}`, true);
    } else {
        showToast('复制失败，请手动复制排产单号', false);
    }
};

const handlePageSizeChange = (event: Event): void => {
    const pageSize = Number((event.target as HTMLSelectElement).value);
    if (Number.isFinite(pageSize)) {
        store.changePageSize(pageSize);
    }
};

const handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && store.visible) {
        store.close();
    }
};

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>
