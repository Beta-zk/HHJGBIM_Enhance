/**
 * @interface IUserSettings
 * @description 应用状态配置契约。定义功能增强模块的启停控制及底层微服务的域名寻址。
 */
export interface IUserSettings {
    enableBarcodePrintEnhance: boolean;
    enableProcessQuickSelect: boolean;
    enableProjectMaterialInventory: boolean;
    crawlerDomain: string;
}

const DEFAULT_SETTINGS: IUserSettings = {
    enableBarcodePrintEnhance: true,
    enableProcessQuickSelect: true,
    enableProjectMaterialInventory: true,
    crawlerDomain: 'http://127.0.0.1:8000'
};

const STORAGE_KEY = 'HHJG_BIM_USER_SETTINGS';

/**
 * @class SettingsManager
 * @description 全局配置管理器。利用单例模式封装本地存储读写，确保配置状态生命周期一致性，并提供防篡改数据副本。
 */
class SettingsManager {
    private settings: IUserSettings;

    constructor() {
        this.settings = this.loadSettings();
    }

    private loadSettings(): IUserSettings {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                const merged = { ...DEFAULT_SETTINGS, ...parsed };
                // 仅保留当前仍存在的配置键，自动丢弃已下线模块遗留的旧键
                return {
                    enableBarcodePrintEnhance: merged.enableBarcodePrintEnhance,
                    enableProcessQuickSelect: merged.enableProcessQuickSelect,
                    enableProjectMaterialInventory: merged.enableProjectMaterialInventory,
                    crawlerDomain: merged.crawlerDomain
                };
            } catch (e) {
                console.warn('[System] 配置解析异常，已执行默认配置降级');
                return DEFAULT_SETTINGS;
            }
        }
        return DEFAULT_SETTINGS;
    }

    public get(): IUserSettings {
        return { ...this.settings };
    }

    public update(newSettings: Partial<IUserSettings>): void {
        this.settings = { ...this.settings, ...newSettings };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    }
}

export const settings = new SettingsManager();
