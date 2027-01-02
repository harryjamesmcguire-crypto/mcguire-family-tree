{
const $=i=>document.getElementById(i),el=(t,x,o={})=>Object.assign(document.createElement(t),x!=null?{textContent:x}:{},o);
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'");
// *a title* in a paragraph or a caption is set in italics. A line of three stars with spaces between them stays as it is
const STAR=/\*([^*\s](?:[^*]*[^*\s])?)\*/g,bare=s=>s.replace(STAR,'$1'),ital=(s,e)=>{s.split(STAR).forEach((x,j)=>x&&e.append(j%2?el('em',x):x));return e};
const SOLO=!!window.ONE,VER=window.V||{},EXT=['webp','jpeg','jpg','png'];
// ---- data comes in small files, each asked for when it is needed; in the single-file copy they are all inside the page
window.T=(n,d)=>document.currentScript.ok?.(d);
const ready=new Promise(r=>document.readyState==='loading'?addEventListener('DOMContentLoaded',r,{once:true}):r());
const bytes=t=>{const b=atob(t),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
let past='';const kept={},get=n=>kept[n]??=(SOLO?ready.then(()=>{const e=$('d-'+n);return new Response(new Blob([bytes(e.textContent)]).stream().pipeThrough(new DecompressionStream('gzip'))).json().then(d=>{e.remove();return d})}):new Promise((ok,no)=>{const s=el('script');s.ok=ok;s.src=`d/${n}.js?v=${VER[n]||''}${past}`;s.onload=()=>s.remove();s.onerror=()=>{s.remove();no(Error(n))};document.head.append(s)})).catch(e=>{delete kept[n];throw e});
const pic=(k,small)=>SOLO?`data:image/avif;base64,${$('i-'+k[0])?.textContent||''}`:small?`t/${k[0]}.webp`:`p/${k[0]}.${EXT[k[7]]}`;
const SURE={d:'Documented',p:'Probable',b:'Published, not yet checked',u:'Not yet proven',l:''};
const CLS=s=>s==='u'?'u_':s;
const BR=[['McGuire and Jeha',2],['Rennie and Scott',6],['Poole and Pape',800],['Slater',819],['Julius',20],['Richardson',35]];
const KIND={L:'Made in their lifetime',T:'Tomb or monument',S:'Seal or coin',M:'Not from life, as far as is known',H:'Their house or castle',P:'A place in their life or their grave',O:'An object or document of theirs',N:'From a newspaper'};
const P=new Map(),REC={};let META,LIFE=[],sel=null,focus=null,view='family',LINKS=new Map(),DOC={};
const lazy=new IntersectionObserver(a=>a.forEach(e=>{if(e.isIntersecting){lazy.unobserve(e.target);e.target.src=pic(e.target.k)}}),{rootMargin:'900px'});
const src=(im,k,small)=>{im.decoding='async';if(!SOLO)im.src=pic(k,small);else if(im.loading==='lazy'){im.k=k;lazy.observe(im)}else im.src=pic(k);return im};
// a person's story and the words under their pictures
const take=p=>get('s'+p.sh).then(o=>{const d=o[p.id];if(p.b0)return p;if(d?.p.length!==p.pics.length||d.p.some((q,i)=>q[3]!==p.pics[i][0]))throw Error('s'+p.sh);d.p.forEach((q,i)=>{p.pics[i][2]=q[0];p.pics[i][3]=q[1];p.pics[i][4]=q[2]});p.b0=d.b;p.notes=new Map(d.n||[]);p.refs=d.r||[];p.t=d.b.filter(b=>typeof b==='string').map(bare).join('\n');p.q=plain(p.t);return p});
// each publishing can move a story to another file, and a page opened before it still has the old list. So when a story is not where it should be, the list is fetched afresh, past the browser's store, and the story is asked for once more
let lists=0,asking=null;const relist=n=>n!==lists?Promise.resolve():asking??=fetch(location.pathname+'?'+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('list');return r.text()}).then(t=>{const v=JSON.parse(/var V=(\{[^}]*\})/.exec(t)[1]),same=v.tree===VER.tree;past='&t='+Date.now();for(const k in v)if(k==='tree'||/^s\d/.test(k))VER[k]=v[k];for(const k in kept)if(/^s\d/.test(k)||k==='tree'&&!same)delete kept[k];return same?null:get('tree')}).then(m=>{
 // only people whose story has not been read yet; a picture already on the page stays the same object. Somebody who no longer has a story is marked -1, so that a search can pass over them
 if(m)P.forEach(p=>{if(!p.b0)p.sh=-1});m?.st.forEach(([i,sh,w,sn,pk,pics,life])=>{const p=P.get(i);if(!p||p.b0)return;const old=p.pics;Object.assign(p,{sh,w,sn,pk});if(p.life&&life)p.life=life;p.pics=pics.map(k=>Object.assign(old.find(o=>o[0]===k[0])||[,,'','',''],{0:k[0],1:k[1],5:k[2],6:k[3],7:k[4]}))});lists++}).finally(()=>{asking=null});
const load=p=>{if(p.b0)return Promise.resolve(p);if(!p.w&&!p.pics.length){p.b0=[];return Promise.resolve(p)}const n=lists;return take(p).catch(e=>{if(SOLO)throw e;return relist(n).then(()=>take(p))})};
let every=null,all4=false;const loadAll=()=>every??=Promise.all([...P.values()].filter(p=>p.w||p.pics.length).map(p=>load(p).catch(e=>{if(p.sh>=0)throw e}))).then(()=>{all4=true}).catch(e=>{every=null;throw e});
const col=p=>p.b==null?'var(--b9)':`var(--b${p.b})`;
const line=p=>{const a=[];for(;p;p=P.get(p.c))a.push(p);return a};
const rel=p=>{const k=p.d,f=p.g==='F',c=p.g==='C';if(!k)return'Where the tree starts';if(k===1)return p.n;const g=c?'grandparents':f?'grandmother':'grandfather';return k===2?`Harry’s ${g}`:k===3?`Harry’s great-${g}`:`Harry’s ${k-2}x great-${g}`};
const pick0=p=>p.pics[p.pk];
const init=p=>{const w=p.n.replace(/\(.*?\)/g,'').split(' ').filter(x=>/^[A-ZÆÉ’]/.test(x)&&!/^(Sir|Lady|Dame|Rev\.?|Dr|Col\.|Capt\.?|Captain|Major|King|Queen|Hon\.|Lord|The)$/.test(x));return(w[0]||p.n)[0]};
// ---- text with links to sources and to people
const TOK=/\[((?:\\.|[^\]\\])+)\]\(<?((?:[^()\s<>]|\([^()]*\))+)>?\)|\*\*(.+?)\*\*|\*(.+?)\*|\b([Rr]ows? )((?:\d{2,5}(?:, and |, | and | to )?)+)/g;
function rich(t,to,q){let i=0;const raw=s=>{s=s.replace(/\\([[\]()*_#|`.\-!>~])/g,'$1');if(q){let a=plain(s),j=0,k;if(a.length===s.length)while((k=a.indexOf(q,j))>=0){to.append(s.slice(j,k),el('mark',s.slice(k,k+q.length)));j=k+q.length}to.append(s.slice(j))}else to.append(s)};
 for(const m of t.matchAll(TOK)){raw(t.slice(i,m.index));i=m.index+m[0].length;
  if(m[1]){if(/^https?:/.test(m[2])){const l=el('a',null,{href:m[2],target:'_blank',rel:'noopener'});m[1].replace(/\\(.)/g,'$1').replace(/\*\*/g,'').split(/\*(.+?)\*/).forEach((x,j)=>x&&l.append(j%2?el('em',x):x));to.append(l)}else raw(m[1])}
  else if(m[3]){const b=el('b');rich(m[3],b,q);to.append(b)}else if(m[4]){const b=el('em');rich(m[4],b,q);to.append(b)}
  else{to.append(m[5]);m[6].split(/(\d{2,5})/).forEach(s=>{const p=/^\d{2,5}$/.test(s)&&P.get(+s);if(p){const b=el('button',s,{className:'pl',title:p.n});b.onclick=()=>open(p);to.append(b)}else to.append(s)})}}
 raw(t.slice(i));return to}
function entry(r,q){ // one record
 if(r.k==='row'){const d=el('div',null,{className:'r t'}),th=r.th||[];d.append(rich(r.t[0]||'',el('div',null,{className:'row1'}),q));const dl=el('dl');r.t.slice(1).forEach((c,i)=>{if(!c)return;dl.append(el('dt',th[i+1]||''),rich(c,el('dd'),q))});d.append(dl);return d}
 if(r.k==='code')return el('pre',r.t);
 if(r.k==='f'){const d=el('details'),s=el('summary');rich(r.t.replace(/^\*\*(?:Finding )?(\d+)\.?\s*/,'**$1. '),s,q);d.append(s);const box=el('div',null,{className:'t'});let done=0;d.fill=()=>{if(done)return;done=1;r.b.forEach(([k,n,t])=>{if(k==='li'){const u=el('ul',null,{className:'t'});if(n)u.style.marginLeft=n*18+'px';u.append(rich(t,el('li'),q));box.append(u)}else if(k==='row')box.append(entry({k:'row',t,th:[]},q));else if(k==='code')box.append(el('pre',t));else box.append(rich(t,el('p'),q))})};d.ontoggle=()=>d.open&&d.fill();d.append(box);return d}
 if(r.k==='li'){const u=el('ul',null,{className:'t'});if(r.n)u.style.marginLeft=r.n*18+'px';u.append(rich(r.t,el('li'),q));return u}
 return rich(r.t,el('p',null,{className:'t'}),q)}
const doc=k=>REC[k]??=get('r-'+k).then(a=>DOC[k]=a).catch(e=>{delete REC[k];throw e});
const title=k=>META.records.find(r=>r[0]===k)[1];
const headOf=(a,n)=>{for(;n>=0;n--)if(a[n].k==='h')return a[n].t;return''};
// ---- cards and family view
function card(p,big){const b=el('button',null,{className:`card ${CLS(p.s)}${big?' big':''}${p===sel?' sel':''}${p.life?' life':''}`});b.style.setProperty('--c',p.k?'var(--gold)':col(p));
 if(pick0(p))b.append(src(el('img',null,{alt:'',loading:'lazy'}),pick0(p),!big));else b.append(el('div',init(p),{className:'no',ariaHidden:'true'}));
 const s=el('span',p.n);s.append(el('small',big?[p.x,rel(p)].filter(Boolean).join('. '):p.x||(p.d>2?SURE[p.s]:'')));if(p.life)s.append(badge());b.append(s);b.onclick=()=>open(p);return b}
const badge=()=>el('i','Full life',{className:'fl'});
function branch(p,left){const n=el('div',null,{className:'n'});n.append(card(p,p===focus));
 if(p.up.length){if(left>0){const u=el('div',null,{className:'u'});p.up.forEach(q=>u.append(branch(q,left-1)));n.append(u)}
  else{const m=el('button',$('view').clientWidth<940?`+${p.far} →`:`${p.far} further back →`,{className:'more',ariaLabel:`${p.far} further back from ${p.n}`});m.onclick=()=>go(p);n.append(m)}}
 return n}
function family(){const w=$('view').clientWidth,k=w>1120?3:w>760?2:w>560?2:1,s=$('fam'),d=el('div',null,{className:'wrap'});d.append(branch(focus,Math.max(k,focus.d<1?Math.min(3,k+1):k)));s.replaceChildren(d);s.scrollLeft=0;requestAnimationFrame(()=>{s.scrollTop=(s.scrollHeight-s.clientHeight)/2})}
function trail(){const t=$('trail');t.replaceChildren();line(focus).reverse().forEach((p,i)=>{if(i)t.append(el('i','›'));const b=el('button',p.n);b.onclick=()=>open(p);t.append(b)});t.scrollLeft=1e6}
function go(p){focus=p;if(view!=='family')show('family');else{trail();family()}}
function open(p){if(view==='lives'&&!p.life)show('family');if(p.d===1||!p.d&&view==='family'){sel=null;$('who').hidden=true;return go(p)}sel=p;person(p);if(view==='family'){settle(p);trail();family()}if(view==='whole'){path=new Set(line(p).map(q=>q.id));flyTo(p)}if(view==='pictures')wall.go(p);hash()}
const settle=p=>{if(p.up.length)focus=p;else if(!line(p).slice(0,4).includes(focus))focus=P.get(p.c)||p};
function shut(){sel=null;path=new Set();$('who').hidden=true;if(view==='family')family();else if(view==='whole')draw();hash()}
let own='',seen=null,still=false;const pos=()=>sel&&!$('who').hidden?'p-'+sel.id+(view==='family'?'':'-'+view):view;
const hash=()=>{const h=pos();if(h===own)return;own=h;try{history[still?'replaceState':'pushState'](null,'','#'+h)}catch{}};
// ---- one person
let shown=null,want=null,broad=false,spot=null;
const READ='mcguire-read',keptAt=f=>{try{const o=JSON.parse(localStorage.getItem(READ)||'{}'),r=f(o);localStorage.setItem(READ,JSON.stringify(o));return r}catch{return null}};
const wideNow=()=>{const o=$('who'),w=view==='lives'||broad;o.classList.toggle('wide',w)};
const count=(n,a,b)=>`${n.toLocaleString()} ${n===1?a:b||a+'s'}`;
const nb=s=>s.replace(/([A-Z]\.) (?=[A-Z]\.)/g,'$1\u00a0'),faceOf=p=>p.life&&pick0(p)&&'LM'.includes(pick0(p)[1])?pick0(p):null; // the portrait at the head of a full life
const link=p=>location.href.split('#')[0]+'#p-'+p.id+(p.life?'-lives':'');
function person(p,keep){const o=$('who');
 if(keep&&shown===p&&o.childNodes.length){o.hidden=false;wideNow();return}
 shown=p;spot=null;o.hidden=false;o.replaceChildren();o.scrollTop=0;o.style.setProperty('--c',col(p));o.classList.toggle('life',!!p.life);wideNow();
 // the bar that stays at the top while you read
 const xb=el('div',null,{className:'xb'}),hd=el('button',null,{className:'hd',ariaLabel:'Back to the top of '+p.n}),now=el('small'),btn=(t,l,f,c)=>{const b=el('button',t,{ariaLabel:l,onclick:f});if(c)b.className=c;xb.append(b);return b};
 hd.append(el('b',p.n),now);hd.onclick=()=>o.scrollTo({top:0,behavior:'smooth'});xb.append(hd);
 const sheet=el('div',null,{className:'sheet'}),main=el('div',null,{className:'main'}),toc=el('nav',null,{className:'toc',ariaLabel:'Chapters'});
 if(p.life){const c=btn('Chapters','Show the chapters',()=>{const on=o.classList.toggle('toc-on');c.ariaExpanded=String(on)},'ch');c.ariaExpanded='false'}
 if(/^https?:/.test(location.protocol)&&(navigator.share||navigator.clipboard)){const b=btn('Share','Share a link to '+p.n,async()=>{const u=link(p);try{if(navigator.share)await navigator.share({title:p.n+', McGuire family tree',url:u});else{await navigator.clipboard.writeText(u);b.textContent='Link copied';setTimeout(()=>b.textContent='Share',1800)}}catch{}})}
 if(view!=='lives'&&p.w>400)btn(broad?'Narrow':'Wide',broad?'Show beside the tree':'Read at full width',()=>{broad=!broad;shown=null;person(p)},'wd');
 btn('×','Close',shut).id='shut';o.append(xb,sheet);
 if(p.life)sheet.append(toc);sheet.append(main);
 // who they are
 const top=el('div',null,{className:'top'}),wr=el('div',null,{className:'who1'}),h=el('h2',nb(p.n));
 const face=faceOf(p);
 if(face){const b=el('button',null,{className:'plate',ariaLabel:'Enlarge the portrait'});b.append(src(el('img',null,{alt:'Portrait of '+p.n,width:face[5],height:face[6]}),face));b.onclick=()=>load(p).then(()=>enlarge(face,p));top.append(b)}
 if(p.life)wr.append(badge());wr.append(h);if(p.x)wr.append(el('p',p.x[0].toUpperCase()+p.x.slice(1)));if(p.d>1)wr.append(el('p',rel(p)));
 if(p.s!=='l'&&p.d>1){wr.append(el('div',SURE[p.s],{className:'sure '+CLS(p.s)}));const l=line(p).slice(1).filter(q=>'pbu'.includes(q.s)),c=k=>l.filter(q=>q.s===k).length,a=[[c('u'),'not yet proven'],[c('b'),'published but unchecked'],[c('p'),'probable']].filter(q=>q[0]);wr.append(el('small',a.length?`Between here and Harry, ${a.map(q=>q.join(' ')).join(', ').replace(/, ([^,]*)$/,' and $1')} ${l.length===1?'step':'steps'}.`:'Every step from here down to Harry is documented.'))}
 top.append(wr);
 const g=el('div',null,{className:'kin'}),kin=(q,t)=>{const b=el('button');b.style.setProperty('--c',col(q));b.append(el('small',t+(t.endsWith('Child')||q.s==='d'||q.s==='l'?'':', '+SURE[q.s].toLowerCase())),q.n);if(t.endsWith('Child'))b.className='kid';b.onclick=()=>open(q);g.append(b)};
 const kid=P.get(p.c);if(kid&&kid.d>1)kin(kid,'‹ Child');p.up.forEach(q=>kin(q,q.g==='F'?'Mother':q.g==='C'?'Parents':'Father'));if(g.childNodes.length)top.append(g);main.append(top);
 const n=el('div',null,{className:'in'});main.append(n);
 const go=want;want=null;const pin=seen;seen=null;
 if(p.b0)body(p,n,toc,now,go,pin);else{n.append(el('p','Loading…',{className:'t'}));load(p).then(()=>{if(shown===p){n.replaceChildren();body(p,n,toc,now,go,pin)}},()=>{if(shown===p)n.replaceChildren(el('p','The story did not load. Close this and open it again.',{className:'t'}))})}
 // the short name in the bar appears once the heading has gone
 new IntersectionObserver(a=>hd.classList.toggle('on',!a.at(-1).isIntersecting),{root:o,rootMargin:'-60px 0px 0px'}).observe(h)}
function figure(k,p){const f=el('figure'),b=el('button',null,{ariaLabel:'Enlarge: '+bare(k[2])}),i=src(el('img',null,{alt:bare(k[2]),width:k[5],height:k[6],loading:'lazy'}),k);f.k=k;if(k[6]>k[5]*1.15)f.className='tall';if(k[1]==='N')f.className+=' news';b.append(i);b.onclick=()=>enlarge(k,p);const c=ital(k[2],el('figcaption')),s=el('small',KIND[k[1]]+'. '+(k[3]?k[3].replace(/\.$/,'')+'. ':''));if(/^https?:/.test(k[4]))s.append(el('a','Source',{href:k[4],target:'_blank',rel:'noopener'}));c.append(s);f.append(b,c);return f}
function body(p,n,toc,now,go,pin){const o=$('who'),say=[],heads=[],face=faceOf(p);let srcs=null;
 if(p.w){n.append(p.life?el('p',p.life[0],{className:'sum'}):el('h3','Their life'));
  const at=p.w>1500?keptAt(s=>s[p.id]):null;let back=null;n.append(reader.tools(p));
  const story=el('div',null,{className:'story'});n.append(story);let h=null,nl=[];
  // the notes of a chapter stand at its foot, folded. The numbers are drawn by the style sheet, so that they are neither read aloud nor copied
  const fold=()=>{if(!nl.length)return;const d=el('details',null,{className:'notes'}),ol=el('ol');d.append(el('summary',`${p.b0.some(Array.isArray)?'Notes to this chapter':'Notes'} (${nl.length})`),ol);nl.forEach(([e,t],i)=>{const li=el('li'),n=i+1,to=el('button',null,{className:'nr',ariaLabel:'Note '+n}),up=el('button','Back to the text',{className:'up',ariaLabel:'Back to the text at note '+n});to.dataset.n=n;rich(t,li);li.append(' ',up);li.tabIndex=-1;
   to.onclick=v=>{v.stopPropagation();d.open=true;ol.querySelector('.at')?.classList.remove('at');li.classList.add('at');li.scrollIntoView({block:'center'});li.focus({preventScroll:true})};up.onclick=()=>{e.scrollIntoView({block:'center'});to.focus({preventScroll:true})};e.append(to);ol.append(li)});nl=[];story.append(d)};
  p.b0.forEach(b=>{if(Array.isArray(b))fold();if(typeof b==='string'){const e=b.startsWith('> ')?ital(b.slice(2),el('p',null,{className:'quoted'})):ital(b,el('p'));if(h){e.dataset.h=h;h=null}const t=p.notes.get(say.length);if(t)nl.push([e,t]);say.push(e);story.append(e)}else if(typeof b==='number'){if(p.pics[b]===face){const c=ital(face[2],el('small',null,{className:'pcap'}));o.querySelector('.top .plate')?.append(c)}else story.append(figure(p.pics[b],p))}else{h=b[1];const e=el('h3',h);e.i=say.length;heads.push(e);story.append(e)}});fold();
  if(p.refs.length){srcs=el('details',null,{className:'notes refs'});srcs.append(el('summary',`Sources for this life (${p.refs.reduce((a,q)=>a+q[1].length,0)})`));p.refs.forEach(([t,a])=>{const u=el('ul');a.forEach(x=>u.append(rich(x,el('li'))));srcs.append(el('h4',t),u)});story.append(srcs)}
  const i=at?say.findIndex(e=>e.textContent.startsWith(at)):-1;if(i>2){const hh=heads.filter(e=>e.i<=i).at(-1);back=el('button',hh?`Carry on reading from “${hh.textContent}”`:'Carry on reading',{className:'back'});back.onclick=()=>say[i].scrollIntoView({block:'start'});story.before(back)}
 }else{if(p.d>1)n.append(el('p',p.pics.length?'No story has been written for this person yet, but there '+(p.pics.length>1?'are pictures.':'is a picture.'):'No story has been written for this person yet.',{className:'t',style:'margin-top:20px'}));p.pics.forEach(k=>n.append(figure(k,p)))}
 // chapters, and where you are in them
 const items=heads.map(e=>{const b=el('button',e.textContent);b.onclick=()=>{o.classList.remove('toc-on');o.querySelector('.ch').ariaExpanded='false';e.scrollIntoView({block:'start'})};toc.append(b);return b});
 if(srcs){const b=el('button','Sources');b.onclick=()=>{o.classList.remove('toc-on');o.querySelector('.ch').ariaExpanded='false';srcs.open=true;srcs.scrollIntoView({block:'start'})};toc.append(b)}
 let busy=0;const track=()=>{busy=0;if(shown!==p||o.hidden||!say.length)return;const y=o.getBoundingClientRect().top+150;let a=0,z=say.length-1;while(a<z){const m=(a+z+1)>>1;say[m].getBoundingClientRect().top<=y?a=m:z=m-1}const c=heads.reduce((r,e,j)=>e.i<=a?j:r,-1);if(c!==spot){spot=c;now.textContent=c<0?'':heads[c].textContent;items.forEach((b,j)=>j===c?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));items[c]?.scrollIntoView&&o.classList.contains('wide')&&toc.scrollHeight>toc.clientHeight&&(toc.scrollTop=items[c].offsetTop-toc.clientHeight/2)}
  if(p.w>1500){clearTimeout(o.save);o.save=setTimeout(()=>keptAt(s=>{delete s[p.id];if(a>2&&a<say.length-1)s[p.id]=say[a].textContent.slice(0,60);const k=Object.keys(s);if(k.length>40)delete s[k[0]]}),700)}};
 o.onscroll=()=>{if(!busy)busy=requestAnimationFrame(track)};track();
 const list=(h,a)=>{if(!a.length)return;n.append(el('h3',h));a.forEach(q=>{const b=el('button',q.n,{className:'li'});b.style.setProperty('--c',col(q));b.append(el('small',[q.x,q.s==='d'||q.s==='l'?'':SURE[q.s]].filter(Boolean).join('. ')));b.onclick=()=>open(q);n.append(b)})};
 if(!p.up.length&&p.d)n.append(el('h3','Parents'),el('p',p.g==='C'?'Nobody further back has been found on this line yet.':'Not found yet.',{className:'t'}));
 const foot=el('div');n.append(foot);const l=line(p).slice(1);if(l.length>1){const d=el('details');d.append(el('summary',`The line down to Harry (${l.length} steps)`));l.forEach(q=>{const b=el('button',q.n,{className:'li'});b.style.setProperty('--c',col(q));b.append(el('small',[q.x,SURE[q.s]].filter(Boolean).join('. ')));b.onclick=()=>open(q);d.append(b)});n.append(el('h3','Down to Harry'),d)}
 reader.bind(p,say);
 // go where we were asked to
 const to=pin?[...n.querySelectorAll('figure')].find(f=>f.k===pin):go?.i!=null?heads.find(e=>e.i===go.i)||say[go.i]:null;if(to&&(pin||go.i>0))requestAnimationFrame(()=>to.scrollIntoView({block:pin?'center':'start'}));if(go?.listen&&say.length)reader.play(p);
 linked().then(()=>{if(shown!==p)return;const m=n;n=foot;const L=LINKS.get(p.id)||[0,[],[],[],[]];list('The same person, reached by another road',L[4].map(i=>P.get(i)).filter(Boolean));
 const tw=L[4].flatMap(i=>{const z=LINKS.get(i);return z?z[1]:[]}),main=[...new Set([...L[1],...tw])],isLine=r=>/^\d/.test(r);
 const notes=[...main.filter(isLine),...L[2].filter(isLine),...L[3].filter(isLine)],total=main.length+L[2].length+L[3].length;
 if(total){const d=el('details',null,{className:'src'});d.append(el('summary',`Sources and research notes (${total})`));let f=0;d.ontoggle=()=>{if(!d.open||f)return;f=1;
  records(d,'What the records say',main.filter(r=>!isLine(r)),4);
  records(d,'About a group that includes them',L[2].filter(r=>!isLine(r)),3);
  records(d,'Also mentioned here',L[3].filter(r=>!isLine(r)),3,'Matched by name, so a namesake is possible.');
  records(d,'Research notes',notes,8)};n.append(d)}
 else n.append(el('h3','Sources and research notes'),el('p','Nothing is written about this person yet beyond their place in the tree.',{className:'t'}));n=m}).catch(()=>{})}
let linking=null;const linked=()=>linking??=get('links').then(c=>{LINKS=new Map(c.map(r=>[r[0],r]))}).catch(e=>{linking=null;throw e});
// ---- the full lives
// The chart is made from the tree itself: everybody with a full life, and the people who join them, down to the first person they all lead to.
const kin=(()=>{
 const T=/^(Rev\.?|Dr|Sir|Lady|Dame|Hon\.|Capt\.?|Captain|Lt-Cdr|Major|Col\.|Lt-Col\.) /,bare=p=>p.n.replace(/ MP$/,'').replace(/, born .*$/,''),nick=p=>/\((\w+)\)/.exec(p.n)?.[1];
 // Harry's mother and father are on the tree only as “Maternal side” and “Paternal side”
 const side=p=>/^(Mat|Pat)ernal side$/.test(p.n)?`Harry’s ${p.g==='F'?'mother':'father'}`:'',given=p=>side(p)||nick(p)||bare(p).replace(T,'').replace(/^Mildreda /,'').split(' ')[0],sur=p=>{if(side(p))return'';const w=bare(p).replace(/ \(.*?\)/g,'').replace(/ RN$/,'').replace(T,'').split(' ');return w.length>1?w.at(-1):''};
 const full=p=>({'Major ':'Major ','Col. ':'Colonel ','Lt-Col. ':'Colonel '}[T.exec(bare(p))?.[0]]||'')+`${given(p)} ${sur(p)}`.trim();
 const need=new Set();let root=null,order=[];
 const ups=p=>p.up.filter(q=>need.has(q)),born=p=>{const m=/\d{4}/.exec(p.x||'');return m&&!/^(died|married|buried)/.test(p.x)?+m[0]:null},died=p=>{const m=/(?:to |died )(?:c\.|about )?(\d{4})/.exec(p.x||'');return m?+m[1]:null};
 const lay=()=>{need.clear();order=[];LIFE.forEach(p=>line(p).forEach(q=>need.add(q)));root=P.get(0);while(!root.life&&ups(root).length===1)root=ups(root)[0];
  let lane=0;const go=p=>{const u=ups(p);u.forEach(go);p.lx=u.length?u.reduce((s,q)=>s+q.lx,0)/u.length:lane++;if(p.life)order.push(p)};go(root);
  const yr=(p,c)=>{p.yb=p===root?null:born(p);const u=ups(p);u.forEach(q=>yr(q,p));if(p!==root&&p.yb==null){const o=u.map(q=>q.yb),k=c&&c!==root?born(c):null,hi=o.length?Math.max(...o):null;p.yb=hi!=null&&k!=null?(hi+k)/2:hi!=null?hi+28:(k??1900)-28}};yr(root);return lane};
 const up1=p=>{const a=[];const f=(q,n)=>p.up.length&&q.up.forEach(u=>u.life?a.push([u,n]):need.has(u)&&f(u,n+1));f(p,1);return a};
 const gen=(n,w)=>n<2?w:'great-'.repeat(n-2)+'grand'+w,pair=p=>(P.get(p.c)?.up||[]).find(q=>q!==p&&q.g!==p.g);
 // who they were to the others on the page, as [words, person, words...]
 const said=p=>{const o=[],F=p.g==='F',by={};up1(p).forEach(([q,n])=>(by[n]??=[]).push(q));
  Object.entries(by).forEach(([n,a])=>{const s=[gen(+n,F?'daughter':'son')+' of '];a.forEach((q,i)=>{if(i)s.push(' and ');s.push(q)});o.push(s)});
  const w=pair(p);if(w?.life)o.push([F?'wife of ':'husband of ',w]);else if(w){const[u,n]=up1(w)[0]||[];if(u)o.push([`${F?'wife':'husband'} of ${given(w)}, who was the ${gen(n,w.g==='F'?'daughter':'son')} of `,u])}
  let q=P.get(p.c),n=1;for(;q&&need.has(q)&&!q.life;q=P.get(q.c),n++){const m=pair(q);if(m?.life){o.push([`${gen(n,F?'mother':'father')} of ${given(q)}, who married `,m]);q=null;break}}
  if(q?.life)o.push([gen(n,F?'mother':'father')+' of ',q]);return o};
 return{lay,ups,side,said,given,sur,full,born,died,get root(){return root},get order(){return order}}})();
function lives(){const s=$('liv');if(s.childNodes.length)return;const lanes=kin.lay(),root=kin.root,order=kin.order,d=el('div',null,{className:'shelf'}),calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';s.append(d);
 const num=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'][LIFE.length]||LIFE.length,who=root.d?kin.side(root)||`${kin.given(root)}, ${rel(root)}`:'Harry';
 const top=el('div',null,{className:'top'}),map=el('nav',null,{className:'rivers',ariaLabel:'How they are related'}),list=el('div',null,{className:'vols'});
 top.append(el('h2','Full lives'),el('p',`${num} ${LIFE.length===1?'person has':'people have'} had their whole life written. All of them are ancestors of ${who}. The earliest are at the top, and each line runs down from parent to child. Choose a face to go to that person.`,{className:'lead'}));
 d.append(top,map,list);const arts=new Map(),to=p=>arts.get(p).scrollIntoView({block:'start',behavior:calm()});let on=null,draw=()=>{};
 order.forEach(p=>{const a=el('article',null,{className:'vol'}),k=pick0(p),go=(w)=>{want=w;open(p)};arts.set(p,a);a.style.setProperty('--c',col(p));
  if(k){const b=el('button',null,{className:'plate'+('LM'.includes(k[1])?'':' view'),ariaLabel:'Read the life of '+p.n});b.style.setProperty('--r',k[5]/k[6]);b.append(src(el('img',null,{alt:'',width:k[5],height:k[6],loading:'lazy'}),k));b.onclick=()=>go(null);a.append(b)}
  const t=el('div',null,{className:'txt'}),h=el('h3',nb(p.n));t.append(h,el('p',[p.x,rel(p)].filter(Boolean).join('. '),{className:'dates'}));
  const r0=kin.said(p);if(r0.length){const e=el('p',null,{className:'ties'});r0.forEach((w,i)=>{w.forEach((x,j)=>{if(typeof x==='string'){e.append(j?x:x[0].toUpperCase()+x.slice(1))}else{const b=el('button',kin.full(x));b.onclick=()=>to(x);e.append(b)}});e.append(i<r0.length-1?'. ':'.')});t.append(e)}
  t.append(el('p',p.life[0],{className:'sum'}));
  const r=el('div',null,{className:'do'}),b1=el('button','Read',{className:'main',onclick:()=>go(null),ariaLabel:'Read the life of '+p.n}),b2=el('button','▶\uFE0E Listen',{onclick:()=>go({listen:1}),ariaLabel:'Listen to the life of '+p.n});r.append(b1,b2);t.append(r,el('small',`${count(Math.round(p.w/100)*100,'word')}, ${count(p.pics.length,'picture')}. ${reader.long(p)[0].toUpperCase()+reader.long(p).slice(1)} to listen to.`));
  const st=el('div',null,{className:'strip'});p.pics.filter(q=>q!==k&&q[1]!=='N').filter((q,i,z)=>z.length<9||i%Math.ceil(z.length/8)===0).slice(0,8).forEach(q=>{const b=el('button',null,{ariaLabel:'Open the story at this picture'});b.append(src(el('img',null,{alt:'',loading:'lazy',width:q[5],height:q[6]}),q,1));b.onclick=()=>{seen=q;open(p)};st.append(b)});t.append(st);
  if(p.life[1].length){const c=el('details'),ol=el('ol');c.append(el('summary',count(p.life[1].length,'chapter')),ol);p.life[1].forEach(([x,i])=>{const l=el('li'),b=el('button',x);b.onclick=()=>go({i});l.append(b);ol.append(l)});t.append(c)}
  a.append(t);list.append(a)});
 // the chart
 const all=[];(function f(p){all.push(p);kin.ups(p).forEach(f)})(root);const first=Math.min(...all.filter(p=>p!==root).map(p=>p.yb)),last=Math.max(...all.filter(p=>p!==root).map(p=>p.yb));
 const sv=(t,o)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in o)e.setAttribute(k,o[k]);return e},g=sv('svg',{'aria-hidden':'true'}),nodes=new Map(),edges=[];map.append(g);
 all.forEach(p=>{const k=p.life&&pick0(p),b=el('button',null,{className:p.life?'who':p===root?'end':'dot'});b.style.setProperty('--c',p===root?'var(--ink)':col(p));
  if(p.life){const f=el('i');if(k)f.append(src(el('img',null,{alt:''}),k,1));else f.textContent=init(p);b.append(f);b.onclick=()=>to(p)}else{b.append(el('i'));b.onclick=()=>open(p)}
  const t=el('span',kin.given(p));t.append(el('small',p===root&&!kin.side(p)?rel(p):kin.sur(p)));b.append(t);b.ariaLabel=p.life?`${kin.full(p)}, ${p.x}. Go to this life`:`${kin.full(p)}. Open in the family view`;map.append(b);nodes.set(p,b)});
 // with the names beside the faces: how far each line of the family must stand from the one before it, so that no name runs into a face
 const room=(f,H)=>{map.classList.add('wide');map.style.setProperty('--f',f+'px');const px=(H-90-f/2)/(last-first),lane=Array.from({length:lanes},()=>[]);all.forEach(p=>{if(p!==root&&Number.isInteger(p.lx)&&kin.ups(p).length<2)lane[p.lx].push(p)});
  const half=p=>p.life?f/2:7,tall=p=>Math.max(half(p),nodes.get(p).lastChild.offsetHeight/2),wd=p=>half(p)+6+nodes.get(p).lastChild.offsetWidth,g=[f/2];for(let i=1;i<lanes;i++)g.push(Math.max(f+22,...lane[i-1].flatMap(p=>lane[i].filter(q=>Math.abs(p.yb-q.yb)*px<tall(p)+tall(q)).map(q=>wd(p)+half(q)+4))));
  g.push(Math.max(...lane[lanes-1].map(wd)));return g};
 draw=()=>{const W=map.clientWidth;if(!W)return;const side=matchMedia('(min-width:1500px)').matches,H=side?Math.max(480,s.clientHeight-28):Math.round((last-first)*3.1+190),ax=38,lw=(W-ax)/lanes,tot=a=>a.reduce((x,y)=>x+y,0);map.classList.remove('tight');let fw=Math.min(60,Math.max(42,H/13)),gaps=room(fw,H);while(fw>28&&tot(gaps)>W-ax-4)gaps=room(fw=Math.max(28,fw-2),H);if(side&&tot(gaps)>W-ax-4){map.classList.add('tight');gaps=room(fw,H)}const sum=tot(gaps),wide=sum<=(W-ax-4)*1.2,fz=wide?fw:Math.min(54,lw-10),y0=fz/2+6,y1=H-(wide?84:120),Y=y=>y0+(y-first)*(y1-y0)/(last-first),spare=(W-ax-4-sum)/lanes,at0=i=>wide?ax+4+gaps.slice(0,i+1).reduce((a,b)=>a+b,0)+spare*i:ax+(i+.5)*lw,X=p=>{const u=kin.ups(p);return u.length?u.reduce((s,q)=>s+X(q),0)/u.length:at0(p.lx)},yy=p=>p===root?H-24:Y(p.yb);
  map.style.height=H+'px';map.style.setProperty('--f',fz+'px');map.classList.toggle('wide',wide);g.replaceChildren();g.setAttribute('viewBox',`0 0 ${W} ${H}`);edges.length=0;
  const mine=new Set(on?line(on):[]),b0=on&&kin.born(on),b9=on&&kin.died(on);
  for(let y=Math.ceil(first/50)*50;y<=last+8;y+=50){g.append(sv('line',{x1:ax-4,x2:W,y1:Y(y),y2:Y(y),class:'yr'}));if([b0,b9].some(v=>v&&Math.abs(Y(v)-Y(y))<17))continue;const t=sv('text',{x:0,y:Y(y)+5});t.textContent=y;g.append(t)}
  if(b0&&b9){const a=Y(b0),z=Math.min(Y(b9),H-4);g.append(sv('rect',{x:X(on)-fz/2-5,y:a-fz/2-5,width:fz+10,height:Math.max(fz+10,z-a+fz/2+5),rx:8,class:'span',style:`--c:${col(on)}`}));[b0,b9].forEach(v=>{const t=sv('text',{x:0,y:Math.min(H-4,Y(v)+5),class:'now'});t.textContent=v;g.append(t)})}
  const n=p=>(p.life?1:0)+kin.ups(p).reduce((t,q)=>t+n(q),0);
  for(const hot of[0,1])all.forEach(c=>kin.ups(c).forEach(p=>{const h=mine.has(p)&&mine.has(c)?1:0;if(h!==hot)return;const x1=X(p),x2=X(c),a=yy(p),z=yy(c),m=(a+z)/2;g.append(sv('path',{d:`M${x1} ${a}C${x1} ${m+(z-a)*.2} ${x2} ${m-(z-a)*.1} ${x2} ${z}`,class:h?'hot':'',style:`--c:${col(p)};stroke-width:${3+n(p)*.9}`}))}));
  all.forEach(p=>{const e=nodes.get(p);e.style.left=X(p)+'px';e.style.top=yy(p)+'px';e.classList.toggle('on',p===on);e.classList.toggle('way',mine.has(p)&&p!==on);if(p===on)e.setAttribute('aria-current','true');else e.removeAttribute('aria-current')})};
 const back=el('button','↑ Chart',{className:'back2',hidden:true,onclick:()=>s.scrollTo({top:0,behavior:calm()})});d.append(back);
 const at=()=>{if(s.hidden||!s.clientHeight)return;const t=s.getBoundingClientRect().top+s.clientHeight*.38;let p=null;for(const q of order)if(arts.get(q).getBoundingClientRect().top<t)p=q;back.hidden=map.getBoundingClientRect().bottom>t-s.clientHeight*.38+20;if(matchMedia('(min-width:1500px)').matches)p??=order[0];if(p!==on){on=p;draw()}};
 let tick=0;s.addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;at()})},{passive:true});new ResizeObserver(()=>{at();draw()}).observe(s);at();draw()}
// ---- read aloud: a Claude voice where the page is offered one, otherwise the device's own voice
const spoken=(()=>{ // how a story is said, as against how it is written
 const NTH={I:'the First',II:'the Second',III:'the Third',IV:'the Fourth',V:'the Fifth',VI:'the Sixth',VII:'the Seventh',VIII:'the Eighth',IX:'the Ninth',X:'the Tenth'},CARD={I:'One',II:'Two',III:'Three',IV:'Four',V:'Five'};
 const KINGS='Henry|Edward|Richard|Charles|George|James|William|Robert|David|Philip|Louis|Alfonso|Elizabeth|Mary|Alexander|Malcolm|Baldwin|Wilhelm|Karl|Johan';
 const n1=(n,a,b)=>n==='1'?a:b,coins=(l,s,d)=>{const a=[];if(l)a.push(l+n1(l,' pound',' pounds'));if(s)a.push(s+n1(s,' shilling',' shillings'));if(d)a.push(d+n1(d,' penny',' pence'));return a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0]};
 return s=>s.replace(/\[(\w+)\]/g,'$1').replace(/&/g,'and')
  .replace(/£([\d,]*\d) (\d{1,2})s\b(?:\.(?= [\da-z]))?(?: (\d{1,2}½?)d\b(?:\.(?=,| [a-z]))?)?/g,(m,l,a,d)=>coins(l,a,d)).replace(/(?<![\d£,])\b(\d{1,2})s\b\.? (\d{1,2}½?)d\b/g,(m,a,d)=>coins('',a,d))
  .replace(/\bWar (I{1,3})\b/g,(m,r)=>'War '+CARD[r]).replace(/([A-Z][a-zà-ÿ]+) (II|III|IV|VI|VII|VIII|IX)\b/g,(m,a,r)=>a+' '+NTH[r])
  .replace(RegExp(`\\b(${KINGS}) (V|X|I(?! (?!of|and|or|in|at|to|was|had|made|on|for|by|who|himself)[a-z]))\\b`,'g'),(m,a,r)=>a+' '+NTH[r])
  .replace(/\bSt\.? (?=[A-Za-z])/g,'Saint ').replace(/\bRev\b\.?(?:’d)?/g,'Reverend').replace(/\bLt\.?-Col\b\.?/g,'Lieutenant Colonel').replace(/\bCol\.(?= )/g,'Colonel').replace(/\bCapt\.(?= )/g,'Captain').replace(/\bHon\.(?= )/g,'Honourable').replace(/\bEsq\b\.?/g,'Esquire').replace(/\b(Mr|Mrs|Dr)\./g,'$1').replace(/\bNo\. (?=\d)/g,'Number ').replace(/\bPty Ltd\b(?:\.(?= [a-z]))?/g,'Proprietary Limited').replace(/\bCo\. Ltd\b/g,'Company Limited').replace(/\bLtd\b/g,'Limited')
  .replace(/\bc\. ?(?=\d)/g,'about ').replace(/\b(\d{4})-(\d{2,4})\b/g,'$1 to $2').replace(/\bRN\b/g,'R N').trim()})();
const pieces=(t,max)=>{ // whole sentences, joined up to max characters; a longer one is cut at a comma or a space
 const a=[];let i=0;for(const m of t.matchAll(/[.!?]+[”’")]*\s+(?=[“‘"(]*[A-ZÀ-Þ0-9£])/g)){if(/(?:^|[\s.“(])[A-Z]\.\s*$/.test(t.slice(i,m.index+m[0].length)))continue;a.push(t.slice(i,m.index+m[0].length));i=m.index+m[0].length}a.push(t.slice(i));
 const o=[];for(let s of a){while(s.length>max){let k=Math.max(s.lastIndexOf(', ',max),s.lastIndexOf('; ',max));if(k<max*.4)k=s.lastIndexOf(' ',max);if(k<1)k=max-1;o.push(s.slice(0,k+1));s=s.slice(k+1)}if(o.length&&o.at(-1).length+s.length<=max)o[o.length-1]+=s;else o.push(s)}
 return o.map(s=>s.trim()).filter(s=>/[\p{L}\p{N}]/u.test(s))};
const reader=(()=>{
 const SY=typeof speechSynthesis==='object'&&typeof SpeechSynthesisUtterance==='function'?speechSynthesis:null,KEY='mcguire-listen',RATES=[1,1.2,1.4,.8];
 let T=null,asked=false,off=false,p=null,ps=[],at=0,st='idle',mode='',run=0,rate=1,msg='',cold=false,own=false,fed=0,left=0,cut=-1,bit=0,bits=[],utt=null,quiet=0,timer=0,soon=0,sound=false,slotted=false;
 const store=f=>{try{const o=JSON.parse(localStorage.getItem(KEY)||'{}'),r=f(o);localStorage.setItem(KEY,JSON.stringify(o));return r}catch{return null}};
 store(o=>{if(RATES.includes(o.rate))rate=o.rate});
 // the place in a story is kept by its words, since the stories are still being added to
 const place=q=>store(o=>{const m=(o.at||{})[q.id];if(!m||!q.t)return 0;const a=q.t.split('\n'),i=a.findIndex(x=>x.startsWith(m[1]));return i>=0?i:m[0]<a.length?m[0]:0})||0;
 const keep=()=>store(o=>{const a=o.at||={};delete a[p.id];if(at>0){a[p.id]=[at,ps[at].textContent.slice(0,60)];const k=Object.keys(a);if(k.length>30)delete a[k[0]]}});
 const forget=()=>store(o=>{if(o.at)delete o.at[p.id]});
 const chromium=/Chrom(e|ium)\//.test(navigator.userAgent),claudes=()=>!off&&T&&(!SY||chromium);
 const text=i=>(i?'':spoken(p.n+(p.x?', '+p.x:''))+'. ')+(ps[i].dataset.h?spoken(ps[i].dataset.h)+'. ':'')+spoken(ps[i].textContent);
 const long=q=>{const m=Math.round(q.w/160);return m<1?'under a minute':m<60?`about ${m} min`:`about ${Math.floor(m/60)} hr${m%60?` ${m%60} min`:''}`};
 // the button above a story
 const box=el('div',null,{className:'rd'});let boxed=null;
 function tools(q){boxed=q;draw();return box}
 function draw(){const q=boxed;box.replaceChildren();if(!q)return bar();const live=p===q&&st!=='idle';box.hidden=live;
  if(off)box.append(el('small','Reading aloud is turned off for this page. You can turn it back on in the page’s Permissions menu.'));
  else if(SY||T){const i=place(q),n=q.t.split('\n').length,b=(t,k)=>{const e=el('button',t);e.onclick=()=>{p=q;ps=mine;start(k)};box.append(e)};if(i){b('▶\uFE0E Carry on listening',i);b('From the start',0);box.append(el('small',`You were up to paragraph ${i+1} of ${n}.`))}else{b('▶\uFE0E Listen',0);box.append(el('small',long(q)))}}
  else{const a=el('a','▶\uFE0E Listen on the website',{href:META.site+'#p-'+q.id+(q.life?'-lives':''),target:'_blank',rel:'noopener',className:'go'});box.append(a,el('small','This preview has no voice. The website reads aloud in Chrome, Safari or Edge.'))}
  bar()}
 // the controls while it reads
 const say=el('div',null,{id:'say',ariaLive:'off'}),note=el('small'),row=el('div'),slot=el('i',null,{hidden:true}),btn=(t,l,f,c)=>{const b=el('button',t,{ariaLabel:l,onclick:f});if(c)b.className=c;return b};
 const main=btn('','',()=>st==='pause'?resume():pause(),'main'),speed=btn('','',()=>{rate=RATES[(RATES.indexOf(rate)+1)%RATES.length];store(o=>{o.rate=rate});if(mode==='c')T.setRate?.(rate);else if(!cold&&(st==='play'||st==='wait'))device();bar()});
 row.append(btn('‹','Previous paragraph',()=>skip(-1)),main,btn('›','Next paragraph',()=>skip(1)),speed,btn('Stop','Stop reading',()=>stop()),slot);say.append(note,row);
 function bar(){const on=st!=='idle'&&p&&!$('who').hidden;if(on){if(say.parentNode!==$('who'))$('who').append(say)}else say.remove();if(!on)return;
  main.textContent=st==='pause'?'Play':'Pause';main.ariaLabel=st==='pause'?'Play':'Pause';speed.textContent=rate+'×';speed.ariaLabel=`Speed ${rate}. Change the speed`;note.textContent=msg||(st==='wait'?'Starting…':`Paragraph ${at+1} of ${ps.length}. Tap any paragraph to read from there.`)}
 const seen=e=>{const a=e.getBoundingClientRect(),b=$('who').getBoundingClientRect();return a.bottom>b.top+60&&a.top<b.bottom-60};
 function mark(i,move){const was=ps[at];at=i;const near=!was||seen(was);ps.forEach((e,j)=>{e.classList.toggle('now',j===i&&st!=='idle');e.classList.toggle('tap',st!=='idle')});
  if(st!=='idle'){keep();const r=ps[i].getBoundingClientRect(),b=$('who').getBoundingClientRect();if((move||near)&&(r.top<b.top+70||r.bottom>b.bottom-90))ps[i].scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
 let lock=null;const awake=on=>{if(on&&!lock)lock=navigator.wakeLock?.request('screen').then(l=>{l.addEventListener('release',()=>{lock=null});return l},()=>{lock=null});else if(!on&&lock){lock.then(l=>l?.release());lock=null}}; // the phone stays on while it reads, since a sleeping phone goes quiet
 const set=(s,m='')=>{st=s;msg=m;awake(s==='play'||s==='wait');draw()};
 const hush=()=>{clearTimeout(soon);clearInterval(timer);if(utt){utt.onend=utt.onerror=utt.onstart=null;utt=null}if(SY&&mode==='d'&&(SY.speaking||SY.pending))SY.cancel()};
 function start(i){if(!p||!ps[i])return;hush();run++;cut=-1;cold=false;set('wait');mark(i,true);if(claudes())claude(i);else if(SY){if(mode==='c'&&T)T.stop().catch(()=>{});device(true)}else stop()}
 // the device's own voice, a sentence or two at a time, because some browsers cut a long passage short
 const voice=()=>{const v=SY.getVoices(),l=x=>x.lang.replace('_','-');for(const k of['en-AU','en-GB','en-NZ','en-IE','en']){const a=v.filter(x=>l(x).startsWith(k));if(a.length)return a.find(x=>/natural|premium|enhanced/i.test(x.name))||a.find(x=>/google/i.test(x.name))||a.find(x=>x.default)||a[0]}return null};
 function device(fresh){hush();mode='d';if(fresh){bits=pieces(text(at),220);bit=0}if(bit>=bits.length)return next();const me=run,u=utt=new SpeechSynthesisUtterance(bits[bit]),v=voice();if(v){u.voice=v;u.lang=v.lang}else u.lang='en-AU';u.rate=rate;quiet=0;
  const on=()=>{if(me===run&&utt===u){bit++;device()}};u.onstart=()=>{if(me===run&&utt===u&&st==='wait')set('play')};u.onend=on;u.onerror=e=>{if(me!==run||utt!==u)return;hush();cold=false;set('pause',e.error==='not-allowed'?'Press Play to start.':'The voice stopped. Press Play to try again.')};SY.speak(u);
  // a browser can lose the end of a sentence, or have no voice at all
  timer=setInterval(()=>{if(me!==run||utt!==u)return;if(SY.speaking||SY.pending){if(st==='wait'&&++quiet>8){hush();set('pause','No voice has started. Press Play to try again, or open the page in another browser.')}return}if(++quiet>2){if(st==='wait'){if(quiet===3){SY.resume();return SY.speak(u)}if(quiet<8)return;hush();set('pause','No voice has started. Press Play to try again, or open the page in another browser.')}else on()}},700)}
 function next(){if(at+1<ps.length){mark(at+1);bar();device(true)}else finish()}
 function finish(){hush();run++;forget();mode='';set('idle');mark(at)}
 // a Claude voice, handed a few paragraphs ahead
 const part=i=>pieces(text(i),1700).map(t=>({text:t,id:`${run}:${i}`}));
 async function claude(i){mode='c';fed=i-1;left=0;if(!SY&&T.soundButton&&!slotted){slotted=true;const me=run;slot.hidden=false;own=await T.soundButton(slot).catch(()=>false);slot.hidden=!own;if(me!==run)return}if(own&&!sound){run++;cold=true;return set('pause','Tap the speaker to turn the sound on.')}feed(i+2)}
 function feed(to){const a=[];while(fed<Math.min(to,ps.length-1))a.push(...part(++fed));if(!a.length)return;const me=run,first=a[0].id===`${run}:${at}`&&st==='wait',from=+a[0].id.split(':')[1];left++;
  (first?T.speak(a,{language:'en-AU',rate}):T.add(a,{language:'en-AU',rate})).then(()=>{if(me!==run)return;if(!--left){if(cut>=0)swap(cut);else if(fed>=ps.length-1)finish();else feed(fed+3)}},e=>{if(me!==run)return;left--;const c=e&&e.code;
   if(c==='not_granted'){off=true;run++;mode='';set('idle');mark(at)}
   else if(c==='stopped')rest(e.reason);
   else if(c==='no_gesture'||c==='busy')rest(c);
   else if(st==='wait'||!left)swap(Math.max(at,cut<0?from:Math.min(cut,from)));else cut=cut<0?from:Math.min(cut,from)})}
 const rest=why=>{if(st==='idle')return;run++;cold=true;set('pause',own&&!sound?'Tap the speaker to turn the sound on.':why==='busy'?'Something else is using the sound. Press Play when it has finished.':'Press Play to carry on.')};
 function swap(i){ // the Claude voice has run out for now: carry on in the device's voice
  if(!SY){run++;cold=true;return set('pause','The voice is resting. Press Play in a little while.')}run++;mark(i);device(true)}
 function pause(){if(st!=='play'&&st!=='wait')return;if(mode==='c'){if(st==='wait'){run++;cold=true;T.stop().catch(()=>{})}else T.pause().catch(()=>{})}else hush();set('pause')}
 function resume(){if(mode==='c'&&!cold){set('play');T.resume().catch(()=>start(at))}else if(mode==='d'&&!cold){run++;set('wait');device()}else start(at)}
 function skip(d){const i=Math.max(0,Math.min(ps.length-1,at+d));if(i===at&&d>0)return;clearTimeout(soon);if(mode==='d')hush();run++;cold=true;if(mode==='c')T.pause().catch(()=>{});set('wait');mark(i,true);bar();soon=setTimeout(()=>start(i),300)}
 function stop(){if(st==='idle')return;hush();run++;if(mode==='c')T.stop().catch(()=>{});mode='';set('idle');mark(at)}
 let mine=[];
 function bind(q,a){mine=a;a.forEach((e,i)=>e.addEventListener('click',()=>{if(st!=='idle'&&p===q&&!String(getSelection()))start(i)}));if(st!=='idle'){if(p===q&&a.length){ps=a;mark(Math.min(at,a.length-1),true)}else stop()}if(!a.length){boxed=null;box.replaceChildren()}draw()}
 new MutationObserver(()=>{if($('who').hidden)stop()}).observe($('who'),{attributes:true,attributeFilter:['hidden']});
 addEventListener('pagehide',()=>{if(st!=='idle'&&mode==='d')SY.cancel()});
 if(SY)SY.getVoices();
 Promise.resolve(window.claude?.use?.('tts')).catch(()=>null).then(t=>{asked=true;T=t||null;if(T){
  T.onLine(e=>{const[r,i]=(e.id||'').split(':').map(Number);if(r!==run||mode!=='c')return;if(st==='wait')set('play');if(i!==at||!ps[i].classList.contains('now')){mark(i);bar()}if(cut<0)feed(i+2)});
  T.onState(e=>{if(mode==='c'&&e.state==='speaking'&&st==='wait')set('play')});
  T.onSound?.(e=>{sound=e.on;if(own&&e.on&&st==='pause'&&cold)start(at)})}
  if(st==='idle')draw()});
 return{tools,bind,stop,long,place,play:q=>{if(st!=='idle'&&p===q)return;p=q;ps=mine;start(place(q))}}})();
function records(to,h,refs,max,note){if(!refs.length)return;if(h)to.append(el('h3',h));if(note)to.append(el('small',note));const box=el('div');to.append(box);
 const put=async a=>{for(const ref of a){const[k,i]=ref.split(':'),w=el('div',null,{className:'r'});box.append(w);try{const D=await doc(k),r=D[+i];const b=el('button',`${title(k)}: ${headOf(D,+i)}`,{className:'pl'});b.onclick=()=>{if(innerWidth<=820)$('who').hidden=true;library(k,+i)};const c=el('small');c.append(b);w.append(c,entry(r))}catch{w.append(el('p','This record did not load. Close the person and open them again.'))}}};
 put(refs.slice(0,max));if(refs.length>max){const b=el('button',`Show ${refs.length-max} more`);b.onclick=()=>{b.remove();put(refs.slice(max))};to.append(b)}}
function enlarge(k,p){const d=$('big'),b=el('button','Close',{className:'x'});b.onclick=()=>d.close();const im=src(el('img',null,{alt:bare(k[2]),width:k[5],height:k[6]}),k),t=k[1]==='N';im.classList.toggle('news',t);d.classList.toggle('tall',t);const c=ital(k[2],el('p')),g=el('div',null,{className:'nx'});if(p){c.prepend(el('b',p.n));const a=p.pics,i=a.indexOf(k),v=(n,x)=>{const e=el('button',x);e.onclick=()=>enlarge(a[(i+n+a.length)%a.length],p);g.append(e)};if(a.length>1){v(-1,'‹ Previous');v(1,'Next ›')}}t?d.replaceChildren(b,c,g,im):d.replaceChildren(im,c,g,b);d.onclick=e=>{if(e.target===d||e.target.tagName==='IMG')d.close()};if(!d.open)d.showModal();d.scrollTop=0}
// ---- people list
const ALL=()=>[...P.values()].filter(p=>p.d>1);
const sel1=(id,label,opts)=>{const s=el('select',null,{id,ariaLabel:label});opts.forEach(([v,t])=>s.append(el('option',t,{value:v})));return s};
const GEN=[['','Any generation'],['2-4','Grandparents to 2x great'],['5-9','3x to 7x great'],['10-15','8x to 13x great'],['16-23','14x to 21x great'],['24-99','22x great and beyond']];
const inGen=(p,g)=>{if(!g)return 1;const[a,b]=g.split('-');return p.d>=a&&p.d<=b};
function people(){const s=$('ppl');if(s.childNodes.length)return;const bar=el('div',null,{className:'bar'}),q=el('input',null,{id:'pq',type:'search',placeholder:'Name, place, date or a word in a story',ariaLabel:'Filter by name, place, date or a word in a story'}),b=sel1('pb','Family',[['','Every family'],...BR.map((x,i)=>[i,x[0]])]),g=sel1('pg','Generation',GEN),c=sel1('pc','How sure',[['','Any certainty'],...'dpbu'.split('').map(k=>[k,SURE[k]])]),h=sel1('ph','Show',[['t','With a story'],['','Everyone'],['f','Full lives'],['i','With a picture'],['e','Ends of lines'],['r','Kings']]),o=sel1('po','Order',[['d','Nearest first'],['n','By name']]);bar.append(q,b,g,c,h,o);const n=el('p',null,{className:'count'}),l=el('div'),eye=new IntersectionObserver(a=>a.forEach(e=>{if(e.isIntersecting){eye.unobserve(e.target);wall.small(e.target)}}),{root:s,rootMargin:'300px'});s.append(bar,n,l);let max=150;
 const run=()=>{const w=plain(q.value.trim()).split(/\s+/).filter(Boolean),a=ALL().filter(p=>w.every(x=>p.f.includes(x)||p.q.includes(x))&&(b.value===''||p.b===+b.value)&&inGen(p,g.value)&&(!c.value||p.s===c.value)&&(!h.value||(h.value==='t'?p.w:h.value==='f'?p.life:h.value==='i'?p.pics.length:h.value==='e'?!p.up.length:p.k)));a.sort(o.value==='n'?(x,y)=>x.n.localeCompare(y.n):(x,y)=>x.d-y.d||x.b-y.b);n.textContent=`${a.length.toLocaleString()} ${a.length===1?'person':'people'}`;l.replaceChildren();a.slice(0,max).forEach(p=>{const r=el('button',null,{className:'li'}),x=el('span');r.style.setProperty('--c',col(p));x.append(el('b',p.n),el('small',[p.x,rel(p)].filter(Boolean).join('. ')));if(p.life)x.append(badge());if(p.w)x.append(el('p',p.sn));if(p.pics.length){const c=el('canvas',null,{width:120,height:144});c.k=pick0(p)||p.pics[0];eye.observe(c);r.append(c)}else if(p.w)r.append(el('span'));else r.className+=' nt';r.append(x,el('small',SURE[p.s],{className:'sr'}));r.onclick=()=>open(p);if(p.life)r.className+=' life';l.append(r)});if(a.length>max){const m=el('button','Show more',{style:'margin:16px'});m.onclick=()=>{max+=300;run()};l.append(m)}};
 [q,b,g,c,h,o].forEach(e=>e.oninput=()=>{max=150;run();if(e===q&&q.value.trim().length>2&&!all4)loadAll().then(run).catch(()=>{})});run()}
// ---- records
let cur=null;
async function library(k,at){if(view!=='records')show('records',1);const s=$('rec');if(!s.childNodes.length){const c=el('div',null,{className:'cols'}),a=el('aside'),pg=el('div',null,{id:'page'}),q=el('input',null,{id:'rq',type:'search',placeholder:'Search every record',ariaLabel:'Search every record',style:'width:100%'}),d=el('div',null,{className:'docs',style:'margin-top:10px'});
  META.records.forEach(([i,t])=>{const b=el('button',t,{className:'li'});b.dataset.k=i;b.onclick=()=>{q.value='';library(i)};d.append(b);if(i==='desk')d.append(el('p','Research notes, line by line'))});a.append(q,d);c.append(a,pg);s.append(c);let to;q.oninput=()=>{clearTimeout(to);to=setTimeout(()=>q.value.trim().length>2?searchAll(q.value.trim()):library(cur||'tree'),350)}}
 cur=k;s.querySelectorAll('[data-k]').forEach(b=>b.ariaPressed=String(b.dataset.k===k));const pg=$('page');pg.replaceChildren(el('p','Loading…'));let D;try{D=await doc(k)}catch{pg.replaceChildren(el('p','This record did not load. Choose it again.'));return}if(cur!==k)return;
 const r=META.records.find(x=>x[0]===k),f=document.createDocumentFragment();f.append(el('h2',r[1]));if(r[2])f.append(el('p',r[2],{className:'t'}));const hs=D.map((e,i)=>[e,i]).filter(([e])=>e.k==='h'&&e.n<4);if(hs.length>2){const j=sel1('jump2','Go to a part',[['','Go to a part…'],...hs.map(([e,i])=>[i,(e.n>2?'   ':'')+e.t.slice(0,90)])]);j.style.maxWidth='100%';j.onchange=()=>{if(j.value)pg.querySelector(`[data-i="${j.value}"]`)?.scrollIntoView({block:'start'})};f.append(j)}
 let target;D.forEach((e,i)=>{const x=e.k==='h'?el('h3',e.t,{className:e.n>2?'s':''}):entry(e);x.dataset.i=i;if(i===at)target=x;f.append(x)});pg.replaceChildren(f);
 if(target){if(target.tagName==='DETAILS'){target.open=true;target.fill()}target.style.background='color-mix(in srgb,var(--gold) 22%,transparent)';target.scrollIntoView({block:'center'})}else s.scrollTop=0}
async function searchAll(t){const q=plain(t),pg=$('page');cur=null;pg.replaceChildren(el('p','Searching every record…'));const f=document.createDocumentFragment();let n=0;
 for(const[k,name]of META.records){let D;try{D=await doc(k)}catch{continue}D.forEach((r,i)=>{if(r.k==='h')return;const s=r.k==='f'?r.t+' '+r.b.map(b=>b[2]).join(' '):[].concat(r.t).join(' ');if(!plain(s).includes(q))return;if(++n>120)return;const w=el('div',null,{className:'r'}),b=el('button',`${name}: ${headOf(D,i)}`,{className:'pl'}),c=el('small');b.onclick=()=>library(k,i);c.append(b);const e=entry(r,q);w.append(c,e);f.append(w)})}
 if(plain($('rq').value.trim())!==q)return;pg.replaceChildren(el('h2',n?`${n.toLocaleString()} ${n===1?'passage':'passages'}`:'Nothing found'),el('p',n>120?`The first 120 that mention “${t}”. Add a word to narrow it.`:n?`Every passage that mentions “${t}”.`:`No record mentions “${t}”.`,{className:'t'}),f)}
// ---- about
function about(){const s=$('abt');if(s.childNodes.length)return;const d=el('div',null,{id:'page'}),t=x=>d.append(el('p',x,{className:'t'}));const a=ALL(),c=k=>a.filter(p=>p.s===k).length.toLocaleString();
 d.append(el('h2','About this tree'));t(`${a.length.toLocaleString()} entries, ${a.filter(p=>p.pics.length).length} of them with pictures and ${a.filter(p=>p.w).length.toLocaleString()} with a story of their life. ${a.filter(p=>p.life).length} of those are full lives, told from birth to death in chapters. This copy was made on ${META.built}.`);
 if(!SOLO&&/^https?:/.test(location.protocol)){const q=el('p',null,{className:'t'});q.append(el('a','Download the whole tree as one file',{href:'McGuire-family-tree.html',download:''}),', to keep or to read without the internet. It opens on a computer or an Android phone.');d.append(q)}d.append(el('h3','How sure each link is'));t(`Documented (${c('d')}): a record names the parent, child or spouse. Probable (${c('p')}): the evidence points one way, or a well-established pedigree says so. Published (${c('b')}): in a less established printed or online pedigree, not yet checked. Not yet proven (${c('u')}): a candidate only.`);t('The label rates one link, between a person and their child. A line is never stronger than its weakest step, so each person’s page counts the weaker steps between them and Harry.');
 d.append(el('h3','Finding your way'));t('Full lives is for reading: the people whose whole story has been written, each with their chapters. They are set out on a chart of the family, from the earliest down to the latest, which shows how each of them is related to the others. They are marked “Full life” wherever they appear. Family shows one person and the generations behind them: click anyone to move to them, and use the names along the top to come back towards Harry. Whole tree shows everyone at once. Pictures is the same tree in pictures. Harry is at the start and each generation has its own column, with the rough date at the top. A small dot is someone with no picture yet, so every line can be followed without a break. Zoom from all of them down to a single face, and choose a picture to read that person’s life. In a story, each picture is under the part it belongs to: tap one to enlarge it. People opens on everyone with a story, and can show everyone. The search box finds names, and words inside the stories. In a person’s panel, the buttons under the name go to their child and their parents. Listen, at the top of a story, reads it aloud and marks the paragraph being read: tap any other paragraph to go to it. Records is the appendix, with everything that has been written down and a search across all of it.');
 d.append(el('h3','How the records were joined to people'));t('Every person has a number, and most passages give it. They are at the foot of each person’s panel, under “Sources and research notes”. Where a passage gives only a name, it is under “Also mentioned here”, because a namesake is possible.');s.append(d)}
// ---- whole tree
const cv=$('cv'),cx=cv.getContext('2d'),CW=236,CH=54,COL=300;let ROW=70,W0,H0,S=1,TX=0,TY=0,w=0,h=0,smin=.01,C={},path=new Set(),ORD=[],raf=0,anim=0,laid=0;
function layout(){const go=p=>{if(!p.up.length)return{t:[0],b:[0]};const ks=p.up.map(go),off=[0];let T=[...ks[0].t],B=[...ks[0].b];for(let i=1;i<ks.length;i++){const k=ks[i];let need=0;if(p.d<3)need=Math.max(...B)-Math.min(...k.t)+2.4;else for(let j=0;j<Math.min(k.t.length,B.length);j++)need=Math.max(need,B[j]-k.t[j]+1);off.push(need);k.t.forEach((v,j)=>{if(j>=T.length)T[j]=v+need;B[j]=k.b[j]+need})}const m=(off[0]+off.at(-1))/2;p.up.forEach((q,i)=>q.r=off[i]-m);return{t:[0,...T.map(v=>v-m)],b:[0,...B.map(v=>v-m)]}};const root=P.get(0);go(root);let lo=0,hi=0,dm=0;const put=(p,y)=>{p.v=y;lo=Math.min(lo,y);hi=Math.max(hi,y);dm=Math.max(dm,p.d);p.up.forEach(q=>put(q,y+q.r))};put(root,0);W0=dm*COL+CW;ROW=Math.max(70,Math.min(170,W0*(h/w)*.86/(hi-lo+1)));H0=(hi-lo)*ROW+CH;ORD.forEach(p=>{p.X=p.d*COL;p.Y=(p.v-lo)*ROW});laid=1}
function theme(){const e=el('i');document.body.append(e);const g=v=>{e.style.color='';e.style.color=v;const m=getComputedStyle(e).color;return m};C={bg:g('var(--bg)'),ink:g('var(--ink)'),soft:g('var(--soft)'),br:BR.map((b,i)=>g(`var(--b${i})`)),tint:BR.map((b,i)=>g(`color-mix(in srgb,var(--b${i}) 28%,var(--bg))`)),pale:BR.map((b,i)=>g(`color-mix(in srgb,var(--b${i}) 8%,var(--bg))`))};e.remove();if(view==='whole')draw();if(view==='pictures')wall.draw()}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
const kx=s=>Math.max(s,(w-70)/W0);
const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})};
const short=p=>{let[a,t]=p.n.split(', ');a=a.replace(/\(.*?\)/g,'').trim();if(p.k)return p.n.replace('King ','');if(/ of /.test(a))return a;const q=a.split(' and ')[0].split(' ');if(q.length===1&&t)return a+', '+t;return /^(St|de|van|la)$/.test(q.at(-2))?q.slice(-2).join(' '):q.at(-1)};
const memo=new Map(),wrap=(t,f,m)=>{const k=f+t;if(memo.has(k))return memo.get(k);cx.font=f;const o=[];let c='';for(const x of t.split(' ')){const n=c?c+' '+x:x;if(c&&cx.measureText(n).width>m){o.push(c);c=x}else c=n}o.push(c);memo.set(k,o.slice(0,2));return o.slice(0,2)};
function paint(){if(!laid||!w)return;const D=Math.min(devicePixelRatio||1,2),F='"Alegreya Sans","Segoe UI",sans-serif';cx.setTransform(D,0,0,D,0,0);cx.fillStyle=C.bg;cx.fillRect(0,0,w,h);const K=kx(S),sx=x=>x*K+TX,sy=y=>y*S+TY,bw=CW*K,bh=Math.max(CH*S,2.4),near=S>=.5,mid=S>=.24,on=path.size;
 for(const pass of[0,1])for(const p of ORD){const c=P.get(p.c);if(!c)continue;const hot=path.has(p.id);if(hot!==!!pass)continue;const x1=sx(c.X)+bw,y1=sy(c.Y)+bh/2,x2=sx(p.X),y2=sy(p.Y)+bh/2;if(x2<0||x1>w||Math.max(y1,y2)<0||Math.min(y1,y2)>h)continue;cx.globalAlpha=hot?1:on?.25:.55;cx.strokeStyle=p.b==null?C.soft:C.br[p.b];cx.lineWidth=hot?Math.max(3,4*S):Math.max(.7,1.8*S);const m=(x1+x2)/2;cx.beginPath();cx.moveTo(x1,y1);cx.bezierCurveTo(m,y1,m,y2,x2,y2);cx.stroke()}
 cx.textBaseline='middle';
 for(const p of ORD){const x=sx(p.X),y=sy(p.Y);if(x+bw<0||x>w||y+bh<0||y>h)continue;const c=p.b==null?C.soft:C.br[p.b];cx.globalAlpha=!on||path.has(p.id)?1:.32;cx.beginPath();cx.roundRect(x,y,bw,bh,Math.min(9*S+1,bh/2));cx.fillStyle=p.k?'#e3ac12':p.b==null?C.bg:mid?(p.s==='d'?C.tint[p.b]:p.s==='p'?C.pale[p.b]:C.bg):p.s==='d'?c:p.s==='p'?C.tint[p.b]:C.bg;cx.fill();cx.strokeStyle=p===sel?C.ink:c;cx.lineWidth=p===sel?Math.max(3,4*S):Math.max(.7,(p.s==='d'?2.4:1.6)*S);cx.setLineDash(S>.12&&p.s==='u'?[5*S,4*S]:S>.12&&p.s==='b'?[1.5*S,3*S]:[]);cx.stroke();cx.setLineDash([]);
  if(p.life){cx.globalAlpha=1;cx.strokeStyle=C.ink;cx.lineWidth=Math.max(2.5,5*S);cx.beginPath();cx.roundRect(x-3,y-3,bw+6,bh+6,Math.min(11*S+2,bh/2+3));cx.stroke();if(near){cx.font=`700 ${12*S}px ${F}`;cx.fillStyle=C.ink;cx.beginPath();cx.roundRect(sx(p.X+CW)-62*S,y-12*S,58*S,18*S,3*S);cx.fill();cx.fillStyle=C.bg;cx.textAlign='center';cx.fillText('Full life',sx(p.X+CW)-33*S,y-2.5*S)}}
  cx.fillStyle=p.k?'#1c1500':C.ink;if(near){cx.textAlign='left';const ls=wrap(p.n,`700 16px ${F}`,CW-22),d=ls.length>1&&p.x?14:16;const tot=ls.length*d*1.1+(p.x?15:0);let ty=p.Y+CH/2-tot/2;cx.font=`700 ${d*S}px ${F}`;for(const l of ls){cx.fillText(l,sx(p.X+11),sy(ty+d*.55),bw-16*S);ty+=d*1.1}if(p.x){cx.font=`400 ${13*S}px ${F}`;cx.fillText(p.x,sx(p.X+11),sy(ty+7),bw-18*S)}}
  else if(mid){cx.textAlign='center';cx.font=`700 ${Math.min(16,bh*.8)}px ${F}`;cx.fillText(short(p),x+bw/2,y+bh/2,bw-4)}}
 cx.globalAlpha=1;if(!mid){const used=[];cx.textAlign='left';for(const[p,t,r]of LANDS){const f=r===1?14:r?15:18;cx.font=`${r===1?700:800} ${f}px ${F}`;const ww=cx.measureText(t).width,x=sx(p.X),y=sy(p.Y);if(x<-60||x>w+60||y<-60||y>h+60)continue;for(let[a,b]of[[x,y-f*.65],[x,y+bh+f*.65],[x+bw+5,y+bh/2]]){a=Math.min(Math.max(4,a),w-ww-4);const q=[a-3,b-f*.55,a+ww+3,b+f*.55];if(b<60||used.some(u=>q[0]<u[2]&&q[2]>u[0]&&q[1]<u[3]&&q[3]>u[1]))continue;used.push(q);cx.globalAlpha=on&&!path.has(p.id)?.4:1;cx.lineWidth=5;cx.lineJoin='round';cx.strokeStyle=C.bg;cx.strokeText(t,a,b);cx.fillStyle=r===2||p.b==null||p.k?C.ink:C.br[p.b];cx.fillText(t,a,b);if(r===2)cx.fillRect(a,b+f*.55,ww,1.5);break}}cx.globalAlpha=1}}
let LANDS=[];
function size(){const r=cv.getBoundingClientRect();if(!r.width)return;const a=!w;w=r.width;h=r.height;const D=Math.min(devicePixelRatio||1,2);cv.width=w*D;cv.height=h*D;if(!laid)layout();smin=Math.min(1,h/H0)*.75;if(a&&!sel)fit(1);draw()}
new ResizeObserver(()=>{if(view==='whole')size();else if(view==='pictures')wall.size();else if(view==='family'&&focus){const k=$('view').clientWidth;if(Math.abs(k-lastW)>40){lastW=k;family()}}}).observe($('view'));let lastW=0;
const cl=s=>Math.min(2.4,Math.max(smin,s)),zoom=(k,x,y)=>{const s=cl(S*k);TX=x-(x-TX)*kx(s)/kx(S);TY=y-(y-TY)*s/S;S=s;draw()};
function fly(s,x,y,now){cancelAnimationFrame(anim);if(now||matchMedia('(prefers-reduced-motion:reduce)').matches){S=s;TX=x;TY=y;return draw()}const a=[S,(w/2-TX)/kx(S),(h/2-TY)/S],b=[s,(w/2-x)/kx(s),(h/2-y)/s],t0=performance.now(),f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/450)),e=1-(1-k)**3;S=a[0]*(b[0]/a[0])**e;const X=a[1]+(b[1]-a[1])*e,Y=a[2]+(b[2]-a[2])*e;TX=w/2-X*kx(S);TY=h/2-Y*S;draw();if(k<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}
const box=(a,m,now)=>{const x0=Math.min(...a.map(p=>p.X)),x1=Math.max(...a.map(p=>p.X))+CW,y0=Math.min(...a.map(p=>p.Y)),y1=Math.max(...a.map(p=>p.Y))+CH,s=cl(Math.min(m,Math.max((w-40)/(x1-x0),y1-y0>H0*.2?1:0),(h-135)/(y1-y0)));fly(s,w/2-(x0+x1)/2*kx(s),(h+4)/2-(y0+y1)/2*s,now)},fit=now=>box(ORD,1,now),flyTo=p=>{if(!w)size();const s=Math.max(S,.75);fly(s,w/2-(p.X+CW/2)*kx(s),h/2-(p.Y+CH/2)*s)};
{const pt=new Map(),loc=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};let mv=0;cv.onpointerdown=e=>{cancelAnimationFrame(anim);cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,loc(e));if(pt.size===1)mv=0};cv.onpointermove=e=>{const o=pt.get(e.pointerId);if(!o)return;const n=loc(e);if(pt.size===1){TX+=n[0]-o[0];TY+=n[1]-o[1];mv+=Math.hypot(n[0]-o[0],n[1]-o[1]);pt.set(e.pointerId,n);draw()}else{const q=()=>{const[a,b]=[...pt.values()];return[Math.hypot(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])/2,(a[1]+b[1])/2]},a=q();pt.set(e.pointerId,n);const b=q();TX+=b[1]-a[1];TY+=b[2]-a[2];mv=99;if(a[0]>5)zoom(b[0]/a[0],b[1],b[2])}};
 cv.onpointerup=cv.onpointercancel=e=>{if(!pt.delete(e.pointerId)||pt.size||mv>6||e.type!=='pointerup')return;const[a,b]=loc(e),x=(a-TX)/kx(S),y=(b-TY)/S,g=Math.max(0,8/S-10);const p=ORD.find(p=>x>=p.X-g&&x<=p.X+CW+g&&y>=p.Y-g&&y<=p.Y+CH+g);p?open(p):sel&&shut()};
 cv.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(anim);zoom(Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.004),...loc(e))},{passive:false});cv.onkeydown=e=>{const m={ArrowLeft:[90,0],ArrowRight:[-90,0],ArrowUp:[0,90],ArrowDown:[0,-90]}[e.key];if(m){TX+=m[0];TY+=m[1];draw();e.preventDefault()}else if(e.key==='+'||e.key==='=')zoom(1.3,w/2,h/2);else if(e.key==='-')zoom(.77,w/2,h/2);else if(e.key==='0')fit()}}
$('zi').onclick=()=>zoom(1.5,w/2,h/2);$('zo').onclick=()=>zoom(.66,w/2,h/2);$('zf').onclick=()=>fit();
// ---- pictures: one column for each generation, Harry at the start, nobody's line crossing another's
const wall=(()=>{const c=$('pv'),x=c.getContext('2d'),KN={'':'Everything',LM:'Portraits',HP:'Houses and places',TS:'Tombs, seals, coins',O:'Objects',N:'Newspapers'},F='"Alegreya Sans","Segoe UI",sans-serif';
let w=0,h=0,S=1,TX=0,TY=0,raf=0,anim=0,N=[],G=[],by=new Map(),B,tall=0,lo=.05,kind='',hot=null,at=null,AT=null,LB=[],moved=0;const im=new Map();
const asp=k=>Math.min(1.6,Math.max(.66,k[5]/k[6])),kk=k=>k[0],on=k=>!kind||kind.includes(k[1]);
function build(){N=[];G=[];LB=[];by=new Map();tall=w<h*.8?1:0;
 // everyone on a line that reaches a picture
 const U=new Set();for(const p of ORD)if(p.pics.length&&p.d>1)for(let q=p;q&&!U.has(q);q=P.get(q.c))U.add(q);
 for(const p of ORD){if(!U.has(p))continue;const n={p,d:p.d,t:[],kids:[],up:by.get(p.c)||null};if(p.d===0)n.W=n.H=n.mh=150;
  else if(!p.pics.length||p.d<2)Object.assign(n,{dot:1,W:18,H:18,mh:18,z:1});
  else{const z=n.z=p.d<3?2.3:p.d<4?1.9:p.d<5?1.6:p.d<7?1.3:1,m=pick0(p)||p.pics[0],a=asp(m),A=104*z,mw=A*Math.sqrt(a),mh=A/Math.sqrt(a),rest=p.pics.filter(k=>k!==m),e=rest.length>4?60:46*z**.5,RW=rest.length?Math.max(mw,rest.length>4?270:130):mw;let rx=0,ry=mh+29*z+3,row=[];n.t.push({k:m,x:(RW-mw)/2,y:0,w:mw,h:mh});const end=()=>{row.forEach(q=>q.x+=(RW-rx+4)/2);row=[];rx=0};
   for(const k of rest){const q={k,h:e,w:e*asp(k)};if(rx&&rx+q.w>RW){end();ry+=e+4}q.x=rx;q.y=ry;rx+=q.w+4;row.push(q);n.t.push(q)}if(row.length){end();ry+=e}n.W=RW;n.H=rest.length?ry:mh+29*z;n.mh=mh}
  n.a0=tall?n.W/2:n.mh/2;n.a1=tall?n.W/2:n.H-n.mh/2;n.up?.kids.push(n);by.set(p.id,n);N.push(n);(G[p.d]??={a:[]}).a.push(n)}
 // where each generation stands
 let u=0;G.forEach((g,i)=>{g.t=Math.max(...g.a.map(n=>tall?n.H:n.W),i<2?120:tall?100:132);g.u0=u;g.u=u+g.t/2;u+=g.t+(tall?74:i<7?84:58)});
 // the order is fixed by the tree; slide each generation along to sit level with its children and parents
 const gap=(a,b)=>(a.dot&&b.dot?6:tall?22:16)+(a.p.b!==b.p.b?46:0);G.forEach(g=>{let v=0;g.a.forEach((n,i)=>{if(i)v+=g.a[i-1].a1+gap(g.a[i-1],n)+n.a0;n.o=v});g.a.forEach(n=>n.v=n.o-v/2)});
 const settle=(g,T)=>{const s=[];g.a.forEach(n=>{const r=T(n);let b={s:(r[0]-n.o)*r[1],w:r[1],c:1};while(s.length&&s.at(-1).s/s.at(-1).w>b.s/b.w){const q=s.pop();b={s:b.s+q.s,w:b.w+q.w,c:b.c+q.c}}s.push(b)});let i=0;s.forEach(b=>{for(let k=0;k<b.c;k++,i++)g.a[i].v=g.a[i].o+b.s/b.w})};
 const mean=n=>{let s=0,q=0;n.kids.forEach(k=>{const m=k.dot?1:3;s+=k.v*m;q+=m});return[s,q]};
 for(let r=0;r<160;r++){const f=r%2?G:[...G].reverse();f.forEach(g=>settle(g,n=>{const[s,q]=mean(n),a=n.up?2.2:0,z=.02;return[(s+(n.up?n.up.v*a:0))/(q+a+z),(q+a+z)*(n.dot?1:2)]}))}
 if(!tall){const H=Math.max(...N.map(n=>n.v+n.a1))-Math.min(...N.map(n=>n.v-n.a0)),wide=H*(w-24)/Math.max(120,h-TOP-HT-24),e=Math.min(230,(wide-u+58)/(G.length-1));if(e>0)G.forEach((g,i)=>{g.u+=i*e;g.u0+=i*e})}
 N.forEach(n=>{const g=G[n.d];if(tall){n.x=n.v;n.y=n.d?g.u0+n.mh/2+(n.dot?g.t*.3:0):g.u}else{n.x=g.u;n.y=n.v}});
 // x, y is the middle of the main picture
 B=[1e9,1e9,-1e9,-1e9];N.forEach(n=>{B[0]=Math.min(B[0],n.x-n.W/2);B[1]=Math.min(B[1],n.y-n.mh/2);B[2]=Math.max(B[2],n.x+n.W/2);B[3]=Math.max(B[3],n.y-n.mh/2+n.H)});
 // what to call each generation, and roughly when
 const Y={};for(const p of ORD){const m=/\b(\d{3,4})\b/.exec(p.x||'');if(m&&+m[1]>650&&+m[1]<2020)(Y[p.d]??=[]).push(+m[1])}
 G.forEach((g,i)=>{const y=(Y[i]||[]).sort((a,b)=>a-b);g.y=i>2&&y.length?Math.round(y[y.length>>1]/10)*10:0;g.n=i<1?'':i<2?'Parents':i<3?'Grandparents':i<4?'Great-grandparents':`${i-2}x great-grandparents`;g.s=i<2?'':i<3?'Grand':i<4?'Great':`${i-2}x great`;g.m=i<2?'':i<3?'':i<4?'1x':`${i-2}x`});
 const lab=(i,t,big)=>{const n=by.get(i);if(!n)return;let m=0;const f=q=>{if(!q.dot)m++;q.kids.forEach(f)};f(n);if(big||m>3)LB.push({n,t,m:big?1e4:m,big})};BR.forEach(b=>lab(b[1],b[0],1));META.fam.forEach(f=>BR.some(b=>b[0].includes(f[1]))||lab(f[0],f[1],0));LB.sort((a,b)=>b.m-a.m)}
const full=(k,small)=>{const id=k[0]+(small?'~':'');let o=im.get(id);if(!o){o=new Image();o.onload=()=>{o.ok=1;draw()};im.set(id,o);src(o,k,small)}else{im.delete(id);im.set(id,o)}if(im.size>140)im.delete(im.keys().next().value);return o};
const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})};
const M2=new Map(),wrap2=(t,W,z)=>{const f=11.5*z,k=t+'|'+W+z;if(M2.has(k))return M2.get(k);x.font=`700 ${f}px ${F}`;const o=[];let c='';for(const v of t.split(' ')){const n=c?c+' '+v:v;if(c&&x.measureText(n).width>W){o.push(c);c=v}else c=n}o.push(c);if(o.length>2){o[1]+='…';o.length=2}M2.set(k,o);return o};
const HT=44,HL=86,TOP=66;
function paint(){if(!w||!N.length)return;const D=Math.min(devicePixelRatio||1,2),X=v=>v*S+TX,Y=v=>v*S+TY,L=new Set();for(let n=hot||at;n;n=n.up)L.add(n);const dim=!!at&&!hot&&L.size>0;x.setTransform(D,0,0,D,0,0);x.globalAlpha=1;x.fillStyle=C.bg;x.fillRect(0,0,w,h);
 // a pale band behind every second generation
 x.fillStyle=C.ink;x.globalAlpha=.045;G.forEach((g,i)=>{if(i%2)return;const b=(i<G.length-1?G[i+1].u0-(g.u0+g.t):60)/2,a=(i?g.u0-(G[i-1].u0+G[i-1].t):60)/2;tall?x.fillRect(0,Y(g.u0-a),w,(g.t+a+b)*S):x.fillRect(X(g.u0-a),0,(g.t+a+b)*S,h)});
 // lines
 for(const pass of[0,1])for(const n of N){const u=n.up;if(!u||L.has(n)!==!!pass)continue;let a,b,e,f;if(tall){a=X(u.x);b=u.dot||!u.d?Y(u.y+u.mh/2*(u.dot?0:1)):Y(u.y-u.mh/2+u.H);e=X(n.x);f=Y(n.y-(n.dot?0:n.mh/2))}else{a=X(u.x+(u.dot?0:u.d?u.t[0].w/2:75));b=Y(u.y);e=X(n.x-(n.dot?0:n.t[0].w/2));f=Y(n.y)}if(Math.max(a,e)<0||Math.min(a,e)>w||Math.max(b,f)<0||Math.min(b,f)>h)continue;x.strokeStyle=n.p.b==null?C.soft:C.br[n.p.b];x.globalAlpha=pass?1:kind?.2:dim?.28:.75;x.lineWidth=pass?Math.max(2.6,5*S):Math.max(.9,2.6*S);x.beginPath();x.moveTo(a,b);if(tall){const m=(b+f)/2;x.bezierCurveTo(a,m,e,m,e,f)}else{const m=(a+e)/2;x.bezierCurveTo(m,b,m,f,e,f)}x.stroke()}
 // people
 for(const n of N){if(!n.d)continue;const x0=X(n.x-n.W/2),y0=Y(n.y-n.mh/2);if(x0>w+80||y0>h+20||x0+n.W*S<-80||y0+n.H*S<-20)continue;const base=dim&&!L.has(n)?.5:1,c0=n.p.k?'#e3ac12':n.p.b==null?C.soft:C.br[n.p.b],hh=n===hot||n===at;
  if(n.dot){const r=Math.max(hh?4:L.has(n)?2.6:1.5,4.2*S);x.globalAlpha=kind?.25:base;if(S>.72){x.font=`500 ${11*S}px ${F}`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=5*S;x.strokeStyle=C.bg;const g=n.p.n.replace(/\s*\(.*?\)/g,''),mw=(tall?120:G[n.d].t+8)*S;x.strokeText(g,X(n.x),Y(n.y),mw);x.fillStyle=C.ink;x.fillText(g,X(n.x),Y(n.y),mw)}else{x.beginPath();x.arc(X(n.x),Y(n.y),r,0,7);x.fillStyle=n.p.s==='d'?c0:C.bg;x.fill();x.lineWidth=Math.max(1,1.6*S);x.strokeStyle=c0;x.stroke()}continue}
  let any=0;for(const q of n.t){const a=x0+q.x*S,b=y0+q.y*S,e=q.w*S,f=q.h*S,m=on(q.k);any|=m;if(a>w||b>h||a+e<0||b+f<0)continue;x.globalAlpha=1;x.fillStyle=C.bg;x.fillRect(a,b,e,f);x.globalAlpha=m?base:.08;const i=AT&&AT.i[kk(q.k)];let o=null;if(Math.max(e,f)*D>110||i==null)o=full(q.k,Math.max(e,f)*D<340);x.fillStyle=n.p.b==null?C.bg:C.tint[n.p.b];x.fillRect(a,b,e,f);const A=asp(q.k);
   if(o&&o.ok){const iw=o.naturalWidth,ih=o.naturalHeight;let cw=iw,ch=ih,sx=0,sy=0;if(iw/ih>A){cw=ih*A;sx=(iw-cw)/2}else{ch=iw/A;sy=(ih-ch)*(q.k[1]==='N'?0:.15)}x.imageSmoothingQuality='high';x.drawImage(o,sx,sy,cw,ch,a,b,e,f)}
   else if(i!=null&&AT.img.complete&&AT.img.naturalWidth){const z=AT.c;x.drawImage(AT.img,(i%AT.n)*z+.5,Math.floor(i/AT.n)*z+.5,(A>=1?z:Math.round(z*A))-1,(A>=1?Math.round(z/A):z)-1,a,b,e,f)}
   x.lineWidth=hh?Math.min(4,Math.max(2.5,4*S)):Math.max(.6,2.2*S);x.strokeStyle=hh?C.ink:c0;x.strokeRect(a,b,e,f)}if(n.p.life&&!kind){x.globalAlpha=1;x.strokeStyle=C.ink;x.lineWidth=Math.max(2.5,5*S);const g=5*S+1;x.strokeRect(x0+n.t[0].x*S-g,y0-g,n.t[0].w*S+2*g,n.t[0].h*S+2*g)}
  const fs=11.5*n.z*S;if(fs>=7.5){const ls=wrap2(n.p.n.replace(/\s*\(.*?\)/g,''),Math.max(n.W,128)+6,n.z);x.font=`700 ${fs}px ${F}`;x.textAlign='center';x.textBaseline='alphabetic';x.lineJoin='round';x.lineWidth=Math.max(4,5*S);x.strokeStyle=C.bg;const at2=(l,j,f)=>x[f](l,x0+n.W*S/2,y0+(n.mh+(j+1)*12*n.z+1)*S);x.globalAlpha=1;ls.forEach((l,j)=>at2(l,j,'strokeText'));x.globalAlpha=any?base:.14;x.fillStyle=C.ink;ls.forEach((l,j)=>at2(l,j,'fillText'))}}
 x.globalAlpha=1;{const R=75*S,q=N[0],r=Math.max(15,R);x.beginPath();x.arc(X(q.x),Y(q.y),r,0,7);x.fillStyle=C.ink;x.fill();x.fillStyle=C.bg;x.textAlign='center';x.textBaseline='middle';x.font=`700 ${r*.62}px Alegreya,Georgia,serif`;x.fillText('Harry',X(q.x),Y(q.y)+1)}
 // name under the pointer, when it is too small to read
 if(hot&&hot.d&&(hot.dot?S<=.72:11.5*hot.z*S<9)){const t=hot.p.n+(hot.p.x?', '+hot.p.x:'');x.font=`700 15px ${F}`;const tw=Math.min(w-20,x.measureText(t).width+20),a=Math.min(w-tw-6,Math.max(6,X(hot.x)-tw/2)),b=Math.max(TOP+HT+4,Y(hot.y-hot.mh/2)-34);x.fillStyle=C.ink;x.beginPath();x.roundRect(a,b,tw,28,6);x.fill();x.fillStyle=C.bg;x.textAlign='left';x.textBaseline='middle';x.fillText(t,a+10,b+15,tw-20)}
 // family names, while faces are small
 if(S<.5&&!kind&&!hot){const U=[];x.textAlign='center';x.textBaseline='middle';for(const l of LB){if(!l.big&&(S<lo*1.6||l.m*S<1.1))continue;const f=l.big?15:13;x.font=`${l.big?800:700} ${f}px ${F}`;const tw=x.measureText(l.t).width+12,a=Math.max(tw/2+4+(tall?HL:0),X(l.n.x)),b0=Y(l.n.y-l.n.mh/2)-f*.8;if(X(l.n.x)<-tw||a>w+tw||b0<TOP+(tall?0:HT)||b0>h+20)continue;let q,b;for(b of[b0,Y(l.n.y+l.n.mh/2)+f*.9]){q=[a-tw/2,b-f*.7,a+tw/2,b+f*.7];if(!U.some(u=>q[0]<u[2]&&q[2]>u[0]&&q[1]<u[3]&&q[3]>u[1]))break;q=null}if(!q)continue;U.push(q);x.fillStyle=l.n.p.b==null?C.ink:C.br[l.n.p.b];x.beginPath();x.roundRect(q[0],q[1],tw,f*1.4,4);x.fill();x.fillStyle=C.bg;x.fillText(l.t,a,b+1)}}
 // the generations, always in view
 x.fillStyle=C.bg;tall?x.fillRect(0,TOP-4,HL,h):x.fillRect(0,0,w,TOP+HT);x.globalAlpha=1;x.strokeStyle=C.soft;x.lineWidth=.6;x.beginPath();tall?(x.moveTo(HL,TOP-4),x.lineTo(HL,h)):(x.moveTo(0,TOP+HT),x.lineTo(w,TOP+HT));x.stroke();x.fillStyle=C.ink;x.textBaseline='middle';let last=-99;
 G.forEach((g,i)=>{if(!i)return;if(tall){const y=Y(i<2?g.u:g.u0+Math.min(g.t/2,Math.max(16/S,40)));if(y<TOP+8||y>h||y-last<31)return;last=y;x.textAlign='left';x.font=`700 14px ${F}`;x.fillText(i<2?'Parents':g.s,8,y-(g.y?7:0),HL-12);if(g.y){x.font=`400 13px ${F}`;x.fillText('about '+g.y,8,y+9,HL-12)}}
  else{const a=X(g.u),cw=((i<G.length-1?G[i+1].u0:g.u0+g.t+58)-g.u0)*S;if(a<-60||a>w+60)return;const z=cw<36?12:14,k=Math.ceil(25/cw);if(i>3&&i%k)return;x.textAlign='center';x.font=`700 ${z}px ${F}`;const m=cw*k-3,t=[g.n,g.n.replace('-grandparents',''),g.s,g.m].find(t=>x.measureText(t).width<m)||'';if(t)x.fillText(t,a,TOP+(g.y?12:20));if(g.y){x.font=`400 ${z>12?13:11}px ${F}`;const q=['about '+g.y,''+g.y].find(t=>x.measureText(t).width<m+(k>1?0:3.5));if(q)x.fillText(q,a,TOP+30)}}})}
const cl=s=>Math.min(6,Math.max(lo*.8,s)),zoom=(k,a,b)=>{const s=cl(S*k);TX=a-(a-TX)*s/S;TY=b-(b-TY)*s/S;S=s;draw()};
function fly(s,X,Y,now){cancelAnimationFrame(anim);if(now||matchMedia('(prefers-reduced-motion:reduce)').matches){S=s;TX=w/2-X*s;TY=h/2-Y*s;return draw()}const a=[S,(w/2-TX)/S,(h/2-TY)/S],t0=performance.now(),T=Math.min(1100,420+Math.hypot(X-a[1],Y-a[2])*Math.min(S,s)/w*260),f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/T)),e=k<.5?4*k**3:1-(2-2*k)**3/2,z=a[0]*(s/a[0])**e,r=Math.abs(s/a[0]-1)<1e-4?e:(1/a[0]-1/z)/(1/a[0]-1/s);S=z;TX=w/2-(a[1]+(X-a[1])*r)*z;TY=h/2-(a[2]+(Y-a[2])*r)*z;draw();if(k<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}
const pad=()=>tall?[HL,TOP]:[0,TOP+HT],frame=(b,m,now)=>{const[l,t]=pad(),s=cl(Math.min(m,(w-l-20)/(b[2]-b[0]),(h-t-24)/(b[3]-b[1])));fly(s,(b[0]+b[2])/2-l/2/s,(b[1]+b[3])/2-t/2/s,now)},rect=(a,p=0)=>[Math.min(...a.map(n=>n.x-n.W/2))-p,Math.min(...a.map(n=>n.y-n.mh/2))-p,Math.max(...a.map(n=>n.x+n.W/2))+p,Math.max(...a.map(n=>n.y-n.mh/2+n.H))+p];
const all=now=>{at=hot=null;frame(B,1,now)},near=(n,now)=>{at=n;hot=null;frame(rect([n],n.dot?160:Math.max(n.W,n.H)*.25),n.dot?1.5:3,now)};
function hit(a,b){const[l,t]=pad();if(a<l||b<t)return null;const X=(a-TX)/S,Y=(b-TY)/S,g=Math.max(3,8/S);let z=null,zd=1e9;for(const n of N){if(!n.d)continue;const u=X-(n.x-n.W/2),v=Y-(n.y-n.mh/2);if(u<-g||v<-g||u>n.W+g||v>n.H+g)continue;for(const q of n.t)if(u>=q.x-2&&v>=q.y-2&&u<=q.x+q.w+2&&v<=q.y+q.h+2)return{n,q};const d=Math.hypot(X-n.x,Y-n.y);if(d<zd){zd=d;z={n}}}return z}
function tap(a,b){const o=hit(a,b);if(!o){at=hot=null;draw();return}if(o.n.dot){at=o.n;draw();return open(o.n.p)}if(o.n.t[0].h*S<Math.min(150,h*.24)&&at!==o.n){if(innerWidth<=820)return near(o.n)}else at=o.n;seen=o.q?o.q.k:null;draw();open(o.n.p)}
function size(){const r=c.getBoundingClientRect();if(!r.width)return;const a=!w,ow=w,oh=h;w=r.width;h=r.height;const D=Math.min(devicePixelRatio||1,2);c.width=w*D;c.height=h*D;const turn=N.length&&a===false&&tall!==(w<h*.8?1:0)&&innerWidth>820===innerWidth>innerHeight;if(!N.length||turn)build();const[l,t]=pad();lo=Math.min((w-l-20)/(B[2]-B[0]),(h-t-24)/(B[3]-B[1]));if(a||turn){sel&&by.has(sel.id)?near(by.get(sel.id),1):tall?(()=>{const s=(w-HL-20)/(B[2]-B[0]);fly(s,(B[0]+B[2])/2-HL/2/s,B[1]+(h/2-TOP-14)/s,1)})():all(1)}else{TX+=(w-ow)/2;TY+=(h-oh)/2;draw()}}
function init(){const b=$('pbar');Object.entries(KN).forEach(([k,t])=>{const e=el('button',t);e.ariaPressed=String(!k);e.onclick=()=>{kind=k;b.querySelectorAll('[aria-pressed]').forEach(q=>q.ariaPressed=String(q===e));at=hot=null;all()};b.append(e)});const g=el('select',null,{ariaLabel:'Go to a family'});g.append(el('option','Go to a family…',{value:''}));BR.forEach((q,i)=>g.append(el('option',q[0],{value:i})));g.onchange=()=>{if(g.value==='')return;const m=N.filter(n=>!n.dot&&n.p.b===+g.value),q=m.filter(n=>n.d<12);at=hot=null;if(m.length)frame(rect(q.length?q:m,30),1.4);g.value=''};b.append(g);
 const pt=new Map(),loc=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 c.onpointerdown=e=>{cancelAnimationFrame(anim);c.setPointerCapture(e.pointerId);pt.set(e.pointerId,loc(e));if(pt.size===1)moved=0};
 c.onpointermove=e=>{const o=pt.get(e.pointerId),n=loc(e);if(!o){if(e.pointerType==='mouse'){const q=hit(...n),z=q&&q.n||null;c.style.cursor=z?'pointer':'grab';if(z!==hot){hot=z;draw()}}return}if(pt.size===1){TX+=n[0]-o[0];TY+=n[1]-o[1];moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);pt.set(e.pointerId,n);draw()}else{const q=()=>{const[a,b]=[...pt.values()];return[Math.hypot(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])/2,(a[1]+b[1])/2]},a=q();pt.set(e.pointerId,n);const b=q();TX+=b[1]-a[1];TY+=b[2]-a[2];moved=99;if(a[0]>5)zoom(b[0]/a[0],b[1],b[2])}};
 c.onpointerup=c.onpointercancel=e=>pt.delete(e.pointerId);c.onclick=e=>{if(moved<=6)tap(...loc(e))};c.onpointerleave=()=>{if(hot){hot=null;draw()}};
 c.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(anim);zoom(Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.0045),...loc(e))},{passive:false});
 c.onkeydown=e=>{const m={ArrowLeft:[90,0],ArrowRight:[-90,0],ArrowUp:[0,90],ArrowDown:[0,-90]}[e.key];if(m){TX+=m[0];TY+=m[1];draw();e.preventDefault()}else if(e.key==='+'||e.key==='=')zoom(1.3,w/2,h/2);else if(e.key==='-')zoom(.77,w/2,h/2);else if(e.key==='0')all();else if(e.key==='Enter'&&at)open(at.p)};
 $('wi').onclick=()=>zoom(1.6,w/2,h/2);$('wo').onclick=()=>zoom(.62,w/2,h/2);$('wf').onclick=()=>all()}
let did=0,got=0;const pre=()=>{if(got)return;got=1;Promise.all([get('atlas'),ready]).then(([t])=>{t={...t,img:SOLO?'data:image/webp;base64,'+$('d-atl').textContent:`t/_all.webp?v=${VER.atl}`};const i=new Image();i.onload=()=>{AT={...t,img:i};draw()};i.onerror=()=>{AT={i:{},img:i};draw()};i.src=t.img}).catch(()=>{AT={i:{},img:new Image()};draw()});};const small=c=>{const k=c.k,z=c.getContext('2d'),W=c.width,H=c.height,put=(o,sx,sy,sw,sh)=>{const a=Math.max(W/sw,H/sh),cw=W/a,ch=H/a;z.drawImage(o,sx+(sw-cw)/2,sy+(sh-ch)*(k[1]==='L'?.15:.5),cw,ch,0,0,W,H)};const o=new Image();o.onload=()=>put(o,0,0,o.naturalWidth,o.naturalHeight);src(o,k,1)};
return{pre,small,show(){pre();if(!did){did=1;init()}size();if(w&&sel&&by.has(sel.id)&&at!==by.get(sel.id))near(by.get(sel.id))},size,draw,has:p=>p.d>1&&(by.size?by.has(p.id):p.pics.length>0),go:p=>{const n=by.get(p.id);if(n&&at!==n)near(n)}}})();
// ---- moving between views
const SEC={family:'fam',lives:'liv',whole:'all',people:'ppl',pictures:'pic',records:'rec',about:'abt'};
function show(v,quiet){view=v;for(const[k,i]of Object.entries(SEC))$(i).hidden=k!==v;$('trail').hidden=v!=='family';document.querySelectorAll('nav button').forEach(b=>b.ariaPressed=String(b.dataset.v===v));if(v==='records'||v==='about'||v==='lives'){if(!quiet){$('who').hidden=true;if(v==='lives')sel=null}}
 if(v==='family'){trail();family()}else if(v==='lives'){lives()}else if(v==='whole'){size();if(sel){path=new Set(line(sel).map(q=>q.id));flyTo(sel)}else draw()}else if(v==='people')people();else if(v==='pictures')wall.show();else if(v==='records'&&!quiet)library(cur||'tree');else if(v==='about')about();
 if(sel&&!$('who').hidden)person(sel,1)}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{const v=b.dataset.v,tree=v!=='records'&&v!=='about'&&v!=='lives';if(innerWidth<=820)$('who').hidden=true;else if(sel&&tree)$('who').hidden=false;if(v==='family'&&sel)settle(sel);show(v);hash()});
$('q').oninput=()=>{const q=plain($('q').value.trim()),o=$('hits');o.replaceChildren();if(q.length<2){o.hidden=true;return}const ws=q.split(/\s+/),all=[...P.values()].filter(p=>p.d!==1),a=all.filter(p=>ws.every(x=>p.f.includes(x))).sort((x,y)=>(plain(y.n).startsWith(q)-plain(x.n).startsWith(q))||!!y.life-!!x.life||x.d-y.d).slice(0,30),had=new Set(a);
 const put=(p,extra)=>{const b=el('button',p.n,{className:'li'});b.style.setProperty('--c',col(p));b.append(el('small',[p.x,rel(p)].filter(Boolean).join('. ')));if(p.life)b.append(badge());if(extra)b.append(extra);b.onclick=()=>{o.hidden=true;$('q').value='';if(view==='records'||view==='about'||view==='lives'||view==='pictures'&&!wall.has(p))show('family');open(p)};o.append(b)};a.forEach(p=>put(p));
 if(q.length>2){if(!all4){const now=$('q').value;o.append(el('p','Looking through the stories…',{style:'margin:0;padding:10px'}));o.hidden=false;loadAll().then(()=>{if($('q').value===now&&!o.hidden)$('q').oninput()}).catch(()=>{});return}const s=all.filter(p=>p.t&&!had.has(p)&&ws.every(x=>p.q.includes(x)||p.f.includes(x))&&ws.some(x=>p.q.includes(x))).sort((x,y)=>y.q.includes(q)-x.q.includes(q)||x.d-y.d);if(s.length){o.append(el('h4',s.length===1?'In 1 story':`In ${s.length} stories`));s.slice(0,40).forEach(p=>{const w=p.q.includes(q)?q:ws.find(x=>p.q.includes(x)),i=p.q.indexOf(w),e=el('small');let j=Math.max(0,i-45);if(j)j=p.t.indexOf(' ',j)+1;e.append(j?'… ':'');rich(p.t.slice(j,i+w.length+70),e,w);e.append('…');put(p,e)});if(s.length>40)o.append(el('p','Add a word to narrow it.',{style:'margin:0;padding:10px'}))}}
 if(!o.childNodes.length)o.append(el('p','Nobody by that name, and no story with that in it.',{style:'margin:0;padding:10px'}));o.hidden=false;o.scrollTop=0};
$('q').onkeydown=e=>{if(e.key==='Enter')$('hits').querySelector('button')?.click()};
addEventListener('pointerdown',e=>{if(!$('find').contains(e.target))$('hits').hidden=true});addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('big').open){if(!$('hits').hidden)$('hits').hidden=true;else if(!$('who').hidden)shut()}});
const route=()=>{const h=location.hash.slice(1);if(h===own)return;const m=/^p-(\d+)(?:-(\w+))?$/.exec(h),p=m&&P.get(+m[1]);still=true;try{if($('big').open)$('big').close();if(p){const v=SEC[m[2]]?m[2]:'family';if(v==='family')focus=p.up.length?p:P.get(p.c)||p;sel=p;$('who').hidden=true;if(view!==v)show(v);open(p)}else{const v=SEC[h]?h:h===''&&own?'family':'';if(v){sel=null;path=new Set();$('who').hidden=true;show(v)}}own=h}finally{still=false}};addEventListener('hashchange',route);addEventListener('popstate',route);
get('tree').then(m=>{META=m;m.people.forEach(r=>P.set(r[0],{id:r[0],n:r[1],x:r[2],s:r[3],g:r[4],c:r[5],up:[],t:'',q:'',w:0,sn:'',pics:[],pk:-1}));
 m.st.forEach(([i,sh,w,sn,pk,pics,life])=>{const p=P.get(i);if(!p)return;Object.assign(p,{sh,w,sn,pk,life});p.pics=pics.map(k=>[k[0],k[1],'','','',k[2],k[3],k[4]])});
 m.kings.forEach(i=>{if(P.has(i))P.get(i).k=1});P.forEach(p=>{p.f=plain(p.n+' '+p.x);P.get(p.c)?.up.push(p)});
 const go=(p,d)=>{p.d=d;ORD.push(p);p.up.sort((x,y)=>(x.g==='F')-(y.g==='F'));p.far=0;p.up.forEach(q=>{go(q,d+1);p.far+=1+q.far})};go(P.get(0),0);BR.forEach((x,i)=>{const f=p=>{p.b=i;p.up.forEach(f)};if(P.has(x[1]))f(P.get(x[1]))});
 LIFE=ORD.filter(p=>p.life).sort((a,b)=>a.d-b.d);
 LANDS=[...LIFE.map(p=>[p,p.n,2]),...BR.map(x=>[P.get(x[1]),x[0],0]),...m.kings.slice(0,16).map(i=>[P.get(i),P.get(i)?.n.replace('King ',''),1]),...m.fam.map(([i,t])=>[P.get(i),t,1])].filter(x=>x[0]);
 const j=$('jump');BR.forEach((x,i)=>{const b=el('button',x[0]);b.style.setProperty('--c',`var(--b${i})`);b.onclick=()=>box(ORD.filter(p=>p.b===i&&p.d<11),1);j.append(b)});
 theme();focus=P.get(0);own='';show('family');route()}).catch(e=>{console.error(e);$('load').textContent=SOLO&&!window.DecompressionStream?'This copy needs a newer browser. Open it in an up-to-date Chrome, Safari, Edge or Firefox.':'The tree could not be loaded. Reload the page to try again.'});
}