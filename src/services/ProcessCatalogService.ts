import { API_URLS } from '../config/constants';
import { GMHttpClient } from '../core/GMHttpClient';
import { authService } from './AuthService';

/** 报工页工序类型：1 构件工序（构件报工新），2 零件工序（零件报工新） */
export type ProcessPageType = 1 | 2;

/**
 * @interface IProcessTeam
 * @description 工序关联的加工班组。
 */
export interface IProcessTeam {
    id: string;
    name: string;
}

/**
 * @interface IProcessOption
 * @description 已启用工序的展示与匹配契约。
 */
export interface IProcessOption {
    id: string;
    name: string;
    teams: IProcessTeam[];
}

export interface IFetchProcessResult {
    processes: IProcessOption[];
    fromCache: boolean;
}

/** 工序清单缓存有效期：1 天 */
export const PROCESS_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const PROCESS_CACHE_STORAGE_KEY = 'HHJG_BIM_PROCESS_CATALOG_CACHE_V1';
const PROCESS_CACHE_VERSION = 1;

interface IProcessCacheEntry {
    fetchedAt: number;
    scope: string;
    processes: IProcessOption[];
}

interface IProcessCachePayload {
    version: number;
    entries: Record<string, IProcessCacheEntry>;
}

/**
 * @function cloneProcessList
 * @description 深拷贝工序清单，避免调用方修改缓存引用。
 */
function cloneProcessList(processes: IProcessOption[]): IProcessOption[] {
    return processes.map(process => ({
        id: process.id,
        name: process.name,
        teams: process.teams.map(team => ({ id: team.id, name: team.name }))
    }));
}

/**
 * @function normalizeProcessOptions
 * @description 将宿主 GetProcessListBase 原始数据规整为已启用工序清单。
 * 仅保留 Is_Enable === true 的工序，并兼容 Teams 明细与 Working_Team_Ids/Team_Names 两种班组字段结构。
 * @param {unknown} rawRows 接口 Data 字段
 * @returns {IProcessOption[]} 规整后的工序清单
 */
export function normalizeProcessOptions(rawRows: unknown): IProcessOption[] {
    if (!Array.isArray(rawRows)) return [];

    const processes: IProcessOption[] = [];
    for (const raw of rawRows) {
        if (!raw || typeof raw !== 'object') continue;
        const item = raw as Record<string, any>;
        if (item.Is_Enable !== true) continue;

        const name = typeof item.Name === 'string' ? item.Name.trim() : '';
        if (!name) continue;

        const teams: IProcessTeam[] = [];
        if (Array.isArray(item.Teams)) {
            for (const rawTeam of item.Teams) {
                if (!rawTeam || typeof rawTeam !== 'object') continue;
                const id = rawTeam.Id != null ? String(rawTeam.Id).trim() : '';
                const teamName = typeof rawTeam.Name === 'string' ? rawTeam.Name.trim() : '';
                if (id || teamName) {
                    teams.push({ id, name: teamName || id });
                }
            }
        }

        if (teams.length === 0 && Array.isArray(item.Working_Team_Ids)) {
            const teamNames = typeof item.Team_Names === 'string'
                ? item.Team_Names.split(/[,;，；]/).map((value: string) => value.trim()).filter(Boolean)
                : [];
            item.Working_Team_Ids.forEach((rawId: any, index: number) => {
                const id = rawId != null ? String(rawId).trim() : '';
                if (id) {
                    teams.push({ id, name: teamNames[index] || id });
                }
            });
        }

        const id = item.Id != null ? String(item.Id).trim() : name;
        processes.push({ id: id || name, name, teams });
    }

    return processes;
}

/**
 * @class ProcessCatalogService
 * @description 工序目录数据网关。负责拉取当前工厂已启用工序清单，
 * 并按「工作对象 + 工序类型」维度做 1 天本地缓存；缓存命中时不再发起网络请求。
 */
class ProcessCatalogService {
    private inFlight = new Map<string, Promise<IProcessOption[]>>();

    /**
     * @method getCacheScope
     * @description 获取当前会话工作对象标识，用于隔离不同工作对象下的工厂工序缓存。
     */
    private getCacheScope(): string {
        try {
            const storedScope = typeof localStorage !== 'undefined' ? localStorage.getItem('Last_Working_Object_Id') : '';
            if (storedScope) return storedScope;
        } catch {
            // 本地存储不可用时退回会话头作用域
        }
        return authService.dynamicHeaders['last_working_object_id'] || '';
    }

    private getEntryKey(type: ProcessPageType): string {
        return String(type);
    }

    private getStorage(): Storage | null {
        try {
            return typeof localStorage !== 'undefined' ? localStorage : null;
        } catch {
            return null;
        }
    }

    private readCachePayload(storage: Storage): IProcessCachePayload {
        try {
            const raw = storage.getItem(PROCESS_CACHE_STORAGE_KEY);
            if (!raw) return { version: PROCESS_CACHE_VERSION, entries: {} };
            const parsed = JSON.parse(raw);
            if (!parsed || parsed.version !== PROCESS_CACHE_VERSION || typeof parsed.entries !== 'object' || parsed.entries === null) {
                return { version: PROCESS_CACHE_VERSION, entries: {} };
            }
            return parsed as IProcessCachePayload;
        } catch {
            return { version: PROCESS_CACHE_VERSION, entries: {} };
        }
    }

    /**
     * @method readCachedProcesses
     * @description 读取未过期的工序缓存；无缓存、结构异常或已超过 1 天有效期时返回 null。
     * @param {ProcessPageType} type 工序类型
     * @param {number} [now=Date.now()] 当前时间戳（便于测试）
     * @returns {IProcessOption[] | null}
     */
    public readCachedProcesses(type: ProcessPageType, now: number = Date.now()): IProcessOption[] | null {
        const storage = this.getStorage();
        if (!storage) return null;

        const payload = this.readCachePayload(storage);
        const entry = payload.entries[this.getEntryKey(type)];
        if (!entry || typeof entry !== 'object' || !Array.isArray(entry.processes)) return null;
        if (typeof entry.fetchedAt !== 'number' || !Number.isFinite(entry.fetchedAt)) return null;

        const age = now - entry.fetchedAt;
        if (age < 0 || age >= PROCESS_CACHE_TTL_MS) return null;

        // 登录初期对象标识可能尚未写入本地存储，此时先信任缓存；
        // 一旦作用域可判定且与缓存不一致，则按失效处理重新拉取，避免跨工作对象串用。
        const currentScope = this.getCacheScope();
        if (entry.scope && currentScope && entry.scope !== currentScope) return null;

        try {
            const validProcesses = entry.processes.filter(process =>
                !!process && typeof process === 'object' && typeof process.name === 'string' && Array.isArray(process.teams)
            );
            return cloneProcessList(validProcesses);
        } catch {
            return null;
        }
    }

    private writeCachedProcesses(type: ProcessPageType, processes: IProcessOption[], now: number = Date.now()): void {
        const storage = this.getStorage();
        if (!storage) return;

        try {
            const payload = this.readCachePayload(storage);
            payload.entries[this.getEntryKey(type)] = {
                fetchedAt: now,
                scope: this.getCacheScope() || 'default',
                processes: cloneProcessList(processes)
            };
            storage.setItem(PROCESS_CACHE_STORAGE_KEY, JSON.stringify(payload));
        } catch (error) {
            console.warn('[ProcessCatalogService] 工序缓存写入失败，本次结果仅在内存中生效', error);
        }
    }

    /**
     * @method fetchEnabledProcesses
     * @description 获取指定类型的已启用工序清单。有效期内优先命中本地缓存且不发起请求；
     * 缓存缺失或过期时请求宿主接口，并将规整后的结果写入缓存。
     * @param {ProcessPageType} type 工序类型（1 构件 / 2 零件）
     * @param {{ forceRefresh?: boolean; now?: number }} [options] 刷新与时间选项
     * @returns {Promise<IFetchProcessResult>}
     */
    public async fetchEnabledProcesses(
        type: ProcessPageType,
        options: { forceRefresh?: boolean; now?: number } = {}
    ): Promise<IFetchProcessResult> {
        const now = options.now ?? Date.now();
        if (!options.forceRefresh) {
            const cached = this.readCachedProcesses(type, now);
            if (cached) {
                return { processes: cached, fromCache: true };
            }
        }

        const entryKey = this.getEntryKey(type);
        const existing = this.inFlight.get(entryKey);
        if (existing) {
            return { processes: await existing, fromCache: false };
        }

        const task = (async () => {
            const response = await GMHttpClient.postWithAuth<any>(API_URLS.GET_PROCESS_LIST_BASE, { Type: type });
            if (!response || response.IsSucceed === false || !Array.isArray(response.Data)) {
                const message = response && typeof response.Message === 'string' && response.Message
                    ? response.Message
                    : '[ProcessCatalogService] 工序清单请求失败或结构异常';
                throw new Error(message);
            }

            const processes = normalizeProcessOptions(response.Data);
            this.writeCachedProcesses(type, processes, now);
            return processes;
        })();

        this.inFlight.set(entryKey, task);
        try {
            return { processes: await task, fromCache: false };
        } finally {
            if (this.inFlight.get(entryKey) === task) {
                this.inFlight.delete(entryKey);
            }
        }
    }
}

export const processCatalogService = new ProcessCatalogService();
