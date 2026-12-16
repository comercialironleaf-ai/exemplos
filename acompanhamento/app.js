(function(){
  'use strict';
  var CHAVE='ironleaf-exemplo-acompanhamento-ajustes';
  var ATUAL=3; // índice da etapa atual (Construção)
  var etapas=[
    {nome:'Conversa',curto:'Entendemos o que você precisa',desc:'Primeira conversa para entender o negócio, o que atrapalha hoje e o que você espera.',itens:['Conversa inicial feita','Objetivo do projeto combinado','Pessoa responsável pela aprovação definida'],arq:[{n:'Resumo da conversa',t:'PDF · 1 página'}]},
    {nome:'Raio-X',curto:'Diagnóstico entregue',desc:'Diagnóstico do que consome tempo e do que vale arrumar primeiro.',itens:['Relatório Raio-X entregue','Três oportunidades priorizadas','Preço e prazo fechados antes de começar','Proposta aprovada por você'],arq:[{n:'Relatório Raio-X',t:'PDF · 4 páginas'},{n:'Proposta com preço e prazo',t:'PDF · 2 páginas'}]},
    {nome:'Prévia clicável',curto:'Você testa antes de construir',desc:'Uma versão de mentira, que você clica no celular, para dizer o que mudar antes da construção.',itens:['Prévia clicável publicada','Você testou no celular','Ajustes da prévia combinados'],arq:[{n:'Link da prévia clicável',t:'Link de exemplo'}]},
    {nome:'Construção',curto:'Estamos montando',desc:'A página e o formulário estão sendo construídos com o que foi aprovado na prévia.',itens:['Página inicial montada','Formulário de pedido montado','Textos revisados por você','Teste no celular e no computador','Ligação do botão de WhatsApp'],feitos:3,arq:[{n:'Rascunho da página inicial',t:'Link de exemplo'},{n:'Lista de textos para revisar',t:'DOC · de exemplo'}]},
    {nome:'Entrega',curto:'Tudo no ar',desc:'Colocamos no ar, passamos as senhas e explicamos como usar.',itens:['Site publicado no endereço da empresa','Senhas e acessos entregues','Explicação de como usar','Arquivos finais entregues'],arq:[{n:'Guia rápido de uso',t:'PDF · de exemplo'}]},
    {nome:'Cuidado',curto:'Acompanhamento mensal',desc:'Depois de entregue, a gente continua por perto para pequenos ajustes e para avisar se algo sair do ar.',itens:['Conferência mensal de que tudo está no ar','Pequenos ajustes de texto e preço','Atendimento quando algo der problema'],arq:[{n:'Combinado do Plano de Cuidado',t:'PDF · de exemplo'}]}
  ];
  var sel=ATUAL;
  var $=function(id){return document.getElementById(id)};
  function feitosDe(i){var e=etapas[i];if(i<ATUAL)return e.itens.length;if(i>ATUAL)return 0;return e.feitos||0;}
  function totalGeral(){var f=0,t=0;etapas.forEach(function(e,i){f+=feitosDe(i);t+=e.itens.length;});return Math.round(f/t*100);}
  function el(tag,cls,txt){var n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;}

  function desenhaTempo(){
    var ol=$('linhaTempo');ol.textContent='';
    etapas.forEach(function(e,i){
      var li=el('li');
      var b=el('button','etapa'+(i<ATUAL?' etapa--feita':'')+(i===ATUAL?' etapa--atual':''));
      b.type='button';
      if(i===sel)b.setAttribute('aria-current','step');
      b.setAttribute('aria-label','Etapa '+(i+1)+': '+e.nome+(i<ATUAL?', concluída':i===ATUAL?', etapa atual':', ainda não começou'));
      b.appendChild(el('span','n',String(i+1)));
      b.appendChild(el('span',null,e.nome));
      b.appendChild(el('small',null,i<ATUAL?'Concluída':i===ATUAL?'Etapa atual':'A fazer'));
      b.addEventListener('click',function(){sel=i;desenhaTudo();});
      li.appendChild(b);ol.appendChild(li);
    });
  }
  function desenhaEtapa(){
    var e=etapas[sel],f=feitosDe(sel);
    $('etapaSituacao').textContent=sel<ATUAL?'Etapa concluída':sel===ATUAL?'Etapa atual':'Etapa que ainda vai acontecer';
    $('etapaTitulo').textContent=(sel+1)+'. '+e.nome;
    $('etapaDescricao').textContent=e.desc;
    var ul=$('checklist');ul.textContent='';
    e.itens.forEach(function(t,k){
      var ok=k<f;
      var li=el('li',ok?'feito':'pendente');
      li.appendChild(el('span','marca'));
      var s=el('span',null,t+(ok?'':' (a fazer)'));
      li.appendChild(s);ul.appendChild(li);
    });
    var a=$('arquivos');a.textContent='';
    var lista=sel>ATUAL?[]:e.arq;
    if(!lista.length){var v=el('li',null,'Nada entregue ainda nesta etapa.');v.className='vazio';a.appendChild(v);}
    lista.forEach(function(x){
      var li=el('li');var d=el('div');d.appendChild(el('b',null,x.n));d.appendChild(el('small',null,x.t));
      var l=el('a',null,'Abrir');l.href='#';l.setAttribute('aria-label','Abrir '+x.n+' (exemplo, não abre nada)');
      l.addEventListener('click',function(ev){ev.preventDefault();});
      li.appendChild(d);li.appendChild(l);a.appendChild(li);
    });
  }
  function desenhaProgresso(){
    var p=totalGeral();$('pctTxt').textContent=p+'%';
    $('barraPreenche').style.width=p+'%';$('barra').setAttribute('aria-valuenow',p);
  }
  function desenhaTudo(){desenhaTempo();desenhaEtapa();desenhaProgresso();}

  function ler(){try{var v=JSON.parse(localStorage.getItem(CHAVE));return Array.isArray(v)?v:null;}catch(e){return null;}}
  function gravar(l){try{localStorage.setItem(CHAVE,JSON.stringify(l));}catch(e){}}
  var padrao=[{id:1,t:'Trocar a foto da fachada na página inicial',d:'Exemplo'},{id:2,t:'Mudar o horário de sábado para 8h às 13h',d:'Exemplo'}];
  var ajustes=ler()||padrao.slice();
  function desenhaAjustes(){
    var ul=$('listaAjustes');ul.textContent='';
    $('vazioAjustes').hidden=ajustes.length>0;
    ajustes.forEach(function(x){
      var li=el('li');var d=el('div','txt');d.appendChild(document.createTextNode(x.t));d.appendChild(el('small',null,'Pedido '+(x.d||'')+' · aguardando a Ironleaf'));
      var b=el('button',null,'Remover');b.type='button';b.setAttribute('aria-label','Remover pedido: '+x.t);
      b.addEventListener('click',function(){ajustes=ajustes.filter(function(y){return y.id!==x.id;});gravar(ajustes);desenhaAjustes();});
      li.appendChild(d);li.appendChild(b);ul.appendChild(li);
    });
  }
  $('formAjuste').addEventListener('submit',function(ev){
    ev.preventDefault();
    var c=$('campoAjuste'),t=c.value.trim();
    if(!t){$('erroAjuste').hidden=false;c.focus();return;}
    $('erroAjuste').hidden=true;
    var hoje=new Date();var d=hoje.toLocaleDateString('pt-BR')+' '+hoje.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
    ajustes.unshift({id:Date.now(),t:t,d:d});gravar(ajustes);c.value='';desenhaAjustes();
  });
  $('campoAjuste').addEventListener('input',function(){$('erroAjuste').hidden=true;});
  $('btnRecomecar').addEventListener('click',function(){
    try{localStorage.removeItem(CHAVE);}catch(e){}
    ajustes=padrao.slice();sel=ATUAL;desenhaAjustes();desenhaTudo();
  });
  desenhaTudo();desenhaAjustes();
})();
