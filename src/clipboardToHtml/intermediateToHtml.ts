import { convertFigmaFillToCss } from './utils/convertFigmaFillToCss'
import { convertFigmaRgbaToCss } from './utils/convertFigmaRgbaToCss'
import { IntermediateNode } from './types'

/**
 * 将中间结构转换为 HTML
 * @param node - 中间结构节点
 * @param options - 选项
 * @param options.fullDocument - 是否返回完整的 HTML 文档（默认 false，只返回片段）
 */
export function intermediateToHtml(
  node: IntermediateNode | null,
  options: { fullDocument?: boolean } = {}
): string {
  if (!node) {
    return ''
  }
  
  const html = convertNodeToHtml(node, 0)
  
  // 如果需要完整文档，包装在 HTML 结构中
  if (options.fullDocument) {
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
  </style>
</head>
<body>
${html}
</body>
</html>`
  }
  
  return html
}

/**
 * 递归转换节点为 HTML
 */
function convertNodeToHtml(node: IntermediateNode, depth: number): string {
  if (node.type === 'FRAME') {
    return convertFrameToHtml(node, depth)
  } else if (node.type === 'TEXT') {
    return convertTextToHtml(node)
  } else if (node.type === 'SVG') {
    return convertSvgToHtml(node)
  }
  
  return ''
}

/**
 * 转换 FRAME 节点为 HTML div
 */
function convertFrameToHtml(node: IntermediateNode, depth: number): string {
  const styles: string[] = []
  
  // 位置和尺寸
  if (node.x !== undefined && node.x !== 0) {
    styles.push(`left: ${node.x}px`)
  }
  if (node.y !== undefined && node.y !== 0) {
    styles.push(`top: ${node.y}px`)
  }
  if (node.width !== undefined) {
    styles.push(`width: ${node.width}px`)
  }
  if (node.height !== undefined) {
    styles.push(`height: ${node.height}px`)
  }
  
  // 定位方式
  if (node.x !== undefined || node.y !== undefined) {
    styles.push('position: relative')
  }
  
  // 背景色
  if (node.backgroundFill) {
    const bgColor = convertFigmaFillToCss(node.backgroundFill)
    if (bgColor) {
      styles.push(`background-color: ${bgColor}`)
    }
  }
  
  // 边框
  if (node.strokes && node.strokes.length > 0) {
    const strokeColor = convertFigmaFillToCss(node.strokes[0])
    if (strokeColor) {
      const strokeWeight = node.strokeTopWeight || node.strokeLeftWeight || 1
      styles.push(`border: ${strokeWeight}px solid ${strokeColor}`)
    }
  }
  
  // 圆角
  const borderRadius: string[] = []
  if (node.topLeftRadius !== undefined) {
    borderRadius.push(`${node.topLeftRadius}px`)
  } else {
    borderRadius.push('0')
  }
  if (node.topRightRadius !== undefined) {
    borderRadius.push(`${node.topRightRadius}px`)
  } else {
    borderRadius.push('0')
  }
  if (node.bottomRightRadius !== undefined) {
    borderRadius.push(`${node.bottomRightRadius}px`)
  } else {
    borderRadius.push('0')
  }
  if (node.bottomLeftRadius !== undefined) {
    borderRadius.push(`${node.bottomLeftRadius}px`)
  } else {
    borderRadius.push('0')
  }
  
  if (borderRadius.some(r => r !== '0')) {
    styles.push(`border-radius: ${borderRadius.join(' ')}`)
  }
  
  // 内边距
  if (node.padding) {
    const padding: string[] = []
    padding.push(node.padding.top !== undefined ? `${node.padding.top}px` : '0')
    padding.push(node.padding.right !== undefined ? `${node.padding.right}px` : '0')
    padding.push(node.padding.bottom !== undefined ? `${node.padding.bottom}px` : '0')
    padding.push(node.padding.left !== undefined ? `${node.padding.left}px` : '0')
    styles.push(`padding: ${padding.join(' ')}`)
  }
  
  // 溢出处理
  if (node.clipsContent) {
    styles.push('overflow: hidden')
  }
  
  // 确定标签名
  let tagName = 'div'
  const name = node.name?.toLowerCase() || ''
  if (name.includes('section')) {
    tagName = 'section'
  } else if (name.includes('button')) {
    tagName = 'button'
  } else if (name.includes('input')) {
    tagName = 'input'
  } else if (name.includes('form')) {
    tagName = 'form'
  }
  
  // 生成子节点 HTML
  let childrenHtml = ''
  if (node.children && node.children.length > 0) {
    childrenHtml = node.children
      .map(child => convertNodeToHtml(child, depth + 1))
      .join('\n')
  }
  
  const styleAttr = styles.length > 0 ? ` style="${styles.join('; ')}"` : ''
  const indent = '  '.repeat(depth)
  
  if (childrenHtml) {
    return `${indent}<${tagName}${styleAttr}>
${childrenHtml}
${indent}</${tagName}>`
  } else {
    return `${indent}<${tagName}${styleAttr}></${tagName}>`
  }
}

/**
 * 转换 TEXT 节点为 HTML
 */
function convertTextToHtml(node: IntermediateNode): string {
  const styles: string[] = []
  
  // 位置和尺寸
  if (node.x !== undefined && node.x !== 0) {
    styles.push(`left: ${node.x}px`)
  }
  if (node.y !== undefined && node.y !== 0) {
    styles.push(`top: ${node.y}px`)
  }
  if (node.width !== undefined) {
    styles.push(`width: ${node.width}px`)
  }
  if (node.height !== undefined) {
    styles.push(`height: ${node.height}px`)
  }
  
  if (node.x !== undefined || node.y !== undefined) {
    styles.push('position: relative')
  }
  
  // 字体大小
  if (node.fontSize !== undefined) {
    styles.push(`font-size: ${node.fontSize}px`)
  }
  
  // 字体族
  if (node.fontName?.family) {
    styles.push(`font-family: ${node.fontName.family}`)
  }
  
  // 字体粗细
  if (node.fontName?.style) {
    const style = node.fontName.style.toLowerCase()
    if (style.includes('bold')) {
      styles.push('font-weight: bold')
    } else if (style.includes('light')) {
      styles.push('font-weight: 300')
    } else {
      styles.push('font-weight: normal')
    }
  }
  
  // 行高
  if (node.lineHeight) {
    if (node.lineHeight.units === 'PIXELS') {
      styles.push(`line-height: ${node.lineHeight.value}px`)
    } else if (node.lineHeight.units === 'PERCENT') {
      styles.push(`line-height: ${node.lineHeight.value}%`)
    }
  }
  
  // 文本对齐
  if (node.textAlignHorizontal) {
    const align = node.textAlignHorizontal.toLowerCase()
    styles.push(`text-align: ${align}`)
  }
  
  // 颜色
  if (node.fillPaints && node.fillPaints.length > 0) {
    const color = convertFigmaFillToCss(node.fillPaints[0])
    if (color) {
      styles.push(`color: ${color}`)
    }
  }
  
  // 确定标签名
  let tagName = 'span'
  const name = node.name?.toLowerCase() || ''
  if (name.includes('heading') || name.includes('h1') || name.includes('h2') || name.includes('h3')) {
    tagName = 'h1'
  } else if (name.includes('paragraph') || name.includes('p')) {
    tagName = 'p'
  } else if (name.includes('label')) {
    tagName = 'label'
  }
  
  const styleAttr = styles.length > 0 ? ` style="${styles.join('; ')}"` : ''
  const text = node.characters || ''
  
  return `<${tagName}${styleAttr}>${escapeHtml(text)}</${tagName}>`
}

/**
 * 转换 SVG 节点为 HTML
 */
function convertSvgToHtml(node: IntermediateNode): string {
  if (node.svg) {
    return node.svg
  }
  
  // 如果没有 SVG 内容，创建一个占位符
  const styles: string[] = []
  if (node.width !== undefined) {
    styles.push(`width: ${node.width}px`)
  }
  if (node.height !== undefined) {
    styles.push(`height: ${node.height}px`)
  }
  
  const styleAttr = styles.length > 0 ? ` style="${styles.join('; ')}"` : ''
  return `<svg${styleAttr}></svg>`
}

/**
 * 转义 HTML 特殊字符
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }
  return text.replace(/[&<>"']/g, m => map[m])
}

