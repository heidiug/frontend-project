// 为 Element Plus 提供动态的派生颜色生成能力，
// 确保当用户修改主题色时，Element 的衍生色系（如 --el-color-primary-light-3）能正确跟随变化
export const mixColors = (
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