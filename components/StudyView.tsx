
import React, { useState, useEffect } from 'react';
import { StudyMaterial, Chapter, Question, QuestionType, AnswerFeedback, ChapterStatus } from '../types';
import { geminiService } from '../services/geminiService';

interface StudyViewProps {
  material: StudyMaterial;
  chapter: Chapter;
  onBack: () => void;
  onUpdateChapter: (updated: Chapter) => void;
}

const StudyView: React.FC<StudyViewProps> = ({ material, chapter, onBack, onUpdateChapter }) => {
  const [questions, setQuestions] = useState<Question[]>(chapter.questions || []);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isLoading, setIsLoading] = useState(questions.length === 0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [scoreSum, setScoreSum] = useState(0);

  useEffect(() => {
    if (questions.length === 0) {
      loadQuestions();
    }
  }, []);

  const loadQuestions = async () => {
    setIsLoading(true);
    try {
      const generated = await geminiService.generateQuestions(chapter.title, chapter.content);
      setQuestions(generated);
      onUpdateChapter({ ...chapter, questions: generated });
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSubmit = async () => {
    const q = questions[currentIdx];
    setIsEvaluating(true);

    let res: AnswerFeedback;

    if (q.type === QuestionType.MCQ) {
      const isCorrect = userAnswer === q.correctAnswer;
      res = {
        isCorrect,
        score: isCorrect ? 100 : 0,
        feedbackText: isCorrect ? "Spot on!" : `Actually, it was ${q.correctAnswer}.`,
        understoodConcepts: isCorrect ? [q.correctAnswer!] : [],
        missingConcepts: isCorrect ? [] : [q.correctAnswer!]
      };
    } else {
      res = await geminiService.evaluateConceptualAnswer(q, userAnswer);
    }

    setFeedback(res);
    setScoreSum(prev => prev + res.score);
    setIsEvaluating(false);
  };

  const nextQuestion = () => {
    setFeedback(null);
    setUserAnswer('');
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      finishStudy();
    }
  };

  const finishStudy = () => {
    const finalScore = Math.round(scoreSum / questions.length);
    
    // Spaced Repetition Logic (Simplified SM-2)
    let newInterval = chapter.interval || 0;
    let newEase = chapter.easeFactor || 2.5;

    if (finalScore >= 80) {
      // Confident: Increase interval
      if (newInterval === 0) newInterval = 1;
      else if (newInterval === 1) newInterval = 3;
      else newInterval = Math.round(newInterval * newEase);
      
      // Slightly improve ease factor
      newEase = Math.min(newEase + 0.1, 3.0);
    } else if (finalScore >= 50) {
      // Moderate: Minor increase or stay same
      newInterval = Math.max(1, Math.round(newInterval * 1.2));
      // Ease factor stays or slightly decreases
      newEase = Math.max(newEase - 0.1, 1.3);
    } else {
      // Struggle: Reset interval to 1 day
      newInterval = 1;
      newEase = Math.max(newEase - 0.2, 1.3);
    }

    const msInDay = 24 * 60 * 60 * 1000;
    const updatedChapter: Chapter = {
      ...chapter,
      status: finalScore > 70 ? ChapterStatus.CONFIDENT : ChapterStatus.NEEDS_REVIEW,
      confidenceScore: finalScore,
      lastReviewed: Date.now(),
      interval: newInterval,
      easeFactor: newEase,
      nextReviewDate: Date.now() + (newInterval * msInDay)
    };
    
    onUpdateChapter(updatedChapter);
    setIsFinished(true);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 animate-pulse font-medium">Generating recall questions...</p>
      </div>
    );
  }

  if (isFinished) {
    const finalScore = Math.round(scoreSum / questions.length);
    const nextReview = new Date(chapter.nextReviewDate || Date.now() + 86400000);
    
    return (
      <div className="space-y-8 text-center py-10 animate-in zoom-in fade-in duration-500">
        <div className="space-y-4">
          <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 leading-tight">Session Complete</h2>
          <p className="text-slate-500 text-sm">Great progress on <b>{chapter.title}</b>.</p>
        </div>

        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm space-y-5">
          <div className="space-y-1">
            <div className="text-4xl font-black text-indigo-600">{finalScore}%</div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mastery Level</p>
          </div>
          
          <div className="h-px bg-slate-100 w-1/2 mx-auto"></div>

          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-900">Next Review Scheduled</p>
            <p className="text-xs text-indigo-500 font-bold uppercase tracking-tight bg-indigo-50 px-3 py-1.5 rounded-full inline-block">
              {nextReview.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </p>
          </div>
        </div>

        <button 
          onClick={onBack}
          className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl shadow-xl active:scale-95 transition-all"
        >
          Return to Chapters
        </button>
      </div>
    );
  }

  const q = questions[currentIdx];

  return (
    <div className="space-y-6 pb-12">
      <header className="flex items-center justify-between">
        <button onClick={onBack} className="p-2 -ml-2 text-slate-400 hover:text-slate-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="bg-slate-100 px-3 py-1 rounded-full text-[10px] font-black text-slate-400 uppercase tracking-widest">
          {currentIdx + 1} / {questions.length}
        </div>
        <div className="w-10"></div> 
      </header>

      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
        <div 
          className="h-full bg-indigo-500 transition-all duration-500" 
          style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900 leading-tight">
            {q.prompt}
          </h3>
          <p className="text-[10px] text-indigo-600 font-black uppercase tracking-widest bg-indigo-50 inline-block px-2.5 py-1 rounded-lg">
            {q.type}
          </p>
        </div>

        <div className="space-y-4">
          {q.type === QuestionType.MCQ ? (
            <div className="grid gap-3">
              {q.options?.map((opt, i) => (
                <button
                  key={i}
                  disabled={!!feedback}
                  onClick={() => setUserAnswer(opt)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all active:scale-[0.99] font-medium text-sm ${
                    userAnswer === opt 
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm' 
                      : 'border-white bg-white text-slate-600 shadow-sm'
                  } ${feedback && opt === q.correctAnswer ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : ''}`}
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            <textarea
              disabled={!!feedback}
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Explain it in your own words..."
              rows={6}
              className="w-full bg-white border border-slate-100 rounded-3xl p-5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none text-sm leading-relaxed shadow-sm"
            />
          )}
        </div>

        {feedback ? (
          <div className="space-y-6 animate-in fade-in zoom-in duration-300">
            <div className={`p-6 rounded-3xl border ${feedback.score > 60 ? 'bg-emerald-50 border-emerald-100' : 'bg-orange-50 border-orange-100'}`}>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${feedback.score > 60 ? 'bg-emerald-500 text-white' : 'bg-orange-500 text-white'}`}>
                  {feedback.score > 60 ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  )}
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-bold text-slate-800 leading-snug">{feedback.feedbackText}</p>
                  
                  {feedback.understoodConcepts.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {feedback.understoodConcepts.map((c, i) => (
                        <span key={i} className="text-[10px] font-bold bg-white text-emerald-600 border border-emerald-100 px-2 py-0.5 rounded-lg">{c}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button 
              onClick={nextQuestion}
              className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl shadow-xl active:scale-95 transition-all"
            >
              Continue
            </button>
          </div>
        ) : (
          <button 
            disabled={!userAnswer || isEvaluating}
            onClick={handleAnswerSubmit}
            className="w-full bg-indigo-600 disabled:opacity-50 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-100 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {isEvaluating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Checking...
              </>
            ) : (
              "Check My Recall"
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default StudyView;
