import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const initialMessages = [
  {
    role: 'bot',
    text: 'Hi — I can help visitors find licensing, services, about information or complaints support.',
  },
];

const suggestionPills = ['Verify a licence', 'Open documents', 'Track complaints', 'Register account'];

const intents = [
  {
    match: ['licence', 'license', 'verify', 'wallet', 'qr'],
    text: 'For licence verification, open the Licensing section. That is the cleanest route for checking status, viewing the digital wallet, or plugging in a real backend form later.',
    href: '/licensing',
    label: 'Go to Licensing',
  },
  {
    match: ['about', 'profile', 'career', 'careers', 'mandate'],
    text: 'The About section groups profile, mandate, leadership and careers into one place so users do not have to hunt through several disconnected pages.',
    href: '/about',
    label: 'Open About',
  },
  {
    match: ['complaint', 'contact', 'help', 'track'],
    text: 'Use the Complaints area for support pathways, filing, and tracking. For this demo, users sign in first so complaint activity stays protected.',
    href: '/complaints',
    label: 'Open Complaints',
  },
  {
    match: ['service', 'approval', 'qos', 'document', 'tender'],
    text: 'The Services and Resources areas bring together public service categories, downloadable documents, and notices in a cleaner route for customers.',
    href: '/services',
    label: 'Open Services',
  },
  {
    match: ['register', 'account', 'sign up', 'create'],
    text: 'Create an account to apply for licences, save digital wallet activity, and manage protected complaint workflows from one place.',
    href: '/auth/register',
    label: 'Create account',
  },
];

function TypingIndicator() {
  return (
    <div className="chatbot__typing" aria-live="polite" aria-label="Assistant is typing">
      <span />
      <span />
      <span />
    </div>
  );
}

export default function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const latestAction = useMemo(() => messages.findLast((message) => message.href), [messages]);

  const pushUserIntent = (value) => {
    const trimmed = value.trim();
    if (!trimmed || isTyping) return;

    const lower = trimmed.toLowerCase();
    const intent = intents.find((entry) => entry.match.some((keyword) => lower.includes(keyword)));

    setMessages((current) => [...current, { role: 'user', text: trimmed }]);
    setInput('');
    setIsTyping(true);

    window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        intent
          ? { role: 'bot', text: intent.text, href: intent.href, label: intent.label }
          : {
              role: 'bot',
              text: 'I can help with licensing, services, complaints, tenders, documents, or account access. Try a simple keyword such as licence, complaint, documents, tenders, or account.',
            },
      ]);
      setIsTyping(false);
    }, 650);
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  return (
    <div className="chatbot">
      {isOpen ? (
        <div className="chatbot__panel">
          <div className="chatbot__header">
            <div>
              <strong>BOCRA Site Helper</strong>
              <p>Navigation support and guided next steps</p>
            </div>
            <button type="button" onClick={() => setIsOpen(false)} aria-label="Close chatbot">
              ×
            </button>
          </div>

          <div className="chatbot__suggestions" aria-label="Quick suggestions">
            {suggestionPills.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="chatbot__suggestion"
                onClick={() => pushUserIntent(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>

          <div className="chatbot__messages">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`chatbot__message chatbot__message--${message.role}`}>
                <p>{message.text}</p>
                {message.href ? <Link to={message.href}>{message.label}</Link> : null}
              </div>
            ))}
            {isTyping ? <TypingIndicator /> : null}
          </div>

          <div className="chatbot__composer">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') pushUserIntent(input);
              }}
              placeholder="Ask about licences, careers, complaints..."
            />
            <button type="button" className="btn btn--primary" onClick={() => pushUserIntent(input)} disabled={isTyping}>
              Send
            </button>
          </div>
          {latestAction ? (
            <div className="chatbot__quicklink">
              <Link to={latestAction.href}>{latestAction.label}</Link>
            </div>
          ) : null}
        </div>
      ) : null}

      <button type="button" className="chatbot__fab" onClick={() => setIsOpen((current) => !current)}>
        Chat
      </button>
    </div>
  );
}
