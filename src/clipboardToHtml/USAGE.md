# 使用说明

## 在 App.tsx 中测试 clipboardToHtml 功能

已经在 `src/App.tsx` 中添加了测试入口，可以使用 `src/clipboardToHtml/data/clip_01.txt` 中的 Figma 剪切板数据进行测试。

### 使用步骤

1. **启动开发服务器**
   ```bash
   npm run dev
   # 或
   pnpm dev
   ```

2. **在浏览器中打开应用**
   - 访问 `http://localhost:5173` (或你的开发服务器地址)

3. **点击测试按钮**
   - 点击 "Figma 剪切板 → HTML (测试)" 按钮
   - 系统会自动读取 `clip_01.txt` 文件中的 Figma 剪切板数据
   - 转换完成后会显示：
     - **转换结果预览**: 渲染后的 HTML 效果
     - **生成的 HTML 代码**: 可以复制使用的 HTML 代码

4. **查看结果**
   - 转换成功后，页面会显示两个区域：
     - 蓝色边框的预览区：显示实际渲染效果
     - 代码区：显示生成的 HTML 源代码

5. **清空结果**
   - 点击 "清空结果" 按钮可以清除显示的内容

### 功能说明

#### 按钮功能

1. **HTML → Figma 剪切板**
   - 原有功能，将页面中的 HTML 转换为 Figma 剪切板格式
   - 会复制到系统剪切板，可以直接粘贴到 Figma

2. **Figma 剪切板 → HTML (测试)**
   - 新增功能，读取测试文件并转换为 HTML
   - 使用 `src/clipboardToHtml/data/clip_01.txt` 作为测试数据
   - 显示转换结果和 HTML 代码

3. **清空结果**
   - 清除转换结果显示

#### 错误处理

如果转换失败，会显示红色的错误提示框，包含错误信息。

常见错误：
- 文件读取失败：检查 `clip_01.txt` 文件是否存在
- 数据格式错误：确保文件包含有效的 Figma 剪切板数据
- 解析失败：可能是数据损坏或格式不正确

### 测试数据

测试文件位置：`src/clipboardToHtml/data/clip_01.txt`

这个文件包含了从 Figma 复制的真实剪切板数据，格式如下：

```html
<meta charset='utf-8'>
<span data-metadata="<!--(figmeta)BASE64_META(/figmeta)-->"></span>
<span data-buffer="<!--(figma)BASE64_DATA(/figma)-->"></span>
```

### 代码示例

如果你想在其他地方使用这个功能：

```typescript
import { clipboardToHtml } from './clipboardToHtml/clipboardToHtml'

// 从文件读取
async function convertFromFile() {
  const response = await fetch('/src/clipboardToHtml/data/clip_01.txt')
  const clipboardData = await response.text()
  const html = await clipboardToHtml(clipboardData)
  console.log(html)
}

// 从剪切板读取
import { readClipboardAndConvertToHtml } from './clipboardToHtml/clipboardToHtml'

async function convertFromClipboard() {
  const html = await readClipboardAndConvertToHtml()
  console.log(html)
}
```

### 注意事项

1. **文件路径**：确保测试文件路径正确，开发服务器需要能访问到该文件

2. **浏览器兼容性**：
   - 从剪切板读取需要现代浏览器支持 Clipboard API
   - 需要用户授权剪切板访问权限

3. **数据格式**：
   - 测试文件必须是有效的 Figma 剪切板格式
   - 数据是 Base64 编码的二进制数据

4. **性能**：
   - 大型设计可能需要较长的转换时间
   - 转换过程中会显示"转换中..."状态

### 下一步

- 尝试从 Figma 复制不同的元素，替换 `clip_01.txt` 的内容
- 查看控制台输出，了解转换过程的详细信息
- 根据需要调整生成的 HTML 样式



