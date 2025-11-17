/**
 * 修复暗黑模式下蓝色标签的文字颜色
 * 动态检测所有 el-tag 元素，如果背景是蓝色，确保文字是白色
 */

// 检查颜色是否为蓝色系
function isBlueColor(color: string): boolean {
  if (!color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)') return false
  
  // 移除空格并转为小写
  const normalized = color.trim().toLowerCase()
  
  // 检查是否是主题蓝色
  if (normalized.includes('#409eff') || 
      normalized.includes('rgb(64, 158, 255)') ||
      normalized.includes('rgba(64, 158, 255)')) {
    return true
  }
  
  // 检查是否是 CSS 变量
  if (normalized.includes('var(--el-color-primary)') ||
      normalized.includes('--el-color-primary')) {
    return true
  }
  
  // 检查 RGB 值是否接近蓝色
  const rgbMatch = normalized.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (rgbMatch) {
    const r = parseInt(rgbMatch[1])
    const g = parseInt(rgbMatch[2])
    const b = parseInt(rgbMatch[3])
    // 如果蓝色分量明显大于红色和绿色，认为是蓝色
    // 放宽条件，只要蓝色分量较大就认为是蓝色
    if (b > 100 && b > r && b > g) {
      return true
    }
    // 特别检查主题蓝色 rgb(64, 158, 255) 的近似值
    if (r >= 50 && r <= 80 && g >= 140 && g <= 180 && b >= 230 && b <= 255) {
      return true
    }
  }
  
  return false
}

// 获取计算后的背景色
function getComputedBackgroundColor(element: HTMLElement): string {
  const computed = window.getComputedStyle(element)
  return computed.backgroundColor || ''
}

// 修复单个标签的文字颜色
function fixTagColor(tag: HTMLElement): void {
  // 只在暗黑模式下执行
  if (!document.documentElement.classList.contains('dark')) {
    // 亮色模式下，清除之前可能添加的所有样式和类名
    tag.style.removeProperty('color')
    tag.classList.remove('tag-bg-blue')
    tag.classList.remove('tag-force-white-text')
    return
  }
  
  // 检查背景色
  const bgColor = getComputedBackgroundColor(tag)
  if (isBlueColor(bgColor)) {
    // 强制设置文字为白色，使用最高优先级
    tag.style.setProperty('color', '#ffffff', 'important')
    // 同时添加多个类名，确保 CSS 能生效
    tag.classList.add('tag-bg-blue')
    tag.classList.add('tag-force-white-text')
  } else {
    // 如果不是蓝色，移除所有相关类名
    tag.classList.remove('tag-bg-blue')
    tag.classList.remove('tag-force-white-text')
  }
}

// 修复所有标签
export function fixAllTagColors(): void {
  // 只在暗黑模式下执行
  if (!document.documentElement.classList.contains('dark')) {
    return
  }
  
  const tags = document.querySelectorAll<HTMLElement>('.el-tag')
  tags.forEach(tag => {
    fixTagColor(tag)
  })
}

// 创建 MutationObserver 来监听 DOM 变化
let observer: MutationObserver | null = null
let intervalId: ReturnType<typeof setInterval> | null = null

export function startTagColorObserver(): void {
  // 先修复现有的标签
  fixAllTagColors()
  
  // 如果已经有观察者，先断开
  if (observer) {
    observer.disconnect()
  }
  
  // 如果已经有定时器，先清除
  if (intervalId) {
    clearInterval(intervalId)
  }
  
  // 创建新的观察者
  observer = new MutationObserver((mutations) => {
    let needsFix = false
    
    mutations.forEach((mutation) => {
      // 检查新增的节点
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as HTMLElement
          
          // 如果是标签，直接修复
          if (element.classList.contains('el-tag')) {
            fixTagColor(element)
            needsFix = true
          }
          
          // 查找子元素中的标签
          const tags = element.querySelectorAll<HTMLElement>('.el-tag')
          if (tags.length > 0) {
            tags.forEach(tag => fixTagColor(tag))
            needsFix = true
          }
        }
      })
      
      // 检查属性变化（样式变化）
      if (mutation.type === 'attributes' && 
          (mutation.attributeName === 'style' || mutation.attributeName === 'class')) {
        const target = mutation.target as HTMLElement
        if (target.classList.contains('el-tag')) {
          fixTagColor(target)
          needsFix = true
        }
      }
    })
    
    // 每次变化后也修复所有标签（防止样式变化）
    if (needsFix) {
      setTimeout(fixAllTagColors, 50)
    }
  })
  
  // 开始观察
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style', 'class']
  })
  
  // 定期检查所有标签（作为备用方案，更频繁的检查）
  intervalId = setInterval(() => {
    if (document.documentElement.classList.contains('dark')) {
      fixAllTagColors()
    } else {
      // 亮色模式下，清除所有标签的强制样式
      const tags = document.querySelectorAll<HTMLElement>('.el-tag')
      tags.forEach(tag => {
        tag.style.removeProperty('color')
        tag.classList.remove('tag-bg-blue')
        tag.classList.remove('tag-force-white-text')
      })
    }
  }, 500) // 改为每 500ms 检查一次，更频繁
}

// 停止观察
export function stopTagColorObserver(): void {
  if (observer) {
    observer.disconnect()
    observer = null
  }
  if (intervalId) {
    clearInterval(intervalId)
    intervalId = null
  }
  
  // 清除所有标签的强制样式（切换到亮色模式时）
  const tags = document.querySelectorAll<HTMLElement>('.el-tag')
  tags.forEach(tag => {
    tag.style.removeProperty('color')
    tag.classList.remove('tag-bg-blue')
    tag.classList.remove('tag-force-white-text')
  })
}

