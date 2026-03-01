import { generateMeetingMinutes } from '../lib/gemini';

let recorder: MediaRecorder | null = null;
let audioChunks: Blob[] = [];
let apiKey: string | null = null;

chrome.runtime.onMessage.addListener(async (message) => {
  if (message.target !== 'offscreen') return;

  console.log(`[Offscreen] Received message: ${message.type}`);

  if (message.type === 'START_RECORDING') {
    apiKey = message.data.apiKey;
    startRecording(message.data.streamId);
  } else if (message.type === 'STOP_RECORDING') {
    stopRecording();
  }
});

async function startRecording(streamId: string) {
  if (recorder) return;
  console.log("[Offscreen] Starting recording process...");

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        // @ts-ignore
        mandatory: {
          chromeMediaSource: 'tab',
          chromeMediaSourceId: streamId
        }
      } as any,
      video: false
    });

    const output = new AudioContext();
    const source = output.createMediaStreamSource(stream);
    source.connect(output.destination);

    // Prefer OGG as it's the most stable for Gemini's audio processing
    let mimeType = 'audio/ogg;codecs=opus';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
        console.warn(`[Offscreen] ${mimeType} not supported. Falling back to audio/webm.`);
        mimeType = 'audio/webm;codecs=opus';
    }

    recorder = new MediaRecorder(stream, { 
        mimeType: mimeType,
        audioBitsPerSecond: 64000 
    });
    audioChunks = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) audioChunks.push(event.data);
    };

    recorder.onstop = async () => {
      console.log("[Offscreen] Recorder stopped. Converting to Base64...");
      
      const audioBlob = new Blob(audioChunks, { type: mimeType });
      console.log(`[Offscreen] Recording size: ${audioBlob.size} bytes`);

      if (audioBlob.size < 5000) { // Less than 5KB is usually empty or just headers
        chrome.runtime.sendMessage({ 
            type: 'PROCESSING_ERROR', 
            target: 'background', 
            error: "Error: No clear speech detected. (Empty recording)" 
        });
        window.close();
        return;
      }

      // Update background state only via messages
      chrome.runtime.sendMessage({ 
          type: 'SET_ANALYZING_STATE', 
          target: 'background' 
      });
      
      try {
        if (!apiKey) throw new Error('API Key missing');

        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
            console.log("[Offscreen] Base64 conversion complete. Sending to Gemini...");
            const base64Audio = reader.result as string;
            
            try {
                // ALL Gemini processing stays in the offscreen context.
                const summary = await generateMeetingMinutes(apiKey!, base64Audio);
                console.log("[Offscreen] Gemini analysis successful.");
                
                chrome.runtime.sendMessage({ 
                    type: 'PROCESSING_COMPLETE', 
                    target: 'background', 
                    data: summary 
                });
            } catch (err: any) {
                console.error("[Offscreen] Gemini API Error:", err);
                chrome.runtime.sendMessage({ 
                    type: 'PROCESSING_ERROR', 
                    target: 'background', 
                    error: err.message 
                });
            } finally {
                stream.getTracks().forEach(track => track.stop());
                recorder = null;
                setTimeout(() => window.close(), 1000);
            }
        };

      } catch (error: any) {
        console.error("[Offscreen] Reader error:", error);
        chrome.runtime.sendMessage({ 
            type: 'PROCESSING_ERROR', 
            target: 'background', 
            error: error.message 
        });
        window.close();
      }
    };

    recorder.start();
    console.log(`[Offscreen] Recorder started with ${mimeType}.`);
  } catch (error) {
    console.error('[Offscreen] Recording Setup Error:', error);
    window.close();
  }
}

function stopRecording() {
  if (recorder && recorder.state !== 'inactive') {
    console.log("[Offscreen] Stopping recorder...");
    recorder.stop();
  }
}