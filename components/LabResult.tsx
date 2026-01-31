import React, { useState, useEffect } from 'react';
import { SimulationResult, Container, LabNotebook, NotebookReviewItem, AppliedCorrection } from '../types';
import { 
  AlertTriangle, ShieldAlert, Play, Pause, SkipBack, SkipForward, Film, Activity, Beaker, Thermometer, Eye, FlaskConical, TestTube, Pipette, Bot, Book, ClipboardCheck, CheckCircle2, History
} from 'lucide-react';

interface LabResultProps {
  result: SimulationResult;
}

export const LabResult: React.FC<LabResultProps> = ({ result }) => {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showNotebook, setShowNotebook] = useState(false);

  useEffect(() => {
    setCurrentFrame(0);
    setIsPlaying(true);
  }, [result]);

  useEffect(() => {
    let interval: number;
    if (isPlaying && result.animation?.frames) {
      interval = window.setInterval(() => {
        setCurrentFrame((prev) => {
          if (prev >= result.animation.frames.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, result.animation]);

  return (
    <div className="space-y-6 animate-slide-up pb-12">
      
      {/* Action Summary */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
         <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-bold text-slate-400 uppercase">Last Result</div>
            {result.toolUsed && result.toolUsed !== 'None' && (
                <div className="text-xs font-medium text-science-600 bg-science-50 px-2 py-0.5 rounded-full border border-science-100">Using: {result.toolUsed}</div>
            )}
         </div>
         <h2 className="text-xl font-bold text-slate-900 leading-snug">{result.actionSummary}</h2>
      </div>

      {/* Hand-in Correction Confirmation */}
      {result.appliedCorrections && result.appliedCorrections.length > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-emerald-600 px-5 py-3 flex items-center gap-2 text-white">
                  <CheckCircle2 className="w-5 h-5" />
                  <h3 className="font-bold">Notebook – Corrected Version</h3>
              </div>
              <div className="p-5 space-y-4">
                  {result.appliedCorrections.map((item, idx) => (
                      <div key={idx} className="bg-white p-3 rounded-lg border border-emerald-100 text-sm">
                          <p className="font-bold text-emerald-900 uppercase text-[10px] mb-2">Section: {item.section}</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="opacity-60 italic text-xs">Original (brief): {item.original}</div>
                              <div className="text-slate-800 font-medium">Updated: {item.corrected}</div>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {/* Notebook Review Feedback */}
      {result.notebookReview && result.notebookReview.length > 0 && (
          <div className="bg-white border border-indigo-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-indigo-600 px-5 py-3 flex items-center gap-2 text-white">
                  <ClipboardCheck className="w-5 h-5" />
                  <h3 className="font-bold">Notebook Review Analysis</h3>
              </div>
              <div className="p-5 space-y-6">
                  {result.notebookReview.map((item, idx) => (
                      <div key={idx} className="space-y-2 border-b border-indigo-50 pb-4 last:border-0">
                          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase">
                              <Book className="w-3.5 h-3.5" /> {item.section}
                          </div>
                          <div className="flex items-start gap-3">
                              <AlertTriangle className="w-5 h-5 text-amber-500 mt-1 flex-shrink-0" />
                              <div className="space-y-1">
                                  <p className="font-bold text-slate-900">Issue: {item.issue}</p>
                                  <p className="text-slate-600 text-sm">{item.explanation}</p>
                              </div>
                          </div>
                          <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100 text-xs text-emerald-800">
                              <span className="font-bold">Suggested Correction:</span> {item.correction}
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {/* Lab Assistant Message */}
      {result.assistantMessage && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-5 flex items-start gap-4">
            <Bot className="w-6 h-6 text-indigo-600 mt-1" />
            <div>
                <h3 className="font-bold text-indigo-900 mb-1">Lab Assistant</h3>
                <p className="text-indigo-800 text-sm leading-relaxed">{result.assistantMessage}</p>
            </div>
        </div>
      )}

      {/* Animation Player */}
      {result.animation?.frames && result.animation.frames.length > 0 && (
        <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-lg border border-slate-800">
          <div className="bg-slate-800 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white font-semibold text-sm"><Film className="w-4 h-4 text-science-400" /> Visual Simulation</div>
            <div className="text-xs text-slate-400 font-mono">FRAME {currentFrame + 1}/{result.animation.frames.length}</div>
          </div>
          <div className="p-10 flex flex-col items-center justify-center min-h-[220px]">
            <div className="text-7xl mb-6 transform scale-125">{result.animation.frames[currentFrame].content}</div>
            <p className="text-slate-300 text-center font-medium">{result.animation.frames[currentFrame].description}</p>
          </div>
          <div className="bg-slate-800 p-4 flex items-center justify-center gap-6">
            <button onClick={() => setCurrentFrame(Math.max(0, currentFrame - 1))} className="p-2 text-slate-400 hover:text-white"><SkipBack className="w-5 h-5" /></button>
            <button onClick={() => setIsPlaying(!isPlaying)} className="p-3 bg-science-600 hover:bg-science-500 text-white rounded-full">{isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}</button>
            <button onClick={() => setCurrentFrame(Math.min(result.animation!.frames.length - 1, currentFrame + 1))} className="p-2 text-slate-400 hover:text-white"><SkipForward className="w-5 h-5" /></button>
          </div>
        </div>
      )}

      {/* Lab Overview */}
      <div>
        <div className="flex items-center justify-between mb-4">
             <h3 className="font-bold text-slate-800 flex items-center gap-2"><FlaskConical className="w-5 h-5" /> Lab Bench</h3>
            <button onClick={() => setShowNotebook(!showNotebook)} className={`text-xs font-bold px-3 py-1.5 rounded-lg border flex items-center gap-2 transition-colors ${showNotebook ? 'bg-science-600 text-white' : 'bg-white text-slate-600'}`}>
                <Book className="w-3.5 h-3.5" /> {showNotebook ? 'Hide Notebook' : 'View Notebook'}
            </button>
        </div>
        {showNotebook ? <NotebookView notebook={result.currentState.notebook} /> : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.currentState.containers.map(c => <ContainerCard key={c.id} container={c} />)}
            </div>
        )}
      </div>

      {/* Safety */}
      {(result.safety.warnings.length > 0 || result.safety.notes.length > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
          <div className="flex items-center gap-2 font-bold text-amber-900 mb-3"><ShieldAlert className="w-5 h-5 text-amber-600" /> Safety Notes</div>
          <div className="space-y-3">
             {result.safety.warnings.map((w, i) => <div key={i} className="flex gap-2 text-sm text-red-700"><AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" /> {w}</div>)}
             {result.safety.notes.map((n, i) => <div key={i} className="flex gap-2 text-sm text-amber-800"><div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" /> {n}</div>)}
          </div>
        </div>
      )}
    </div>
  );
};

const NotebookView: React.FC<{ notebook: LabNotebook }> = ({ notebook }) => (
    <div className="bg-white border border-slate-300 rounded-lg shadow-sm p-8 font-mono text-sm leading-relaxed max-w-2xl mx-auto relative overflow-hidden">
         <div className="absolute top-0 left-8 w-px h-full bg-red-100"></div>
         <div className="mb-6 text-center border-b-2 border-slate-800 pb-4">
            <h2 className="text-xl font-bold uppercase tracking-widest text-slate-800">{notebook.title || "Experimental Log"}</h2>
         </div>
         <div className="space-y-6 pl-6">
            <Section title="Objective" text={notebook.objective} />
            <Section title="Materials" items={notebook.materials} />
            <Section title="Procedure Performed" items={notebook.procedure} numbered />
            <Section title="Observations" items={notebook.observations} />
            <Section title="Results" items={notebook.results} />
            <Section title="Conclusion" text={notebook.conclusion} />
         </div>
    </div>
);

const Section: React.FC<{ title: string, text?: string, items?: string[], numbered?: boolean }> = ({ title, text, items, numbered }) => (
    <div className="mb-4">
        <h3 className="font-bold text-slate-700 underline decoration-slate-300 mb-1">{title}</h3>
        {items ? (
            <ul className={`${numbered ? 'list-decimal' : 'list-disc'} list-inside text-slate-600 space-y-1`}>
                {items.length > 0 ? items.map((it, i) => <li key={i}>{it}</li>) : <li className="italic opacity-40">None</li>}
            </ul>
        ) : <p className="text-slate-600">{text || <span className="italic opacity-40">Pending...</span>}</p>}
    </div>
);

const ContainerCard: React.FC<{ container: Container }> = ({ container }) => (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
        <div className="bg-slate-50 px-4 py-2 border-b flex items-center justify-between text-xs font-bold text-slate-700 uppercase">
            <span>{container.name}</span>
            <span className="opacity-40">{container.type}</span>
        </div>
        <div className="p-4 space-y-3 flex-grow">
            <div className="flex flex-wrap gap-1">
                {container.contents.map((c, i) => <span key={i} className="px-1.5 py-0.5 bg-science-50 text-science-700 text-[10px] font-bold rounded border border-science-100">{c}</span>)}
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px] border-t pt-2">
                <div><span className="block font-bold text-slate-400 mb-0.5">TEMP</span>{container.temperature}</div>
                <div><span className="block font-bold text-slate-400 mb-0.5">OBSERVATION</span>{container.observations[0] || 'Clear'}</div>
            </div>
        </div>
    </div>
);
