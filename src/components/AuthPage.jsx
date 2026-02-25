import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, ArrowRight, AlertTriangle, KeyRound } from 'lucide-react';
import api from '../config/api';

const AuthPage = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [useOtp, setUseOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  
  const [formData, setFormData] = useState({ name: '', email: '', password: '', otp: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSuccess = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('userInfo', JSON.stringify(data));
    if (onLogin) onLogin(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      if (useOtp) {
        if (!otpSent) {
          await api.post('/auth/send-otp', { email: formData.email });
          setOtpSent(true);
        } else {
          const { data } = await api.post('/auth/verify-otp', { email: formData.email, otp: formData.otp });
          handleSuccess(data);
        }
      } else {
        const endpoint = isLogin ? '/auth/login' : '/auth/register';
        const payload = isLogin ? { email: formData.email, password: formData.password } : formData;
        const { data } = await api.post(endpoint, payload);
        handleSuccess(data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (res) => {
    setIsLoading(true);
    try {
      const { data } = await api.post('/auth/google', { token: res.credential });
      handleSuccess(data);
    } catch (err) { setError("Google Login Failed"); } 
    finally { setIsLoading(false); }
  };

  // Refined, smoother animation curves
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, y: 0, 
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.05 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden font-sans bg-[#FAFAFA] selection:bg-zinc-200">
      
      {/* Subtle Ambient Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none flex items-center justify-center">
        <motion.div animate={{ opacity: [0.5, 0.8, 0.5] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }} className="absolute w-[800px] h-[800px] bg-zinc-200/40 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        variants={containerVariants} initial="hidden" animate="visible"
        className="w-full max-w-md bg-white rounded-[24px] shadow-[0_8px_40px_rgba(0,0,0,0.04)] border border-zinc-200 overflow-hidden z-10 relative"
      >
        <div className="pt-10 pb-4 flex flex-col items-center justify-center relative">
           <motion.div 
             initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, ease: "easeOut" }}
             className="z-10 relative"
           >
             {useOtp ? (
                <div className="w-16 h-16 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center justify-center shadow-sm">
                  <KeyRound className="text-zinc-900 w-7 h-7" />
                </div>
             ) : (
                /* Text-based Logo Replacement */
                <div className="h-16 flex items-center justify-center">
                  <h1 className="text-4xl font-extrabold tracking-tighter text-zinc-900 select-none">
                    <span className="text-amber-400">job</span>Track
                  </h1>
                </div>
             )}
           </motion.div>
        </div>
        
        <div className="px-8 pb-10 sm:px-10">
          <motion.div variants={itemVariants} className="text-center mb-8">
            <motion.h2 layout className="text-2xl font-bold text-zinc-900 tracking-tight">
              {useOtp ? (otpSent ? 'Enter verification code' : 'Sign in without password') : (isLogin ? 'Welcome back' : 'Create an account')}
            </motion.h2>
            <motion.p layout className="text-zinc-500 text-sm mt-2 font-medium">
              {useOtp 
                ? (otpSent ? `Sent securely to ${formData.email}` : 'Quick and secure access via email') 
                : (isLogin ? 'Enter your details to access your workspace' : 'Begin tracking your career journey')}
            </motion.p>
          </motion.div>
          
          <AnimatePresence mode="popLayout">
            {error && (
              <motion.div initial={{ opacity: 0, y: -10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm font-semibold">
                <AlertTriangle size={16} className="shrink-0" /> {error}
              </motion.div>
            )}
          </AnimatePresence>
          
          <motion.form variants={itemVariants} onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="popLayout">
              {!isLogin && !useOtp && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="relative group">
                  <User className="absolute left-4 top-3.5 text-zinc-400 w-5 h-5 transition-colors group-focus-within:text-zinc-900" />
                  <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full pl-12 pr-4 py-3.5 bg-transparent border border-zinc-200 hover:border-zinc-300 focus:border-zinc-900 rounded-xl text-sm outline-none transition-all font-semibold text-zinc-900 placeholder:text-zinc-400 focus:ring-4 focus:ring-zinc-900/5" placeholder="Full Name" required />
                </motion.div>
              )}
              
              {(!useOtp || !otpSent) && (
                <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative group">
                  <Mail className="absolute left-4 top-3.5 text-zinc-400 w-5 h-5 transition-colors group-focus-within:text-zinc-900" />
                  <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full pl-12 pr-4 py-3.5 bg-transparent border border-zinc-200 hover:border-zinc-300 focus:border-zinc-900 rounded-xl text-sm outline-none transition-all font-semibold text-zinc-900 placeholder:text-zinc-400 focus:ring-4 focus:ring-zinc-900/5" placeholder="Email Address" required />
                </motion.div>
              )}

              {!useOtp && (
                <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative group">
                  <Lock className="absolute left-4 top-3.5 text-zinc-400 w-5 h-5 transition-colors group-focus-within:text-zinc-900" />
                  <input type="password" name="password" value={formData.password} onChange={handleChange} className="w-full pl-12 pr-4 py-3.5 bg-transparent border border-zinc-200 hover:border-zinc-300 focus:border-zinc-900 rounded-xl text-sm outline-none transition-all font-semibold text-zinc-900 placeholder:text-zinc-400 focus:ring-4 focus:ring-zinc-900/5" placeholder="Password" required />
                </motion.div>
              )}

              {useOtp && otpSent && (
                 <motion.div initial={{ opacity: 0, height: 0, y: 10 }} animate={{ opacity: 1, height: 'auto', y: 0 }} exit={{ opacity: 0, height: 0 }} className="relative group">
                   <KeyRound className="absolute left-4 top-3.5 text-zinc-400 w-5 h-5 transition-colors group-focus-within:text-zinc-900" />
                   <input type="text" name="otp" value={formData.otp} onChange={handleChange} className="w-full pl-12 pr-4 py-3.5 bg-zinc-50 border border-zinc-200 focus:border-zinc-900 rounded-xl text-lg outline-none transition-all tracking-[0.5em] font-bold text-center text-zinc-900 placeholder:text-zinc-300 focus:ring-4 focus:ring-zinc-900/5" placeholder="••••••" maxLength={6} required />
                 </motion.div>
              )}
            </AnimatePresence>

            <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} type="submit" disabled={isLoading} className="w-full py-3.5 bg-zinc-900 text-white rounded-xl font-bold text-sm shadow-[0_4px_10px_rgba(0,0,0,0.1)] hover:shadow-[0_6px_15px_rgba(0,0,0,0.15)] hover:bg-black transition-all duration-300 flex items-center justify-center gap-2 mt-4 disabled:opacity-70 disabled:hover:scale-100 disabled:hover:shadow-[0_4px_10px_rgba(0,0,0,0.1)]">
              {isLoading ? 'Processing...' : (useOtp ? (otpSent ? 'Verify' : 'Send Code') : (isLogin ? 'Sign In' : 'Create Account'))} {!isLoading && <ArrowRight size={16} className="text-white" />}
            </motion.button>
          </motion.form>
          
          <motion.div variants={itemVariants} className="mt-6 flex justify-between items-center text-sm font-bold text-zinc-500 px-1">
             <button type="button" onClick={() => { setUseOtp(!useOtp); setOtpSent(false); setError(null); }} className="hover:text-zinc-900 transition-colors">
               {useOtp ? 'Use password instead' : 'Sign in with OTP'}
             </button>
             {!useOtp && (
               <button type="button" onClick={() => { setIsLogin(!isLogin); setError(null); }} className="hover:text-zinc-900 transition-colors">
                 {isLogin ? 'Create an account' : 'Sign in instead'}
               </button>
             )}
          </motion.div>

          <motion.div variants={itemVariants} className="my-7 flex items-center gap-4">
            <div className="h-px bg-zinc-200 flex-1"></div>
            <span className="text-xs text-zinc-400 uppercase tracking-widest font-bold">Or</span>
            <div className="h-px bg-zinc-200 flex-1"></div>
          </motion.div>

          <motion.div variants={itemVariants} className="flex justify-center transition-transform duration-300 hover:scale-[1.01]">
            <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setError("Google Login Failed")} theme="outline" size="large" shape="rectangular" width="100%" />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthPage;