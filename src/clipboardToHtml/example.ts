import { readClipboardAndConvertToHtml, clipboardToHtml } from './clipboardToHtml'

/**
 * 示例 1: 从剪切板读取 Figma 数据并转换为 HTML
 * 
 * 使用方法:
 * 1. 在 Figma 中复制一个元素
 * 2. 在浏览器中调用此函数
 * 3. 生成的 HTML 会被打印到控制台
 */
export async function exampleReadFromClipboard() {
  try {
    const html = await readClipboardAndConvertToHtml()
    console.log('Generated HTML:')
    console.log(html)
    
    // 可以将 HTML 插入到页面中预览
    const previewDiv = document.getElementById('preview')
    if (previewDiv) {
      previewDiv.innerHTML = html
    }
    
    return html
  } catch (error) {
    console.error('Error:', error)
  }
}

/**
 * 示例 2: 从文件读取 Figma 剪切板数据并转换为 HTML
 * 
 * 使用方法:
 * 1. 将 Figma 剪切板数据保存到文件 (如 data/clip_01.txt)
 * 2. 读取文件内容
 * 3. 调用 clipboardToHtml 转换
 */
export async function exampleReadFromFile(filePath: string) {
  try {
    const response = await fetch(filePath)
    const clipboardData = await response.text()
    
    const html = await clipboardToHtml(clipboardData)
    console.log('Generated HTML:')
    console.log(html)
    
    return html
  } catch (error) {
    console.error('Error:', error)
  }
}

/**
 * 示例 3: 完整的往返测试
 * HTML -> Figma 剪切板 -> HTML
 * 
 * 这个示例展示了完整的转换流程
 */
export async function exampleRoundTrip() {
  // 这需要结合 htmlToFigma 和 figmaToClipboard 使用
  // 参考 App.tsx 中的实现
  console.log('请参考 App.tsx 中的实现来了解完整的往返转换流程')
}

/**
 * 示例 4: 批量转换
 * 
 * 转换多个 Figma 剪切板数据文件
 */
export async function exampleBatchConvert(filePaths: string[]) {
  const results: { file: string; html: string; error?: string }[] = []
  
  for (const filePath of filePaths) {
    try {
      const html = await exampleReadFromFile(filePath)
      results.push({ file: filePath, html: html || '' })
    } catch (error) {
      results.push({
        file: filePath,
        html: '',
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }
  
  return results
}



