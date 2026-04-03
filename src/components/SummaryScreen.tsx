import React, { useRef } from 'react';
import { Download, Home, ChartBar, CheckCircle, RotateCcw, AlertCircle, Trophy, Medal, Star, Clock, Calendar, Smile, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import html2canvas from 'html2canvas';
import { Stats } from '../types';
import { cn } from '../lib/utils';
import { MEDALS } from '../constants/medals';

interface SummaryScreenProps {
  studentName: string;
  lessonName: string;
  secondsElapsed: number;
  stats: Stats;
  totalCards: number;
  attemptCount: number;
  theme: 'light' | 'dark' | 'paper';
  onHome: () => void;
  onShowLeaderboard?: () => void;
  onShowMedals?: () => void;
}

export const SummaryScreen: React.FC<SummaryScreenProps> = ({
  studentName,
  lessonName,
  secondsElapsed,
  stats,
  totalCards,
  attemptCount,
  theme,
  onHome,
  onShowLeaderboard,
  onShowMedals
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const m = Math.floor(secondsElapsed / 60);
  const s = secondsElapsed % 60;
  const timeString = `${m} phút ${s} giây`;

  const avgTime = stats.totalReviewed > 0 ? secondsElapsed / stats.totalReviewed : 0;
  
  const isQuiz = stats.quizTotal !== undefined;
  const quizPercentage = isQuiz ? Math.round((stats.quizScore! / stats.quizTotal!) * 100) : 0;

  const tooFast = !isQuiz && avgTime < 3 && stats.totalReviewed > 5;
  const isIdle = stats.idleDetected;
  const isCheating = tooFast || isIdle;

  let levelName = "Khởi Động";
  let bgColor = "bg-blue-600";
  let icon = "🌱";
  let quote = "Làm nóng máy vậy là tốt, nhưng bạn cần kiên trì học ít nhất 5 phút để được xét nhận các Huy chương hạng cao nhé!";

  if (isQuiz) {
    if (quizPercentage >= 90) {
      levelName = "Xuất Sắc"; bgColor = "bg-violet-600"; icon = "👑";
      quote = "Quá tuyệt vời! Bạn đã nắm vững toàn bộ kiến thức bài học này.";
    } else if (quizPercentage >= 75) {
      levelName = "Giỏi"; bgColor = "bg-emerald-600"; icon = "🏆";
      quote = "Rất tốt! Bạn đã hoàn thành bài trắc nghiệm với kết quả ấn tượng.";
    } else if (quizPercentage >= 50) {
      levelName = "Khá"; bgColor = "bg-blue-600"; icon = "🥇";
      quote = "Nỗ lực tốt! Hãy ôn tập thêm những câu sai để đạt điểm tối đa nhé.";
    } else {
      levelName = "Cố Gắng"; bgColor = "bg-orange-600"; icon = "🥈";
      quote = "Đừng nản lòng! Mỗi lần sai là một lần học, hãy thử lại lần nữa nhé.";
    }
  } else if (isCheating) {
    levelName = "Gian Lận"; bgColor = "bg-red-700"; icon = "🚫";
    quote = isIdle 
      ? "Bạn đã để thẻ quá lâu (trên 5 phút) mà không tương tác. Hệ thống đánh giá bạn không thực sự học. Vui lòng học lại!"
      : "Bạn đang lật thẻ quá nhanh (dưới 3 giây/thẻ). Đây không phải là cách học hiệu quả. Vui lòng học lại!";
  } else if (avgTime < 5 && stats.totalReviewed > 5) {
    levelName = "Cảnh Báo"; bgColor = "bg-red-600"; icon = "☹️";
    quote = "Bạn đang lật thẻ hơi nhanh! Hãy dành thêm thời gian để ghi nhớ sâu hơn nhé.";
  } else if (secondsElapsed >= 300) {
    if (avgTime <= 15) {
      levelName = "Xuất Sắc"; bgColor = "bg-violet-600"; icon = "👑";
      quote = "Phản xạ đỉnh cao! Bạn xứng đáng với Vương miện vinh quang này.";
    } else if (avgTime <= 30) {
      levelName = "Giỏi"; bgColor = "bg-amber-500"; icon = "🏆";
      quote = "Tuyệt vời! Bạn là một chiến binh thực thụ trên đấu trường công thức.";
    } else if (avgTime <= 60) {
      levelName = "Khá"; bgColor = "bg-slate-500"; icon = "🥇";
      quote = "Rất nỗ lực! Bạn đã nắm vững kiến thức, chỉ cần rèn luyện thêm chút tốc độ.";
    } else {
      levelName = "Trung Bình"; bgColor = "bg-orange-600"; icon = "🥈";
      quote = "Bạn đã hoàn thành bài học, hãy cố gắng cải thiện tốc độ vào lần sau nhé!";
    }
  }

  const handleDownload = async () => {
    if (cardRef.current) {
      const canvas = await html2canvas(cardRef.current, { 
        scale: 2,
        backgroundColor: theme === 'dark' ? '#0f172a' : theme === 'paper' ? '#f4ecd8' : '#f8fafc'
      });
      const link = document.createElement('a');
      link.download = `MathFlash_ChungNhan_${studentName}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  const today = new Date().toLocaleDateString('vi-VN');

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-2 md:p-4 overflow-hidden h-full">
      <div className="max-w-md w-full flex flex-col gap-3 h-full max-h-screen overflow-y-auto pb-4 no-scrollbar">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          ref={cardRef} 
          className={cn(
            "rounded-[2rem] shadow-2xl overflow-hidden relative border-8 border-double p-1",
            theme === 'paper' ? "bg-[#fdfaf1] border-[#dcd0b4]" : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
          )}
        >
          <div className={cn("border-2 rounded-[1.8rem] overflow-hidden", theme === 'paper' ? "border-[#dcd0b4]" : "border-slate-100 dark:border-slate-600")}>
            <div className={`${bgColor} p-6 text-white text-center relative overflow-hidden`}>
              {/* Decorative elements */}
              <div className="absolute -top-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
              <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-black/10 rounded-full blur-2xl"></div>
              
              <div className="relative z-10">
                <div className="flex justify-center mb-2">
                  <div className="bg-white/20 backdrop-blur-md p-3 rounded-full border border-white/30 shadow-inner">
                    <Trophy className="w-10 h-10 text-yellow-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.6)]" />
                  </div>
                </div>
                <h2 className="text-xs font-black uppercase tracking-[0.3em] mb-1 opacity-80">Chứng nhận hoàn thành</h2>
                <h3 className="text-2xl font-black mb-1 drop-shadow-md">{studentName}</h3>
                <div className="h-0.5 w-16 bg-white/40 mx-auto mb-3"></div>
                <p className="text-sm font-bold bg-black/20 inline-block px-4 py-1 rounded-full backdrop-blur-sm border border-white/10">
                  {lessonName}
                </p>
              </div>
            </div>

            <div className={cn("p-5", theme === 'paper' ? "bg-[#f4ecd8]/30" : "bg-slate-50 dark:bg-slate-900/50")}>
              <div className="flex justify-around mb-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-slate-400 mb-1">
                    <Clock className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Thời gian</span>
                  </div>
                  <p className={cn("text-lg font-black", theme === 'paper' ? "text-[#433422]" : "text-slate-800 dark:text-white")}>{m}:{s.toString().padStart(2, '0')}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-slate-400 mb-1">
                    <Star className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Xếp loại</span>
                  </div>
                  <p className="text-lg font-black text-indigo-600 dark:text-indigo-400">{levelName}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-slate-400 mb-1">
                    <Calendar className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Ngày học</span>
                  </div>
                  <p className={cn("text-lg font-black", theme === 'paper' ? "text-[#433422]" : "text-slate-800 dark:text-white")}>{today}</p>
                </div>
              </div>

              <div className={cn("rounded-2xl p-4 shadow-sm border mb-5", theme === 'paper' ? "bg-[#fdfaf1] border-[#dcd0b4]" : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700")}>
                <p className={cn("text-center italic text-xs leading-relaxed mb-4 px-2", theme === 'paper' ? "text-[#433422]/80" : "text-slate-600 dark:text-slate-300")}>
                  "{quote}"
                </p>
                
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {isQuiz ? (
                    <div className={cn("col-span-3 flex flex-col items-center p-4 rounded-xl border", theme === 'paper' ? "bg-emerald-50 border-emerald-300" : "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800/50")}>
                      <div className="text-4xl font-black text-emerald-600 dark:text-emerald-400 mb-1">{stats.quizScore}/{stats.quizTotal}</div>
                      <div className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Điểm số trắc nghiệm</div>
                      {stats.earnedMedalId && (
                        <motion.div 
                          initial={{ scale: 0, rotate: -20 }}
                          animate={{ scale: 1, rotate: 0 }}
                          className="mt-3 flex flex-col items-center gap-1 bg-amber-100 dark:bg-amber-900/30 p-3 rounded-2xl border-2 border-amber-300 dark:border-amber-700 shadow-lg"
                        >
                          <span className="text-5xl drop-shadow-md">
                            {MEDALS.find(m => m.id === stats.earnedMedalId)?.icon}
                          </span>
                          <span className="text-[10px] font-black text-amber-700 dark:text-amber-400 uppercase tracking-widest">Huy chương đạt được!</span>
                        </motion.div>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className={cn("flex flex-col items-center p-2 rounded-xl border", theme === 'paper' ? "bg-[#f4ecd8]/50 border-[#dcd0b4]" : "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800/50")}>
                        <Smile className="w-5 h-5 text-emerald-500 mb-1" />
                        <span className="text-[9px] font-bold text-emerald-600 uppercase">Dễ</span>
                        <span className={cn("text-lg font-black", theme === 'paper' ? "text-[#433422]" : "text-emerald-700 dark:text-emerald-400")}>{stats.easy}</span>
                      </div>
                      <div className={cn("flex flex-col items-center p-2 rounded-xl border", theme === 'paper' ? "bg-[#f4ecd8]/50 border-[#dcd0b4]" : "bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-800/50")}>
                        <Zap className="w-5 h-5 text-amber-500 mb-1" />
                        <span className="text-[9px] font-bold text-amber-600 uppercase">Vừa</span>
                        <span className={cn("text-lg font-black", theme === 'paper' ? "text-[#433422]" : "text-amber-700 dark:text-amber-400")}>{stats.medium}</span>
                      </div>
                      <div className={cn("flex flex-col items-center p-2 rounded-xl border", theme === 'paper' ? "bg-[#f4ecd8]/50 border-[#dcd0b4]" : "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-800/50")}>
                        <Trophy className="w-5 h-5 text-indigo-500 mb-1" />
                        <span className="text-[9px] font-bold text-indigo-600 uppercase">Khó</span>
                        <span className={cn("text-lg font-black", theme === 'paper' ? "text-[#433422]" : "text-indigo-700 dark:text-indigo-400")}>{stats.hard}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Time Statistics Section */}
                <div className="grid grid-cols-3 gap-2 border-t pt-4 border-slate-100 dark:border-slate-700">
                  <div className="text-center">
                    <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Trung bình</p>
                    <p className={cn("text-sm font-black", theme === 'paper' ? "text-[#433422]" : "text-slate-700 dark:text-slate-200")}>
                      {stats.averageTimePerQuestion ? stats.averageTimePerQuestion.toFixed(1) : '0'}s
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Nhanh nhất</p>
                    <p className={cn("text-sm font-black text-emerald-600 dark:text-emerald-400")}>
                      {stats.minTimePerQuestion ? stats.minTimePerQuestion : '0'}s
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Lâu nhất</p>
                    <p className={cn("text-sm font-black text-rose-600 dark:text-rose-400")}>
                      {stats.maxTimePerQuestion ? stats.maxTimePerQuestion : '0'}s
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center px-2">
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{isQuiz ? 'Lần làm bài' : 'Lần học'} thứ: {attemptCount}</span>
                  <span className={cn("text-xl font-black", theme === 'paper' ? "text-[#433422]" : "text-slate-800 dark:text-white")}>{stats.totalReviewed} {isQuiz ? 'câu hỏi' : 'lượt ôn'}</span>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 justify-end">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase">MathFlash Verified</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className={cn(
          "grid gap-3 shrink-0",
          onShowLeaderboard ? "grid-cols-3" : "grid-cols-2"
        )}>
          <button onClick={handleDownload} className="py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl flex justify-center items-center gap-2 shadow-lg transition-all active:scale-95">
            <Download className="w-5 h-5" /> <span className="text-sm hidden md:inline">Lưu</span>
          </button>
          {onShowLeaderboard && !isCheating && (
            <button onClick={onShowLeaderboard} className="py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl flex justify-center items-center gap-2 shadow-lg transition-all active:scale-95">
              <Trophy className="w-5 h-5" /> <span className="text-sm hidden md:inline">Xếp hạng</span>
            </button>
          )}
          <button onClick={onShowMedals} className="py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-2xl flex justify-center items-center gap-2 shadow-lg transition-all active:scale-95">
            <Medal className="w-5 h-5" /> <span className="text-sm hidden md:inline">Huy chương</span>
          </button>
          <button 
            onClick={onHome} 
            className={cn(
              "py-3.5 font-bold rounded-2xl flex justify-center items-center gap-2 shadow-md border transition-all active:scale-95",
              isCheating 
                ? "bg-red-600 text-white border-red-700 hover:bg-red-700 col-span-2" 
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"
            )}
          >
            {isCheating ? <RotateCcw className="w-5 h-5" /> : <Home className="w-5 h-5" />}
            <span className="text-sm">{isCheating ? "Yêu cầu học lại" : "Trang Chủ"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
