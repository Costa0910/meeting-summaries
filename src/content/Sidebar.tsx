import React, { useEffect, useState } from 'react';
import { getStorage, MeetingSummary } from '../lib/storage';
import { 
  ChevronRight, 
  ChevronLeft, 
  History, 
  X,
  Maximize2,
  Minimize2,
  FileText
} from 'lucide-react';
import { marked } from 'marked';

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [summaries, setSummaries] = useState<MeetingSummary[]>([]);
  const [selectedSummary, setSelectedSummary] = useState<MeetingSummary | null>(null);

  // ADVANCED COUNTER-TRANSFORM PUSH
  useEffect(() => {
    const width = isOpen ? (isExpanded ? '600px' : '400px') : '0px';
    const html = document.documentElement;
    
    if (isOpen) {
      // 1. Move the entire webpage to the left
      html.style.setProperty('transition', 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1)', 'important');
      html.style.setProperty('transform', `translateX(-${width})`, 'important');
      
      // 2. Prevent the page from growing too wide and causing scrollbars
      html.style.setProperty('width', '100%', 'important');
      html.style.setProperty('height', '100%', 'important');
      html.style.setProperty('position', 'fixed', 'important');
      html.style.setProperty('overflow', 'hidden', 'important');
    } else {
      html.style.setProperty('transform', 'translateX(0)', 'important');
      setTimeout(() => {
        if (!isOpen) {
          html.style.removeProperty('transform');
          html.style.removeProperty('transition');
          html.style.removeProperty('width');
          html.style.removeProperty('height');
          html.style.removeProperty('position');
          html.style.removeProperty('overflow');
        }
      }, 300);
    }

    return () => {
      html.style.removeProperty('transform');
      html.style.removeProperty('transition');
      html.style.removeProperty('width');
      html.style.removeProperty('height');
      html.style.removeProperty('position');
      html.style.removeProperty('overflow');
    };
  }, [isOpen, isExpanded]);

  const currentWidth = isExpanded ? '600px' : '400px';

  return (
    <aside 
      className="fixed top-0 right-0 h-full z-[2147483647] flex font-sans"
      style={{ 
        width: isOpen ? currentWidth : '0px',
        // 3. COUNTER-TRANSFORM: Move sidebar back to the right edge
        transform: isOpen ? `translateX(${currentWidth})` : 'translateX(100%)',
        transition: 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1), width 300ms cubic-bezier(0.4, 0, 0.2, 1)',
        pointerEvents: 'auto'
      }}
      aria-hidden={!isOpen}
    >
      {/* Toggle Button - Fixed outside the transform flow */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="absolute left-[-48px] top-1/2 -translate-y-1/2 w-12 h-12 bg-blue-600 text-white rounded-l-xl flex items-center justify-center shadow-2xl hover:bg-blue-700 border-y border-l border-blue-500"
          style={{ transform: 'translateX(100%)' }} // Keep button visible when closed
        >
          <ChevronLeft size={24} />
        </button>
      )}

      {/* Main Sidebar Panel */}
      <div className="w-full h-full bg-white dark:bg-slate-900 shadow-[-10px_0_30px_rgba(0,0,0,0.2)] border-l border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
        <header className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-sm shadow-blue-500/20">G</div>
            <h1 className="font-semibold text-slate-900 dark:text-slate-100 tracking-tight">Meeting Minutes</h1>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setIsExpanded(!isExpanded)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md text-slate-500 transition-colors">
              {isExpanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-md text-slate-500 hover:text-red-600 transition-colors">
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {(!isExpanded || (isExpanded && !selectedSummary)) && (
            <nav className="w-full overflow-y-auto p-4 space-y-2 border-r border-slate-200 dark:border-slate-800">
              <h2 className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-3 px-1">
                <History size={14} /> History
              </h2>
              {summaries.map(s => (
                <button
                  key={s.id}
                  onClick={() => setSelectedSummary(s)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex gap-3 ${
                    selectedSummary?.id === s.id 
                      ? 'border-blue-200 bg-blue-50/50 dark:bg-blue-900/20 dark:border-blue-800' 
                      : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <FileText size={16} className="mt-1 flex-shrink-0 text-slate-400" />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm text-slate-900 dark:text-slate-100 truncate">{s.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{new Date(s.timestamp).toLocaleDateString()}</div>
                  </div>
                </button>
              ))}
            </nav>
          )}

          {selectedSummary && (
            <main className={`flex-1 overflow-y-auto bg-white dark:bg-slate-950 ${isExpanded ? 'block' : 'hidden'}`}>
                <article className="max-w-3xl mx-auto p-8">
                    <header className="mb-8 border-b pb-6 dark:border-slate-800">
                        <div className="text-[11px] font-semibold text-blue-600 uppercase tracking-wider mb-2">Meeting Summary</div>
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight leading-tight">{selectedSummary.title}</h2>
                    </header>
                    <div className="markdown-body prose prose-slate dark:prose-invert max-w-none text-base leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: marked(selectedSummary.content) }}
                    />
                </article>
            </main>
          )}

          {!isExpanded && selectedSummary && (
            <div className="absolute inset-x-0 bottom-0 top-[65px] bg-white dark:bg-slate-950 p-6 overflow-y-auto z-10">
                <button onClick={() => setSelectedSummary(null)} className="mb-6 text-slate-500 hover:text-slate-900 text-xs font-semibold flex items-center gap-1">
                    <ChevronLeft size={16} /> Back
                </button>
                <article>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 leading-snug mb-6">{selectedSummary.title}</h2>
                  <div className="markdown-body prose prose-slate dark:prose-invert prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ __html: marked(selectedSummary.content) }}
                  />
                </article>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}