import React from 'react';
import { Atom, Settings } from 'lucide-react';
import { UserLevel } from '../types';

interface HeaderProps {
  userLevel: UserLevel;
  onUserLevelChange: (level: UserLevel) => void;
}

export const Header: React.FC<HeaderProps> = ({ userLevel, onUserLevelChange }) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-6xl">
        <div className="flex items-center gap-3">
          <div className="bg-science-600 p-2 rounded-lg text-white">
            <Atom className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-tight">ChemLab AI</h1>
            <p className="text-xs text-slate-500 font-mono">v1.0.0 // Gemini-3-Pro</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 bg-slate-100 rounded-full px-4 py-1.5 border border-slate-200">
            <Settings className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-600 font-medium mr-2">Proficiency:</span>
            <select
              value={userLevel}
              onChange={(e) => onUserLevelChange(e.target.value as UserLevel)}
              className="bg-transparent text-sm font-semibold text-science-700 outline-none cursor-pointer hover:text-science-900 transition-colors"
            >
              {Object.values(UserLevel).map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </header>
  );
};