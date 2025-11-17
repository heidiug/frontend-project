import { defineStore } from 'pinia'
interface ThemeConfig {
  primary: string
  isDark: boolean
}
export const useSettingsStore = defineStore('settings', {
  state: () => ({
    themeConfig: {
      primary: '#409EFF',
      isDark: false
    } as ThemeConfig
  }),
  actions: {
    // 更新主题配置并保存到localStorage
    updateTheme(payload: Partial<ThemeConfig>) {
      this.themeConfig = {
        ...this.themeConfig,
        ...payload
      }
      this.saveToStorage()
    },

    // 初始化时从localStorage加载
    initFromStorage() {
      const saved = localStorage.getItem('theme-settings')
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          this.themeConfig = parsed.themeConfig
        } catch (e) {
          console.error('主题配置解析失败', e)
        }
      }
    },

    // 手动保存到localStorage
    saveToStorage() {
      localStorage.setItem('theme-settings',
        JSON.stringify({
          themeConfig: this.themeConfig
        })
      )
    }
  }
})