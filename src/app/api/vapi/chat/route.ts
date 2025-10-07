import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';

interface VapiChatResponse {
  id: string;
  assistantId: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
  output: Array<{
    role: 'assistant';
    content: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export async function POST(request: NextRequest) {
  try {
    // Verify user is authenticated
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized - Please sign in' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { message, previousChatId } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const vapiApiKey = process.env.VAPI_PRIVATE_KEY;
    const assistantId = process.env.VAPI_ASSISTANT_ID;

    if (!vapiApiKey || !assistantId) {
      console.warn('⚠️ VAPI credentials not configured. Using echo response.');
      
      // Return a simple echo response in demo mode
      return NextResponse.json({
        message: `I received your message: "${message}". Please configure VAPI_PRIVATE_KEY and VAPI_ASSISTANT_ID in .env.local for AI responses.`,
        chatId: `demo_${Date.now()}`,
        userId: userId,
        timestamp: new Date().toISOString(),
      });
    }

    // Prepare VAPI chat request
    const vapiRequestBody: Record<string, unknown> = {
      assistantId: assistantId,
      input: message,
    };

    // Include previousChatId if this is a continuing conversation
    if (previousChatId && previousChatId !== 'initial') {
      vapiRequestBody.previousChatId = previousChatId;
    }

    // Call VAPI Chat API
    const response = await fetch('https://api.vapi.ai/chat', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${vapiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(vapiRequestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('VAPI API error:', response.status, errorText);
      throw new Error(`VAPI API error: ${response.status}`);
    }

    const chatResponse: VapiChatResponse = await response.json();

    // Extract the assistant's response
    const assistantMessage = chatResponse.output[0]?.content || 'Sorry, I could not generate a response.';

    return NextResponse.json({
      message: assistantMessage,
      chatId: chatResponse.id,
      userId: userId,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error in VAPI chat route:', error);
    
    // Provide helpful error message
    if (error instanceof Error) {
      if (error.message.includes('401') || error.message.includes('403')) {
        return NextResponse.json(
          { error: 'Invalid VAPI API key. Please check your configuration.' },
          { status: 500 }
        );
      }
      if (error.message.includes('404')) {
        return NextResponse.json(
          { error: 'Assistant not found. Please check your VAPI_ASSISTANT_ID.' },
          { status: 500 }
        );
      }
    }
    
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    );
  }
}
