import {
  compileSchema,
  decodeBinarySchema,
} from 'kiwi-schema'
import { inflateRaw } from 'pako'
import { Buffer } from 'buffer'
import { FigmaArchiveParser } from './parseArchive'
import { nodeChangesToIntermediate } from './nodeChangesToIntermediate'
import { intermediateToHtml } from './intermediateToHtml'
import { FigmaNodeChange } from './types'

/**
 * 从 Figma 剪切板 HTML 格式转换为可渲染的 HTML
 * @param clipboardHtml - Figma 剪切板格式的 HTML 字符串
 * @returns 可渲染的 HTML 字符串
 */
export async function clipboardToHtml(clipboardHtml: string): Promise<string> {
  // 1. 解析剪切板 HTML，提取 Figma 数据
  const figmaData = parseClipboardHtml(clipboardHtml)
  
  // 2. 解码 Figma 归档格式
  const decoded = decodeFigmaArchive(figmaData)
  
  // 3. 将 nodeChanges 转换为中间结构
  const intermediate = nodeChangesToIntermediate(decoded.nodeChanges, decoded.blobs)
  
  // 4. 将中间结构转换为 HTML
  const html = intermediateToHtml(intermediate)
  
  return html
}

/**
 * 从剪切板 HTML 中提取 Figma 数据
 */
function parseClipboardHtml(html: string): Uint8Array {
  // 解析 HTML，提取 data-buffer 属性中的 base64 数据
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  
  const bufferSpan = doc.querySelector('span[data-buffer]')
  if (!bufferSpan) {
    throw new Error('未找到 data-buffer 属性')
  }
  
  const bufferAttr = bufferSpan.getAttribute('data-buffer')
  if (!bufferAttr) {
    throw new Error('data-buffer 属性为空')
  }
  
  // 提取 base64 编码的数据
  // 格式: <!--(figma)${base64}(/figma)-->
  // 注意：base64 数据可能跨多行，需要使用 [\s\S] 而不是 . 来匹配
  const match = bufferAttr.match(/<!--\(figma\)([\s\S]+?)\(\/figma\)-->/)
  if (!match || !match[1]) {
    throw new Error('无法解析 Figma 数据格式')
  }
  
  // 清理 base64 数据（移除可能的空白字符，但保留 base64 字符）
  let base64Data = match[1]
  
  // 移除所有空白字符（包括换行、空格等）
  base64Data = base64Data.replace(/\s/g, '')
  
  if (!base64Data) {
    throw new Error('Base64 数据为空')
  }
  
  console.log(`Base64 字符串长度: ${base64Data.length} 字符`)
  
  try {
    // 使用 Buffer.from 解码 base64
    const arrayBuffer = Buffer.from(base64Data, 'base64')
    const uint8Array = new Uint8Array(arrayBuffer)
    
    console.log(`Base64 解码成功，二进制数据长度: ${uint8Array.length} 字节`)
    
    // 验证数据是否以正确的 prelude 开头
    if (uint8Array.length >= 8) {
      const preludeBytes = uint8Array.slice(0, 8)
      const preludeStr = String.fromCharCode(...Array.from(preludeBytes.slice(0, 8)))
      console.log(`数据开头字节: ${Array.from(preludeBytes).map(b => b.toString(16).padStart(2, '0')).join(' ')}`)
      console.log(`Prelude 字符串: "${preludeStr}"`)
    }
    
    return uint8Array
  } catch (error) {
    console.error('Base64 解码错误详情:', error)
    throw new Error(`Base64 解码失败: ${error instanceof Error ? error.message : String(error)}`)
  }
}

/**
 * 解码 Figma 归档格式
 */
function decodeFigmaArchive(data: Uint8Array): {
  nodeChanges: FigmaNodeChange[]
  blobs: unknown[]
} {
  console.log(`开始解析归档，数据长度: ${data.length} 字节`)
  
  // 检查数据开头是否是预期的 prelude
  if (data.length >= 8) {
    const preludeBytes = data.slice(0, 8)
    const preludeStr = String.fromCharCode(...Array.from(preludeBytes))
    console.log(`数据开头 8 字节: ${Array.from(preludeBytes).map(b => b.toString(16).padStart(2, '0')).join(' ')}`)
    console.log(`Prelude 字符串: "${preludeStr}"`)
    console.log(`期望的 prelude: "fig-kiwi"`)
    
    if (preludeStr !== 'fig-kiwi') {
      throw new Error(`数据格式错误：期望以 "fig-kiwi" 开头，但实际是 "${preludeStr}"`)
    }
  } else {
    throw new Error(`数据长度不足：期望至少 8 字节，实际 ${data.length} 字节`)
  }
  
  const { header, files } = FigmaArchiveParser.parseArchive(data)
  
  console.log(`归档解析成功，版本: ${header.version}，文件数量: ${files.length}`)
  
  if (files.length < 2) {
    throw new Error(`Figma 归档格式无效：文件数量不足（期望至少2个，实际${files.length}个）`)
  }
  
  const [schemaCompressed, dataCompressed] = files
  
  console.log(`Schema 压缩数据长度: ${schemaCompressed.length} 字节`)
  console.log(`Message 压缩数据长度: ${dataCompressed.length} 字节`)
  
  // 解压缩并解码 schema
  const schema = decodeBinarySchema(inflateRaw(schemaCompressed))
  
  // 编译 schema 并解码 message
  const compiledSchema = compileSchema(schema)
  const message = compiledSchema.decodeMessage(inflateRaw(dataCompressed)) as {
    nodeChanges?: FigmaNodeChange[]
    blobs?: unknown[]
  }
  
  return {
    nodeChanges: (message.nodeChanges || []) as FigmaNodeChange[],
    blobs: message.blobs || [],
  }
}

