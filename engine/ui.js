/* ============================================================
   NODNARB · ui
   Dialogue box, choice menu, banner. From the games' src/ui.js, including what the playtests taught:
   glosses that fade after a line has been seen three times (with a «?» to reveal them), and menus that cannot be
   chosen by accident when they open right after tapping through dialogue.
   ============================================================ */
const dlg=$('dlg'),menu=$('menu'),banner=$('banner');
let TALKER=null,SAYT=0,SAYADV=0;
/* say(lines, then): lines are L(who,m,gloss...) or N(gloss...) objects, or one of them. A line may carry
   fx (a function run when it shows) and hold (ms it must stay up). */
function say(lines,cb){
  lines=(Array.isArray(lines)?lines:lines?[lines]:[]).filter(Boolean);
  if(!lines.length){active=null;cb&&cb();return}
  let i=0;
  const w=dlg.querySelector('.who'),m=dlg.querySelector('.m'),g=dlg.querySelector('.g');
  const show=()=>{const l=lines[i];
    w.textContent=l.who||'';w.style.display=l.who?'':'none';
    m.textContent=l.m||'';m.style.display=l.m?'':'none';
    let fadeH=false;
    if(S&&l.m&&S.glossFade!==0){const k=String(l.m);S.seenL=S.seenL||{};const n=S.seenL[k]||0;S.seenL[k]=n+1;fadeH=n>=3}
    const full=G(l),hid=!!(S&&l.m&&full&&(S.nogloss||fadeH));
    g.textContent=hid?'':full;g.style.display=full&&!hid?'':'none';
    let rv=dlg.querySelector('.rv');if(!rv){rv=document.createElement('button');rv.className='rv';rv.textContent='?';dlg.appendChild(rv)}
    rv.style.display=hid?'':'none';dlg.classList.toggle('hasrv',hid);
    rv.onclick=e=>{e.stopPropagation();g.textContent=full;g.style.display='';rv.style.display='none';S.peek=(S.peek||0)+1};
    dlg.style.display='block';SAYT=performance.now();if(l.fx)l.fx();NB.emit('line',l)};
  active={kind:'say',
    a(){SAYADV=performance.now();const hl=lines[i];if(hl&&hl.hold&&performance.now()-SAYT<hl.hold)return;
      i++;if(i>=lines.length){dlg.style.display='none';active=null;cb&&cb()}else{sfx('move');show()}},
    b(){this.a()}};
  show()}
dlg.addEventListener('click',()=>{if(active&&active.kind==='say'&&performance.now()-SAYT>180)active.a()});

/* choose(prompt, opts, then, cancel, oneColumn, onSelect)
   prompt: a line object or null. opts: [{m:'text', g:'note under it', v:value, dis:true}]. then(value) gets the
   option's v (or its index), or null when the player backs out (only if cancel is true). */
function choose(prompt,opts,cb,cancel,one,onSel){
  const pe=menu.querySelector('.p'),le=menu.querySelector('.list');
  pe.innerHTML='';le.innerHTML='';le.classList.toggle('one',!!one);menu.classList.toggle('bt',mode==='battle');
  if(prompt){if(prompt.m){const d=document.createElement('div');d.className='m';d.textContent=prompt.m;pe.appendChild(d)}
    const gt=G(prompt);if(gt){const d=document.createElement('div');d.className='g';d.textContent=gt;if(S&&S.nogloss&&prompt.m)d.classList.add('hid');pe.appendChild(d)}}
  const ng=!!(S&&S.nogloss);
  let idx=opts.findIndex(o=>!o.dis);if(idx<0)idx=0;const t0=performance.now();
  const fresh=t0-SAYADV<700,ready=t0+(fresh?380:100);let cur=!fresh,lastA=0;
  const ok=n=>n>ready;
  if(fresh){menu.classList.add('arm');setTimeout(()=>menu.classList.remove('arm'),ready-t0)}else menu.classList.remove('arm');
  const pick=k=>{menu.style.display='none';active=null;sfx('ok');cb(opts[k].v!==undefined?opts[k].v:k)};
  const btns=opts.map((o,k)=>{const b=document.createElement('button');b.className='opt';
    b.innerHTML='<span class="om">'+esc(o.m||'')+'</span>'+(o.g?'<span class="og'+(ng&&o.hideG?' hid':'')+'">'+esc(o.g)+'</span>':'');
    if(o.dis)b.disabled=true;b.addEventListener('pointerdown',()=>{b._pd=performance.now()});
    b.onclick=()=>{if(!o.dis&&ok(b._pd||0))pick(k)};
    b.onmouseenter=()=>{if(!o.dis&&performance.now()>ready&&(idx!==k||!cur)){idx=k;cur=true;hl()}};le.appendChild(b);return b});
  if(menu.querySelector('.hid')){const rv=document.createElement('button');rv.className='rv';rv.textContent='?';
    rv.onclick=e=>{e.stopPropagation();menu.querySelectorAll('.hid').forEach(d=>d.classList.remove('hid'));rv.remove();S.peek=(S.peek||0)+1};pe.appendChild(rv)}
  const hl=()=>{btns.forEach((b,k)=>b.classList.toggle('sel',cur&&k===idx));if(onSel)onSel(idx,opts[idx])};
  active={kind:'menu',ok,
    a(){const n=performance.now(),quick=n-lastA<300;lastA=n;if(!ok(n)||quick)return;if(!cur){cur=true;sfx('move');hl();return}if(!opts[idx].dis)pick(idx)},
    b(){if(cancel){menu.style.display='none';active=null;sfx('move');cb(null)}},
    mv(d){if(!cur){cur=true;hl();return}let n=idx;for(let t=0;t<opts.length;t++){n=(n+d+opts.length)%opts.length;if(!opts[n].dis)break}idx=n;sfx('move');hl();btns[idx].scrollIntoView({block:'nearest'})}};
  menu.style.display='flex';le.scrollTop=0;pe.scrollTop=0;hl()}
/* a question with right and wrong answers: quiz(line, [{m,g,ok:1},...], then(correct)); the options are shuffled */
function quiz(q,opts,cb){const o=opts.map(x=>({m:x.m,g:x.g===undefined?G(x):x.g,v:!!x.ok,hideG:true}));
  for(let i=o.length-1;i>0;i--){const j=rnd(i+1);[o[i],o[j]]=[o[j],o[i]]}
  choose(q,o,v=>{sfx(v?'ok':'bad');cb(v)},false,o.length<4)}
function showBanner(m,g){if(S&&S.nogloss&&m)g='';banner.querySelector('b').textContent=m||'';banner.querySelector('span').textContent=g||'';banner.style.display='block';
  clearTimeout(showBanner.t);showBanner.t=setTimeout(()=>banner.style.display='none',2200)}

/* ---------- teaching interactions (from the games: Kuyfi Mapu's kyAsk3, Ñampulkafe's nmBuild) ---------- */
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const glossAt=arr=>arr[1+Math.max(0,NB.cfg.langs.indexOf(S&&S.gloss||LANG))]||arr[1]||'';
/* choose the word that fits: opts [[word, gloss...]], ok the right word, why {word:[explanation per language], _:[...]}.
   A wrong choice gets its own explanation and the question comes back; done(word) runs on the right one. */
function pickWord(prompt,opts,ok,why,done){const ask=()=>choose(prompt,shuf(opts).map(o=>({m:o[0],v:o[0],g:S.hints===0?'':glossAt(o),hideG:true})),v=>{if(v===null)return;
    NB.emit('answered','word',v===ok,prompt,ok);
    if(v!==ok){sfx('bad');const w=why[v]||why._;return say([N(...w)],ask)}sfx('ok');done(v)},true,true);ask()}
/* build the word yourself: first the root, then the ending. roots and ends are [[form, gloss...]]; ans the whole word;
   why explains a wrong whole word, or a wrong root, or anything else (_) */
function buildWord(prompt,roots,ends,ans,why,done){
  const ask=()=>{const pr=Object.assign({},prompt);for(const l of NB.cfg.langs)pr[l]=(prompt[l]||'')+' · '+(NB.strings.buildRoot[l]||'');
    choose(pr,shuf(roots).map(r=>({m:r[0]+'-',g:S.hints===0?'':glossAt(r),v:r[0],hideG:true})),rv=>{if(rv===null||rv===undefined)return;
      choose(L('',rv+'-___',...NB.cfg.langs.map(l=>NB.strings.buildEnd[l]||'')),shuf(ends).map(e=>({m:'-'+e[0],g:S.hints===0?'':glossAt(e),v:e[0],hideG:true})),ev=>{if(ev===null||ev===undefined)return;
        const w=rv+ev;NB.emit('answered','build',w===ans,prompt,ans);
        if(w!==ans){sfx('bad');const y=why[w]||why[rv]||why._;return say([L(S.name,w+'?',...NB.cfg.langs.map(()=>'')),N(...y)],ask)}
        sfx('ok');done(w)},true,true)},true,true)};ask()}
/* ask for a few typed letters (a name): cb(text), or the default when left empty */
function askText(prompt,def,cb,max){const ov=$('ask'),inp=ov.querySelector('input'),prev=active;
  ov.querySelector('.p').textContent=G(prompt);inp.value=def||'';inp.maxLength=max||12;ov.style.display='block';
  const fin=()=>{const v=(inp.value||'').trim()||def||'';ov.style.display='none';inp.blur();active=prev&&prev.kind==='ask'?null:prev;sfx('ok');cb(v)};
  ov.querySelector('button').onclick=e=>{e.stopPropagation();fin()};inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();fin()}};
  active={kind:'ask',a(){},b(){}};setTimeout(()=>{try{inp.focus();inp.select()}catch(e){}},50)}
