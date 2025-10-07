# Agent Instructions: XeVoice Development

## Project Overview
XeVoice is a cutting-edge voice assistant application with emphasis on futuristic UI/UX and seamless voice interactions.

## Core Requirements

### 1. VAPI Integration
- **Use VAPI API exclusively** for voice assistant functionality
- An assistant is already configured on the VAPI platform
- Integrate with existing VAPI assistant (obtain credentials from project owner)

### 2. Primary Interface: Futuristic Voice Assistant
- **Main feature**: Voice-first interaction
- **Visual requirements**:
  - Stunning, futuristic design aesthetic
  - Dynamic animations when assistant is listening
  - Engaging animations when assistant is speaking
  - Smooth state transitions (idle → listening → speaking)
- **Tech considerations**: Use modern animation libraries (Framer Motion, React Spring, or GSAP)

### 3. Architecture: API Security Pattern
- **CRITICAL**: All VAPI API calls must be made from Next.js server-side only
- **Client → Server → VAPI** flow mandatory
- Never expose VAPI API keys to the client
- Use Next.js API routes or Server Actions for all VAPI communication

### 4. Secondary Interface: Chat UI
- Separate page with clean chat interface
- Connect to VAPI API for text-based interactions
- Maintain consistent branding with voice interface
- Follow the same server-side API pattern

### 5. User Experience (UX) Standards
- **WOW factors are mandatory** across all interfaces
- Focus on:
  - Delightful micro-interactions
  - Smooth, performant animations (60fps)
  - Intuitive user flows
  - Responsive design (mobile-first)
  - Accessible interactions (ARIA labels, keyboard nav)
- Every interaction should feel polished and premium

### 6. Authentication
- **Use Clerk** for all authentication needs
- Implement user authentication before accessing voice/chat features
- Leverage Clerk's Next.js integration
- Secure API routes with Clerk middleware

## Technical Stack
- **Framework**: Next.js (TypeScript)
- **Voice API**: VAPI
- **Authentication**: Clerk
- **Styling**: TailwindCSS (inferred from project structure)
- **Animation**: Choose appropriate library for futuristic effects

## Development Checklist
- [ ] Set up Clerk authentication
- [ ] Create Next.js API routes for VAPI integration
- [ ] Build futuristic voice interface with animations
- [ ] Implement chat interface page
- [ ] Add wow-factor animations and interactions
- [ ] Ensure all API calls are server-side only
- [ ] Test user flows end-to-end
- [ ] Optimize performance and animations

## Non-Negotiables
1. ❌ No client-side VAPI API calls
2. ✅ Server-side API pattern only
3. ✅ Exceptional UX with wow factors
4. ✅ Clerk for auth, VAPI for voice
