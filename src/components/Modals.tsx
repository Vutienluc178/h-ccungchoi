import React from 'react';
import { X, Lock, ShieldCheck, Save, AlertCircle, Info, Hand, Rocket, Brain, Target, Quote, Eye, BookOpen, Sparkles, Trophy, Medal, Clock, User2 } from 'lucide-react';
import { MathRenderer } from './MathRenderer';
import { Card, LeaderboardEntry } from '../types';
import { cn } from '@/src/lib/utils';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  headerClassName?: string;
  maxWidth?: string;
  theme?: 'light' | 'dark' | 'paper';
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, icon, headerClassName, maxWidth = "max-w-md", theme = 'light' }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-slate-900/80 z-[80] flex items-center justify-center p-4 backdrop-blur-md transition-opacity">
      <div className={cn(
        "w-full rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]", 
        maxWidth,
        theme === 'paper' ? "bg-[var(--color-paper-bg)]" : "bg-white dark:bg-slate-800"
      )}>
        <div className={cn(
          "p-5 border-b flex justify-between items-center", 
          headerClassName,
          theme === 'paper' ? "border-[var(--color-paper-border)]" : "border-slate-100 dark:border-slate-700"
        )}>
          <h3 className={cn(
            "text-lg font-bold flex items-center gap-2",
            theme === 'paper' && "text-[var(--color-paper-ink)]"
          )}>
            {icon} {title}
          </h3>
          <button onClick={onClose} className={cn(
            "transition-colors",
            theme === 'paper' ? "text-slate-500 hover:text-slate-800" : "text-slate-400 hover:text-slate-600 dark:hover:text-white"
          )}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export const TeacherAuthModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onVerify: (pwd: string) => void;
  error: boolean;
  theme: 'light' | 'dark' | 'paper';
}> = ({ isOpen, onClose, onVerify, error, theme }) => {
  const [pwd, setPwd] = React.useState('');
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Xác thực Giáo viên" 
      icon={<Lock className="w-6 h-6" />} 
      headerClassName={cn(
        theme === 'paper' ? "bg-indigo-100 text-indigo-900" : "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-400"
      )}
      theme={theme}
    >
      <div className={cn(
        "space-y-4",
        theme === 'paper' && "text-[var(--color-paper-ink)]"
      )}>
        <p className={cn(
          "text-sm font-medium",
          theme === 'paper' ? "text-slate-700" : "text-slate-600 dark:text-slate-300"
        )}>Khu vực này được bảo mật, chỉ dành riêng cho giáo viên.</p>
        <div>
          <input
            type="password"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onVerify(pwd)}
            className={cn(
              "w-full px-4 py-3 rounded-lg border outline-none text-sm font-bold tracking-widest focus:ring-2 focus:ring-indigo-500 transition-all",
              theme === 'paper' ? "bg-white text-slate-900 border-slate-300" : "bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-600"
            )}
            placeholder="Nhập mật khẩu..."
            autoFocus
          />
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 italic">Gợi ý: Tên thầy giáo học sinh yêu quý nhất (viết liền không dấu).</p>
        </div>
        {error && <p className="text-red-500 text-xs font-bold flex items-center gap-1"><AlertCircle className="w-4 h-4" /> Mật khẩu không chính xác!</p>}
        <button onClick={() => onVerify(pwd)} className="w-full py-3 mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-lg flex items-center justify-center gap-2">
          Xác nhận
        </button>
      </div>
    </Modal>
  );
};

export const TeacherModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (sourceId: string, lesson: string, scriptUrl: string, type: 'flashcard' | 'quiz', leaderboardUrl?: string, limit?: number) => string;
  onOpenPromptGenerator: () => void;
  theme: 'light' | 'dark' | 'paper';
}> = ({ isOpen, onClose, onGenerate, onOpenPromptGenerator, theme }) => {
  const [sourceId, setSourceId] = React.useState('');
  const [lesson, setLesson] = React.useState('');
  const [scriptUrl, setScriptUrl] = React.useState('');
  const [leaderboardUrl, setLeaderboardUrl] = React.useState('');
  const [quizLimit, setQuizLimit] = React.useState(20);
  const [resultKey, setResultKey] = React.useState('');
  const [type, setType] = React.useState<'flashcard' | 'quiz'>('flashcard');

  const handleGenerate = () => {
    const key = onGenerate(sourceId, lesson, scriptUrl, type, leaderboardUrl, type === 'quiz' ? quizLimit : undefined);
    if (key) setResultKey(key);
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Dành cho Giáo viên" 
      icon={<ShieldCheck className="w-6 h-6" />} 
      headerClassName={cn(
        theme === 'paper' ? "bg-indigo-100 text-indigo-900" : "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-400"
      )}
      maxWidth="max-w-lg"
      theme={theme}
    >
      <div className={cn(
        "space-y-4",
        theme === 'paper' && "text-[var(--color-paper-ink)]"
      )}>
        <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-4">
          <button className="flex-1 py-2 bg-white dark:bg-slate-700 shadow-sm rounded-lg text-xs font-bold text-indigo-600 dark:text-indigo-400">
            Tạo Mã Học Tập
          </button>
          <button 
            onClick={onOpenPromptGenerator}
            className="flex-1 py-2 hover:bg-white/50 dark:hover:bg-slate-700/50 rounded-lg text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1"
          >
            <Sparkles className="w-3 h-3" /> Sinh Prompt AI
          </button>
        </div>

        <p className={cn(
          "text-sm font-medium",
          theme === 'paper' ? "text-slate-700" : "text-slate-600 dark:text-slate-300"
        )}>Tạo "Mã Học Tập" mã hóa để giấu ID nguồn và tự động thu thập kết quả của học sinh.</p>
        <div>
          <label className={cn(
            "block text-sm font-bold mb-1",
            theme === 'paper' ? "text-slate-800" : "text-slate-700 dark:text-slate-300"
          )}>1. ID Google Sheet (Chứa câu hỏi)</label>
          <div className="flex gap-2 mb-2">
            <button 
              onClick={() => setType('flashcard')}
              className={cn(
                "flex-1 py-2 rounded-lg text-xs font-bold border-2 transition-all",
                type === 'flashcard' ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-400"
              )}
            >Thẻ ghi nhớ</button>
            <button 
              onClick={() => setType('quiz')}
              className={cn(
                "flex-1 py-2 rounded-lg text-xs font-bold border-2 transition-all",
                type === 'quiz' ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-400"
              )}
            >Trắc nghiệm</button>
          </div>
          <input 
            type="text" 
            value={sourceId} 
            onChange={(e) => setSourceId(e.target.value)} 
            className={cn(
              "w-full px-4 py-2 rounded-lg border outline-none text-sm",
              theme === 'paper' ? "bg-white text-slate-900 border-slate-300" : "bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600"
            )}
            placeholder="Ví dụ: 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms" 
          />
        </div>
        <div>
          <label className={cn(
            "block text-sm font-bold mb-1",
            theme === 'paper' ? "text-slate-800" : "text-slate-700 dark:text-slate-300"
          )}>2. Tên bài học (Tự động điền cho HS)</label>
          <input 
            type="text" 
            value={lesson} 
            onChange={(e) => setLesson(e.target.value)} 
            className={cn(
              "w-full px-4 py-2 rounded-lg border outline-none text-sm",
              theme === 'paper' ? "bg-white text-slate-900 border-slate-300" : "bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600"
            )}
            placeholder="Ví dụ: Đạo hàm cơ bản" 
          />
        </div>
        <div className={cn(
          "pt-2 border-t",
          theme === 'paper' ? "border-slate-200" : "border-slate-100 dark:border-slate-700"
        )}>
          <label className={cn(
            "block text-sm font-bold mb-1 flex items-center justify-between",
            theme === 'paper' ? "text-slate-800" : "text-slate-700 dark:text-slate-300"
          )}>
            <span>3. Web App URL (Nhận kết quả)</span>
            <span className={cn(
              "text-[10px] px-2 py-0.5 rounded font-normal",
              theme === 'paper' ? "bg-slate-200" : "bg-slate-200 dark:bg-slate-600"
            )}>Tùy chọn</span>
          </label>
          <input 
            type="text" 
            value={scriptUrl} 
            onChange={(e) => setScriptUrl(e.target.value)} 
            className={cn(
              "w-full px-4 py-2 rounded-lg border outline-none text-sm",
              theme === 'paper' ? "bg-white text-slate-900 border-slate-300" : "bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600"
            )}
            placeholder="Link Google Apps Script" 
          />

          {type === 'quiz' && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
              <label className={cn(
                "block text-sm font-bold mb-1 flex items-center justify-between",
                theme === 'paper' ? "text-slate-800" : "text-slate-700 dark:text-slate-300"
              )}>
                <span>4. Link CSV Bảng xếp hạng</span>
                <span className={cn(
                  "text-[10px] px-2 py-0.5 rounded font-normal",
                  theme === 'paper' ? "bg-slate-200" : "bg-slate-200 dark:bg-slate-600"
                )}>Tùy chọn</span>
              </label>
              <input 
                type="text" 
                value={leaderboardUrl} 
                onChange={(e) => setLeaderboardUrl(e.target.value)} 
                className={cn(
                  "w-full px-4 py-2 rounded-lg border outline-none text-sm",
                  theme === 'paper' ? "bg-white text-slate-900 border-slate-300" : "bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600"
                )}
                placeholder="Link CSV (Xuất bản Sheet kết quả)" 
              />
              <p className="text-[10px] text-slate-500 mt-1 italic leading-tight">
                * Trong Google Sheet kết quả: Tệp {">"} Chia sẻ {">"} Xuất bản lên web {">"} Chọn trang tính {">"} Định dạng: <b>Giá trị phân tách bằng dấu phẩy (.csv)</b>. Copy link đó dán vào đây.
              </p>
            </div>
          )}

          {type === 'quiz' && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
              <label className={cn(
                "block text-sm font-bold mb-1 flex justify-between items-center",
                theme === 'paper' ? "text-slate-800" : "text-slate-700 dark:text-slate-300"
              )}>
                <span>5. Số câu hỏi trắc nghiệm</span>
                <span className="text-indigo-600 font-black">{quizLimit}</span>
              </label>
              <input 
                type="range" 
                min="5" 
                max="100" 
                step="5"
                value={quizLimit}
                onChange={(e) => setQuizLimit(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <p className="text-[10px] text-slate-500 mt-1 italic">
                * Hệ thống sẽ lấy ngẫu nhiên số câu hỏi này từ ngân hàng câu hỏi của bạn.
              </p>
            </div>
          )}
          
          {/* Hướng dẫn tạo GAS */}
          <div className={cn(
            "mt-2 p-3 rounded-lg border text-xs",
            theme === 'paper' ? "bg-slate-100 text-slate-700 border-slate-200" : "bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
          )}>
            <p className="font-bold mb-1 flex items-center gap-1"><Info className="w-4 h-4 text-blue-500" /> Cách tạo Link nhận điểm (Apps Script):</p>
            <ol className="list-decimal pl-4 space-y-1">
              <li>Mở Google Sheet (nơi muốn nhận điểm) {">"} Tiện ích mở rộng {">"} Apps Script.</li>
              <li>Xóa mã cũ, dán đoạn code sau vào:</li>
            </ol>
            <textarea 
              readOnly 
              className="w-full h-24 mt-2 p-2 bg-slate-800 text-emerald-400 font-mono text-[10px] rounded outline-none resize-none" 
              onClick={(e) => (e.target as HTMLTextAreaElement).select()}
              value={type === 'flashcard' ? `function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var p = e.parameter;
  sheet.appendRow([new Date(), p.student, p.class, p.lesson, p.level, p.time, p.total, p.easy, p.medium, p.hard]);
  return ContentService.createTextOutput("OK");
}` : `function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var p = e.parameter;
  sheet.appendRow([new Date(), p.student, p.class, p.lesson, p.time, p.total, p.score, p.mode]);
  return ContentService.createTextOutput("OK");
}`}
            />
            <p className="mt-1">3. Chọn <b>Triển khai (Deploy)</b> {">"} Tùy chọn triển khai mới {">"} Loại: <b>Ứng dụng Web</b>. Quyền truy cập: <b>Bất kỳ ai</b>.</p>
            <p>4. Copy URL Ứng dụng web dán vào ô số 3 ở trên.</p>
          </div>
        </div>
        <button onClick={handleGenerate} className="w-full py-3 mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-lg flex items-center justify-center gap-2">
          Tạo Mã Khóa Học Tập
        </button>
        {resultKey && (
          <div className={cn(
            "mt-4 pt-4 border-t",
            theme === 'paper' ? "border-slate-200" : "border-slate-100 dark:border-slate-700"
          )}>
            <label className="block text-sm font-bold text-emerald-600 dark:text-emerald-400 mb-2">🎉 Mã Học Tập (Gửi cho Học sinh):</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={resultKey} 
                readOnly 
                className={cn(
                  "flex-1 px-4 py-2 rounded-lg border outline-none text-xs font-mono font-bold",
                  theme === 'paper' ? "bg-emerald-50 text-emerald-900 border-emerald-200" : "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                )}
              />
              <button onClick={() => { navigator.clipboard.writeText(resultKey); }} className="px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors font-bold text-sm">Copy</button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export const PromptGeneratorModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  theme: 'light' | 'dark' | 'paper';
}> = ({ isOpen, onClose, theme }) => {
  const [subject, setSubject] = React.useState('Toán học');
  const [topic, setTopic] = React.useState('');
  const [students, setStudents] = React.useState('Học sinh lớp 12');
  const [count, setCount] = React.useState('20');
  const [notes, setNotes] = React.useState('');
  const [generatedPrompt, setGeneratedPrompt] = React.useState('');
  const [type, setType] = React.useState<'flashcard' | 'quiz'>('flashcard');

  const handleGenerate = () => {
    const formatReq = type === 'flashcard' 
      ? `Hãy tạo một bảng gồm 2 cột: "Câu hỏi" và "Đáp án".
- Cột "Câu hỏi": Ngắn gọn, súc tích, tập trung vào kiến thức trọng tâm. Sử dụng LaTeX cho các công thức toán học (ví dụ: $x^2$, $\\frac{a}{b}$, $\\int f(x)dx$).
- Cột "Đáp án": Giải thích rõ ràng hoặc đưa ra kết quả chính xác nhất. Cũng sử dụng LaTeX nếu cần.`
      : `Hãy tạo một bảng gồm 7 cột: "Câu hỏi", "Đáp án đúng", "Đáp án sai 1", "Đáp án sai 2", "Đáp án sai 3", "Link ảnh (nếu có)", "Giải thích (nếu có)".
- Cột "Câu hỏi": Câu hỏi trắc nghiệm. Sử dụng LaTeX cho công thức.
- Cột "Đáp án đúng": Đáp án chính xác nhất.
- Cột "Đáp án sai 1, 2, 3": Các phương án gây nhiễu hợp lý.
- Cột "Link ảnh": Để trống hoặc điền link ảnh minh họa.
- Cột "Giải thích": Giải thích ngắn gọn tại sao đáp án đó đúng.`;

    const prompt = `Bạn là một chuyên gia giáo dục xuất sắc với hơn 20 năm kinh nghiệm luyện thi và tạo đề bài. 
Nhiệm vụ của bạn là tạo một bộ câu hỏi ${type === 'flashcard' ? 'flashcard (thẻ ghi nhớ)' : 'trắc nghiệm'} chất lượng cao cho ứng dụng MathFlash.

THÔNG TIN CHI TIẾT:
- Môn học: ${subject}
- Chủ đề: ${topic}
- Đối tượng học sinh: ${students}
- Số lượng câu hỏi: ${count}
- Ghi chú thêm: ${notes || 'Không có'}

YÊU CẦU VỀ ĐỊNH DẠNG:
${formatReq}

YÊU CẦU VỀ CHUYÊN MÔN:
- Câu hỏi phải có tính phân loại, từ cơ bản đến nâng cao.
- Các công thức phải chính xác tuyệt đối.
- Cách đặt câu hỏi phải kích thích tư duy và giúp học sinh ghi nhớ lâu.

Hãy trình bày kết quả dưới dạng bảng Markdown để tôi có thể dễ dàng copy vào Google Sheets.`;
    setGeneratedPrompt(prompt);
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Sinh Prompt Tạo Đề" 
      icon={<Sparkles className="w-6 h-6" />} 
      headerClassName={cn(
        theme === 'paper' ? "bg-violet-100 text-violet-900" : "bg-violet-50 dark:bg-violet-900/30 text-violet-800 dark:text-violet-400"
      )}
      maxWidth="max-w-2xl"
      theme={theme}
    >
      <div className={cn(
        "space-y-4",
        theme === 'paper' && "text-[var(--color-paper-ink)]"
      )}>
        <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-4">
          <button 
            onClick={() => setType('flashcard')}
            className={cn(
              "flex-1 py-2 rounded-lg text-xs font-bold transition-all",
              type === 'flashcard' ? "bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400" : "text-slate-500 dark:text-slate-400"
            )}
          >Thẻ ghi nhớ</button>
          <button 
            onClick={() => setType('quiz')}
            className={cn(
              "flex-1 py-2 rounded-lg text-xs font-bold transition-all",
              type === 'quiz' ? "bg-white dark:bg-slate-700 shadow-sm text-emerald-600 dark:text-emerald-400" : "text-slate-500 dark:text-slate-400"
            )}
          >Trắc nghiệm</button>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1 opacity-70">Chủ đề bài học</label>
          <input 
            type="text" 
            value={topic} 
            onChange={(e) => setTopic(e.target.value)} 
            placeholder="Ví dụ: Đạo hàm hàm số lượng giác"
            className={cn(
              "w-full px-3 py-2 rounded-lg border outline-none text-sm",
              theme === 'paper' ? "bg-white border-slate-300" : "bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600"
            )}
          />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1 opacity-70">Số lượng câu hỏi</label>
          <input 
            type="number" 
            value={count} 
            onChange={(e) => setCount(e.target.value)} 
            className={cn(
              "w-full px-3 py-2 rounded-lg border outline-none text-sm",
              theme === 'paper' ? "bg-white border-slate-300" : "bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600"
            )}
          />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1 opacity-70">Ghi chú thêm (Yêu cầu đặc biệt)</label>
          <textarea 
            value={notes} 
            onChange={(e) => setNotes(e.target.value)} 
            placeholder="Ví dụ: Tập trung vào các bài toán thực tế, mức độ vận dụng cao..."
            className={cn(
              "w-full px-3 py-2 rounded-lg border outline-none text-sm h-20 resize-none",
              theme === 'paper' ? "bg-white border-slate-300" : "bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600"
            )}
          />
        </div>

        <button 
          onClick={handleGenerate} 
          className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
        >
          <Sparkles className="w-5 h-5" /> Sinh Prompt AI
        </button>

        {generatedPrompt && (
          <div className="mt-4 space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-violet-600 uppercase tracking-wider">Kết quả Prompt:</label>
              <button 
                onClick={() => navigator.clipboard.writeText(generatedPrompt)}
                className="text-[10px] bg-slate-800 text-white px-2 py-1 rounded hover:bg-slate-700 transition-colors"
              >
                Copy Prompt
              </button>
            </div>
            <textarea 
              readOnly 
              value={generatedPrompt}
              className={cn(
                "w-full h-40 p-3 rounded-lg border font-mono text-[10px] outline-none resize-none",
                theme === 'paper' ? "bg-slate-50 border-slate-200" : "bg-slate-900 text-slate-300 border-slate-700"
              )}
            />
            <p className="text-[10px] text-slate-500 italic">Dán prompt này vào ChatGPT hoặc Gemini để nhận bộ câu hỏi chuẩn nhất.</p>
          </div>
        )}
      </div>
    </Modal>
  );
};
export const LeaderboardModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  data: LeaderboardEntry[];
  theme: 'light' | 'dark' | 'paper';
}> = ({ isOpen, onClose, data, theme }) => {
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Bảng Xếp Hạng" 
      icon={<Trophy className="w-6 h-6 text-amber-500" />} 
      headerClassName={cn(
        theme === 'paper' ? "bg-amber-50 text-amber-900" : "bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400"
      )}
      maxWidth="max-w-md"
      theme={theme}
    >
      <div className="space-y-4">
        {data.length === 0 ? (
          <div className="text-center py-10 opacity-50">
            <Trophy className="w-12 h-12 mx-auto mb-2" />
            <p className="text-sm">Chưa có dữ liệu xếp hạng</p>
          </div>
        ) : (
          <div className="space-y-2">
            {data.map((entry, index) => (
              <div 
                key={index}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl border transition-all",
                  index === 0 ? "bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800 scale-105" :
                  index === 1 ? "bg-slate-50 border-slate-200 dark:bg-slate-800 dark:border-slate-700" :
                  index === 2 ? "bg-orange-50 border-orange-200 dark:bg-orange-900/10 dark:border-orange-800" :
                  "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm",
                  index === 0 ? "bg-amber-400 text-white" :
                  index === 1 ? "bg-slate-300 text-slate-700" :
                  index === 2 ? "bg-orange-300 text-white" :
                  "bg-slate-100 dark:bg-slate-700 text-slate-500"
                )}>
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold truncate flex items-center gap-1">
                    {entry.name}
                    {index === 0 && <Medal className="w-3 h-3 text-amber-500" />}
                  </div>
                  <div className="text-[10px] opacity-60 flex items-center gap-2">
                    <span className="flex items-center gap-0.5"><User2 className="w-2.5 h-2.5" /> {entry.className}</span>
                    <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" /> {entry.time}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black text-indigo-600 dark:text-indigo-400">
                    {entry.score}<span className="text-[10px] opacity-50 font-normal ml-0.5">/{entry.total}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <button 
          onClick={onClose}
          className="w-full py-3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 font-bold rounded-xl transition-all"
        >
          Đóng
        </button>
      </div>
    </Modal>
  );
};

export const SaveCodeModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  code: string;
  onSave: (name: string) => void;
  theme: 'light' | 'dark' | 'paper';
}> = ({ isOpen, onClose, code, onSave, theme }) => {
  const [name, setName] = React.useState('');
  const [error, setError] = React.useState(false);

  const handleSave = () => {
    if (!name) {
      setError(true);
      return;
    }
    onSave(name);
    setName('');
    setError(false);
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Lưu mã bài học" 
      icon={<Save className="w-6 h-6" />} 
      headerClassName={cn(
        theme === 'paper' ? "bg-emerald-100 text-emerald-900" : "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400"
      )}
      theme={theme}
    >
      <div className={cn(
        "space-y-4",
        theme === 'paper' && "text-[var(--color-paper-ink)]"
      )}>
        <div>
          <label className={cn(
            "block text-sm font-semibold mb-2",
            theme === 'paper' ? "text-slate-800" : "text-slate-700 dark:text-slate-300"
          )}>Mã ID</label>
          <input 
            type="text" 
            value={code} 
            readOnly 
            className={cn(
              "w-full px-4 py-2 rounded-lg border outline-none text-sm font-mono",
              theme === 'paper' ? "bg-slate-100 text-slate-600 border-slate-200" : "bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 border-slate-200 dark:border-slate-600"
            )}
          />
        </div>
        <div>
          <label className={cn(
            "block text-sm font-semibold mb-2",
            theme === 'paper' ? "text-slate-800" : "text-slate-700 dark:text-slate-300"
          )}>Tên gợi nhớ</label>
          <input 
            type="text" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            className={cn(
              "w-full px-4 py-3 rounded-lg border outline-none transition-all",
              theme === 'paper' ? "bg-white text-slate-900 border-slate-300 focus:ring-emerald-600" : "bg-white dark:bg-slate-800 dark:text-white border-slate-200 dark:border-slate-600 focus:ring-emerald-500"
            )}
            placeholder="Nhập tên bài học..." 
          />
        </div>
        {error && <p className="text-red-500 text-xs font-bold flex items-center gap-1"><AlertCircle className="w-4 h-4" /> Vui lòng nhập tên gợi nhớ.</p>}
        <div className="pt-2 flex gap-3">
          <button 
            onClick={onClose} 
            className={cn(
              "flex-1 py-3 font-bold rounded-xl transition-colors",
              theme === 'paper' ? "bg-slate-200 text-slate-800 hover:bg-slate-300" : "bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200"
            )}
          >Hủy</button>
          <button onClick={handleSave} className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors shadow-lg">Lưu lại</button>
        </div>
      </div>
    </Modal>
  );
};

export const AlertModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  message: string;
  theme: 'light' | 'dark' | 'paper';
}> = ({ isOpen, onClose, message, theme }) => {
  return (
    <div className={cn("fixed inset-0 bg-slate-900/60 z-[70] flex items-center justify-center p-4 backdrop-blur-sm transition-opacity", !isOpen && "hidden")}>
      <div className={cn(
        "max-w-sm w-full rounded-2xl shadow-2xl overflow-hidden text-center p-6 border-t-4 border-red-500",
        theme === 'paper' ? "bg-[var(--color-paper-bg)]" : "bg-white dark:bg-slate-800"
      )}>
        <div className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4",
          theme === 'paper' ? "bg-red-50" : "bg-red-100 dark:bg-red-900/40"
        )}>
          <AlertCircle className="w-10 h-10 text-red-500 dark:text-red-400" />
        </div>
        <h3 className={cn(
          "text-xl font-bold mb-2",
          theme === 'paper' ? "text-slate-900" : "text-slate-800 dark:text-white"
        )}>Thông báo</h3>
        <p className={cn(
          "mb-6 text-sm font-medium",
          theme === 'paper' ? "text-slate-700" : "text-slate-600 dark:text-slate-300"
        )}>{message}</p>
        <button 
          onClick={onClose} 
          className={cn(
            "w-full py-3 font-bold rounded-xl transition-colors",
            theme === 'paper' ? "bg-slate-200 text-slate-800 hover:bg-slate-300" : "bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200"
          )}
        >Đã hiểu</button>
      </div>
    </div>
  );
};

export const GuideModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  theme: 'light' | 'dark' | 'paper';
}> = ({ isOpen, onClose, theme }) => {
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Hướng dẫn & Tính điểm" 
      icon={<Info className="w-6 h-6" />} 
      headerClassName={cn(
        "text-white",
        theme === 'paper' ? "bg-blue-800" : "bg-blue-600"
      )} 
      maxWidth="max-w-2xl"
    >
      <div className={cn(
        "space-y-6 text-sm",
        theme === 'paper' ? "text-slate-800" : "text-slate-600 dark:text-slate-300"
      )}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className={cn(
              "font-bold text-base mb-3 flex items-center gap-2 border-b pb-2",
              theme === 'paper' ? "text-slate-900 border-slate-200" : "text-slate-800 dark:text-white border-slate-100 dark:border-slate-700"
            )}>Cho Học Sinh</h4>
            <p className="mb-2">Nên chọn chế độ <b>Nhớ lâu (Spaced Repetition)</b>.</p>
            <ul className="list-disc pl-5 space-y-1 mb-3 font-medium">
              <li><span className={cn("font-bold", theme === 'paper' ? "text-emerald-700" : "text-emerald-600 dark:text-emerald-400")}>Dễ:</span> Đã thuộc, không lặp lại.</li>
              <li><span className={cn("font-bold", theme === 'paper' ? "text-amber-700" : "text-amber-600 dark:text-amber-400")}>Tr.Bình:</span> Lặp lại sau 3-5 câu.</li>
              <li><span className={cn("font-bold", theme === 'paper' ? "text-red-700" : "text-red-600 dark:text-red-400")}>Khó:</span> Lặp lại sau 1-2 câu để ép nhớ.</li>
            </ul>
          </div>
          <div>
            <h4 className={cn(
              "font-bold text-base mb-3 flex items-center gap-2 border-b pb-2",
              theme === 'paper' ? "text-slate-900 border-slate-200" : "text-slate-800 dark:text-white border-slate-100 dark:border-slate-700"
            )}>Cho Giáo Viên</h4>
            <ul className="list-disc pl-5 space-y-2 font-medium">
              <li><b>Số lượng tối ưu:</b> Tạo 20 đến 40 câu mỗi bộ thẻ.</li>
              <li><b>Chèn ảnh:</b> Dán trực tiếp link ảnh vào nội dung.</li>
              <li><b>Công thức toán:</b> Dùng dấu $ cho công thức cùng dòng.</li>
            </ul>
          </div>
        </div>
        <div className={cn(
          "mt-4 pt-4 border-t",
          theme === 'paper' ? "border-slate-200" : "border-slate-100 dark:border-slate-700"
        )}>
          <h4 className={cn(
            "font-bold text-base mb-2",
            theme === 'paper' ? "text-slate-900" : "text-slate-800 dark:text-white"
          )}>Cách tính điểm Hiệu Quả Tự Động</h4>
          <p className="mb-2 text-xs font-medium">Điểm được đánh giá dựa trên sự kết hợp giữa <b>tổng thời gian học</b> và <b>tốc độ phản xạ</b>.</p>
        </div>
        <button 
          onClick={onClose} 
          className={cn(
            "w-full py-3 text-white font-bold rounded-xl transition-colors",
            theme === 'paper' ? "bg-blue-800 hover:bg-blue-700" : "bg-blue-600 hover:bg-blue-700"
          )}
        >Đã hiểu!</button>
      </div>
    </Modal>
  );
};

export const ExitModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  quote: string;
  theme: 'light' | 'dark' | 'paper';
}> = ({ isOpen, onClose, onConfirm, quote, theme }) => {
  return (
    <div className={cn("fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm transition-opacity", !isOpen && "hidden")}>
      <div className={cn(
        "max-sm w-full rounded-2xl shadow-2xl overflow-hidden",
        theme === 'paper' ? "bg-[var(--color-paper-bg)]" : "bg-white dark:bg-slate-800"
      )}>
        <div className={cn(
          "p-6 text-center border-b",
          theme === 'paper' ? "bg-amber-100 border-amber-200" : "bg-amber-100 dark:bg-amber-900/40 border-amber-200 dark:border-amber-800"
        )}>
          <div className={cn(
            "w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm",
            theme === 'paper' ? "bg-white" : "bg-white dark:bg-slate-700"
          )}>
            <Hand className="w-10 h-10 text-amber-500 dark:text-amber-400" />
          </div>
          <h3 className={cn(
            "text-xl font-bold",
            theme === 'paper' ? "text-amber-900" : "text-amber-800 dark:text-amber-300"
          )}>Khoan đã nào!</h3>
        </div>
        <div className="p-6 text-center">
          <p className={cn(
            "font-bold italic mb-6",
            theme === 'paper' ? "text-slate-800" : "text-slate-600 dark:text-slate-300"
          )}>"{quote}"</p>
          <p className={cn(
            "text-sm mb-6 font-medium",
            theme === 'paper' ? "text-slate-700" : "text-slate-500 dark:text-slate-400"
          )}>Bạn có chắc chắn muốn kết thúc bài học ngay bây giờ không?</p>
          <div className="space-y-3">
            <button 
              onClick={onClose} 
              className={cn(
                "w-full py-3 text-white font-bold rounded-xl transition-colors flex justify-center items-center gap-2 shadow-lg",
                theme === 'paper' ? "bg-blue-800 hover:bg-blue-700" : "bg-blue-600 hover:bg-blue-700"
              )}
            ><Rocket className="w-5 h-5" /> Tiếp tục chiến đấu!</button>
            <button 
              onClick={onConfirm} 
              className={cn(
                "w-full py-3 font-bold rounded-xl transition-colors",
                theme === 'paper' ? "bg-slate-200 hover:bg-slate-300 text-slate-800" : "bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300"
              )}
            >Có, tôi muốn kết thúc</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const EFFORT_QUOTES = [
  "Có công mài sắt, có ngày nên kim.",
  "Thất bại là mẹ thành công.",
  "Muốn biết phải hỏi, muốn giỏi phải học.",
  "Học thầy không tày học bạn.",
  "Đi một ngày đàng, học một sàng khôn.",
  "Kiến tha lâu cũng đầy tổ.",
  "Ngọc bất trác bất thành khí, nhân bất học bất tri lý.",
  "Học đi đôi với hành.",
  "Học, học nữa, học mãi.",
  "Đường tuy ngắn, không đi không đến. Việc tuy nhỏ, không làm không nên.",
  "Trên bước đường thành công không có dấu chân của kẻ lười biếng.",
  "Thiên tài chỉ có 1% là cảm hứng, 99% là mồ hôi.",
  "Đừng xấu hổ khi không biết, chỉ xấu hổ khi không học.",
  "Học tập là cuốn sổ tay của cuộc đời.",
  "Tri thức là sức mạnh.",
  "Cần cù bù thông minh.",
  "Sự học như đi thuyền trên dòng nước ngược, không tiến ắt sẽ lùi.",
  "Một kho vàng không bằng một nang chữ.",
  "Người không học như ngọc không mài.",
  "Học là hạt giống của kiến thức, kiến thức là hạt giống của hạnh phúc.",
  "Đừng đợi đến ngày mai những việc bạn có thể làm hôm nay.",
  "Thành công là một cuộc hành trình, không phải là điểm đến.",
  "Khó khăn không phải để gục ngã, mà là để vượt qua.",
  "Hãy học khi người khác đang ngủ, lao động khi người khác lười nhác.",
  "Không có gì là không thể với một người luôn biết cố gắng.",
  "Nghị lực và kiên trì sẽ chiến thắng tất cả.",
  "Đỉnh núi cao nhất cũng nằm dưới chân người có ý chí.",
  "Mỗi ngày nỗ lực một chút, thành công sẽ tự tìm đến.",
  "Đừng bỏ cuộc, khởi đầu luôn là bước khó khăn nhất.",
  "Vinh quang nằm ở nỗ lực, không phải ở kết quả."
];

export const PreStudyModal: React.FC<{
  isOpen: boolean;
  onConfirm: () => void;
  theme: 'light' | 'dark' | 'paper';
}> = ({ isOpen, onConfirm, theme }) => {
  const [randomQuote] = React.useState(() => EFFORT_QUOTES[Math.floor(Math.random() * EFFORT_QUOTES.length)]);

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={() => {}} 
      title="Bí kíp học tập hiệu quả" 
      icon={<Brain className="w-6 h-6" />} 
      headerClassName={cn(
        "text-white",
        theme === 'paper' ? "bg-indigo-800" : "bg-indigo-600"
      )} 
      maxWidth="max-w-xl"
    >
      <div className={cn(
        "space-y-6",
        theme === 'paper' && "text-[var(--color-paper-ink)]"
      )}>
        <div className="space-y-4">
          <div className={cn(
            "p-4 rounded-xl border",
            theme === 'paper' ? "bg-indigo-100/50 border-indigo-200" : "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-800"
          )}>
            <h4 className={cn(
              "font-bold flex items-center gap-2 mb-2",
              theme === 'paper' ? "text-indigo-900" : "text-indigo-700 dark:text-indigo-400"
            )}>
              <Target className="w-5 h-5" /> 1. Nguyên tắc "3 Giây Vàng"
            </h4>
            <p className={cn(
              "text-xs leading-relaxed",
              theme === 'paper' ? "text-slate-800" : "text-slate-600 dark:text-slate-300"
            )}>
              Khi hiện câu hỏi, hãy dừng lại <b>3-5 giây</b> để tự nhẩm đáp án trong đầu trước khi lật thẻ. Việc tự "lục lọi" trí nhớ này tạo ra nếp nhăn thực sự trên vỏ não, thay vì chỉ lật thẻ ngay lập tức (ảo giác hiểu biết).
            </p>
          </div>

          <div className={cn(
            "p-4 rounded-xl border",
            theme === 'paper' ? "bg-emerald-100/50 border-emerald-200" : "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800"
          )}>
            <h4 className={cn(
              "font-bold flex items-center gap-2 mb-2",
              theme === 'paper' ? "text-emerald-900" : "text-emerald-700 dark:text-emerald-400"
            )}>
              <ShieldCheck className="w-5 h-5" /> 2. Trung thực với bản thân
            </h4>
            <p className={cn(
              "text-xs leading-relaxed mb-2",
              theme === 'paper' ? "text-slate-800" : "text-slate-600 dark:text-slate-300"
            )}>
              Đừng bấm bừa nút "Dễ" chỉ để nhanh hết bài. Hãy dũng cảm đối mặt với điểm yếu:
            </p>
            <ul className={cn(
              "text-[11px] space-y-1 list-disc pl-4",
              theme === 'paper' ? "text-slate-700" : "text-slate-500 dark:text-slate-400"
            )}>
              <li>Mất hơn 10 giây mới nhớ ra → Bấm <b>Trung Bình</b>.</li>
              <li>Nhớ sai hoặc không nhớ nổi → Bấm <b>Khó</b> để ứng dụng ép học lại ngay.</li>
            </ul>
          </div>
        </div>

        <div className={cn(
          "p-4 rounded-xl border border-dashed text-center",
          theme === 'paper' ? "bg-amber-50 border-amber-300" : "bg-slate-50 dark:bg-slate-900/40 border-slate-300 dark:border-slate-700"
        )}>
          <Quote className="w-5 h-5 text-slate-400 mx-auto mb-2 opacity-50" />
          <p className={cn(
            "text-sm font-bold italic",
            theme === 'paper' ? "text-slate-800" : "text-slate-700 dark:text-slate-200"
          )}>"{randomQuote}"</p>
        </div>

        <button 
          onClick={onConfirm} 
          className={cn(
            "w-full py-4 text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 text-lg group",
            theme === 'paper' ? "bg-indigo-800 hover:bg-indigo-700" : "bg-indigo-600 hover:bg-indigo-700"
          )}
        >
          Tôi đã sẵn sàng chiến đấu! <Rocket className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
        </button>
      </div>
    </Modal>
  );
};

export const ReviewModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  cards: Card[];
  lessonName: string;
  theme: 'light' | 'dark' | 'paper';
}> = ({ isOpen, onClose, cards, lessonName, theme }) => {
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={`Xem trước: ${lessonName}`} 
      icon={<Eye className="w-6 h-6" />} 
      headerClassName={cn(
        "text-white",
        theme === 'paper' ? "bg-amber-800" : "bg-slate-800"
      )} 
      maxWidth="max-w-2xl"
    >
      <div className={cn(
        "space-y-4",
        theme === 'paper' && "text-[var(--color-paper-ink)]"
      )}>
        <p className={cn(
          "text-xs font-medium italic mb-2",
          theme === 'paper' ? "text-slate-600" : "text-slate-500 dark:text-slate-400"
        )}>
          Hãy đọc qua các thẻ này một lượt để ghi nhớ sơ bộ trước khi bắt đầu kiểm tra.
        </p>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 no-scrollbar">
          {cards.map((card, idx) => (
            <div 
              key={card.id} 
              className={cn(
                "p-4 rounded-xl border flex flex-col gap-3",
                theme === 'paper' ? "bg-amber-50/50 border-amber-200" : "bg-slate-50 dark:bg-slate-700/30 border-slate-200 dark:border-slate-700"
              )}
            >
              <div className="flex items-center gap-2 text-[10px] font-bold text-indigo-500 uppercase tracking-widest">
                <span className={cn(
                  "px-2 py-0.5 rounded",
                  theme === 'paper' ? "bg-indigo-100" : "bg-indigo-100 dark:bg-indigo-900/50"
                )}>Thẻ {idx + 1}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Mặt trước (Câu hỏi)</span>
                  <div className={cn(
                    "p-3 rounded-lg border min-h-[60px] flex items-center justify-center",
                    theme === 'paper' ? "bg-white border-amber-100" : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700"
                  )}>
                    <MathRenderer content={card.front} className="text-sm font-bold text-center" />
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-blue-400 uppercase">Mặt sau (Đáp án)</span>
                  <div className={cn(
                    "p-3 rounded-lg border min-h-[60px] flex items-center justify-center",
                    theme === 'paper' ? "bg-blue-50/30 border-blue-100" : "bg-blue-50/50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800/50"
                  )}>
                    <MathRenderer content={card.back} className={cn(
                      "text-sm font-bold text-center",
                      theme === 'paper' ? "text-blue-800" : "text-blue-700 dark:text-blue-300"
                    )} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <button 
          onClick={onClose} 
          className={cn(
            "w-full py-3 mt-4 text-white font-bold rounded-xl transition-colors shadow-lg",
            theme === 'paper' ? "bg-amber-800 hover:bg-amber-700" : "bg-slate-800 hover:bg-slate-700"
          )}
        >
          Đóng danh sách
        </button>
      </div>
    </Modal>
  );
};
