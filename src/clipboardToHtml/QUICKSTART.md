# Clipboard to HTML 快速开始

## 5 分钟上手

### 1. 基本使用

```typescript
import { readClipboardAndConvertToHtml } from './clipboardToHtml'

// 从剪切板读取 Figma 数据并转换为 HTML
async function convert() {
  const html = await readClipboardAndConvertToHtml()
  console.log(html)
}
```

### 2. 在 React 中使用

```typescript
import { useState } from 'react'
import { readClipboardAndConvertToHtml } from './clipboardToHtml'

function MyComponent() {
  const [html, setHtml] = useState('')

  const handleConvert = async () => {
    const result = await readClipboardAndConvertToHtml()
    setHtml(result)
  }

  return (
    <div>
      <button onClick={handleConvert}>转换</button>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  )
}
```

### 3. 从文件读取

```typescript
import { clipboardToHtml } from './clipboardToHtml'

async function convertFromFile() {
  const response = await fetch('/data/figma-clipboard.txt')
  const clipboardData = await response.text()
  const html = await clipboardToHtml(clipboardData)
  return html
}
```

## 完整示例

### 使用现成的组件

```typescript
import { ExampleClipboardToHtml } from './ExampleComponents/ExampleClipboardToHtml'

function App() {
  return <ExampleClipboardToHtml />
}
```

### 自定义实现

```typescript
import { readClipboardAndConvertToHtml } from './clipboardToHtml'

async function myCustomConverter() {
  try {
    // 1. 转换
    const html = await readClipboardAndConvertToHtml()
    
    // 2. 显示
    document.getElementById('preview').innerHTML = html
    
    // 3. 或者进一步处理
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    // ... 自定义处理
    
  } catch (error) {
    console.error('转换失败:', error)
  }
}
```

## 工作流程

### 从 Figma 到浏览器

```
1. 在 Figma 中
   - 选择元素
   - Cmd/Ctrl + C 复制

2. 在浏览器中
   - 调用 readClipboardAndConvertToHtml()
   - 获得 HTML

3. 使用 HTML
   - 插入到页面
   - 保存到文件
   - 进一步处理
```

### 完整的往返测试

```typescript
import { htmlToFigma } from '../htmlToFigma'
import { figmaToClipboard } from '../figmaToClipboard'
import { readClipboardAndConvertToHtml } from './clipboardToHtml'

async function roundTrip() {
  // HTML → Figma → Clipboard
  const element = document.getElementById('my-element')
  const intermediate = htmlToFigma(element)
  await figmaToClipboard(intermediate)
  
  // Clipboard → HTML
  const html = await readClipboardAndConvertToHtml()
  
  // 比较
  console.log('原始:', element.outerHTML)
  console.log('转换后:', html)
}
```

## 常见问题

### Q: 为什么转换失败？

A: 检查以下几点：
1. 确保已在 Figma 中复制了元素
2. 浏览器支持 Clipboard API
3. 已授权剪切板访问权限

### Q: 生成的 HTML 样式不对？

A: 可能的原因：
1. 某些 Figma 特性不支持（如渐变）
2. 字体未安装
3. 需要调整 CSS

### Q: 如何处理大型设计？

A: 建议：
1. 分批处理
2. 使用 Web Worker
3. 显示进度条

## 下一步

- 查看 [README.md](./README.md) 了解详细功能
- 查看 [IMPLEMENTATION.md](./IMPLEMENTATION.md) 了解技术细节
- 运行 `demo.html` 查看交互式演示
- 查看 `example.ts` 了解更多使用示例

## 获取帮助

- 查看源代码中的注释
- 运行测试文件 `test.ts`
- 查看示例组件 `ExampleClipboardToHtml.tsx`



