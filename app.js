// ============================================
// Rebeca 2.0 — Assistente Pessoal Modular
// ============================================

// ---------- CONFIGURAÇÃO ----------
// Substitua AI_BACKEND_CONFIG pelos dados do seu backend de IA quando estiver pronto.
// Exemplo: endpoint, chave (não usar chaves em produção), modelo, etc.
// Nenhuma chave de API é necessária para o funcionamento básico local.
const AI_BACKEND_CONFIG = {
  // URL do seu backend de IA (ex: http://localhost:8000/api/chat)
  endpoint: null,       // TODO: configurar endpoint do backend de IA
  // Nome do modelo (ex: 'gpt-4', 'llama-3', etc.)
  model: null,          // TODO: configurar modelo
  // Headers extras para autenticação (não usar chaves em produção)
  headers: {},
  // Habilitar/desabilitar chamadas ao backend
  enabled: false
};

// ---------- ELEMENTOS DO DOM ----------
const chatMessages = document.getElementById('chatMessages');
const chatPanel = document.getElementById('chatPanel');
const userInput = document.getElementById('userInput');
const micButton = document.getElementById('micButton');
const sendButton = document.getElementById('sendButton');
const statusBar = document.getElementById('statusBar');

// ---------- HISTÓRICO LOCAL ----------
const STORAGE_KEY = 'rebeca2_chat_history';
const MAX_HISTORY = 100;

function loadHistory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const messages = JSON.parse(saved);
      messages.forEach(msg => {
        appendMessageToDOM(msg.text, msg.sender);
      });
    }
  } catch (e) {
    console.error('Erro ao carregar histórico:', e);
  }
}

function saveToHistory(text, sender) {
  try {
    let history = [];
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) history = JSON.parse(saved);
    history.push({ text, sender, timestamp: Date.now() });
    if (history.length > MAX_HISTORY) history = history.slice(-MAX_HISTORY);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (e) {
    console.error('Erro ao salvar histórico:', e);
  }
}

function clearHistory() {
  localStorage.removeItem(STORAGE_KEY);
  chatMessages.innerHTML = '';
  setStatus('Histórico limpo.');
}

// ---------- RENDERIZAÇÃO DE MENSAGENS ----------
function appendMessageToDOM(text, sender) {
  const msgDiv = document.createElement('div');
  msgDiv.className = 'message ' + (sender === 'user' ? 'user-message' : 'bot-message');
  msgDiv.innerHTML = `
    &lt;div class="message-content"&gt;
      &lt;span class="sender"&gt;${sender === 'user' ? 'Você' : 'Rebeca'}&lt;/span&gt;
      &lt;p&gt;${escapeHtml(text)}&lt;/p&gt;
    &lt;/div&gt;
  `;
  chatMessages.appendChild(msgDiv);
  scrollToBottom();
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function scrollToBottom() {
  chatPanel.scrollTop = chatPanel.scrollHeight;
}

function setStatus(msg) {
  statusBar.textContent = msg;
  setTimeout(() => { statusBar.textContent = ''; }, 3000);
}

// ---------- SÍNTESE DE VOZ (Speech Synthesis) ----------
const synth = window.speechSynthesis;
let voiceEnabled = true;

function speak(text) {
  if (!synth || !voiceEnabled) return;
  synth.cancel(); // Interrompe fala anterior
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  // Tentar selecionar voz em português
  const voices = synth.getVoices();
  const ptVoice = voices.find(v => v.lang.startsWith('pt'));
  if (ptVoice) utterance.voice = ptVoice;
  synth.speak(utterance);
}

// Carregar vozes disponíveis
if (synth) {
  synth.onvoiceschanged = () => synth.getVoices();
}

// ---------- RECONHECIMENTO DE VOZ (Web Speech API) ----------
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isRecording = false;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = 'pt-BR';
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    isRecording = true;
    micButton.classList.add('recording');
    setStatus('Ouvindo...');
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    userInput.value = transcript;
    setStatus('Reconhecido: ' + transcript);
    // Processar automaticamente após reconhecimento
    setTimeout(() => sendMessage(), 500);
  };

  recognition.onerror = (event) => {
    console.error('Erro no reconhecimento de voz:', event.error);
    setStatus('Erro no microfone: ' + event.error);
    stopRecording();
  };

  recognition.onend = () => {
    stopRecording();
  };
}

function stopRecording() {
  isRecording = false;
  micButton.classList.remove('recording');
}

function toggleMic() {
  if (!recognition) {
    setStatus('Reconhecimento de voz não suportado neste navegador.');
    return;
  }
  if (isRecording) {
    recognition.stop();
    stopRecording();
  } else {
    try {
      recognition.start();
    } catch (e) {
      setStatus('Erro ao iniciar microfone.');
    }
  }
}

// ---------- ENVIO DE MENSAGEM ----------
function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  // Adicionar mensagem do usuário
  appendMessageToDOM(text, 'user');
  saveToHistory(text, 'user');
  userInput.value = '';

  // Gerar resposta
  processMessage(text);
}

// ---------- PROCESSAMENTO DA MENSAGEM ----------
async function processMessage(text) {
  // Placeholder de configuração do backend de IA
  // Quando AI_BACKEND_CONFIG.enabled for true e endpoint estiver configurado,
  // a mensagem será enviada ao backend para processamento com IA.
  if (AI_BACKEND_CONFIG.enabled && AI_BACKEND_CONFIG.endpoint) {
    try {
      const response = await fetch(AI_BACKEND_CONFIG.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...AI_BACKEND_CONFIG.headers
        },
        body: JSON.stringify({
          message: text,
          model: AI_BACKEND_CONFIG.model,
          history: getRecentHistory()
        })
      });
      const data = await response.json();
      const reply = data.reply || data.message || 'Desculpe, não consegui processar sua mensagem.';
      appendMessageToDOM(reply, 'bot');
      saveToHistory(reply, 'bot');
      speak(reply);
      return;
    } catch (error) {
      console.error('Erro ao conectar ao backend de IA:', error);
      setStatus('Erro ao conectar ao backend. Usando resposta local.');
    }
  }

  // Resposta local (fallback sem backend de IA)
  const reply = generateLocalReply(text);
  setTimeout(() => {
    appendMessageToDOM(reply, 'bot');
    saveToHistory(reply, 'bot');
    speak(reply);
  }, 600);
}

function getRecentHistory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const history = JSON.parse(saved);
      return history.slice(-10).map(m => ({ role: m.sender === 'user' ? 'user' : 'assistant', content: m.text }));
    }
  } catch (e) {}
  return [];
}

function generateLocalReply(text) {
  const lower = text.toLowerCase();
  if (lower.includes('oi') || lower.includes('olá') || lower.includes('ola')) {
    return 'Olá! Como posso ajudar você hoje?';
  }
  if (lower.includes('tudo bem') || lower.includes('como vai')) {
    return 'Estou bem, obrigada por perguntar! E você?';
  }
  if (lower.includes('seu nome') || lower.includes('quem é você') || lower.includes('quem e voce')) {
    return 'Eu sou a Rebeca 2.0, sua assistente pessoal modular.';
  }
  if (lower.includes('hora') || lower.includes('horas')) {
    const agora = new Date();
    return 'Agora são ' + agora.getHours() + ':' + String(agora.getMinutes()).padStart(2, '0') + '.';
  }
  if (lower.includes('data') || lower.includes('dia é')) {
    const agora = new Date();
    return 'Hoje é ' + agora.toLocaleDateString('pt-BR') + '.';
  }
  if (lower.includes('obrigado') || lower.includes('obrigada')) {
    return 'De nada! Estou aqui para ajudar.';
  }
  if (lower.includes('tchau') || lower.includes('até') || lower.includes('adeus')) {
    return 'Até logo! Cuide-se.';
  }
  return 'Entendi. Para uma resposta mais completa, conecte um backend de IA na configuração. Por enquanto, posso ajudar com horários, datas e conversas básicas.';
}

// ---------- EVENT LISTENERS ----------
sendButton.addEventListener('click', sendMessage);
micButton.addEventListener('click', toggleMic);

userInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

// Auto-resize textarea
userInput.addEventListener('input', function() {
  this.style.height = 'auto';
  this.style.height = Math.min(this.scrollHeight, 120) + 'px';
});

// ---------- INICIALIZAÇÃO ----------
loadHistory();
setStatus('Rebeca 2.0 pronta. Digite ou fale algo!');
