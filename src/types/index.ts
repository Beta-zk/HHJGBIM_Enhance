/**
 * @interface RawWhSummaryItem
 * @description 原材料仓汇总节点（Weight 参与过滤与降序重排）。
 */
export interface RawWhSummaryItem {
    Weight?: number | string;
    [key: string]: any;
}
