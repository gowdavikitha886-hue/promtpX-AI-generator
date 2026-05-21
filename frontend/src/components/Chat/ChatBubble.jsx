import { motion } from 'framer-motion';
import { HiClipboardCopy, HiRefresh } from 'react-icons/hi';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { copyToClipboard } from '../../utils/helpers';
import { useToast } from '../common/Toast';

export default function ChatBubble({ message, onRegenerate }) {
  const { toast } = useToast();
  const isUser = message.role === 'user';

  const handleCopy = () => {
    copyToClipboard(message.content);
    toast('Copied to clipboard!', 'success');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
        isUser ? 'bg-primary-600 text-white' : 'gradient-primary text-white'
      }`}>
        {isUser ? 'U' : 'AI'}
      </div>

      <div className={`max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div className={`rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-primary-600/20 border border-primary-500/30 text-gray-200'
            : 'glass text-gray-200'
        }`}>
          <div className="prose prose-invert max-w-none prose-sm">
            <ReactMarkdown
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  if (!inline && match) {
                    return (
                      <SyntaxHighlighter style={oneDark} language={match[1]} PreTag="div" {...props}>
                        {String(children).replace(/\n$/, '')}
                      </SyntaxHighlighter>
                    );
                  }
                  return <code className="bg-white/10 px-1.5 py-0.5 rounded text-sm" {...props}>{children}</code>;
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        </div>

        <div className={`flex gap-1 mt-1 ${isUser ? 'hidden' : ''}`}>
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg hover:bg-white/5 text-gray-500 hover:text-primary-400 transition-all"
            title="Copy response"
          >
            <HiClipboardCopy size={14} />
          </button>
          {onRegenerate && (
            <button
              onClick={onRegenerate}
              className="p-1.5 rounded-lg hover:bg-white/5 text-gray-500 hover:text-primary-400 transition-all"
              title="Regenerate"
            >
              <HiRefresh size={14} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
