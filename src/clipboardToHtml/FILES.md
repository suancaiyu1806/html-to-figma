# Clipboard to HTML 文件清单

## 📁 文件结构

```
src/clipboardToHtml/
├── clipboardToHtml.ts          # 核心转换逻辑
├── index.ts                    # 导出文件
├── example.ts                  # 使用示例
├── test.ts                     # 测试文件
├── demo.html                   # 交互式演示页面
├── README.md                   # 功能说明文档
├── QUICKSTART.md               # 快速开始指南
├── IMPLEMENTATION.md           # 实现细节文档
├── FILES.md                    # 本文件
├── data/
│   └── clip_01.txt            # 示例剪切板数据
└── utils/
    ├── figmaColorToRgba.ts    # 颜色转换工具
    └── figmaFontWeightToCSS.ts # 字体粗细转换工具
```

## 📄 文件说明

### 核心文件

#### `clipboardToHtml.ts` (约 450 行)
**功能**: 核心转换逻辑

**主要类和函数**:
- `FigmaArchiveParser`: Figma 二进制数据解析器
- `extractFigmaDataFromHTML()`: 从 HTML 提取 Figma 数据
- `parseFigmaClipboard()`: 解析和解码 Figma 数据
- `figmaNodeToIntermediateStructure()`: 转换为中间结构
- `intermediateStructureToHTML()`: 生成 HTML
- `clipboardToHtml()`: 主转换函数
- `readClipboardAndConvertToHtml()`: 从剪切板读取并转换

**依赖**:
- `kiwi-schema`: Schema 编解码
- `pako`: Gzip 压缩/解压
- `buffer`: Buffer polyfill

**使用场景**: 所有转换操作的核心

---

#### `index.ts` (2 行)
**功能**: 模块导出

**导出**:
- `clipboardToHtml`
- `readClipboardAndConvertToHtml`

**使用场景**: 作为模块入口

---

### 工具文件

#### `utils/figmaColorToRgba.ts` (约 15 行)
**功能**: 将 Figma 颜色格式转换为 CSS RGBA

**函数签名**:
```typescript
function figmaColorToRgba(color: {
  r: number  // 0-1
  g: number  // 0-1
  b: number  // 0-1
  a?: number // 0-1
}): string  // "rgba(r, g, b, a)"
```

**示例**:
```typescript
figmaColorToRgba({ r: 1, g: 0.5, b: 0, a: 0.8 })
// 返回: "rgba(255, 128, 0, 0.8)"
```

---

#### `utils/figmaFontWeightToCSS.ts` (约 25 行)
**功能**: 将 Figma 字体样式转换为 CSS font-weight

**函数签名**:
```typescript
function figmaFontWeightToCSS(style: string): string
```

**映射表**:
- Thin → "100"
- Light → "300"
- Regular → "400"
- Medium → "500"
- Bold → "700"
- Black → "900"

**示例**:
```typescript
figmaFontWeightToCSS('Bold')  // 返回: "700"
```

---

### 示例和测试

#### `example.ts` (约 120 行)
**功能**: 使用示例集合

**包含函数**:
- `exampleReadFromClipboard()`: 从剪切板读取示例
- `exampleReadFromFile()`: 从文件读取示例
- `exampleRoundTrip()`: 往返转换示例
- `exampleBatchConvert()`: 批量转换示例

**使用场景**: 学习如何使用 API

---

#### `test.ts` (约 250 行)
**功能**: 自动化测试

**测试用例**:
- `testBasicConversion()`: 基本转换测试
- `testNestedStructure()`: 嵌套结构测试
- `testStyleProperties()`: 样式属性测试
- `testTextStyles()`: 文本样式测试
- `runAllTests()`: 运行所有测试

**使用方法**:
```bash
npm test -- clipboardToHtml
```

---

#### `demo.html` (约 300 行)
**功能**: 交互式演示页面

**特性**:
- 从剪切板读取并转换
- 加载示例数据
- 多标签页显示（预览、HTML、结构、原始数据）
- 美观的 UI 设计

**使用方法**:
在浏览器中打开 `demo.html`

---

### 文档

#### `README.md` (约 300 行)
**内容**:
- 功能概述
- 主要功能说明
- 转换流程详解
- 支持的节点类型
- 使用示例
- 辅助工具说明
- 注意事项
- 未来改进计划

**适合**: 了解功能和基本使用

---

#### `QUICKSTART.md` (约 150 行)
**内容**:
- 5 分钟快速上手
- 基本使用示例
- React 集成示例
- 完整工作流程
- 常见问题解答

**适合**: 快速开始使用

---

#### `IMPLEMENTATION.md` (约 500 行)
**内容**:
- 架构设计
- 核心模块详解
- 技术细节
- 性能优化
- 贡献指南
- 相关资源

**适合**: 深入理解实现细节

---

#### `FILES.md` (本文件)
**内容**:
- 文件结构
- 每个文件的详细说明
- 使用建议

**适合**: 了解项目结构

---

### React 组件

#### `../ExampleComponents/ExampleClipboardToHtml.tsx` (约 150 行)
**功能**: React 演示组件

**特性**:
- 从剪切板读取按钮
- 加载示例按钮
- 清空按钮
- HTML 预览
- 代码显示
- 错误处理
- 加载状态

**使用方法**:
```typescript
import { ExampleClipboardToHtml } from './ExampleComponents/ExampleClipboardToHtml'

function App() {
  return <ExampleClipboardToHtml />
}
```

---

### 数据文件

#### `data/clip_01.txt`
**功能**: 示例 Figma 剪切板数据

**格式**: Figma 剪切板 HTML 格式

**使用场景**: 测试和演示

---

## 📊 统计信息

### 代码行数
- 核心逻辑: ~450 行
- 工具函数: ~40 行
- 示例代码: ~120 行
- 测试代码: ~250 行
- React 组件: ~150 行
- **总计**: ~1010 行

### 文档行数
- README: ~300 行
- QUICKSTART: ~150 行
- IMPLEMENTATION: ~500 行
- FILES: ~200 行
- **总计**: ~1150 行

### 文件数量
- TypeScript 文件: 7
- React 组件: 1
- HTML 文件: 1
- Markdown 文档: 4
- 数据文件: 1
- **总计**: 14 个文件

---

## 🎯 使用建议

### 初学者
1. 阅读 `QUICKSTART.md`
2. 运行 `demo.html`
3. 查看 `example.ts`
4. 使用 `ExampleClipboardToHtml` 组件

### 开发者
1. 阅读 `README.md`
2. 查看 `clipboardToHtml.ts` 源码
3. 运行 `test.ts`
4. 参考 `IMPLEMENTATION.md`

### 贡献者
1. 阅读 `IMPLEMENTATION.md`
2. 了解架构设计
3. 查看贡献指南
4. 添加测试用例

---

## 🔗 相关文件

### 依赖的现有模块
- `../figmaToClipboard/utils/base64ToArrayBuffer.ts`
- `../htmlToFigma/htmlToFigma.ts`
- `../figmaToClipboard/figmaToClipboard.ts`

### 相关文档
- `../htmlToFigma/README.md`
- `../figmaToClipboard/README.md`

---

## 📝 更新日志

### v1.0.0 (初始版本)
- ✅ 核心转换功能
- ✅ 支持 FRAME、TEXT、SVG 节点
- ✅ 完整的文档
- ✅ 示例和测试
- ✅ React 组件
- ✅ 交互式演示

### 未来版本
- v1.1: 更多节点类型支持
- v1.2: 高级样式支持
- v2.0: 组件导出功能



