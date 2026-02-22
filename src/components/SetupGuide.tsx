import { motion } from 'motion/react';
import { ShieldAlert, ExternalLink, Copy, Check } from 'lucide-react';
import { useState } from 'react';

export default function SetupGuide() {
  const [copied, setCopied] = useState<string | null>(null);

  const envVars = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID'
  ];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
      >
        <div className="bg-amber-50 border-b border-amber-100 p-6 flex items-start gap-4">
          <div className="p-3 bg-amber-100 rounded-xl text-amber-600">
            <ShieldAlert size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Firebase Configuration Required</h1>
            <p className="text-slate-600 text-sm mt-1">
              To use the Infinigent IT Ticket System, you need to connect your own Firebase project.
            </p>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <section>
            <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4">Step 1: Create a Firebase Project</h2>
            <p className="text-slate-600 text-sm mb-4">
              Go to the <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline inline-flex items-center gap-1">Firebase Console <ExternalLink size={14} /></a> and create a new project. Enable <b>Authentication</b> (Email/Password) and <b>Cloud Firestore</b>.
            </p>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4">Step 2: Add Environment Variables</h2>
            <p className="text-slate-600 text-sm mb-4">
              In your Firebase Project Settings, find your Web App configuration and add these variables to the <b>Secrets</b> panel in AI Studio:
            </p>
            
            <div className="grid grid-cols-1 gap-2">
              {envVars.map((v) => (
                <div key={v} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 group">
                  <code className="text-xs font-mono text-slate-700">{v}</code>
                  <button 
                    onClick={() => copyToClipboard(v)}
                    className="text-slate-400 hover:text-indigo-600 transition-colors"
                  >
                    {copied === v ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <div className="pt-4 border-t border-slate-100">
            <p className="text-xs text-slate-400 text-center">
              After adding the secrets, the application will automatically refresh and connect.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
