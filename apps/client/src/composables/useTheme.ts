import { computed, watch } from 'vue'
import { useSettingsStore } from '../stores/modules/settings'
import { fixAllTagColors } from '../utils/fixTagColors'

// 颜色混合函数 - 为 Element Plus 提供动态的派生颜色生成能力
const mixColors = (
  color: string,
  ratio: number,
  base: string = '#ffffff'
): string => {
  // HEX转RGB
  const hexToRgb = (hex: string): [number, number, number] => {
    // 移除 # 号（如果有）
    const cleanHex = hex.replace('#', '')
    const match = cleanHex.match(/[A-Za-z0-9]{2}/g)
    if (!match || match.length !== 3) {
      throw new Error(`Invalid hex color: ${hex}`)
    }
    return [
      parseInt(match[0]!, 16),
      parseInt(match[1]!, 16),
      parseInt(match[2]!, 16)
    ]
  }
  // 混合计算
  const [r, g, b] = hexToRgb(color)
  const [br, bg, bb] = hexToRgb(base)
  const mixChannel = (a: number, b: number) =>
    Math.round(a * ratio + b * (1 - ratio))
  return `rgb(${mixChannel(r, br)}, ${mixChannel(g, bg)}, ${mixChannel(b, bb)})`
}

/**
 * 主题切换 composable
 * 提供主题切换、颜色混合等功能
 */
export function useTheme() {
  const settingsStore = useSettingsStore()
  
  // 当前主题状态
  const isDark = computed(() => settingsStore.themeConfig.isDark)
  const primaryColor = computed(() => settingsStore.themeConfig.primary)
  
  /**
   * 切换暗黑模式
   */
  const toggleDark = () => {
    const newIsDark = !settingsStore.themeConfig.isDark
    settingsStore.updateTheme({ isDark: newIsDark })
    // 使用更新后的值
    applyTheme(newIsDark, settingsStore.themeConfig.primary)
  }
  
  /**
   * 应用主题
   * @param dark 是否暗黑模式
   * @param primary 主题色
   */
  const applyTheme = (dark: boolean, primary: string) => {
    const html = document.documentElement
    
    // 切换 dark 类
    html.classList.toggle('dark', dark)
    
    // 设置主题色
    html.style.setProperty('--el-color-primary', primary)
    
    // 根据暗黑模式调整基色，生成衍生色
    const baseColor = dark ? '#141414' : '#ffffff'
    
    // 生成 Element Plus 的衍生色
    // light-3, light-5, light-7, light-8, light-9
    for (let i = 3; i <= 9; i += 2) {
      const ratio = i / 10
      const lightColor = mixColors(primary, ratio, baseColor)
      html.style.setProperty(`--el-color-primary-light-${i}`, lightColor)
    }
    
    // dark-2
    const darkColor = mixColors(primary, 0.2, dark ? '#000000' : '#000000')
    html.style.setProperty('--el-color-primary-dark-2', darkColor)
    
    // 如果是暗黑模式，修复标签颜色
    if (dark) {
      // 延迟执行，确保 DOM 已更新
      setTimeout(() => {
        fixAllTagColors()
      }, 100)
    }
  }
  
  /**
   * 更新主题色
   * @param color 新的主题色
   */
  const updatePrimaryColor = (color: string) => {
    settingsStore.updateTheme({ primary: color })
    applyTheme(isDark.value, color)
  }
  
  /**
   * 初始化主题（从 store 加载）
   */
  const initTheme = () => {
    settingsStore.initFromStorage()
    applyTheme(isDark.value, primaryColor.value)
  }
  
  // 监听主题变化，自动应用（当通过其他方式修改 store 时）
  watch([isDark, primaryColor], ([dark, primary]) => {
    if (dark !== undefined && primary) {
      applyTheme(dark, primary)
    }
  }, { immediate: false })
  
  return {
    isDark,
    primaryColor,
    toggleDark,
    updatePrimaryColor,
    applyTheme,
    initTheme
  }
}

