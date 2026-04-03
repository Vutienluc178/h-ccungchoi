import React from 'react';
import { motion } from 'motion/react';
import { MEDALS, Medal } from '../constants/medals';
import { cn } from '../lib/utils';
import { Trophy, X } from 'lucide-react';

interface MedalGalleryProps {
  earnedMedalIds: number[];
  onClose: () => void;
  theme: 'light' | 'dark' | 'paper';
}

export const MedalGallery: React.FC<MedalGalleryProps> = ({ earnedMedalIds, onClose, theme }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className={cn(
          "w-full max-w-2xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]",
          theme === 'paper' ? "bg-[#fdfaf1] border-4 border-[#dcd0b4]" : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        )}
      >
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-amber-100 dark:bg-amber-900/30 p-2 rounded-xl">
              <Trophy className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-800 dark:text-white">Bộ sưu tập Huy chương</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Bạn đã đạt được {earnedMedalIds.length}/100</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-4 md:grid-cols-5 gap-4 no-scrollbar">
          {MEDALS.map((medal) => {
            const isEarned = earnedMedalIds.includes(medal.id);
            return (
              <div 
                key={medal.id}
                className={cn(
                  "flex flex-col items-center gap-2 p-3 rounded-2xl transition-all border-2",
                  isEarned 
                    ? "bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800/50" 
                    : "bg-slate-50 dark:bg-slate-800/50 border-transparent grayscale opacity-40"
                )}
                title={medal.name + ": " + medal.requirement}
              >
                <span className="text-3xl md:text-4xl drop-shadow-sm">{medal.icon}</span>
                <span className="text-[10px] font-bold text-center leading-tight text-slate-600 dark:text-slate-400">
                  {medal.name}
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
};
