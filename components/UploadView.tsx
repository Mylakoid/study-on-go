
import React, { useState, useRef } from 'react';
import { StudyMaterial, Chapter, ChapterStatus } from '../types';
import { geminiService } from '../services/geminiService';

interface UploadViewProps {
  onBack: () => void;
  onComplete: (material: StudyMaterial) => void;
}

const UploadView: React.FC<UploadViewProps> = ({ onBack, onComplete }) => {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [selectedFile, setSelectedFile] = useState<{ name: string, data: string, mimeType: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Data = (event.target?.result as string).split(',')[1];
        setSelectedFile({
          name: file.name,
          data: base64Data,
          mimeType: file.type || 'application/pdf'
        });
        if (!title) setTitle(file.name.replace(/\.[^/.]+$/, ""));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProcess = async () => {
    if (!title || (!text && !selectedFile)) return;
    setIsProcessing(true);
    setLoadingStep('Digesting your material...');

    try {
      const content = selectedFile ? { file: { data: selectedFile.data, mimeType: selectedFile.mimeType } } : { text };
      const chapterData = await geminiService.splitIntoChapters(title, content);
      
      setLoadingStep('Creating study modules...');
      const chapters: Chapter[] = chapterData.map((c, i) => ({
        id: `ch-${Date.now()}-${i}`,
        title: c.title || `Chapter ${i + 1}`,
        content: c.content || '',
        status: ChapterStatus.NEW,
        questions: [],
        interval: 0,
        easeFactor: 2.5
      }));

      const newMaterial: StudyMaterial = {
        id: `mat-${Date.now()}`,
        title,
        sourceText: text,
        chapters,
        createdAt: Date.now(),
        fileBase64: selectedFile?.data,
        fileMimeType: selectedFile?.mimeType
      };

      onComplete(newMaterial);
    } catch (error) {
      console.error(error);
      alert("Processing failed. Please try a smaller file or plain text.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (isProcessing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center animate-in fade-in zoom-in duration-300">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900">Quietly Working</h2>
          <p className="text-slate-500 font-medium animate-pulse">{loadingStep}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300 pb-12">
      <header className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 -ml-2 text-slate-400 hover:text-slate-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold text-slate-900">Add Material</h1>
      </header>

      <div className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Title</label>
          <input 
            type="text" 
            placeholder="What are we studying?" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">File or Notes</label>
          
          {selectedFile ? (
            <div className="bg-indigo-50 border-2 border-indigo-100 rounded-3xl p-6 flex flex-col items-center gap-3">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-indigo-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-indigo-900 truncate max-w-[200px]">{selectedFile.name}</p>
                <button 
                  onClick={() => setSelectedFile(null)}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-600 mt-1 uppercase"
                >
                  Change File
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-3">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="group relative bg-white border-2 border-dashed border-slate-200 rounded-3xl p-8 flex flex-col items-center gap-3 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all active:scale-[0.99]"
              >
                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-white group-hover:text-indigo-500 transition-colors shadow-inner">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-slate-600">Pick a PDF, PPTX, or Doc</p>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">We'll extract chapters for you</p>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept=".pdf,.docx,.pptx,.txt"
                  onChange={handleFileChange}
                />
              </button>
              
              <div className="flex items-center gap-4 px-2">
                <div className="h-px flex-1 bg-slate-200"></div>
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">or paste text</span>
                <div className="h-px flex-1 bg-slate-200"></div>
              </div>

              <textarea 
                placeholder="Drop notes here if you don't have a file..." 
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={6}
                className="w-full bg-white border border-slate-200 rounded-3xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none text-sm leading-relaxed shadow-sm"
              />
            </div>
          )}
        </div>
      </div>

      <div className="pt-2">
        <button 
          onClick={handleProcess}
          disabled={!title || (!text && !selectedFile)}
          className="w-full bg-indigo-600 disabled:opacity-50 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-100 active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          Transform into Chapters
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default UploadView;
