/**
 * 简单的测试脚本
 * 可以直接在浏览器控制台运行，或者作为独立脚本运行
 */

import { clipboardToHtml } from './clipboardToHtml'

/**
 * 测试函数 - 可以直接在浏览器控制台调用
 * 
 * 使用方法：
 * 1. 在浏览器控制台中运行：
 *    import('./clipboardToHtml/runTest').then(m => m.testWithFile())
 * 
 * 2. 或者从剪切板测试：
 *    import('./clipboardToHtml/runTest').then(m => m.testFromClipboard())
 */
export async function testWithFile() {
  try {
    // 读取测试数据
    const response = await fetch('/src/clipboardToHtml/data/clip_01.txt')
    if (!response.ok) {
      throw new Error(`无法读取文件: ${response.status}`)
    }
    
    const clipboardHtml = await response.text()
    console.log('✓ 读取文件成功，长度:', clipboardHtml.length)
    
    // 执行转换
    console.log('开始转换...')
    const html = await clipboardToHtml(clipboardHtml)
    
    console.log('✓ 转换成功!')
    console.log('输出 HTML 长度:', html.length)
    console.log('\n生成的 HTML (前500字符):')
    console.log(html.substring(0, 500))
    
    // 在页面中显示结果
    const previewDiv = document.createElement('div')
    previewDiv.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: white;
      z-index: 9999;
      overflow: auto;
      padding: 20px;
    `
    previewDiv.innerHTML = `
      <div style="margin-bottom: 20px;">
        <button onclick="this.parentElement.parentElement.remove()" style="padding: 10px 20px;">
          关闭预览
        </button>
      </div>
      <div style="border: 1px solid #ccc; padding: 20px;">
        ${html}
      </div>
    `
    document.body.appendChild(previewDiv)
    
    return html
  } catch (error) {
    console.error('✗ 测试失败:', error)
    throw error
  }
}

/**
 * 从剪切板读取并测试
 */
export async function testFromClipboard() {
  try {
    // 从剪切板读取
    const clipboardItems = await navigator.clipboard.read()
    
    let clipboardHtml = ''
    for (const item of clipboardItems) {
      if (item.types.includes('text/html')) {
        const blob = await item.getType('text/html')
        clipboardHtml = await blob.text()
        break
      }
    }
    
    if (!clipboardHtml) {
      throw new Error('剪切板中没有 HTML 格式的数据')
    }
    
    console.log('✓ 从剪切板读取成功，长度:', clipboardHtml.length)
    
    // 执行转换
    console.log('开始转换...')
    const html = await clipboardToHtml(clipboardHtml)
    
    console.log('✓ 转换成功!')
    console.log('输出 HTML 长度:', html.length)
    
    // 在页面中显示结果
    const previewDiv = document.createElement('div')
    previewDiv.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: white;
      z-index: 9999;
      overflow: auto;
      padding: 20px;
    `
    previewDiv.innerHTML = `
      <div style="margin-bottom: 20px;">
        <button onclick="this.parentElement.parentElement.remove()" style="padding: 10px 20px;">
          关闭预览
        </button>
      </div>
      <div style="border: 1px solid #ccc; padding: 20px;">
        ${html}
      </div>
    `
    document.body.appendChild(previewDiv)
    
    return html
  } catch (error) {
    console.error('✗ 测试失败:', error)
    throw error
  }
}

// 如果在浏览器环境中，将函数挂载到 window 对象上
if (typeof window !== 'undefined') {
  (window as any).testClipboardToHtml = testWithFile
  ;(window as any).testClipboardToHtmlFromClipboard = testFromClipboard
  console.log('测试函数已挂载到 window 对象:')
  console.log('  - window.testClipboardToHtml() - 从文件测试')
  console.log('  - window.testClipboardToHtmlFromClipboard() - 从剪切板测试')
}

