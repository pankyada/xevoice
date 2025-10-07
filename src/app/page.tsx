import VoiceAssistant from '@/components/VoiceAssistant';
import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';

export default function Home() {
  return (
    <>
      {/* Top Right Navigation */}
      <div className="fixed top-6 right-6 z-50 flex items-center gap-3">
        {/* Chat Mode Button */}
        <Link href="/chat">
          <button className="flex items-center gap-2 px-5 py-3 rounded-full bg-white/60 backdrop-blur-xl border border-slate-300/60 hover:border-cyan-400/60 hover:bg-white/80 transition-all shadow-lg hover:shadow-xl hover:shadow-cyan-500/20 group">
            <svg 
              className="w-5 h-5 text-slate-600 group-hover:text-cyan-600 transition-colors" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" 
              />
            </svg>
            <span className="text-sm font-medium text-slate-700 group-hover:text-cyan-700 transition-colors">
              Chat Mode
            </span>
          </button>
        </Link>

        {/* User Profile Button */}
        <UserButton 
          afterSignOutUrl="/"
          appearance={{
            elements: {
              avatarBox: "w-12 h-12 ring-2 ring-white/20 ring-offset-2 ring-offset-transparent hover:ring-white/40 transition-all"
            }
          }}
        />
      </div>
      
      <VoiceAssistant />
    </>
  );
}
