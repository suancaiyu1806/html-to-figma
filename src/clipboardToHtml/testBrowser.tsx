import { clipboardToHtml } from './clipboardToHtml'
import { useState } from 'react'
import { testWithFile, testFromClipboard } from './runTest'

// 直接导入测试数据（需要配置 vite 支持 raw 导入）
// 或者我们可以使用 fetch 从 public 目录读取
const TEST_DATA_URL = '/src/clipboardToHtml/data/clip_01.txt'

/**
 * 浏览器端测试组件
 */
export function ClipboardToHtmlTest() {
  const [html, setHtml] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleTest = async () => {
    setLoading(true)
    setError(null)
    setHtml('')

    try {
      const result = await testWithFile()
      setHtml(result)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '未知错误'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleLoadFromClipboard = async () => {
    setLoading(true)
    setError(null)
    setHtml('')

    try {
      const result = await testFromClipboard()
      setHtml(result)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '未知错误'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h2>Clipboard to HTML 测试</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={handleTest}
          disabled={loading}
          style={{ 
            padding: '10px 20px', 
            marginRight: '10px',
            fontSize: '14px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? '转换中...' : '从文件测试'}
        </button>
        
        <button 
          onClick={handleLoadFromClipboard}
          disabled={loading}
          style={{ 
            padding: '10px 20px',
            fontSize: '14px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? '转换中...' : '从剪切板测试'}
        </button>
      </div>

      {error && (
        <div style={{ 
          color: 'red', 
          padding: '10px', 
          backgroundColor: '#ffe6e6',
          marginBottom: '20px',
          borderRadius: '4px'
        }}>
          错误: {error}
        </div>
      )}

      {html && (
        <div>
          <h3>生成的 HTML:</h3>
          <div style={{ 
            border: '1px solid #ccc', 
            padding: '10px', 
            maxHeight: '400px', 
            overflow: 'auto',
            backgroundColor: '#f5f5f5',
            marginBottom: '20px'
          }}>
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
              {html.substring(0, 5000)}
              {html.length > 5000 && '\n\n... (内容已截断) ...'}
            </pre>
          </div>
          
          <h3>预览:</h3>
          <div style={{ 
            border: '1px solid #ccc', 
            padding: '20px',
            backgroundColor: 'white',
            maxHeight: '600px',
            overflow: 'auto'
          }}>
            <iframe
              srcDoc={html}
              style={{ 
                width: '100%', 
                height: '500px',
                border: 'none'
              }}
              title="HTML Preview"
            />
          </div>
        </div>
      )}
    </div>
  )
}

