import { useState } from 'react'
import { readClipboardAndConvertToHtml } from '../clipboardToHtml'

/**
 * 演示 clipboardToHtml 功能的示例组件
 * 
 * 使用方法:
 * 1. 在 Figma 中复制一个元素
 * 2. 点击"从剪切板读取并转换"按钮
 * 3. 查看生成的 HTML
 */
export function ExampleClipboardToHtml() {
  const [html, setHtml] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const handleReadFromClipboard = async () => {
    setLoading(true)
    setError('')
    setHtml('')

    try {
      const generatedHtml = await readClipboardAndConvertToHtml()
      setHtml(generatedHtml)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  const handleLoadExample = () => {
    // 加载一个示例 HTML
    const exampleHtml = `<div style="width: 400px; height: 300px; background-color: rgba(242, 244, 247, 1); border-radius: 16px 16px 16px 16px; padding: 24px 24px 24px 24px; display: flex; flex-direction: column">
  <div style="width: 352px; height: 60px; background-color: rgba(51, 102, 204, 1); border-radius: 12px 12px 12px 12px; padding: 16px 16px 16px 16px; display: flex; flex-direction: row" title="Header">
    <span style="font-size: 24px; color: rgba(255, 255, 255, 1); font-family: Inter; font-weight: 700">Welcome</span>
  </div>
  <div style="width: 352px; height: 192px; padding: 16px 16px 16px 16px" title="Content">
    <span style="font-size: 16px; color: rgba(51, 51, 51, 1); font-family: Inter; font-weight: 400">This is an example of HTML generated from Figma clipboard data. It includes frames, text, colors, and layout properties.</span>
  </div>
</div>`
    setHtml(exampleHtml)
    setError('')
  }

  const handleClear = () => {
    setHtml('')
    setError('')
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div
        style={{
          marginBottom: '20px',
          padding: '20px',
          background: '#f5f5f5',
          borderRadius: '8px',
        }}
      >
        <h2 style={{ marginBottom: '10px' }}>
          Figma Clipboard to HTML 演示
        </h2>
        <p style={{ color: '#666', marginBottom: '20px' }}>
          这个组件演示了如何将 Figma 剪切板中的数据转换为 HTML
        </p>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button
            onClick={handleReadFromClipboard}
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: loading ? '#ccc' : '#0066ff',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? '转换中...' : '从剪切板读取并转换'}
          </button>

          <button
            onClick={handleLoadExample}
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            加载示例
          </button>

          <button
            onClick={handleClear}
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            清空
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: '15px',
              background: '#ffe6e6',
              color: '#cc0000',
              border: '1px solid #ffb3b3',
              borderRadius: '6px',
              marginBottom: '20px',
            }}
          >
            <strong>错误:</strong> {error}
          </div>
        )}

        <div
          style={{
            background: '#fff9e6',
            border: '1px solid #ffe680',
            borderRadius: '6px',
            padding: '15px',
          }}
        >
          <h3
            style={{
              color: '#996600',
              marginBottom: '10px',
              fontSize: '16px',
            }}
          >
            使用说明
          </h3>
          <ol style={{ marginLeft: '20px', color: '#666' }}>
            <li>在 Figma 中选择并复制一个元素（Cmd/Ctrl + C）</li>
            <li>回到这个页面，点击"从剪切板读取并转换"按钮</li>
            <li>授权浏览器读取剪切板（如果需要）</li>
            <li>查看下方生成的 HTML 预览</li>
          </ol>
        </div>
      </div>

      {html && (
        <>
          {/* HTML 预览 */}
          <div
            style={{
              marginBottom: '20px',
              padding: '20px',
              background: 'white',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            }}
          >
            <h3 style={{ marginBottom: '15px' }}>渲染预览</h3>
            <div
              style={{
                border: '1px solid #ddd',
                borderRadius: '4px',
                padding: '20px',
                background: '#fafafa',
                minHeight: '200px',
              }}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>

          {/* HTML 代码 */}
          <div
            style={{
              marginBottom: '20px',
              padding: '20px',
              background: 'white',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            }}
          >
            <h3 style={{ marginBottom: '15px' }}>生成的 HTML 代码</h3>
            <pre
              style={{
                background: '#f4f4f4',
                border: '1px solid #ddd',
                borderRadius: '4px',
                padding: '15px',
                overflow: 'auto',
                fontSize: '12px',
                lineHeight: '1.5',
              }}
            >
              {html}
            </pre>
          </div>
        </>
      )}
    </div>
  )
}



