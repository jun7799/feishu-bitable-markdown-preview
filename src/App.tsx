import { useEffect, useState, useRef } from 'react'
import { bitable, FieldType } from '@lark-base-open/js-sdk'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize from 'rehype-sanitize'
import { toPng } from 'html-to-image'
import './App.css'

interface Selection {
  tableId: string
  recordId: string
  fieldId: string
}

function App() {
  const [markdown, setMarkdown] = useState<string>('')
  const [selection, setSelection] = useState<Selection | null>(null)
  const [sharing, setSharing] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  // 下载 Markdown 文件
  const handleDownload = () => {
    if (!markdown) return

    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `markdown-${selection?.recordId?.slice(0, 8) || 'content'}.md`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  // 生成分享图片
  const handleShareImage = async () => {
    if (!contentRef.current || !markdown) return

    setSharing(true)
    try {
      const dataUrl = await toPng(contentRef.current, {
        backgroundColor: '#ffffff',
        quality: 1,
        pixelRatio: 2,
      })

      // 下载图片
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = `markdown-${selection?.recordId?.slice(0, 8) || 'content'}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      console.error('[ERROR] Failed to generate image:', err)
    } finally {
      setSharing(false)
    }
  }

  useEffect(() => {
    // 初始化监听单元格选中事件
    const init = async () => {
      try {
        const table = await bitable.base.getActiveTable()
        console.log('[INFO] Active table:', table)

        // 监听选中变化 - bitable.base 有 onSelectionChange 方法
        bitable.base.onSelectionChange(async (event) => {
          const selectionData = event.data
          console.log('[INFO] Selection changed:', selectionData)

          if (selectionData && selectionData.recordId && selectionData.fieldId) {
            setSelection({
              tableId: selectionData.tableId || '',
              recordId: selectionData.recordId,
              fieldId: selectionData.fieldId,
            })

            // 获取字段，然后用 field.getCell 获取单元格
            const field = await table.getField(selectionData.fieldId)
            const fieldMeta = await field.getMeta()

            console.log('[INFO] Field type:', fieldMeta.type)

            // 只处理文本类型字段
            if (fieldMeta.type === FieldType.Text) {
              const value = await field.getValue(selectionData.recordId)
              // 文本字段返回 IOpenSegment[]，需要拼接所有 segment
              const segments = value as any
              const text = segments?.map((s: any) => s.text || '').join('') || ''
              setMarkdown(text)
            } else {
              setMarkdown('// 请选中一个文本字段')
            }
          }
        })
      } catch (error) {
        console.error('[ERROR]', error)
      }
    }

    init()
  }, [])

  return (
    <div className="markdown-preview">
      <div className="header">
        <h2>Markdown Preview</h2>
        <div className="actions">
          <button
            onClick={handleShareImage}
            className="icon-button"
            title="生成图片"
            disabled={sharing || !markdown}
          >
            {sharing ? '[生成中...]' : '[图片]'}
          </button>
          <button
            onClick={handleDownload}
            className="icon-button"
            title="下载 Markdown"
            disabled={!markdown}
          >
            [下载]
          </button>
        </div>
      </div>
      {selection && (
        <div className="selection-bar">
          Record: {selection.recordId.slice(0, 8)}...
        </div>
      )}
      <div className="content">
        {markdown ? (
          <div ref={contentRef} className="markdown-body">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw, rehypeSanitize]}
            >
              {markdown}
            </ReactMarkdown>
          </div>
        ) : (
          <div className="placeholder">
            请在多维表格中点击一个单元格查看 Markdown 预览
          </div>
        )}
      </div>
    </div>
  )
}

export default App
