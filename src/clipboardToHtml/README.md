# clipboardToHtml

将 Figma 剪切板格式的数据转换为可在浏览器中渲染的 HTML。

## 功能说明

这个模块实现了与 `htmlToFigma` 和 `figmaToClipboard` 相反的流程：

1. **HTML → 中间结构 → Figma 剪切板格式** (现有流程)
   - `htmlToFigma`: HTML DOM → 中间结构
   - `figmaToClipboard`: 中间结构 → Figma 剪切板格式

2. **Figma 剪切板格式 → 中间结构 → HTML** (新实现)
   - `clipboardToHtml`: Figma 剪切板格式 → HTML

## 使用方法

```typescript
import { clipboardToHtml } from './clipboardToHtml'

// 从剪切板读取 Figma 格式的 HTML
const clipboardHtml = await navigator.clipboard.readText()

// 转换为可渲染的 HTML
const html = await clipboardToHtml(clipboardHtml)

// 将 HTML 插入到页面中
document.body.innerHTML = html
```

## 实现细节

### 1. parseClipboardHtml
从 Figma 剪切板 HTML 格式中提取二进制数据：
- 解析 HTML，查找 `data-buffer` 属性
- 提取 base64 编码的 Figma 数据
- 转换为 `Uint8Array`

### 2. decodeFigmaArchive
解码 Figma 归档格式：
- 使用 `FigmaArchiveParser` 解析归档结构
- 解压缩 schema 和 message 数据
- 使用 `kiwi-schema` 解码 message
- 返回 `nodeChanges` 和 `blobs`

### 3. nodeChangesToIntermediate
将 Figma `nodeChanges` 转换为中间结构：
- 构建节点映射表和父子关系
- 递归转换每个节点（FRAME、TEXT、SVG 等）
- 提取位置、尺寸、样式等信息
- 返回类似 `htmlToFigma` 输出的中间结构

### 4. intermediateToHtml
将中间结构转换为 HTML：
- 根据节点类型选择合适的 HTML 标签
- 转换样式属性（颜色、尺寸、边框、圆角等）
- 递归生成子节点 HTML
- 支持返回 HTML 片段或完整文档

## 文件结构

```
clipboardToHtml/
├── clipboardToHtml.ts          # 主入口文件
├── parseArchive.ts             # Figma 归档解析器
├── nodeChangesToIntermediate.ts # 节点转换逻辑
├── intermediateToHtml.ts        # HTML 生成逻辑
├── utils/
│   ├── convertFigmaFillToCss.ts    # Figma fill 转 CSS
│   └── convertFigmaRgbaToCss.ts    # Figma RGBA 转 CSS
└── index.ts                    # 导出文件
```

## 注意事项

1. **类型支持**：目前主要支持 FRAME、TEXT、SVG 节点类型
2. **样式转换**：部分复杂的 Figma 样式可能无法完全还原
3. **布局**：位置使用相对定位，可能需要根据实际需求调整
4. **SVG**：SVG 节点的路径数据可能需要从 blobs 中提取，当前实现较简单

## 未来改进

- [ ] 支持更多节点类型（GROUP、COMPONENT 等）
- [ ] 改进 SVG 路径数据的解析和生成
- [ ] 支持渐变、阴影等复杂样式
- [ ] 改进布局算法，更好地还原 Figma 布局
- [ ] 添加单元测试

