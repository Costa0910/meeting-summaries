import { getStorage, setStorage, addSummary } from '../lib/storage';

const OFFSCREEN_PATH = 'src/offscreen/index.html';

async function setupOffscreen() {
  console.log("[Background] Setting up offscreen document...");
  // @ts-ignore
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
  });

  if (existingContexts.length > 0) {
    console.log("[Background] Offscreen document already exists.");
    return;
  }

  await chrome.offscreen.createDocument({
    url: chrome.runtime.getURL(OFFSCREEN_PATH),
    reasons: [chrome.offscreen.Reason.USER_MEDIA],
    justification: 'Recording and processing audio for meeting summarization',
  });
  console.log("[Background] Offscreen document created.");
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.target !== 'background') return;

  console.log(`[Background] Received message: ${message.type}`);

  if (message.type === 'START_RECORDING') {
    (async () => {
      try {
        await setupOffscreen();
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tabs[0]?.id) throw new Error('No active tab found');
        
        const streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId: tabs[0].id });
        const { geminiApiKey } = await getStorage();
        
        if (!geminiApiKey) throw new Error('API Key is missing. Check settings.');

        chrome.runtime.sendMessage({
          type: 'START_RECORDING',
          target: 'offscreen',
          data: { streamId, apiKey: geminiApiKey }
        });
        
        await setStorage({ isRecording: true, status: 'RECORDING', lastError: undefined });
        console.log("[Background] Recording started successfully.");
        sendResponse({ success: true });
      } catch (error: any) {
        console.error("[Background] Start Recording Error:", error);
        await setStorage({ status: 'ERROR', lastError: error.message, isRecording: false });
        sendResponse({ success: false, error: error.message });
      }
    })();
    return true;
  }

  if (message.type === 'STOP_RECORDING') {
    chrome.runtime.sendMessage({ type: 'STOP_RECORDING', target: 'offscreen' });
    setStorage({ isRecording: false, isAnalyzing: true, status: 'ANALYZING' });
    console.log("[Background] Stop signal sent to offscreen.");
    sendResponse({ success: true });
    return true;
  }

  if (message.type === 'SET_ANALYZING_STATE') {
    setStorage({ isRecording: false, isAnalyzing: true, status: 'ANALYZING', lastError: undefined });
    return true;
  }

  if (message.type === 'PROCESSING_COMPLETE') {
    console.log("[Background] Gemini processing complete. Saving summary...");
    (async () => {
      try {
        await addSummary(message.data);
        console.log("[Background] Summary saved to storage.");
      } catch (err: any) {
        console.error("[Background] Error saving summary:", err);
        await setStorage({ status: 'ERROR', lastError: 'Failed to save summary' });
      }
    })();
    return true;
  }

  if (message.type === 'PROCESSING_ERROR') {
    console.error("[Background] Processing Error from Offscreen:", message.error);
    setStorage({ status: 'ERROR', isAnalyzing: false, lastError: message.error });
    return true;
  }
});
