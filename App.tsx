import React, { useState } from 'react';
import { Header } from './components/Header';
import { LabInput } from './components/LabInput';
import { LabResult } from './components/LabResult';
import { SimulationResult, UserLevel, ExperimentInput, LabState } from './types';
import { runSimulation } from './services/geminiService';
import { FlaskConical, Beaker, AlertTriangle, RotateCcw, Clock } from 'lucide-react';

const App: React.FC = () => {
  const [userLevel, setUserLevel] = useState<UserLevel>(UserLevel.Intermediate);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [labState, setLabState] = useState<LabState | null>(null);
  const [error, setError] = useState<{message: string, isQuota: boolean} | null>(null);

  const handleSimulate = async (input: ExperimentInput) => {
    setIsLoading(true);
    setError(null);
    
    const inputWithState = {
      ...input,
      previousState: labState
    };

    try {
      const simulationData = await runSimulation(inputWithState, userLevel);
      setResult(simulationData);
      setLabState(simulationData.currentState);
    } catch (err: any) {
      const isQuota = err.message?.toLowerCase().includes('limit') || err.message?.toLowerCase().includes('capacity') || err.message?.toLowerCase().includes('quota');
      setError({
        message: err.message || "An unexpected error occurred during the simulation.",
        isQuota: !!isQuota
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setLabState(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      <Header userLevel={userLevel} onUserLevelChange={setUserLevel} />

      <main className="flex-grow container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input Bench */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="bg-science-50 px-6 py-4 border-b border-science-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FlaskConical className="w-5 h-5 text-science-600" />
                  <h2 className="font-semibold text-science-900">
                    {labState ? 'Lab Controls' : 'Setup Experiment'}
                  </h2>
                </div>
                {labState && (
                  <button 
                    onClick={handleReset}
                    className="text-xs text-slate-500 hover:text-red-600 flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset Lab
                  </button>
                )}
              </div>
              <div className="p-6">
                <LabInput 
                  onSimulate={handleSimulate} 
                  isLoading={isLoading} 
                  labState={labState}
                  suggestedActions={result?.nextActions}
                />
              </div>
            </div>

            {/* Introduction / Info */}
            {!labState && !isLoading && !error && (
              <div className="bg-white/50 border border-dashed border-slate-300 rounded-xl p-6 text-slate-500 text-sm">
                <h3 className="font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <Beaker className="w-4 h-4" />
                  Virtual Lab Simulator
                </h3>
                <ul className="list-disc list-inside space-y-1 ml-1">
                  <li>Start by initializing your first container.</li>
                  <li>Manage multiple beakers and flasks independently.</li>
                  <li>Transfer liquids between containers.</li>
                  <li>Observe complex interactions in real-time.</li>
                </ul>
              </div>
            )}
          </div>

          {/* Right Column: Output/Notebook */}
          <div className="lg:col-span-7">
            {error && (
              <div className={`border rounded-xl p-5 flex items-start gap-4 mb-6 animate-fade-in ${error.isQuota ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-red-50 border-red-200 text-red-700'}`}>
                {error.isQuota ? <Clock className="w-6 h-6 flex-shrink-0 mt-0.5 text-amber-600" /> : <AlertTriangle className="w-6 h-6 flex-shrink-0 mt-0.5 text-red-600" />}
                <div>
                  <h3 className="font-bold text-lg">{error.isQuota ? 'Lab Capacity Reached' : 'Simulation Error'}</h3>
                  <p className="text-sm opacity-90 leading-relaxed mt-1">{error.message}</p>
                  {error.isQuota && (
                    <p className="text-xs mt-3 font-medium text-amber-700">Suggestion: Free-tier API keys have strict rate limits. Try again in 10-15 seconds.</p>
                  )}
                </div>
              </div>
            )}

            {result ? (
              <LabResult result={result} />
            ) : isLoading ? (
              <div className="flex flex-col items-center justify-center h-96 bg-white rounded-2xl shadow-sm border border-slate-200 animate-pulse">
                <div className="relative w-16 h-16 mb-4">
                  <div className="absolute top-0 left-0 w-full h-full border-4 border-science-100 rounded-full"></div>
                  <div className="absolute top-0 left-0 w-full h-full border-4 border-science-500 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="text-science-700 font-medium">Processing Reaction...</p>
                <p className="text-slate-400 text-sm mt-2">Checking safety protocols and retrying if necessary</p>
              </div>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-slate-100/50 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400">
                <FlaskConical className="w-12 h-12 mb-3 opacity-20" />
                <p>Ready for experimentation</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
