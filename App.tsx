
import React, { useState, useEffect } from 'react';
import { StudyMaterial, AppView, Chapter, ChapterStatus } from './types';
import Dashboard from './components/Dashboard';
import UploadView from './components/UploadView';
import ChapterListView from './components/ChapterListView';
import StudyView from './components/StudyView';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('dashboard');
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [activeMaterial, setActiveMaterial] = useState<StudyMaterial | null>(null);
  const [activeChapter, setActiveChapter] = useState<Chapter | null>(null);

  // Load from local storage for offline access
  useEffect(() => {
    const saved = localStorage.getItem('companion_materials');
    if (saved) {
      try {
        setMaterials(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load saved materials", e);
      }
    }
  }, []);

  // Save to local storage whenever materials change
  useEffect(() => {
    localStorage.setItem('companion_materials', JSON.stringify(materials));
  }, [materials]);

  const handleAddMaterial = (newMaterial: StudyMaterial) => {
    setMaterials(prev => [newMaterial, ...prev]);
    setActiveMaterial(newMaterial);
    setView('chapter-list');
  };

  const handleUpdateChapter = (materialId: string, updatedChapter: Chapter) => {
    setMaterials(prev => prev.map(m => {
      if (m.id === materialId) {
        return {
          ...m,
          chapters: m.chapters.map(c => c.id === updatedChapter.id ? updatedChapter : c)
        };
      }
      return m;
    }));
  };

  const navigateToMaterial = (material: StudyMaterial) => {
    setActiveMaterial(material);
    setView('chapter-list');
  };

  const startChapterStudy = (material: StudyMaterial, chapter: Chapter) => {
    setActiveMaterial(material);
    setActiveChapter(chapter);
    setView('study-mode');
  };

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto bg-slate-50 border-x border-slate-200 shadow-sm relative overflow-x-hidden">
      <main className="flex-1 pb-24 px-4 pt-6 overflow-y-auto">
        {view === 'dashboard' && (
          <Dashboard 
            materials={materials} 
            onUploadClick={() => setView('upload')}
            onMaterialClick={navigateToMaterial}
            onContinueChapter={(m, c) => startChapterStudy(m, c)}
          />
        )}

        {view === 'upload' && (
          <UploadView 
            onBack={() => setView('dashboard')} 
            onComplete={handleAddMaterial}
          />
        )}

        {view === 'chapter-list' && activeMaterial && (
          <ChapterListView 
            material={activeMaterial} 
            onBack={() => setView('dashboard')}
            onStartChapter={(c) => startChapterStudy(activeMaterial, c)}
          />
        )}

        {view === 'study-mode' && activeMaterial && activeChapter && (
          <StudyView 
            material={activeMaterial}
            chapter={activeChapter}
            onBack={() => setView('chapter-list')}
            onUpdateChapter={(c) => handleUpdateChapter(activeMaterial.id, c)}
          />
        )}
      </main>

      {/* Persistent Mobile-style Nav if needed, though we use stack-based nav mostly */}
      {view !== 'study-mode' && (
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/80 backdrop-blur-lg border-t border-slate-200 px-6 py-3 flex justify-around items-center safe-bottom z-50">
          <button 
            onClick={() => setView('dashboard')}
            className={`flex flex-col items-center gap-1 ${view === 'dashboard' ? 'text-indigo-600' : 'text-slate-400'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="text-[10px] font-medium">Home</span>
          </button>
          
          <button 
            onClick={() => setView('upload')}
            className="flex flex-col items-center gap-1 -mt-8 bg-indigo-600 text-white p-3 rounded-full shadow-lg shadow-indigo-200 active:scale-95 transition-transform"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>

          <button 
            onClick={() => setMaterials([])} // Simple clear for demo
            className="flex flex-col items-center gap-1 text-slate-400 opacity-50"
            title="Clear all (Dev)"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span className="text-[10px] font-medium">Clear</span>
          </button>
        </nav>
      )}
    </div>
  );
};

export default App;
