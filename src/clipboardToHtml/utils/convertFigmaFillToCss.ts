import { convertFigmaRgbaToCss } from './convertFigmaRgbaToCss'
import { FigmaFill } from '../types'

/**
 * 将 Figma fill paint 转换为 CSS 颜色值
 */
export function convertFigmaFillToCss(fill: FigmaFill): string | null {
  if (!fill || !fill.visible) {
    return null
  }
  
  if (fill.type === 'SOLID') {
    const color = fill.color || {}
    const r = Math.round((color.r || 0) * 255)
    const g = Math.round((color.g || 0) * 255)
    const b = Math.round((color.b || 0) * 255)
    const a = fill.opacity !== undefined ? fill.opacity : (color.a !== undefined ? color.a : 1)
    
    if (a < 1) {
      return `rgba(${r}, ${g}, ${b}, ${a})`
    } else {
      return `rgb(${r}, ${g}, ${b})`
    }
  } else if (fill.type === 'GRADIENT_LINEAR' || fill.type === 'GRADIENT_RADIAL') {
    // 处理渐变（简化版本）
    const stops = fill.gradientStops || []
    if (stops.length > 0) {
      const stopColors = stops.map((stop) => {
        const color = stop.color || {}
        const r = Math.round((color.r || 0) * 255)
        const g = Math.round((color.g || 0) * 255)
        const b = Math.round((color.b || 0) * 255)
        const a = stop.color?.a !== undefined ? stop.color.a : 1
        const position = (stop.position || 0) * 100
        return `rgba(${r}, ${g}, ${b}, ${a}) ${position}%`
      }).join(', ')
      
      if (fill.type === 'GRADIENT_LINEAR') {
        return `linear-gradient(${stopColors})`
      } else {
        return `radial-gradient(${stopColors})`
      }
    }
  }
  
  return null
}

