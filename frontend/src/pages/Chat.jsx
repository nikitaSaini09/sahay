import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import api from '../api';

export default function Chat() {
  const [children, setChildren] = useState([]);
  const [childId, setChildId] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    api.get('/children').then((res) => {
      setChildren(res.data);
      if (res.data.length) setChildId(String(res.data[0].id));
    });
  }, []);

  useEffect(() => {
    if (!childId) return;
    api.get(`/chat/${childId}/history`).then((res) => setMessages(res.data));
  }, [childId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!input.trim() || !childId) return;
    const text = input.trim();
    setInput('');
    setMessages((m) => [
      ...m,
      { id: Date.now(), role: 'user', text, created_at: new Date().toISOString() },
    ]);
    setLoading(true);
    try {
      const res = await api.post('/chat', { message: text, child_id: Number(childId) });
      const hist = await api.get(`/chat/${childId}/history`);
      setMessages(hist.data);
    } catch {
      setMessages((m) => [
        ...m,
        {
          id: Date.now() + 1,
          role: 'ai',
          text: 'Sorry, I could not respond right now. Please try again shortly.',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] max-w-3xl mx-auto">
      <div className="px-4 py-4 border-b border-earth-sand bg-earth-linen">
        <h1 className="font-serif text-2xl text-brand-moss">AI Consultant</h1>
        <select
          value={childId}
          onChange={(e) => setChildId(e.target.value)}
          className="mt-2 px-3 py-1 rounded-lg border border-earth-sand bg-earth-beige text-sm"
        >
          {children.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.length === 0 && (
          <p className="text-center text-brand-moss/50 text-sm">
            Ask about play ideas, milestone patterns, or how to use your progress report with your pediatrician.
          </p>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm transition-luxury ${
                msg.role === 'user'
                  ? 'bg-brand-sage text-white'
                  : 'bg-earth-linen border border-earth-sand text-brand-moss'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <p className="text-sm text-brand-moss/50">Thinking...</p>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={send}
        className="p-4 border-t border-earth-sand bg-earth-linen flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 px-4 py-3 rounded-full border border-earth-sand bg-earth-beige focus:outline-none focus:border-brand-sage transition-luxury"
        />
        <button
          type="submit"
          disabled={loading}
          className="p-3 rounded-full bg-brand-sage text-white transition-luxury hover:opacity-90 disabled:opacity-50"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}
