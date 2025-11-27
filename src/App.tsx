import './App.css'
// import { ExampleArtistsProfile } from './ExampleComponents/ExampleArtistsProfile'
// import { ExampleCalculator } from './ExampleComponents/ExampleCalculator'
// import { ExampleLoginScreen } from './ExampleComponents/ExampleLoginScreen'
// import { ExampleMoneyDashboard } from './ExampleComponents/ExampleMoneyDashboard'
import { ExampleAuthenticationPage } from './ExampleComponents/ExampleAuthenticationPage'
// import { ExampleRadioButtons } from './ExampleComponents/ExampleRadioButtons'
import { ExampleTodoList } from './ExampleComponents/ExampleTodoList'
// import { ExampleTerminal } from './ExampleComponents/ExampleTerminal'
// import { ExampleBannerText } from './ExampleComponents/ExampleBannerText'
// import { TemporaryExample } from './ExampleComponents/TemporaryExample'
// import { ExampleGradient } from './ExampleComponents/ExampleGradient'
// import { ExampleGradientTwo } from './ExampleComponents/ExampleGradientTwo'
// import { ExampleSlackImport } from './ExampleComponents/ExampleSlackImport'
import { ExampleTextArea } from './ExampleComponents/ExampleTextArea'
import { htmlToFigma } from './htmlToFigma/htmlToFigma'
import { figmaToClipboard } from './figmaToClipboard/figmaToClipboard'
import { clipboardToHtml } from './clipboardToHtml/clipboardToHtml'
import { useState } from 'react'

function App() {
  const [convertedHtml, setConvertedHtml] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')

  const handleOnClick = async () => {
    // const output = convertHtmlToFigma();

    const figmaRoot = document.getElementById('figma-root')

    if (!figmaRoot) {
      return
    }

    const output = htmlToFigma(figmaRoot)

    console.log(output)

    await figmaToClipboard(output)

    // navigator.clipboard.writeText(JSON.stringify(output) ?? '')

    console.log('copied')
  }

  // 从测试文件读取 Figma 剪切板数据并转换为 HTML
  const handleConvertFromFile = async () => {
    setLoading(true)
    setError('')
    setConvertedHtml('')

    try {
      // 读取测试文件
      const response = await fetch('/src/clipboardToHtml/data/clip_01.txt')
      const clipboardData = await response.text()

      console.log('读取到的剪切板数据长度:', clipboardData.length)

      // 转换为 HTML
      const html = await clipboardToHtml(clipboardData)

      console.log('转换成功!')
      console.log('生成的 HTML:', html)

      setConvertedHtml(html)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err)
      console.error('转换失败:', err)
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  // 清空转换结果
  const handleClear = () => {
    setConvertedHtml('')
    setError('')
  }

  return (
    <div>
      <div style={{ display: 'flex', border: '1px solid gray' }}>
        <div id="figma-root">
          {/* <ExampleMoneyDashboard /> */}
          {/* <ExampleLoginScreen /> */}
          {/* <ExampleArtistsProfile /> */}
          {/* <ExampleCalculator /> */}
          <ExampleAuthenticationPage />
          {/* <ExampleRadioButtons /> */}
          {/* <ExampleTodoList /> */}
          {/* <ExampleTerminal /> */}
          {/* <ExampleBannerText /> */}
          {/* <ExampleGradient /> */}
          {/* <ExampleBullets /> */}
          {/* <ExampleGradientTwo /> */}
          {/* <ExampleSlackImport /> */}
          {/* <TemporaryExample /> */}
          {/* <ExampleTextArea /> */}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
        <button onClick={handleOnClick}>HTML → Figma 剪切板</button>
        <button onClick={handleConvertFromFile} disabled={loading}>
          {loading ? '转换中...' : 'Figma 剪切板 → HTML (测试)'}
        </button>
        {convertedHtml && (
          <button onClick={handleClear}>清空结果</button>
        )}
      </div>

      {/* 错误提示 */}
      {error && (
        <div
          style={{
            marginTop: '20px',
            padding: '15px',
            background: '#ffe6e6',
            color: '#cc0000',
            border: '1px solid #ffb3b3',
            borderRadius: '6px',
          }}
        >
          <strong>错误:</strong> {error}
        </div>
      )}

      {/* 转换结果 */}
      {convertedHtml && (
        <div style={{ marginTop: '20px' }}>
          <h3>转换结果预览:</h3>
          <div
            style={{
              border: '2px solid #0066ff',
              borderRadius: '8px',
              padding: '20px',
              background: '#f5f5f5',
              marginBottom: '20px',
            }}
            dangerouslySetInnerHTML={{ __html: convertedHtml }}
          />

          <h3>生成的 HTML 代码:</h3>
          <pre
            style={{
              background: '#f4f4f4',
              border: '1px solid #ddd',
              borderRadius: '4px',
              padding: '15px',
              overflow: 'auto',
              fontSize: '12px',
              lineHeight: '1.5',
              maxHeight: '400px',
            }}
          >
            {convertedHtml}
          </pre>
        </div>
      )}
    </div>
  )
}

export default App
