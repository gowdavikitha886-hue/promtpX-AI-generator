import Groq from 'groq-sdk';
import OpenAI from 'openai';

let groqClientInstance = null;
let openaiClientInstance = null;

const getGroq = () => {
  if (!groqClientInstance && process.env.GROQ_API_KEY) {
    groqClientInstance = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  if (!groqClientInstance) throw new Error('GROQ_API_KEY not configured in .env');
  return groqClientInstance;
};

const getOpenAI = () => {
  if (!openaiClientInstance && process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your-openai-api-key-here') {
    openaiClientInstance = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClientInstance;
};

const getGeminiModel = () => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your-gemini-api-key-here') return null;
  return process.env.GEMINI_API_KEY;
};

const SYSTEM_PROMPTS = {
  generate: `You are a professional prompt engineer. Respond in valid JSON format:
{
  "title": "An engaging, creative title for this topic",
  "summary": "A comprehensive 2-3 sentence summary",
  "points": ["Array of 5-7 detailed bullet points"],
  "advancedPrompts": ["3-4 advanced prompt variations for power users"],
  "creativeSuggestions": ["3-4 unique creative angles or perspectives"]
}`,
  chat: `You are PromptX AI Assistant, a helpful, creative, and knowledgeable AI. Provide clear, well-structured responses. Use markdown formatting when helpful. Be concise but thorough.`,
};

async function generatePrompt(topic, provider = 'groq') {
  switch (provider) {
    case 'openai': {
      const client = getOpenAI();
      if (!client) throw new Error('OpenAI API key not configured');
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPTS.generate },
          { role: 'user', content: topic },
        ],
        response_format: { type: 'json_object' },
      });
      return JSON.parse(response.choices[0].message.content);
    }
    case 'gemini': {
      const apiKey = getGeminiModel();
      if (!apiKey) throw new Error('Gemini API key not configured');
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: `${SYSTEM_PROMPTS.generate}\n\nTopic: ${topic}` }],
          }],
        }),
      });
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(text);
    }
    default: {
      const client = getGroq();
      const response = await client.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: SYSTEM_PROMPTS.generate },
          { role: 'user', content: topic },
        ],
        response_format: { type: 'json_object' },
      });
      return JSON.parse(response.choices[0].message.content);
    }
  }
}

async function chatCompletion(messages, provider = 'groq') {
  switch (provider) {
    case 'openai': {
      const client = getOpenAI();
      if (!client) throw new Error('OpenAI API key not configured');
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPTS.chat },
          ...messages,
        ],
      });
      return response.choices[0].message.content;
    }
    case 'gemini': {
      const apiKey = getGeminiModel();
      if (!apiKey) throw new Error('Gemini API key not configured');
      const geminiMessages = messages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: SYSTEM_PROMPTS.chat }] }, ...geminiMessages],
        }),
      });
      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }
    default: {
      const client = getGroq();
      const response = await client.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: SYSTEM_PROMPTS.chat },
          ...messages,
        ],
      });
      return response.choices[0].message.content;
    }
  }
}

async function streamChat(messages, provider = 'groq') {
  if (provider === 'openai') {
    const client = getOpenAI();
    if (!client) throw new Error('OpenAI API key not configured');
    return client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: SYSTEM_PROMPTS.chat }, ...messages],
      stream: true,
    });
  }
  const client = getGroq();
  const response = await client.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [{ role: 'system', content: SYSTEM_PROMPTS.chat }, ...messages],
    stream: true,
  });
  return response;
}

async function generateImage(prompt, provider = 'openai') {
  if (provider === 'openai') {
    const client = getOpenAI();
    if (!client) throw new Error('OpenAI API key not configured');
    const response = await client.images.generate({
      model: 'dall-e-3',
      prompt,
      n: 1,
      size: '1024x1024',
    });
    return response.data[0].url;
  }
  throw new Error('Image generation requires OpenAI DALL-E');
}

async function enhancePrompt(prompt) {
  const client = getGroq();
  const response = await client.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [
      { role: 'system', content: 'You are an expert prompt engineer. Enhance the given image prompt to be more detailed, vivid, and effective for AI image generation. Return ONLY the enhanced prompt text, no explanation.' },
      { role: 'user', content: `Enhance this image prompt: ${prompt}` },
    ],
  });
  return response.choices[0].message.content;
}

export { generatePrompt, chatCompletion, streamChat, generateImage, enhancePrompt };
