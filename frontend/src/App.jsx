import { useEffect, useRef, useState } from 'react'
import './App.css'

const MODELS = [
  { id: 'qwen3:8b', label: 'qwen3-8b' },
  { id: 'qwen3:14b', label: 'qwen3-14b' },
]

const EQ_BAR_COUNT = 10
const CHAT_API_URL = 'http://127.0.0.1:8000/chat'
const SWITCH_MODEL_API_URL = 'http://127.0.0.1:8000/switch-model'

function App() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [model, setModel] = useState(MODELS[0].id)
  const [modelOpen, setModelOpen] = useState(false)
  const [thinkingMode, setThinkingMode] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatingThinking, setGeneratingThinking] = useState(false)
  const [isSwitchingModel, setIsSwitchingModel] = useState(false)
  const [switchingToModel, setSwitchingToModel] = useState(null)
  const messagesEndRef = useRef(null)
  const modelRef = useRef(null)

  const isBusy = isGenerating || isSwitchingModel

  const handleSend = async () => {
    const text = input.trim()
    if (!text || isBusy) return

    const userMessage = { role: 'user', content: text }
    const updatedMessages = [...messages, userMessage]

    setMessages(updatedMessages)
    setInput('')
    setGeneratingThinking(thinkingMode)
    setIsGenerating(true)

    try {
      const response = await fetch(CHAT_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages,
          model,
          think: thinkingMode,
        }),
      })

      if (!response.ok) {
        throw new Error(`Chat request failed with status ${response.status}`)
      }

      const data = await response.json()
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply },
      ])
    } catch (error) {
      console.error(error)
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Something went wrong — check that the backend is running.',
        },
      ])
    } finally {
      setIsGenerating(false)
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  const canSend = input.trim().length > 0 && !isBusy

  const selectModel = async (id) => {
    if (id === model || isBusy) {
      if (id === model) {
        setModelOpen(false)
      }
      return
    }

    setSwitchingToModel(id)
    setIsSwitchingModel(true)

    try {
      const response = await fetch(SWITCH_MODEL_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: id }),
      })

      if (!response.ok) {
        throw new Error(`Switch model request failed with status ${response.status}`)
      }

      setModel(id)
      setModelOpen(false)
    } catch (error) {
      console.error(error)
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Something went wrong — could not switch models. Check that the backend is running.',
        },
      ])
    } finally {
      setIsSwitchingModel(false)
      setSwitchingToModel(null)
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (!modelOpen) return

    const handleClickOutside = (event) => {
      if (modelRef.current && !modelRef.current.contains(event.target)) {
        setModelOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [modelOpen])

  return (
    <div className="nexus-app">
      <p className="nexus-wordmark">Nexus</p>

      <main className="nexus-messages" aria-label="Chat messages">
        <div className="nexus-messages-inner">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`nexus-message nexus-message--${message.role} nexus-message--enter`}
            >
              <span className="nexus-message-label">
                {message.role === 'user' ? 'You' : 'Assistant'}
              </span>
              <div className="nexus-message-content">{message.content}</div>
            </div>
          ))}
          <div ref={messagesEndRef} className="nexus-messages-anchor" />
        </div>
      </main>

      <footer className="nexus-input-area">
        <div className="nexus-input-card">
          <div className="nexus-input-row">
            <textarea
              className="nexus-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Nexus…"
              rows={1}
              aria-label="Message input"
              disabled={isBusy}
            />
            <button
              type="button"
              className="nexus-send"
              onClick={handleSend}
              disabled={!canSend}
              aria-label="Send message"
              aria-busy={isBusy}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 19V5" />
                <path d="M5 12l7-7 7 7" />
              </svg>
            </button>
          </div>
          <div className="nexus-controls-row">
            <div className="nexus-model-picker" ref={modelRef}>
              {modelOpen && (
                <div className="nexus-model-menu" role="listbox" aria-label="Select model">
                  {MODELS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      role="option"
                      aria-selected={model === option.id}
                      className={`nexus-model-option${model === option.id ? ' nexus-model-option--active' : ''}`}
                      onClick={() => selectModel(option.id)}
                      disabled={isSwitchingModel}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                className="nexus-model-toggle"
                aria-expanded={modelOpen}
                aria-haspopup="listbox"
                onClick={() => setModelOpen((open) => !open)}
                disabled={isSwitchingModel}
              >
                <span className="nexus-model-dot" aria-hidden="true" />
                <span className="nexus-model-label">{model}</span>
              </button>
            </div>

            <button
              type="button"
              className={`nexus-think-btn${thinkingMode ? ' nexus-think-btn--on' : ''}`}
              role="switch"
              aria-checked={thinkingMode}
              aria-label="Thinking mode"
              onClick={() => setThinkingMode((on) => !on)}
              disabled={isBusy}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 18h6" />
                <path d="M10 22h4" />
                <path d="M12 2a5.5 5.5 0 0 1 5.5 5.5c0 2.1-1.2 3.9-3 4.9V17H9.5v-4.6C7.7 11.4 6.5 9.6 6.5 7.5A5.5 5.5 0 0 1 12 2z" />
              </svg>
              <span className="nexus-think-label">Thinking</span>
            </button>
          </div>

          {isBusy && (
            <div
              className={`nexus-gen-status${isGenerating && generatingThinking ? ' nexus-gen-status--thinking' : ''}`}
              role="status"
              aria-live="polite"
            >
              <div className="nexus-eq-bars" aria-hidden="true">
                {Array.from({ length: EQ_BAR_COUNT }, (_, index) => (
                  <span key={index} className="nexus-eq-bar" />
                ))}
              </div>
              <span className="nexus-gen-label">
                {isSwitchingModel
                  ? `Switching to ${switchingToModel}...`
                  : generatingThinking
                    ? 'thinking...'
                    : 'generating...'}
              </span>
            </div>
          )}
        </div>
      </footer>
    </div>
  )
}

export default App
