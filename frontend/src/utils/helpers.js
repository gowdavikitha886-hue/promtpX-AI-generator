export const formatDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const truncate = (str, len = 50) => {
  if (!str) return '';
  return str.length > len ? str.substring(0, len) + '...' : str;
};

export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  }
};

export const downloadPDF = (html, title) => {
  const printWindow = window.open('', '_blank');
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 500);
};

export const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

export const templates = [
  {
    id: 'coding',
    title: 'Coding',
    description: 'Generate code, debug, refactor',
    icon: '💻',
    color: '#6366f1',
    prompts: [
      'Write a Python function to...',
      'Debug this code: ...',
      'Explain how this algorithm works: ...',
      'Create a REST API endpoint for...',
    ],
  },
  {
    id: 'marketing',
    title: 'Marketing',
    description: 'Campaign ideas, copywriting, strategy',
    icon: '📢',
    color: '#f59e0b',
    prompts: [
      'Write a social media ad for...',
      'Create an email marketing campaign for...',
      'Suggest SEO keywords for...',
      'Write a product description for...',
    ],
  },
  {
    id: 'startup',
    title: 'Startup Ideas',
    description: 'Validate, pitch, business plans',
    icon: '🚀',
    color: '#10b981',
    prompts: [
      'Generate startup ideas in...',
      'Create a lean canvas for...',
      'Write a pitch deck outline for...',
      'Analyze competitors in...',
    ],
  },
  {
    id: 'resume',
    title: 'Resume Builder',
    description: 'Resume, cover letter, LinkedIn',
    icon: '📄',
    color: '#8b5cf6',
    prompts: [
      'Write a professional summary for...',
      'Improve this resume bullet point: ...',
      'Write a cover letter for...',
      'Create a LinkedIn headline for...',
    ],
  },
  {
    id: 'research',
    title: 'Research',
    description: 'Papers, analysis, citations',
    icon: '🔬',
    color: '#06b6d4',
    prompts: [
      'Summarize this research topic: ...',
      'Write an abstract about...',
      'Generate research questions about...',
      'Create a literature review outline for...',
    ],
  },
  {
    id: 'hackathon',
    title: 'Hackathon Ideas',
    description: 'Project ideas, team formation',
    icon: '🏆',
    color: '#f43f5e',
    prompts: [
      'Generate hackathon project ideas for...',
      'Create a tech stack proposal for...',
      'Write a project README for...',
      'Design a UI/UX plan for...',
    ],
  },
  {
    id: 'image',
    title: 'AI Image Prompts',
    description: 'DALL-E, Midjourney, Stable Diffusion',
    icon: '🎨',
    color: '#ec4899',
    prompts: [
      'A futuristic cityscape with...',
      'A portrait of... in the style of...',
      'An abstract representation of...',
      'A fantasy landscape featuring...',
    ],
  },
  {
    id: 'social',
    title: 'Social Media',
    description: 'Content calendar, posts, hashtags',
    icon: '📱',
    color: '#3b82f6',
    prompts: [
      'Write a viral Twitter thread about...',
      'Create an Instagram caption for...',
      'Generate a content calendar for...',
      'Write a LinkedIn post about...',
    ],
  },
];

export const promptSuggestions = [
  'Explain quantum computing simply',
  'Write a poem about AI',
  'Create a marketing plan',
  'Debug my JavaScript code',
  'Design a database schema',
  'Write a bedtime story',
  'Explain blockchain technology',
  'Create a workout plan',
];
