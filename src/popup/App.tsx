import React, { useEffect, useState } from 'react';
import { getStorage, MeetingSummary, AppStatus } from '../lib/storage';
import { 
  Mic, 
  Square, 
  History, 
  Settings, 
  ChevronRight, 
  ChevronLeft,
  Clock,
  Calendar,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { marked } from 'marked';

export default function App() {
  const [data, setData] = useState<any>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => setData(await getStorage());
    load();
    chrome.storage.onChanged.addListener(load);
    return () => chrome.storage.onChanged.removeListener(load);
  }, []);

  if (!data) return null;

  const { status, isRecording, summaries, lastError } = data;
  const selectedSummary = summaries.find((s: any) => s.id === selectedId);

  const startRecording = () => {
    chrome.runtime.sendMessage({ type: 'START_RECORDING', target: 'background' });
  };

  const stopRecording = () => {
    chrome.runtime.sendMessage({ type: 'STOP_RECORDING', target: 'background' });
  };

  if (selectedSummary) {
    return (
      <div className="w-[400px] h-[550px] flex flex-col bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 overflow-hidden">
        <header className="p-4 border-b flex items-center gap-3 bg-slate-50 dark:bg-slate-800/50">
          <button onClick={() => setSelectedId(null)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors">
            <ChevronLeft size={20} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold truncate text-sm">{selectedSummary.title}</h1>
            <div className="text-[10px] text-slate-500 uppercase font-medium tracking-wider">
              {new Date(selectedSummary.timestamp).toLocaleString()}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 scroll-smooth">
          <div 
            className="markdown-body prose dark:prose-invert max-w-none text-sm"
            dangerouslySetInnerHTML={{ __html: marked(selectedSummary.content) }}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="w-[400px] h-[550px] flex flex-col bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 overflow-hidden">
      <header className="p-5 flex justify-between items-center border-b">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">G</div>
          <h1 className="font-extrabold text-lg tracking-tight">Gemini Minutes</h1>
        </div>
        <a href="../options/index.html" target="_blank" className="p-2 text-slate-500 hover:text-blue-600 transition-colors">
          <Settings size={20} />
        </a>
      </header>

      <main className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Status Card */}
        <section className="space-y-3">
          <div className={`p-4 rounded-2xl border transition-all duration-300 ${
            isRecording 
              ? 'bg-red-50 border-red-100 dark:bg-red-950/20 dark:border-red-900/50' 
              : status === 'ANALYZING'
              ? 'bg-blue-50 border-blue-100 dark:bg-blue-950/20 dark:border-blue-900/50'
              : 'bg-slate-50 border-slate-100 dark:bg-slate-800/50 dark:border-slate-700'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Current Session</span>
              {isRecording && <div className="w-2 h-2 bg-red-600 rounded-full animate-ping" />}
            </div>

            <div className="flex items-center gap-4">
              {isRecording ? (
                <button onClick={stopRecording} className="w-14 h-14 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-red-500/30 transition-all">
                  <Square size={24} fill="currentColor" />
                </button>
              ) : status === 'ANALYZING' ? (
                <div className="w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center">
                  <Loader2 size={24} className="animate-spin" />
                </div>
              ) : (
                <button onClick={startRecording} className="w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30 transition-all">
                  <Mic size={24} />
                </button>
              )}

              <div>
                <h3 className="font-bold text-base">
                  {isRecording ? 'Recording Audio...' : status === 'ANALYZING' ? 'AI is Thinking...' : 'Ready to Start'}
                </h3>
                <p className="text-xs text-slate-500">
                  {isRecording ? 'Capturing tab audio' : status === 'ANALYZING' ? 'Crafting your summary' : 'Start your meeting capture'}
                </p>
              </div>
            </div>
          </div>
          
          {status === 'ERROR' && (
            <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/50 rounded-xl text-amber-700 dark:text-amber-400 text-xs">
              <AlertCircle size={14} />
              <span className="truncate">{lastError || 'Something went wrong'}</span>
            </div>
          )}
        </section>

        {/* History Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-bold text-sm text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <History size={14} />
              Recent Meetings
            </h2>
            <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full font-bold">{summaries.length}</span>
          </div>

          <div className="space-y-2">
            {summaries.map((summary: MeetingSummary) => (
              <button
                key={summary.id}
                onClick={() => setSelectedId(summary.id)}
                className="w-full text-left p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-all group"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="text-[10px] font-bold text-slate-400 group-hover:text-blue-500 transition-colors">
                    {new Date(summary.timestamp).toLocaleDateString()}
                  </span>
                  <ChevronRight size={14} className="text-slate-300 group-hover:text-blue-500 transition-all" />
                </div>
                <h4 className="font-bold text-sm truncate">{summary.title}</h4>
                <p className="text-[11px] text-slate-500 line-clamp-1 mt-1 font-medium italic">
                  {summary.content.replace(/[#*]/g, '').slice(0, 60)}...
                </p>
              </button>
            ))}
            
            {summaries.length === 0 && (
              <div className="py-10 text-center space-y-2">
                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
                  <Clock size={24} />
                </div>
                <p className="text-slate-500 text-xs">No recordings found.</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}