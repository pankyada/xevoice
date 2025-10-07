# Assistant - AI Voice & Chat Interface

A modern AI assistant application with voice and chat interfaces, powered by VAPI and secured with Clerk authentication.

## ✨ Features

- 🎙️ **Real-time Voice Interaction** - Natural conversations with AI
- 💬 **Chat Interface** - Text-based alternative to voice
- 🎨 **Beautiful UI/UX** - Smooth animations and modern design
- 🔒 **Secure Authentication** - Clerk-powered user management
- 🏗️ **Server-Side Security** - API keys never exposed to client
- 📱 **Responsive Design** - Works on all devices

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Clerk account ([clerk.com](https://clerk.com))
- VAPI account ([vapi.ai](https://vapi.ai)) - *Optional for demo mode*

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   
   Copy the example file:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Add your credentials to `.env.local`:
   ```env
   # Required - Clerk Authentication
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   
   # Optional - VAPI Voice Features (app works without these)
   VAPI_ASSISTANT_ID=...
   NEXT_PUBLIC_VAPI_PUBLIC_KEY=...
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔧 Configuration

### Get Clerk Credentials

1. Sign up at [clerk.com](https://clerk.com)
2. Create a new application
3. Copy your keys from **API Keys** section

### Get VAPI Credentials (Optional)

1. Sign up at [vapi.ai](https://vapi.ai)
2. Create an assistant
3. Copy Assistant ID and Public Key from dashboard

**Note:** The app works in demo mode without VAPI credentials. Voice features will be disabled but all UI components work perfectly.

## 🎯 How to Use

### Voice Mode
1. Click the center orb to start
2. Grant microphone permissions
3. Speak naturally when listening (cyan bars)
4. Listen to response when speaking (purple waveform)
5. Click "End Conversation" to stop

### Chat Mode
1. Click "Chat Mode" button in top-right
2. Type your message in the input field
3. Press Enter or click send
4. View conversation history

## 📁 Project Structure

```
src/
├── app/
│   ├── api/vapi/          # Server-side API endpoints
│   ├── chat/              # Chat interface page
│   ├── sign-in/           # Clerk sign-in page
│   ├── sign-up/           # Clerk sign-up page
│   └── page.tsx           # Main voice assistant page
├── components/
│   └── VoiceAssistant.tsx # Voice UI component
└── middleware.ts          # Clerk authentication middleware
```

## 🛠️ Tech Stack

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type safety
- **Clerk** - Authentication & user management
- **VAPI** - Voice AI platform
- **Framer Motion** - Animations
- **TailwindCSS** - Styling

## 📖 Documentation

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - System architecture and technical details
- **[AGENTS.md](./AGENTS.md)** - AI agent development guidelines

## 🔐 Security

- All API keys handled server-side
- Clerk middleware protects all routes
- Authentication required for API access
- Environment variables for sensitive data

## 🚢 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

The app includes a `Dockerfile` and can be deployed to:
- AWS Amplify
- Netlify
- Docker containers
- Any Node.js hosting

## 🐛 Troubleshooting

### Authentication Issues
- Verify Clerk keys are set in `.env.local`
- Restart dev server after adding environment variables
- Clear browser cookies and try again

### Voice Features Not Working
- Check microphone permissions in browser
- Verify VAPI credentials are correct
- Check browser console for detailed errors
- Try in a supported browser (Chrome, Edge, Safari)

### Demo Mode Warnings
If you see "VAPI credentials not configured":
- This is normal without VAPI setup
- UI and chat features work fine
- Voice features are disabled
- Add VAPI credentials when ready for voice

## 🤝 Contributing

Contributions welcome! Please read contribution guidelines before submitting PRs.

## 📄 License

MIT

## 🔗 Links

- [VAPI Documentation](https://docs.vapi.ai)
- [Clerk Documentation](https://clerk.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Framer Motion](https://www.framer.com/motion/)

---

Built with ❤️ using Next.js and modern web technologies
