
import React from 'react';
import { StudyMaterial, Chapter, ChapterStatus } from '../types';

interface DashboardProps {
  materials: StudyMaterial[];
  onUploadClick: () => void;
  onMaterialClick: (material: StudyMaterial) => void;
  onContinueChapter: (material: StudyMaterial, chapter: Chapter) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ materials, onUploadClick, onMaterialClick, onContinueChapter }) => {
  const now = Date.now();

  const getDueForReview = () => {
    const list: { material: StudyMaterial, chapter: Chapter }[] = [];
    materials.forEach(m => {
      m.chapters.forEach(c => {
        // Due if nextReviewDate exists and is in the past
        if (c.nextReviewDate && c.nextReviewDate <= now) {
          list.push({ material: m, chapter: c });
        }
      });
    });
    // Sort by most overdue first
    return list.sort((a, b) => (a.chapter.nextReviewDate || 0) - (b.chapter.nextReviewDate || 0));
  };

  const dueForReview = getDueForReview();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Your Companion</h1>
        <p className="text-slate-500 text-sm">Quiet progress, day by day.</p>
      </header>

      {dueForReview.length > 0 && (
        <section className="space-y-4 animate-in slide-in-from-right-4 duration-500">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full"></span>
              Ready to Review
            </h3>
            <span className="bg-indigo-50 text-indigo-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">
              Spaced Repetition
            </span>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 snap-x no-scrollbar">
            {dueForReview.map((item, idx) => (
              <button 
                key={idx}
                onClick={() => onContinueChapter(item.material, item.chapter)}
                className="flex-none w-64 bg-white p-5 rounded-3xl border border-slate-100 shadow-sm text-left snap-start active:scale-[0.98] transition-all"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-900 line-clamp-1">{item.chapter.title}</p>
                  <p className="text-[10px] text-slate-400 font-medium uppercase truncate">{item.material.title}</p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    DUE TODAY
                  </div>
                  <div className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {materials.length === 0 ? (
        <section className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-10 text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-slate-900">No study materials yet</h3>
            <p className="text-sm text-slate-500">Upload a PDF or paste notes to begin.</p>
          </div>
          <button 
            onClick={onUploadClick}
            className="mt-2 bg-indigo-600 text-white px-6 py-2.5 rounded-full font-medium shadow-md shadow-indigo-100 active:scale-95 transition-all"
          >
            Start First Session
          </button>
        </section>
      ) : (
        <section className="space-y-4 pb-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-900">Materials</h3>
            <button onClick={onUploadClick} className="text-xs font-semibold text-indigo-600 px-3 py-1 bg-indigo-50 rounded-full">Add New</button>
          </div>
          <div className="grid gap-4">
            {materials.map(m => (
              <div 
                key={m.id}
                onClick={() => onMaterialClick(m)}
                className="group bg-white rounded-3xl p-5 border border-slate-100 shadow-sm active:scale-[0.98] transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{m.title}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{m.chapters.length} Chapters</p>
                  </div>
                  <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
                <div className="mt-4 flex gap-1 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                  {m.chapters.map((c, i) => (
                    <div 
                      key={i} 
                      className={`flex-1 ${c.status === ChapterStatus.CONFIDENT ? 'bg-indigo-400' : c.status === ChapterStatus.NEEDS_REVIEW ? 'bg-orange-400' : 'bg-slate-200'}`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default Dashboard;
