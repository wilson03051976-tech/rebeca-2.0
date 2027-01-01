# Rebeca 2.0

Assistente pessoal em português (pt-BR) com interface web, integração com a API do Google Gemini, voz e memória persistente local.

## ⚠️ Importante — leia antes de usar

A Rebeca 2.0 **não funciona sozinha** por padrão. Ela **não possui chave de API embutida** e **não é um agente autônomo que roda em segundo plano**. Cada usuário precisa:

1. Criar sua **própria chave de API gratuita** do Google AI Studio.
2. Salvar essa chave no **localStorage do navegador** (ela nunca é enviada para servidores da Rebeca, apenas para a API do Google).
3. Interagir ativamente: a Rebeca responde a mensagens que você envia; ela não inicia ações nem conversa sozinha.

A **quota gratuita** de uso do modelo Gemini é definida e controlada pelo **Google**, e não pela Rebeca. Limites, preços e mudanças de disponibilidade são de responsabilidade do Google.

## ✨ Recursos

- 💬 Chat em português (pt-BR) com o modelo **Gemini 2.5 Flash** via API oficial (`https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`).
- 🔑 Chave de API salva localmente no navegador (localStorage), editável pelo botão de **Configurações (⚙️)** no cabeçalho.
- 🧠 **Notas de memória** persistentes e editáveis que são enviadas ao modelo a cada mensagem.
- 🗨️ **Histórico de conversa** persistente no localStorage, com opção de limpar (com confirmação).
- 📤📥 **Exportar/Importar** memória e histórico em JSON.
- 🎤 **Reconhecimento de voz** (Web Speech API, `pt-BR`) pelo botão do microfone.
- 🔊 **Síntese de voz** em português com seleção automática de voz pt, com botão de ligar/desligar.
- ⏱️ Timeout de rede (30s), tratamento de erros HTTP e estados de carregamento.
- 📱 Interface responsiva (mobile-friendly).
- 🔒 Renderização segura do DOM usando `textContent` (sem `innerHTML` com conteúdo do usuário).

## 🚀 Configuração (obrigatória)

### 1. Crie sua chave de API do Gemini

- Acesse **https://aistudio.google.com/apikey** (conta Google necessária).
- Clique em **"Create API key"** e siga os passos.
- Copie a chave gerada. A quota gratuita é controlada pelo Google; consulte a página do AI Studio para os limites vigentes.

### 2. Configure a Rebeca

1. Abra o site publicado (GitHub Pages) ou execute localmente.
2. Clique no botão **⚙️ (Configurações)** no cabeçalho.
3. Cole a chave API no campo **"Chave API Gemini"** e clique em **"Salvar Chave"**.
4. A chave fica salva apenas no **localStorage do seu navegador**. Nunca é hardcoded nem compartilhada.

Se nenhuma chave for salva, a Rebeca mostra uma mensagem de configuração com link direto para criar a chave.

### 3. (Opcional) Notas de memória

No painel de configurações, adicione notas na área **"Notas de Memória"**. Essas notas são enviadas ao Gemini como contexto do sistema em cada conversa.

## 💻 Execução local

Não há build nem dependências. Basta servir os arquivos estáticos:

```bash
# Opção 1: Python
python3 -m http.server 8000

# Opção 2: Node
npx serve .
```

Depois abra `http://localhost:8000` no navegador.

> Observação: o reconhecimento de voz (Web Speech API) e o registro do service worker exigem **HTTPS** ou `localhost`.

## 🌐 Deploy (GitHub Pages)

O repositório já usa GitHub Pages a partir da branch `main` (pasta raiz). Qualquer commit na `main` republica o site automaticamente em:

```
https://wilson03051976-tech.github.io/rebeca-2.0/
```

## 📁 Estrutura

| Arquivo | Descrição |
|---|---|
| `index.html` | Página principal (lang pt-BR, PWA manifest, registro do service worker) |
| `app.js` | Lógica da aplicação: Gemini API, voz, memória, configurações |
| `style.css` | Estilos mobile-first |
| `manifest.webmanifest` | Manifest PWA |
| `sw.js` | Service worker para cache offline dos assets |
| `icon.svg` | Ícone do aplicativo |

## 🔐 Privacidade

- A chave de API, o histórico de conversa e as notas de memória ficam **somente no seu navegador** (localStorage).
- As mensagens são enviadas diretamente do seu navegador para a API do Google (`generativelanguage.googleapis.com`).
- Exporte seus dados pelo painel de configurações para backup ou limpeza.

## ⚠️ Limitações conhecidas

- A Rebeca **não executa tarefas de fundo**: ela só responde quando você envia uma mensagem.
- A quota gratuita do Gemini é controlada pelo **Google** e pode mudar a qualquer momento.
- O reconhecimento de voz depende do suporte do navegador (funciona melhor no Chrome/Edge).
