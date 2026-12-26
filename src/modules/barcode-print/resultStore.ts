import { reactive } from 'vue';

/**
 * @const barcodeResultStore
 * @description 条码打印构件清单悬浮面板的视图状态。模块完成检索后写入条码清单并打开面板，
 * 面板通过 BaseFloatingPanel 渲染，关闭或模块卸载时清理。
 */
export const barcodeResultStore = reactive({
    visible: false,
    items: [] as string[],

    /**
     * @method open
     * @description 写入清单并显示悬浮面板。
     * @param {string[]} items 过滤后的构件条码清单
     */
    open(items: string[]): void {
        this.items = items;
        this.visible = true;
    },

    /**
     * @method close
     * @description 隐藏悬浮面板。
     */
    close(): void {
        this.visible = false;
    },

    /**
     * @method reset
     * @description 隐藏并清空清单（模块卸载时调用）。
     */
    reset(): void {
        this.visible = false;
        this.items = [];
    }
});
