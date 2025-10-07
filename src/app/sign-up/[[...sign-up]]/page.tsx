import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-cyan-600 via-fuchsia-600 to-purple-600 bg-clip-text text-transparent mb-3">
            XeVoice
          </h1>
          <p className="text-slate-600 text-lg">Create your account to get started.</p>
        </div>
        
        <SignUp 
          appearance={{
            elements: {
              rootBox: "mx-auto",
              card: "shadow-2xl border border-slate-200/50 backdrop-blur-sm",
              headerTitle: "text-2xl",
              headerSubtitle: "text-slate-600",
              socialButtonsBlockButton: "border-slate-200 hover:border-slate-300 transition-all",
              formButtonPrimary: "bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 transition-all",
              footerActionLink: "text-cyan-600 hover:text-cyan-700",
            }
          }}
        />
      </div>
    </div>
  );
}
