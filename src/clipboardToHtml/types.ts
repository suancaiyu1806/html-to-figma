/**
 * 中间结构节点类型定义
 * 与 htmlToFigma 的输出格式兼容
 */
export interface IntermediateNode {
  type: 'FRAME' | 'TEXT' | 'SVG'
  name: string
  x?: number
  y?: number
  width?: number
  height?: number
  children?: IntermediateNode[]
  // FRAME 属性
  backgroundFill?: FigmaFill
  fillPaints?: FigmaFill[]
  strokes?: FigmaFill[]
  strokeTopWeight?: number
  strokeBottomWeight?: number
  strokeLeftWeight?: number
  strokeRightWeight?: number
  topLeftRadius?: number
  topRightRadius?: number
  bottomLeftRadius?: number
  bottomRightRadius?: number
  padding?: {
    top?: number
    right?: number
    bottom?: number
    left?: number
  }
  clipsContent?: boolean
  // TEXT 属性
  characters?: string
  fontSize?: number
  fontName?: {
    family: string
    style: string
  }
  lineHeight?: {
    value: number
    units: string
  }
  textAlignHorizontal?: string
  textAlignVertical?: string
  textAutoResize?: string
  // SVG 属性
  svg?: string
  strokeWeight?: number
}

/**
 * Figma Fill 类型定义
 */
export interface FigmaFill {
  type: 'SOLID' | 'GRADIENT_LINEAR' | 'GRADIENT_RADIAL' | 'IMAGE'
  color?: {
    r: number
    g: number
    b: number
    a?: number
  }
  opacity?: number
  visible?: boolean
  blendMode?: string
  gradientStops?: Array<{
    position: number
    color: {
      r: number
      g: number
      b: number
      a?: number
    }
  }>
}

/**
 * Figma NodeChange 类型定义（部分）
 */
export interface FigmaNodeChange {
  guid: {
    sessionID: number
    localID: number
  }
  phase: string
  type: 'DOCUMENT' | 'CANVAS' | 'FRAME' | 'TEXT' | 'SVG' | 'VECTOR' | string
  name?: string
  parentIndex?: {
    guid: {
      sessionID: number
      localID: number
    }
    position?: string
  }
  transform?: {
    m00: number
    m01: number
    m02: number
    m10: number
    m11: number
    m12: number
  }
  size?: {
    x: number
    y: number
  }
  fillPaints?: FigmaFill[]
  strokes?: FigmaFill[]
  strokeWeight?: number
  topLeftRadius?: number
  topRightRadius?: number
  bottomLeftRadius?: number
  bottomRightRadius?: number
  paddingTop?: number
  paddingRight?: number
  paddingBottom?: number
  paddingLeft?: number
  clipsContent?: boolean
  fontSize?: number
  fontName?: {
    family: string
    style: string
    postscript?: string
  }
  lineHeight?: {
    value: number
    units: string
  }
  textData?: {
    characters: string
    lines?: unknown[]
  }
  textAlignHorizontal?: string
  textAlignVertical?: string
  textAutoResize?: string
  svg?: string
  visible?: boolean
  opacity?: number
}

