import React, { useState, useEffect, useRef } from 'react';
import { GraduationCap, User as UserIcon, Users, BookMarked, Key, PlayCircle, Info, ShieldCheck, Moon, Sun, Trash2, Music, Music2, Trophy, LogOut } from 'lucide-react';
import { StudyScreen } from './components/StudyScreen';
import { QuizScreen } from './components/QuizScreen';
import { SummaryScreen } from './components/SummaryScreen';
import { MedalGallery } from './components/MedalGallery';
import { MEDALS } from './constants/medals';
import { ErrorBoundary } from './components/ErrorBoundary';
import { auth, db, signInWithGoogle, logout, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, arrayUnion } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { TeacherAuthModal, TeacherModal, PromptGeneratorModal, SaveCodeModal, AlertModal, GuideModal, ExitModal, PreStudyModal, ReviewModal, LeaderboardModal } from './components/Modals';
import { Card, Stats, SavedCode, StudyMode, Screen, Rating, QuizQuestion, LeaderboardEntry, UserProfile } from './types';
import { cn } from './lib/utils';
import { Eye, BookOpen } from 'lucide-react';

const MOTIVATIONAL_QUOTES = [
  "Đừng dừng lại khi mệt mỏi, hãy dừng lại khi đã xong!",
  "Kẻ thù lớn nhất của sự thành công là sự bỏ cuộc. Cố thêm một chút nữa nhé!",
  "Mỗi công thức bạn nhớ hôm nay sẽ là viên gạch xây tương lai ngày mai.",
  "Học tập là hạt giống của kiến thức, kiến thức là hạt giống của hạnh phúc.",
  "Trái ngọt luôn dành cho những người kiên trì đến phút cuối."
];

export default function App() {
  // UI State
  const [screen, setScreen] = useState<Screen>('setup');
  const [theme, setTheme] = useState<'light' | 'dark' | 'paper'>(() => {
    const saved = localStorage.getItem('mathflash_theme');
    if (saved === 'light' || saved === 'dark' || saved === 'paper') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark', 'paper');
    root.classList.add(theme);
    localStorage.setItem('mathflash_theme', theme);
  }, [theme]);

  // Form State
  const [studentName, setStudentName] = useState('');
  const [className, setClassName] = useState('');
  const [lessonName, setLessonName] = useState('');
  const [studyCode, setStudyCode] = useState('');
  const [mode, setMode] = useState<StudyMode>('spaced');
  const [savedCodes, setSavedCodes] = useState<SavedCode[]>(() => {
    try {
      const saved = localStorage.getItem('mathflash_saved_codes');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Study State
  const [cards, setCards] = useState<Card[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizLimit, setQuizLimit] = useState(20);
  const [leaderboardUrl, setLeaderboardUrl] = useState('');
  const [isMusicEnabled, setIsMusicEnabled] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (isMusicEnabled) {
      if (!audioRef.current) {
        // Use a chill lo-fi study track
        audioRef.current = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3');
        audioRef.current.loop = true;
        audioRef.current.volume = 0.2;
      }
      audioRef.current.play().catch(e => console.error("Audio play failed:", e));
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    }
    
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [isMusicEnabled]);

  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isMedalGalleryOpen, setIsMedalGalleryOpen] = useState(false);
  const [earnedMedalIds, setEarnedMedalIds] = useState<number[]>(() => {
    const saved = localStorage.getItem('mathflash_earned_medals');
    return saved ? JSON.parse(saved) : [];
  });
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
      if (currentUser) {
        setStudentName(currentUser.displayName || '');
      }
    });
    return () => unsubscribe();
  }, []);

  // Firestore Sync
  useEffect(() => {
    if (!user || !isAuthReady) return;

    const userRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const cloudMedals = data.medals || [];
        
        // Merge local and cloud medals
        const localMedals = JSON.parse(localStorage.getItem('mathflash_earned_medals') || '[]');
        const mergedMedals = Array.from(new Set([...cloudMedals, ...localMedals]));
        
        setEarnedMedalIds(mergedMedals);
        localStorage.setItem('mathflash_earned_medals', JSON.stringify(mergedMedals));

        // If cloud is missing local medals, update cloud
        if (mergedMedals.length > cloudMedals.length) {
          updateDoc(userRef, { medals: mergedMedals }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`));
        }
      } else {
        // Create initial profile
        const localMedals = JSON.parse(localStorage.getItem('mathflash_earned_medals') || '[]');
        setDoc(userRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          medals: localMedals
        }).catch(e => handleFirestoreError(e, OperationType.CREATE, `users/${user.uid}`));
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
    });

    return () => unsubscribe();
  }, [user, isAuthReady]);

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      showAlert("Đăng nhập thất bại. Vui lòng thử lại!");
    }
  };

  const handleLogout = () => {
    logout();
    setStudentName('');
  };
  const [queue, setQueue] = useState<number[]>([]);
  const [stats, setStats] = useState<Stats>({ easy: 0, medium: 0, hard: 0, totalReviewed: 0 });
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [scriptUrl, setScriptUrl] = useState('');

  // Modals State
  const [isTeacherAuthOpen, setIsTeacherAuthOpen] = useState(false);
  const [isTeacherOpen, setIsTeacherOpen] = useState(false);
  const [isPromptGeneratorOpen, setIsPromptGeneratorOpen] = useState(false);
  const [isSaveCodeOpen, setIsSaveCodeOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isExitOpen, setIsExitOpen] = useState(false);
  const [isPreStudyOpen, setIsPreStudyOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [teacherAuthError, setTeacherAuthError] = useState(false);
  const [exitQuote, setExitQuote] = useState('');
  const [attemptCount, setAttemptCount] = useState(0);

  const toggleTheme = () => {
    setTheme(prev => {
      if (prev === 'light') return 'paper';
      if (prev === 'paper') return 'dark';
      return 'light';
    });
  };

  useEffect(() => {
    let interval: number;
    if (screen === 'study') {
      interval = window.setInterval(() => {
        setSecondsElapsed(s => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [screen]);

  const showAlert = (msg: string) => setAlertMessage(msg);

  const parseCSV = (csvText: string) => {
    const lines = csvText.split('\n');
    const parsed: Card[] = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const parts = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
      if (parts.length >= 2) {
        const front = parts[0].replace(/^"|"$/g, '').trim();
        const back = parts[1].replace(/^"|"$/g, '').trim();
        if (front && back && front.toLowerCase() !== "câu hỏi") {
          parsed.push({ id: i, front, back });
        }
      }
    }
    return parsed;
  };

  const parseQuizCSV = (csvText: string) => {
    const lines = csvText.split('\n');
    const parsed: QuizQuestion[] = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const parts = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
      if (parts.length >= 5) {
        const question = parts[0].replace(/^"|"$/g, '').trim();
        const opt1 = parts[1].replace(/^"|"$/g, '').trim();
        const opt2 = parts[2].replace(/^"|"$/g, '').trim();
        const opt3 = parts[3].replace(/^"|"$/g, '').trim();
        const opt4 = parts[4].replace(/^"|"$/g, '').trim();
        const image = parts[5] ? parts[5].replace(/^"|"$/g, '').trim() : undefined;
        const explanation = parts[6] ? parts[6].replace(/^"|"$/g, '').trim() : undefined;
        
        if (question && opt1 && question.toLowerCase() !== "câu hỏi") {
          parsed.push({ 
            id: i, 
            question, 
            options: [opt1, opt2, opt3, opt4], 
            correctAnswer: opt1,
            image,
            explanation
          });
        }
      }
    }
    return parsed;
  };

  const startStudy = async () => {
    let actualSourceId = studyCode;
    let currentScriptUrl = '';
    let currentQuizLimit = quizLimit;

    try {
      if (studyCode.length > 20 && !studyCode.includes(' ')) {
        const decoded = JSON.parse(decodeURIComponent(escape(atob(studyCode))));
        if (decoded.s) {
          actualSourceId = decoded.s;
          currentScriptUrl = decoded.u || '';
          if (decoded.l && !lessonName) setLessonName(decoded.l);
          if (decoded.t) setMode(decoded.t === 'quiz' ? 'quiz' : 'spaced');
          if (decoded.lb) setLeaderboardUrl(decoded.lb);
          if (decoded.lim) {
            setQuizLimit(decoded.lim);
            currentQuizLimit = decoded.lim;
          }
        }
      }
    } catch {}

    if (!studentName || !className || !lessonName || !actualSourceId) {
      showAlert("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    setScreen('loading');
    setScriptUrl(currentScriptUrl);

    // Helper for proper shuffle
    const shuffleArray = <T,>(array: T[]): T[] => {
      const newArr = [...array];
      for (let i = newArr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
      }
      return newArr;
    };

    if (actualSourceId.toLowerCase() === 'demo') {
      if (mode === 'quiz') {
        const demoQuiz: QuizQuestion[] = [
          { id: 1, question: "Đạo hàm của $x^2$ là?", options: ["$2x$", "$x^2$", "$2$", "$x$"], correctAnswer: "$2x$", explanation: "Sử dụng công thức $(x^n)' = n \cdot x^{n-1}$" },
          { id: 2, question: "Diện tích hình tròn bán kính $R$?", options: ["$\pi R^2$", "$2\pi R$", "$\pi R$", "$2\pi R^2$"], correctAnswer: "$\pi R^2$" },
          { id: 3, question: "$\sin^2 x + \cos^2 x = ?$", options: ["$1$", "$0$", "$-1$", "$2$"], correctAnswer: "$1$" },
          { id: 4, question: "Nguyên hàm của $\cos x$ là?", options: ["$\sin x + C$", "$-\sin x + C$", "$\cos x + C$", "$\tan x + C$"], correctAnswer: "$\sin x + C$" },
          { id: 5, question: "Tiệm cận đứng của $y = \frac{1}{x-1}$?", options: ["$x=1$", "$x=0$", "$y=1$", "$y=0$"], correctAnswer: "$x=1$" }
        ];
        
        // Custom shuffle: first 15 questions in order (demo only has 5), rest shuffled
        const first15 = demoQuiz.slice(0, 15);
        const rest = demoQuiz.slice(15);
        const shuffledRest = shuffleArray(rest);
        const finalQuestions = [...first15, ...shuffledRest];
        
        setQuizQuestions(finalQuestions.slice(0, currentQuizLimit));
        setScreen('quiz');
      } else {
        const demoCards = [
          { id: 1, front: "Phương trình đường tròn tâm $I(a;b)$, bán kính $R$?", back: "$(x-a)^2 + (y-b)^2 = R^2$" },
          { id: 2, front: "Đạo hàm của $x^n$ là gì?", back: "$n \\cdot x^{n-1}$" },
          { id: 3, front: "Nghiệm phương trình bậc 2 ($ax^2 + bx + c = 0$)", back: "$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$" }
        ];
        setCards(demoCards);
        setQueue(demoCards.map((_, i) => i).sort(() => Math.random() - 0.5));
        setScreen('setup'); // Keep setup screen but show modal
        setIsPreStudyOpen(true);
      }
    } else {
      try {
        const url = `https://docs.google.com/spreadsheets/d/${actualSourceId}/export?format=csv`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Không thể tải dữ liệu.");
        const text = await res.text();
        
        if (mode === 'quiz') {
          const parsed = parseQuizCSV(text);
          if (parsed.length === 0) throw new Error("Dữ liệu trắc nghiệm trống hoặc sai định dạng.");
          
          // Custom shuffle: first 15 questions in order, rest shuffled
          const first15 = parsed.slice(0, 15);
          const rest = parsed.slice(15);
          const shuffledRest = shuffleArray(rest);
          const finalQuestions = [...first15, ...shuffledRest];
          
          setQuizQuestions(finalQuestions.slice(0, currentQuizLimit));
          setScreen('quiz');
        } else {
          const parsed = parseCSV(text);
          if (parsed.length === 0) throw new Error("Dữ liệu thẻ ghi nhớ trống.");
          setCards(parsed);
          setQueue(parsed.map((_, i) => i).sort(() => Math.random() - 0.5));
          setScreen('setup'); // Keep setup screen but show modal
          setIsPreStudyOpen(true);
        }
      } catch (e: any) {
        showAlert(e.message);
        setScreen('setup');
      }
    }
  };

  const handleRating = (rating: Rating, timeSpent: number, isIdle?: boolean) => {
    setStats(prev => {
      const newTotal = prev.totalReviewed + 1;
      const newAvg = prev.averageTimePerQuestion 
        ? (prev.averageTimePerQuestion * prev.totalReviewed + timeSpent) / newTotal
        : timeSpent;
      const newMax = prev.maxTimePerQuestion ? Math.max(prev.maxTimePerQuestion, timeSpent) : timeSpent;
      const newMin = prev.minTimePerQuestion ? Math.min(prev.minTimePerQuestion, timeSpent) : timeSpent;

      return {
        ...prev,
        [rating]: prev[rating] + 1,
        totalReviewed: newTotal,
        idleDetected: prev.idleDetected || isIdle,
        averageTimePerQuestion: newAvg,
        maxTimePerQuestion: newMax,
        minTimePerQuestion: newMin
      };
    });

    const newQueue = [...queue];
    const finishedIndex = newQueue.shift()!;

    if (mode === 'spaced') {
      if (rating === 'hard') {
        const pos = Math.min(newQueue.length, Math.floor(Math.random() * 2) + 1);
        newQueue.splice(pos, 0, finishedIndex);
      } else if (rating === 'medium') {
        const pos = Math.min(newQueue.length, Math.floor(Math.random() * 3) + 3);
        newQueue.splice(pos, 0, finishedIndex);
      }
    }

    if (newQueue.length === 0) {
      finishStudy();
    } else {
      setQueue(newQueue);
    }
  };

  const finishStudy = () => {
    const newAttemptCount = attemptCount + 1;
    setAttemptCount(newAttemptCount);
    localStorage.setItem(`mathflash_attempts_${lessonName}`, String(newAttemptCount));

    // Award medal if excellent (e.g., reviewed more than 10 cards with good average time)
    let earnedMedalId: number | undefined;
    if (stats.totalReviewed >= 10 && (stats.averageTimePerQuestion || 0) <= 30) {
      const nextMedalId = (earnedMedalIds.length % 100) + 1;
      if (!earnedMedalIds.includes(nextMedalId)) {
        earnedMedalId = nextMedalId;
        const newMedals = [...earnedMedalIds, nextMedalId];
        setEarnedMedalIds(newMedals);
        localStorage.setItem('mathflash_earned_medals', JSON.stringify(newMedals));

        // Sync to Firestore
        if (user) {
          const userRef = doc(db, 'users', user.uid);
          updateDoc(userRef, {
            medals: arrayUnion(nextMedalId)
          }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`));
        }
      }
    }

    setStats(prev => ({ ...prev, earnedMedalId }));
    setScreen('summary');
    if (scriptUrl) {
      const params = new URLSearchParams({
        student: studentName,
        class: className,
        lesson: lessonName,
        time: `${Math.floor(secondsElapsed / 60)}:${secondsElapsed % 60}`,
        total: String(stats.totalReviewed),
        easy: String(stats.easy),
        medium: String(stats.medium),
        hard: String(stats.hard)
      });
      fetch(`${scriptUrl}?${params}`, { mode: 'no-cors' });
    }
  };

  const finishQuiz = (score: number, total: number, timeStats?: { average: number, max: number, min: number }) => {
    // Award medal if score is 100%
    let earnedMedalId: number | undefined;
    if (score === total && total > 0) {
      const nextMedalId = (earnedMedalIds.length % 100) + 1;
      if (!earnedMedalIds.includes(nextMedalId)) {
        earnedMedalId = nextMedalId;
        const newMedals = [...earnedMedalIds, nextMedalId];
        setEarnedMedalIds(newMedals);
        localStorage.setItem('mathflash_earned_medals', JSON.stringify(newMedals));

        // Sync to Firestore
        if (user) {
          const userRef = doc(db, 'users', user.uid);
          updateDoc(userRef, {
            medals: arrayUnion(nextMedalId)
          }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`));
        }
      }
    }

    setStats(prev => ({
      ...prev,
      quizScore: score,
      quizTotal: total,
      totalReviewed: total,
      averageTimePerQuestion: timeStats?.average,
      maxTimePerQuestion: timeStats?.max,
      minTimePerQuestion: timeStats?.min,
      earnedMedalId
    }));
    
    const newAttemptCount = attemptCount + 1;
    setAttemptCount(newAttemptCount);
    localStorage.setItem(`mathflash_attempts_${lessonName}`, String(newAttemptCount));

    setScreen('summary');
    if (scriptUrl) {
      const params = new URLSearchParams({
        student: studentName,
        class: className,
        lesson: lessonName,
        time: `${Math.floor(secondsElapsed / 60)}:${secondsElapsed % 60}`,
        total: String(total),
        score: String(score),
        mode: 'quiz'
      });
      fetch(`${scriptUrl}?${params}`, { mode: 'no-cors' });
    }
  };

  const handleVerifyTeacher = (pwd: string) => {
    const normalized = pwd.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toLowerCase();
    const teacherPassword = import.meta.env.VITE_TEACHER_PASSWORD || 'thayluc';
    if (normalized === teacherPassword.toLowerCase()) {
      setIsTeacherAuthOpen(false);
      setIsTeacherOpen(true);
      setTeacherAuthError(false);
    } else {
      setTeacherAuthError(true);
    }
  };

  const handleGenerateKey = (s: string, l: string, u: string, t: 'flashcard' | 'quiz', lb?: string, lim?: number) => {
    if (!s) {
      showAlert("Vui lòng nhập ID Sheet!");
      return '';
    }
    const config = { s, l, u, t, lb, lim };
    return btoa(unescape(encodeURIComponent(JSON.stringify(config))));
  };

  const fetchLeaderboard = async () => {
    if (!leaderboardUrl) {
      showAlert("Chưa cấu hình URL bảng xếp hạng!");
      return;
    }
    try {
      const response = await fetch(leaderboardUrl);
      const csv = await response.text();
      const rows = csv.split('\n').map(row => row.split(','));
      
      // Assume GAS format: Timestamp, Student, Class, Lesson, Time, Total, Score, Mode
      // Skip header
      const entries: LeaderboardEntry[] = rows.slice(1)
        .filter(row => row.length >= 7 && row[7]?.trim() === 'quiz')
        .map(row => ({
          date: row[0],
          name: row[1],
          className: row[2],
          time: row[4],
          total: parseInt(row[5]) || 0,
          score: parseInt(row[6]) || 0
        }))
        .sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score;
          // If score same, faster time wins (assuming time is "M:S")
          const timeA = a.time.split(':').reduce((acc, t) => acc * 60 + parseInt(t), 0);
          const timeB = b.time.split(':').reduce((acc, t) => acc * 60 + parseInt(t), 0);
          return timeA - timeB;
        })
        .slice(0, 10); // Top 10

      setLeaderboardData(entries);
      setIsLeaderboardOpen(true);
    } catch (error) {
      showAlert("Không thể tải bảng xếp hạng. Hãy chắc chắn URL CSV đã được công khai!");
    }
  };

  const handleSaveCode = (name: string) => {
    const newSaved = [...savedCodes, { code: studyCode, name }];
    setSavedCodes(newSaved);
    localStorage.setItem('mathflash_saved_codes', JSON.stringify(newSaved));
    setIsSaveCodeOpen(false);
  };

  const deleteSavedCode = (idx: number) => {
    const newSaved = savedCodes.filter((_, i) => i !== idx);
    setSavedCodes(newSaved);
    localStorage.setItem('mathflash_saved_codes', JSON.stringify(newSaved));
  };

  return (
    <ErrorBoundary theme={theme}>
      <div className={cn("h-[100dvh] w-screen transition-colors duration-700 flex flex-col overflow-hidden relative", theme === 'paper' ? 'paper' : theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800')}>
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 flex gap-3">
        <button 
          onClick={() => setIsMusicEnabled(!isMusicEnabled)} 
          className={cn(
            "p-3 rounded-full shadow-lg border transition-all hover:scale-110 active:scale-95",
            isMusicEnabled 
              ? "bg-emerald-600 border-emerald-500 text-white animate-pulse" 
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400"
          )}
          title={isMusicEnabled ? "Tắt nhạc" : "Bật nhạc"}
        >
          {isMusicEnabled ? <Music2 className="w-5 h-5" /> : <Music className="w-5 h-5" />}
        </button>
        <button 
          onClick={toggleTheme} 
          className="p-3 bg-white dark:bg-slate-800 rounded-full shadow-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center transition-all hover:scale-110 active:scale-95"
          title="Đổi giao diện"
        >
          {theme === 'light' && <Sun className="w-5 h-5 text-amber-400" />}
          {theme === 'paper' && <BookOpen className="w-5 h-5 text-amber-700" />}
          {theme === 'dark' && <Moon className="w-5 h-5 text-blue-400" />}
        </button>
      </div>

      {screen === 'setup' && (
        <div className="flex-1 flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden border border-slate-100 dark:border-slate-700">
            <div className="bg-blue-600 p-6 text-white text-center">
              <GraduationCap className="w-16 h-16 mx-auto mb-2 opacity-90" />
              <h1 className="text-3xl font-bold mb-1">MathFlash</h1>
              <p className="text-blue-100 text-sm">Học công thức Toán học qua thẻ ghi nhớ</p>
            </div>
            
            <div className="p-8 space-y-5">
              <div className="flex gap-2 mb-4">
                <button 
                  onClick={() => setIsMedalGalleryOpen(true)}
                  className="flex-1 py-2.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-xl border border-amber-200 dark:border-amber-800 flex items-center justify-center gap-2 font-bold transition-all hover:bg-amber-200"
                >
                  <Trophy className="w-5 h-5" /> {earnedMedalIds.length}/100
                </button>
                <button 
                  onClick={user ? handleLogout : handleLogin}
                  className={cn(
                    "flex-1 py-2.5 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all",
                    user 
                      ? "bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800 hover:bg-rose-100"
                      : "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800 hover:bg-blue-100"
                  )}
                >
                  {user ? (
                    <>
                      <LogOut className="w-5 h-5" /> Đăng xuất
                    </>
                  ) : (
                    <>
                      <UserIcon className="w-5 h-5" /> Đăng nhập
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-4">
                <div className="relative">
                  <UserIcon className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
                  <input type="text" value={studentName} onChange={e => setStudentName(e.target.value)} className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Tên học sinh" />
                </div>
                <div className="relative">
                  <Users className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
                  <input type="text" value={className} onChange={e => setClassName(e.target.value)} className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Lớp học" />
                </div>
                <div className="relative">
                  <BookMarked className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
                  <input type="text" value={lessonName} onChange={e => setLessonName(e.target.value)} className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Tên bài học" />
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Key className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
                    <input type="text" value={studyCode} onChange={e => setStudyCode(e.target.value)} className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Mã học" />
                  </div>
                  <button onClick={() => setIsSaveCodeOpen(true)} className="px-4 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 rounded-lg border border-emerald-200"><ShieldCheck className="w-6 h-6" /></button>
                </div>

                {savedCodes.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {savedCodes.map((c, i) => (
                      <div key={i} className="flex items-center bg-slate-100 dark:bg-slate-700 rounded-full px-3 py-1 text-xs border border-slate-200">
                        <button onClick={() => setStudyCode(c.code)} className="font-medium truncate max-w-[100px]">{c.name}</button>
                        <button onClick={() => deleteSavedCode(i)} className="ml-1 text-slate-400 hover:text-red-500"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <button onClick={() => setMode('normal')} className={cn("py-3 rounded-lg border-2 font-medium transition-all", mode === 'normal' ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-200")}>Cơ bản</button>
                  <button onClick={() => setMode('spaced')} className={cn("py-3 rounded-lg border-2 font-medium transition-all", mode === 'spaced' ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200")}>Nhớ lâu</button>
                  <button onClick={() => setMode('quiz')} className={cn("py-3 rounded-lg border-2 font-medium transition-all", mode === 'quiz' ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-200")}>Trắc nghiệm</button>
                </div>
              </div>

              <button onClick={startStudy} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 text-lg transition-all active:scale-95">
                <PlayCircle className="w-6 h-6" /> Bắt đầu học
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setIsReviewOpen(true)} className="bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-600 dark:text-slate-200 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95">
                  <Eye className="w-5 h-5" /> Xem thẻ
                </button>
                <button onClick={() => setIsGuideOpen(true)} className="bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-600 dark:text-slate-200 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95">
                  <Info className="w-5 h-5" /> Hướng dẫn
                </button>
              </div>

              <div className="pt-5 border-t border-slate-100 dark:border-slate-700 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Tác giả: Thầy Vũ Tiến Lực</p>
                <button onClick={() => setIsTeacherAuthOpen(true)} className="mt-2 text-xs font-bold text-slate-400 hover:text-blue-600 flex items-center justify-center gap-1.5 mx-auto">
                  <ShieldCheck className="w-4 h-4" /> Dành cho Giáo viên
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {screen === 'loading' && (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-600 font-medium">Đang tải dữ liệu bài học...</p>
        </div>
      )}

      {screen === 'study' && (
        <StudyScreen
          studentName={studentName}
          className={className}
          lessonName={lessonName}
          cards={cards}
          queue={queue}
          onRating={handleRating}
          onExit={() => { setExitQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]); setIsExitOpen(true); }}
          secondsElapsed={secondsElapsed}
          totalReviewed={stats.totalReviewed}
          theme={theme}
          isMusicEnabled={isMusicEnabled}
          onToggleMusic={() => setIsMusicEnabled(!isMusicEnabled)}
        />
      )}

      {screen === 'quiz' && (
        <QuizScreen
          studentName={studentName}
          className={className}
          lessonName={lessonName}
          questions={quizQuestions}
          onFinish={finishQuiz}
          onExit={() => { setExitQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]); setIsExitOpen(true); }}
          secondsElapsed={secondsElapsed}
          theme={theme}
          isMusicEnabled={isMusicEnabled}
          onToggleMusic={() => setIsMusicEnabled(!isMusicEnabled)}
        />
      )}

      {screen === 'summary' && (
        <SummaryScreen
          studentName={studentName}
          lessonName={lessonName}
          secondsElapsed={secondsElapsed}
          stats={stats}
          totalCards={cards.length}
          attemptCount={attemptCount}
          theme={theme}
          onHome={() => { setScreen('setup'); setSecondsElapsed(0); setStats({ easy: 0, medium: 0, hard: 0, totalReviewed: 0 }); }}
          onShowLeaderboard={leaderboardUrl ? fetchLeaderboard : undefined}
          onShowMedals={() => setIsMedalGalleryOpen(true)}
        />
      )}

      <LeaderboardModal 
        isOpen={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
        data={leaderboardData}
        theme={theme}
      />
      
      <TeacherAuthModal isOpen={isTeacherAuthOpen} onClose={() => setIsTeacherAuthOpen(false)} onVerify={handleVerifyTeacher} error={teacherAuthError} theme={theme} />
      <TeacherModal 
        isOpen={isTeacherOpen} 
        onClose={() => setIsTeacherOpen(false)} 
        onGenerate={handleGenerateKey} 
        onOpenPromptGenerator={() => { setIsTeacherOpen(false); setIsPromptGeneratorOpen(true); }}
        theme={theme} 
      />
      <PromptGeneratorModal 
        isOpen={isPromptGeneratorOpen} 
        onClose={() => { setIsPromptGeneratorOpen(false); setIsTeacherOpen(true); }} 
        theme={theme} 
      />
      <SaveCodeModal isOpen={isSaveCodeOpen} onClose={() => setIsSaveCodeOpen(false)} code={studyCode} onSave={handleSaveCode} theme={theme} />
      <AlertModal isOpen={!!alertMessage} onClose={() => setAlertMessage('')} message={alertMessage} theme={theme} />
      <GuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} theme={theme} />
      <ExitModal isOpen={isExitOpen} onClose={() => setIsExitOpen(false)} onConfirm={() => { setIsExitOpen(false); finishStudy(); }} quote={exitQuote} theme={theme} />
      <PreStudyModal isOpen={isPreStudyOpen} onConfirm={() => { setIsPreStudyOpen(false); setScreen('study'); }} theme={theme} />
      <ReviewModal isOpen={isReviewOpen} onClose={() => setIsReviewOpen(false)} cards={cards} lessonName={lessonName} theme={theme} />
      
      <AnimatePresence>
        {isMedalGalleryOpen && (
          <MedalGallery 
            earnedMedalIds={earnedMedalIds} 
            onClose={() => setIsMedalGalleryOpen(false)} 
            theme={theme}
          />
        )}
      </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
}
