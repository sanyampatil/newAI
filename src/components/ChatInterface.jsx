import { useState, useRef, useEffect } from 'react';

const ChatInterface = ({ onSendMessage }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm your AI assistant. I can help you create invoices. Try asking me things like:\n\n• Create an invoice for web development services\n• Add a new item to the invoice\n• Set payment terms to NET30",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = generateBotResponse(inputValue);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        text: botResponse,
        sender: 'bot',
        timestamp: new Date()
      }]);
      setIsTyping(false);

      if (onSendMessage) {
        onSendMessage(inputValue, botResponse);
      }
    }, 1000);
  };

  const generateBotResponse = (userInput) => {
    const input = userInput.toLowerCase();

    if (input.includes('create invoice') || input.includes('new invoice')) {
      return "I can help you create an invoice! Please fill in the invoice form on the left with:\n\n1. Your business details\n2. Client information\n3. Invoice items and amounts\n4. Payment terms\n\nThen click 'Generate Invoice PDF' when ready!";
    }

    if (input.includes('add item') || input.includes('new item')) {
      return "To add items to your invoice:\n\n1. Scroll to the 'Items' section\n2. Click the '+ Add Item' button\n3. Fill in the description, quantity, and unit price\n\nThe total will be calculated automatically!";
    }

    if (input.includes('payment terms') || input.includes('due date')) {
      return "You can set payment terms in the Invoice Details section. Common options include:\n\n• NET30 (payment due in 30 days)\n• NET15 (payment due in 15 days)\n• NET60 (payment due in 60 days)\n• Due on Receipt (immediate payment)";
    }

    if (input.includes('logo') || input.includes('upload')) {
      return "To add your business logo:\n\n1. Click the 'Upload' button in the Invoice Details section\n2. Select a JPG, PNG, or SVG file\n3. Recommended size is 500px × 500px\n4. Maximum file size is 1 MB";
    }

    if (input.includes('pdf') || input.includes('download') || input.includes('save')) {
      return "To generate a PDF of your invoice:\n\n1. Complete all required fields in the form\n2. Click the 'Generate Invoice PDF' button at the bottom\n3. The PDF will be automatically downloaded\n\nYou can also save the invoice to your account for future reference!";
    }

    if (input.includes('currency')) {
      return "You can select your preferred currency from the dropdown in Invoice Details. Supported currencies include:\n\n• USD ($)\n• EUR (€)\n• GBP (£)\n• INR (₹)";
    }

    if (input.includes('help') || input.includes('how')) {
      return "I'm here to help! You can ask me about:\n\n• Creating invoices\n• Adding items\n• Setting payment terms\n• Uploading logos\n• Generating PDFs\n• Currency options\n\nJust ask me anything!";
    }

    return "I understand you're asking about invoice generation. Could you be more specific? I can help with:\n\n• Creating new invoices\n• Adding invoice items\n• Setting payment terms\n• Uploading logos\n• Generating PDFs\n\nWhat would you like to know?";
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="chat-interface">
      <div className="chat-header">
        <div className="chat-header-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeWidth="2"/>
          </svg>
        </div>
        <div>
          <h3>AI Assistant</h3>
          <p>Ask me anything about invoices</p>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.sender}`}>
            <div className="message-content">
              <p>{message.text}</p>
              <span className="message-time">{formatTime(message.timestamp)}</span>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="message bot">
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask me about creating invoices..."
        />
        <button onClick={handleSend} disabled={!inputValue.trim()}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <line x1="22" y1="2" x2="11" y2="13" strokeWidth="2"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2" strokeWidth="2"/>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;
