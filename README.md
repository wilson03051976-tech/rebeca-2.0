# Rebeca 2.0

Assistente pessoal modular com interface web, voz e autonomia controlada.

## Sobre o Projeto

Rebeca 2.0 é uma assistente pessoal leve e modular, construída como uma aplicação web mobile-first com suporte a PWA (Progressive Web App). O projeto foi desenvolvido em português e oferece uma interface de chat com recursos de voz.

## Funcionalidades

- **Interface de Chat**: Painel de mensagens responsivo e mobile-first
- **Reconhecimento de Voz**: Botão de microfone usando Web Speech API (quando disponível no navegador)
- **Síntese de Voz**: Respostas faladas usando Speech Synthesis API
- **Histórico Local**: Chat salvo localmente via localStorage (até 100 mensagens)
- **Backend de IA Configurável**: Placeholder claro para conectar um backend de IA futuramente
- **Sem Dependências Pagas**: Nenhuma chave de API, serviço pago ou dependência externa paga

## Estrutura do Projeto

```
rebeca-2.0/
├── index.html      # Interface principal
├── style.css       # Estilos mobile-first
├── app.js          # Lógica do chat, voz e histórico
└── README.md       # Este arquivo
```

## Como Usar

1. Abra o `index.html` em um navegador moderno
2. Digite mensagens no campo de texto ou use o botão de microfone para falar
3. As respostas são exibidas no painel de chat e faladas em voz alta (se disponível)
4. O histórico é salvo automaticamente no localStorage do navegador

## Configuração do Backend de IA

Para conectar um backend de IA, edite o arquivo `app.js` e configure o objeto `AI_BACKEND_CONFIG`:

```javascript
const AI_BACKEND_CONFIG = {
  endpoint: 'http://seu-backend.com/api/chat',  // URL do seu backend
  model: 'nome-do-modelo',                       // Nome do modelo de IA
  headers: {},                                    // Headers extras (sem chaves em produção)
  enabled: true                                   // Habilitar chamadas ao backend
};
```

Enquanto o backend não estiver configurado, a assistente responde localmente com mensagens básicas.

## Requisitos

- Navegador moderno com suporte a ES6+
- Para reconhecimento de voz: Chrome, Edge ou Safari (Web Speech API)
- Para síntese de voz: Navegadores com suporte a Speech Synthesis API
- Sem necessidade de servidor para funcionamento básico

## Notas

- A identidade visual (avatar) da Rebeca será adicionada em versão futura
- Nenhuma informação de conta, chave de API ou serviço pago é necessária
- O projeto é 100% client-side e funciona sem servidor

## Licença

Este projeto é de uso pessoal e educacional.
