/* ATLAS — agente executor independente da camada de diálogo Rebeca.
   Persistência local independente; pesquisa Google Search via Gemini; execução em ciclos limitados.
   Ações externas sensíveis não são executadas sem aprovação humana. */
(() => {
  'use strict';
  const KEY_API='rebeca_gemini_api_key';
  const KEY_HISTORY='atlas_chat_history_v1';
  const KEY_MEMORY='atlas_memory_v1';
  const KEY_TASKS='atlas_tasks_v1';
  const MODEL='gemini-2.5-flash';
  const MAX_STEPS=4;
  let history=[], memory='', tasks=[], busy=false, recognition=null;
  const $=id=>document.getElementById(id);
  const safeRead=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch(_){return fallback}};
  const persist=()=>{try{localStorage.setItem(KEY_HISTORY,JSON.stringify(history));localStorage.setItem(KEY_MEMORY,JSON.stringify(memory));localStorage.setItem(KEY_TASKS,JSON.stringify(tasks))}catch(e){console.error('ATLAS storage',e)}};
  function add(role,text){const el=document.createElement('div');el.className='atlas-msg '+role;el.textContent=text;$('atlasLog').appendChild(el);$('atlasLog').scrollTop=$('atlasLog').scrollHeight}
  function open(){if($('atlasPanel'))return;history=safeRead(KEY_HISTORY,[]);memory=safeRead(KEY_MEMORY,'');tasks=safeRead(KEY_TASKS,[]);
    const panel=document.createElement('section');panel.id='atlasPanel';panel.className='atlas-panel';
    const top=document.createElement('header');top.className='atlas-topbar';top.innerHTML='<div><h2>ATLAS</h2><small>Agente executor independente · '+MODEL+'</small></div><button class="atlas-close" id="atlasClose">Fechar</button>';
    const meta=document.createElement('div');meta.className='atlas-meta';meta.id='atlasStatus';meta.textContent='Núcleo ativo · memória e histórico próprios · execução supervisionada';
    const log=document.createElement('div');log.className='atlas-log';log.id='atlasLog';
    const controls=document.createElement('div');controls.className='atlas-controls';
    controls.innerHTML='<div class="atlas-entry"><textarea id="atlasInput" rows="2" placeholder="Dê uma tarefa ao Atlas..."></textarea><button id="atlasSend">Executar</button></div><div class="atlas-actions"><button class="secondary" id="atlasMemory">Memória</button><button class="secondary" id="atlasTasks">Tarefas</button><button class="secondary" id="atlasExport">Exportar dados</button><button class="secondary" id="atlasVoice">Falar</button></div>';
    panel.append(top,meta,log,controls);document.querySelector('.app-container').appendChild(panel);
    $('atlasClose').onclick=()=>panel.remove();$('atlasSend').onclick=submit;
    $('atlasInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();submit()}});
    $('atlasMemory').onclick=editMemory;$('atlasTasks').onclick=showTasks;$('atlasExport').onclick=exportData;$('atlasVoice').onclick=voiceInput;
    history.forEach(m=>add(m.role==='user'?'user':'agent',m.text));
    if(!history.length)add('agent','Sou o ATLAS. Recebo objetivos, pesquiso, planejo e avanço em etapas. Tenho memória separada da Rebeca. Ações externas sensíveis exigem sua aprovação.');
  }
  function editMemory(){const next=prompt('Memória persistente do ATLAS:',memory);if(next!==null){memory=next;persist();add('system','Memória do ATLAS salva neste navegador.');}}
  function showTasks(){const text=tasks.length?tasks.map((t,i)=>(i+1)+'. ['+t.status+'] '+t.title).join('\n'):'Nenhuma tarefa registrada.';alert(text)}
  function exportData(){const blob=new Blob([JSON.stringify({agent:'ATLAS',version:1,history,memory,tasks,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='atlas-backup.json';a.click();URL.revokeObjectURL(url)}
  function voiceInput(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){add('system','Reconhecimento de voz não disponível neste navegador.');return}if(recognition){try{recognition.stop()}catch(_){}}
    recognition=new SR();recognition.lang='pt-BR';recognition.continuous=false;recognition.onresult=e=>{$('atlasInput').value=($('atlasInput').value+' '+e.results[0][0].transcript).trim()};recognition.onerror=e=>add('system','Falha no microfone: '+e.error);recognition.start();}
  async function callModel(contents,apiKey){
    const body={systemInstruction:{parts:[{text:'Você é ATLAS, um agente executor independente. Rebeca é a coordenadora conversacional; você executa pesquisa, análise, planejamento e tarefas técnicas. Seja objetivo, registre decisões relevantes na memória apenas quando solicitado ou claramente duradouras. Divida objetivos complexos em etapas e avance sem pedir confirmação a cada passo. Você pode pesquisar na web usando Google Search. Não afirme ter alterado sistemas, enviado mensagens, comprado, apagado, publicado ou executado ações fora deste navegador. Ações sensíveis, financeiras, destrutivas, publicação e acesso a contas exigem aprovação explícita do usuário. Se uma tarefa depender de integração externa que não está disponível, diga isso claramente. Memória atual do ATLAS:\n'+(memory||'(vazia)')}]},contents,generationConfig:{temperature:.35,maxOutputTokens:1800},tools:[{google_search:{}}]};
    const endpoint='https://generativelanguage.googleapis.com/v1beta/models/'+MODEL+':generateContent';
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),45000);
    try{const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':apiKey},body:JSON.stringify(body),signal:controller.signal});const data=await res.json();if(!res.ok)throw new Error(data?.error?.message||'HTTP '+res.status);const parts=data?.candidates?.[0]?.content?.parts||[];const answer=parts.map(p=>p.text||'').join('').trim();if(!answer)throw new Error('O modelo não retornou texto.');return answer}finally{clearTimeout(timer)}
  }
  async function submit(){const input=$('atlasInput'),task=input.value.trim();if(!task||busy)return;const apiKey=localStorage.getItem(KEY_API);if(!apiKey){add('system','Configure primeiro a chave Gemini em ⚙️ Configurações da Rebeca. O Atlas usa a mesma credencial, mas mantém motor lógico e memória próprios.');return}
    busy=true;$('atlasPanel').classList.add('atlas-busy');$('atlasStatus').textContent='Executando objetivo em ciclos de trabalho...';input.value='';history.push({role:'user',text:task});add('user',task);persist();
    const taskRec={id:Date.now(),title:task,status:'em execução',createdAt:new Date().toISOString()};tasks.push(taskRec);persist();
    let contents=history.slice(-12).map(m=>({role:m.role==='user'?'user':'model',parts:[{text:m.text}]}));while(contents.length&&contents[0].role!=='user')contents.shift();
    try{let answer='';for(let step=0;step<MAX_STEPS;step++){answer=await callModel(contents,apiKey);if(step===0||step===MAX_STEPS-1)$('atlasStatus').textContent='ATLAS trabalhando · etapa '+(step+1)+'/'+MAX_STEPS;
      if(step===MAX_STEPS-1)break;
      contents.push({role:'model',parts:[{text:answer}]});
      contents.push({role:'user',parts:[{text:'Continue executando o objetivo original. Faça a próxima etapa útil, use pesquisa quando necessário e não repita o que já concluiu. Se a tarefa estiver concluída, apresente o resultado final e diga claramente que terminou.'}]});
      if(/tarefa concluída|objetivo concluído|concluído com sucesso|não há próximas etapas/i.test(answer))break;
    }
    history.push({role:'model',text:answer});taskRec.status='resposta entregue';taskRec.finishedAt=new Date().toISOString();persist();add('agent',answer);$('atlasStatus').textContent='Pronto · resposta entregue';
    }catch(e){taskRec.status='falhou';persist();const msg='Não consegui concluir a execução: '+(e.name==='AbortError'?'tempo limite da conexão.':e.message);add('system',msg);$('atlasStatus').textContent='Falha na execução';}
    finally{busy=false;$('atlasPanel')?.classList.remove('atlas-busy');}
  }
  function install(){const header=document.querySelector('.app-header');if(!header)return;let btn=$('atlasLaunch');if(!btn){btn=document.createElement('button');btn.id='atlasLaunch';btn.className='atlas-launch-btn';btn.type='button';btn.textContent='ATLAS';btn.title='Abrir agente executor ATLAS';header.appendChild(btn)}btn.addEventListener('click',open);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
  window.ATLAS={open,ask:(text)=>{open();const input=$('atlasInput');input.value=String(text||'');return submit()},get status(){return busy?'busy':'ready'},getMemory:()=>memory};
})();
