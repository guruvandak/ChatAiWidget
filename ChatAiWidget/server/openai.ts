import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function generateChatbotResponse(
  userMessage: string,
  websiteContent: string,
  chatHistory: { message: string; response: string }[] = []
): Promise<{ response: string; responseTime: number }> {
  const startTime = Date.now();

  try {
    const systemPrompt = `You are a helpful customer support assistant for a website. Use the following website content to answer user questions accurately and helpfully. If you cannot find the answer in the provided content, politely say so and suggest contacting support.

Website Content:
${websiteContent}

Instructions:
- Be friendly and professional
- Provide accurate information based on the website content
- If the question is not related to the website content, politely redirect
- Keep responses concise but helpful
- Always respond in a conversational tone`;

    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt }
    ];

    // Add recent chat history for context (last 5 exchanges)
    const recentHistory = chatHistory.slice(-5);
    for (const exchange of recentHistory) {
      messages.push({ role: "user", content: exchange.message });
      messages.push({ role: "assistant", content: exchange.response });
    }

    // Add current user message
    messages.push({ role: "user", content: userMessage });

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages,
      max_tokens: 500,
    });

    const responseTime = Date.now() - startTime;
    const botResponse = response.choices[0].message.content || "I apologize, but I'm having trouble generating a response right now. Please try again.";

    return {
      response: botResponse,
      responseTime,
    };
  } catch (error) {
    console.error("OpenAI API error:", error);
    const responseTime = Date.now() - startTime;
    
    return {
      response: "I apologize, but I'm experiencing technical difficulties. Please try again later or contact our support team for assistance.",
      responseTime,
    };
  }
}

export async function generateEmbedCode(chatbot: {
  apiKey: string;
  theme: string;
  position: string;
  primaryColor?: string;
}): Promise<string> {
  const embedCode = `<!-- ChatBot Widget -->
<script>
  window.chatbotConfig = {
    apiKey: '${chatbot.apiKey}',
    theme: '${chatbot.theme}',
    position: '${chatbot.position}',
    primaryColor: '${chatbot.primaryColor || '#3b82f6'}'
  };
</script>
<script src="${process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}/widget.js"></script>`;

  return embedCode;
}
