import React, { useState } from 'react';
import { ExperimentInput, LabState } from '../types';
import { 
  Plus, 
  Play, 
  ArrowRight, 
  Beaker, 
  Flame, 
  Pipette, 
  Filter, 
  Microscope,
  BookOpen,
  MessageCircleQuestion,
  Pencil,
  ClipboardCheck,
  CheckCircle
} from 'lucide-react';

interface LabInputProps {
  onSimulate: (input: ExperimentInput) => void;
  isLoading: boolean;
  labState: LabState | null;
  suggestedActions?: string[];
}

type ActionCategory = 'PREP' | 'REACTION' | 'TRANSFER' | 'SEPARATION' | 'ANALYSIS' | 'ASSISTANT';

const CONTAINER_TYPES = [
  'Beaker', 'Conical Flask', 'Test Tube', 'Volumetric Flask', 'Measuring Cylinder', 'Watch Glass', 'Storage Bottle'
];

const TOOLS = [
  'None (Pour)', 'Pipette', 'Buret (Titration)', 'Dropper', 'Glass Rod', 'Funnel'
];

export const LabInput: React.FC<LabInputProps> = ({ onSimulate, isLoading, labState, suggestedActions }) => {
  const [category, setCategory] = useState<ActionCategory>('PREP');
  const [subAction, setSubAction] = useState('');
  const [containerType, setContainerType] = useState('Beaker');
  const [chemicalName, setChemicalName] = useState('');
  const [targetId, setTargetId] = useState('');
  const [sourceId, setSourceId] = useState('');
  const [tool, setTool] = useState('None (Pour)');
  const [details, setDetails] = useState('');
  const [freeText, setFreeText] = useState(''); 

  const containers = labState?.containers || [];
  const containerOptions = containers.map(c => ({ id: c.id, name: c.name, type: c.type }));

  if (containers.length > 0 && !targetId) setTargetId(containers[0].id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let desc = "";

    if (!labState) {
        desc = `Start experiment: Create a ${containerType} with ${chemicalName || 'nothing'}. Title: "${details || 'New Experiment'}".`;
    } else {
        const targetName = containers.find(c => c.id === targetId)?.name || "Container";
        const sourceName = containers.find(c => c.id === sourceId)?.name || "Source";

        switch (category) {
            case 'PREP':
                desc = subAction === 'CREATE' ? `New ${containerType} labeled "${details}"` : `Add ${chemicalName} to ${targetName}.`;
                break;
            case 'REACTION':
                desc = `${subAction} ${targetName} ${details ? `(${details})` : ''}.`;
                break;
            case 'TRANSFER':
                desc = `${subAction} from ${sourceName} to ${targetName} via ${tool}. ${details}`;
                break;
            case 'SEPARATION':
                desc = `${subAction} ${targetName} using ${tool}.`;
                break;
            case 'ANALYSIS':
                desc = `${subAction} on ${targetName}. ${details}`;
                break;
            case 'ASSISTANT':
                if (subAction === 'NOTEBOOK') desc = `Record in notebook under ${details}: "${freeText}"`;
                else if (subAction === 'REVIEW') desc = `Review my lab notebook for scientific accuracy.`;
                else if (subAction === 'HANDIN') desc = `Update notebook with corrections. Apply suggested fixes.`;
                else desc = `Question: "${freeText}"`;
                break;
        }
    }

    onSimulate({ actionDescription: desc });
    setChemicalName('');
    setDetails('');
    setFreeText('');
  };

  if (!labState) {
    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Beaker className="w-5 h-5 text-science-600" /> Lab Setup</h3>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Container</label>
                    <select value={containerType} onChange={(e) => setContainerType(e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm">
                        {CONTAINER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>
                <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Contents</label>
                     <input type="text" value={chemicalName} onChange={(e) => setChemicalName(e.target.value)} placeholder="e.g. 50ml HCl" className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm" />
                </div>
            </div>
            <input type="text" value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Experiment Title" className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm" />
            <button type="submit" disabled={isLoading} className="w-full py-3 rounded-xl font-bold text-white bg-science-600 hover:bg-science-700 shadow-md">
                {isLoading ? 'Loading...' : 'Enter Lab'}
            </button>
        </form>
    );
  }

  return (
    <div className="space-y-6">
        <div className="flex gap-1 overflow-x-auto pb-2 no-scrollbar">
            {[
                { id: 'PREP', icon: Plus, label: 'Prep' },
                { id: 'REACTION', icon: Flame, label: 'React' },
                { id: 'TRANSFER', icon: Pipette, label: 'Transfer' },
                { id: 'SEPARATION', icon: Filter, label: 'Separate' },
                { id: 'ANALYSIS', icon: Microscope, label: 'Analyze' },
                { id: 'ASSISTANT', icon: BookOpen, label: 'Assistant' },
            ].map((tab) => (
                <button key={tab.id} type="button" onClick={() => { setCategory(tab.id as ActionCategory); setSubAction(''); }}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap border ${category === tab.id ? 'bg-science-600 text-white border-science-600' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}>
                    <tab.icon className="w-3.5 h-3.5" /> {tab.label}
                </button>
            ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            {category === 'ASSISTANT' && (
              <div className="space-y-3">
                 <div className="grid grid-cols-2 gap-2 mb-2">
                    <button type="button" onClick={() => setSubAction('QUESTION')} className={`flex items-center justify-center gap-1 py-2 text-xs font-bold rounded ${subAction !== 'NOTEBOOK' && subAction !== 'REVIEW' && subAction !== 'HANDIN' ? 'bg-white shadow text-science-700' : 'text-slate-400'}`}><MessageCircleQuestion className="w-3.5 h-3.5" /> Ask</button>
                    <button type="button" onClick={() => setSubAction('NOTEBOOK')} className={`flex items-center justify-center gap-1 py-2 text-xs font-bold rounded ${subAction === 'NOTEBOOK' ? 'bg-white shadow text-science-700' : 'text-slate-400'}`}><Pencil className="w-3.5 h-3.5" /> Note</button>
                    <button type="button" onClick={() => setSubAction('REVIEW')} className={`flex items-center justify-center gap-1 py-2 text-xs font-bold rounded ${subAction === 'REVIEW' ? 'bg-white shadow text-science-700' : 'text-slate-400'}`}><ClipboardCheck className="w-3.5 h-3.5" /> Review</button>
                    <button type="button" onClick={() => setSubAction('HANDIN')} disabled={!labState?.lastReview} className={`flex items-center justify-center gap-1 py-2 text-xs font-bold rounded ${subAction === 'HANDIN' ? 'bg-white shadow text-science-700' : !labState?.lastReview ? 'opacity-30 cursor-not-allowed' : 'text-slate-400'}`}><CheckCircle className="w-3.5 h-3.5" /> Hand-in</button>
                  </div>

                  {subAction === 'NOTEBOOK' ? (
                     <div className="space-y-2">
                         <select value={details} onChange={(e) => setDetails(e.target.value)} className="w-full p-2 text-sm border rounded">
                            {['Observations', 'Procedure', 'Results', 'Conclusion', 'Objective'].map(s => <option key={s} value={s}>{s}</option>)}
                         </select>
                         <textarea value={freeText} onChange={(e) => setFreeText(e.target.value)} className="w-full p-3 text-sm border rounded h-24" placeholder="Enter notes..." required />
                     </div>
                  ) : subAction === 'REVIEW' ? (
                    <div className="p-3 bg-indigo-50 text-indigo-800 text-xs rounded border border-indigo-100">Review scientific statements, equations, and missing data.</div>
                  ) : subAction === 'HANDIN' ? (
                    <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded border border-emerald-100">Apply ONLY suggested corrections to the notebook.</div>
                  ) : (
                    <textarea value={freeText} onChange={(e) => setFreeText(e.target.value)} className="w-full p-3 text-sm border rounded h-24" placeholder="Ask a question..." required />
                  )}
              </div>
            )}

            {category !== 'ASSISTANT' && (
                <div className="p-2 text-xs text-slate-500 italic">Configure standard lab action above...</div>
            )}

            <button type="submit" disabled={isLoading} className="w-full py-3 rounded-xl font-bold text-white bg-science-600 hover:bg-science-700 shadow-md">
                {isLoading ? '...' : (subAction === 'HANDIN' ? 'Apply Corrections' : subAction === 'REVIEW' ? 'Review Notebook' : 'Execute')}
            </button>
        </form>
    </div>
  );
};