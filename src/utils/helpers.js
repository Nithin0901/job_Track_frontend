import { storage } from '../config/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// --- GEMINI AI CONFIGURATION ---
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export const generateAIContent = async (prompt, isJson = false) => {
  if (!GEMINI_API_KEY) {
    alert("Missing API Key. Please add VITE_GEMINI_API_KEY to your .env file.");
    return null;
  }

  // Using the REST API directly to avoid extra dependencies for this simple use case
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
  
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1000,
      // Force JSON response if requested (supported in newer models)
      ...(isJson ? { response_mime_type: "application/json" } : {})
    }
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `HTTP Error ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!text) throw new Error("No text returned from AI");
    return text;

  } catch (error) {
    console.error("AI Generation Failed:", error);
    alert(`AI Error: ${error.message}`);
    return null;
  }
};

// ... (Keep your existing statusStyles, formatCurrency, formatDate, uploadFileToFirebase, etc.) ...
export const statusStyles = {
  'Applied': { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
  'Walk-in': { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500' },
  'Interviewing': { bg: 'bg-purple-50', text: 'text-purple-700', dot: 'bg-purple-500' },
  'Offer Received': { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  'Rejected': { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' },
  'Wishlist': { bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-400' }
};

export const formatCurrency = (salary) => {
  if (!salary || !salary.min) return 'Not disclosed';
  const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: salary.currency, notation: "compact", maximumFractionDigits: 1 });
  return `${formatter.format(salary.min)} - ${formatter.format(salary.max)}`;
};

export const formatDate = (dateStr) => {
    if(!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const getDaysLeft = (deadline) => {
    if (!deadline) return 100;
    const diff = new Date(deadline) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const uploadFileToFirebase = async (file, folder = 'documents') => {
  if (!file) return null;
  const uniqueName = `${Date.now()}_${file.name}`;
  const storageRef = ref(storage, `${folder}/${uniqueName}`);
  try {
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return { name: file.name, url: downloadURL };
  } catch (error) {
    console.error("Upload failed", error);
    throw error;
  }
};