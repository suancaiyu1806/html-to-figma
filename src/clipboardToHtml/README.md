# Clipboard to HTML

这个模块实现了将 Figma 剪切板格式的数据转换为可在浏览器中渲染的 HTML 的功能。

## 功能概述

这是 `htmlToFigma` 和 `figmaToClipboard` 的逆向流程：

```
HTML → htmlToFigma → 中间结构 → figmaToClipboard → Figma 剪切板格式
                                                          ↓
                                                  clipboardToHtml
                                                          ↓
                                                        HTML
```

## 主要功能

### 1. `clipboardToHtml(clipboardHTML: string): Promise<string>`

将 Figma 剪切板格式的 HTML 字符串转换为可渲染的 HTML。

**参数:**
- `clipboardHTML`: Figma 剪切板格式的 HTML 字符串（包含 figmeta 和 figma 数据）

**返回:**
- 可在浏览器中渲染的 HTML 字符串

**示例:**
```typescript
import { clipboardToHtml } from './clipboardToHtml'

const figmaClipboardData = `<meta charset='utf-8'>...`
const html = await clipboardToHtml(figmaClipboardData)
console.log(html)
```

### 2. `readClipboardAndConvertToHtml(): Promise<string>`

从系统剪切板读取 Figma 数据并转换为 HTML。

**返回:**
- 可在浏览器中渲染的 HTML 字符串

**示例:**
```typescript
import { readClipboardAndConvertToHtml } from './clipboardToHtml'

// 1. 在 Figma 中复制一个元素
// 2. 在浏览器中调用此函数
const html = await readClipboardAndConvertToHtml()

// 3. 将生成的 HTML 插入到页面中
document.getElementById('preview').innerHTML = html
```

## 转换流程

### 1. 解析 Figma 剪切板数据

Figma 剪切板数据是一个特殊格式的 HTML，包含：
- `figmeta`: 元数据（文件 key、粘贴 ID 等）
- `figma`: 压缩的二进制数据（使用 kiwi-schema 编码）

```typescript
// 数据结构示例
<meta charset='utf-8'>
<span data-metadata="<!--(figmeta)base64EncodedMeta(/figmeta)-->"></span>
<span data-buffer="<!--(figma)base64EncodedData(/figma)-->"></span>
```

### 2. 解码二进制数据

使用 `kiwi-schema` 和 `pako` 解压和解码：
```typescript
const schema = decodeBinarySchema(inflateRaw(schemaCompressed))
const compiledSchema = compileSchema(schema)
const output = compiledSchema.decodeMessage(inflateRaw(dataCompressed))
```

### 3. 转换为中间结构

将 Figma 的 `nodeChanges` 转换为中间结构：
```typescript
{
  type: 'FRAME',
  name: 'Container',
  width: 100,
  height: 100,
  backgroundFill: { color: { r: 1, g: 1, b: 1, a: 1 } },
  children: [
    {
      type: 'TEXT',
      characters: 'Hello World',
      fontSize: 16,
      color: { color: { r: 0, g: 0, b: 0, a: 1 } }
    }
  ]
}
```

### 4. 生成 HTML

将中间结构转换为 HTML 和 CSS：
```html
<div style="width: 100px; height: 100px; background-color: rgba(255, 255, 255, 1)">
  <span style="font-size: 16px; color: rgba(0, 0, 0, 1)">Hello World</span>
</div>
```

## 支持的节点类型

### FRAME
- ✅ 尺寸 (width, height)
- ✅ 背景色 (backgroundFill)
- ✅ 圆角 (topLeftRadius, topRightRadius, bottomLeftRadius, bottomRightRadius)
- ✅ 内边距 (padding)
- ✅ 描边 (strokes, strokeWeight)
- ✅ 阴影 (dropShadows)
- ✅ 布局模式 (layoutMode: HORIZONTAL/VERTICAL)
- ✅ 裁剪内容 (clipsContent)
- ✅ 不透明度 (opacity)

### TEXT
- ✅ 文本内容 (characters)
- ✅ 字体大小 (fontSize)
- ✅ 文本颜色 (color)
- ✅ 字体家族 (fontFamily)
- ✅ 字体粗细 (fontWeight)
- ✅ 行高 (lineHeight)
- ✅ 文本对齐 (textAlignHorizontal, textAlignVertical)

### SVG
- ✅ SVG 内容 (svg)
- ✅ 描边 (strokes, strokeWeight)

## 使用示例

### 示例 1: 基本使用

```typescript
import { readClipboardAndConvertToHtml } from './clipboardToHtml'

async function convertFigmaToHTML() {
  try {
    // 从剪切板读取 Figma 数据
    const html = await readClipboardAndConvertToHtml()
    
    // 显示生成的 HTML
    console.log(html)
    
    // 在页面中预览
    document.getElementById('preview').innerHTML = html
  } catch (error) {
    console.error('转换失败:', error)
  }
}
```

### 示例 2: 从文件读取

```typescript
import { clipboardToHtml } from './clipboardToHtml'

async function convertFromFile() {
  // 读取保存的 Figma 剪切板数据
  const response = await fetch('/data/clip_01.txt')
  const clipboardData = await response.text()
  
  // 转换为 HTML
  const html = await clipboardToHtml(clipboardData)
  
  return html
}
```

### 示例 3: 完整的往返转换

```typescript
import { htmlToFigma } from '../htmlToFigma'
import { figmaToClipboard } from '../figmaToClipboard'
import { readClipboardAndConvertToHtml } from './clipboardToHtml'

async function roundTripTest() {
  // 1. HTML → 中间结构
  const element = document.getElementById('my-element')
  const intermediateStructure = htmlToFigma(element)
  
  // 2. 中间结构 → Figma 剪切板
  await figmaToClipboard(intermediateStructure)
  
  // 3. Figma 剪切板 → HTML
  const regeneratedHTML = await readClipboardAndConvertToHtml()
  
  console.log('原始 HTML:', element.outerHTML)
  console.log('重新生成的 HTML:', regeneratedHTML)
}
```

## 辅助工具

### `figmaColorToRgba`

将 Figma 颜色格式转换为 CSS RGBA 字符串：
```typescript
import { figmaColorToRgba } from './utils/figmaColorToRgba'

const color = { r: 1, g: 0.5, b: 0, a: 0.8 }
const rgba = figmaColorToRgba(color) // "rgba(255, 128, 0, 0.8)"
```

### `figmaFontWeightToCSS`

将 Figma 字体样式转换为 CSS font-weight：
```typescript
import { figmaFontWeightToCSS } from './utils/figmaFontWeightToCSS'

const weight = figmaFontWeightToCSS('Bold') // "700"
const weight2 = figmaFontWeightToCSS('Regular') // "400"
```

## 注意事项

1. **浏览器兼容性**: 需要支持 Clipboard API 的现代浏览器
2. **权限**: 读取剪切板需要用户授权
3. **数据格式**: 仅支持 Figma 官方剪切板格式
4. **样式限制**: 某些 Figma 特性可能无法完美转换为 CSS

## 未来改进

- [ ] 支持更多 Figma 节点类型（VECTOR, INSTANCE, COMPONENT 等）
- [ ] 支持渐变背景
- [ ] 支持图片填充
- [ ] 支持混合模式
- [ ] 支持自动布局的更多属性
- [ ] 优化生成的 CSS（使用 class 而不是内联样式）
- [ ] 支持响应式布局转换
- [ ] 支持导出为 React/Vue 组件

## 相关文档

- [htmlToFigma](../htmlToFigma/README.md) - HTML 转 Figma 中间结构
- [figmaToClipboard](../figmaToClipboard/README.md) - 中间结构转 Figma 剪切板格式



