import React, { useState, useMemo } from 'react';
import { LogOut, Clock, Zap, HelpCircle, CheckCircle2, XCircle, ArrowRight, Info, Music, Music2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { MathRenderer } from './MathRenderer';
import { QuizQuestion } from '../types';
import { cn } from '@/src/lib/utils';
import { playMarioSound } from '../lib/sounds';

interface QuizScreenProps {
  studentName: string;
  className: string;
  lessonName: string;
  questions: QuizQuestion[];
  onFinish: (score: number, total: number, timeStats?: { average: number, max: number, min: number }) => void;
  onExit: () => void;
  secondsElapsed: number;
  theme: 'light' | 'dark' | 'paper';
  isMusicEnabled: boolean;
  onToggleMusic: () => void;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({
  studentName,
  className,
  lessonName,
  questions,
  onFinish,
  onExit,
  secondsElapsed,
  theme,
  isMusicEnabled,
  onToggleMusic
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [timeOnCurrentQuestion, setTimeOnCurrentQuestion] = useState(0);
  const [questionTimes, setQuestionTimes] = useState<number[]>([]);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTimeOnCurrentQuestion(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  React.useEffect(() => {
    setTimeOnCurrentQuestion(0);
  }, [currentIndex]);

  const currentQuestion = questions[currentIndex];

  const shuffledOptions = useMemo(() => {
    if (!currentQuestion) return [];
    const opts = currentQuestion.options.map((text) => ({ 
      text, 
      isCorrect: text === currentQuestion.correctAnswer 
    }));
    return opts.sort(() => Math.random() - 0.5);
  }, [currentIndex, currentQuestion]);

  const m = Math.floor(secondsElapsed / 60).toString().padStart(2, '0');
  const s = (secondsElapsed % 60).toString().padStart(2, '0');

  const progress = Math.round(((currentIndex) / questions.length) * 100);

  const handleOptionClick = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);
    if (shuffledOptions[index].isCorrect) {
      setScore(prev => prev + 1);
      playMarioSound('correct');
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff']
      });
    } else {
      playMarioSound('incorrect');
    }
  };

  const handleNext = () => {
    const newTimes = [...questionTimes, timeOnCurrentQuestion];
    setQuestionTimes(newTimes);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowExplanation(false);
    } else {
      const average = newTimes.reduce((a, b) => a + b, 0) / newTimes.length;
      const max = Math.max(...newTimes);
      const min = Math.min(...newTimes);
      onFinish(score, questions.length, { average, max, min });
    }
  };

  const optionColors = [
    "bg-rose-500",
    "bg-blue-500",
    "bg-amber-500",
    "bg-emerald-500"
  ];

  const shapes = [
    <div key="tri" className="w-6 h-6 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[20px] border-b-white/40" />,
    <div key="sq" className="w-5 h-5 bg-white/40 rotate-45" />,
    <div key="cir" className="w-6 h-6 rounded-full border-4 border-white/40" />,
    <div key="hex" className="w-5 h-5 bg-white/40 rounded-sm" />
  ];

  return (
    <div className="flex-1 flex flex-col h-full w-full overflow-hidden">
      {/* Header */}
      <div className={cn(
        "shadow-sm p-2 md:p-4 flex justify-between items-center px-3 md:px-8 shrink-0",
        theme === 'paper' ? "bg-[var(--color-paper-bg)] border-b border-[var(--color-paper-border)]" : "bg-white dark:bg-slate-800"
      )}>
        <div className="flex items-center gap-1 md:gap-3 overflow-hidden">
          <span className={cn(
            "font-bold text-[10px] md:text-base truncate max-w-[80px]",
            theme === 'paper' ? "text-[var(--color-paper-ink)]" : "text-slate-700 dark:text-slate-200"
          )}>{studentName}</span>
          <span className="text-slate-300">-</span>
          <span className={cn(
            "font-bold text-[10px] md:text-base truncate max-w-[50px]",
            theme === 'paper' ? "text-[var(--color-paper-ink)]" : "text-slate-700 dark:text-slate-200"
          )}>{className}</span>
          <span className="text-slate-300">|</span>
          <span className={cn(
            "px-2 md:px-3 py-0.5 md:py-1 rounded-full text-[9px] md:text-sm font-bold truncate max-w-[100px]",
            theme === 'paper' ? "bg-emerald-100 text-emerald-900" : "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300"
          )}>{lessonName}</span>
          
          <div className={cn(
            "flex items-center gap-1 px-1.5 py-0.5 md:px-3 md:py-1 rounded-full text-[9px] md:text-sm font-bold ml-1 shrink-0",
            theme === 'paper' ? "bg-slate-200 text-slate-800" : "text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700"
          )}>
            <Clock className="w-2.5 h-2.5 md:w-4 md:h-4" /> <span>{m}:{s}</span>
          </div>
          <div className="ml-2 font-black text-blue-600 dark:text-blue-400 text-sm md:text-lg">
            {score}/{questions.length}
          </div>
        </div>
        <div className="flex items-center gap-1 md:gap-2">
          <button 
            onClick={onToggleMusic}
            className={cn(
              "p-1 md:p-2 rounded-lg flex items-center gap-1 font-bold transition-all",
              isMusicEnabled ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30" : "text-slate-400 hover:text-slate-600"
            )}
            title={isMusicEnabled ? "Tắt nhạc nền" : "Bật nhạc nền"}
          >
            {isMusicEnabled ? <Music className="w-4 h-4 md:w-5 md:h-5" /> : <Music2 className="w-4 h-4 md:w-5 md:h-5" />}
            <span className="hidden md:inline">Nhạc</span>
          </button>
          <button onClick={onExit} className="text-red-500 hover:text-red-600 p-1 md:p-2 rounded-lg flex items-center gap-1 font-bold">
            <LogOut className="w-4 h-4 md:w-5 md:h-5" /> <span className="hidden md:inline">Thoát</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 shrink-0">
        <motion.div 
          className="h-full bg-blue-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
        />
      </div>

      {/* Question Area */}
      <div className="flex-1 flex flex-col p-4 md:p-6 w-full max-w-5xl mx-auto overflow-y-auto">
        <div className={cn(
          "w-full rounded-2xl p-6 md:p-10 shadow-lg border-b-4 mb-6 relative overflow-hidden",
          theme === 'paper' ? "bg-[var(--color-paper-card)] border-[var(--color-paper-border)]" : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
        )}>
          <div className="flex items-center gap-2 text-slate-400 font-bold uppercase text-xs mb-4">
            <HelpCircle className="w-4 h-4" /> Câu hỏi {currentIndex + 1}/{questions.length}
          </div>
          
          <div className="flex flex-col md:flex-row gap-6 items-center">
            {currentQuestion.image && (
              <div className="w-full md:w-1/3 shrink-0">
                <img 
                  src={currentQuestion.image} 
                  alt="Question" 
                  className="w-full h-auto rounded-xl shadow-md border-2 border-slate-100 dark:border-slate-700"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
            <div className="flex-1">
              <MathRenderer 
                content={currentQuestion.question} 
                className={cn(
                  "text-xl md:text-3xl font-bold leading-tight",
                  theme === 'paper' ? "text-[var(--color-paper-ink)]" : "text-slate-800 dark:text-white"
                )} 
              />
            </div>
          </div>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mb-6">
          {shuffledOptions.map((opt, idx) => {
            const isCorrect = opt.isCorrect;
            const isSelected = selectedOption === idx;
            const showCorrect = isAnswered && isCorrect;
            const showWrong = isAnswered && isSelected && !isCorrect;

              return (
                <motion.button
                  key={idx}
                  whileHover={!isAnswered ? { scale: 1.02 } : {}}
                  whileTap={!isAnswered ? { scale: 0.98 } : {}}
                  onClick={() => handleOptionClick(idx)}
                  disabled={isAnswered}
                  className={cn(
                    "relative min-h-[80px] md:min-h-[110px] rounded-2xl p-4 flex items-center gap-4 text-left transition-all shadow-md border-b-4 quiz-option",
                    !isAnswered ? optionColors[idx] : (isCorrect ? "bg-emerald-500 border-emerald-700" : (isSelected ? "bg-rose-500 border-rose-700" : "bg-slate-300 dark:bg-slate-700 opacity-50 border-slate-400")),
                    "text-white"
                  )}
                >
                  <div className="shrink-0 w-8 h-8 flex items-center justify-center">
                    {shapes[idx]}
                  </div>
                  <div className="flex-1 font-bold text-base md:text-xl overflow-hidden break-words">
                    <MathRenderer content={opt.text} className="flex justify-center md:justify-start" />
                  </div>
                  <div className="shrink-0 w-8 h-8 flex items-center justify-center">
                    {showCorrect && <CheckCircle2 className="w-8 h-8 text-white animate-bounce" />}
                    {showWrong && <XCircle className="w-8 h-8 text-white animate-shake" />}
                  </div>
                </motion.button>
              );
          })}
        </div>

        {/* Feedback & Explanation */}
        <AnimatePresence>
          {isAnswered && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {currentQuestion.explanation && (
                <div className={cn(
                  "p-4 rounded-xl border-l-4",
                  theme === 'paper' ? "bg-blue-50 border-blue-400 text-blue-900" : "bg-blue-50 dark:bg-blue-900/20 border-blue-500 text-blue-800 dark:text-blue-200"
                )}>
                  <div className="flex items-center gap-2 font-bold mb-1">
                    <Info className="w-4 h-4" /> Giải thích:
                  </div>
                  <MathRenderer content={currentQuestion.explanation} className="text-sm md:text-base" />
                </div>
              )}

              <button 
                onClick={handleNext}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-xl shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                {currentIndex + 1 < questions.length ? "Câu tiếp theo" : "Hoàn thành"} <ArrowRight className="w-6 h-6" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
