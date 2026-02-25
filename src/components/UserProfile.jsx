import React, { useState, useMemo } from 'react';
import { 
  ArrowLeft, Save, Pencil, Settings, ChevronRight, 
  Shield, LogOut, Lock, X, AlertCircle, CheckCircle 
} from 'lucide-react';
import api from '../config/api';

const UserProfile = ({ user, jobs, onBack, onLogout }) => {
  const [displayName, setDisplayName] = useState(user.name || '');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Password Modal State
  const [isPassModalOpen, setIsPassModalOpen] = useState(false);
  const [passData, setPassData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passMessage, setPassMessage] = useState({ type: '', text: '' });

  const stats = useMemo(() => ({
    total: jobs.length,
    active: jobs.filter(j => ['Applied', 'Interviewing'].includes(j.status)).length,
    offers: jobs.filter(j => j.status === 'Offer Received').length,
    responseRate: jobs.length ? Math.round((jobs.filter(j => j.status !== 'Applied').length / jobs.length) * 100) : 0
  }), [jobs]);

  const handleUpdateProfile = async () => {
    if (!displayName.trim()) return; // Prevent empty names
    setIsSaving(true);
    
    try {
      // 1. Send new name to backend
      const { data } = await api.put('/auth/profile', { name: displayName });
      
      // 2. Update Local Storage so the app remembers the new name
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const updatedUserInfo = { ...userInfo, name: data.name };
      localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));

      setIsEditing(false);
      
      // 3. Refresh the page so the Header and Dashboard grab the new name
      // window.location.reload(); 
      
    } catch (error) {
      console.error("Failed to update profile", error);
      alert(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassMessage({ type: '', text: '' });

    if (passData.newPassword !== passData.confirmPassword) {
      setPassMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    try {
      await api.put('/auth/password', {
        currentPassword: passData.currentPassword,
        newPassword: passData.newPassword
      });
      setPassMessage({ type: 'success', text: 'Password updated successfully!' });
      setTimeout(() => {
        setIsPassModalOpen(false);
        setPassData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setPassMessage({ type: '', text: '' });
      }, 1500);
    } catch (error) {
      setPassMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update password' });
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#FAFAFA] h-full flex flex-col relative animate-in fade-in zoom-in-95 duration-200 selection:bg-zinc-200">
      
      {/* Change Password Modal */}
      {isPassModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.08)] border border-zinc-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
              <h3 className="font-bold text-zinc-900 flex items-center gap-2"><Lock size={18} className="text-zinc-900"/> Change Password</h3>
              <button onClick={() => setIsPassModalOpen(false)} className="text-zinc-400 hover:text-zinc-900 transition-colors bg-white hover:bg-zinc-100 p-1.5 rounded-full border border-zinc-200 shadow-sm"><X size={16}/></button>
            </div>
            <form onSubmit={handleChangePassword} className="p-6 space-y-4">
              {passMessage.text && (
                <div className={`p-3.5 rounded-xl text-sm flex items-center gap-2 font-semibold ${passMessage.type === 'error' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                  {passMessage.type === 'error' ? <AlertCircle size={18}/> : <CheckCircle size={18}/>}
                  {passMessage.text}
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Current Password</label>
                <input type="password" required className="w-full p-3 bg-transparent border border-zinc-200 hover:border-zinc-300 focus:border-zinc-900 rounded-xl text-sm outline-none transition-all font-semibold text-zinc-900 placeholder:text-zinc-400 focus:ring-4 focus:ring-zinc-900/5" 
                  value={passData.currentPassword} onChange={e => setPassData({...passData, currentPassword: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">New Password</label>
                <input type="password" required className="w-full p-3 bg-transparent border border-zinc-200 hover:border-zinc-300 focus:border-zinc-900 rounded-xl text-sm outline-none transition-all font-semibold text-zinc-900 placeholder:text-zinc-400 focus:ring-4 focus:ring-zinc-900/5" 
                  value={passData.newPassword} onChange={e => setPassData({...passData, newPassword: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Confirm New Password</label>
                <input type="password" required className="w-full p-3 bg-transparent border border-zinc-200 hover:border-zinc-300 focus:border-zinc-900 rounded-xl text-sm outline-none transition-all font-semibold text-zinc-900 placeholder:text-zinc-400 focus:ring-4 focus:ring-zinc-900/5" 
                  value={passData.confirmPassword} onChange={e => setPassData({...passData, confirmPassword: e.target.value})} />
              </div>
              <div className="pt-2">
                <button type="submit" className="w-full py-3.5 bg-zinc-900 text-white font-bold rounded-xl shadow-[0_4px_10px_rgba(0,0,0,0.1)] hover:shadow-[0_6px_15px_rgba(0,0,0,0.15)] hover:bg-black transition-all duration-300 active:scale-[0.98]">
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Profile Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-zinc-200 px-6 py-4 flex items-center gap-4 sticky top-0 z-20">
        <button onClick={onBack} className="p-2 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-full text-zinc-600 transition-all shadow-sm hover:shadow active:scale-95"><ArrowLeft size={18} /></button>
        <h1 className="text-xl font-extrabold text-zinc-900 tracking-tight">Account Profile</h1>
      </div>

      <div className="p-4 md:p-8 max-w-5xl mx-auto w-full space-y-8 pb-20">
        
        {/* Main Profile Card */}
        <div className="bg-white rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-zinc-200 overflow-hidden">
          
          {/* Sleek Dark Hero Banner */}
          <div className="h-32 bg-zinc-900 relative overflow-hidden flex items-center justify-center">
             <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
             <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
          </div>
          
          <div className="px-6 md:px-10 pb-10">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-12 mb-8">
              <div className="relative group">
                <div className="w-24 h-24 rounded-2xl bg-white p-1.5 shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-zinc-100">
                   {user.avatar ? (
                     <img src={user.avatar} alt="Profile" className="w-full h-full object-cover rounded-xl" />
                   ) : (
                     <div className="w-full h-full bg-zinc-50 border border-zinc-100 text-zinc-900 rounded-xl flex items-center justify-center font-extrabold text-3xl">
                       {displayName.charAt(0).toUpperCase()}
                     </div>
                   )}
                </div>
              </div>
              <div className="flex-1">
                {isEditing ? (
                   <div className="space-y-2 max-w-sm">
                     <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full p-2.5 text-lg font-bold border border-zinc-200 rounded-xl focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/5 outline-none transition-all text-zinc-900" placeholder="Display Name" />
                   </div>
                ) : (
                   <div>
                     <h2 className="text-2xl font-extrabold text-zinc-900 tracking-tight">{user.name}</h2>
                     <p className="text-zinc-500 font-medium mt-0.5">{user.email}</p>
                   </div>
                )}
              </div>
              <div className="flex gap-3">
                {isEditing ? (
                  <>
                    <button onClick={() => setIsEditing(false)} className="px-5 py-2.5 text-sm font-bold text-zinc-600 hover:bg-zinc-100 rounded-xl transition-colors">Cancel</button>
                    <button onClick={handleUpdateProfile} disabled={isSaving} className="px-5 py-2.5 text-sm font-bold bg-zinc-900 text-white hover:bg-black rounded-xl shadow-[0_4px_10px_rgba(0,0,0,0.1)] transition-all flex items-center gap-2 disabled:opacity-70 active:scale-95">
                      {isSaving ? 'Saving...' : <><Save size={16} /> Save Changes</>}
                    </button>
                  </>
                ) : (
                  <button onClick={() => setIsEditing(true)} className="px-5 py-2.5 text-sm font-bold bg-white border border-zinc-200 text-zinc-800 hover:bg-zinc-50 hover:border-zinc-300 rounded-xl shadow-sm transition-all flex items-center gap-2 active:scale-95">
                    <Pencil size={16} /> Edit Profile
                  </button>
                )}
              </div>
            </div>

            {/* Clean Statistics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-zinc-100">
               <div className="p-5 bg-white rounded-2xl border border-zinc-200 shadow-sm shadow-zinc-200/20">
                 <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Applications</p>
                 <p className="text-3xl font-extrabold text-zinc-900 tracking-tight">{stats.total}</p>
               </div>
               <div className="p-5 bg-white rounded-2xl border border-zinc-200 shadow-sm shadow-zinc-200/20">
                 <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Active</p>
                 <p className="text-3xl font-extrabold text-zinc-900 tracking-tight">{stats.active}</p>
               </div>
               <div className="p-5 bg-white rounded-2xl border border-zinc-200 shadow-sm shadow-zinc-200/20">
                 <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Offers</p>
                 <p className="text-3xl font-extrabold text-zinc-900 tracking-tight">{stats.offers}</p>
               </div>
               <div className="p-5 bg-white rounded-2xl border border-zinc-200 shadow-sm shadow-zinc-200/20">
                 <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Response Rate</p>
                 <p className="text-3xl font-extrabold text-zinc-900 tracking-tight">{stats.responseRate}%</p>
               </div>
            </div>
          </div>
        </div>

        {/* Settings & Danger Zone Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-zinc-200 p-6 md:p-8">
              <h3 className="font-extrabold text-zinc-900 mb-5 flex items-center gap-2 text-lg tracking-tight">
                <Settings size={20} className="text-zinc-400" /> Account Settings
              </h3>
              <div className="space-y-2">
                 <button onClick={() => setIsPassModalOpen(true)} className="w-full text-left px-4 py-3.5 rounded-xl border border-transparent hover:border-zinc-200 hover:bg-zinc-50 hover:shadow-sm text-sm font-semibold text-zinc-700 flex justify-between items-center group transition-all">
                   Change Password <ChevronRight size={16} className="text-zinc-300 group-hover:text-zinc-900 transition-colors" />
                 </button>
                 <button className="w-full text-left px-4 py-3.5 rounded-xl border border-transparent hover:border-zinc-200 hover:bg-zinc-50 hover:shadow-sm text-sm font-semibold text-zinc-700 flex justify-between items-center group transition-all">
                   Email Notifications <ChevronRight size={16} className="text-zinc-300 group-hover:text-zinc-900 transition-colors" />
                 </button>
                 <button className="w-full text-left px-4 py-3.5 rounded-xl border border-transparent hover:border-zinc-200 hover:bg-zinc-50 hover:shadow-sm text-sm font-semibold text-zinc-700 flex justify-between items-center group transition-all">
                   Data & Privacy <ChevronRight size={16} className="text-zinc-300 group-hover:text-zinc-900 transition-colors" />
                 </button>
              </div>
           </div>

           <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-zinc-200 p-6 md:p-8 flex flex-col justify-between">
              <div>
                <h3 className="font-extrabold text-zinc-900 mb-2 flex items-center gap-2 text-lg tracking-tight">
                  <Shield size={20} className="text-zinc-400" /> Security & Access
                </h3>
                <p className="text-sm font-medium text-zinc-500 leading-relaxed">
                  Your session is actively secured. Make sure to sign out if you are on a shared or public device.
                </p>
              </div>
              <button onClick={onLogout} className="mt-8 w-full py-3.5 bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center justify-center gap-2 active:scale-98">
                <LogOut size={16} /> Sign Out of JobTrack
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;