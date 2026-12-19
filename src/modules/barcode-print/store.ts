import { reactive } from 'vue';
import { productionReportService, type IProcessingProgressRow } from '../../services/ProductionReportService';

interface ICachedPage {
    rows: IProcessingProgressRow[];
    total: number;
}

/** 在途请求序号：仅最后一次发起的请求允许回写状态 */
let latestRequestId = 0;

/** 分页缓存：key = `${pageSize}:${page}`，缓存成功响应的行数据与总数，弹窗重复打开/翻页命中缓存即不再请求 */
const pageCache = new Map<string, ICachedPage>();

const getCacheKey = (page: number, pageSize: number): string => `${pageSize}:${page}`;

/**
 * @const processingProgressStore
 * @description 加工进度弹窗私有状态。承载弹窗显隐、分页参数、装载状态、行数据与分页缓存，
 * 由条码打印模块与 ProcessingProgressModal.vue 共享，数据经 ProductionReportService 分页拉取。
 */
export const processingProgressStore = reactive({
    visible: false,
    loading: false,
    rows: [] as IProcessingProgressRow[],
    total: 0,
    page: 1,
    pageSize: 10,
    errorMessage: '',

    /**
     * @method open
     * @description 打开弹窗：当前分页命中缓存时直接展示缓存数据，不再重复请求；未命中时装载当前页。
     */
    open(): void {
        this.visible = true;
        this.errorMessage = '';

        const cached = pageCache.get(getCacheKey(this.page, this.pageSize));
        if (cached) {
            this.rows = cached.rows;
            this.total = cached.total;
            return;
        }

        void this.load(this.page, this.pageSize);
    },

    /**
     * @method close
     * @description 关闭弹窗，并作废仍在途的请求结果；已加载的分页缓存保留，供下次打开直接复用。
     */
    close(): void {
        this.visible = false;
        latestRequestId++;
        this.loading = false;
    },

    /**
     * @method retry
     * @description 忽略缓存，按当前页参数重新装载（用于错误态重试）。
     */
    retry(): void {
        void this.load(this.page, this.pageSize, true);
    },

    /**
     * @method refresh
     * @description 手动刷新：清空全部分页缓存并重新请求当前页，保证后续翻页也读取新数据。
     */
    refresh(): void {
        if (this.loading) return;
        pageCache.clear();
        void this.load(this.page, this.pageSize, true);
    },

    /**
     * @method changePage
     * @description 翻页：页码收敛至 [1, 总页数]，装载期间忽略重复触发；命中缓存时直接展示。
     * @param {number} page 目标页码
     */
    changePage(page: number): void {
        if (this.loading) return;
        const totalPages = Math.max(1, Math.ceil(this.total / this.pageSize));
        const targetPage = Math.min(Math.max(1, page), totalPages);
        if (targetPage === this.page) return;
        void this.load(targetPage, this.pageSize);
    },

    /**
     * @method changePageSize
     * @description 切换每页条数，并回到第一页装载；命中缓存时直接展示。
     * @param {number} pageSize 每页条数
     */
    changePageSize(pageSize: number): void {
        if (this.loading || pageSize === this.pageSize) return;
        void this.load(1, pageSize);
    },

    /**
     * @method reset
     * @description 模块卸载时复位全部状态并清空缓存。
     */
    reset(): void {
        latestRequestId++;
        pageCache.clear();
        this.visible = false;
        this.loading = false;
        this.rows = [];
        this.total = 0;
        this.page = 1;
        this.pageSize = 10;
        this.errorMessage = '';
    },

    /**
     * @method load
     * @description 按指定分页参数装载加工进度数据：默认优先命中分页缓存，force 为 true 时强制请求。
     * 仅最新请求可更新状态，避免快速操作导致旧响应覆盖新结果。
     * @param {number} page 页码
     * @param {number} pageSize 每页条数
     * @param {boolean} [force=false] 是否跳过缓存强制请求
     */
    async load(page: number, pageSize: number, force: boolean = false): Promise<void> {
        const cacheKey = getCacheKey(page, pageSize);

        if (!force) {
            const cached = pageCache.get(cacheKey);
            if (cached) {
                this.page = page;
                this.pageSize = pageSize;
                this.rows = cached.rows;
                this.total = cached.total;
                this.errorMessage = '';
                this.loading = false;
                return;
            }
        }

        const requestId = ++latestRequestId;
        this.page = page;
        this.pageSize = pageSize;
        this.loading = true;
        this.errorMessage = '';

        try {
            const result = await productionReportService.fetchProcessingProgress(page, pageSize);
            if (requestId !== latestRequestId) return;

            // 数据量收缩导致当前页越界时，自动回退到新的最后一页重新装载
            if (page > 1 && result.rows.length === 0 && result.total > 0) {
                const lastPage = Math.max(1, Math.ceil(result.total / pageSize));
                if (lastPage < page) {
                    pageCache.clear();
                    return this.load(lastPage, pageSize, true);
                }
            }

            pageCache.set(cacheKey, { rows: result.rows, total: result.total });
            this.rows = result.rows;
            this.total = result.total;
        } catch (error: any) {
            if (requestId !== latestRequestId) return;
            this.rows = [];
            this.total = 0;
            this.errorMessage = error?.message || '加工进度数据加载失败';
        } finally {
            if (requestId === latestRequestId) {
                this.loading = false;
            }
        }
    }
});
