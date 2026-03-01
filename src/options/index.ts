import { getStorage, setStorage } from '../lib/storage';

const apiKeyInput = document.getElementById('apiKey') as HTMLInputElement;
const saveBtn = document.getElementById('saveBtn') as HTMLButtonElement;
const status = document.getElementById('status') as HTMLDivElement;

getStorage().then(data => {
    if (data.geminiApiKey) {
        apiKeyInput.value = data.geminiApiKey;
    }
});

saveBtn.addEventListener('click', async () => {
    const key = apiKeyInput.value.trim();
    if (!key) return;

    await setStorage({ geminiApiKey: key });
    
    status.classList.add('visible');
    setTimeout(() => { 
        status.classList.remove('visible'); 
    }, 3000);
});