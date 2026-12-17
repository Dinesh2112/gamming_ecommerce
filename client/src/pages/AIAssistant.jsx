import React, { useState, useEffect, useRef, useContext } from 'react';
import axios from '../axiosConfig';
import { UserContext } from '../context/UserContext';
import '../styles/AIAssistant.css';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import {
  MessageSquare,
  Plus,
  History,
  Send,
  Cpu,
  X,
  ArrowUpRight,
  AlertCircle,
} from 'lucide-react';
import HardwareImage from '../components/ui/HardwareImage';

const STARTER_PROMPTS = [
  'Build a 1440p gaming rig under ₹1,20,000',
  'Recommend a 144 Hz ultrawide monitor from your catalog',
  'Pair a low-latency wireless mouse and mechanical keyboard',
];

const BUDGET_PRESETS = ['Under ₹80,000', '₹1,00,000 – ₹1,80,000', '₹2,00,000+ Flagship'];
const TARGET_PRESETS = ['1080p 240Hz Esports', '1440p High-FPS', '4K Ray Tracing'];

const AIAssistant = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState(BUDGET_PRESETS[1]);
  const [selectedTarget, setSelectedTarget] = useState(TARGET_PRESETS[1]);
  const messagesBoxRef = useRef(null);
  const shouldScrollChatRef = useRef(false);
  const inputRef = useRef(null);
  const { user } = useContext(UserContext);
  const [chatId, setChatId] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [showChatHistory, setShowChatHistory] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const initChat = async () => {
    if (!user) return;
    try {
      setError(null);
      shouldScrollChatRef.current = false;
      const historyRes = await axios.get('/api/ai/chat/history');
      setChatHistory(historyRes.data.chats || []);

      const chatRes = await axios.post('/api/ai/chat/initialize', {});
      setChatId(chatRes.data.chatId);

      if (chatRes.data.messages && chatRes.data.messages.length > 0) {
        setMessages(chatRes.data.messages);
      } else {
        setMessages([
          {
            role: 'assistant',
            content:
              'Build advisor ready. Share your target resolution, games, or budget and I will match components from current HyperDrive stock.',
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to the build advisor service.');
    }
  };

  useEffect(() => {
    initChat();
  }, [user]);

  // Only scroll the internal chat viewport (never the page window), and never on initial load
  useEffect(() => {
    if (!shouldScrollChatRef.current) return;
    const box = messagesBoxRef.current;
    if (box) {
      box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const submitPrompt = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    shouldScrollChatRef.current = true;
    const userMessage = {
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsSending(true);
    setIsTyping(true);
    setError(null);

    try {
      const response = await axios.post('/api/ai/chat/message', {
        chatId,
        content: trimmed,
      });
      const assistantMessage = {
        role: 'assistant',
        content: response.data.message,
        timestamp: new Date().toISOString(),
        suggestedProducts: response.data.suggestedProducts || [],
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error(err);
      setError('Message could not be sent. Please try again.');
    } finally {
      setIsSending(false);
      setIsTyping(false);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    submitPrompt(input);
  };

  const handleRunPresetBuild = () => {
    submitPrompt(
      `Recommend a balanced gaming setup from your catalog for ${selectedTarget} with a budget of ${selectedBudget}.`
    );
  };

  if (!user) {
    return (
      <div className="advisor-gate container">
        <div className="advisor-gate-card surface-card">
          <h1>Sign in required</h1>
          <p>Sign in to consult the AI build advisor and save your hardware sessions.</p>
          <Link to="/login" className="btn-primary">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="advisor-page container">
      <div className="advisor-shell surface-panel">
        {/* Session Sidebar */}
        <aside className={`advisor-sidebar ${showChatHistory ? 'is-open' : ''}`}>
          <div className="advisor-sidebar-top">
            <div className="advisor-sidebar-title">
              <History size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>Sessions</span>
            </div>
            <button
              type="button"
              className="advisor-close-drawer"
              aria-label="Close session list"
              onClick={() => setShowChatHistory(false)}
            >
              <X size={16} strokeWidth={1.6} />
            </button>
          </div>

          <button
            type="button"
            className="btn-secondary advisor-new-btn"
            onClick={() => {
              shouldScrollChatRef.current = false;
              setMessages([]);
              initChat();
              setShowChatHistory(false);
            }}
          >
            <Plus size={15} strokeWidth={1.6} />
            <span>New session</span>
          </button>

          <div className="advisor-history-list">
            {chatHistory.length === 0 ? (
              <p className="advisor-history-empty">No prior sessions</p>
            ) : (
              chatHistory.map((chat) => (
                <div key={chat.id} className="advisor-history-item">
                  <MessageSquare size={14} strokeWidth={1.5} />
                  <span>{chat.title || 'Hardware session'}</span>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Main Chat Area */}
        <div className="advisor-main">
          <header className="advisor-header">
            <div className="advisor-header-left">
              <button
                type="button"
                className="advisor-mobile-history-btn"
                aria-label="Toggle session history"
                onClick={() => setShowChatHistory((s) => !s)}
              >
                <History size={16} strokeWidth={1.6} />
              </button>
              <div>
                <h1>Build advisor</h1>
                <span className="advisor-sub mono">Catalog-grounded hardware pairing</span>
              </div>
            </div>
            <span className="advisor-badge mono">
              <Cpu size={14} strokeWidth={1.6} />
              <span>Gemini core</span>
            </span>
          </header>

          {/* Interactive Quick Loadout Builder Bar */}
          <div className="advisor-preset-bar">
            <div className="advisor-preset-selectors">
              <select
                className="hd-select advisor-preset-select"
                aria-label="Target budget"
                value={selectedBudget}
                onChange={(e) => setSelectedBudget(e.target.value)}
              >
                {BUDGET_PRESETS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <select
                className="hd-select advisor-preset-select"
                aria-label="Target gaming performance"
                value={selectedTarget}
                onChange={(e) => setSelectedTarget(e.target.value)}
              >
                {TARGET_PRESETS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="btn-secondary advisor-preset-go"
              disabled={isSending}
              onClick={handleRunPresetBuild}
            >
              Match hardware
            </button>
          </div>

          {error && (
            <div className="advisor-error" role="alert">
              <AlertCircle size={16} strokeWidth={1.6} />
              <span>{error}</span>
            </div>
          )}

          <div ref={messagesBoxRef} className="advisor-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`advisor-msg is-${msg.role}`}>
                <div className="advisor-bubble">
                  {msg.role === 'assistant' && (
                    <span className="advisor-sender mono">Advisor</span>
                  )}
                  <div className="advisor-markdown">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                  {msg.suggestedProducts?.length > 0 && (
                    <div className="advisor-products">
                      {msg.suggestedProducts.map((p) => (
                        <Link
                          to={`/product/${p.id}`}
                          key={p.id}
                          className="advisor-product-card"
                        >
                          <HardwareImage product={p} alt={p.name} />
                          <div className="advisor-product-meta">
                            <h4>{p.name}</h4>
                            <span className="mono">
                              ₹{Number(p.price || 0).toLocaleString('en-IN')}
                            </span>
                          </div>
                          <ArrowUpRight size={15} strokeWidth={1.6} />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {messages.length <= 1 && !isTyping && (
              <div className="advisor-starters">
                <span className="advisor-starters-label">Try a prompt</span>
                <div className="advisor-starters-list">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      className="advisor-starter-chip"
                      onClick={() => submitPrompt(prompt)}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isTyping && (
              <div className="advisor-typing mono">Checking inventory &amp; specs…</div>
            )}
          </div>

          <form className="advisor-composer" onSubmit={handleSendMessage}>
            <input
              ref={inputRef}
              type="text"
              className="hd-input advisor-input"
              placeholder="Ask about GPUs, bottlenecks, monitors, or a full build…"
              aria-label="Build advisor message"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isSending}
            />
            <button
              type="submit"
              className="btn-primary advisor-send-btn"
              disabled={isSending || !input.trim()}
              aria-label="Send message"
            >
              <Send size={16} strokeWidth={1.6} />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
