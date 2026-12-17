import { useEffect, useState, type ReactNode } from 'react'

/** Kurzer Hinweis am unteren Rand, verschwindet nach 3 Sekunden */
export function useNotice(): [notice: ReactNode, show: (text: string) => void] {
  const [message, setMessage] = useState<{ text: string } | null>(null)

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(null), 3000)
    return () => clearTimeout(timer)
  }, [message])

  const notice = (
    <div className="notice-area" role="status">
      {message && <p className="notice">{message.text}</p>}
    </div>
  )
  return [notice, (text) => setMessage({ text })]
}
