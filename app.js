// ============================================
// Rebeca 2.0 — Assistente Pessoal com Gemini API
// ============================================

const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const API_KEY_STORAGE = 'rebeca_gemini_api_key';
const CHAT_HISTORY_STORAGE = 'rebeca_chat_history';
const MEMORY_STORAGE = 'rebeca_memory_notes';
const VOICE_ENABLED_STORAGE = 'rebeca_voice_enabled';

let chatHistory = [];
let memoryNotes = '';
let voiceEnabled = true;
let isProcessing = false;
let recognition = null;
let synthesis = window.speechSynthesis;

// DOM Elements
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const micButton = document.getElementById('micButton');
const statusBar = document.getElementById('statusBar');

// Initialize
function init() {
  loadFromStorage();
  addSettingsButton();
  renderChat();
  setupEventListeners();
  initSpeechRecognition();
  checkApiKey();
}

// Load from localStorage
function loadFromStorage() {
  try {
    const savedChat = localStorage.getItem(CHAT_HISTORY_STORAGE);
    if (savedChat) chatHistory = JSON.parse(savedChat);
    
    const savedMemory = localStorage.getItem(MEMORY_STORAGE);
    if (savedMemory) memoryNotes = savedMemory;
    
    const savedVoice = localStorage.getItem(VOICE_ENABLED_STORAGE);
    if (savedVoice !== null) voiceEnabled = savedVoice === 'true';
  } catch (e) {
    console.error('Error loading from storage:', e);
  }
}

// Save to localStorage
function saveToStorage() {
  try {
    localStorage.setItem(CHAT_HISTORY_STORAGE, JSON.stringify(chatHistory));
    localStorage.setItem(MEMORY_STORAGE, memoryNotes);
    localStorage.setItem(VOICE_ENABLED_STORAGE, voiceEnabled.toString());
  } catch (e) {
    console.error('Error saving to storage:', e);
  }
}

// Add settings button to header
function addSettingsButton() {
  const header = document.querySelector('.app-header');
  if (!header) return;
  
  const settingsBtn = document.createElement('button');
  settingsBtn.id = 'settingsBtn';
  settingsBtn.className = 'settings-btn';
  settingsBtn.title = 'Configurações';
  settingsBtn.setAttribute('aria-label', 'Configurações');
  settingsBtn.textContent = '⚙️';
  settingsBtn.addEventListener('click', toggleSettingsPanel);
  
  const voiceToggle = document.createElement('button');
  voiceToggle.id = 'voiceToggleBtn';
  voiceToggle.className = 'voice-toggle-btn';
  voiceToggle.title = voiceEnabled ? 'Desativar voz' : 'Ativar voz';
  voiceToggle.setAttribute('aria-label', voiceEnabled ? 'Desativar voz' : 'Ativar voz');
  voiceToggle.textContent = voiceEnabled ? '🔊' : '🔇';
  voiceToggle.addEventListener('click', toggleVoice);
  
  header.appendChild(settingsBtn);
  header.appendChild(voiceToggle);
}

// Check if API key exists
function checkApiKey() {
  const apiKey = localStorage.getItem(API_KEY_STORAGE);
  if (!apiKey) {
    showSetupMessage();
  }
}

// Show setup message
function showSetupMessage() {
  const messageDiv = document.createElement('div');
  messageDiv.className = 'setup-message';
  messageDiv.id = 'setupMessage';
  
  const p1 = document.createElement('p');
  p1.textContent = 'Bem-vindo à Rebeca 2.0!';
  
  const p2 = document.createElement('p');
  p2.textContent = 'Para começar, você precisa configurar sua chave de API do Google Gemini.';
  
  const p3 = document.createElement('p');
  p3.textContent = 'Crie uma chave gratuita em:';
  
  const link = document.createElement('a');
  link.href = 'https://aistudio.google.com/apikey';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'https://aistudio.google.com/apikey';
  
  const p4 = document.createElement('p');
  p4.textContent = 'Depois, clique no botão de configurações (⚙️) e cole sua chave.';
  
  messageDiv.appendChild(p1);
  messageDiv.appendChild(p2);
  messageDiv.appendChild(p3);
  messageDiv.appendChild(link);
  messageDiv.appendChild(p4);
  
  const chatContainer = document.querySelector('.chat-messages');
  if (chatContainer) {
    chatContainer.appendChild(messageDiv);
  }
}

// Toggle settings panel
function toggleSettingsPanel() {
  let panel = document.getElementById('settingsPanel');
  
  if (panel) {
    panel.remove();
    return;
  }
  
  panel = document.createElement('div');
  panel.id = 'settingsPanel';
  panel.className = 'settings-panel';
  
  const h3 = document.createElement('h3');
  h3.textContent = 'Configurações';
  panel.appendChild(h3);
  
  // API Key section
  const apiKeyLabel = document.createElement('label');
  apiKeyLabel.textContent = 'Chave API Gemini:';
  apiKeyLabel.className = 'settings-label';
  panel.appendChild(apiKeyLabel);
  
  const apiKeyInput = document.createElement('input');
  apiKeyInput.type = 'password';
  apiKeyInput.id = 'apiKeyInput';
  apiKeyInput.className = 'settings-input';
  apiKeyInput.placeholder = 'Cole sua chave API aqui';
  apiKeyInput.value = localStorage.getItem(API_KEY_STORAGE) || '';
  panel.appendChild(apiKeyInput);
  
  const saveKeyBtn = document.createElement('button');
  saveKeyBtn.textContent = 'Salvar Chave';
  saveKeyBtn.className = 'settings-btn-primary';
  saveKeyBtn.addEventListener('click', saveApiKey);
  panel.appendChild(saveKeyBtn);
  
  // Memory notes section
  const memoryLabel = document.createElement('label');
  memoryLabel.textContent = 'Notas de Memória:';
  memoryLabel.className = 'settings-label';
  panel.appendChild(memoryLabel);
  
  const memoryTextarea = document.createElement('textarea');
  memoryTextarea.id = 'memoryTextarea';
  memoryTextarea.className = 'settings-textarea';
  memoryTextarea.placeholder = 'Adicione notas que a Rebeca deve lembrar...';
  memoryTextarea.value = memoryNotes;
  panel.appendChild(memoryTextarea);
  
  const saveMemoryBtn = document.createElement('button');
  saveMemoryBtn.textContent = 'Salvar Memória';
  saveMemoryBtn.className = 'settings-btn-primary';
  saveMemoryBtn.addEventListener('click', saveMemory);
  panel.appendChild(saveMemoryBtn);
  
  // Export/Import section
  const exportImportDiv = document.createElement('div');
  exportImportDiv.className = 'export-import-section';
  
  const exportBtn = document.createElement('button');
  exportBtn.textContent = 'Exportar Dados';
  exportBtn.className = 'settings-btn-secondary';
  exportBtn.addEventListener('click', exportData);
  
  const importLabel = document.createElement('label');
  importLabel.className = 'settings-file-label';
  importLabel.textContent = 'Importar:';
  
  const importInput = document.createElement('input');
  importInput.type = 'file';
  importInput.accept = '.json';
  importInput.className = 'settings-file-input';
  importInput.addEventListener('change', importData);
  
  importLabel.appendChild(importInput);
  exportImportDiv.appendChild(exportBtn);
  exportImportDiv.appendChild(importLabel);
  panel.appendChild(exportImportDiv);
  
  // Clear chat section
  const clearChatBtn = document.createElement('button');
  clearChatBtn.textContent = 'Limpar Conversa';
  clearChatBtn.className = 'settings-btn-danger';
  clearChatBtn.addEventListener('click', clearChat);
  panel.appendChild(clearChatBtn);
  
  const appContainer = document.querySelector('.app-container');
  if (appContainer) {
    appContainer.appendChild(panel);
  }
}

// Save API key
function saveApiKey() {
  const input = document.getElementById('apiKeyInput');
  const key = input.value.trim();
  
  if (key) {
    localStorage.setItem(API_KEY_STORAGE, key);
    showStatus('Chave API salva com sucesso!', 'success');
    
    // Remove setup message if exists
    const setupMsg = document.getElementById('setupMessage');
    if (setupMsg) setupMsg.remove();
  } else {
    showStatus('Por favor, insira uma chave API válida.', 'error');
  }
}

// Save memory notes
function saveMemory() {
  const textarea = document.getElementById('memoryTextarea');
  memoryNotes = textarea.value;
  saveToStorage();
  showStatus('Notas de memória salvas!', 'success');
}

// Export data
function exportData() {
  const data = {
    chatHistory: chatHistory,
    memoryNotes: memoryNotes,
    exportDate: new Date().toISOString()
  };
  
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = 'rebeca-data-' + new Date().toISOString().split('T')[0] + '.json';
  a.click();
  
  URL.revokeObjectURL(url);
  showStatus('Dados exportados!', 'success');
}

// Import data
function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      
      if (data.chatHistory) {
        chatHistory = data.chatHistory;
      }
      if (data.memoryNotes) {
        memoryNotes = data.memoryNotes;
      }
      
      saveToStorage();
      renderChat();
      showStatus('Dados importados com sucesso!', 'success');
      
      // Close settings panel
      const panel = document.getElementById('settingsPanel');
      if (panel) panel.remove();
    } catch (err) {
      showStatus('Erro ao importar dados: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
}

// Clear chat with confirmation
function clearChat() {
  if (confirm('Tem certeza que deseja limpar toda a conversa? Esta ação não pode ser desfeita.')) {
    chatHistory = [];
    saveToStorage();
    renderChat();
    showStatus('Conversa limpa!', 'success');
    
    const panel = document.getElementById('settingsPanel');
    if (panel) panel.remove();
  }
}

// Toggle voice
function toggleVoice() {
  voiceEnabled = !voiceEnabled;
  saveToStorage();
  
  const btn = document.getElementById('voiceToggleBtn');
  if (btn) {
    btn.textContent = voiceEnabled ? '🔊' : '🔇';
    btn.title = voiceEnabled ? 'Desativar voz' : 'Ativar voz';
  }
  
  showStatus(voiceEnabled ? 'Voz ativada' : 'Voz desativada', 'info');
}

// Keep the chat scrolled to the newest message. This was missing and crashed init().
function scrollToBottom() {
  if (chatMessages) chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Render chat
function renderChat() {
  chatMessages.innerHTML = '';
  
  chatHistory.forEach(msg => {
    addMessageToDOM(msg.role, msg.content);
  });
  
  scrollToBottom();
}

// Add message to DOM
function addMessageToDOM(role, content) {
  const messageDiv = document.createElement('div');
  messageDiv.className = role === 'user' ? 'message user-message' : 'message bot-message';
  
  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content';
  
  const senderSpan = document.createElement('span');
  senderSpan.className = 'sender';
  senderSpan.textContent = role === 'user' ? 'Você' : 'Rebeca';
  
  const contentP = document.createElement('p');
  contentP.textContent = content;
  
  contentDiv.appendChild(senderSpan);
  contentDiv.appendChild(contentP);
  messageDiv.appendChild(contentDiv);
  chatMessages.appendChild(messageDiv);
  
  scrollToBottom();
}

// Show status
function showStatus(message, type = 'info') {
  statusBar.textContent = message;
  statusBar.className = 'status-bar status-' + type;
  
  setTimeout(() => {
    statusBar.textContent = '';
    statusBar.className = 'status-bar';
  }, 3000);
}

// Show loading
function showLoading(show) {
  isProcessing = show;
  sendButton.disabled = show;
  // Keep the text field and microphone available while a reply is being generated.
  
  if (show) {
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'loading-message';
    loadingDiv.id = 'loadingIndicator';
    loadingDiv.textContent = 'Rebeca está digitando...';
    chatMessages.appendChild(loadingDiv);
    scrollToBottom();
  } else {
    const loadingDiv = document.getElementById('loadingIndicator');
    if (loadingDiv) loadingDiv.remove();
  }
}

// Send message — always release the typing indicator, even if the network hangs.
async function sendMessage() {
  const message = userInput.value.trim();
  if (!message) return;
  if (isProcessing) {
    showStatus('Aguarde: ainda estou respondendo à mensagem anterior.', 'info');
    return;
  }

  // Move the text into the conversation immediately. A missing/unreadable key
  // must never make the Send button appear to do nothing.
  userInput.value = '';
  userInput.style.height = 'auto';
  chatHistory.push({ role: 'user', content: message });
  addMessageToDOM('user', message);
  saveToStorage();

  let apiKey;
  try {
    apiKey = localStorage.getItem(API_KEY_STORAGE);
  } catch (error) {
    const detail = 'Não consegui acessar a chave salva neste navegador. Abra Configurações e confira o armazenamento do navegador.';
    addMessageToDOM('assistant', detail);
    showStatus(detail, 'error');
    return;
  }
  if (!apiKey || !apiKey.trim()) {
    const detail = 'A mensagem chegou à Rebeca, mas não encontrei a chave Gemini neste endereço do navegador. Abra ⚙️ Configurações, confira a chave e toque em Salvar Chave.';
    addMessageToDOM('assistant', detail);
    showStatus('Chave Gemini não encontrada neste navegador.', 'error');
    return;
  }

  showLoading(true);
  try {
    const response = await callGeminiAPI(message, apiKey.trim());
    chatHistory.push({ role: 'assistant', content: response });
    addMessageToDOM('assistant', response);
    saveToStorage();
    if (voiceEnabled) speak(response);
  } catch (error) {
    const detail = 'Falha na conexão com o Gemini: ' + (error.message || error);
    showStatus(detail, 'error');
    addMessageToDOM('assistant', detail);
    console.error('Error calling Gemini API:', error);
  } finally {
    showLoading(false);
  }
}

// Call Gemini API with a hard client timeout and automatic retry.
// Google AI Developers Forum has documented direct API hangs/503s on gemini-3.8-flash.
async function callGeminiAPI(userMessage, apiKey) {
  const model = GEMINI_MODEL;
  // Keep the native Gemini generateContent format end-to-end.
  const contents = [];
  for (const msg of chatHistory) {
    const role = msg.role === 'user' ? 'user' : 'model';
    const value = String(msg.content || '').trim();
    if (!value) continue;
    const previous = contents[contents.length - 1];
    if (previous && previous.role === role) previous.parts.push({ text: value });
    else contents.push({ role, parts: [{ text: value }] });
  }
  while (contents.length && contents[0].role !== 'user') contents.shift();
  if (!contents.length || contents[contents.length - 1].role !== 'user') {
    contents.push({ role: 'user', parts: [{ text: String(userMessage || '') }] });
  }

  const requestBody = {
    systemInstruction: {
      parts: [{
        text: 'Você é Rebeca 2.0, uma assistente pessoal útil e amigável que fala português brasileiro.' +
          (memoryNotes ? '\n\nNotas de memória:\n' + memoryNotes : '')
      }]
    },
    contents,
    generationConfig: {
      maxOutputTokens: 2048,
      thinkingConfig: { thinkingLevel: 'low' }
    }
  };

  let lastError;
  // Retry only transient failures (network, timeout, 429 and 5xx), with
  // short exponential backoff. Do not switch to an unverified model name.
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    let timeoutId;
    try {
      const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' +
        encodeURIComponent(model) + ':generateContent';
      const request = fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      }).then(async response => {
        const responseText = await response.text();
        let data = {};
        try { data = responseText ? JSON.parse(responseText) : {}; } catch (_) {}
        if (!response.ok) {
          const detail = data.error && data.error.message
            ? data.error.message : (responseText || response.statusText);
          const requestId = response.headers.get('x-goog-request-id');
          throw new Error('Gemini (' + response.status + '): ' + detail +
            (requestId ? ' [ID ' + requestId + ']' : ''));
        }
        const parts = data.candidates && data.candidates[0] &&
          data.candidates[0].content && data.candidates[0].content.parts;
        const answer = Array.isArray(parts)
          ? parts.map(part => part.text || '').join('').trim() : '';
        if (!answer) {
          const reason = data.candidates && data.candidates[0] &&
            data.candidates[0].finishReason;
          throw new Error('Gemini respondeu sem texto.' +
            (reason ? ' Motivo: ' + reason : ''));
        }
        return answer;
      });
      const timeout = new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
          controller.abort();
          reject(new Error('Tempo limite: o Gemini não respondeu em 25 segundos. Verifique a disponibilidade da API e tente novamente.'));
        }, 25000);
      });
      return await Promise.race([request, timeout]);
    } catch (error) {
      lastError = error;
      const transient = /\((408|429|500|502|503|504)\)|Tempo limite|Failed to fetch|NetworkError|Load failed/i.test(error.message || '');
      if (!transient || attempt === 1) throw error;
      showStatus('Conexão instável; nova tentativa ' + (attempt + 2) + ' de 2...', 'info');
      await new Promise(resolve => setTimeout(resolve, 1200 * Math.pow(2, attempt)));
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }
  throw lastError || new Error('Não foi possível conectar ao Gemini.');
}

// Speech recognition
function initSpeechRecognition() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    micButton.style.display = 'none';
    return;
  }
  
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.lang = 'pt-BR';
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  
  recognition.onstart = function() {
    micButton.classList.add('recording');
    showStatus('Ouvindo...', 'info');
  };
  
  recognition.onresult = function(event) {
    const transcript = event.results[0][0].transcript.trim();
    // Voice is optional input: put recognized words in the same editable field.
    // Never auto-send or replace text the user has already typed.
    if (transcript) {
      const existing = userInput.value.trim();
      userInput.value = existing ? existing + ' ' + transcript : transcript;
      userInput.dispatchEvent(new Event('input', { bubbles: true }));
      userInput.focus();
      showStatus('Fala transcrita. Você pode editar ou continuar digitando e tocar em Enviar.', 'success');
    }
    micButton.classList.remove('recording');
  };
  
  recognition.onerror = function(event) {
    console.error('Speech recognition error:', event.error);
    micButton.classList.remove('recording');
    showStatus('Erro no reconhecimento de voz: ' + event.error, 'error');
  };
  
  recognition.onend = function() {
    micButton.classList.remove('recording');
  };
}

// Speech synthesis
function speak(text) {
  if (!synthesis) return;
  
  synthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.rate = 0.9;
  utterance.pitch = 1;
  
  // Try to find Portuguese voice
  const voices = synthesis.getVoices();
  const ptVoice = voices.find(v => v.lang.startsWith('pt'));
  if (ptVoice) {
    utterance.voice = ptVoice;
  }
  
  synthesis.speak(utterance);
}

// Setup event listeners
function setupEventListeners() {
  if (!sendButton || !userInput || !statusBar) {
    console.error('Rebeca: elementos da tela não encontrados.', {sendButton, userInput, statusBar});
    return;
  }
  // Bind directly to the button as a fallback-safe single click handler.
  sendButton.onclick = window.rebecaSendMessage;
  
  userInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
  
  userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = this.scrollHeight + 'px';
  });
  
  micButton.addEventListener('click', function() {
    if (!recognition) {
      showStatus('Reconhecimento de voz não disponível neste navegador. Abra no Chrome e permita o microfone.', 'error');
      return;
    }
    try {
      recognition.start();
    } catch (error) {
      showStatus('Não foi possível iniciar o microfone: ' + error.message, 'error');
    }
  });
}

// Global send handler is defined before initialization so the button never points to an undefined function.
window.rebecaSendMessage = function() {
  const input = document.getElementById('userInput');
  const button = document.getElementById('sendButton');
  const status = document.getElementById('statusBar');
  if (!input || !button) {
    if (status) status.textContent = 'Interface incompleta: atualize a página.';
    return;
  }
  if (isProcessing) return;
  if (!input.value.trim()) {
    input.focus();
    return;
  }
  sendMessage().catch(function(error) {
    showLoading(false);
    button.disabled = false;
    showStatus('Falha no envio: ' + (error.message || error), 'error');
    console.error('Falha no envio:', error);
  });
};

// Initialize safely and expose startup errors on screen.
try {
  init();
} catch (error) {
  console.error('Falha ao iniciar Rebeca:', error);
  const status = document.getElementById('statusBar');
  if (status) {
    status.textContent = 'Falha ao iniciar: ' + (error.message || error);
    status.className = 'status-bar status-error';
  }
}
