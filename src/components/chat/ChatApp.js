import { useState, useRef, useEffect, useCallback } from 'react';
import { marked } from 'marked';

// Configure marked for safe rendering
marked.setOptions({
  breaks: true,
  gfm: true,
});

// ─── Icons ───────────────────────────────────────────────────────────────────

function SendIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <rect x="4" y="4" width="16" height="16" rx="2" />
    </svg>
  );
}

function AviораLogo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <defs>
        <linearGradient id="aviora-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="50%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill="url(#aviora-grad)" />
      <path d="M24 10L14 36h4l2-6h8l2 6h4L24 10zm0 8l3 10h-6l3-10z" fill="white" />
    </svg>
  );
}

// ─── Message Component ───────────────────────────────────────────────────────

function Message({ message }) {
  const isUser = message.role === 'user';

  const renderContent = () => {
    if (isUser) {
      return <div className="whitespace-pre-wrap">{message.content}</div>;
    }
    const html = marked.parse(message.content || '');
    return <div className="aviora-markdown" dangerouslySetInnerHTML={{ __html: html }} />;
  };

  return (
    <div className={`flex gap-4 px-4 py-6 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="flex-shrink-0 mt-1">
          <AviораLogo size={28} />
        </div>
      )}
      <div className={`max-w-[720px] ${isUser ? 'bg-[#303030] rounded-3xl px-5 py-3' : 'flex-1 min-w-0'}`}>
        {renderContent()}
        {message.isStreaming && (
          <span className="inline-block w-2 h-5 bg-gray-400 animate-pulse ml-0.5 align-middle" />
        )}
      </div>
    </div>
  );
}

// ─── Welcome Screen ──────────────────────────────────────────────────────────

function WelcomeScreen() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4">
      <AviораLogo size={56} />
      <h1 className="text-2xl font-semibold text-white mt-4 mb-2">Aviora GPT</h1>
      <p className="text-[#9CA3AF] text-base max-w-md">
        Your advanced AI assistant. Ask anything — from coding to creative writing, research to problem-solving.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 max-w-lg w-full">
        {[
          'Explain quantum computing simply',
          'Help me write a Python script',
          'Create a marketing strategy',
          'Solve a math problem step by step',
        ].map((prompt, i) => (
          <button
            key={i}
            className="text-left text-sm text-[#D1D5DB] bg-[#303030] hover:bg-[#404040] rounded-xl px-4 py-3 transition-colors border border-[#404040]"
            data-prompt={prompt}
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Main Chat App ───────────────────────────────────────────────────────────

export default function ChatApp() {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  const activeConversation = conversations.find((c) => c.id === activeConvId);
  const messages = activeConversation?.messages || [];

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [activeConvId]);

  const createConversation = (firstMessage) => {
    const id = Date.now().toString();
    const title = firstMessage.length > 40 ? firstMessage.substring(0, 40) + '...' : firstMessage;
    const conv = { id, title, messages: [] };
    setConversations((prev) => [conv, ...prev]);
    setActiveConvId(id);
    setSidebarOpen(false);
    return id;
  };

  const handleSend = async (overrideInput) => {
    const text = (overrideInput || input).trim();
    if (!text || isStreaming) return;

    let convId = activeConvId;
    if (!convId) {
      convId = createConversation(text);
    }

    const userMessage = { role: 'user', content: text };
    const assistantMessage = { role: 'assistant', content: '', isStreaming: true };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? { ...c, messages: [...c.messages, userMessage, assistantMessage] }
          : c
      )
    );
    setInput('');
    setIsStreaming(true);

    const abortController = new AbortController();
    abortRef.current = abortController;

    try {
      const allMessages = [
        ...(conversations.find((c) => c.id === convId)?.messages || [])
          .filter((m) => !m.isStreaming)
          .map((m) => ({ role: m.role, content: m.content })),
        { role: 'user', content: text },
      ];

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: allMessages }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Request failed with status ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        accumulated += decoder.decode(value, { stream: true });
        const current = accumulated;

        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messages: c.messages.map((m, i) =>
                    i === c.messages.length - 1
                      ? { ...m, content: current }
                      : m
                  ),
                }
              : c
          )
        );
      }

      // Finalize: remove streaming flag
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? {
                ...c,
                messages: c.messages.map((m, i) =>
                  i === c.messages.length - 1
                    ? { ...m, isStreaming: false }
                    : m
                ),
              }
            : c
        )
      );
    } catch (err) {
      if (err.name === 'AbortError') {
        // Mark streaming as finished on abort
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messages: c.messages.map((m, i) =>
                    i === c.messages.length - 1
                      ? { ...m, isStreaming: false }
                      : m
                  ),
                }
              : c
          )
        );
      } else {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messages: c.messages.map((m, i) =>
                    i === c.messages.length - 1
                      ? { ...m, content: `Sorry, an error occurred: ${err.message}`, isStreaming: false }
                      : m
                  ),
                }
              : c
          )
        );
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleNewChat = () => {
    setActiveConvId(null);
    setInput('');
    setSidebarOpen(false);
  };

  const handleDeleteConv = (id, e) => {
    e.stopPropagation();
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConvId === id) setActiveConvId(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handlePromptClick = (e) => {
    const prompt = e.target.closest('[data-prompt]')?.dataset.prompt;
    if (prompt) {
      setInput(prompt);
      handleSend(prompt);
    }
  };

  return (
    <div className="flex h-screen bg-[#212121] text-[#ECECEC] overflow-hidden" onClick={handlePromptClick}>
      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:relative z-40 h-full w-[260px] bg-[#171717] flex flex-col transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-3">
          <button
            onClick={handleNewChat}
            className="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm text-[#ECECEC] hover:bg-[#2A2A2A] transition-colors border border-[#333]"
          >
            <PlusIcon />
            New chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-3">
          {conversations.length === 0 && (
            <p className="text-xs text-[#666] px-3 py-4">No conversations yet</p>
          )}
          {conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => { setActiveConvId(conv.id); setSidebarOpen(false); }}
              className={`group flex items-center justify-between px-3 py-2.5 rounded-lg text-sm cursor-pointer mb-0.5 transition-colors ${
                activeConvId === conv.id
                  ? 'bg-[#2A2A2A] text-white'
                  : 'text-[#999] hover:bg-[#2A2A2A] hover:text-[#ECECEC]'
              }`}
            >
              <span className="truncate flex-1">{conv.title}</span>
              <button
                onClick={(e) => handleDeleteConv(conv.id, e)}
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all"
              >
                <TrashIcon />
              </button>
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-[#333]">
          <div className="flex items-center gap-2 px-2">
            <AviораLogo size={22} />
            <span className="text-xs text-[#888]">Aviora GPT Pro</span>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-4 py-3 border-b border-[#333]/50">
          <button
            className="md:hidden p-1 hover:bg-[#333] rounded-lg transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <MenuIcon />
          </button>
          <div className="flex items-center gap-2">
            <AviораLogo size={24} />
            <span className="font-semibold text-sm">Aviora GPT</span>
            <span className="text-[10px] bg-gradient-to-r from-purple-500 to-blue-500 text-white px-1.5 py-0.5 rounded-full font-medium">PRO</span>
          </div>
        </header>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto w-full h-full">
            {messages.length === 0 ? (
              <WelcomeScreen />
            ) : (
              <div className="py-4">
                {messages.map((msg, i) => (
                  <Message key={i} message={msg} />
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Input area */}
        <div className="px-4 pb-4 pt-2">
          <div className="max-w-3xl mx-auto">
            <div className="relative bg-[#303030] rounded-2xl border border-[#444] focus-within:border-[#666] transition-colors">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Message Aviora GPT..."
                rows={1}
                className="w-full bg-transparent text-[#ECECEC] placeholder-[#888] px-4 py-3 pr-14 resize-none outline-none max-h-48 text-sm"
                style={{ minHeight: '48px' }}
                onInput={(e) => {
                  e.target.style.height = '48px';
                  e.target.style.height = Math.min(e.target.scrollHeight, 192) + 'px';
                }}
                disabled={isStreaming}
              />
              <div className="absolute right-2 bottom-2">
                {isStreaming ? (
                  <button
                    onClick={handleStop}
                    className="p-2 bg-white text-black rounded-full hover:bg-gray-200 transition-colors"
                  >
                    <StopIcon />
                  </button>
                ) : (
                  <button
                    onClick={() => handleSend()}
                    disabled={!input.trim()}
                    className={`p-2 rounded-full transition-colors ${
                      input.trim()
                        ? 'bg-white text-black hover:bg-gray-200'
                        : 'bg-[#555] text-[#888] cursor-not-allowed'
                    }`}
                  >
                    <SendIcon />
                  </button>
                )}
              </div>
            </div>
            <p className="text-[11px] text-[#666] text-center mt-2">
              Aviora GPT can make mistakes. Consider checking important information.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
