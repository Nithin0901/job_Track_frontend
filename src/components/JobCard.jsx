import React from 'react';
import { MapPin, Trash2, FileText, Download, Eye } from 'lucide-react';
import { statusStyles } from '../utils/helpers';

// Helper to extract a readable filename from a URL (e.g., Firebase Storage URL)
const getFileNameFromUrl = (url) => {
  if (!url) return 'Unknown File';
  try {
    // Decode the URL (e.g., replace %20 with spaces)
    const decoded = decodeURIComponent(url);
    // Extract the part after the last '/' and remove query parameters
    const baseName = decoded.split('/').pop().split('?')[0];
    // Remove potential timestamp prefixes (e.g., 1739..._Resume.pdf -> Resume.pdf)
    return baseName.replace(/^\d+_/, ''); 
  } catch (e) {
    return url;
  }
};

export const CircularProgress = ({ value, size = 32, strokeWidth = 3 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;
  const color = value >= 80 ? 'text-emerald-500' : value >= 60 ? 'text-amber-500' : 'text-red-500';
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90 w-full h-full"><circle cx={size/2} cy={size/2} r={radius} stroke="currentColor" strokeWidth={strokeWidth} fill="transparent" className="text-slate-100" /><circle cx={size/2} cy={size/2} r={radius} stroke="currentColor" strokeWidth={strokeWidth} fill="transparent" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" className={color} /></svg>
      <span className="absolute text-[9px] font-bold text-slate-700">{value}</span>
    </div>
  );
};

export const DocumentItem = ({ name, type }) => {
  // 'name' prop is treated as the URL (based on previous Dashboard logic)
  const fileUrl = name; 
  const displayFileName = getFileNameFromUrl(fileUrl);

  const handlePreview = (e) => {
    e.stopPropagation();
    window.open(fileUrl, '_blank');
  };

  const handleDownload = async (e) => {
    e.stopPropagation();
    try {
      const response = await fetch(fileUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = displayFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      // Fallback if fetch fails (e.g. CORS) -> just open in new tab
      console.error("Download failed, opening tab instead", error);
      window.open(fileUrl, '_blank');
    }
  };

  return (
    <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-lg group hover:border-indigo-200 hover:bg-indigo-50/30 transition-all">
      <div className="flex items-center gap-3 overflow-hidden">
        <div className="w-8 h-8 rounded bg-white border border-slate-200 flex items-center justify-center text-red-500 shrink-0">
          <FileText size={16} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-slate-700 truncate" title={displayFileName}>{displayFileName}</p>
          <p className="text-[10px] text-slate-400 uppercase font-semibold">{type}</p>
        </div>
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button 
          onClick={handlePreview}
          className="p-1.5 hover:bg-white rounded text-slate-400 hover:text-gray-700 transition-colors"
          title="Preview"
        >
          <Eye size={14} />
        </button>
        <button 
          onClick={handleDownload}
          className="p-1.5 hover:bg-white rounded text-slate-400 hover:text-gray-700 transition-colors"
          title="Download"
        >
          <Download size={14} />
        </button>
      </div>
    </div>
  );
};

const JobCard = ({ job, isSelected, onClick, onDelete }) => {
  const statusStyle = statusStyles[job.status] || statusStyles['Wishlist'];
  return (
    <div onClick={onClick} className={`group relative p-4 sm:p-5 rounded-xl border transition-all duration-200 cursor-pointer mb-3 ${isSelected ? 'bg-gray-200/50 border-gray-300 shadow-sm ring-1 ring-indigo-200' : 'bg-white border-slate-200 hover:border-gray-500 hover:shadow-md'}`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex gap-3 items-center w-full">
          <div className="w-10 h-10 rounded-lg bg-white border border-slate-100 p-1 flex items-center justify-center shadow-sm shrink-0"><img src={job.logo} alt="" className="w-full h-full object-contain rounded" /></div>
          <div className="min-w-0 flex-1">
             <h3 className={`font-bold text-base leading-tight truncate ${isSelected ? 'text-gray-500' : 'text-slate-900'}`}>{job.role}</h3>
             <p className="text-xs font-medium text-slate-500 flex items-center gap-1 mt-0.5 truncate">{job.company}</p>
          </div>
          <div className={`px-2 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 shrink-0 ${statusStyle.bg} ${statusStyle.text}`}><div className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}></div>{job.status}</div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">{job.tags.slice(0, 3).map(tag => <span key={tag} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-medium rounded border border-slate-200">{tag}</span>)}</div>
      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <div className="flex gap-3 text-xs text-slate-500 font-medium"><span className="flex items-center gap-1"><MapPin size={12} /> {job.location.split(',')[0]}</span></div>
        <div className="flex items-center gap-3"><CircularProgress value={job.matchScore} size={28} /><button onClick={(e) => { e.stopPropagation(); onDelete(job.id); }} className="p-1.5 rounded-md hover:bg-red-50 hover:text-red-600 text-slate-300 transition-colors"><Trash2 size={14} /></button></div>
      </div>
    </div>
  );
};

export default JobCard;