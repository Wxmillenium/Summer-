
const API = 'https://script.google.com/macros/s/AKfycbxp7ffvGZR2T3xF_X-vvtdmU2QgSP6mLIVJqF5IzhH726-mst4T-wtPzhLvD1EA_yEkCg/exec';
const PRECO = 30;
const PIX = '+5511986781050';
const WA = '5511986781050';
let n = 0;
function shirt(id){
return `<svg viewBox="0 0 200 190" aria-hidden="true">
<path d="M60 10 L25 28 L5 62 L35 78 L45 62 L45 180 L155 180 L155 62 L165 78 L195 62 L175 28 L140 10 Q100 32 60 10Z" fill="#fff" stroke="#E5C494" stroke-width="3" stroke-linejoin="round"/>
<text id="t-${id}" x="100" y="78" text-anchor="middle" font-size="22" fill="#3E211C">SEU NOME</text>
<text x="100" y="128" text-anchor="middle" font-size="46" fill="#8DBFE6">10</text>
</svg>`;
}
function addPers(){
n++; const id = Date.now()+''+n;
const div = document.createElement('div');
div.className='pers'; div.dataset.id=id;
div.innerHTML = `<div class="pers-top"><span>Personalização</span><button type="button" class="rm">remover</button></div>
<input type="text" class="pn" maxlength="20" placeholder="Ex.: Milena Costa">
<div class="hint">Do jeitinho que você quer que apareça. Até 20 letras.</div>
<div class="msg-err">Só nome, no máximo 2 palavras (sem números ou símbolos).</div>
<div class="shirt">${shirt(id)}</div>`;
document.getElementById('lista').appendChild(div);
const inp = div.querySelector('.pn');
inp.addEventListener('input',()=>{
inp.value = inp.value.replace(/\s{2,}/g,' ');
const t = document.getElementById('t-'+id);
const v = inp.value.trim().toUpperCase() || 'SEU NOME';
t.textContent = v; t.setAttribute('font-size', v.length>14?16:v.length>10?19:22);
inp.classList.remove('err'); div.querySelector('.msg-err').style.display='none';
});
div.querySelector('.rm').onclick=()=>{div.remove();refresh();};
refresh();
return inp;
}
function refresh(){
const items=[...document.querySelectorAll('.pers')];
items.forEach((el,i)=>{
el.querySelector('.pers-top span').textContent='Personalização '+(i+1);
el.querySelector('.rm').style.display = items.length>1?'inline':'none';
});
const q=items.length;
document.getElementById('qtd').textContent = q+(q>1?' personalizações':' personalização');
document.getElementById('val').textContent = 'R$ '+(q*PRECO);
}
document.getElementById('add').onclick=()=>addPers().focus();
addPers();
document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{
const empty=[...document.querySelectorAll('.pn')].find(i=>!i.value.trim()) || document.querySelector('.pn');
empty.value=c.textContent; empty.dispatchEvent(new Event('input')); empty.focus();
});
const tel=document.getElementById('tel');
tel.addEventListener('input',()=>{
let d=tel.value.replace(/\D/g,'').slice(0,11);
if(d.length>6) tel.value=`(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`;
else if(d.length>2) tel.value=`(${d.slice(0,2)}) ${d.slice(2)}`;
else tel.value=d;
});
document.getElementById('copy').onclick=async(e)=>{
const b=e.currentTarget;
try{await navigator.clipboard.writeText(PIX);}catch(_){
const ta=document.createElement('textarea');ta.value=PIX;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();
}
b.textContent='Chave copiada ✓';b.classList.add('ok');
setTimeout(()=>{b.textContent='Copiar chave Pix';b.classList.remove('ok');},2200);
};
const NOME_OK=/^[A-Za-zÀ-ÖØ-öø-ÿ'’]+( [A-Za-zÀ-ÖØ-öø-ÿ'’]+)?$/;
function show(id,on){document.getElementById(id).style.display=on?'block':'none';}
document.getElementById('form').addEventListener('submit',e=>{
e.preventDefault();
let ok=true;
const nome=document.getElementById('nome');
const nomeOk=nome.value.trim().length>=2; nome.classList.toggle('err',!nomeOk); show('e-nome',!nomeOk); ok=ok&&nomeOk;
const digits=tel.value.replace(/\D/g,'');
const telOk=digits.length===11; tel.classList.toggle('err',!telOk); show('e-tel',!telOk); ok=ok&&telOk;
const nomes=[];
document.querySelectorAll('.pers').forEach(el=>{
const i=el.querySelector('.pn'); const v=i.value.trim();
const good=NOME_OK.test(v)&&v.length<=20;
i.classList.toggle('err',!good); el.querySelector('.msg-err').style.display=good?'none':'block';
ok=ok&&good; nomes.push(v);
});
const pago=document.getElementById('pago').checked; show('e-pago',!pago); ok=ok&&pago;
if(!ok){document.querySelector('.err, .msg-err[style*="block"]')?.scrollIntoView({behavior:'smooth',block:'center'});return;}
const dados={nome:nome.value.trim(),whatsapp:tel.value,personalizacoes:nomes,quantidade:nomes.length,total:nomes.length*PRECO};
const btn=document.getElementById('send'); btn.disabled=true; btn.textContent='Enviando...';
const fim=()=>{
document.getElementById('form').style.display='none';
document.getElementById('done').style.display='block';
document.getElementById('done-txt').innerHTML='Personalização: <b>'+nomes.map(x=>x.toUpperCase()).join(', ')+'</b> · Total R$ '+dados.total;
const txt=`Oi! Sou ${dados.nome} e fiz a personalização da camiseta do Summer Girls Cup: ${nomes.join(', ')} (R$ ${dados.total}). Segue o comprovante do Pix 💙`;
document.getElementById('wa').href='https://wa.me/'+WA+'?text='+encodeURIComponent(txt);
window.scrollTo({top:0,behavior:'smooth'});
};
const erro=()=>{btn.disabled=false;btn.textContent='Enviar personalização';alert('Ops, não conseguimos enviar agora. Tenta de novo em instantes?');};
fetch(API,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(dados)})
.then(fim).catch(erro);
});
