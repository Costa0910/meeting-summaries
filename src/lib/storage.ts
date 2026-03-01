export type AppStatus = 'IDLE' | 'RECORDING' | 'ANALYZING' | 'ERROR';

export interface MeetingSummary {
  id: string;
  timestamp: number;
  content: string;
  title: string;
}

export interface StorageData {
  geminiApiKey?: string;
  status: AppStatus;
  isRecording: boolean;
  isAnalyzing: boolean;
  lastError?: string;
  summaries: MeetingSummary[];
  currentRecordingId?: string;
}

export const INITIAL_STORAGE: StorageData = {
  status: 'IDLE',
  isRecording: false,
  isAnalyzing: false,
  summaries: []
};

export const getStorage = async (): Promise<StorageData> => {
  return new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
      resolve(INITIAL_STORAGE);
      return;
    }
    chrome.storage.local.get(null, (result) => {
      resolve({ ...INITIAL_STORAGE, ...result } as StorageData);
    });
  });
};

export const setStorage = async (data: Partial<StorageData>): Promise<void> => {
  return new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
      resolve();
      return;
    }
    chrome.storage.local.set(data, () => resolve());
  });
};

export const addSummary = async (content: string): Promise<void> => {
  const data = await getStorage();
  const newSummary: MeetingSummary = {
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    content,
    title: `Meeting ${new Date().toLocaleString()}`
  };
  await setStorage({
    summaries: [newSummary, ...data.summaries],
    status: 'IDLE',
    isAnalyzing: false
  });
};
