import React, { useState, useEffect, useRef } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { 
  X, Upload, AlertTriangle, Trash2, CheckCircle, Linkedin, Twitter, Globe 
} from 'lucide-react';
import { statusStyles } from '../utils/helpers';

const JobFormModal = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState({
    company: '', role: '', status: 'Applied', priority: 'Medium', matchScore: '',
    jobUrl: '', location: '', workMode: 'On-site',
    salaryMin: '', salaryMax: '', currency: 'USD',
    dateApplied: new Date().toISOString().split('T')[0], deadline: '',
    linkedin: '', twitter: '', website: '',
    contactName: '', contactRole: '', contactEmail: '', contactPhone: '',
    resumeName: '', coverLetterName: '',
    tags: '', notes: '', description: '',
    interviewFlow: [],
    interviewPrep: { technical: [], hr: [], behavioral: [] }
  });

  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);
  const [activeUploadField, setActiveUploadField] = useState(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        id: initialData.id,
        company: initialData.company,
        role: initialData.role,
        status: initialData.status,
        priority: initialData.priority || 'Medium',
        matchScore: initialData.matchScore,
        jobUrl: initialData.url || '',
        location: initialData.location,
        workMode: initialData.workMode,
        salaryMin: initialData.salary?.min || '',
        salaryMax: initialData.salary?.max || '',
        currency: initialData.salary?.currency || 'USD',
        dateApplied: initialData.dateApplied ? new Date(initialData.dateApplied).toISOString().split('T')[0] : '',
        deadline: initialData.deadline ? new Date(initialData.deadline).toISOString().split('T')[0] : '',
        linkedin: initialData.socials?.linkedin || '',
        twitter: initialData.socials?.twitter || '',
        website: initialData.socials?.website || '',
        contactName: initialData.contact?.name || '',
        contactRole: initialData.contact?.role || '',
        contactEmail: initialData.contact?.email || '',
        contactPhone: initialData.contact?.phone || '',
        resumeName: initialData.documents?.resume || '',
        coverLetterName: initialData.documents?.coverLetter || '',
        tags: initialData.tags ? initialData.tags.join(', ') : '',
        notes: initialData.notes || '',
        description: initialData.jobDescription || '',
        interviewFlow: initialData.interviewFlow || [],
        interviewPrep: initialData.interviewPrep || { technical: [], hr: [], behavioral: [] }
      });
    } else {
      setFormData({
        company: '', role: '', status: 'Applied', priority: 'Medium', matchScore: '',
        jobUrl: '', location: '', workMode: 'On-site', salaryMin: '', salaryMax: '', currency: 'USD',
        dateApplied: new Date().toISOString().split('T')[0], deadline: '',
        linkedin: '', twitter: '', website: '', contactName: '', contactRole: '', contactEmail: '', contactPhone: '',
        resumeName: '', coverLetterName: '', tags: '', notes: '', description: '', interviewFlow: [],
        interviewPrep: { technical: [], hr: [], behavioral: [] }
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const validateForm = () => {
    const newErrors = {};
    const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.company.trim()) newErrors.company = "Company Name is required";
    if (!formData.role.trim()) newErrors.role = "Role Title is required";
    if (formData.jobUrl && !urlPattern.test(formData.jobUrl)) newErrors.jobUrl = "Invalid URL";
    if (formData.linkedin && !urlPattern.test(formData.linkedin)) newErrors.linkedin = "Invalid URL";
    if (formData.contactEmail && !emailPattern.test(formData.contactEmail)) newErrors.contactEmail = "Invalid Email";
    if (formData.salaryMin && formData.salaryMax && Number(formData.salaryMin) > Number(formData.salaryMax)) newErrors.salary = "Invalid range";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const handleQuillChange = (value) => setFormData(prev => ({ ...prev, description: value }));

  const handleUploadClick = (field) => { setActiveUploadField(field); fileInputRef.current.click(); };
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && activeUploadField) { setFormData(prev => ({ ...prev, [activeUploadField]: file.name })); }
    e.target.value = null; 
  };

  const addTimelineStep = () => setFormData(prev => ({ ...prev, interviewFlow: [...prev.interviewFlow, { step: "New Round", status: "Pending", date: "" }] }));
  const removeTimelineStep = (idx) => setFormData(prev => ({ ...prev, interviewFlow: prev.interviewFlow.filter((_, i) => i !== idx) }));
  const updateTimelineStep = (idx, field, value) => {
    const newFlow = [...formData.interviewFlow];
    newFlow[idx] = { ...newFlow[idx], [field]: value };
    setFormData(prev => ({ ...prev, interviewFlow: newFlow }));
  };

  const handleSubmit = () => { if (validateForm()) { onSave(formData); onClose(); } };
  const getInputClass = (fieldName) => `w-full p-2.5 bg-slate-50 border rounded-lg text-sm outline-none focus:ring-2 ${errors[fieldName] ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-gray-200'}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,.doc,.docx" onChange={handleFileChange} />
        
        <div className="flex items-center justify-between p-6 border-b border-slate-100 shrink-0">
          <h2 className="text-xl font-bold text-slate-800">{initialData ? 'Edit Application' : 'Add New Application'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500"><X size={20} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* BASIC INFO */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><input type="text" name="company" value={formData.company} onChange={handleChange} className={getInputClass('company')} placeholder="Company Name *" />{errors.company && <p className="text-red-500 text-xs mt-1">{errors.company}</p>}</div>
              <div><input type="text" name="role" value={formData.role} onChange={handleChange} className={getInputClass('role')} placeholder="Role Title *" />{errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}</div>
              <div className="md:col-span-2"><input type="url" name="jobUrl" value={formData.jobUrl} onChange={handleChange} className={getInputClass('jobUrl')} placeholder="Job Posting URL" />{errors.jobUrl && <p className="text-red-500 text-xs mt-1">{errors.jobUrl}</p>}</div>
            </div>
          </div>

          {/* RECRUITMENT DETAILS */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Recruitment Details</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <select name="status" value={formData.status} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none cursor-pointer">
                {Object.keys(statusStyles).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <select name="priority" value={formData.priority} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none cursor-pointer">
                <option>High</option><option>Medium</option><option>Low</option>
              </select>
              <select name="workMode" value={formData.workMode} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none cursor-pointer">
                <option>On-site</option><option>Hybrid</option><option>Remote</option>
              </select>
              <input type="text" name="location" value={formData.location} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" placeholder="Location" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-4">
               <div>
                 <div className="flex gap-2 items-center">
                   <select name="currency" value={formData.currency} onChange={handleChange} className="w-20 p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none cursor-pointer">
                     <option>USD</option><option>INR</option><option>EUR</option><option>GBP</option>
                   </select>
                   <input type="number" name="salaryMin" value={formData.salaryMin} onChange={handleChange} className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" placeholder="Min Salary" />
                   <span className="text-slate-400"></span>
                   <input type="number" name="salaryMax" value={formData.salaryMax} onChange={handleChange} className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" placeholder="score" />
                 </div>
                 {errors.salary && <p className="text-red-500 text-xs mt-1">{errors.salary}</p>}
               </div>
               <div>
                 <input type="number" name="matchScore" value={formData.matchScore} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" placeholder="Match Score (0-100)" />
               </div>
            </div>

            {/* 🔥 NEW: Explicit Date & Deadline Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Date Applied</label>
                <input type="date" name="dateApplied" value={formData.dateApplied} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none cursor-pointer" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Deadline Date</label>
                <input type="date" name="deadline" value={formData.deadline} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none cursor-pointer" />
              </div>
            </div>

          </div>

          {/* CONTACT & SOCIALS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100 pt-6">
            <div className="space-y-3">
               <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Hiring Contact</h3>
               <input type="text" name="contactName" value={formData.contactName} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" placeholder="Contact Name" />
               <input type="text" name="contactRole" value={formData.contactRole} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" placeholder="Contact Role" />
               <div className="flex gap-2"><div className="flex-1"><input type="email" name="contactEmail" value={formData.contactEmail} onChange={handleChange} className={getInputClass('contactEmail')} placeholder="Email" />{errors.contactEmail && <p className="text-red-500 text-xs mt-1">{errors.contactEmail}</p>}</div><input type="text" name="contactPhone" value={formData.contactPhone} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" placeholder="Phone" /></div>
            </div>
            <div className="space-y-3">
               <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Company Socials</h3>
               <div className="flex items-start gap-2"><Linkedin size={16} className="text-blue-600 mt-3" /><div className="w-full"><input type="text" name="linkedin" value={formData.linkedin} onChange={handleChange} className={getInputClass('linkedin')} placeholder="LinkedIn URL" />{errors.linkedin && <p className="text-red-500 text-xs mt-1">{errors.linkedin}</p>}</div></div>
               <div className="flex items-start gap-2"><Twitter size={16} className="text-sky-500 mt-3" /><div className="w-full"><input type="text" name="twitter" value={formData.twitter} onChange={handleChange} className={getInputClass('twitter')} placeholder="Twitter URL" />{errors.twitter && <p className="text-red-500 text-xs mt-1">{errors.twitter}</p>}</div></div>
               <div className="flex items-start gap-2"><Globe size={16} className="text-slate-500 mt-3" /><div className="w-full"><input type="text" name="website" value={formData.website} onChange={handleChange} className={getInputClass('website')} placeholder="Website URL" />{errors.website && <p className="text-red-500 text-xs mt-1">{errors.website}</p>}</div></div>
            </div>
          </div>

          {/* DOCUMENTS & TAGS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-6">
             <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Documents</h3>
                <div className="space-y-3">
                  <div className="relative"><input type="text" name="resumeName" value={formData.resumeName} onChange={handleChange} className="w-full p-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" placeholder="Resume URL/Filename" /><button onClick={() => handleUploadClick('resumeName')} className="absolute right-2 top-2 p-0.5 text-slate-400 hover:text-gray-900 transition-colors"><Upload size={16} /></button></div>
                  <div className="relative"><input type="text" name="coverLetterName" value={formData.coverLetterName} onChange={handleChange} className="w-full p-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" placeholder="Cover Letter URL/Filename" /><button onClick={() => handleUploadClick('coverLetterName')} className="absolute right-2 top-2 p-0.5 text-slate-400 hover:text-gray-900 transition-colors"><Upload size={16} /></button></div>
                </div>
             </div>
             <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Tags</h3>
                <input type="text" name="tags" value={formData.tags} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" placeholder="Comma separated (e.g. React, Remote)" />
             </div>
          </div>

          {/* TIMELINE */}
          <div className="border-t border-slate-100 pt-6">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Interview Timeline</h3>
            <div className="space-y-3">
              {formData.interviewFlow.map((step, idx) => (
                <div key={idx} className="flex gap-2 items-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <input type="text" className="flex-1 p-2 bg-white border border-slate-200 rounded-md text-sm outline-none" value={step.step} onChange={(e) => updateTimelineStep(idx, 'step', e.target.value)} placeholder="Round Name" />
                  <select className="w-32 p-2 bg-white border border-slate-200 rounded-md text-sm outline-none cursor-pointer" value={step.status} onChange={(e) => updateTimelineStep(idx, 'status', e.target.value)}><option>Pending</option><option>Scheduled</option><option>Completed</option><option>Rejected</option></select>
                  <input type="date" className="w-36 p-2 bg-white border border-slate-200 rounded-md text-sm outline-none cursor-pointer" value={step.date} onChange={(e) => updateTimelineStep(idx, 'date', e.target.value)} />
                  <button onClick={() => removeTimelineStep(idx)} className="p-2 text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                </div>
              ))}
              <button onClick={addTimelineStep} className="text-xs font-bold text-slate-600 hover:text-black flex items-center gap-1 transition-colors">+ Add Round</button>
            </div>
          </div>

          {/* TEXT AREAS */}
          <div className="grid grid-cols-1 gap-6 border-t border-slate-100 pt-6">
             <div className="h-64 flex flex-col">
               <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">Job Description</h3>
               <div className="flex-1 bg-white rounded-lg overflow-hidden border border-slate-200 focus-within:ring-2 focus-within:ring-gray-200 transition-all">
                 <ReactQuill theme="snow" value={formData.description} onChange={handleQuillChange} className="h-full flex flex-col" modules={{ toolbar: [['bold', 'italic', 'underline', 'strike'], [{'list': 'ordered'}, {'list': 'bullet'}], ['link', 'clean']] }} />
               </div>
             </div>
             <div>
               <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">Private Notes</h3>
               <textarea name="notes" value={formData.notes} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-gray-200 outline-none h-24 transition-all" placeholder="Add initial thoughts..."></textarea>
             </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-5 border-t border-slate-100 flex justify-between gap-3 bg-slate-50 rounded-b-2xl items-center shrink-0">
          <div>
            {Object.keys(errors).length > 0 && <span className="flex items-center gap-1.5 text-red-500 text-xs font-bold animate-pulse"><AlertTriangle size={14} /> Please fill required field</span>}
          </div>
          <div className="flex gap-3 ml-auto">
            <button onClick={onClose} className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-200 transition-colors">Cancel</button>
            <button onClick={handleSubmit} className="px-5 py-2.5 rounded-xl text-sm font-bold bg-zinc-900 text-white hover:bg-black shadow-md transition-all active:scale-95 flex items-center gap-2">
              <CheckCircle size={16} /> {initialData ? 'Save Changes' : 'Create Job'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobFormModal;