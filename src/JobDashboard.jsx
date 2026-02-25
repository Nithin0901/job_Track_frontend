import React, { useState, useEffect, useMemo } from 'react';
import { 
  Briefcase, Search, Plus, LogOut, ArrowLeft, ExternalLink, 
  Building2, Linkedin, Twitter, Globe, DollarSign, MapPin, 
  Calendar, Clock, Sparkles, Tag, CheckCircle, Mail, Phone, Pencil
} from 'lucide-react';
import toast from 'react-hot-toast'; // Added toast import
import api from './config/api'; 
import { statusStyles, formatCurrency, formatDate, getDaysLeft } from './utils/helpers';
import logo from "./assets/log.png";

// Components
import AuthPage from './components/AuthPage';
import UserProfile from './components/UserProfile';
import JobCard, { DocumentItem } from './components/JobCard';
import JobFormModal from './components/JobFormModal';
import InterviewPrepPage from './components/InterviewPrep';
import GettingStartedModal from './components/GettingStartedModal';
import JobSyncTour from './components/JobSyncTour'; 

const JobDashboard = () => {
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]); 
  const [selectedId, setSelectedId] = useState(null);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalInitialData, setModalInitialData] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [prepJobId, setPrepJobId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isGuideComplete, setIsGuideComplete] = useState(!!localStorage.getItem('hasSeenJobSyncGuide'));

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      const userInfo = localStorage.getItem('userInfo');
      
      if (token && userInfo) {
        setUser(JSON.parse(userInfo));
        fetchJobs(); 
      } else {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/jobs');
      const mappedJobs = data.map(job => ({ ...job, id: job._id }));
      setJobs(mappedJobs);
    } catch (error) {
      if (error.response?.status === 401) handleLogout();
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
    fetchJobs();
    toast.success(`Welcome back, ${userData.name.split(' ')[0]}!`);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    setUser(null);
    setJobs([]);
    setCurrentView('dashboard');
    toast.success('Signed out successfully');
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter(j => {
      const matchStatus = filter === 'All' || j.status === filter;
      const matchSearch = j.company.toLowerCase().includes(search.toLowerCase()) || j.role.toLowerCase().includes(search.toLowerCase());
      return matchStatus && matchSearch;
    });
  }, [jobs, filter, search]);

  const activeJob = jobs.find(j => j.id === selectedId) || (filteredJobs.length > 0 ? filteredJobs[0] : null);
  const prepJob = jobs.find(j => j.id === prepJobId);

  const openCreateModal = () => { setModalInitialData(null); setIsModalOpen(true); };
  const openEditModal = () => { setModalInitialData(activeJob); setIsModalOpen(true); };

  const handleSaveJob = async (data) => {
    const toastId = toast.loading(data.id ? 'Updating job...' : 'Saving job...');
    try {
      const payload = {
        company: data.company,
        role: data.role,
        status: data.status,
        priority: data.priority,
        matchScore: parseInt(data.matchScore) || 0,
        workMode: data.workMode,
        location: data.location,
        salary: { min: parseInt(data.salaryMin) || 0, max: parseInt(data.salaryMax) || 0, currency: data.currency },
        dateApplied: data.dateApplied,
        deadline: data.deadline,
        url: data.jobUrl,
        logo: `https://ui-avatars.com/api/?name=${data.company}&background=random`,
        tags: typeof data.tags === 'string' ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : data.tags,
        jobDescription: data.description,
        notes: data.notes,
        interviewFlow: data.interviewFlow,
        documents: { resume: data.resumeName, coverLetter: data.coverLetterName },
        contact: { name: data.contactName, role: data.contactRole, email: data.contactEmail, phone: data.contactPhone },
        socials: { linkedin: data.linkedin, twitter: data.twitter, website: data.website },
        interviewPrep: data.interviewPrep || { technical: [], hr: [], behavioral: [] }
      };

      if (data.id) {
        const { data: updatedJob } = await api.put(`/jobs/${data.id}`, payload);
        const mappedJob = { ...updatedJob, id: updatedJob._id };
        setJobs(prev => prev.map(j => j.id === data.id ? mappedJob : j));
        toast.success('Job updated successfully!', { id: toastId });
      } else {
        const { data: newJob } = await api.post('/jobs', payload);
        const mappedJob = { ...newJob, id: newJob._id };
        setJobs(prev => [mappedJob, ...prev]);
        setSelectedId(mappedJob.id);
        toast.success('Job added successfully!', { id: toastId });
      }
    } catch (error) {
      toast.error('Failed to save job. Please try again.', { id: toastId });
    }
  };

  const handleDelete = (id) => {
    // Elegant custom toast for confirming deletion
    toast((t) => (
      <span className="flex items-center gap-3 font-medium text-sm">
        Delete this application?
        <button 
          onClick={async () => {
            toast.dismiss(t.id);
            try {
              await api.delete(`/jobs/${id}`);
              setJobs(prev => prev.filter(j => j.id !== id));
              if (selectedId === id) setSelectedId(null);
              toast.success('Application removed');
            } catch (error) { 
              console.error(error); 
              toast.error('Failed to delete application');
            }
          }}
          className="bg-zinc-900 text-white px-3 py-1.5 rounded-md text-xs font-bold transition-all hover:bg-black active:scale-95"
        >
          Confirm
        </button>
      </span>
    ), { duration: 5000 });
  };

  const handleStatusUpdate = async (e) => {
    if (!activeJob) return;
    const newStatus = e.target.value;
    const idToUpdate = activeJob.id;
    
    const updatePromise = api.put(`/jobs/${idToUpdate}`, { status: newStatus });
    
    toast.promise(updatePromise, {
      loading: 'Updating status...',
      success: `Status moved to ${newStatus}`,
      error: 'Failed to update status',
    });

    try {
      setJobs(prev => prev.map(j => j.id === idToUpdate ? { ...j, status: newStatus } : j));
      await updatePromise;
    } catch (error) { 
      fetchJobs(); // Revert on failure
    }
  };

  const handleStartPrep = () => {
    if (activeJob) {
      setPrepJobId(activeJob.id);
      setCurrentView('interview-prep');
    }
  };

  const handleUpdatePrep = async (updatedJob) => {
    try {
      const { data } = await api.put(`/jobs/${updatedJob.id}`, updatedJob);
      const mappedJob = { ...data, id: data._id };
      setJobs(prev => prev.map(j => j.id === mappedJob.id ? mappedJob : j));
      toast.success('Prep notes saved!');
    } catch (error) { 
      toast.error('Failed to save notes');
      console.error(error); 
    }
  };

  if (!user && !loading) return <AuthPage onLogin={handleLogin} />;
  if (loading) return <div className="h-screen flex items-center justify-center bg-[#FAFAFA]">Loading...</div>;

  return (
    <div className="h-screen flex flex-col bg-[#FAFAFA] font-sans text-slate-900 overflow-hidden selection:bg-zinc-200">
      
      <JobSyncTour shouldRun={user && currentView === 'dashboard' && isGuideComplete} />
      <GettingStartedModal onComplete={() => setIsGuideComplete(true)} />
      <JobFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveJob} initialData={modalInitialData} />
      
      {/* HEADER */}
      <header id="dashboard-header" className="h-auto md:h-20 bg-white border-b border-slate-200 flex flex-wrap items-center px-4 md:px-6 py-3 md:py-0 justify-between shrink-0 z-20 shadow-sm gap-y-3 md:gap-y-0">
        
        {/* --- 1. ENHANCED LOGO SECTION (Left on Mobile & Desktop) --- */}
        <div 
          className="flex items-center gap-1 cursor-pointer group order-1 w-[180px] md:w-[280px] shrink-0" 
          onClick={() => setCurrentView('dashboard')}
        >
          <h1 className="text-xl md:text-3xl montserrat relative top-1.5 left-2 font-extrabold text-amber-400 tracking-tight z-10 flex items-center whitespace-nowrap">
            <div className="relative w-10 h-10 left-6 md:left-14 md:bottom md:w-20 md:h-8 shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
            <img 
              src={logo} 
              alt="Track2Offer Logo" 
              className="w-full h-full p-0 m-0 object-contain scale-[2.9] md:scale-[] relative z-10 transition-transform duration-300"
            />
          </div>
            <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[60px] md:group-hover:max-w-[80px] group-hover:opacity-100 transition-all duration-500 ease-in-out text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
            </span>
          </h1>
        </div>
        {/* --- END LOGO SECTION --- */}

        {/* --- 2. PROFILE SECTION (Right on Mobile, Far Right on Desktop) --- */}
        <div id="profile-section" className="flex items-center justify-end gap-3 order-2 md:order-3">
             <div className="flex flex-col items-end hidden sm:block cursor-pointer" onClick={() => setCurrentView('profile')}>
                <span className="text-xs md:text-xl font-bold text-black">{user.name}</span>
             </div>
             <button onClick={() => setCurrentView('profile')} className="relative group">
               {user.avatar ? (
                 <img src={user.avatar} className="w-9 h-9 rounded-full border border-gray-700 object-cover" alt="avatar" />
               ) : (
                 <div className="w-9 h-9 rounded-full bg-gray-300 text-black flex items-center justify-center font-bold text-xs border border-gray-600">
                   {user.name.charAt(0).toUpperCase()}
                 </div>
               )}
               {currentView === 'dashboard' && <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></span>}
             </button>
             {currentView === 'profile' && (
               <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                 <LogOut size={18}/>
               </button>
             )}
        </div>
        {/* --- END PROFILE SECTION --- */}

        {/* --- 3. SEARCH & ADD JOB SECTION (Bottom Row on Mobile, Middle on Desktop) --- */}
        {currentView === 'dashboard' && (
          <div className="flex items-center gap-2 w-full md:w-auto order-3 md:order-2 mt-1 md:mt-0">
            <div id="search-bar" className="relative group flex-1 md:w-64">
              <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="pl-9 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm w-full outline-none focus:ring-2 focus:ring-indigo-100" 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
              />
            </div>
            <button id="add-job-btn" onClick={openCreateModal} className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-2 md:px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2 shrink-0 transition-colors">
              <Plus size={16} /> <span className="hidden sm:inline">New Job</span>
            </button>
            <div className="h-8 w-px bg-slate-200 mx-1 hidden md:block"></div>
          </div>
        )}
        {/* --- END SEARCH SECTION --- */}

      </header>

      {/* BODY */}
      {currentView === 'profile' ? (
        <UserProfile user={user} jobs={jobs} onBack={() => setCurrentView('dashboard')} onLogout={handleLogout} />
      ) : currentView === 'interview-prep' && prepJob ? (
        <InterviewPrepPage job={prepJob} onBack={() => setCurrentView('dashboard')} onUpdateJob={handleUpdatePrep} />
      ) : (
        <div className="flex flex-1 overflow-hidden relative">
          
          {/* SIDEBAR */}
          <div id="filter-sidebar" className={`absolute inset-0 z-10 bg-white md:relative md:w-[400px] lg:w-[450px] border-r border-slate-200 flex flex-col transition-transform duration-300 ${selectedId ? '-translate-x-full md:translate-x-0' : 'translate-x-0'}`}>
            <div className="px-4 md:px-6 py-4 border-b border-slate-100 flex gap-2 overflow-x-auto scrollbar bg-white sticky top-0 z-10">{['All', 'Applied', 'Walk-in', 'Interviewing', 'Offer Received', 'Rejected', 'Wishlist'].map(status => (<button key={status} onClick={() => setFilter(status)} className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all ${filter === status ? 'bg-black text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>{status}</button>))}</div>
            <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50 pb-20 md:pb-4">{filteredJobs.map(job => <JobCard key={job.id} job={job} isSelected={selectedId === job.id} onClick={() => setSelectedId(job.id)} onDelete={handleDelete} />)}</div>
          </div>

          {/* DETAIL VIEW */}
          <div id="job-detail-view" className={`absolute inset-0 z-20 bg-white md:relative flex-1 flex flex-col transition-transform duration-300 ${selectedId ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}`}>
            {activeJob ? (
              <div className="h-full flex flex-col">
                <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 py-4 flex flex-col gap-4">
                   <div className="flex md:hidden items-center gap-2 mb-2"><button onClick={() => setSelectedId(null)} className="p-2 -ml-2 hover:bg-slate-100 rounded-full text-slate-600"><ArrowLeft size={20} /></button><span className="font-bold text-slate-800">Back to List</span></div>
                   <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                     <div className="flex gap-4 flex-1 w-full"><div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white border border-slate-200 shadow-sm p-2 flex items-center justify-center shrink-0"><img src={activeJob.logo} className="w-full h-full object-contain" alt="logo"/></div><div className="w-full max-w-2xl"><div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3"><h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">{activeJob.role}</h2><a href={activeJob.url} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-indigo-600 hidden sm:block"><ExternalLink size={18} /></a></div><div className="flex items-center gap-2 text-slate-500 font-medium mt-1 text-sm"><Building2 size={14} /> {activeJob.company} <span className="text-slate-300">•</span> <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600">{activeJob.workMode}</span></div><div className="flex gap-4 mt-3">{activeJob.socials?.linkedin && <a href={activeJob.socials.linkedin} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-[#0077b5]"><Linkedin size={18} /></a>}{activeJob.socials?.twitter && <a href={activeJob.socials.twitter} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-[#1DA1F2]"><Twitter size={18} /></a>}{activeJob.socials?.website && <a href={activeJob.socials.website} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-indigo-600"><Globe size={18} /></a>}</div></div></div>
                     <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                       <select value={activeJob.status} onChange={handleStatusUpdate} className="flex-1 sm:flex-none bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700 py-2 px-3 rounded-lg outline-none hover:bg-slate-100 cursor-pointer focus:ring-2 focus:ring-gray-600 transition-colors">
                         {Object.keys(statusStyles).map(s => <option key={s} value={s}>{s}</option>)}
                       </select>
                       <button onClick={openEditModal} className="p-2 border border-slate-200 hover:border-zinc-800 text-slate-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors"><Pencil size={18} /></button>
                     </div>
                   </div>
                </div>
                <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8">
                      <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between hover:bg-white hover:shadow-sm transition-colors"><div className="flex items-center justify-between mb-3"><div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center"><DollarSign size={16} /></div></div><div><p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Salary</p><p className="font-bold text-slate-800 text-sm truncate text-emerald-600">{formatCurrency(activeJob.salary)}</p></div></div>
                      <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between hover:bg-white hover:shadow-sm transition-colors"><div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3"><MapPin size={16} /></div><div><p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Location</p><p className="font-bold text-slate-800 text-sm truncate">{activeJob.location}</p></div></div>
                      <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between hover:bg-white hover:shadow-sm transition-colors"><div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3"><Calendar size={16} /></div><div><p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Applied</p><p className="font-bold text-sm truncate text-slate-800">{formatDate(activeJob.dateApplied)}</p></div></div>
                      <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between hover:bg-white hover:shadow-sm transition-colors"><div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center mb-3"><Clock size={16} /></div><div><p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Deadline</p><p className={`font-bold text-sm truncate ${getDaysLeft(activeJob.deadline) < 5 ? 'text-red-600' : 'text-slate-800'}`}>{formatDate(activeJob.deadline)}</p></div></div>
                  </div>
                  <div className="flex flex-col xl:flex-row gap-8">
                    <div className="flex-1 space-y-8">
                      <section><h3 className="text-lg font-bold text-slate-900 mb-4">Description</h3><div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-slate-600 leading-relaxed whitespace-pre-wrap text-sm max-h-96 overflow-y-auto" dangerouslySetInnerHTML={{ __html: activeJob.jobDescription }} /></section>
                      <section><h3 className="text-lg font-bold text-slate-900 mb-4">Private Notes</h3><div className="w-full bg-yellow-50/50 border border-yellow-200 rounded-xl p-4 text-slate-700 text-sm">{activeJob.notes || "No notes added yet."}</div></section>
                    </div>
                    <div className="w-full xl:w-80 space-y-6 pb-10">
                      <button onClick={handleStartPrep} className="w-full py-4 bg-zinc-900 text-white rounded-xl font-bold shadow-lg shadow-zinc-200 hover:shadow-zinc-300 hover:bg-black hover:scale-[1.02] transition-all flex items-center justify-center gap-2 group"><Sparkles size={18} className="group-hover:animate-pulse" /> Start Interview Prep</button>
                      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"><h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><Tag size={16} /> Tags</h3><div className="flex flex-wrap gap-2">{activeJob.tags.map(tag => <span key={tag} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold flex items-center gap-1">{tag}</span>)}</div></div>
                      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"><h3 className="font-bold text-slate-900 mb-4 flex items-center justify-between">Attachments <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded">{activeJob.documents ? Object.values(activeJob.documents).filter(Boolean).length : 0}</span></h3><div className="space-y-3">{activeJob.documents?.resume ? <DocumentItem name={activeJob.documents.resume} type="Resume" /> : <div className="text-xs text-slate-400 italic text-center py-2">No Resume</div>}{activeJob.documents?.coverLetter && <DocumentItem name={activeJob.documents.coverLetter} type="Cover Letter" />}</div></div>
                      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"><h3 className="font-bold text-slate-900 mb-5 flex justify-between items-center">Timeline <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500 font-normal">Step {activeJob.interviewFlow.filter(s => s.status === 'Completed').length + 1}</span></h3><div className="relative pl-2 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">{activeJob.interviewFlow.map((flow, i) => (<div key={i} className="relative pl-8"><div className={`absolute left-0 top-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center z-10 bg-white ${flow.status === 'Completed' ? 'border-emerald-500 text-emerald-500' : 'border-slate-200 text-slate-300'}`}>{flow.status === 'Completed' ? <CheckCircle size={14} className="fill-emerald-50" /> : <div className="w-2 h-2 bg-slate-200 rounded-full" />}</div><p className={`text-sm font-bold ${flow.status === 'Completed' ? 'text-slate-900' : 'text-slate-500'}`}>{flow.step}</p><p className="text-xs text-slate-400 mt-0.5">{flow.status} {flow.date && `• ${formatDate(flow.date)}`}</p></div>))}</div></div>
                      {activeJob.contact && (<div className="bg-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group"><div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div><div className="relative z-10"><h3 className="font-bold text-sm text-slate-300 uppercase tracking-wider mb-4">Hiring Manager</h3><div className="flex items-center gap-4 mb-4"><div className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-lg shadow-inner">{activeJob.contact.name.charAt(0)}</div><div><p className="font-bold text-base">{activeJob.contact.name}</p><p className="text-xs text-indigo-200">{activeJob.contact.role}</p></div></div><div className="space-y-2"><a href={`mailto:${activeJob.contact.email}`} className="flex items-center justify-center gap-2 w-full py-2 bg-white/10 hover:bg-white/20 border border-white/5 rounded-lg text-sm transition-all"><Mail size={16} /> Email</a>{activeJob.contact.phone && <a href={`tel:${activeJob.contact.phone}`} className="flex items-center justify-center gap-2 w-full py-2 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/20 rounded-lg text-sm transition-all text-emerald-200"><Phone size={16} /> {activeJob.contact.phone}</a>}</div></div></div>)}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center bg-slate-50/50 hidden md:flex"><div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 mb-6 relative"><div className="absolute inset-0 bg-zinc-100 rounded-full animate-ping opacity-50"></div><Globe size={48} className="text-zinc-300" /></div><h2 className="text-xl font-bold text-slate-800">No Jobs Found</h2><p className="text-slate-500 max-w-xs text-center mt-2">Try adjusting your filters or search.</p></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDashboard;