import { reactive } from 'vue';
import {
    processCatalogService,
    type IProcessOption,
    type ProcessPageType
} from '../../services/ProcessCatalogService';

type SelectProcessHandler = (process: IProcessOption) => void;
type CatalogChangeHandler = () => void;

let selectProcessHandler: SelectProcessHandler | null = null;
let catalogChangeHandler: CatalogChangeHandler | null = null;
let activeLoad: { pageType: ProcessPageType; promise: Promise<void> } | null = null;

/**
 * @const processSelectStore
 * @description 报工工序快捷选择模块的私有状态：维护弹窗显隐、当前页面工序类型、工序目录加载态与错误态。
 * 工序目录由 ProcessCatalogService 统一做 1 天缓存，store 只负责驱动视图与通知模块同步按钮文案。
 */
export const processSelectStore = reactive({
    visible: false,
    pageType: 1 as ProcessPageType,
    loading: false,
    loadedPageType: 0 as ProcessPageType | 0,
    processes: [] as IProcessOption[],
    errorMessage: '',

    setSelectHandler(handler: SelectProcessHandler | null): void {
        selectProcessHandler = handler;
    },

    setCatalogChangeHandler(handler: CatalogChangeHandler | null): void {
        catalogChangeHandler = handler;
    },

    /**
     * @method load
     * @description 加载指定类型的已启用工序清单。同一类型的并发加载复用同一 Promise；
     * 结果仅由最后一次请求写入，避免切换页面后旧响应污染当前列表。
     */
    load(pageType: ProcessPageType, forceRefresh: boolean = false): Promise<void> {
        if (!forceRefresh && activeLoad && activeLoad.pageType === pageType) {
            return activeLoad.promise;
        }

        if (this.loadedPageType !== pageType) {
            this.processes = [];
            this.errorMessage = '';
        }
        this.pageType = pageType;
        this.loading = true;
        this.errorMessage = '';

        const requestId = ++this.requestId;
        const promise = (async () => {
            try {
                const result = await processCatalogService.fetchEnabledProcesses(pageType, { forceRefresh });
                if (requestId !== this.requestId) return;
                this.processes = result.processes;
                this.loadedPageType = pageType;
            } catch (error: any) {
                if (requestId !== this.requestId) return;
                this.processes = [];
                this.loadedPageType = pageType;
                this.errorMessage = error?.message || '工序信息加载失败';
            } finally {
                if (requestId === this.requestId) {
                    this.loading = false;
                }
                if (requestId === this.requestId) {
                    catalogChangeHandler?.();
                }
            }
        })();

        activeLoad = { pageType, promise };
        promise.finally(() => {
            if (activeLoad && activeLoad.promise === promise) {
                activeLoad = null;
            }
        });
        return promise;
    },

    /**
     * @method open
     * @description 打开工序选择弹窗并确保当前页面的工序目录已加载（命中缓存不发请求）。
     */
    open(pageType: ProcessPageType): void {
        if (this.loadedPageType !== pageType) {
            this.processes = [];
            this.errorMessage = '';
        }
        this.pageType = pageType;
        this.visible = true;
        void this.load(pageType);
    },

    close(): void {
        this.visible = false;
    },

    /**
     * @method retry
     * @description 弹窗错误态下的手动重试：绕过本地缓存强制请求最新工序清单。
     */
    retry(): void {
        void this.load(this.pageType, true);
    },

    /**
     * @method select
     * @description 点击工序项：先关闭弹窗，再将点击的工序交给模块执行班组勾选与按钮文案覆盖。
     */
    select(process: IProcessOption): void {
        if (!this.visible) return;
        const handler = selectProcessHandler;
        this.visible = false;
        handler?.(process);
    },

    reset(): void {
        this.requestId++;
        this.visible = false;
        this.loading = false;
        this.loadedPageType = 0;
        this.processes = [];
        this.errorMessage = '';
        activeLoad = null;
        selectProcessHandler = null;
        catalogChangeHandler = null;
    },

    requestId: 0
});
