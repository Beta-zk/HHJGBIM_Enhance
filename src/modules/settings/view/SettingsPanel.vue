<template>
  <BaseModal
    :show="settingsStore.isVisible"
    width="50vw"
    min-width="min(550px, 94vw)"
    max-width="min(800px, 94vw)"
    :z-index="Z_INDEX.settings"
    :padded="false"
    :scrollable="true"
    :close-on-mask="false"
    @update:show="handleModalVisible"
  >
    <template #header>
      <div class="settings-heading">
        <h3 class="settings-title">偏好设置中心</h3>
        <p class="settings-subtitle">管理增强模块与本地爬虫服务</p>
      </div>
    </template>

    <template #header-extra>
      <BaseButton variant="default" size="sm" @click="handleClose">放弃更改并关闭</BaseButton>
    </template>

    <div class="settings-body">
      <div class="settings-list">
        <BaseCard padding="md" class="setting-card">
          <div class="setting-row">
            <div class="setting-row__main">
              <h4 class="setting-row__title">条码打印联动增强</h4>
              <p class="setting-row__desc">在条码打印页通过排产单号快捷查询构件条码，自动级联选中所属项目执行查询，并支持查看加工进度。</p>
            </div>
            <BaseSwitch
              v-model="formState.enableBarcodePrintEnhance"
              aria-label="条码打印联动增强"
            />
          </div>
        </BaseCard>

        <BaseCard padding="md" class="setting-card">
          <div class="setting-row">
            <div class="setting-row__main">
              <h4 class="setting-row__title">报工工序快捷选择</h4>
              <p class="setting-row__desc">在「构件报工新」「零件报工新」页面按已启用工序一键勾选对应班组，按钮实时显示当前班组组合匹配的工序；工序数据本地缓存 1 天。</p>
            </div>
            <BaseSwitch
              v-model="formState.enableProcessQuickSelect"
              aria-label="报工工序快捷选择"
            />
          </div>
        </BaseCard>

        <BaseCard padding="md" class="setting-card">
          <div class="setting-row">
            <div class="setting-row__main">
              <h4 class="setting-row__title">本地辅助爬虫服务地址</h4>
              <p class="setting-row__desc">配置后才可使用爬虫服务。</p>
            </div>
            <div class="crawler-control">
            <div v-if="isInitializing || progressValue > 0" class="crawler-progress">
              <div class="crawler-progress__text" ref="marqueeWrapperRef">
                <span
                  class="marquee-text"
                  ref="marqueeTextRef"
                  :class="{ 'is-scrolling': isOverflowing }"
                >{{ currentStep }}</span>
              </div>
              <BaseProgressRing :value="progressValue" :size="28" :stroke-width="2.5" />
            </div>

            <BaseTag
              v-else
              class="ping-tag"
              :tone="pingTone"
              dot
              :title="pingTitle"
            >{{ pingLabel }}</BaseTag>

            <BaseInput
              v-model="formState.crawlerDomain"
              size="sm"
              width="190px"
              placeholder="默认: http://127.0.0.1:8000"
              aria-label="本地辅助爬虫服务地址"
              :disabled="isInitializing"
              @blur="checkPing"
            />

            <BaseButton
              variant="default"
              size="sm"
              icon-only
              title="重新初始化"
              aria-label="重新初始化"
              :disabled="isInitializing || pingStatus !== 'success'"
              :loading="isInitializing"
              @click="triggerInit"
            >
              <svg class="refresh-icon" viewBox="0 0 24 24" width="14" height="14" fill="none"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                aria-hidden="true">
                <path d="M21 12a9 9 0 1 1-2.64-6.36"></path>
                <path d="M21 3v6h-6"></path>
              </svg>
            </BaseButton>
            </div>
          </div>
        </BaseCard>

        <BaseAlert tone="info" size="sm" border-style="dashed">
          提示：修改配置后，需点击“保存并应用”持久化。
        </BaseAlert>
      </div>
    </div>

    <template #footer>
      <BaseButton variant="primary" size="md" :disabled="isInitializing" @click="handleSave">
        保存并应用
      </BaseButton>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { reactive, onMounted, ref, onUnmounted, watch, nextTick, computed } from 'vue';
import {
  BaseAlert,
  BaseButton,
  BaseCard,
  BaseInput,
  BaseModal,
  BaseProgressRing,
  BaseSwitch,
  BaseTag,
  Z_INDEX,
  showToast,
  type TagTone
} from '../../../ui';
import { settings, type IUserSettings } from '../../../config/settings';
import { systemService } from '../../../services/SystemService';
import { settingsStore } from '../store';

const formState = reactive<IUserSettings>({
    enableBarcodePrintEnhance: true,
    enableProcessQuickSelect: true,
    enableProjectMaterialInventory: true,
    crawlerDomain: ''
});

const pingStatus = ref<'idle' | 'loading' | 'success' | 'error'>('idle');
const isInitializing = ref(false);
const progressValue = ref(0);
const currentStep = ref('');
let pollTimer: any = null;

const marqueeWrapperRef = ref<HTMLElement | null>(null);
const marqueeTextRef = ref<HTMLElement | null>(null);
const isOverflowing = ref(false);

const pingTone = computed<TagTone>(() => {
    if (pingStatus.value === 'success') return 'success';
    if (pingStatus.value === 'error') return 'danger';
    if (pingStatus.value === 'loading') return 'primary';
    return 'neutral';
});

const pingLabel = computed<string>(() => {
    if (pingStatus.value === 'success') return '连通正常';
    if (pingStatus.value === 'error') return '连接失败';
    if (pingStatus.value === 'loading') return '检测中';
    return '待检测';
});

const pingTitle = computed<string>(() => {
    if (pingStatus.value === 'success') return '连通正常';
    if (pingStatus.value === 'error') return '失联或跨域拒绝';
    if (pingStatus.value === 'loading') return '检测中...';
    return '待检测';
});

onMounted(() => {
    const currentConfig = settings.get();
    formState.enableBarcodePrintEnhance = currentConfig.enableBarcodePrintEnhance ?? true;
    formState.enableProcessQuickSelect = currentConfig.enableProcessQuickSelect ?? true;
    formState.enableProjectMaterialInventory = currentConfig.enableProjectMaterialInventory ?? true;
    formState.crawlerDomain = currentConfig.crawlerDomain;

    setTimeout(() => { checkPing(); }, 100);
});

onUnmounted(() => {
    if (pollTimer) clearInterval(pollTimer);
});

const checkTextOverflow = async () => {
    await nextTick();
    if (marqueeWrapperRef.value && marqueeTextRef.value) {
        const wrapperWidth = marqueeWrapperRef.value.clientWidth;
        const textWidth = marqueeTextRef.value.scrollWidth;

        if (textWidth > wrapperWidth) {
            isOverflowing.value = true;
            const dist = textWidth - wrapperWidth + 15;
            marqueeTextRef.value.style.setProperty('--scroll-dist', `-${dist}px`);
            const duration = Math.max(2, dist / 30);
            marqueeTextRef.value.style.setProperty('--scroll-duration', `${duration}s`);
        } else {
            isOverflowing.value = false;
        }
    }
};

watch(currentStep, checkTextOverflow);

const checkPing = async () => {
    if (!formState.crawlerDomain) {
        pingStatus.value = 'idle';
        return;
    }
    pingStatus.value = 'loading';
    try {
        const res = await systemService.pingAt(formState.crawlerDomain, {});
        pingStatus.value = (res && res.status === 'success') ? 'success' : 'error';
    } catch {
        pingStatus.value = 'error';
    }
};

const triggerInit = async () => {
    if (isInitializing.value) return;
    if (!formState.crawlerDomain) {
        showToast('请先填写爬虫服务地址', false);
        return;
    }

    isInitializing.value = true;
    progressValue.value = 0;
    currentStep.value = '请求建立任务...';

    try {
        const res = await systemService.systemIntAt(formState.crawlerDomain, {});

        if (res && res.status === 'success' && res.taskId) {
            showToast('初始化任务已进入后台队列', true);
            startPolling(res.taskId);
        } else {
            showToast('系统初始化指令投递失败，未返回任务流凭证', false);
            isInitializing.value = false;
        }
    } catch {
        showToast('系统初始化通讯异常', false);
        isInitializing.value = false;
    }
};

const startPolling = (taskId: string) => {
    if (pollTimer) clearInterval(pollTimer);

    pollTimer = setInterval(async () => {
        try {
            const res = await systemService.getTaskProgress(taskId, formState.crawlerDomain);

            if (res) {
                progressValue.value = res.progress || 0;
                currentStep.value = res.current_step || '';

                if (res.status === 'completed') {
                    clearInterval(pollTimer);
                    isInitializing.value = false;
                    showToast('全量爬虫任务已完成！', true);

                    setTimeout(() => {
                        progressValue.value = 0;
                        currentStep.value = '';
                    }, 4000);
                } else if (res.status === 'error') {
                    clearInterval(pollTimer);
                    isInitializing.value = false;
                    showToast(`任务崩溃中止: ${res.current_step}`, false);
                }
            }
        } catch {
            clearInterval(pollTimer);
            isInitializing.value = false;
            showToast('无法获取实时进度，请求断开', false);
        }
    }, 1500);
};

const handleModalVisible = (visible: boolean): void => {
    if (visible) {
        settingsStore.open();
        return;
    }
    if (isInitializing.value) {
        showToast('后台任务仍在运行中，设置中心仅执行隐藏操作。', true);
    }
    settingsStore.close();
};

const handleClose = (): void => {
    handleModalVisible(false);
};

const handleSave = () => {
    settings.update({
        enableBarcodePrintEnhance: formState.enableBarcodePrintEnhance,
        enableProcessQuickSelect: formState.enableProcessQuickSelect,
        enableProjectMaterialInventory: formState.enableProjectMaterialInventory,
        crawlerDomain: formState.crawlerDomain
    });
    showToast('配置已持久化保存，请手动刷新页面以重新加载增强引擎。', true);
    settingsStore.close();
};
</script>

<style scoped>
.settings-heading {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}

.settings-title {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--hh-text);
}

.settings-subtitle {
    margin: 0;
    font-size: 12px;
    line-height: 1.4;
    color: var(--hh-text-muted);
}

.settings-body {
    flex: 1;
    min-height: 0;
    padding: 20px 24px;
}

.settings-list {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.setting-row {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
}

.setting-row__main {
    flex: 1;
    min-width: 0;
}

.setting-row__title {
    margin: 0 0 4px;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--hh-text);
}

.setting-row__desc {
    margin: 0;
    font-size: 12px;
    line-height: 1.65;
    color: var(--hh-text-muted);
}

.crawler-control {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
}

.crawler-progress {
    display: flex;
    align-items: center;
    gap: 8px;
}

.crawler-progress__text {
    max-width: 200px;
    overflow: hidden;
    white-space: nowrap;
}

.marquee-text {
    display: inline-block;
    font-size: 12px;
    font-weight: 500;
    color: var(--hh-color-primary);
}

.is-scrolling {
    animation: text-marquee var(--scroll-duration, 3s) linear 0.05s infinite;
}

.ping-tag {
    flex-shrink: 0;
}

.refresh-icon {
    display: block;
}

@keyframes text-marquee {
    0%, 15% { transform: translateX(0); }
    85%, 100% { transform: translateX(var(--scroll-dist)); }
}
</style>
