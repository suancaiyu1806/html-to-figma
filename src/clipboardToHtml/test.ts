import { clipboardToHtml } from './clipboardToHtml'
import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * 测试 clipboardToHtml 功能
 */
async function testClipboardToHtml() {
  try {
    // 读取测试数据文件
    const testDataPath = join(__dirname, 'data', 'clip_01.txt')
    const clipboardHtml = readFileSync(testDataPath, 'utf-8')
    
    console.log('开始转换...')
    console.log('输入数据长度:', clipboardHtml.length)
    
    // 执行转换
    const html = await clipboardToHtml(clipboardHtml)
    
    console.log('转换成功!')
    console.log('输出 HTML 长度:', html.length)
    console.log('\n=== 生成的 HTML ===\n')
    console.log(html)
    
    // 保存到文件
    const outputPath = join(__dirname, 'data', 'output.html')
    const fs = await import('fs')
    fs.writeFileSync(outputPath, html, 'utf-8')
    console.log(`\nHTML 已保存到: ${outputPath}`)
    
    return html
  } catch (error) {
    console.error('转换失败:', error)
    throw error
  }
}

// 如果直接运行此文件
if (require.main === module) {
  testClipboardToHtml()
    .then(() => {
      console.log('\n测试完成')
      process.exit(0)
    })
    .catch((error) => {
      console.error('测试失败:', error)
      process.exit(1)
    })
}

export { testClipboardToHtml }

