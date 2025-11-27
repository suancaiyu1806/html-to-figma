/**
 * 测试 clipboardToHtml 功能
 */

import { clipboardToHtml } from './clipboardToHtml'
import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * 测试用例 1: 基本的 FRAME 和 TEXT 转换
 */
export async function testBasicConversion() {
  console.log('测试 1: 基本的 FRAME 和 TEXT 转换')
  console.log('=' .repeat(50))

  try {
    // 读取示例数据
    const clipboardData = readFileSync(
      join(__dirname, 'data', 'clip_01.txt'),
      'utf-8'
    )

    // 转换为 HTML
    const html = await clipboardToHtml(clipboardData)

    console.log('✅ 转换成功!')
    console.log('\n生成的 HTML:')
    console.log(html)
    console.log('\n')

    return { success: true, html }
  } catch (error) {
    console.error('❌ 转换失败:', error)
    return { success: false, error }
  }
}

/**
 * 测试用例 2: 复杂嵌套结构
 */
export async function testNestedStructure() {
  console.log('测试 2: 复杂嵌套结构')
  console.log('='.repeat(50))

  // 创建一个模拟的复杂 Figma 剪切板数据
  const mockClipboardData = createMockClipboardData({
    type: 'FRAME',
    name: 'Parent',
    width: 400,
    height: 300,
    backgroundFill: { color: { r: 1, g: 1, b: 1, a: 1 } },
    children: [
      {
        type: 'FRAME',
        name: 'Header',
        width: 400,
        height: 60,
        backgroundFill: { color: { r: 0.2, g: 0.4, b: 0.8, a: 1 } },
        children: [
          {
            type: 'TEXT',
            characters: 'Header Title',
            fontSize: 24,
            color: { color: { r: 1, g: 1, b: 1, a: 1 } },
          },
        ],
      },
      {
        type: 'FRAME',
        name: 'Content',
        width: 400,
        height: 240,
        children: [
          {
            type: 'TEXT',
            characters: 'Content text here',
            fontSize: 16,
            color: { color: { r: 0, g: 0, b: 0, a: 1 } },
          },
        ],
      },
    ],
  })

  try {
    const html = await clipboardToHtml(mockClipboardData)
    console.log('✅ 转换成功!')
    console.log('\n生成的 HTML:')
    console.log(html)
    console.log('\n')

    return { success: true, html }
  } catch (error) {
    console.error('❌ 转换失败:', error)
    return { success: false, error }
  }
}

/**
 * 测试用例 3: 样式属性测试
 */
export async function testStyleProperties() {
  console.log('测试 3: 样式属性测试')
  console.log('='.repeat(50))

  const tests = [
    {
      name: '圆角',
      node: {
        type: 'FRAME',
        width: 100,
        height: 100,
        topLeftRadius: 10,
        topRightRadius: 20,
        bottomRightRadius: 30,
        bottomLeftRadius: 40,
      },
      expected: 'border-radius: 10px 20px 30px 40px',
    },
    {
      name: '内边距',
      node: {
        type: 'FRAME',
        width: 100,
        height: 100,
        padding: { top: 10, right: 20, bottom: 30, left: 40 },
      },
      expected: 'padding: 10px 20px 30px 40px',
    },
    {
      name: '不透明度',
      node: {
        type: 'FRAME',
        width: 100,
        height: 100,
        opacity: 0.5,
      },
      expected: 'opacity: 0.5',
    },
  ]

  const results = []

  for (const test of tests) {
    try {
      const mockData = createMockClipboardData(test.node)
      const html = await clipboardToHtml(mockData)

      const hasExpected = html.includes(test.expected)
      const result = {
        name: test.name,
        success: hasExpected,
        html,
      }

      results.push(result)

      if (hasExpected) {
        console.log(`✅ ${test.name}: 通过`)
      } else {
        console.log(`❌ ${test.name}: 失败`)
        console.log(`   期望: ${test.expected}`)
        console.log(`   实际: ${html}`)
      }
    } catch (error) {
      console.error(`❌ ${test.name}: 错误`, error)
      results.push({ name: test.name, success: false, error })
    }
  }

  console.log('\n')
  return results
}

/**
 * 测试用例 4: 文本样式测试
 */
export async function testTextStyles() {
  console.log('测试 4: 文本样式测试')
  console.log('='.repeat(50))

  const tests = [
    {
      name: '字体大小',
      node: {
        type: 'TEXT',
        characters: 'Test',
        fontSize: 24,
      },
      expected: 'font-size: 24px',
    },
    {
      name: '字体粗细',
      node: {
        type: 'TEXT',
        characters: 'Test',
        fontWeight: 'Bold',
      },
      expected: 'font-weight: 700',
    },
    {
      name: '文本颜色',
      node: {
        type: 'TEXT',
        characters: 'Test',
        color: { color: { r: 1, g: 0, b: 0, a: 1 } },
      },
      expected: 'color: rgba(255, 0, 0, 1)',
    },
  ]

  const results = []

  for (const test of tests) {
    try {
      const mockData = createMockClipboardData(test.node)
      const html = await clipboardToHtml(mockData)

      const hasExpected = html.includes(test.expected)
      const result = {
        name: test.name,
        success: hasExpected,
        html,
      }

      results.push(result)

      if (hasExpected) {
        console.log(`✅ ${test.name}: 通过`)
      } else {
        console.log(`❌ ${test.name}: 失败`)
        console.log(`   期望: ${test.expected}`)
        console.log(`   实际: ${html}`)
      }
    } catch (error) {
      console.error(`❌ ${test.name}: 错误`, error)
      results.push({ name: test.name, success: false, error })
    }
  }

  console.log('\n')
  return results
}

/**
 * 运行所有测试
 */
export async function runAllTests() {
  console.log('\n')
  console.log('🧪 开始运行测试...')
  console.log('='.repeat(50))
  console.log('\n')

  const results = {
    test1: await testBasicConversion(),
    test2: await testNestedStructure(),
    test3: await testStyleProperties(),
    test4: await testTextStyles(),
  }

  console.log('='.repeat(50))
  console.log('📊 测试总结')
  console.log('='.repeat(50))

  let totalTests = 0
  let passedTests = 0

  Object.entries(results).forEach(([name, result]) => {
    if (Array.isArray(result)) {
      result.forEach((r) => {
        totalTests++
        if (r.success) passedTests++
      })
    } else {
      totalTests++
      if (result.success) passedTests++
    }
  })

  console.log(`总测试数: ${totalTests}`)
  console.log(`通过: ${passedTests}`)
  console.log(`失败: ${totalTests - passedTests}`)
  console.log(`通过率: ${((passedTests / totalTests) * 100).toFixed(2)}%`)
  console.log('\n')

  return results
}

/**
 * 辅助函数：创建模拟的 Figma 剪切板数据
 * 注意：这是一个简化版本，实际的 Figma 剪切板数据更复杂
 */
function createMockClipboardData(node: any): string {
  // 这里应该创建完整的 Figma 剪切板格式
  // 包括 kiwi-schema 编码、压缩等
  // 为了测试目的，这里返回一个简化版本
  
  throw new Error('createMockClipboardData 需要实现完整的 Figma 剪切板格式创建逻辑')
}

// 如果直接运行此文件，执行所有测试
if (require.main === module) {
  runAllTests().catch(console.error)
}



