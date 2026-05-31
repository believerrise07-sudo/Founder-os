import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Mail, ChevronRight, Sparkles, Building2, User, KeyRound } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthOverlayProps {
  onAuthComplete: (profile: Partial<UserProfile>) => void;
  defaultEmail: string;
}

export default function AuthOverlay({ onAuthComplete, defaultEmail }: AuthOverlayProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState(defaultEmail || '');
  const [password, setPassword] = useState('••••••••');
  const [fullName, setFullName] = useState('Productive Founder');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please provide a valid email address');
      return;
    }
    setLoading(true);
    setError('');

    setTimeout(() => {
      setLoading(false);
      onAuthComplete({
        email,
        fullName: isLogin ? (email.split('@')[0].toUpperCase() + ' FOUNDER') : fullName,
        avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80`
      });
    }, 1200);
  };

  const handleGoogleSignIn = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onAuthComplete({
        email: email || 'google.founder@gmail.com',
        fullName: 'Google Authenticated Founder',
        avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80`
      });
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#070709] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.18),rgba(255,255,255,0))] flex flex-col items-center justify-center p-6 select-none relative overflow-hidden">
      
      {/* Background visual details */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[500px] h-[1px] bg-gradient-to-r from-transparent via-neutral-800 to-transparent" />
      <div className="absolute -top-[200px] left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        
        {/* Core Header Logo / Meta */}
        <div className="flex flex-col items-center mb-8">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="w-14 h-14 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center mb-4 shadow-xl shadow-black/40 relative group"
          >
            <div className="absolute inset-0 bg-indigo-500/20 rounded-2xl blur-lg opacity-45 group-hover:opacity-100 transition-opacity" />
            <Building2 className="w-7 h-7 text-indigo-400 relative z-10" />
          </motion.div>
          
          <motion.h1 
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="text-3xl font-sans font-bold tracking-tight text-white mb-2"
          >
            Founder<span className="text-indigo-400">OS</span>
          </motion.h1>
          
          <motion.p 
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-neutral-400 text-sm text-center font-sans tracking-wide max-w-xs"
          >
            The elite personal execution command center for entrepreneurs.
          </motion.p>
        </div>

        {/* Authentication Form Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="bg-neutral-900/60 backdrop-blur-xl border border-neutral-800/80 rounded-2xl p-8 shadow-2xl shadow-black/80 relative"
          id="auth-card"
        >
          {error && (
            <div className="mb-4 text-xs font-mono text-red-400 bg-red-950/40 border border-red-900/50 p-3 rounded-lg flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  key="fullName"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-1.5"
                >
                  <label className="text-xs font-mono text-neutral-400 tracking-wider uppercase block">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                    <input 
                      type="text" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-neutral-950/80 border border-neutral-800 rounded-lg py-2 pl-10 pr-4 text-white text-sm focus:border-indigo-500/80 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all font-sans"
                      placeholder="e.g. Marc Andreessen"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-neutral-400 tracking-wider uppercase block">Corporate Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-neutral-950/80 border border-neutral-800 rounded-lg py-2 pl-10 pr-4 text-white text-sm focus:border-indigo-500/80 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all font-sans"
                  placeholder="name@build.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-mono text-neutral-400 tracking-wider uppercase block">Password</label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-neutral-950/80 border border-neutral-800 rounded-lg py-2 pl-10 pr-4 text-neutral-400 text-sm focus:border-indigo-500/80 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all font-sans"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-sans text-sm font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-indigo-500/20 active:scale-98 transition-all duration-200 mt-6 cursor-pointer"
              id="submit-auth-btn"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Synchronizing Credentials...
                </>
              ) : (
                <>
                  {isLogin ? 'Initialize Command Center' : 'Create Founder Profile'}
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Social Sign-in option */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-800/85"></div>
            </div>
            <div className="relative flex justify-center text-xs font-mono uppercase">
              <span className="bg-[#121216] px-3 text-neutral-500">Secure SSO Tunnel</span>
            </div>
          </div>

          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full bg-neutral-950 border border-neutral-800 hover:border-neutral-700 text-neutral-200 text-sm py-2 px-4 rounded-lg flex items-center justify-center gap-3 transition-colors cursor-pointer hover:bg-neutral-900"
            id="google-sso-btn"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22l.81-.63z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1C7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            Continue with Google Session
          </button>

          {/* Quick Info & Demo Bypass */}
          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-xs font-mono text-indigo-400 hover:text-indigo-300 transition-colors focus:outline-none"
            >
              {isLogin ? "Need a new security clearance? Create Profile" : "Existing key? Enter Founder Login"}
            </button>
          </div>
        </motion.div>

        {/* Footer info showing environmental details */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ delay: 0.6, duration: 1 }}
          className="text-center mt-8 text-[10px] font-mono text-neutral-500 uppercase tracking-widest space-y-1"
        >
          <div>SECURE TRANSMISSION SEC256K1</div>
          <div className="flex justify-center items-center gap-1.5 text-indigo-500/65">
            <Sparkles className="w-3 h-3 animate-pulse" />
            <span>AI ENGINE CONNECTED</span>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
