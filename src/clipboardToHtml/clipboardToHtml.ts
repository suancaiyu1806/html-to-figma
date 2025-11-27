import { compileSchema, decodeBinarySchema } from 'kiwi-schema'
import { inflateRaw } from 'pako'
import { base64ToArrayBuffer } from '../figmaToClipboard/utils/base64ToArrayBuffer'
import { Buffer } from 'buffer'

const FIG_KIWI_PRELUDE = 'fig-kiwi'

class FigmaArchiveParser {
  offset: number
  buffer: Uint8Array
  data: DataView

  constructor(buffer: Uint8Array) {
    this.offset = 0
    this.buffer = buffer
    // 使用 buffer.buffer, buffer.byteOffset, buffer.byteLength 来正确创建 DataView
    this.data = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength)
  }

  readUint32() {
    const n = this.data.getUint32(this.offset, true)
    this.offset += 4
    return n
  }

  read(bytes: number) {
    if (this.offset + bytes <= this.buffer.length) {
      const d = this.buffer.slice(this.offset, this.offset + bytes)
      this.offset += bytes
      return d
    } else {
      throw new Error('read past end of data')
    }
  }

  readHeader() {
    const preludeData = this.read(FIG_KIWI_PRELUDE.length)
    const prelude = String.fromCharCode.apply(String, Array.from(preludeData))
    if (prelude !== FIG_KIWI_PRELUDE) {
      throw new Error('Unexpected prelude')
    }
    const version = this.readUint32()
    return { prelude, version }
  }

  readData(size: number): Uint8Array {
    return this.read(size)
  }

  readAll() {
    console.log('开始解析，总长度:', this.buffer.length)
    const header = this.readHeader()
    console.log('读取头部完成，版本:', header.version, '当前偏移:', this.offset)
    
    const files: Uint8Array[] = []
    while (this.offset + 4 < this.buffer.length) {
      const remainingBytes = this.buffer.length - this.offset
      console.log(`当前偏移: ${this.offset}, 剩余字节: ${remainingBytes}`)
      
      const size = this.readUint32()
      console.log(`读取文件 ${files.length + 1}，声明大小: ${size}`)
      
      if (this.offset + size > this.buffer.length) {
        console.error(`文件大小 ${size} 超出剩余数据长度 ${this.buffer.length - this.offset}`)
        throw new Error(`Invalid file size: ${size} exceeds remaining buffer length ${this.buffer.length - this.offset}`)
      }
      
      const data = this.readData(size)
      files.push(data)
      console.log(`成功读取文件 ${files.length}，实际大小: ${data.length}`)
    }
    
    console.log('解析完成，共读取', files.length, '个文件，最终偏移:', this.offset)
    return { header, files }
  }

  static parseArchive(data: Uint8Array) {
    const parser = new FigmaArchiveParser(data)
    return parser.readAll()
  }
}

function extractFigmaDataFromHTML(html: string) {
  // 提取 figmeta
  const metaMatch = html.match(/<!--\(figmeta\)(.+?)\(\/figmeta\)-->/)
  if (!metaMatch) {
    throw new Error('No figmeta found')
  }

  // 提取 figma 数据 - 注意使用 [\s\S] 而不是 . 来匹配所有字符包括换行
  const figmaMatch = html.match(/<!--\(figma\)([\s\S]+?)\(\/figma\)-->/)
  if (!figmaMatch) {
    throw new Error('No figma data found')
  }

  const meta = JSON.parse(Buffer.from(metaMatch[1], 'base64').toString())
  const figmaBase64 = figmaMatch[1]
  
  console.log('提取的 base64 数据长度:', figmaBase64.length)
  console.log('base64 前100个字符:', figmaBase64.substring(0, 100))
  
  const figma = base64ToArrayBuffer(figmaBase64)
  
  console.log('解码后的 ArrayBuffer 长度:', figma.length)
  console.log('前20个字节:', Array.from(figma.slice(0, 20)))

  return { meta, figma }
}

function parseFigmaClipboard(figmaData: Uint8Array) {
  const { header, files } = FigmaArchiveParser.parseArchive(figmaData)

  if (files.length < 2) {
    throw new Error('Invalid Figma clipboard data')
  }

  const [schemaCompressed, dataCompressed] = files
  const schema = decodeBinarySchema(inflateRaw(schemaCompressed))
  const compiledSchema = compileSchema(schema)
  const output = compiledSchema.decodeMessage(inflateRaw(dataCompressed))

  return { header, schema, output }
}

function figmaColorToRgba(color: any): string {
  const r = Math.round(color.r * 255)
  const g = Math.round(color.g * 255)
  const b = Math.round(color.b * 255)
  const a = color.a !== undefined ? color.a : 1
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

function figmaNodeToIntermediateStructure(nodeChanges: any[]): any {
  const nodeMap = new Map()
  const rootNodes: any[] = []

  nodeChanges.forEach((node) => {
    if (!node.guid) return
    const guid = `${node.guid.sessionID}-${node.guid.localID}`
    
    const intermediateNode: any = {
      type: node.type,
      name: node.name,
      visible: node.visible ?? true,
      opacity: node.opacity ?? 1,
    }

    if (node.transform) {
      intermediateNode.x = node.transform.m02 ?? 0
      intermediateNode.y = node.transform.m12 ?? 0
    }

    if (node.size) {
      intermediateNode.width = node.size.x
      intermediateNode.height = node.size.y
    }

    if (node.type === 'FRAME') {
      if (node.fillPaints && node.fillPaints.length > 0) {
        intermediateNode.backgroundFill = node.fillPaints[0]
      }
      intermediateNode.topLeftRadius = node.topLeftRadius
      intermediateNode.topRightRadius = node.topRightRadius
      intermediateNode.bottomLeftRadius = node.bottomLeftRadius
      intermediateNode.bottomRightRadius = node.bottomRightRadius
      intermediateNode.children = []
    }

    if (node.type === 'TEXT') {
      if (node.textData) {
        intermediateNode.characters = node.textData.characters
      }
      if (node.fontSize) {
        intermediateNode.fontSize = node.fontSize
      }
      if (node.fillPaints && node.fillPaints.length > 0) {
        intermediateNode.color = node.fillPaints[0]
      }
    }

    nodeMap.set(guid, intermediateNode)
  })

  nodeChanges.forEach((node) => {
    if (!node.guid) return
    const guid = `${node.guid.sessionID}-${node.guid.localID}`
    const intermediateNode = nodeMap.get(guid)

    if (node.parentIndex && node.parentIndex.guid) {
      const parentGuid = `${node.parentIndex.guid.sessionID}-${node.parentIndex.guid.localID}`
      const parentNode = nodeMap.get(parentGuid)
      if (parentNode && parentNode.children) {
        parentNode.children.push(intermediateNode)
      }
    } else if (node.type !== 'DOCUMENT' && node.type !== 'CANVAS') {
      rootNodes.push(intermediateNode)
    }
  })

  return rootNodes.length > 0 ? rootNodes[0] : null
}

function intermediateStructureToHTML(node: any, depth: number = 0): string {
  if (!node) return ''

  const indent = '  '.repeat(depth)
  let html = ''

  if (node.type === 'FRAME') {
    const styles: string[] = []

    if (node.width) styles.push(`width: ${node.width}px`)
    if (node.height) styles.push(`height: ${node.height}px`)
    if (node.backgroundFill && node.backgroundFill.color) {
      styles.push(`background-color: ${figmaColorToRgba(node.backgroundFill.color)}`)
    }

    const styleAttr = styles.length > 0 ? ` style="${styles.join('; ')}"` : ''
    html += `${indent}<div${styleAttr}>\n`

    if (node.children && node.children.length > 0) {
      node.children.forEach((child: any) => {
        html += intermediateStructureToHTML(child, depth + 1)
      })
    }

    html += `${indent}</div>\n`
  } else if (node.type === 'TEXT') {
    const styles: string[] = []
    if (node.fontSize) styles.push(`font-size: ${node.fontSize}px`)
    if (node.color && node.color.color) {
      styles.push(`color: ${figmaColorToRgba(node.color.color)}`)
    }

    const styleAttr = styles.length > 0 ? ` style="${styles.join('; ')}"` : ''
    const text = node.characters || ''
    html += `${indent}<span${styleAttr}>${text}</span>\n`
  }

  return html
}

export async function clipboardToHtml(clipboardHTML: string): Promise<string> {
  try {
    const extracted = extractFigmaDataFromHTML(clipboardHTML)
    const { output } = parseFigmaClipboard(extracted.figma)
    const intermediateStructure = figmaNodeToIntermediateStructure(output.nodeChanges)
    const html = intermediateStructureToHTML(intermediateStructure)
    return html
  } catch (error) {
    console.error('Error converting clipboard to HTML:', error)
    throw error
  }
}

export async function readClipboardAndConvertToHtml(): Promise<string> {
  try {
    const clipboardItems = await navigator.clipboard.read()
    for (const item of clipboardItems) {
      if (item.types.includes('text/html')) {
        const blob = await item.getType('text/html')
        const text = await blob.text()
        return await clipboardToHtml(text)
      }
    }
    throw new Error('No HTML data found in clipboard')
  } catch (error) {
    console.error('Error reading clipboard:', error)
    throw error
  }
}

