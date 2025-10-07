# Architecture Documentation

## System Overview

XeVoice is a Next.js-based AI voice assistant application with a client-server architecture designed for security and real-time voice interactions.

## Technology Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Framer Motion** - Animation library for smooth UI transitions
- **TailwindCSS** - Utility-first CSS framework

### Backend
- **Next.js API Routes** - Server-side endpoints
- **Clerk** - Authentication and user management
- **VAPI** - Voice AI platform for real-time conversations

## Architecture Pattern

### Security-First Design: Client → Server → VAPI

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   Browser   │────────▶│  Next.js API │────────▶│    VAPI     │
│   (Client)  │◀────────│   (Server)   │◀────────│  Platform   │
└─────────────┘         └──────────────┘         └─────────────┘
```

**Why this pattern?**
- ✅ API keys never exposed to client
- ✅ Secure server-side authentication
- ✅ Protected API endpoints
- ✅ Real-time WebSocket connections

### Authentication Flow

```
1. User visits app
2. Clerk middleware checks authentication
3. If not authenticated → redirect to /sign-in
4. If authenticated → access granted
5. All API calls include user context
```

## Project Structure

```
xevoice/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── vapi/
│   │   │       ├── start/route.ts      # VAPI initialization endpoint
│   │   │       └── chat/route.ts       # VAPI chat endpoint
│   │   ├── chat/
│   │   │   └── page.tsx                # Chat interface page
│   │   ├── sign-in/
│   │   │   └── [[...sign-in]]/page.tsx # Clerk sign-in page
│   │   ├── sign-up/
│   │   │   └── [[...sign-up]]/page.tsx # Clerk sign-up page
│   │   ├── layout.tsx                  # Root layout with Clerk provider
│   │   ├── page.tsx                    # Main voice assistant page
│   │   └── globals.css                 # Global styles
│   ├── components/
│   │   └── VoiceAssistant.tsx          # Voice UI component
│   ├── types/
│   │   └── vapi.ts                     # TypeScript types for VAPI
│   └── middleware.ts                   # Clerk authentication middleware
├── public/                             # Static assets
├── .env.local                          # Environment variables (gitignored)
├── AGENTS.md                           # AI agent development guidelines
├── ARCHITECTURE.md                     # This file
└── README.md                           # Project documentation
```

## Component Architecture

### VoiceAssistant Component

The main voice interface component manages multiple states:

**State Machine:**
```
idle → connecting → listening ⇄ speaking → idle
                        ↓
                     error
```

**Key Features:**
- Real-time voice state management
- Animated UI transitions
- WebSocket connection handling
- Transcript display
- Error handling

**Animation States:**
- **Idle**: Microphone icon with floating animation
- **Connecting**: Rotating spinner with amber theme
- **Listening**: Animated sound bars with cyan theme
- **Speaking**: Dynamic waveform with purple theme
- **Error**: Alert icon with red theme

### Chat Interface

Text-based alternative to voice interface:

**Features:**
- Message history with timestamps
- Real-time assistant responses
- Conversation continuity via chatId
- Animated message bubbles
- Loading states

## API Endpoints

### `/api/vapi/start` (POST)

Initializes VAPI connection and returns credentials.

**Request:**
```typescript
POST /api/vapi/start
Headers: { Authorization: "Bearer <clerk_token>" }
```

**Response:**
```typescript
{
  publicKey: string;      // VAPI public key for client
  assistantId: string;    // VAPI assistant ID
  userId: string;         // Clerk user ID
  warning?: string;       // Optional warning if demo mode
}
```

**Security:**
- ✅ Requires Clerk authentication
- ✅ Private key stays server-side
- ✅ Returns only public key to client

### `/api/vapi/chat` (POST)

Sends chat messages to VAPI assistant.

**Request:**
```typescript
POST /api/vapi/chat
Headers: { 
  Authorization: "Bearer <clerk_token>",
  Content-Type: "application/json"
}
Body: {
  message: string;         // User message
  previousChatId?: string; // Optional for conversation continuity
}
```

**Response:**
```typescript
{
  message: string;   // Assistant response
  chatId: string;    // Conversation ID for continuity
}
```

## Authentication & Security

### Clerk Integration

**Middleware Configuration:**
```typescript
// src/middleware.ts
export default clerkMiddleware();

// Protected routes (all except sign-in/sign-up)
```

**Protected API Routes:**
```typescript
import { auth } from '@clerk/nextjs/server';

const { userId } = await auth();
if (!userId) {
  return new Response('Unauthorized', { status: 401 });
}
```

### Environment Variables

**Required:**
```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Optional (app works in demo mode without these)
VAPI_ASSISTANT_ID=...
NEXT_PUBLIC_VAPI_PUBLIC_KEY=...
```

**Security Best Practices:**
- ❌ Never commit `.env.local` to git
- ✅ Use server-side API routes for sensitive operations
- ✅ Validate all user inputs
- ✅ Use Clerk's built-in CSRF protection

## State Management

### Voice State Flow

```typescript
type VoiceState = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';
```

**Transitions:**
1. **idle → connecting**: User clicks orb
2. **connecting → listening**: VAPI connection established
3. **listening → speaking**: User stops talking, assistant responds
4. **speaking → listening**: Assistant finishes, ready for input
5. **any → idle**: User ends conversation
6. **any → error**: Connection/API error occurs

### Chat State Flow

**Message Management:**
- Messages stored in component state
- Each message has: id, role, content, timestamp
- chatId maintained for conversation continuity
- Loading state during API calls

## Performance Optimizations

### Animation Performance

**Techniques Used:**
- `useMemo` for particle generation (prevents SSR hydration errors)
- Hardware-accelerated transforms (translateX, translateY, scale)
- Framer Motion's optimized animation engine
- 60fps animations with `will-change` CSS

**Particle System:**
```typescript
const particles = useMemo(() => {
  return [...Array(20)].map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    duration: 3 + Math.random() * 2,
    delay: Math.random() * 2,
  }));
}, []);
```

### Bundle Size

- Code splitting via Next.js App Router
- Dynamic imports for heavy components
- Tree shaking for unused code
- CSS purging via TailwindCSS

## Design System

### Color Palette

**Primary States:**
- Idle: Slate/Gray tones
- Listening: Cyan/Blue tones (subtle: 10-25% opacity)
- Speaking: Purple/Fuchsia tones (subtle: 10-25% opacity)
- Error: Red tones

**Animation Guidelines:**
- Smooth transitions: 0.15s - 0.5s
- Floating effects: 3-4s cycles
- Particle animations: 3-5s with staggered delays
- Rotation effects: Smooth easing with counter-rotation for icons

### Responsive Design

**Breakpoints:**
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

**Adaptive Elements:**
- Message bubbles: 60-75% max-width
- Chat container: Full width with content constraints
- Navigation bar: Full width
- Voice orb: Scales with viewport

## Error Handling

### Demo Mode

When VAPI credentials are not configured:
- ✅ App runs in demo mode
- ✅ UI fully functional
- ⚠️ Voice features disabled
- 📝 Console warnings guide setup

### Error States

**Types:**
1. **Network Errors**: Connection failures
2. **Authentication Errors**: Invalid credentials
3. **API Errors**: VAPI service issues
4. **Permission Errors**: Microphone access denied

**User Feedback:**
- Visual: Error state with red theme
- Console: Detailed error logs
- UI Messages: User-friendly error descriptions

## Deployment Considerations

### Environment Setup

**Development:**
```bash
npm run dev
```

**Production Build:**
```bash
npm run build
npm start
```

### Environment Variables

Ensure all required variables are set:
- Clerk keys (required)
- VAPI keys (optional for demo mode)

### Hosting Recommendations

**Vercel (Recommended):**
- Native Next.js support
- Automatic deployments
- Environment variable management
- Edge network for low latency

**Alternatives:**
- AWS Amplify
- Netlify
- Docker deployment (Dockerfile included)

## Future Enhancements

### Planned Features
- [ ] Conversation history storage
- [ ] Voice customization options
- [ ] Multi-language support
- [ ] Organization/team support
- [ ] Analytics dashboard
- [ ] Custom assistant training

### Scalability Considerations
- Database integration for message history
- Redis for session management
- CDN for static assets
- Load balancing for API routes
- WebSocket scaling for concurrent users

## Development Guidelines

### Code Standards
- TypeScript strict mode
- ESLint configuration
- Prettier formatting
- Component-based architecture
- Type safety for all API calls

### Testing Strategy
- Unit tests for utilities
- Integration tests for API routes
- E2E tests for critical flows
- Browser compatibility testing

### Git Workflow
- Feature branches
- Pull request reviews
- Semantic commit messages
- Automated deployments on merge

---

For development guidelines and AI agent instructions, see [AGENTS.md](./AGENTS.md).

For setup and getting started, see [README.md](./README.md).
