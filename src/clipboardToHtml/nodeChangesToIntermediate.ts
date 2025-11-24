/**
 * 将 Figma nodeChanges 转换为中间结构
 * 中间结构类似于 htmlToFigma 的输出格式
 */

import { IntermediateNode, FigmaNodeChange } from './types'

/**
 * 将 nodeChanges 转换为中间结构
 */
export function nodeChangesToIntermediate(
  nodeChanges: FigmaNodeChange[],
  blobs: unknown[] = []
): IntermediateNode | null {
  // 构建节点映射表，使用 guid 作为 key
  const nodeMap = new Map<string, FigmaNodeChange>()
  const childrenMap = new Map<string, string[]>()
  
  // 第一遍：建立节点映射和父子关系
  for (const change of nodeChanges) {
    if (!change.guid) continue
    
    const guidKey = `${change.guid.sessionID}-${change.guid.localID}`
    nodeMap.set(guidKey, change)
    
    // 处理父子关系
    if (change.parentIndex?.guid) {
      const parentGuidKey = `${change.parentIndex.guid.sessionID}-${change.parentIndex.guid.localID}`
      if (!childrenMap.has(parentGuidKey)) {
        childrenMap.set(parentGuidKey, [])
      }
      childrenMap.get(parentGuidKey)!.push(guidKey)
    }
  }
  
  // 对子节点列表进行排序（根据 position 或创建顺序）
  for (const [parentKey, childKeys] of childrenMap.entries()) {
    // 可以根据需要实现排序逻辑
    // 目前保持原始顺序
  }
  
  // 找到根节点（DOCUMENT 或 CANVAS）
  let rootNode: FigmaNodeChange | null = null
  for (const change of nodeChanges) {
    if (change.type === 'DOCUMENT' || change.type === 'CANVAS') {
      if (!change.parentIndex) {
        rootNode = change
        break
      }
    }
  }
  
  // 如果没有找到根节点，使用第一个节点
  if (!rootNode && nodeChanges.length > 0) {
    rootNode = nodeChanges[0]
  }
  
  if (!rootNode) {
    return null
  }
  
  // 递归构建中间结构
  const rootGuidKey = `${rootNode.guid.sessionID}-${rootNode.guid.localID}`
  return convertNodeToIntermediate(rootGuidKey, nodeMap, childrenMap, blobs)
}

/**
 * 递归转换节点
 */
function convertNodeToIntermediate(
  guidKey: string,
  nodeMap: Map<string, FigmaNodeChange>,
  childrenMap: Map<string, string[]>,
  blobs: unknown[]
): IntermediateNode | null {
  const node = nodeMap.get(guidKey)
  if (!node) {
    return null
  }
  
  // 提取 transform 信息
  const transform = node.transform || { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 }
  const x = transform.m02 || 0
  const y = transform.m12 || 0
  
  // 提取尺寸
  const size = node.size || { x: 0, y: 0 }
  const width = size.x
  const height = size.y
  
  // 处理子节点
  const children: IntermediateNode[] = []
  const childKeys = childrenMap.get(guidKey) || []
  for (const childKey of childKeys) {
    const childNode = convertNodeToIntermediate(childKey, nodeMap, childrenMap, blobs)
    if (childNode) {
      children.push(childNode)
    }
  }
  
  // 根据节点类型转换
  if (node.type === 'FRAME') {
    const intermediate: IntermediateNode = {
      type: 'FRAME',
      name: node.name || 'Container',
      x,
      y,
      width,
      height,
      children: children.length > 0 ? children : undefined,
      backgroundFill: node.fillPaints?.[0],
      fillPaints: node.fillPaints,
      topLeftRadius: node.topLeftRadius,
      topRightRadius: node.topRightRadius,
      bottomLeftRadius: node.bottomLeftRadius,
      bottomRightRadius: node.bottomRightRadius,
      padding: node.paddingTop !== undefined || node.paddingRight !== undefined || 
               node.paddingBottom !== undefined || node.paddingLeft !== undefined
        ? {
            top: node.paddingTop,
            right: node.paddingRight,
            bottom: node.paddingBottom,
            left: node.paddingLeft,
          }
        : undefined,
      clipsContent: node.clipsContent,
    }
    
    // 处理边框
    if (node.strokeWeight && node.strokeWeight > 0 && node.strokes?.length > 0) {
      intermediate.strokes = node.strokes
      intermediate.strokeTopWeight = node.strokeWeight
      intermediate.strokeBottomWeight = node.strokeWeight
      intermediate.strokeLeftWeight = node.strokeWeight
      intermediate.strokeRightWeight = node.strokeWeight
    }
    
    return intermediate
  } else if (node.type === 'TEXT') {
    const textData = node.textData || {}
    const characters = textData.characters || node.name || ''
    
    return {
      type: 'TEXT',
      name: node.name || 'Text',
      x,
      y,
      width,
      height,
      characters,
      fontSize: node.fontSize,
      fontName: node.fontName,
      lineHeight: node.lineHeight,
      textAlignHorizontal: node.textAlignHorizontal,
      textAlignVertical: node.textAlignVertical,
      textAutoResize: node.textAutoResize,
      fillPaints: node.fillPaints,
    }
  } else if (node.type === 'SVG' || node.type === 'VECTOR') {
    // SVG 节点可能需要从 blobs 中提取路径数据
    return {
      type: 'SVG',
      name: node.name || 'SVG',
      x,
      y,
      width,
      height,
      svg: node.svg || generateSvgFromBlobs(node, blobs),
      strokeWeight: node.strokeWeight,
      strokes: node.strokes || node.fillPaints,
    }
  }
  
  // 其他类型暂时跳过
  return null
}

/**
 * 从 blobs 生成 SVG
 */
function generateSvgFromBlobs(node: FigmaNodeChange, blobs: unknown[]): string {
  // 这里需要根据实际的 blob 格式来生成 SVG
  // 暂时返回一个占位符
  return '<svg></svg>'
}

