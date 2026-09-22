exports.handler = async (event) => {
  // CORS headers for all responses
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle preflight OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  const geminiApiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.AI_API_KEY;

  // Check if Gemini API key is configured
  if (!geminiApiKey) {
    console.error('GEMINI_API_KEY or AI_API_KEY environment variable is not set');
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ 
        error: 'Server configuration error: Gemini API key not set. Configure GEMINI_API_KEY or AI_API_KEY in Netlify environment variables.'
      })
    };
  }

  // Default model fallback (server-side)
  const DEFAULT_AI_MODEL = process.env.GEMINI_MODEL || process.env.AI_MODEL || 'gemini-2.5-flash-lite';
  // Default output token cap: 150 unless overridden by env AI_API_MAX_TOKENS or VITE_AI_API_MAX_TOKENS
  const DEFAULT_MAX_TOKENS = Number(process.env.AI_API_MAX_TOKENS || process.env.VITE_AI_API_MAX_TOKENS || 600);

  try {
  const requestBody = JSON.parse(event.body);
    if (!requestBody.model) {
      requestBody.model = DEFAULT_AI_MODEL;
    }
    
    // Ensure there is a system message; if client didn't send one, add a safe fallback
    const fallbackSystemPrompt = `You are a professional assistant for a candidate portfolio. Use only the supplied "Profile" and "Context passages"—do not invent facts. Always write in third person and refer to the candidate by name found in the profile or as "the candidate". For general questions, answer the domain question creatively and then add a short "How this applies to [candidate]:" mapping that links the answer to the candidate's skills/experience when possible. For candidate-specific questions, be concise, cite supporting context or profile blocks, and finish every response with "Confidence: Low/Medium/High". If information is missing, say exactly: "The available profile data doesn't mention that about the candidate."`;
  if (!Array.isArray(requestBody.messages)) {
      // Convert request body into a sensible message flow if caller provided a raw prompt
      const userContent = requestBody.prompt ?? requestBody.content ?? JSON.stringify(requestBody);
      requestBody.messages = [
        { role: 'system', content: fallbackSystemPrompt },
        { role: 'user', content: userContent }
      ];
    } else {
      const hasSystem = requestBody.messages.some((m) => m.role === 'system');
      if (!hasSystem) {
        requestBody.messages.unshift({ role: 'system', content: fallbackSystemPrompt });
      }
    }

    // Enforce max tokens cap
    const requestedMax = Number(requestBody.max_tokens ?? 0);
    if (!requestBody.max_tokens || Number.isNaN(requestedMax) || requestedMax > DEFAULT_MAX_TOKENS) {
      requestBody.max_tokens = DEFAULT_MAX_TOKENS;
    } else {
      requestBody.max_tokens = requestedMax;
    }

    const systemMessage = requestBody.messages.find((message) => message.role === 'system');
    const contents = requestBody.messages
      .filter((message) => message.role !== 'system')
      .map((message) => ({
        role: message.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(message.content ?? '') }]
      }));
    const geminiRequest = {
      contents,
      ...(systemMessage
        ? { systemInstruction: { parts: [{ text: String(systemMessage.content ?? '') }] } }
        : {}),
      generationConfig: {
        maxOutputTokens: requestBody.max_tokens,
        temperature: requestBody.temperature
      }
    };
    const apiUrl = process.env.GEMINI_API_URL || `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(DEFAULT_AI_MODEL)}:generateContent`;
    
    const response = await fetch(`${apiUrl}?key=${encodeURIComponent(geminiApiKey)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(geminiRequest)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('AI API error:', response.status, data);
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({ 
          error: data.error || data,
          message: `AI API returned ${response.status}`
        })
      };
    }

    const content = data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || '')
      .join('')
      .trim();
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        choices: [{ message: { role: 'assistant', content: content || '' } }]
      })
    };
  } catch (error) {
    console.error('Function error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
