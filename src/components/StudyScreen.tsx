import React, { useState, useEffect } from 'react';
import { LogOut, Clock, Zap, Flame, Rocket, Trophy, HelpCircle, Lightbulb, RotateCcw, AlertCircle, CheckCircle, Sparkles, Smile, Heart, Camera, CameraOff, RefreshCw, Music, Music2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MathRenderer } from './MathRenderer';
import { SmartCamera } from './SmartCamera';
import { Card, Rating } from '../types';
import { cn } from '@/src/lib/utils';

interface StudyScreenProps {
  studentName: string;
  className: string;
  lessonName: string;
  cards: Card[];
  queue: number[];
  onRating: (rating: Rating, timeSpent: number, isIdle?: boolean) => void;
  onExit: () => void;
  secondsElapsed: number;
  totalReviewed: number;
  theme: 'light' | 'dark' | 'paper';
  isMusicEnabled: boolean;
  onToggleMusic: () => void;
}

export const StudyScreen: React.FC<StudyScreenProps> = ({
  studentName,
  className,
  lessonName,
  cards,
  queue,
  onRating,
  onExit,
  secondsElapsed,
  totalReviewed,
  theme,
  isMusicEnabled,
  onToggleMusic
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [feedback, setFeedback] = useState<Rating | null>(null);
  const [isSmartMode, setIsSmartMode] = useState(false);
  const [showSmartGuide, setShowSmartGuide] = useState(false);
  const [timeOnCurrentCard, setTimeOnCurrentCard] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeOnCurrentCard(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setTimeOnCurrentCard(0);
    setIsFlipped(false);
  }, [queue[0]]);

  const currentCardIndex = queue[0];
  const currentCard = cards[currentCardIndex];

  const m = Math.floor(secondsElapsed / 60).toString().padStart(2, '0');
  const s = (secondsElapsed % 60).toString().padStart(2, '0');

  const progress = Math.min(100, Math.max(0, Math.round(((cards.length - queue.length) / cards.length) * 100)));
  
  const avgTime = totalReviewed > 0 ? secondsElapsed / totalReviewed : 0;
  let gradeIcon = "🌱";
  let gradeText = "Khởi Động";
  let gradeColor = "text-blue-500 bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800";

  if (theme === 'paper') {
    gradeColor = "text-blue-700 bg-blue-100/50 border-blue-300";
  }

  if (totalReviewed > 5 && avgTime < 5) {
    gradeIcon = "☹️"; gradeText = "Cảnh Báo"; gradeColor = theme === 'paper' ? "text-red-700 bg-red-100/50 border-red-300" : "text-red-500 bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800";
  } else if (secondsElapsed >= 300) {
    if (avgTime <= 15) {
      gradeIcon = "👑"; gradeText = "Xuất Sắc"; gradeColor = theme === 'paper' ? "text-violet-800 bg-violet-100/50 border-violet-300" : "text-violet-600 bg-violet-50 dark:bg-violet-900/30 border-violet-200 dark:border-violet-800";
    } else if (avgTime <= 30) {
      gradeIcon = "🏆"; gradeText = "Giỏi"; gradeColor = theme === 'paper' ? "text-amber-800 bg-amber-100/50 border-amber-300" : "text-amber-500 bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800";
    } else if (avgTime <= 60) {
      gradeIcon = "🥇"; gradeText = "Khá"; gradeColor = theme === 'paper' ? "text-slate-800 bg-slate-200/50 border-slate-300" : "text-slate-600 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700";
    } else {
      gradeIcon = "🥈"; gradeText = "Trung Bình"; gradeColor = theme === 'paper' ? "text-orange-800 bg-orange-100/50 border-orange-300" : "text-orange-500 bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800";
    }
  }

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleRatingClick = (rating: Rating, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isFlipped) return; // Only allow rating when flipped
    setFeedback(rating);
    setTimeout(() => {
      onRating(rating, timeOnCurrentCard, timeOnCurrentCard > 300);
      setIsFlipped(false);
      setFeedback(null);
    }, 500);
  };

  const handleSmartRating = (rating: Rating) => {
    if (!isFlipped) return;
    setFeedback(rating);
    setTimeout(() => {
      onRating(rating, timeOnCurrentCard, timeOnCurrentCard > 300);
      setIsFlipped(false);
      setFeedback(null);
    }, 500);
  };

  const toggleSmartMode = () => {
    const newMode = !isSmartMode;
    setIsSmartMode(newMode);
    if (newMode) {
      setShowSmartGuide(true);
      // Auto hide after 8 seconds
      setTimeout(() => setShowSmartGuide(false), 8000);
    } else {
      setShowSmartGuide(false);
    }
  };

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
            theme === 'paper' ? "bg-blue-100 text-blue-900" : "bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300"
          )}>{lessonName}</span>
          
          <div className={cn("flex items-center px-1.5 py-0.5 md:px-3 md:py-1 rounded-full text-[9px] md:text-sm font-bold ml-1 shrink-0 border", gradeColor)}>
            <span className="mr-0.5">{gradeIcon}</span> <span className="hidden md:inline">{gradeText}</span>
          </div>

          <div className={cn(
            "flex items-center gap-1 px-1.5 py-0.5 md:px-3 md:py-1 rounded-full text-[9px] md:text-sm font-bold ml-1 shrink-0",
            theme === 'paper' ? "bg-slate-200 text-slate-800" : "text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700"
          )}>
            <Clock className="w-2.5 h-2.5 md:w-4 md:h-4" /> <span>{m}:{s}</span>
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
          <button 
            onClick={toggleSmartMode} 
            className={cn(
              "p-1 md:p-2 rounded-lg flex items-center gap-1 font-bold transition-all",
              isSmartMode ? "text-blue-600 bg-blue-50 dark:bg-blue-900/30" : "text-slate-400 hover:text-slate-600"
            )}
            title={isSmartMode ? "Tắt chế độ thông minh" : "Bật chế độ thông minh"}
          >
            {isSmartMode ? <Camera className="w-4 h-4 md:w-5 md:h-5" /> : <CameraOff className="w-4 h-4 md:w-5 md:h-5" />}
            <span className="hidden md:inline">Smart Mode</span>
          </button>
          <button onClick={onExit} className="text-red-500 hover:text-red-600 p-1 md:p-2 rounded-lg flex items-center gap-1 font-bold">
            <LogOut className="w-4 h-4 md:w-5 md:h-5" /> <span className="hidden md:inline">Thoát</span>
          </button>
        </div>
      </div>

      {/* Energy Bar */}
      <div className={cn(
        "w-full px-3 md:px-8 py-1.5 md:py-3 border-b flex flex-col gap-1 shrink-0",
        theme === 'paper' ? "bg-[var(--color-paper-bg)] border-[var(--color-paper-border)]" : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700"
      )}>
        <div className="flex justify-between items-center text-[9px] md:text-xs font-bold uppercase tracking-wider">
          <span className={cn(
            "flex items-center gap-1",
            theme === 'paper' ? "text-blue-800" : "text-blue-600 dark:text-blue-400"
          )}>
            <Zap className="w-2.5 h-2.5" /> {progress < 30 ? 'Khởi động' : progress < 70 ? 'Tăng tốc' : 'Bứt phá'} ({progress}%)
          </span>
          <span className="text-slate-400">Mục tiêu: 100%</span>
        </div>
        <div className={cn(
          "w-full h-2 md:h-3 rounded-full overflow-hidden shadow-inner relative",
          theme === 'paper' ? "bg-slate-200" : "bg-slate-100 dark:bg-slate-700"
        )}>
          <div 
            className={cn(
              "h-full transition-all duration-500 rounded-full relative overflow-hidden",
              progress < 30 ? "bg-blue-500" : progress < 70 ? "bg-orange-500" : "bg-red-500"
            )}
            style={{ width: `${progress}%` }}
          >
            <div className="absolute top-0 bottom-0 left-0 bg-white/30 w-1/2 animate-shimmer"></div>
          </div>
        </div>
      </div>

      {/* Card Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-2 md:p-4 w-full max-w-6xl mx-auto overflow-hidden">
        <div 
          className="w-full h-full max-h-[65vh] md:max-h-[500px] relative perspective-1000 cursor-pointer mb-3"
          onClick={handleFlip}
        >
          {/* Feedback Overlay */}
          <AnimatePresence>
            {feedback && (
              <motion.div 
                initial={{ scale: 0.5, opacity: 0, y: 20 }}
                animate={{ scale: 1.2, opacity: 1, y: 0 }}
                exit={{ scale: 1.5, opacity: 0, y: -50 }}
                className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none"
              >
                <div className="flex flex-col items-center gap-4">
                  {feedback === 'easy' && (
                    <>
                      <div className="p-8 bg-emerald-100/80 dark:bg-emerald-900/80 rounded-full backdrop-blur-sm shadow-2xl border-4 border-emerald-500">
                        <Smile className="w-24 h-24 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400 drop-shadow-lg uppercase tracking-widest">Tuyệt vời!</span>
                    </>
                  )}
                  {feedback === 'medium' && (
                    <>
                      <div className="p-8 bg-amber-100/80 dark:bg-amber-900/80 rounded-full backdrop-blur-sm shadow-2xl border-4 border-amber-500">
                        <Zap className="w-24 h-24 text-amber-600 dark:text-amber-400" />
                      </div>
                      <span className="text-3xl font-black text-amber-600 dark:text-amber-400 drop-shadow-lg uppercase tracking-widest">Cố gắng lên!</span>
                    </>
                  )}
                  {feedback === 'hard' && (
                    <>
                      <div className="p-10 bg-indigo-100/80 dark:bg-indigo-900/80 rounded-full backdrop-blur-sm shadow-2xl border-4 border-indigo-500 relative">
                        <Trophy className="w-28 h-28 text-indigo-600 dark:text-indigo-400" />
                        <Sparkles className="absolute -top-2 -right-2 w-12 h-12 text-yellow-400 animate-pulse" />
                        <Sparkles className="absolute -bottom-2 -left-2 w-10 h-10 text-yellow-300 animate-bounce" />
                      </div>
                      <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400 drop-shadow-lg uppercase tracking-widest">Thử thách mới!</span>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className={cn("w-full h-full absolute transition-all duration-500 transform-style-3d shadow-xl rounded-2xl", isFlipped && "rotate-y-180")}>
            {/* Front */}
            <div className={cn(
              "absolute w-full h-full rounded-2xl backface-hidden flex flex-col items-center justify-center p-6 border-[8px]",
              theme === 'paper' ? "bg-[var(--color-paper-bg)] border-[var(--color-paper-border)]" : "bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600"
            )}>
              <span className={cn(
                "absolute top-4 left-4 font-bold uppercase flex items-center gap-1 text-xs",
                theme === 'paper' ? "text-slate-500" : "text-slate-400"
              )}>
                <HelpCircle className="w-4 h-4" /> Câu hỏi
              </span>
              <button 
                onClick={(e) => { e.stopPropagation(); setShowTips(!showTips); }}
                className={cn(
                  "absolute top-4 right-4 p-2 rounded-full border",
                  theme === 'paper' ? "text-amber-700 bg-amber-100 border-amber-300" : "text-amber-500 bg-amber-50 dark:bg-amber-900/30 border border-amber-200"
                )}
              >
                <Lightbulb className="w-5 h-5 animate-pulse" />
              </button>

              {showTips && (
                <div className={cn(
                  "absolute top-16 left-1/2 -translate-x-1/2 w-[90%] max-w-md border p-4 rounded-xl z-30 shadow-md",
                  theme === 'paper' ? "bg-amber-100 border-amber-300" : "bg-amber-50 dark:bg-amber-900/50 border border-amber-200"
                )}>
                  <h4 className="font-bold text-amber-600 mb-2">Bí kíp:</h4>
                  <ul className={cn(
                    "list-disc pl-5 text-sm",
                    theme === 'paper' ? "text-amber-900" : "text-amber-800 dark:text-amber-300"
                  )}>
                    <li>Tự nhẩm đáp án trước khi lật.</li>
                    <li>Đánh giá trung thực để app lặp lại thông minh.</li>
                  </ul>
                </div>
              )}

              <MathRenderer content={currentCard?.front || ''} className={cn(
                "font-bold text-center w-full overflow-y-auto max-h-[70%] px-4 text-2xl md:text-4xl",
                theme === 'paper' ? "text-[var(--color-paper-ink)]" : "text-slate-800 dark:text-white"
              )} />
              
              {!isFlipped && (
                <p className="absolute bottom-6 text-blue-600 bg-blue-100 px-6 py-2 rounded-full font-bold animate-bounce flex items-center gap-2">
                  <RotateCcw className="w-5 h-5" /> Chạm để lật thẻ
                </p>
              )}
            </div>

            {/* Back */}
            <div className={cn(
              "absolute w-full h-full rounded-2xl backface-hidden flex flex-col items-center justify-center p-6 border-[8px] rotate-y-180",
              theme === 'paper' ? "bg-[var(--color-paper-bg)] border-blue-300" : "bg-white dark:bg-slate-800 border-blue-400 dark:border-blue-700"
            )}>
              <span className="absolute top-4 left-4 text-blue-500 font-bold uppercase flex items-center gap-1 text-xs">
                <Lightbulb className="w-4 h-4" /> Đáp án
              </span>
              <MathRenderer content={currentCard?.back || ''} className={cn(
                "font-bold text-center w-full overflow-y-auto max-h-[80%] px-4 text-2xl md:text-4xl",
                theme === 'paper' ? "text-[var(--color-paper-ink)]" : "text-slate-800 dark:text-white"
              )} />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className={cn("w-full flex justify-center gap-2 md:gap-4 transition-all duration-500 pb-2 shrink-0", isFlipped ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none")}>
          <button 
            onClick={(e) => handleRatingClick('hard', e)} 
            className={cn(
              "group flex-1 max-w-[120px] md:max-w-[150px] py-3 md:py-4 rounded-xl font-bold flex flex-col items-center gap-0.5 md:gap-1 border-2 hover:scale-105 transition-transform shadow-md",
              theme === 'paper' ? "bg-indigo-100 text-indigo-900 border-indigo-300" : "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800"
            )}
          >
            <Trophy className="w-5 h-5 md:w-6 md:h-6 group-hover:rotate-12 transition-transform" /> 
            <span className="text-[9px] md:text-xs uppercase tracking-tighter">Rất Khó</span>
          </button>
          <button 
            onClick={(e) => handleRatingClick('medium', e)} 
            className={cn(
              "group flex-1 max-w-[120px] md:max-w-[150px] py-3 md:py-4 rounded-xl font-bold flex flex-col items-center gap-0.5 md:gap-1 border-2 hover:scale-105 transition-transform shadow-md",
              theme === 'paper' ? "bg-amber-100 text-amber-900 border-amber-300" : "bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
            )}
          >
            <Zap className="w-5 h-5 md:w-6 md:h-6 group-hover:scale-125 transition-transform" /> 
            <span className="text-[9px] md:text-xs uppercase tracking-tighter">Tạm Được</span>
          </button>
          <button 
            onClick={(e) => handleRatingClick('easy', e)} 
            className={cn(
              "group flex-1 max-w-[120px] md:max-w-[150px] py-3 md:py-4 rounded-xl font-bold flex flex-col items-center gap-0.5 md:gap-1 border-2 hover:scale-105 transition-transform shadow-md",
              theme === 'paper' ? "bg-emerald-100 text-emerald-900 border-emerald-300" : "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
            )}
          >
            <Smile className="w-5 h-5 md:w-6 md:h-6 group-hover:bounce transition-transform" /> 
            <span className="text-[9px] md:text-xs uppercase tracking-tighter">Dễ Quá</span>
          </button>
        </div>
      </div>
      <SmartCamera 
        isActive={isSmartMode} 
        onRating={handleSmartRating} 
        isFlipped={isFlipped} 
      />

      {/* Smart Mode Guide */}
      <AnimatePresence>
        {showSmartGuide && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none"
          >
            <div className={cn(
              "max-w-sm w-full p-6 rounded-3xl shadow-2xl border-2 pointer-events-auto",
              theme === 'paper' ? "bg-blue-50 border-blue-200 text-blue-900" : "bg-slate-900/95 border-blue-500 text-white backdrop-blur-md"
            )}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-blue-500 rounded-lg">
                    <Camera className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-black text-lg uppercase tracking-tight">Hướng dẫn Smart Mode</h3>
                </div>
                <button 
                  onClick={() => setShowSmartGuide(false)}
                  className="p-1 hover:bg-white/10 rounded-full transition-colors"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-3 bg-white/5 rounded-2xl border border-white/10">
                  <div className="w-10 h-10 flex items-center justify-center bg-indigo-500 rounded-xl shrink-0">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Quay đầu sang TRÁI</p>
                    <p className="text-[10px] opacity-70 uppercase font-black">Đánh giá: Rất Khó</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-3 bg-white/5 rounded-2xl border border-white/10">
                  <div className="w-10 h-10 flex items-center justify-center bg-emerald-500 rounded-xl shrink-0">
                    <Smile className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Quay đầu sang PHẢI</p>
                    <p className="text-[10px] opacity-70 uppercase font-black">Đánh giá: Dễ Quá</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-3 bg-white/5 rounded-2xl border border-white/10">
                  <div className="w-10 h-10 flex items-center justify-center bg-amber-500 rounded-xl shrink-0">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Cúi đầu / Nghiêng đầu / Há miệng</p>
                    <p className="text-[10px] opacity-70 uppercase font-black">Đánh giá: Tạm Được</p>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setShowSmartGuide(false)}
                className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors shadow-lg active:scale-95"
              >
                Đã hiểu, bắt đầu học!
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
