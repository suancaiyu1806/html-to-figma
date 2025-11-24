# clipboardToHtml 使用说明

## 快速开始

### 方法 1: 在浏览器中使用测试组件

1. 启动开发服务器：
```bash
npm run dev
# 或
yarn dev
```

2. 打开浏览器，访问应用页面

3. 在页面底部找到 "Clipboard to HTML 测试" 区域

4. 点击按钮：
   - **"从文件测试"** - 使用 `clip_01.txt` 文件进行测试
   - **"从剪切板测试"** - 从浏览器剪切板读取 Figma 数据并转换

### 方法 2: 在浏览器控制台中直接运行

1. 打开浏览器开发者工具（F12）

2. 在控制台中运行：

```javascript
// 从文件测试
import('./src/clipboardToHtml/runTest').then(m => m.testWithFile())

// 或从剪切板测试
import('./src/clipboardToHtml/runTest').then(m => m.testFromClipboard())
```

3. 转换结果会在页面中显示预览

### 方法 3: 在代码中使用

```typescript
import { clipboardToHtml } from './clipboardToHtml/clipboardToHtml'

// 从剪切板读取 HTML
const clipboardItems = await navigator.clipboard.read()
for (const item of clipboardItems) {
  if (item.types.includes('text/html')) {
    const blob = await item.getType('text/html')
    const clipboardHtml = await blob.text()
    
    // 转换为 HTML
    const html = await clipboardToHtml(clipboardHtml)
    
    // 使用生成的 HTML
    document.body.innerHTML = html
    break
  }
}
```

## 测试数据文件

测试数据文件位于：`src/clipboardToHtml/data/clip_01.txt`

如果文件无法通过 HTTP 访问，可以：

1. 将文件复制到 `public` 目录
2. 或者直接在代码中导入文件内容
3. 或者使用"从剪切板测试"功能

## 注意事项

1. **浏览器权限**：从剪切板读取需要用户授权，浏览器可能会弹出权限请求

2. **文件路径**：如果"从文件测试"失败，请检查文件路径是否正确

3. **错误处理**：如果转换失败，错误信息会显示在页面上，同时也会输出到浏览器控制台

4. **预览**：生成的 HTML 会在页面中显示预览，可以检查转换结果

## 常见问题

### Q: "无法读取测试数据文件"错误
A: 确保 `clip_01.txt` 文件存在，或者使用"从剪切板测试"功能

### Q: "剪切板中没有 HTML 格式的数据"错误
A: 确保你已经从 Figma 复制了内容到剪切板

### Q: 转换后的 HTML 样式不正确
A: 这是正常的，因为 Figma 的布局系统与 HTML/CSS 不完全对应。转换结果是一个近似值。

