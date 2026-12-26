/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  important: '#hhjgbim-vue-root',
  corePlugins: {
    // 绝对禁止开启！否则会抹除宿主站点(bimtk.com)的所有原生样式
    preflight: false,
    // 禁用 container 组件：其规则属于 components 层，不受 important 选择器前缀约束，
    // 会以无前缀形式泄漏全局并锁死宿主页面同名 .container 元素宽度（如原材料仓 .container.abs100）
    container: false,
  },
  theme: {
    extend: {
      // 与 src/ui/theme.css 的 --hh-* 设计令牌保持一致，供未来模块直接使用语义色类名
      colors: {
        hh: {
          primary: 'rgb(var(--hh-color-primary-rgb) / <alpha-value>)',
          success: 'rgb(var(--hh-color-success-rgb) / <alpha-value>)',
          warning: 'rgb(var(--hh-color-warning-rgb) / <alpha-value>)',
          danger: 'rgb(var(--hh-color-danger-rgb) / <alpha-value>)',
          info: 'rgb(var(--hh-color-info-rgb) / <alpha-value>)',
          surface: 'rgb(var(--hh-bg-rgb) / <alpha-value>)',
          'surface-subtle': 'rgb(var(--hh-bg-subtle-rgb) / <alpha-value>)',
          'surface-muted': 'rgb(var(--hh-bg-muted-rgb) / <alpha-value>)',
          border: 'rgb(var(--hh-border-rgb) / <alpha-value>)',
          'border-strong': 'rgb(var(--hh-border-strong-rgb) / <alpha-value>)',
          text: 'rgb(var(--hh-text-rgb) / <alpha-value>)',
          'text-secondary': 'rgb(var(--hh-text-secondary-rgb) / <alpha-value>)',
          'text-muted': 'rgb(var(--hh-text-muted-rgb) / <alpha-value>)',
        },
      },
    },
  },
  plugins: [],
}
