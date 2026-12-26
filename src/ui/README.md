# src/ui 公共基础 UI 组件库

> **维护声明（[PUBLIC-UI-KIT]）**：本目录是扩展脚本的公共展示层基础库，导出的组件与令牌均为公共 API。
> 即使某个基础组件当前没有业务调用方，也属于为未来模块预留的能力，**不是死代码**；
> 后续执行“清理死代码”前需先确认此处声明，避免误删。业务模块私有的一段式样式/结构不属于本库，可正常清理。

## 分层与依赖方向

- 位置：`src/ui/` 与 `core/`、`kernel/`、`modules/`、`services/` 平级，是独立的展示层。
- 允许依赖：仅 Vue 与 `src/ui` 内部文件；样式令牌在 `theme.css` / `tokens.ts`。
- 禁止依赖：`kernel/`、`modules/`、`core/`、`services/`、`host/`、`config/`。
- 被依赖：`kernel/ui/App.vue` 与 `modules/*/view/*.vue` 单向依赖本库。

## 快速使用

```ts
import {
    BaseButton,
    BaseModal,
    BaseTable,
    BasePagination,
    Z_INDEX,
    showToast
} from '../../ui'; // 模块目录；view 子目录下使用 '../../../ui'；src/kernel/ui 使用 '../../ui'
```

样式令牌已由 `src/main.ts` 引入 `src/ui/theme.css`，全部变量挂在 `#hhjgbim-vue-root` 下，不污染宿主页面。
宿主页内注入的原生控件（`.el-input`、`.el-button` 等）不属于本库，继续沿用 Element UI 类名融入宿主。

## 组件清单（均带可调参数）

| 组件 | 用途 | 主要可调参数 |
| --- | --- | --- |
| `BaseButton` | 通用按钮 | `variant`、`size`、`color`、`disabled`、`loading`、`block`、`iconOnly`、`align`、`nativeType` |
| `BaseModal` | 模态弹窗 | `show`(v-model:show)、`title`、`width`、`minWidth`、`maxWidth`、`maxHeight`、`zIndex`、`closable`、`closeOnMask`、`closeOnEsc`、`padded`、`scrollable`、`showHeader` |
| `BaseInput` | 输入框 | `size`、`width`、`type`、`color`、`invalid`、`disabled`、`readonly`、`maxlength` |
| `BaseSwitch` | 开关 | `size`、`activeColor`、`inactiveColor`、`disabled` |
| `BaseSelect` | 下拉选择 | `size`、`width`、`options`、`placeholder`、`disabled` |
| `BaseTag` | 状态标签 | `tone`、`size`、`dot`、`color`、`bgColor`、`borderColor` |
| `BaseTable` | 数据表格 | `columns`、`rows`、`rowKey`、`size`、`stickyHeader`、`headerZIndex`、`height`、`maxHeight`、`minHeight`、`loading`、`error`、`emptyText` |
| `BasePagination` | 分页条 | `page`、`pageSize`、`total`、`pageSizes`、`size`、`disabled`、`showSummary` |
| `BaseSpinner` | 加载指示器 | `size`、`color`、`strokeWidth`、`label` |
| `BaseEmpty` | 空态占位 | `description`、`size`、`color`、`icon` 插槽 |
| `BaseAlert` | 提示条 | `tone`、`size`、`title`、`closable`、`borderStyle`、`showIcon` |
| `BaseCard` | 表面容器 | `padding`、`tone`、`radius`、`shadow`、`hoverable` |
| `BaseProgressRing` | 环形进度 | `value`、`size`、`strokeWidth`、`color`、`trackColor`、`showLabel` |
| `BaseFloatingPanel` | 可拖拽悬浮面板 | `show`、`title`、`width`、`height`、`maxHeight`、`initialX`、`initialY`、`zIndex`、`draggable`、`closable`、`padded` |
| `BaseSidePanel` | 侧边折叠面板 | `modelValue`(v-model)、`side`、`title`、`width`、`zIndex` |

## 令牌与自定义

- 颜色、圆角、阴影、动效统一在 `theme.css` 中定义为 `--hh-*` CSS 变量；可在 `#hhjgbim-vue-root` 上覆盖实现整站换肤。
- JS 侧层级/Toast 令牌在 `tokens.ts`：`Z_INDEX`、`UI_COLORS`、`UI_TOAST`、`UI_DURATION`。
- `showToast(msg, typeOrStatus, durationOrOptions)` 保持旧签名兼容；第三参数也可传 `ToastOptions`
  单次覆盖 `duration`、`zIndex`、`top`、`background`、`color`、`iconColor`、`shadow`、`radius`、`fontSize`、`padding`。
- Tailwind 同时扩展了 `hh-*` 语义色（见 `tailwind.config.js`），未来模块可用 `bg-hh-surface`、`text-hh-text` 等类名与令牌保持一致。
- 所有模态/悬浮层均留在 `#hhjgbim-vue-root` 内部，不 Teleport 到 body，确保 Tailwind `important` 作用域与令牌生效。

## 事件绑定注意

- 给组件事件传递依赖 `this` 的 store/service 方法时，**不要**直接写 `@page-change="store.changePage"`：
  Vue 模板会把它编译成裸函数引用（`unref(store).changePage`），组件 `emit` 调用时 `this` 为 `undefined`。
- 统一使用本地箭头函数包装，保证方法调用接收者不丢失：

  ```ts
  const handlePageChange = (page: number): void => {
      store.changePage(page);
  };
  ```

- `@click="store.refresh()"` 这类带括号的调用表达式会编译为 `unref(store).refresh()`，接收者保留，不受影响。
