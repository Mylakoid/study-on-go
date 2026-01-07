
import React from 'react';
import { StudyMaterial, Chapter, ChapterStatus } from '../types';

interface ChapterListViewProps {
  material: StudyMaterial;
  onBack: () => void;
  onStartChapter: (chapter: Chapter) => void;
}

const ChapterListView: React.FC<ChapterListViewProps> = ({ material, onBack, onStartChapter }) => {
  const getStatusLabel = (status: ChapterStatus) => {
    switch (status) {
      case ChapterStatus.CONFIDENT: return <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Confident</span>;
      case ChapterStatus.NEEDS_REVIEW: return <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">Needs Review</span>;
      default: return <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">New</span>;
    }
  };

  const completedCount = material.chapters.filter(c => c.status === ChapterStatus.CONFIDENT).length;
  const progressPercent = Math.round((completedCount / material.chapters.length) * 100);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
      <header className="space-y-4">
        <button onClick={onBack} className="p-2 -ml-2 hover:bg-slate-100 rounded-full transition-colors inline-flex items-center gap-2 text-slate-500 font-medium text-sm">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Dashboard
        </button>
        
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-slate-900 leading-tight">{material.title}</h1>
            <p className="text-sm text-slate-500">{material.chapters.length} study modules</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-indigo-600">{progressPercent}%</div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Overall Mastery</div>
          </div>
        </div>

        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-600 transition-all duration-1000" 
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <div className="space-y-3">
        {material.chapters.map((chapter, idx) => (
          <button 
            key={chapter.id}
            onClick={() => onStartChapter(chapter)}
            className="w-full text-left bg-white p-5 rounded-3xl border border-slate-100 shadow-sm active:scale-[0.98] active:bg-slate-50 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center font-bold text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                {idx + 1}
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{chapter.title}</h3>
                <div className="flex gap-2 items-center">
                  {getStatusLabel(chapter.status)}
                  {chapter.confidenceScore !== undefined && (
                    <span className="text-[10px] text-slate-400">{chapter.confidenceScore}% Confidence</span>
                  )}
                </div>
              </div>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ChapterListView;
