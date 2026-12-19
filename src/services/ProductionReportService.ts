import { API_URLS } from '../config/constants';
import { GMHttpClient } from '../core/GMHttpClient';

/**
 * @interface IProcessingProgressRow
 * @description 加工进度主表行数据（仅声明本模块使用的字段，其余字段按索引签名透传）。
 */
export interface IProcessingProgressRow {
    id?: string;
    /** 排产单号 */
    Schduling_Code?: string;
    /** 项目名称 */
    ProjectName?: string;
    /** 区域 */
    AreaName?: string;
    /** 加工进度（未完成 / 已完成） */
    Schduling_Status?: string;
    /** 下达时间 */
    Order_Date?: string;
    [key: string]: any;
}

/**
 * @interface IProcessingProgressPage
 * @description 加工进度分页结果契约。
 */
export interface IProcessingProgressPage {
    rows: IProcessingProgressRow[];
    total: number;
}

/**
 * @class ProductionReportService
 * @description 生产报表业务网关。对接宿主「加工进度」页面的分页数据源，
 * 查询范围与宿主页面保持一致（当前工厂、构件维度）。
 */
class ProductionReportService {

    /**
     * @method fetchProcessingProgress
     * @description 分页拉取加工进度主表数据。请求载荷对齐宿主 /factory/pro/basic/process 页面：
     * InstanceType 固定为 1（工厂视角），Type 固定为 "0"（构件维度），其余筛选条件为空。
     * @param {number} page 页码（从 1 开始）
     * @param {number} pageSize 每页条数
     * @returns {Promise<IProcessingProgressPage>} 分页行数据与总条数
     */
    public async fetchProcessingProgress(page: number, pageSize: number): Promise<IProcessingProgressPage> {
        const normalizedPage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
        const normalizedPageSize = Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : 10;

        const payload = {
            Page: normalizedPage,
            PageSize: normalizedPageSize,
            Type: '0',
            ProjectId: '',
            FactoryId: '',
            AreaId: '',
            ProgressStatus: '',
            OrderStartTime: '',
            OrderEndTime: '',
            SteelName: '',
            InstanceType: 1
        };

        const response = await GMHttpClient.postWithAuth<any>(API_URLS.GET_PROCESSING_PROGRESS, payload);

        if (!response || response.IsSucceed === false || !response.Data || !Array.isArray(response.Data.Data)) {
            const message = response && typeof response.Message === 'string' && response.Message
                ? response.Message
                : '[ProductionReportService] 加工进度分页请求失败或结构异常';
            throw new Error(message);
        }

        return {
            rows: response.Data.Data as IProcessingProgressRow[],
            total: Number(response.Data.TotalCount) || 0
        };
    }
}

export const productionReportService = new ProductionReportService();
