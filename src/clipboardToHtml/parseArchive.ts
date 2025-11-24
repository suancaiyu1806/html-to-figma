const FIG_KIWI_PRELUDE = 'fig-kiwi'

/**
 * Figma 归档解析器
 * 用于解析 Figma 剪切板格式的二进制数据
 */
export class FigmaArchiveParser {
  offset: number
  buffer: Uint8Array
  data: DataView

  constructor(buffer: Uint8Array) {
    this.offset = 0
    // 参考 figmaToClipboard.ts 的实现：直接使用传入的 buffer
    this.buffer = buffer
    // 创建 DataView，使用 buffer.buffer 和 buffer.byteOffset
    // 这样 DataView 就从正确的位置开始
    this.data = new DataView(
      buffer.buffer,
      buffer.byteOffset,
      buffer.byteLength
    )
  }

  readUint32(): number {
    // 确保偏移量在有效范围内
    if (this.offset + 4 > this.buffer.length) {
      throw new Error(`readUint32: 偏移量 ${this.offset} + 4 超出缓冲区长度 ${this.buffer.length}`)
    }
    
    // 使用 this.offset 直接读取，因为 DataView 已经设置了正确的 byteOffset
    const n = this.data.getUint32(this.offset, true)
    this.offset += 4
    return n
  }

  read(bytes: number): Uint8Array {
    if (this.offset + bytes <= this.buffer.length) {
      const d = this.buffer.slice(this.offset, this.offset + bytes)
      this.offset += bytes
      return d
    } else {
      throw new Error(`read(${bytes}) is past end of data`)
    }
  }

  readHeader(): { prelude: string; version: number } {
    const preludeData = this.read(FIG_KIWI_PRELUDE.length)
    const prelude = String.fromCharCode.apply(String, Array.from(preludeData))
    if (prelude !== FIG_KIWI_PRELUDE) {
      throw new Error(`Unexpected prelude: "${prelude}"`)
    }
    const version = this.readUint32()
    return { prelude, version }
  }

  readData(size: number): Uint8Array {
    return this.read(size)
  }

  readAll(): { header: { prelude: string; version: number }; files: Uint8Array[] } {
    const header = this.readHeader()
    const files: Uint8Array[] = []
    
    console.log(`开始读取文件列表，当前偏移: ${this.offset}, 总长度: ${this.buffer.length}`)
    console.log(`Header 信息: prelude="${header.prelude}", version=${header.version}`)
    
    // 参考 figmaToClipboard.ts 的实现：使用 while (this.offset + 4 < this.buffer.length)
    // 这样可以确保至少有 4 字节来读取文件大小
    while (this.offset + 4 < this.buffer.length) {
      const size = this.readUint32()
      console.log(`文件 ${files.length}: 大小 = ${size} 字节，偏移 = ${this.offset - 4}`)
      
      if (size > this.buffer.length || size === 0) {
        throw new Error(`无效的文件大小 ${size}（总长度: ${this.buffer.length}）`)
      }
      
      const data = this.readData(size)
      files.push(data)
      console.log(`文件 ${files.length - 1} 读取成功，大小: ${data.length} 字节`)
    }
    
    console.log(`文件读取完成，共读取 ${files.length} 个文件`)
    return { header, files }
  }

  static parseArchive(data: Uint8Array): {
    header: { prelude: string; version: number }
    files: Uint8Array[]
  } {
    const parser = new FigmaArchiveParser(data)
    return parser.readAll()
  }
}

