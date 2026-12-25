/**
 * @constant API_URLS
 * @description 系统级路由注册中心。统一管理宿主平台绝对寻址与本地爬虫微服务相对寻址，支撑网络层的流量分发。
 * 使用 as const 固化字面量类型，key 拼写错误将在编译期暴露。
 */
export const API_URLS = {
    LOCAL_SYSTEM_PING_PATH: '/system/ping',
    LOCAL_SYSTEM_INT_PATH: '/system/init',
    LOCAL_SYSTEM_PROGRESS_PATH: '/system/progress',
    GET_COMP_SCHDULING_PAGE_LIST: 'https://integ-plat-produce-api.bimtk.com/PRO/ProductionSchduling/GetCompSchdulingPageList',
    GET_COMP_SCHDULING_INFO_DETAIL: 'https://integ-plat-produce-api.bimtk.com/PRO/ProductionSchduling/GetCompSchdulingInfoDetail',
    GET_RAW_WH_SUMMARY_LIST: 'https://integ-plat-produce-api.bimtk.com/PRO/MaterielInventory/GetRawWHSummaryList',
    GET_PROCESSING_PROGRESS: 'https://integ-plat-produce-api.bimtk.com/PRO/ProductionReport/GetProcessingProgress',
    GET_PROCESS_LIST_BASE: 'https://integ-plat-produce-api.bimtk.com/PRO/TechnologyLib/GetProcessListBase'
} as const;

/**
 * @constant PANEL_SORT_DEFAULT
 * @description 面板入口默认排序码（越小越靠前）。模块可通过 panelEntry.sort 覆盖。
 */
export const PANEL_SORT_DEFAULT = 1;

/**
 * @constant PANEL_SORT_SETTINGS
 * @description 偏好设置面板入口排序码，固定置底，避免与业务入口抢占面板头部空间。
 */
export const PANEL_SORT_SETTINGS = 999;
