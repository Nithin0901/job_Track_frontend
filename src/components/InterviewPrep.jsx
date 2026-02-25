import React, { useState, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { 
  X, Loader2, Sparkles, ChevronDown, Edit3, Trash2, Code, Users, 
  BookOpen, ArrowLeft, Building2, Bot, Plus, MessageSquare,
  Link as LinkIcon, ExternalLink, Youtube, FileText, Image as ImageIcon
} from 'lucide-react';
import { generateAIContent } from '../utils/helpers';

// Fix for ReactQuill iframe embeds to make YouTube videos responsive
const quillStyles = `
  .prose iframe { width: 100%; aspect-ratio: 16/9; border-radius: 0.5rem; margin-top: 1rem; margin-bottom: 1rem; }
  .prose img { border-radius: 0.5rem; margin-top: 1rem; margin-bottom: 1rem; max-height: 400px; object-fit: contain; }
`;

// 1. Q&A Form Modal with AI Integration & Media Attachments
const QAModal = ({ isOpen, onClose, onSave, initialData, category, jobRole, companyName }) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [links, setLinks] = useState([]); // Array of { title: '', url: '' }
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (initialData) {
      setQuestion(initialData.question);
      setAnswer(initialData.answer);
      setLinks(initialData.links || []);
    } else {
      setQuestion('');
      setAnswer('');
      setLinks([]);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleGenerateAnswer = async () => {
    if (!question.trim()) {
      alert("Please enter a question first.");
      return;
    }
    setIsGenerating(true);
    
    const prompt = `You are an expert interviewer. 
    Role: ${jobRole}
    Company: ${companyName}
    Question: "${question}"
    
    Provide a professional, concise answer. Use simple HTML formatting (e.g., <p>, <ul>, <li>, <strong>) for a rich text editor. Do NOT use markdown code blocks.`;

    const generatedAnswer = await generateAIContent(prompt);
    
    if (generatedAnswer) {
      const cleanAnswer = generatedAnswer.replace(/^```html\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '');
      setAnswer(cleanAnswer);
    }
    setIsGenerating(false);
  };

  const handleAddLink = () => setLinks([...links, { title: '', url: '' }]);
  
  const handleLinkChange = (index, field, value) => {
    const newLinks = [...links];
    newLinks[index][field] = value;
    setLinks(newLinks);
  };
  
  const handleRemoveLink = (index) => {
    setLinks(links.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!question.trim()) return;
    
    // Clean up empty links before saving
    const validLinks = links.filter(l => l.url.trim() !== '');

    onSave({ 
      id: initialData ? initialData.id : Date.now(), 
      question, 
      answer, 
      category,
      links: validLinks
    });
    onClose();
  };

  // Upgraded Quill Modules to support Images, Videos (YouTube), and Links
  const quillModules = {
    toolbar: [
      ['bold', 'italic', 'underline', 'code-block'],
      [{'list': 'ordered'}, {'list': 'bullet'}],
      ['link', 'image', 'video'], // Added Media Support!
      ['clean']
    ]
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <style>{quillStyles}</style>
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between p-5 md:p-6 border-b border-slate-100 shrink-0">
          <h2 className="text-lg font-bold text-slate-800 flex items-center flex-wrap gap-2">
            {initialData ? 'Edit Question' : 'Add New Question'} 
            <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md border border-indigo-100 uppercase tracking-wider">{category}</span>
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"><X size={20} /></button>
        </div>

        <div className="p-5 md:p-6 flex-1 overflow-y-auto space-y-6">
          
          {/* Question Input */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Question</label>
            <input type="text" value={question} onChange={(e) => setQuestion(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 font-medium transition-all" placeholder="e.g. What is the Virtual DOM?" autoFocus />
          </div>

          {/* Answer Rich Text (Supports Image Paste & YouTube) */}
          <div className="flex flex-col h-64 md:h-80">
            <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                  Answer & Media
                  <span className="text-[10px] font-normal text-slate-400 normal-case hidden sm:inline">(Paste screenshots or add YouTube links via toolbar)</span>
                </label>
                <button onClick={handleGenerateAnswer} disabled={isGenerating} className="text-xs flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800 font-bold bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-md transition-colors disabled:opacity-50">
                  {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} {isGenerating ? 'Thinking...' : 'Auto-Answer AI'}
                </button>
            </div>
            <div className="flex-1 bg-white rounded-lg overflow-hidden border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-400 transition-all">
              <ReactQuill theme="snow" value={answer} onChange={setAnswer} modules={quillModules} className="h-full flex flex-col" placeholder="Type your answer, paste a screenshot, or embed a video..." />
            </div>
          </div>

          {/* External Resource Links (PDFs, Websites, etc.) */}
          <div className="pt-2 md:pt-4">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-bold text-slate-500 uppercase block">External Resources / Attachments</label>
              <button onClick={handleAddLink} className="text-xs font-bold text-slate-600 hover:text-indigo-600 flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-50 transition-colors">
                <Plus size={14} /> Add URL
              </button>
            </div>
            
            <div className="space-y-3">
              {links.length === 0 ? (
                <p className="text-xs text-slate-400 italic bg-slate-50 p-3 rounded-lg border border-slate-100 border-dashed text-center">No external links attached. Click "Add URL" to attach a Website or PDF link.</p>
              ) : (
                links.map((link, index) => (
                  <div key={index} className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
                    <input 
                      type="text" placeholder="Title (e.g. System Design PDF)" 
                      value={link.title} onChange={(e) => handleLinkChange(index, 'title', e.target.value)} 
                      className="w-full sm:w-1/3 p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500/20" 
                    />
                    <div className="flex gap-2 w-full sm:w-2/3">
                      <input 
                        type="url" placeholder="https://..." 
                        value={link.url} onChange={(e) => handleLinkChange(index, 'url', e.target.value)} 
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500/20" 
                      />
                      <button onClick={() => handleRemoveLink(index)} className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-100 transition-colors shrink-0">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        <div className="p-5 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 rounded-b-2xl shrink-0">
          <button onClick={onClose} className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
          <button onClick={handleSubmit} className="px-5 py-2.5 text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 rounded-xl shadow-md shadow-indigo-200 transition-all active:scale-95">Save Question</button>
        </div>
      </div>
    </div>
  );
};

// 2. Question Display Card
const QuestionCard = ({ item, onEdit, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Helper to figure out what icon to show for external links
  const getLinkIcon = (url) => {
    if (url.includes('youtube.com') || url.includes('youtu.be')) return <Youtube size={14} className="text-red-500" />;
    if (url.toLowerCase().endsWith('.pdf')) return <FileText size={14} className="text-orange-500" />;
    if (url.match(/\.(jpeg|jpg|gif|png)$/) != null) return <ImageIcon size={14} className="text-emerald-500" />;
    return <ExternalLink size={14} className="text-indigo-500" />;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group">
      <div onClick={() => setIsExpanded(!isExpanded)} className="p-4 md:p-5 flex items-start gap-3 cursor-pointer select-none bg-slate-50/30 hover:bg-slate-50 transition-colors">
        <div className={`mt-0.5 p-1 rounded-md bg-white border border-slate-200 shadow-sm transition-transform duration-300 ${isExpanded ? 'rotate-180 bg-indigo-50 border-indigo-200' : ''}`}>
          <ChevronDown size={16} className={isExpanded ? "text-indigo-600" : "text-slate-400"} />
        </div>
        <div className="flex-1">
          <h4 className={`font-bold text-sm leading-relaxed transition-colors ${isExpanded ? 'text-indigo-900' : 'text-slate-800'}`}>{item.question}</h4>
          {/* Quick indicator if there are media/links attached */}
          {!isExpanded && (item.links?.length > 0 || item.answer?.includes('<img') || item.answer?.includes('<iframe')) && (
            <div className="flex gap-2 mt-2">
              {item.answer?.includes('<img') && <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase bg-slate-100 px-1.5 py-0.5 rounded"><ImageIcon size={10}/> Image</span>}
              {item.answer?.includes('<iframe') && <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase bg-slate-100 px-1.5 py-0.5 rounded"><Youtube size={10}/> Video</span>}
              {item.links?.length > 0 && <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase bg-slate-100 px-1.5 py-0.5 rounded"><LinkIcon size={10}/> {item.links.length} Links</span>}
            </div>
          )}
        </div>
        <div className="flex gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={(e) => { e.stopPropagation(); onEdit(item); }} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Edit3 size={16} /></button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(item.id); }} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
        </div>
      </div>
      
      {isExpanded && (
        <div className="px-5 pb-5 pl-14 animate-in slide-in-from-top-2 duration-200">
          {/* Main Answer Content (Rendered HTML including Images and Videos) */}
          <div className="pt-3 border-t border-slate-100 prose prose-sm max-w-none text-slate-600 prose-a:text-indigo-600 hover:prose-a:text-indigo-800 prose-img:rounded-xl prose-img:shadow-sm" 
               dangerouslySetInnerHTML={{ __html: item.answer || '<p class="text-slate-400 italic">No notes added yet.</p>' }} 
          />
          
          {/* Attached Resource Links */}
          {item.links && item.links.length > 0 && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Attached Resources</h5>
              <div className="flex flex-wrap gap-2">
                {item.links.map((link, idx) => (
                  <a key={idx} href={link.url} target="_blank" rel="noreferrer" 
                     className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm rounded-lg text-xs font-semibold text-slate-700 hover:text-indigo-700 transition-all group/link">
                    {getLinkIcon(link.url)}
                    {link.title || link.url.replace(/^https?:\/\//, '').split('/')[0]}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// 3. Main Interview Prep Page (Remains exactly the same!)
const InterviewPrepPage = ({ job, onBack, onUpdateJob }) => {
  const [activeTab, setActiveTab] = useState('technical');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);

  const prepData = job.interviewPrep || { technical: [], hr: [], behavioral: [] };

  const handleSaveQA = (item) => {
    const currentList = prepData[activeTab] || [];
    let newList = editingItem ? currentList.map(q => q.id === item.id ? item : q) : [...currentList, item];
    onUpdateJob({ ...job, interviewPrep: { ...prepData, [activeTab]: newList } });
  };

  const handleDeleteQA = (id) => {
    if(!window.confirm("Delete this question?")) return;
    onUpdateJob({ ...job, interviewPrep: { ...prepData, [activeTab]: (prepData[activeTab] || []).filter(q => q.id !== id) } });
  };

  const handleGenerateQuestions = async () => {
    setIsGeneratingQuestions(true);
    const prompt = `
      You are an expert interviewer. 
      Role: ${job.role}
      Company: ${job.company}
      Category: ${activeTab} Interview Questions
      
      Generate 3 highly relevant interview questions for this role.
      Also provide a short key-point summary answer for each.
      
      Return the response STRICTLY as a valid JSON array of objects with this schema:
      [{"question": "string", "answer": "string"}]
      Do not include any markdown formatting like \`\`\`json. Just the raw JSON string.
    `;

    const result = await generateAIContent(prompt, true);

    if (result) {
      try {
        const cleanJson = result.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '');
        const newQuestions = JSON.parse(cleanJson);
        const formattedQuestions = newQuestions.map(q => ({
          id: Date.now() + Math.random(),
          question: q.question,
          answer: `<p>${q.answer}</p>`,
          category: activeTab,
          links: [] // Init empty links
        }));
        onUpdateJob({ ...job, interviewPrep: { ...prepData, [activeTab]: [...(prepData[activeTab] || []), ...formattedQuestions] } });
      } catch (e) {
        console.error("Failed to parse AI response", e);
        alert("AI generation succeeded but the format was invalid. Please try again.");
      }
    }
    setIsGeneratingQuestions(false);
  };

  const openAddModal = () => { setEditingItem(null); setIsModalOpen(true); };
  const openEditModal = (item) => { setEditingItem(item); setIsModalOpen(true); };

  const tabs = [
    { id: 'technical', label: 'Technical Q&A', icon: Code, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'hr', label: 'HR / Culture', icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'behavioral', label: 'Behavioral', icon: BookOpen, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="flex-1 h-full flex flex-col bg-[#F8FAFC] animate-in fade-in zoom-in-95 duration-200">
      <QAModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveQA} initialData={editingItem} category={activeTab} jobRole={job.role} companyName={job.company} />
      
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-4 md:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"><ArrowLeft size={20} /></button>
          <div><h1 className="text-xl font-bold text-slate-800 flex items-center flex-wrap gap-2">Interview Prep <span className="text-sm font-normal text-slate-400 hidden sm:inline">for</span> <span className="text-base text-gray-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">{job.role}</span></h1><p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5"><Building2 size={12}/> {job.company}</p></div>
        </div>
        <div className="flex gap-2">
          <button onClick={handleGenerateQuestions} disabled={isGeneratingQuestions} className="bg-white border border-indigo-200 text-black hover:bg-indigo-50 px-3 md:px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all disabled:opacity-50 whitespace-nowrap">{isGeneratingQuestions ? <Loader2 size={16} className="animate-spin" /> : <Bot size={16} />} <span className="hidden sm:inline">{isGeneratingQuestions ? 'Generating...' : 'AI Suggestions'}</span><span className="sm:hidden">AI</span></button>
          <button onClick={openAddModal} className="bg-black hover:bg-black text-white px-3 md:px-4 py-2 rounded-lg text-sm font-bold shadow-md shadow-indigo-200 flex items-center gap-2 transition-all whitespace-nowrap"><Plus size={16} /> <span className="hidden sm:inline">Add Question</span><span className="sm:hidden">Add</span></button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex-shrink-0 overflow-x-auto md:overflow-visible">
          <div className="p-3 md:p-4 md:space-y-2 flex md:block gap-2 min-w-max">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all w-full text-left ${activeTab === tab.id ? 'bg-slate-100 text-slate-900 ring-1 ring-slate-200 shadow-sm' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}`}><div className={`p-1.5 rounded-lg ${tab.bg} ${tab.color}`}><tab.icon size={16} /></div>{tab.label}<span className="ml-auto bg-white border border-slate-200 px-2 py-0.5 rounded text-[10px] text-slate-400">{prepData[tab.id]?.length || 0}</span></button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-4xl mx-auto">
            <div className="mb-6"><h2 className="text-lg font-bold text-slate-800 capitalize flex items-center gap-2">{activeTab} Questions <span className="text-xs font-normal text-slate-400 bg-white border border-slate-200 px-2 py-1 rounded-full">{prepData[activeTab]?.length || 0} items</span></h2><p className="text-sm text-slate-500 mt-1">Manage and practice your {activeTab} interview questions for this role.</p></div>
            {(!prepData[activeTab] || prepData[activeTab].length === 0) ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 border-dashed">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300"><MessageSquare size={32} /></div><h3 className="text-slate-900 font-bold mb-1">No questions yet</h3><p className="text-slate-500 text-sm mb-4">Start adding questions to practice for your interview.</p><button onClick={openAddModal} className="text-indigo-600 font-bold text-sm hover:underline">Add your first question</button>
              </div>
            ) : (
              <div className="space-y-3">{prepData[activeTab].map(item => <QuestionCard key={item.id} item={item} onEdit={openEditModal} onDelete={handleDeleteQA} />)}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewPrepPage;