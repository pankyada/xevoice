import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    // Verify user is authenticated
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized - Please sign in' },
        { status: 401 }
      );
    }

    const assistantId = process.env.VAPI_ASSISTANT_ID;
    const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;

    // For development: Allow missing credentials with a warning
    if (!assistantId || !publicKey) {
      console.warn('⚠️  VAPI credentials not configured. Please add them to .env.local');
      console.warn('   Required: VAPI_ASSISTANT_ID and NEXT_PUBLIC_VAPI_PUBLIC_KEY');
      
      // Return demo/placeholder values for development
      return NextResponse.json({
        publicKey: publicKey || 'demo-public-key',
        assistantId: assistantId || 'demo-assistant-id',
        userId: userId,
        warning: 'VAPI credentials not configured. Using demo values.',
      });
    }

    // Return the public key and assistant ID for client-side connection
    return NextResponse.json({
      publicKey: publicKey,
      assistantId: assistantId,
      userId: userId,
    });
  } catch (error) {
    console.error('Error in VAPI start route:', error);
    return NextResponse.json(
      { error: 'Failed to initialize VAPI connection' },
      { status: 500 }
    );
  }
}
