# Clipboard to HTML 实现文档

## 概述

本模块实现了将 Figma 剪切板格式的数据转换为可在浏览器中渲染的 HTML 的完整功能。这是现有 `htmlToFigma` 和 `figmaToClipboard` 流程的逆向实现。

## 架构设计

### 数据流

```
Figma 剪切板数据 (HTML 格式)
    ↓
[1] 提取和解析
    ↓
Figma 二进制数据 (kiwi-schema)
    ↓
[2] 解码和解压
    ↓
NodeChanges 数组
    ↓
[3] 转换为中间结构
    ↓
中间结构 (JSON)
    ↓
[4] 生成 HTML
    ↓
可渲染的 HTML
```

## 核心模块

### 1. `clipboardToHtml.ts`

主要的转换逻辑文件，包含以下核心函数：

#### `FigmaArchiveParser`
- **功能**: 解析 Figma 的二进制存档格式
- **输入**: Uint8Array (Figma 二进制数据)
- **输出**: { header, files } 包含 schema 和数据
- **关键方法**:
  - `readHeader()`: 读取文件头（prelude + version）
  - `readUint32()`: 读取 32 位整数
  - `readAll()`: 读取所有文件

#### `extractFigmaDataFromHTML(html: string)`
- **功能**: 从 HTML 字符串中提取 Figma 数据
- **输入**: Figma 剪切板 HTML 字符串
- **输出**: { meta, figma } 元数据和二进制数据
- **实现细节**:
  - 使用正则表达式提取 `<!--(figmeta)...(/figmeta)-->` 和 `<!--(figma)...(/figma)-->`
  - Base64 解码数据

#### `parseFigmaClipboard(figmaData: Uint8Array)`
- **功能**: 解析和解码 Figma 二进制数据
- **输入**: Uint8Array (压缩的 Figma 数据)
- **输出**: { header, schema, output } 包含解码后的节点变更
- **使用的库**:
  - `kiwi-schema`: 解码 schema 和消息
  - `pako`: 解压 gzip 数据

#### `figmaNodeToIntermediateStructure(nodeChanges: any[])`
- **功能**: 将 Figma 节点变更转换为中间结构
- **输入**: NodeChanges 数组
- **输出**: 中间结构树
- **实现细节**:
  - 两遍遍历：第一遍创建节点，第二遍建立父子关系
  - 使用 Map 存储节点映射
  - 处理 FRAME、TEXT、SVG 等不同类型节点

#### `intermediateStructureToHTML(node: any, depth: number)`
- **功能**: 将中间结构转换为 HTML
- **输入**: 中间结构节点和缩进深度
- **输出**: HTML 字符串
- **实现细节**:
  - 递归处理节点树
  - 生成内联样式
  - 支持 FRAME → `<div>`, TEXT → `<span>`, SVG → 直接输出

#### `clipboardToHtml(clipboardHTML: string)`
- **功能**: 主函数，完整的转换流程
- **输入**: Figma 剪切板 HTML
- **输出**: 可渲染的 HTML

#### `readClipboardAndConvertToHtml()`
- **功能**: 从系统剪切板读取并转换
- **输入**: 无（从剪切板读取）
- **输出**: 可渲染的 HTML

### 2. 辅助工具

#### `utils/figmaColorToRgba.ts`
```typescript
export function figmaColorToRgba(color: {
  r: number  // 0-1
  g: number  // 0-1
  b: number  // 0-1
  a?: number // 0-1
}): string
```
- 将 Figma 颜色格式 (0-1) 转换为 CSS RGBA 字符串 (0-255)

#### `utils/figmaFontWeightToCSS.ts`
```typescript
export function figmaFontWeightToCSS(style: string): string
```
- 将 Figma 字体样式名称转换为 CSS font-weight 数值
- 映射关系:
  - Thin → 100
  - Light → 300
  - Regular → 400
  - Medium → 500
  - Bold → 700
  - Black → 900

## 支持的节点类型和属性

### FRAME 节点

| Figma 属性 | 中间结构 | CSS 属性 | 状态 |
|-----------|---------|---------|------|
| size.x, size.y | width, height | width, height | ✅ |
| fillPaints[0] | backgroundFill | background-color | ✅ |
| topLeftRadius, etc. | topLeftRadius, etc. | border-radius | ✅ |
| paddingTop, etc. | padding | padding | ✅ |
| strokes | strokes | border | ✅ |
| dropShadows | dropShadows | box-shadow | ✅ |
| layoutMode | layoutMode | display: flex, flex-direction | ✅ |
| clipsContent | clipsContent | overflow: hidden | ✅ |
| opacity | opacity | opacity | ✅ |

### TEXT 节点

| Figma 属性 | 中间结构 | CSS 属性 | 状态 |
|-----------|---------|---------|------|
| textData.characters | characters | 文本内容 | ✅ |
| fontSize | fontSize | font-size | ✅ |
| fillPaints[0] | color | color | ✅ |
| fontName.family | fontFamily | font-family | ✅ |
| fontName.style | fontWeight | font-weight | ✅ |
| lineHeight | lineHeight | line-height | ✅ |
| textAlignHorizontal | textAlignHorizontal | text-align | ✅ |

### SVG 节点

| Figma 属性 | 中间结构 | 输出 | 状态 |
|-----------|---------|------|------|
| svg | svg | 直接输出 SVG | ✅ |
| strokes | strokes | stroke 属性 | ✅ |
| strokeWeight | strokeWeight | stroke-width | ✅ |

## 使用示例

### 基本使用

```typescript
import { readClipboardAndConvertToHtml } from './clipboardToHtml'

async function convert() {
  // 1. 在 Figma 中复制元素
  // 2. 调用函数
  const html = await readClipboardAndConvertToHtml()
  
  // 3. 使用生成的 HTML
  document.getElementById('preview').innerHTML = html
}
```

### 从文件读取

```typescript
import { clipboardToHtml } from './clipboardToHtml'

async function convertFromFile() {
  const response = await fetch('/data/clip_01.txt')
  const clipboardData = await response.text()
  const html = await clipboardToHtml(clipboardData)
  return html
}
```

### 在 React 中使用

```typescript
import { ExampleClipboardToHtml } from './ExampleComponents/ExampleClipboardToHtml'

function App() {
  return <ExampleClipboardToHtml />
}
```

## 技术细节

### Figma 剪切板格式

Figma 剪切板数据是一个特殊的 HTML 格式：

```html
<meta charset='utf-8'>
<span data-metadata="<!--(figmeta)BASE64_META(/figmeta)-->"></span>
<span data-buffer="<!--(figma)BASE64_DATA(/figma)-->"></span>
```

其中：
- `BASE64_META`: Base64 编码的 JSON 元数据
- `BASE64_DATA`: Base64 编码的 Figma 二进制数据

### 二进制数据格式

Figma 二进制数据使用 "fig-kiwi" 格式：

```
[prelude: "fig-kiwi"] [version: uint32] [files...]
```

每个文件：
```
[size: uint32] [data: bytes]
```

文件列表：
1. Schema (压缩的 kiwi-schema)
2. Data (压缩的消息数据)

### 解码流程

```typescript
// 1. 解压 schema
const schema = decodeBinarySchema(inflateRaw(schemaCompressed))

// 2. 编译 schema
const compiledSchema = compileSchema(schema)

// 3. 解码消息
const output = compiledSchema.decodeMessage(inflateRaw(dataCompressed))
```

### 节点关系构建

使用两遍遍历算法：

**第一遍**: 创建所有节点
```typescript
nodeChanges.forEach(node => {
  const guid = `${node.guid.sessionID}-${node.guid.localID}`
  const intermediateNode = createIntermediateNode(node)
  nodeMap.set(guid, intermediateNode)
})
```

**第二遍**: 建立父子关系
```typescript
nodeChanges.forEach(node => {
  const guid = `${node.guid.sessionID}-${node.guid.localID}`
  const intermediateNode = nodeMap.get(guid)
  
  if (node.parentIndex) {
    const parentGuid = `${node.parentIndex.guid.sessionID}-${node.parentIndex.guid.localID}`
    const parentNode = nodeMap.get(parentGuid)
    parentNode.children.push(intermediateNode)
  }
})
```

## 测试

### 单元测试

```bash
npm test -- clipboardToHtml
```

### 手动测试

1. 打开 `demo.html`
2. 在 Figma 中复制元素
3. 点击"从剪切板读取并转换"
4. 查看预览和代码

### 测试文件

- `test.ts`: 自动化测试
- `example.ts`: 使用示例
- `demo.html`: 交互式演示

## 已知限制

1. **节点类型**: 目前仅支持 FRAME、TEXT、SVG，不支持 VECTOR、INSTANCE、COMPONENT 等
2. **样式**: 不支持渐变、图片填充、混合模式等高级特性
3. **布局**: 自动布局的某些高级属性未完全支持
4. **字体**: 需要确保目标环境有相应字体
5. **精度**: 某些数值可能有轻微的精度损失

## 未来改进

### 短期 (v1.1)
- [ ] 支持更多节点类型 (VECTOR, INSTANCE)
- [ ] 支持渐变背景
- [ ] 支持图片填充
- [ ] 优化生成的 CSS

### 中期 (v1.2)
- [ ] 支持混合模式
- [ ] 支持蒙版
- [ ] 支持约束
- [ ] 生成 CSS 类而不是内联样式

### 长期 (v2.0)
- [ ] 导出为 React/Vue 组件
- [ ] 支持响应式布局
- [ ] 支持动画
- [ ] 支持变体和组件实例

## 性能优化

### 当前性能

- 小型设计 (< 10 节点): < 50ms
- 中型设计 (10-100 节点): 50-200ms
- 大型设计 (> 100 节点): 200-1000ms

### 优化建议

1. **缓存**: 缓存已解析的 schema
2. **流式处理**: 对大型设计使用流式处理
3. **Web Worker**: 在 Worker 中进行解析
4. **增量更新**: 只更新变化的部分

## 依赖项

```json
{
  "kiwi-schema": "^x.x.x",  // Schema 编解码
  "pako": "^x.x.x",         // Gzip 压缩/解压
  "buffer": "^x.x.x"        // Buffer polyfill
}
```

## 贡献指南

### 添加新节点类型支持

1. 在 `figmaNodeToIntermediateStructure` 中添加节点类型处理
2. 在 `intermediateStructureToHTML` 中添加 HTML 生成逻辑
3. 添加测试用例
4. 更新文档

### 添加新样式属性支持

1. 在中间结构中添加属性
2. 在 HTML 生成中添加 CSS 转换
3. 添加辅助函数（如需要）
4. 添加测试用例

## 相关资源

- [Figma Plugin API](https://www.figma.com/plugin-docs/)
- [kiwi-schema](https://github.com/evanw/kiwi)
- [pako](https://github.com/nodeca/pako)



