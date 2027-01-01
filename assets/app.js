(()=>{'use strict';
const D=window.D,TU=window.TU||{},LOCAL=location.protocol==='file:';
const C=Object.fromEntries(D.cards.map(c=>[c.no,c]));
const main=document.getElementById('main'),live=document.getElementById('live');
let off=[];                                   // 换页时要停的东西
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const HAN=/[\u3400-\u9fff\u{20000}-\u{323af}]/u;

/* 造元素：h('div.card',{},...) 。文字一律走 textContent */
function h(tag,at,...kids){
 const [t,...cls]=tag.split('.'),e=document.createElement(t||'div');
 if(cls.length)e.className=cls.join(' ');
 for(const [k,v] of Object.entries(at||{})){
  if(v==null||v===false)continue;
  if(k.startsWith('on'))e.addEventListener(k.slice(2),v);
  else if(k==='style')e.style.cssText=v; else if(k==='value')e.value=v; else e.setAttribute(k,v===true?'':v)}
 for(const k of kids.flat(9))if(k!=null&&k!==false)e.append(k);
 return e}
const later=(f,ms)=>{const t=setTimeout(f,ms);off.push(()=>clearTimeout(t));return t};
const tell=s=>{live.textContent='';setTimeout(()=>live.textContent=s,30)};

/* 图：网上按 tu/list.js；本机打开时直接看旁边的“图”文件夹。没有就留空位 */
const SI=D.si,HJ=SI.home;
const seen={},REDO={A3:4,A5:2,A7:2,A9:2,A14:2,A15:2,B3:2,B16:2},SKIP=new Set(['B18_3','B103','B114']); /* 等重画的：号数不到就先留空位 */
function find(no){
 return seen[no]||(seen[no]=new Promise(ok=>{
  const list=TU[no]?['tu/'+TU[no]]:LOCAL?[6,5,4,3,2].filter(n=>!SKIP.has(no+'_'+n)).map(n=>`../图/${no}_${n}.png`).concat(REDO[no]?[]:['png','jpg','jpeg','webp'].map(x=>'../图/'+no+'.'+x),no==='街口'?['../图/试画/甲.png']:[]):[];
  const go=()=>{const u=list.shift();if(!u)return ok(null);const i=new Image;i.onload=()=>ok(u);i.onerror=go;i.src=u};go()}))}
const clean=s=>s.replace(/[：，。]$/,'');
/* 单张图也有深浅：鼠标移到哪边，或者手指划过，近处远处错开一点点。没有深浅图、系统关了动态、机器画不了，都是原来那张平的 */
const QIAN=new Set(D.shen||[]);let qianku=null;
const xiangsu=im=>{const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);return{w:c.width,h:c.height,b:x.getImageData(0,0,c.width,c.height).data}};
function qianjing(box,img,no){
 if(!QIAN.has(no)||LOCAL||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const zai=u=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=u}); /* 另取一份来画：页上那一张是边看边解的，苹果上取出来会是空的 */
 Promise.all([zai(img.src),zai('shen/'+no+'.webp')]).then(pair=>{if(!box.isConnected)return;
  try{if(!qianku){const cv=h('canvas.qian',{'aria-hidden':'true'}),gl=cv.getContext('webgl',{antialias:false});if(!gl)return;
   const P=gl.createProgram(),c=(k,x)=>{const o=gl.createShader(k);gl.shaderSource(o,x);gl.compileShader(o);gl.attachShader(P,o)};
   c(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5;gl_Position=vec4(a,0.,1.);}');
   c(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec2 vis,off;uniform float z;
vec2 at(float d){return .5+v*vis*(1.-z)+off*(d-.45);}
void main(){float a=1.,lo=0.,hi=1.;for(int i=0;i<20;i++){a-=.05;if(texture2D(B,at(a)).r>=a){lo=a;hi=a+.05;break;}}
for(int i=0;i<4;i++){float m=(lo+hi)*.5;if(texture2D(B,at(m)).r>=m)lo=m;else hi=m;}gl_FragColor=vec4(texture2D(A,at(lo)).rgb,1.);}`);
   gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return;gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   const l=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
   const U=Object.fromEntries(['A','B','vis','off','z'].map(k=>[k,gl.getUniformLocation(P,k)]));gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);
   const T=[0,1].map(i=>{const o=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,o);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);return i});
   cv.addEventListener('webglcontextlost',()=>{cv.remove();qianku=null});qianku={cv,gl,U,T}}
  const {cv,gl,U}=qianku,F=pair.map(xiangsu);if(F.some(f=>!f.b[3]||!f.b[f.b.length-1])){cv.remove();qianku=null;return}F.forEach((f,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,f.w,f.h,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(f.b.buffer))});
  /* 自检：平着画一遍，跟原图逐点比，差得多就不用 */
  cv.width=320;cv.height=180;gl.viewport(0,0,320,180);gl.uniform2f(U.vis,1,1);gl.uniform2f(U.off,0,0);gl.uniform1f(U.z,0);gl.drawArrays(gl.TRIANGLES,0,3);
  {const c=document.createElement('canvas');c.width=320;c.height=180;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(cv,0,0);const q=x.getImageData(0,0,320,180).data,f=F[0];let s=0,n=0;
   for(let Y=6;Y<180;Y+=8)for(let X=6;X<320;X+=14){const u=(X+.5)/320*f.w-.5,v=(Y+.5)/180*f.h-.5,a=u|0,b=v|0,p=u-a,r=v-b;for(let e=0;e<3;e++){const g=(x,y)=>f.b[(Math.min(f.h-1,y)*f.w+Math.min(f.w-1,x))*4+e];s+=Math.abs(q[(Y*320+X)*4+e]-((g(a,b)*(1-p)+g(a+1,b)*p)*(1-r)+(g(a,b+1)*(1-p)+g(a+1,b+1)*p)*r));n++}}
   window.CHA=s/n;if(s/n>14){QIAN.clear();cv.remove();qianku=null;return}}
  const now=[0,0,0],to=[0,0,0];let raf=0;
  const hua=()=>{raf=0;if(!cv.isConnected||cv.parentNode!==box)return;const w=box.clientWidth,g=box.clientHeight,r=Math.min(devicePixelRatio||1,1.5),W=Math.ceil(w*r/64)*64,H=Math.round(g*W/w);if(!W||!H)return;
   if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;gl.viewport(0,0,W,H)}
   const ia=img.naturalWidth/img.naturalHeight,b=W/H;now.forEach((x,i)=>now[i]+=(to[i]-x)*.09);
   gl.uniform2f(U.vis,b>ia?1:b/ia,b>ia?ia/b:1);gl.uniform2f(U.off,now[0]*.032,now[1]*.024);gl.uniform1f(U.z,now[2]*.034);gl.drawArrays(gl.TRIANGLES,0,3);
   if(now.some((x,i)=>Math.abs(x-to[i])>.002))raf=requestAnimationFrame(hua);else if(!to[2])cv.style.opacity=0};
  const dong=e=>{const q=box.getBoundingClientRect();to[0]=Math.max(-1,Math.min(1,(e.clientX-q.left)/q.width*2-1));to[1]=Math.max(-1,Math.min(1,(e.clientY-q.top)/q.height*2-1));to[2]=1;cv.style.opacity=1;raf||(raf=requestAnimationFrame(hua))},
   ping=()=>{to.fill(0);raf||(raf=requestAnimationFrame(hua))};
  cv.style.opacity=0;img.after(cv);box.addEventListener('pointermove',dong);for(const k of ['pointerleave','pointercancel','pointerup'])box.addEventListener(k,e=>(k!=='pointerup'||e.pointerType!=='mouse')&&ping())
  }catch(e){}}).catch(()=>0)}
function pic(c,ar,eager){
 const q=c.big||c.n,n=[...q].length,box=h('div.pic.c-'+c.c,{style:ar?`--ar:${ar}`:''},
  h('div.slot',{},h('i',{'aria-hidden':'true'},'＊'),h('q',{class:n>16?'s':n>8?'m':''},segs(q))),h('div.slot',{style:'display:block;padding:0'},h('small',{},'图还在画')));
 if(HJ[c.no]){box.classList.add('hua');box.replaceChildren(WO.draw(HJ[c.no].length>2?(c.no==='B38'?['狗','马','牛']:['鸡','熊']):HJ[c.no],c.alt))} /* 图没到，先用自己画的 */
 find(c.no).then(u=>{if(u)box.replaceChildren(h('img',{src:u,alt:c.alt,loading:eager?null:'lazy',decoding:'async'}));
  if(u&&eager)qianjing(box,box.firstChild,c.no);
  if(u&&eager&&c.no==='B16'){const l=floor();box.append(l);l.go(7)}
  if(u&&eager&&c.no==='B43')box.append(mkYan().el);if(u&&eager&&c.no==='B46')box.append(PING());if(u&&XIE[c.no])box.append(XIE[c.no]())}); /* 新图里那片光是空的，数字投进去 */
 return box}
const segs=s=>(s.match(/[^，。？！]+[，。？！”]*/g)||[s]).map(t=>h('span.seg',{},t));
const ratio=c=>c.r.replace(':','/');

/* 对话 */
function said(t){if(t.includes('𬽥')){const [a,b]=t.split('𬽥');return [...said(a),h('span.zz',{role:'img','aria-label':'单人旁，右边一个下'},h('i',{},'亻'),h('i',{},'下')),...said(b)]}const o=[];let r=/（[^）]*）/g,i=0,m;while(m=r.exec(t)){if(m.index>i)o.push(t.slice(i,m.index));o.push(h('em',{},m[0]));i=m.index+m[0].length}if(i<t.length)o.push(t.slice(i));return o}
function one(b,first){
 if(b.k==='d')return h('div.bub'+(b.w===first?'':'.me'),{},h('small',{},b.w),h('div',{},said(b.t)));
 if(b.k==='q')return h('p.quo',{},b.t);
 if(b.k==='h')return h('h3',{},b.t);
 if(b.k==='p')return h('p.tell',{},b.t);
 return null}
const all=bs=>{const f=(bs.find(b=>b.k==='d')||{}).w;return h('div.talk',{},bs.map(b=>one(b,f)))};
function talk(bs,done){
 const f=(bs.find(b=>b.k==='d')||{}).w,box=h('div.talk',{'aria-live':'polite'});let i=0;
 const btn=h('button.go.next',{type:'button',onclick:step},'接着听');
 function step(){box.append(one(bs[i++],f)||'');if(i>=bs.length){btn.remove();done&&done()}}
 step();if(i<bs.length&&bs[0].k==='p')step();
 return [box,i<bs.length?btn:null]}
const more=(bs,t)=>bs&&bs.length?h('div.more',{},h('h3',{},t||'书里这样写'),all(bs)):null;

/* 各种体验 */
const X={
hear(x){
 const inp=h('input',{type:'text',maxlength:60,value:x.ask[0],'aria-label':'您要说的话'}),ears=h('div.ears',{'aria-live':'polite'});
 const kids=[['玲玲',D.ling,'七岁，384个字'],['俊宇',D.yu,'八岁，512个字']],last={};
 function answer(who,tab,s){
  const have=[...new Set([...s].filter(c=>HAN.test(c)&&tab.includes(c)))].filter(c=>!'的了是我你不在有'.includes(c));
  let best=[],top=0;
  for(const l of D.lines[who]){let p=0;for(const c of have)if(l[0].includes(c))p+=1;p/=Math.sqrt([...l[0]].length+4);if(p>top+1e-9){top=p;best=[l]}else if(p&&Math.abs(p-top)<1e-9)best.push(l)}
  if(!best.length)best=who==='玲玲'?D.lines[who].filter(l=>/什么|呢？/.test(l[0])):D.lines[who].filter(l=>/什么|？/.test(l[0]));
  const pool=best.filter(l=>l!==last[who]);return last[who]=(pool.length?pool:best)[Math.random()*(pool.length||best.length)|0]}
 function hear(){
  const s=inp.value.trim();if(!s)return;let sum=[];
  ears.replaceChildren(...kids.map(([who,tab,note])=>{
   let n=0,k=0;const line=h('p.heard',{},[...s].map(c=>{if(!HAN.test(c))return c;n++;if(tab.includes(c))return c;k++;return h('s',{style:`animation-delay:${k*70}ms`},'＊')}));
   const a=answer(who,tab,s);sum.push(who+'听见：'+line.textContent);
   return h('div.ear',{},h('h3',{},who,h('small',{},note)),line,
    h('p',{},!n?'这一句里没有汉字。':k===0?'一个字也没有少。':k===n?'一个字也没有听见。':`${n}个字，${k}个是星。`),
    h('p.ans',{},h('small',{},`在书里，${who}说过`),h('b',{},a[0]),h('small',{},`《${a[1]}》`)))}))}
 hear();
 return [h('p.lead',{},'对两个孩子说一句话。字库中没有的字，他们听到的是一颗星。'),
  h('form.ask',{onsubmit:e=>{e.preventDefault();hear()}},inp,h('button.go',{},'说')),
  h('div.chips',{},x.ask.map(t=>h('button.pill',{type:'button',onclick:()=>{inp.value=t;hear()}},t))),ears,more(x.more)]},
talk:x=>[x.lead&&h('p.lead',{},x.lead),talk(x.b),x.link&&h('p',{style:'margin-top:26px'},h('a',{href:'#/'+x.link[0]},x.link[1]))],
flip:x=>[x.lead&&h('p.lead',{},x.lead),flips(x.rows),more(x.after)],
same(x){
 const box=h('div.talk',{'aria-live':'polite'}),inp=x.free&&h('input',{type:'text',maxlength:60,placeholder:'您说','aria-label':'您要说的话'});let n=0;
 const say=t=>{t=t.trim();if(!t)return;box.append(h('div.bub.me',{},h('small',{},'您'),h('div',{},t)));
  const a=(x.special||{})[t]||x.ans;later(()=>{box.append(/^（/.test(a)?h('p.tell',{},a):h('div.bub',{},h('small',{},x.who),h('div',{},a)));while(box.children.length>8)box.firstChild.remove()},calm?0:n++?450:700)};
 return [h('p.lead',{},x.lead),inp&&h('form.ask',{onsubmit:e=>{e.preventDefault();say(inp.value);inp.value='';inp.focus()}},inp,h('button.go',{},'说')),
  h('div.chips',{},x.chips.map(t=>h('button.pill',{type:'button',onclick:()=>say(t)},t))),box,more(x.after)]},
glow(x){
 const b=h('button.bug',{type:'button',onclick(){b.classList.remove('lit');void b.offsetWidth;b.classList.add('lit');if(!shy&&!calm)later(()=>{b.classList.remove('lit');void b.offsetWidth;b.classList.add('lit')},1500);shy=1;later(()=>shy=0,2600)}},'点头');let shy=0;
 return [h('div.night',{},b),h('p.lead',{style:'margin-top:20px'},x.note[0].t),h('h3',{style:'margin-top:34px'},'虫人常用的几个字'),flips(x.rows)]},
hold(x){
 const w=h('span.heel',{'aria-hidden':'true'},'舞'),end=h('p.quo',{style:'visibility:hidden'},x.end),b=h('button.go',{type:'button',onclick(){w.classList.toggle('down');const d=w.classList.contains('down');end.style.visibility=d?'':'hidden';b.textContent=d?'再提起来':x.say;if(d)tell(x.end)}},x.say);
 return [all(x.before),h('div',{},w),end,b,more(x.after)]},
piano(x){
 const N=[48,55,60,64,67,72,67,64,45,52,57,60,64,69,64,60,41,48,53,57,60,65,60,57,43,50,55,59,62,67,62,59],keys=h('div.keys',{'aria-hidden':'true'},Array.from({length:16},(_,i)=>h('i',{style:`--h:${34+Math.round(50*Math.abs(Math.sin(i*1.7+1)))+12}%`})));
 let ac,run=0,i=0,gap=.24,goal=.24,sleep=0,t;
 const st=h('p.count',{'aria-live':'polite'},'');
 function beat(){if(!run)return;const n=N[i++%N.length],now=ac.currentTime+.02,g=ac.createGain(),v=sleep?.1:.2;
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(v,now+.012);g.gain.exponentialRampToValueAtTime(.0006,now+(sleep?2.4:1.5));g.connect(ac.destination);
  [[1,'triangle',1],[2,'sine',.35],[3,'sine',.1]].forEach(([m,ty,a])=>{const o=ac.createOscillator(),q=ac.createGain();o.type=ty;o.frequency.value=440*2**((n-69)/12)*m;q.gain.value=a;o.connect(q);q.connect(g);o.start(now);o.stop(now+2.6)});
  const k=keys.children[(n-41)%16];k.classList.add('on');setTimeout(()=>k.classList.remove('on'),170);
  gap+=(goal-gap)*.18;t=setTimeout(beat,gap*1000)}
 const kid=h('button.pill',{type:'button',disabled:true,onclick(){sleep=!sleep;goal=sleep?.62:.24;kid.textContent=sleep?'孩子醒了':'第三排有个孩子睡着了';st.textContent=sleep?'慢下来了。':'又快了。'}},'第三排有个孩子睡着了');
 const b=h('button.go',{type:'button',onclick(){run=!run;b.textContent=run?'停':'弹';kid.disabled=!run;if(run){ac=ac||new (window.AudioContext||window.webkitAudioContext);ac.resume();beat()}else clearTimeout(t)}},'弹');
 off.push(()=>{run=0;clearTimeout(t);ac&&ac.close()});
 return [h('p.lead',{},'会出声。先请他弹，弹着弹着，看一眼第三排。'),keys,h('div.chips',{},b,kid),st,h('div.more',{},h('h3',{},'散场以后，有人到后台来问'),talk(x.b))]},
pages(x){
 const lou=x.lou&&floor(),pan=lou&&h('div.jing',{},lou);
 const dots=h('div.dots',{}),pg=h('div.page',{'aria-live':'polite'});let at=0;
 const prev=h('button.pill',{type:'button',onclick:()=>go(at-1)},'上一'+x.unit),next=h('button.go',{type:'button',onclick:()=>go(at+1)},'下一'+x.unit);
 x.pages.forEach((p,i)=>dots.append(h('button',{type:'button',onclick:()=>go(i)},x.line?p.h:String(i+1))));
 function go(i){at=Math.max(0,Math.min(x.pages.length-1,i));const p=x.pages[at];
  [...dots.children].forEach((b,j)=>j===at?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  pg.replaceChildren(h('h3',{},p.h+(p.sub?'，'+p.sub:'')),...(p.big?[h('p.big',{},p.big)]:[]),all(p.b),...(p.note&&p.note.length?[h('details',{},h('summary',{},'注'),all(p.note))]:[]),...(at===x.pages.length-1&&x.end?[h('div.more',{},x.end.map(b=>one(b)))]:[]));
  if(lou){const n=x.lou[p.h];pan.hidden=!n;if(n)lou.go(n)}
  prev.disabled=!at;next.disabled=at===x.pages.length-1}
 go(0);return [x.lead&&h('p.lead',{},x.lead),dots,pan||null,pg,h('div.steps',{},prev,next)]},
parrot(x){
 const inp=h('input',{type:'text',maxlength:12,value:'水','aria-label':'考牠的字'}),w=h('div.word',{}),b=h('p.count',{'aria-live':'polite'});
 const go=()=>{const cs=[...inp.value].filter(c=>HAN.test(c));if(!cs.length){w.textContent='';b.textContent='（偏着头，等你写一个汉字。）';return}
  const bad=cs.filter(c=>{const p=c.codePointAt(0);return !(p>=0x4e00&&p<=0x9fff)});w.replaceChildren(...cs.map(c=>bad.includes(c)?h('s',{},c):h('span',{},c)));
  b.textContent=bad.length?'鹦鹉华：'+x.no:'鹦鹉华：（都念出来了。）'};go();
 return [h('p.lead',{},x.lead),h('form.ask',{onsubmit:e=>{e.preventDefault();go()}},inp,h('button.go',{},'考牠')),h('div.chips',{},x.chips.map(t=>h('button.pill',{type:'button',onclick:()=>{inp.value=t;go()}},t))),w,b,more(x.after)]},
cats(x){
 const K=[['猫','没有接字。牠就是猫。','牠'],['人猫','猫，接了字，会讲话。','牠'],['猫人','人，转了猫，还是人形。','她、他'],['AI猫','做出来的猫，也会讲话。','它']],o=h('div',{'aria-live':'polite',style:'min-height:130px'}),bs=K.map((k,i)=>h('button.pill',{type:'button','aria-pressed':'false',onclick(){bs.forEach(b=>b.setAttribute('aria-pressed',b===bs[i]));o.replaceChildren(h('p.quo',{style:'margin-top:20px'},k[1]),h('p',{},'写作“'+k[2]+'”。'),...(i===3?[all(x.joke)]:[]))}},k[0]));
 bs[0].click();return [h('p.lead',{},x.lead),h('div.catset',{},bs),o,more(x.b,'听见“令人喷饭”')]},
guess(x){
 const v=h('b',{},'五成'),r=h('input',{type:'range',min:0,max:10,value:5,'aria-label':'几成是肚子',oninput(){v.textContent=N[r.value]+(r.value==0?'':'成')}}),N=['一点也不是','一','二','三','四','五','六','七','八','九','十'],o=h('div',{'aria-live':'polite'});
 const b=h('button.go',{type:'button',onclick(){const d=Math.abs(r.value-x.ans);b.remove();r.disabled=true;o.append(h('p.count',{},d===0?'跟译人一样。':d<3?'差一点。':'差得远。'),...talk(x.b).filter(Boolean))}},'请译人看');
 return [h('p.lead',{},x.lead),h('div.knobs',{},h('label',{},r,v)),h('p',{},b),o]},
tou:x=>projector(),
person(x){
 const s=h('div.shi',{},'师父'),n=h('div.night.gone',{},s),st=h('p.count',{'aria-live':'polite'},'投屏');let on=1;
 const b=h('button.go',{type:'button',onclick(){on=!on;s.classList.toggle('x',!on);st.textContent=on?'投屏':'终投';b.textContent=on?'送他走':'请他来'}},'送他走');s.classList.add('gone');
 return [h('p.lead',{},'虚人出现，称为投屏；虚人消失，称为终投。'),n,st,b,h('div.more',{},h('h3',{},'他走了以后'),talk(x.b)),h('div.more',{},h('h3',{},'虚人的移动方式'),flips(x.rows.map(r=>[r[0],r[2],'从前：'+r[1]])))]},
bu:x=>[h('p.lead',{},'一份算寿数的报告，竖着写，从右往左读。看不懂也无妨，桌上的圆座可以翻译。'),h('div.vert',{tabindex:'0'},x.v.map(l=>h('p',{},l))),talk(x.b),h('p',{style:'color:var(--sub)'},'这是编的，不是看病的建议。')],
touch(x){
 const o=h('p.count',{'aria-live':'polite'},'伸手。');let n=0;
 const w=h('button.wallx',{type:'button','aria-label':'一面墙，左半边是实的，右半边是虚的',onclick(e){const b=w.getBoundingClientRect(),px=e.clientX?e.clientX-b.left:b.width*.75,py=e.clientX?e.clientY-b.top:b.height/2;
  if(px<b.width/2){o.textContent='凉的，硬的。这一半是砖。';return}
  const r=x.rows[Math.min(n++,3)];const s=h('span',{style:`left:${px}px;top:${py}px`});w.append(s);setTimeout(()=>s.remove(),1200);o.textContent=`${r[0]}：${r[1]}。${r[2]}。`}});
 return [h('p.lead',{},'左半边是砌成的，右半边是投影。两边都摸一摸，右边多摸几下。'),w,o,more(x.b)]},
hall:x=>null,
discs(x){
 const o=h('div',{'aria-live':'polite',style:'min-height:110px'}),bs=x.d.map((d,i)=>h('button.disc',{type:'button','aria-pressed':'false',onclick(){bs.forEach(b=>b.setAttribute('aria-pressed',b===bs[i]));o.replaceChildren(h('p.quo',{style:'margin-top:20px'},d[1]),d[2]?h('a',{href:'#/'+d[2]},d[3]):'')}},h('span',{},d[0]),h('i',{})));
 return [h('p.lead',{},'一只装人，一只装物，一只装景。点一只看看。'),h('div.discs',{},bs),o]},
to:x=>x.to==='B1'?[h('p.lead',{},x.lead),projector('B11')]:null,
ge(x){
 const S=[['满格',null],['512格',D.yu],['384格',D.ling]],o=h('div',{'aria-live':'polite'}),v=h('b',{},''),r=h('input',{type:'range',min:0,max:2,value:0,'aria-label':'格数',oninput:go});
 function go(){const [n,t]=S[r.value];v.textContent=n;o.replaceChildren(...x.lines.map(l=>h('p.heard',{},[...l].map(c=>t&&HAN.test(c)&&!t.includes(c)?h('s',{},'＊'):c))))}
 go();return [h('p.lead',{},x.lead),h('div.knobs',{},h('label',{},r,v)),o,more(x.b)]},
ban:x=>banji(),chuang:x=>chuang(),fly:x=>fly(),yan:x=>yan(),duo:x=>duo(),
jia:(x,no)=>[h('p.lead',{},HJ[no].length>1?'这一家叫什么，只许他自己说。':'敲门，问一问这一家叫什么。'),menpai(JIA.map(j=>j[0]).filter(k=>HJ[no].includes(k)))],
lamps(x){
 const c=h('p.count',{'aria-live':'polite'},'还没有人醒。'),bs=[];let n=0;
 const lit=b=>{if(b.classList.contains('lit'))return;b.classList.add('lit');b.setAttribute('aria-pressed','true');n++;c.textContent=n===bs.length?x.all:`亮了${n}盏。`};
 for(let i=0;i<40;i++){const b=h('button',{type:'button','aria-label':`第${i+1}户`,'aria-pressed':'false',onclick(){lit(b);const dark=bs.filter(q=>!q.classList.contains('lit'));for(let k=0;k<3&&dark.length;k++){const q=dark.splice(Math.random()*dark.length|0,1)[0];later(()=>lit(q),calm?0:350+k*380)}}},x.one);bs.push(b)}
 return [h('p.lead',{},x.lead),h('div.block',{},bs),c,more(x.b)]}
};
const flips=rows=>h('div.flips',{},rows.map(r=>{let on=false;const b=h('button.flip',{type:'button','aria-expanded':'false',onclick(){on=!on;b.setAttribute('aria-expanded',on);draw()}});const draw=()=>b.replaceChildren(...(on?[h('small',{},r[0]),h('b',{},r[1]),...(r[2]?[h('small',{},r[2])]:[])]:[h('b',{},r[0])]));draw();return b}));

/* 图下的对话，和它通到的材料 */
const mats=m=>h('p.mats',{},m.map(t=>h('a.pill',{href:'#/hua/'+encodeURIComponent(t)},'《'+t+'》')));
const lines=c=>{const f=c.d[0].w;return h('div.talk',{},c.d.map(b=>one(b,f)))};
const lines0=c=>c.d.length?[lines(c),c.s?h('p.from',{},'话出自'+c.s):null]:null;
const cap=c=>c&&(c.d.length||c.m.length)?h('div.cap',{},lines0(c),c.m.length?[h('p.into',{},'进入材料'),mats(c.m)]:null):null;
function table(r){const [a,...b]=r;return h('div.tb',{tabindex:'0',role:'region','aria-label':'表格，可以左右滑'},h('table',{},h('thead',{},h('tr',{},a.map(c=>h('th',{scope:'col'},c)))),h('tbody',{},b.map(q=>h('tr',{},q.map(c=>h('td',{},c)))))))}

/* 居所 */
const door=k=>SI.wo.find(w=>w.k===k);
let tea={};                                   // 夸过人家的窝，下回就没有茶了
/* 一排门：从山上到水底。键、颜色、这一家在图上的位置（左、上、宽，照1600算；空的是整幅都是他家）。次序要跟 men.py 一样 */
const JIA=[['树','g'],['燕','b'],['牛','o',[400,0,760]],['猫','p',[90,150,700]],['鸟','r',[930,225,670]],['兔','k',[560,262,1040]],['狗','y',[110,335,700]],['龟','g',[110,500,700]],['蛇','r'],['鼠','o'],['鸡','y',[410,0,760]],['蝙','p',[120,195,680]],['松','o',[780,195,680]],['马','g',[170,400,860]],['熊','r',[420,425,840]],['蛙','g',[0,150,1000]],['鱼','b',[790,290,810]]];
const jiaN=k=>JIA.findIndex(j=>j[0]===k);
const menpai=(ks,c)=>h('nav.menpai'+(c||''),{'aria-label':'兽人的家，一排门'},ks.map(k=>{const i=jiaN(k);return h('a.c-'+JIA[i][1],{href:'#/wo/'+encodeURIComponent(k)},h('span.kuang',{'aria-hidden':'true'},h('i.wu',{style:`background-position:${i/(JIA.length-1)*100}% 0`}),h('i.shan')),h('b',{},door(k).n),tea[k]?h('small',{},'没有茶'):null)}));
const quanjia=()=>JIA.map(j=>j[0]);
/* 进门：敲一敲，里头应一声，门开，图铺开，话在底下一句一句出来。左右是隔壁 */
function jinmen(k0){
 const img=h('img',{alt:'',decoding:'async'}),men=h('div.duikai',{'aria-hidden':'true'},h('i'),h('i')),tai=h('div.jtai',{},img,men);
 const ming=h('h1',{}),cha=h('span.shui',{}),t=h('div.talk',{'aria-live':'polite'}),from=h('p.from',{});
 const quan=h('button.pill',{type:'button',onclick:()=>zoom(!da)}),wan=h('button.pill',{type:'button',onclick(){while(dui.length)ci();dun();jian()}},'一次全出');
 const xia=h('button.go',{type:'button',onclick(){ci();dun();jian()}},'接着听'),zuo=h('button.ge',{type:'button',onclick:()=>zou(-1)}),you=h('button.ge',{type:'button',onclick:()=>zou(1)});
 const box=h('section.jin',{},h('div.jtou',{},h('a.pill',{href:'#/wo'},'回到那排门'),ming,cha),tai,h('div.jhua',{},h('div.chips',{},quan,wan),t,from),h('div.jbar',{},zuo,xia,you));
 let k,w,dui=[],da=false,no='',ci0=0,T=[];
 const deng=(f,ms)=>{const i=setTimeout(f,ms);T.push(i)},ting=()=>{T.forEach(clearTimeout);T=[]};off.push(ting);
 const add=(who,s,me)=>t.append(h('div.bub'+(me?'.me':''),{},h('small',{},who),h('div',{},said(s))));
 const ge=d=>JIA[(jiaN(k)+d+JIA.length)%JIA.length][0],zou=d=>go(ge(d),1);
 function zoom(v){da=v;const r=JIA[jiaN(k)][2];img.style.transform=!r||da?'none':`scale(${1600/r[2]}) translate(${-r[0]/16}%,${-r[1]/9}%)`;quan.hidden=!r;quan.textContent=da?'凑近看':w.to==='B41'?'看整个水塘':'看整栋楼'}
 function ci(){const f=dui.shift();f&&f()}
 const dun=()=>{xia.disabled=wan.hidden=!dui.length;xia.textContent=dui.length===1&&dui[0].kua?'夸一声':'接着听'};
 const jian=()=>{const e=t.lastElementChild,s=getComputedStyle(tai).position==='sticky'?tai.offsetHeight:0,d=Math.min(e.getBoundingClientRect().bottom-(innerHeight-box.lastChild.offsetHeight-14),t.getBoundingClientRect().top-top0()-s);if(d>0)scrollBy({top:d,behavior:calm?'instant':'smooth'})};
 function go(n,u){
  ting();const me=++ci0;k=n;w=door(k);const tong=no===w.to,word=w.k==='鸟'?'笼子':w.c.replace(/[。，].*$/,'').trim();
  if(u)history.pushState(null,'','#/wo/'+encodeURIComponent(k));title(w.n+'的家');ming.textContent=w.n+'的家';cha.textContent=tea[k]?'没有茶':'';
  box.className='jin c-'+JIA[jiaN(k)][1];t.replaceChildren();from.replaceChildren(h('a',{href:'#/'+w.to},'图：'+C[w.to].n));
  zuo.replaceChildren(h('small',{},'隔壁'),door(ge(-1)).n);you.replaceChildren(h('small',{},'隔壁'),door(ge(1)).n);
  dui=[];if(w.s)dui.push(()=>add(w.n,w.s));w.d.forEach((d,i)=>dui.push(()=>{if(!i)t.append(h('div.gap',{}));t.append(one(d,w.d[0].w))}));
  if(!/^[（叫]/.test(w.c)){const q=()=>{add('您','好漂亮的'+word+'！',1);t.append(h('p.tell',{},'（下回来，就没有您的茶了。）'));tea[k]=1};q.kua=1;dui.push(q)}
  const wen=()=>add('您','您府上，自己怎么叫？',1),ying=()=>{add(w.n,w.c);dun();jian()};xia.disabled=wan.hidden=true;
  const kai=()=>{if(me!==ci0)return;if(tong){zoom(false);deng(wen,calm?0:500);deng(ying,calm?0:1100);return}
   no=w.to;img.style.transition='none';img.alt=C[w.to].alt;find(w.to).then(src=>{img.src=src;return img.decode().catch(()=>0)}).then(()=>{if(me!==ci0)return;zoom(false);img.offsetWidth;img.style.transition='';
    if(calm){tai.classList.remove('guan');wen();ying();return}
    tai.classList.add('qiao');wen();deng(()=>{tai.classList.remove('qiao','guan');ying()},950)})};
  if(tong||calm||!no)kai();else{tai.classList.add('guan');deng(kai,420)}
  const rest=document.querySelector('.bie');if(rest)rest.replaceChildren(menpai(quanjia().filter(q=>q!==k),'.pai'));
  if(u){const y=box.getBoundingClientRect().top;if(y<0)scrollTo({top:scrollY+y-top0(),behavior:'instant'})}}
 if(!calm)tai.classList.add('guan');
 tai.addEventListener('click',()=>{if(JIA[jiaN(k)][2]&&!tai.classList.contains('guan'))zoom(!da)});
 let hx=null;box.addEventListener('touchstart',e=>{hx=e.touches.length===1&&e.touches[0].clientX>24&&e.touches[0].clientX<innerWidth-24?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
 box.addEventListener('touchend',e=>{if(!hx)return;const q=e.changedTouches[0],x=q.clientX-hx[0],y=q.clientY-hx[1];hx=null;if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*2)zou(x<0?1:-1)});
 const jian2=e=>{if(e.altKey||e.ctrlKey||e.metaKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;if(e.key==='ArrowRight')zou(1);else if(e.key==='ArrowLeft')zou(-1)};
 addEventListener('keydown',jian2);off.push(()=>removeEventListener('keydown',jian2));
 tai.style.setProperty('--tou',(e=>e.offsetHeight+(parseFloat(getComputedStyle(e).top)||0)-1)(document.querySelector('.top'))+'px');go(k0);return box}

/* 兽人的专用字 */
function zipage(){
 const K=['','自家的说法','别家借用的说法','真人说'],COL=['o','y','b','r','k','p','g'];
 const big=h('div.zbig',{'aria-live':'polite'}),bs=[];
 const go=z=>{bs.forEach(([b,q])=>b.setAttribute('aria-pressed',String(q===z)));big.className='zbig c-'+z.c;
  big.replaceChildren(h('div.zc',{},h('b',{},z.ch),h('small',{},z.f)),h('div',{},[1,2,3].map(k=>{const u=z.u.filter(q=>q[0]===k);return u.length?h('div.lane.k'+k,{},h('small',{},K[k]),u.map(q=>h('p',{},q[1]))):null})))};
 const rows=SI.zi.map((f,i)=>h('div.fam.c-'+COL[i],{},h('h3',{},f.n),h('div.zs',{},f.g.map(z=>{const q={ch:z.c,u:z.u,c:COL[i],f:f.n},b=h('button',{type:'button','aria-label':f.n+'的“'+z.c+'”',onclick:()=>{go(q);if(innerWidth<900)big.scrollIntoView({block:'nearest'})}},z.c);bs.push([b,q]);return b}))));
 go(bs[0][1]);
 const sp=SI.niao,sb=h('div',{'aria-live':'polite'}),sbs=sp.map((r,i)=>h('button.pill',{type:'button',onclick:()=>sgo(i)},r[0]));
 const sgo=i=>{const r=sp[i];sbs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));sb.replaceChildren(h('dl.nx',{},h('dt',{},'说的是'),h('dd',{},r[1]),h('dt',{},'夸的说'),h('dd',{},r[2]),h('dt',{},'嫌的说'),h('dd',{},r[3])),r[4].length?all(r[4]):'')};sgo(0);
 return [h('div.zipage',{},h('div.fams',{},rows),h('div.zside',{},big)),
  h('section.do.c-y',{},h('h2',{},'累的各种说法'),h('p.lead',{},'所说的多半是自己休息时的姿势。人躺着睡，说累趴了，这是以往就有的话。'),h('div.halves',{},h('div',{},flips(SI.lei)),h('div',{},talk(SI.tai)))),
  h('section.do.c-b',{},h('h2',{},'同样是鸟话，要看由谁来说'),h('p.lead',{},'真人借用鸟人的说法，称为说鸟人话；猫人和灯人借用，称为说鸟话。'),h('div.chips',{},sbs),sb)]}

/* 报批的窗口 */
function chuang(){
 const o=h('div',{'aria-live':'polite'}),N=[['一位','单飞','鸟人单飞','早年一位单独飞行，须等半个月。'],['两位','双飞','','两位一起，称为双飞。早年不足三位，审批便较慢。'],['三位','群飞','鸟人群飞','早年三位以上批准较快。后来当场申报，当场批准，由领头的一位申报。']];
 const bird=i=>{const s=sv('svg',{viewBox:'0 0 120 60','aria-hidden':'true'});s.append(sv('path',{d:'M6 22Q34 8 56 34L60 40L64 34Q86 8 114 22Q92 22 74 44L60 56L46 44Q28 22 6 22Z',fill:['#e2674f','#33405e','#3f8a64'][i]}));return s};
 const bs=N.map((n,i)=>h('button.pill',{type:'button',onclick:()=>go(i)},n[0]));
 const cut=h('div.cut',{'aria-live':'polite'},'鸟人群飞');
 const go=i=>{bs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));const n=N[i];o.replaceChildren(h('div.sky',{},Array.from({length:i+1},(_,k)=>bird(k))),h('p.big2',{},n[1]),n[2]?h('p',{},'表上写的是“'+n[2]+'”。'):'',h('p',{},n[3]))};go(0);
 return [h('p.lead',{},'早年起飞须到窗口报批。来了几位？窗口先看人数。'),h('div.chips',{},bs),o,h('div.more',{},h('h3',{},'地面上的人抬头念'),h('p',{},'同样四个字，停顿的位置不同，意思也不同。'),h('div.chips',{},h('button.pill',{type:'button',onclick(){cut.textContent='鸟人，群飞'}},'在“人”字后停顿'),h('button.pill',{type:'button',onclick(){cut.textContent='鸟，人群，飞'}},'不停')),cut),h('div.more',{},h('h3',{},'一口气能飞多远'),all(SI.xuhang),h('p',{},h('a',{href:'#/B35'},'看谁飞得远')))]}
/* 鸟人眼睛里看见的：图里几个框是空的，字和数投进去。框的位置照 B43.png 量 */
const QJ=n=>[...String(n).padStart(3,'0')].map(c=>'０１２３４５６７８９'[c]).join('');
function mkYan(){
 const s=sv('svg',{viewBox:'0 0 1672 941',role:'img'}),T=(x,y,t,a)=>{const e=sv('text',{x,y,...a});e.textContent=t;return e};
 const dyn=sv('g',{}),say=sv('g',{}),AT={塔台:[1056,560],左边:[800,300],右边:[1235,300]};
 const bar=(x,step,v,mid,mark)=>{const g=sv('g',{});for(let k=-3;k<=3;k++){const n=(Math.round(v/step)+k)*step,y=419-(n-v)/step*68;if(n<0||y<200||y>640||Math.abs(y-419)<46)continue;g.append(T(x,y+11,n,{'text-anchor':'middle',class:'k'}))}
  g.append(sv('rect',{x:x-66,y:380,width:132,height:78,rx:14,class:'n'}),T(x,438,Math.round(v),{'text-anchor':'middle',class:'v'}));
  if(mark!=null){const y=Math.max(196,Math.min(642,419-(mark-v)/step*68));g.append(sv('path',{d:`M${x-66} ${y}l-30 -18v36Z`,class:'m'}))}return g};
 let hi=200,run=0,goal=null;
 const put=()=>{dyn.replaceChildren(bar(100,10,40),bar(1573,40,hi,0,goal));s.setAttribute('aria-label',`眼前的界面：红隼208，速40，高${Math.round(hi)}，向东`)};
 s.append(T(100,140,'速',{'text-anchor':'middle',class:'b'}),T(1573,140,'高',{'text-anchor':'middle',class:'b'}),T(190,72,'红隼２０８',{class:'b'}),T(190,122,'广州＊７　搭伙叁',{class:'k'}),T(836,876,'东',{'text-anchor':'middle',class:'b'}),T(620,872,'东北',{'text-anchor':'middle',class:'k'}),T(1052,872,'东南',{'text-anchor':'middle',class:'k'}),dyn,say);put();
 const el=h('div.yan',{},s);
 return {el,
  reset(){run++;hi=200;goal=null;say.replaceChildren();put()},
  say(at,t){const [x,y]=AT[at],w=[...t].length*50+44;say.replaceChildren(sv('rect',{x:x-w/2,y:y-44,width:w,height:76,rx:16,class:'q'}),T(x,y+11,t,{'text-anchor':'middle',class:'t'}))},
  aim(n){goal=n;put()},
  down(n){const me=++run,a=hi,t0=performance.now();goal=n;if(calm){hi=n;return put()}(function f(t){if(me!==run)return;const u=Math.min(1,Math.max(0,(t-t0)/2600));hi=a+(n-a)*u;put();if(u<1)requestAnimationFrame(f)})(t0)}}}
function yan(){
 const YAN=mkYan(),scene=h('div.pic',{style:'--ar:16/9;margin:6px 0 16px'});find('B43').then(u=>u?scene.replaceChildren(h('img',{src:u,alt:''}),YAN.el):scene.remove());
 const L=SI.fx.yan,box=h('div.talk',{'aria-live':'polite'});let i=0;
 const D=[()=>{YAN.say('塔台','降至１２０');YAN.aim(120)},()=>{YAN.say('左边','降至１２０');YAN.down(120)},()=>YAN.say('左边','诺'),()=>YAN.say('右边','降至１２０'),()=>YAN.say('右边','何故？'),()=>YAN.say('右边','降！'),()=>YAN.say('右边','见矣')];
 const b=h('button.go.next',{type:'button',onclick(){if(i>=L.length){i=0;box.replaceChildren();YAN.reset();b.textContent='塔台来话了';return}box.append(one(L[i],L[i].w==='高翎'?'':L[i].w));D[i++]();b.textContent=i<L.length?'接着听':'再飞一回'}},'塔台来话了');
 return [h('p.lead',{},'您现在是高翎，领着两位过江。说的是飞行话，字浮在自己眼前，直接上频道，投不出去；平常的话，瞥着谁，快速眨三下，才投给谁。'),scene,b,box,
  h('p',{},'速，每小时飞行的公里数；高，离地的米数；白三角是塔台要求的高度。')]}
/* 舵舱里的两块屏：左边调度，右边来的信息。位置照 B46.png 量 */
const PING=()=>{const s=sv('svg',{viewBox:'0 0 1672 941','aria-hidden':'true'}),T=(x,y,t)=>{const e=sv('text',{x,y,'text-anchor':'middle',class:'b'});e.textContent=t;return e};s.append(T(140,424,'调度'),T(411,424,'消息'));return h('div.yan',{},s)};
/* 空着的屏和纸，字由网页写上。位置照 B100.png、B114_2.png 量 */
const ZI=(c,...k)=>{const s=sv('svg',{viewBox:'0 0 1672 941','aria-hidden':'true'});s.append(...k.map(([x,y,t])=>{const e=sv('text',{x,y,'text-anchor':'middle',class:c});e.textContent=t;return e}));return h('div.yan',{},s)};
const XIE={B173:()=>{const v=ZI('deng',[330,455,'早'],[560,463,'点'],[785,458,'回'],[1008,464,'家']),s=v.firstChild;[[330,441],[560,449],[785,444],[1008,450]].forEach(([x,y])=>s.prepend(sv('circle',{cx:x,cy:y,r:30,class:'dengq'})));return v},B100:()=>ZI('ping',[832,392,'𪚥仌齉爩']),B114:()=>ZI('mo',...[...'高毋近旱'].map((t,i)=>[738,218+i*32,t]),...[...'下毋近水'].map((t,i)=>[676,218+i*32,t]))};
function duo(){
 const R=[['林晓','中国','钥匙在哪儿？','急'],['苏轼','中国','吃了吗？','不急'],['爱因斯坦','德国','Ist dir kalt?','不急'],['居里夫人','波兰','Jest ci zimno?','不急']];
 const o=h('div',{'aria-live':'polite'}),W=['吃了吗？','钥匙在哪儿？','Ist dir kalt?','到了没有？','Jest ci zimno?','吃了吗？'];
 const rain=h('div.yu',{'aria-hidden':'true'},Array.from({length:14},(_,i)=>h('span',{style:`left:${i*7.1+1}%;animation-delay:${-(i*37%50)/10}s;animation-duration:${4+i*13%5}s`},W[i%6])));
 const b=h('button.go',{type:'button',onclick(){b.remove();o.replaceChildren(h('div.tb.xi',{},h('table',{},h('thead',{},h('tr',{},['给谁','哪里来','原话','急不急'].map(t=>h('th',{},t)))),h('tbody',{},R.map(r=>h('tr',{},r.map(t=>h('td',{},t))))))),h('p',{},'一边理，一边把主要的意思说给二狗听。'),...talk(SI.fx.xin))}},'伸手一扫');
 o.append(rain,b);
 return [h('p.lead',{},'各国文字像雨一样落下。扫一下，便整理成几栏。'),o,h('div.more',{},h('h3',{},'交到本人手里的，一字不改'),all(SI.fx.cuo))]}
/* 地球上飞多远：一圈四万公里，对着的那一头两万公里 */
function fly(){
 const S=sv('svg',{viewBox:'-130 -130 260 260',role:'img','aria-label':'一个地球，沿着边画出飞了多远'}),pt=(km,r=100)=>{const a=km/40000*2*Math.PI-Math.PI/2;return [Math.cos(a)*r,Math.sin(a)*r]};
 const arc=sv('path',{fill:'none',stroke:'#e0492f','stroke-width':9,'stroke-linecap':'round'}),dot=sv('circle',{r:9,fill:'#241a1f'});
 S.append(sv('circle',{r:100,fill:'#7cc0ff'}),sv('path',{d:'M-60 -62Q-20 -92 14 -72Q30 -50 6 -36Q-10 -10 -44 -18Q-78 -34 -60 -62ZM20 6Q58 -14 74 14Q70 52 40 62Q14 44 20 6ZM-62 26Q-34 14 -26 40Q-34 70 -54 64Q-74 48 -62 26Z',fill:'#8fcf7a'}),sv('circle',{r:100,fill:'none',stroke:'#fff','stroke-width':9,opacity:.75}),sv('circle',{cy:100,r:6,fill:'#fff',stroke:'#241a1f','stroke-width':3}),arc,dot);
 const o=h('div',{'aria-live':'polite'}),bs=SI.fly.map((f,i)=>h('button.pill',{type:'button',onclick:()=>go(i)},f[0]));let run=0;
 const put=km=>{const [x,y]=pt(km);arc.setAttribute('d',`M0 -100A100 100 0 0 1 ${x} ${y}`);dot.setAttribute('cx',x);dot.setAttribute('cy',y)};
 const go=i=>{const me=++run,f=SI.fly[i];bs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));o.replaceChildren(h('p.big2',{},i===0?'一二十公里':i===1?'不到2公里':i===6?'约20000公里':f[1]+'公里'),h('p',{},f[2]),f[1]<50?h('p',{},'图上无法看出，确实飞了。'):'');
  const t0=performance.now(),T=calm?1:500+f[1]/20000*2600;(function st(t){if(me!==run||!S.isConnected&&t>t0+99)return;const u=Math.min(1,Math.max(0,(t-t0)/T));put(f[1]*(1-(1-u)**2)||1);if(u<1)requestAnimationFrame(st)})(t0)};go(0);
 const L=h('div',{},h('p.lead',{},'地球一周约四万公里，正对面相距两万公里。点一位，看牠能飞到哪里。从麻雀到塍鹬，都是今天真实记录的数据。'),h('div.chips',{},bs),o);
 return [h('div.qiu',{},h('div.ball',{},S),L),h('div.more',{},h('h3',{},'但是去火星，祂也须坐船'),talk(SI.kun),h('p',{},'习惯飞行的，忽然无法飞行，全身不适，称为困笼子。'))]}

/* 两种班 */
function banji(){
 const s=sv('svg',{viewBox:'0 0 900 420','aria-hidden':'true'}),R=(x,y,w,hh,f,r=6)=>sv('rect',{x,y,width:w,height:hh,rx:r,fill:f}),G=(c,...k)=>sv('g',{class:c},...k);
 const kid=(x,y,c,sk,hr,ex)=>sv('g',{transform:`translate(${x} ${y})`},sv('path',{d:'M-22 58V20Q-20 0 0 0T22 20V58Z',fill:c}),sv('circle',{cy:-18,r:19,fill:sk}),sv('path',{d:'M-20 -16Q-22 -40 0 -40T20 -16Q10 -28 -20 -16Z',fill:hr}),sv('circle',{cx:-6,cy:-16,r:2.2,fill:'#3a2723'}),sv('circle',{cx:7,cy:-16,r:2.2,fill:'#3a2723'}),sv('path',{d:'M-4 -9q4 4 9 0',stroke:'#8d4a3d','stroke-width':2,fill:'none','stroke-linecap':'round'}),...(ex||[]));
 s.append(R(0,0,900,420,'#eef7ea',0),R(0,330,900,90,'#d9c4a2',0),R(270,28,360,120,'#fff',10));
 const chuan=G('ch'),hun=G('hu');
 for(let r=0;r<2;r++)for(let i=0;i<4;i++){const x=150+i*200,y=200+r*100;chuan.append(kid(x,y,'#4b6fae',['#f3c9a8','#c98d62','#5f3d2b','#e8b48c'][(i+r)%4],['#26222c','#4a2f22','#231b1b','#d29a4a'][(i+r*2)%4]),R(x-60,y+38,120,14,'#c98a50',4),R(x-50,y+50,8,40,'#a8683a',3),R(x+42,y+50,8,40,'#a8683a',3))}
 const sofa=(x,y,w,c)=>[R(x,y,w,70,c,22),R(x+10,y+36,w-20,40,c,14),sv('rect',{x:x+10,y:y+36,width:w-20,height:12,rx:6,fill:'#fff',opacity:.3})];
 hun.append(...sofa(20,190,200,'#e2674f'),...sofa(680,190,200,'#5aa977'),...sofa(60,320,230,'#bba0ff'),...sofa(610,320,230,'#f6c62f'),sv('ellipse',{cx:450,cy:350,rx:130,ry:34,fill:'#fff',opacity:.7}));
 hun.append(kid(90,190,'#f6c62f','#c98d62','#4a2f22'),kid(780,190,'#e8794a','#f3c9a8','#d29a4a'),kid(150,322,'#7fc0e8','#5f3d2b','#231b1b'));
 // 马站着，猫蜷着，鸟蹲着：都是接了字的动物
 hun.append(sv('path',{d:'M392 250Q400 226 440 228H486Q500 226 508 206L520 178L528 160L536 176Q562 186 560 200Q544 206 534 204Q526 236 520 262V336H508V282Q470 290 424 280L420 336H408L404 276Q392 270 392 250Z',fill:'#8a5a3c'}),sv('path',{d:'M524 166Q500 182 494 226',stroke:'#4a2f22','stroke-width':12,fill:'none','stroke-linecap':'round'}),sv('path',{d:'M394 244Q376 262 382 300',stroke:'#4a2f22','stroke-width':10,fill:'none','stroke-linecap':'round'}),sv('circle',{cx:536,cy:186,r:3,fill:'#231b1b'}));
 hun.append(sv('ellipse',{cx:710,cy:352,rx:46,ry:24,fill:'#e8a04a'}),sv('path',{d:'M664 356Q672 380 716 374',stroke:'#c9803a','stroke-width':11,fill:'none','stroke-linecap':'round'}),sv('path',{d:'M734 326L738 308L750 320L762 308L766 328Q768 350 750 350T734 326Z',fill:'#e8a04a'}),sv('path',{d:'M741 332q3 3 6 0M753 332q3 3 6 0',stroke:'#3a2723','stroke-width':2,fill:'none'}));
 hun.append(sv('path',{d:'M836 176Q848 160 862 172Q868 196 852 206Q836 208 832 224Q826 196 836 176Z',fill:'#5a86c9'}),sv('path',{d:'M862 176l12 4l-12 4Z',fill:'#f0a030'}),sv('circle',{cx:854,cy:178,r:2.4,fill:'#231b1b'}));
 s.append(chuan,hun);const box=h('div.ban.c',{},s),ta=h('div',{'aria-live':'polite'});let m=0;
 const b=h('button.go',{type:'button',onclick(){m=!m;draw()}},'');
 const draw=()=>{box.classList.toggle('hun',!!m);b.textContent=m?'搬回来':'把桌椅搬走';ta.replaceChildren(h('h3',{style:'margin-top:20px'},m?'混合班':'传统班'),h('p',{},m?'不论人种，不论物种。有的无法久坐，有的坐不下，便不再摆放桌椅，需要什么，自己带来。':'有桌椅，穿校服。'),m?all([{k:'d',w:'老师',t:'都坐好。'},{k:'p',t:'（马同学站着，猫同学蜷着，鸟同学蹲着。）'},{k:'d',w:'老师',t:'……都好就行。'}]):'')};draw();
 return [box,h('p',{style:'margin-top:18px'},b),ta,h('p',{style:'margin-top:26px'},h('a',{href:'#/A3'},'看传统班的那一课'))]}

/* 身份证 */
function idcard(){
 const f=(l,v,ph)=>{const i=h('input',{type:'text',maxlength:24,value:v,placeholder:ph,oninput:draw});return [h('label',{},h('span',{},l),i),i]};
 const [a,xi]=f('姓，用汉字写','奥孔约',''),[b,mi]=f('中国名字','小明','可以空着'),[c,yu]=f('原名，照原来的文字写','','可以空着');
 const card=h('div.idc',{'aria-live':'polite'}),nb=h('div.talk',{});
 function draw(){const x=xi.value.trim(),m=mi.value.trim(),y=yu.value.trim(),dot=[...x].length>1||y,full=x&&m?x+(dot?'·':'')+m:x||m;
  card.replaceChildren(h('small',{},'姓名'),h('b',{class:[...full].length>8?'s':''},full||'　'),h('dl',{},h('dt',{},'原名'),h('dd',{},y||'（空着）'),h('dt',{},'中国名字'),h('dd',{},m||'（空着）')),h('p',{},'人种则不设栏目。'));
  nb.replaceChildren(...(x?[one({k:'d',w:'邻居',t:'小'+x+'，吃了没有？'},'邻居'),one({k:'d',w:x+(m?(dot?'·':'')+m:''),t:'没有！'},'邻居')]:[one({k:'d',w:'连办事员',t:'姓什么？'},'连办事员')]))}
 draw();
 return h('div.halves',{},h('div',{},h('h2',{},'在窗口填一填'),h('div.form',{},a,b,c),card,h('p',{style:'font-size:15px;color:var(--sub)'},'您填写的内容只留在这一页上，不会传出。中国名字只取名，不取中国姓。')),h('div',{},h('h3',{},'下了楼，碰见邻居'),nb,h('div.more',{},h('h3',{},'2055年，窗口'),talk(SI.ming))))}

/* 返话 */
function fanhua(){
 const inp=h('input',{type:'text',maxlength:80,value:'水管漏了，来个人。别按门铃，孩子刚睡。','aria-label':'托对面办的事'}),o=h('div.talk',{'aria-live':'polite'}),N='一二三四五六七八九十';
 const fix={'水管漏了，来个人。别按门铃，孩子刚睡。':'收到。一，修水管；二，不按门铃；三，孩子刚睡。还差门牌号。'};
 function go(){const s=inp.value.trim();if(!s)return;const p=s.split(/[，。；、！？,.;!?\s]+/).filter(Boolean).slice(0,10),no=/\d|号|楼|室/.test(s);
  const a=fix[s]||('收到。'+p.map((q,i)=>N[i]+'，'+q.replace(/^别/,'不')).join('；')+'。'+(no?'':'还差门牌号。'));
  o.replaceChildren(h('div.bub.me',{},h('small',{},'您'),h('div',{},s)));later(()=>o.append(h('div.bub',{},h('small',{},'物业'),h('div',{},a))),calm?0:500)}
 go();
 return h('div.halves',{},h('div',{},h('h2',{},'托一件事'),h('form.ask',{onsubmit:e=>{e.preventDefault();go()}},inp,h('button.go',{},'说')),h('div.chips',{},['水管漏了，来个人。别按门铃，孩子刚睡。','快递放门口，别敲门，猫会跑。','灯坏了，3楼，带梯子。'].map(t=>h('button.pill',{type:'button',onclick(){inp.value=t;go()}},t))),o),h('div',{},h('h3',{},'拿来说人，有褒有贬'),talk(SI.fan)))}

/* 协作文言：跟AI人编辑赶一篇稿子。平时不投，入言以后才投；令和答都是书里的原句 */
function wenyan(){
 const W=SI.wen,NM=['蓝','红','灰'],L0=[[W.hang[0],0],['',0],[W.hang[1],0],[W.hang[2],1],['',1],['',1],['',1],['',1],[W.hang[3],2],['',2]];
 let L,yan,feng,chu,prev,busy=0;
 const o=h('div.talk',{'aria-live':'polite'}),scr=h('ol.zhan',{'aria-label':'投出来的栈'}),ying=sv('svg',{viewBox:'0 0 120 430','aria-hidden':'true',class:'ying'}),kai=h('button.kai',{type:'button',onclick(){if(!busy)K[0][1][0][1]()}},W.ru[0]),cone=h('div.tou',{},ying,kai,h('i.kong',{'aria-hidden':'true'}),h('i.zhui',{'aria-hidden':'true'}),scr),note=h('p.zhu',{});
 ying.append(sv('path',{d:'M0 430V200C2 178 18 168 34 162V146C20 138 14 120 17 102C20 80 38 68 56 70C74 72 84 86 83 102L90 118L83 122C84 132 82 140 74 143L62 145V160C76 168 84 190 84 216C84 260 78 300 80 430Z'}));
 function draw(){cone.classList.toggle('liang',yan);kai.hidden=yan;cone.classList.toggle('feng',feng);const m=L.length>10?L.length-10:0;
  scr.replaceChildren(...L.slice(m).map(([t,c],i)=>h('li.z'+c,{},h('small',{},m+i+1),h('b',{},t),h('span.vh',{},NM[c]))));
  note.textContent=!yan?'他没有投，也看不出哪里能投。先喊一声“入言！”':feng?'已经封了，可以冲刺。':'蓝的把握大，红的可能过头，灰的还差您一句。'}
 function say(ls,then){busy=1;o.replaceChildren();ls.forEach(([w,t],i)=>later(()=>{o.append(h('div.bub'+(w?'':'.me'),{},h('small',{},w||'您'),h('div',{},t)));if(i===ls.length-1){busy=0;then&&then();draw()}},calm?0:i*620))}
 const A='AI编辑',keep=()=>{prev=JSON.stringify([L,feng,chu])};
 const out=t=>say([['',t],[A,t===W.chuang[0]?W.wai2[0]:W.wai[0]]]);
 const K=[
  ['出入',[['入言',()=>say([['',W.ru[0]],[A,W.ru[1]]],()=>yan=true),1],['出言',()=>say([['',W.chu[0]],[A,W.chu[1]]],()=>yan=false),1]]],
  ['栈',[['列栈，注栈',()=>say([['',W.lie[0]],[A,W.lie[1]]])],['进栈',()=>{keep();say([['',W.jin[0]],['投屏',W.jin[1]]],()=>{L.push(['牛肉面，加蛋',0]);feng=false})}],['填实',()=>say([['',W.tian[0]],[A,W.tian[1]]])]]],
  ['试',[['试闯',()=>say([['',W.shi[0]],[A,W.shi[1]]])],['释出',()=>say(L.some(r=>r[1]===2)?[['',W.shichu[0]],[A,W.shichu[1]]]:[['',W.shichu[0]]],()=>{cone.classList.remove('pai');void cone.offsetWidth;cone.classList.add('pai')})],['彩排',()=>say([['',W.cai[0]],[A,W.cai[1]]],()=>{cone.classList.remove('pai');void cone.offsetWidth;cone.classList.add('pai')})],['撤销',()=>say([['',W.che[0]],[A,W.che[1]],['',W.che[2]]],()=>{if(prev){[L,feng,chu]=JSON.parse(prev);prev=null}})]]],
  ['定',[['闯！',()=>{keep();say([['',W.chuang[0]],[A,W.chuang[1]]],()=>L.forEach(r=>r[1]=0))}],
   ['封栈！',()=>{keep();const g=L.filter(r=>r[1]).length;say(g?[['',W.feng[0]],[A,W.feng[1]],['',W.feng[2]],[A,W.feng2[1]]]:[['',W.feng2[0]],[A,W.feng2[1]]],()=>{L.forEach(r=>r[1]=0);feng=true})}],
   ['冲刺！',()=>feng?say([['',W.chong[0]],[A,W.chong[1]],[A,W.fa[0]]],()=>{chu=true;qin.hidden=false}):say([['',W.chong0[0]],[A,W.chong0[1]]])],
   ['通闯，决行！',()=>say([['',W.jue[0]],[A,W.jue[1]]])]]]];
 const cry={'闯！':W.chuang[0],'封栈！':W.feng[0],'冲刺！':W.chong0[0],'通闯，决行！':W.jue[0],'列栈，注栈':W.lie[0],'进栈':W.jin[0],'填实':W.tian[0],'试闯':W.shi[0],'释出':W.shichu[0],'彩排':W.cai[0],'撤销':W.che[0]};
 const qin=h('button.go',{type:'button',hidden:true,onclick(){if(busy)return;o.append(h('div.bub.me',{},h('small',{},'您'),h('div',{},W.fa[1])));qin.hidden=true;cone.classList.add('fei');note.textContent='发出去了。这一声只管这一次。';busy=1;later(()=>{busy=0;reset()},calm?0:3200)}},W.fa[1].replace('。',''));
 function reset(){L=L0.map(r=>[...r]);feng=chu=false;prev=null;qin.hidden=true;cone.classList.remove('fei','pai');draw()}
 yan=false;reset();o.append(h('div.bub',{},h('small',{},A),h('div',{},W.chu[1])));
 return h('div.wen',{},h('div',{},cone,note),h('div',{},K.map(([n,l])=>h('div.kou',{},h('small',{},n),h('div.chips',{},l.map(([t,f,free])=>h('button.pill',{type:'button',onclick(){if(busy)return;qin.hidden=true;yan||free?f():out(cry[t])}},t))))),o,qin))}
/* 栏目的头：两个安装按钮，通到两个仓库的发布页 */
const jineng=()=>h('section.jineng',{id:'jineng'},h('div',{},h('h1',{},'协作文言'),h('p',{},'共同办事时用的短话。书里的人用它跟AI赶稿子，今天也能用：做成了技能，中文版和英文版各一份。装到您自己的AI上，说一声“入言”，就能这样共事。')),
 h('div.an',{},h('a.go',{href:'https://github.com/rcswex/ai-wenyan/releases/tag/v1.1.3',target:'_blank',rel:'noopener'},h('b',{},'安装中文版'),h('small',{},'协作文言 v1.1.3')),
  h('a.go.en',{href:'https://github.com/rcswex/en-aiwl/releases/tag/v1.1.3',target:'_blank',rel:'noopener',lang:'en'},h('b',{},'Install in English'),h('small',{},'AIWL v1.1.3')),
  h('p',{},'通到 GitHub 的发布页，在那里下载。书里有几样今天还做不到，技能里换成了今天的做法。')));
/* 口令册：附录里的表，点一个词，听一听 */
function ce(){
 const G=[];let n='';D.read['协作文言'].forEach(b=>{if(b.k==='h')n=b.t;else if(b.k==='t'&&b.r[0][0]==='词')G.push([n,b.r.slice(1)])});
 return h('section.part',{},h('h2',{style:'margin-bottom:6px'},'口令册'),h('p',{style:'color:var(--sub)'},'点一个词，听听书里怎么说。'),h('div.ce',{},G.map(([n,R],g)=>{
  const o=h('div.talk',{'aria-live':'polite'});
  const bs=R.map((r,i)=>h('button.pill',{type:'button','aria-pressed':'false',onclick(){pick(i)}},r[0]));
  const pick=i=>{bs.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));const q=R[i][3].match(/“[^”]*”/g)||[];o.replaceChildren(h('p.shui',{},R[i][2]),...q.map((t,k)=>h('div.bub'+(k%2?'':'.me'),{},h('div',{},t.slice(1,-1)))))};
  pick(0);
  return h('div.ye.c-'+'byogkp'[g%6],{},h('h3',{},n.split('：')[0]),n.includes('：')?h('p.shui',{},n.split('：')[1]):null,h('div.chips',{},bs),o)})))}

/* 投屏：空屏在图里的位置写死，左右正中，宽占五分之二，上边离顶一成 */
function projector(no='B1'){
 const T=['#ffe38a','#ffb066','#ff9a8c','#9fd2ff','#ffb3dd','#93efb3','#cfbaff'],DK=['#6b4700','#8a3d00','#96180a','#0b4f8f','#97176a','#0b6b33','#4f2aa8'],V=['y','o','r','b','k','g','p'],NM=['黄','橙','红','蓝','粉','绿','紫'];
 const out=h('output',{},'吃了吗？'),beam=h('div.beam',{},out),inn=h('div.in',{},h('div.puck',{}),beam),st=h('div.stage.n-'+no,{},inn);
 find(no).then(u=>{if(u){st.classList.add('has');inn.prepend(h('img',{src:u,alt:C[no].alt}))}});
 let sz=1,ry=0,rx=0;const put=()=>{out.style.transform=`rotateY(${ry}deg) rotateX(${rx}deg) scale(${sz})`};
 const inp=h('input',{type:'text',maxlength:40,value:'吃了吗？','aria-label':'要投的字',oninput(){out.textContent=inp.value;fit()}});
 function fit(){out.style.fontSize='';const n=[...inp.value].length;out.style.fontSize=(n<=4?26:n<=8?19:n<=16?15:11)+'cqh';out.textContent=n>8?wrap(inp.value,n<=16?8:10):inp.value}
 const wrap=(s,k)=>{const a=[...s],o=[];for(let i=0;i<a.length;i+=k)o.push(a.slice(i,i+k).join(''));return o.join('\n')};
 const S=h('input',{type:'range',min:40,max:300,value:100,oninput(){sz=S.value/100;put()}}),R=h('input',{type:'range',min:-180,max:180,value:0,oninput(){ry=+R.value;put()}});
 const P=new Map;let d0=0,s0=1;
 beam.addEventListener('pointerdown',e=>{beam.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2){const [a,b]=[...P.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1]);s0=sz}});
 beam.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;if(P.size===1){ry+=(e.clientX-p[0])*.7;ry=((ry+180)%360+360)%360-180;if(e.pointerType==='mouse')rx=Math.max(-60,Math.min(60,rx-(e.clientY-p[1])*.4));R.value=ry}
  P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2&&d0){const [a,b]=[...P.values()];sz=Math.max(.4,Math.min(3,s0*Math.hypot(a[0]-b[0],a[1]-b[1])/d0));S.value=sz*100}put()});
 for(const n of ['pointerup','pointercancel'])beam.addEventListener(n,e=>P.delete(e.pointerId));
 beam.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
 beam.addEventListener('wheel',e=>{if(!e.ctrlKey&&Math.abs(e.deltaY)<1)return;e.preventDefault();sz=Math.max(.4,Math.min(3,sz*Math.exp(-e.deltaY*.0015)));S.value=sz*100;put()},{passive:false});
 const cs=V.map((v,i)=>h('button.c-'+v,{type:'button','aria-label':NM[i],'aria-pressed':String(!i),onclick(){cs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));out.style.setProperty('--tc',T[i]);out.style.setProperty('--td',DK[i])}}));
 const off1=h('button.pill',{type:'button',onclick(){const f=st.classList.toggle('off');off1.textContent=f?'投屏':'终投'}},'终投'),back=h('button.pill',{type:'button',onclick(){sz=1;ry=rx=0;S.value=100;R.value=0;put()}},'放正');
 fit();
 return [h('p.lead',{},'输入几个字，投到眼前。用手指撑开可以放大，拨动可以旋转；使用鼠标时，拖动旋转，滚轮放大。'),h('div.ask',{},inp,off1),st,
  h('div.knobs',{},h('label',{},'大小',S),h('label',{},'转',R),h('div',{style:'display:flex;gap:16px;align-items:center;flex-wrap:wrap'},h('div.cols',{},cs),back))]}

const NS='http://www.w3.org/2000/svg';
function sv(t,a,...k){const e=document.createElementNS(NS,t);for(const n in a)e.setAttribute(n,a[n]);e.append(...k);return e}

/* 楼层数字：投在电梯口那片光里。字形是这里自己画的，60×100 一格，竖粗横细，转角是切面 */
const GL=['M20 0H60V80L40 100H0V20ZM26 8L18 16V92H34L42 84V8Z',
 'M22 0H42V84L26 100H24V18L6 26V14Z',
 'M0 8L8 0H40L60 20V54H18V92H60L52 100H0V46H42V20L30 8Z',
 'M0 8L8 0H40L60 20V80L40 100H0L8 92H30L42 80V54H14V46H42V20L30 8Z',
 'M0 0H18V46H42V18L60 2V84L42 100V54H0Z',
 'M60 0L52 8H18V46H40L60 66V80L40 100H0L8 92H30L42 80V66L30 54H0V0Z',
 'M60 0L52 8H30L18 20V46H40L60 66V80L40 100H0V20L20 0ZM18 54V92H32L42 82V66L30 54Z',
 'M0 8L8 0H60V24L36 100H17L42 22V8Z',
 'M20 0H60V42L52 50L60 58V80L40 100H0V58L8 50L0 42V20ZM28 8L18 18V46H42V8ZM18 54V92H32L42 82V54Z',
 'M0 100L8 92H30L42 80V54H20L0 34V20L20 0H60V80L40 100ZM42 46V8H28L18 18V34L30 46Z'];
let gid=0;
function floor(){
 const id='lc'+(++gid),g=sv('g',{}),s=sv('svg',{viewBox:'0 0 200 150',role:'img'},
  sv('defs',{},sv('linearGradient',{id,x1:0,y1:0,x2:1,y2:1},...[[0,'#2f7fd0'],[.46,'#1b5cab'],[.46,'#0d3f86'],[1,'#0a2f6b']].map(([o,c])=>sv('stop',{offset:o,'stop-color':c})))),g);
 const box=h('div.lou',{},s);let now=null,run=0;
 const draw=n=>{const ds=[...String(n)],w=ds.length*60+(ds.length-1)*14,o=sv('g',{class:'n'}),k=sv('g',{transform:`translate(${100-w/2} 25)`});
  ds.forEach((d,i)=>{const p=(c,a)=>sv('path',{class:c,d:GL[d],'fill-rule':'evenodd',...a}),x=i*74;
   k.append(sv('g',{transform:`translate(${x} 0)`},p('t2',{transform:'translate(5 5)'}),p('t1',{transform:'translate(2.5 2.5)'}),p('f',{fill:`url(#${id})`}),p('e',{})))});
  o.append(k);return o};
 function set(n,up){const old=g.lastChild,o=n==null?null:draw(n);now=n;
  if(!o||calm||!old){g.replaceChildren(...(o?[o]:[]));return}
  const d=up?1:-1,op={duration:520,easing:'cubic-bezier(.45,0,.2,1)',fill:'both'};g.replaceChildren(old,o);   // 上楼：旧的往上走，新的从底下来
  old.animate([{transform:'none',opacity:1},{transform:`translateY(${-150*d}px)`,opacity:0}],op).onfinish=()=>old.remove();
  o.animate([{transform:`translateY(${150*d}px)`,opacity:0},{transform:'none',opacity:1}],op)}
 box.go=n=>{const me=++run;s.setAttribute('aria-label',n==null?'空着':n+'楼');
  if(n==null||calm||now===n)return set(n);
  let c=now==null?Math.max(1,n-4):now;if(Math.abs(n-c)>4)c=n-4*Math.sign(n-c);if(now==null)set(c);
  (function step(){if(me!==run||c===n)return;later(()=>{if(me!==run)return;const u=n>c;c+=u?1:-1;set(c,u);step()},760)})()};
 return box}

/* 体验馆：图没有来的时候，先画一间屋子 */
function room(i){
 const s=sv('svg',{viewBox:'0 0 1600 900',preserveAspectRatio:'xMidYMid slice','aria-hidden':'true'}),A=(t,a,...k)=>{const e=sv(t,a,...k);s.append(e);return e};
 const L=430,R=1170,T=210,B=620;                       // 里墙
 const pal=[['#f4f2f3','#e7e3e5','#dbd6d9','#fbfafb'],['#171722','#0f0f18','#3b3a40','#08080e'],['#4b5876','#3b4661','#4c4a57','#2b3349'],['#8a4a3c','#733a2f','#4c2a25','#5a2e27'],['#eaf3fb','#dbe9f6','#cbdff0','#f5fafe']][i];
 A('rect',{width:1600,height:900,fill:pal[0]});A('path',{d:`M0 0L${L} ${T}V${B}L0 900Z`,fill:pal[1]});A('path',{d:`M1600 0L${R} ${T}V${B}L1600 900Z`,fill:pal[1]});
 A('path',{d:`M0 900L${L} ${B}H${R}L1600 900Z`,fill:pal[2]});A('path',{d:`M0 0L${L} ${T}H${R}L1600 0Z`,fill:pal[3]});
 const at=(side,u,v)=>{const x=side<0?L*u:1600-(1600-R)*u,top=T*u,bot=900+(B-900)*u;return [x,top+(bot-top)*v]};
 const quad=(side,u1,u2,v1,v2,a)=>{const p=[at(side,u1,v1),at(side,u2,v1),at(side,u2,v2),at(side,u1,v2)];return A('polygon',{points:p.map(q=>q.map(n=>n.toFixed(1)).join()).join(' '),...a})};
 const man=(x,y,k,c)=>{A('circle',{cx:x,cy:y-70*k,r:10*k,fill:c});A('path',{d:`M${x-13*k} ${y}V${y-46*k}q0 -12 ${13*k} -12t${13*k} 12V${y}Z`,fill:c})};
 if(i===1){                                             // 广寒：灰地黑天，一盏一盏灯，门框包着棉花
  for(let n=0;n<34;n++)A('circle',{cx:(n*397)%1600,cy:(n*131)%200,r:1+n%3*.7,fill:'#fff',opacity:.7});
  A('circle',{cx:960,cy:95,r:44,fill:'#6fb0ee'});A('path',{d:'M930 80q22 -26 44 -8t18 32q-20 14 -34 0t-28 -24Z',fill:'#fff',opacity:.85});
  for(const sd of [-1,1])for(const [a,b] of [[.12,.34],[.48,.62],[.72,.82],[.89,.96]]){quad(sd,a,b,.42,.93,{fill:'#2a2830',stroke:'#f3efe9','stroke-width':16*(1.05-a),'stroke-linejoin':'round'});const [x,y]=at(sd,(a+b)/2,.33);A('circle',{cx:x,cy:y,r:52*(1.1-a),fill:'#ffcf7a',opacity:.16});A('circle',{cx:x,cy:y,r:11*(1.15-a),fill:'#ffe0a0'})}
  A('rect',{x:745,y:430,width:110,height:190,fill:'#2a2830',stroke:'#f3efe9','stroke-width':9,rx:6});A('circle',{cx:800,cy:395,r:34,fill:'#ffcf7a',opacity:.2});A('circle',{cx:800,cy:395,r:7,fill:'#ffe0a0'});man(570,650,1.1,'#5c5a66');man(1040,660,1.2,'#66636e')}
 if(i===2){                                             // 凌霄：水管顺着街，人挨着人
  [['#7fc7e8',.2,20],['#e8b46a',.27,13],['#9bd6a4',.33,9]].forEach(([c,v,w])=>{for(const sd of [-1,1]){const p=at(sd,0,v),q=at(sd,1,v);A('path',{d:`M${p}L${q}`,stroke:c,'stroke-width':w})}const y=T+(B-T)*v;A('path',{d:`M${L} ${y}H${R}`,stroke:c,'stroke-width':w*.6})});
  for(const x of [520,800,1080]){A('path',{d:`M${x-44} ${T}L${x-190} ${B}H${x+190}L${x+44} ${T}Z`,fill:'#fff3cf',opacity:.09});A('rect',{x:x-44,y:T,width:88,height:9,fill:'#fff3cf'})}
  const c=['#e6a35c','#f2d06b','#7fb0e0','#d9897b','#a7c98c','#c7a5e0'];for(let r=0;r<3;r++)for(let n=0;n<12+r*2;n++){const x=(r===2?20:260-r*150)+n*((r===2?1560:1080+r*300)/(11+r*2));if(r===2&&Math.abs(x-800)<120)continue;man(x,650+r*85,.95+r*.45,c[(n*5+r)%6])}}
 if(i===3){                                             // 阿尔法：一道门接一道门，手掌的温度
  for(const sd of [-1,1])for(const [a,b] of [[.08,.36],[.5,.66],[.77,.87]]){quad(sd,a,b,.3,.95,{fill:'#5b5f66',stroke:'#30343a','stroke-width':10*(1.1-a)});quad(sd,a+.03,b-.03,.38,.6,{fill:'none',stroke:'#7b8088','stroke-width':3})}
  for(let k=0;k<4;k++){const w=300-k*62,hh=330-k*62;A('rect',{x:800-w/2,y:B-hh,width:w,height:hh,rx:18,fill:['#5b5f66','#4f535a','#44484e','#3a3d43'][k],stroke:'#2b2e33','stroke-width':7})}
  const [hx,hy]=at(1,.22,.55);for(const [r,o] of [[92,.16],[62,.26],[36,.5]])A('ellipse',{cx:hx,cy:hy,rx:r*.7,ry:r,fill:'#ff9a4d',opacity:o});
  const [wx,wy]=at(-1,.43,.36);A('ellipse',{cx:wx,cy:wy,rx:25,ry:38,fill:'#f3c9bd',stroke:'#30343a','stroke-width':6});A('path',{d:`M${wx-23} ${wy+10}q23 -14 46 0q-6 26 -23 26t-23 -26Z`,fill:'#b5583f'});man(hx-70,790,2,'#e7c9b8')}
 if(i===4){                                             // 索菲亚：还是图纸
  const g=(d,w=2)=>A('path',{d,fill:'none',stroke:'#4f8fcc','stroke-width':w,opacity:.8});for(let x=0;x<=1600;x+=80)A('path',{d:`M${x} 900L${L+(R-L)*x/1600} ${B}`,stroke:'#9dc2e4','stroke-width':1});for(let k=1;k<6;k++){const y=B+(900-B)*(k/6)**1.7;A('path',{d:`M0 ${y}H1600`,stroke:'#9dc2e4','stroke-width':1})}
  [[800,300],[610,150],[1000,170]].forEach(([x,r])=>{g(`M${x-r} ${B}A${r} ${r*1.15} 0 0 1 ${x+r} ${B}`,3);for(let k=1;k<4;k++){g(`M${x-r*k/4} ${B}A${r*k/4} ${r*1.15} 0 0 1 ${x+r*k/4} ${B}`,1);g(`M${x-r*Math.sqrt(1-(k/4)**2)} ${B-r*1.15*k/4}H${x+r*Math.sqrt(1-(k/4)**2)}`,1)}});
  const c=['#e58b6b','#f0b94f','#6aa9dc','#b48ad6','#77bf8b','#d98bb4','#8a6a58'];[[330,760],[1270,760],[520,690],[1090,690]].forEach(([x,y],t)=>{const k=t<2?1.25:.9;for(let n=0;n<4;n++)man(x+(n-1.5)*58*k,y-8,k,c[(n+t*2)%7]);A('ellipse',{cx:x,cy:y,rx:110*k,ry:24*k,fill:'#fff',stroke:'#4f8fcc','stroke-width':2})})}
 A('path',{d:`M0 0L${L} ${T}H${R}L1600 0M${L} ${T}V${B}M${R} ${T}V${B}M0 900L${L} ${B}H${R}L1600 900`,fill:'none',stroke:i&&i<4?'#fff':'#a79da3','stroke-width':2,opacity:i?.28:.7});
 const y=800,c='#8d8890',d='#3b3036';A('ellipse',{cx:800,cy:y+4,rx:74,ry:13,fill:'#000',opacity:.2});   // 站着不动的那一位
 A('path',{d:`M778 ${y}V${y-120}H822V${y}H804V${y-90}H796V${y}Z`,fill:d});A('path',{d:`M752 ${y-104}L760 ${y-206}Q764 ${y-232} 800 ${y-232}T840 ${y-206}L848 ${y-104}Z`,fill:c});A('ellipse',{cx:800,cy:y-262,rx:25,ry:30,fill:d});A('path',{d:`M775 ${y-262}V${y-226}Q800 ${y-214} 825 ${y-226}V${y-262}Z`,fill:d});
 return s}
function hall(x){
 const rm=h('div.room',{}),lf=sv('svg',{viewBox:'0 0 40 40',class:'leaf','aria-hidden':'true'},sv('path',{d:'M20 38Q19 28 20 24Q8 26 2 14Q8 3 18 6L20 11L22 6Q32 3 38 14Q32 26 20 24',fill:'#f6c62f'}));
 const n=h('h3',{},''),c=h('p',{},''),v=h('p.voice',{'aria-live':'polite'},'');let at=0,busy=0,since=0,warned=0;
 x.s.forEach((s,i)=>{const r=room(i);if(!i)r.classList.add('on');rm.append(r);find(s.no).then(u=>{if(u){const im=h('img',{src:u,alt:C[s.no].alt,class:rm.children[i].classList.contains('on')?'on':''});rm.children[i].replaceWith(im)}})});rm.append(lf);
 const cp=h('div.hallcap',{});const show=()=>{cp.replaceChildren(cap(D.caps[x.s[at].no]));n.textContent=at?x.s[at].n:'四面白墙';c.textContent=x.s[at].c+(/[。]$/.test(x.s[at].c)?'':'。')};
 const b=h('button.go',{type:'button',onclick(){if(busy)return;
  if(at&&!warned&&Date.now()-since<6000){warned=1;v.textContent=x.wait;return}
  const to=at%4+1;busy=1;warned=0;b.disabled=true;v.textContent=x.say[0];lf.classList.remove('on');[...rm.children].forEach((e,i)=>{if(e!==lf)e.classList.toggle('on',i===0)});at=0;
  later(()=>{at=to;[...rm.children].forEach((e,i)=>{if(e!==lf)e.classList.toggle('on',i===to)});v.textContent=x.say.join('　');show();if(to===1&&!calm)lf.classList.add('on');later(()=>{busy=0;b.disabled=false;since=Date.now();b.textContent='换一处'},1500)},calm?300:1900)}},'站好了');
 show();return [h('div.hall',{},rm,h('div.under',{},h('div',{},n,c,v),b)),cp]}

function halves(k,t){k=k.flat(9).filter(Boolean);const m=k.filter(e=>e.classList&&e.classList.contains('more'));if(!m.length||['hear','fly','ban','jia'].includes(t))return k;return h('div.halves',{},h('div',{},k.filter(e=>!m.includes(e))),h('div',{},m))}

/* 页 */
const title=t=>document.title=(t?t+' · ':'')+'未来汉语＋';
function tile(c){const w=!c.r.startsWith('3:4');return h('a.tile'+(w?'.w':''),{href:'#/'+c.no},pic(c),h('b',{},c.n),h('span',{},c.do))}
const wallOf=k=>D.cards.filter(c=>c.sec===k&&!/^B[6789]$/.test(c.no));
const NAME={zhong:'众生',keji:'科技',cheng:'城和家'};
/* 街口：图来了，图里每一位都能点；图没有来，点名字 */
function street(op){
 const box=h('div.c-y',{'aria-live':'polite'}),nm=[],go=i=>{const j=D.jie[i];
  [nm,op.spots].forEach(l=>l.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i))));
  box.className='c-'+C[j.to].c;box.replaceChildren(h('div.cap',{},h('div.who',{},h('h3',{},j.n),j.tag?h('span',{},'＊'+j.tag):null),lines0(j),h('p.into',{},'进入材料'),mats(j.m),h('p',{},h('a',{href:'#/'+j.to},'书里的一位，'+C[j.to].n))))};
 D.jie.forEach((j,i)=>{nm.push(h('button.pill',{type:'button',onclick:()=>go(i)},j.n))});
 op.spots=D.jie.map((j,i)=>h('button.spot',{type:'button','aria-label':j.n,style:`left:${j.at[0]}%;top:${j.at[1]}%;width:${j.at[2]}%;height:${j.at[3]}%`,tabindex:-1,onclick:()=>go(i),onmouseenter:()=>nm[i].classList.add('zhi'),onmouseleave:()=>nm[i].classList.remove('zhi')}));
 go(0);return h('div.street',{},h('div.names',{},nm),box)}

/* 整本书：PDF 是按钮，epub 在底下作一行小字 */
const tome=()=>h('section.part.tome',{id:'shu'},
 h('a.cov',{href:'book/chinese2080.pdf',download:'《未来汉语＋》第二版 陈文戈.pdf',tabindex:-1,'aria-hidden':'true'},h('img',{src:'assets/cover.webp',alt:'',width:640,height:900})),
 h('div',{},h('h2',{},'他们的话，书里还有很多'),h('p',{},'《未来汉语＋》，第二版。带你去看2080年。'),
  h('p.get',{},h('a.go',{href:'book/chinese2080.pdf',download:'《未来汉语＋》第二版 陈文戈.pdf'},'下载 PDF'),h('small',{},'21 MB')),
  h('p.alt',{},'在手机或阅读器上看，可以用 ',h('a',{href:'book/chinese2080.epub',download:'《未来汉语＋》第二版 陈文戈.epub'},'epub'),'，13 MB')));

const P={
hua(t){title(t);const f=D.read[t];return [h('div.wrap',{},h('article.read',{},h('p',{},h('button.pill',{type:'button',onclick(){route.n>1?history.back():location.hash='#/'}},'回到图上')),h('h1',{},segs(t)),f.map(b=>b.k==='t'?table(b.r):b.k==='cap'?h('p.tcap',{},b.t):one(b,b.w))))]},
home(){title('');
 const S=[['y','明天我去看你。','B15'],['o','我信，你中午吃了蒜。','A8'],['r','何故须走？','A10'],['b','祝您生活愉快。','A11'],['k','放。','A12'],['g','摸着没影。','B4'],['p','站稳了，到了。','B5']];
 const op=h('div.pic',{},h('div.mosaic',{},S.map(s=>h('a.c-'+s[0],{href:'#/'+s[2]},s[1]))));
 find('街口').then(u=>{if(u){op.classList.add('img');op.replaceChildren(h('img',{src:u,alt:'2075年，南方一个小县城的街口，清晨'}),...op.spots)}});
 return [h('div.wrap',{},h('div.open',{},op,h('h1',{},segs('2080年，他们这样说话。')),h('p.say',{},'每个字您都认识。说话的有人，有猫，有鹦鹉，也有一台扫地的机器。点一位，听他说。'),
   h('p.where',{},h('b',{},'小城的街口'),'2075年，清晨。这只是一个小县城。'),street(op)),
  tome(),
  h('section.part',{},h('div.head',{},h('h2',{},'跟两个孩子说句话'),h('a',{href:'#/A1'},'玲玲和俊宇')),h('div.do.c-y',{style:'margin-top:0'},X.hear({...D.x.A1,more:null}))),
  h('section.part',{},h('div.head',{},h('h2',{},'协作文言'),h('a',{href:'#/wen'},'跟AI赶一篇稿子，安装技能')),h('a.wentie.c-b',{href:'#/wen'},h('i.kong',{'aria-hidden':'true'}),h('i.zhui',{'aria-hidden':'true'}),h('b',{},SI.wen.ru[0]),h('span',{},SI.wen.ru[1]))),
  h('section.part',{},h('div.head',{},h('h2',{},'众生'),h('a',{href:'#/zhong'},'都看看')),h('div.wall',{},['A5','A17','A10','A16','A12','A15'].map(n=>tile(C[n])))),
  h('section.part',{},h('div.head',{},h('h2',{},'站着不动，走四座城'),h('a',{href:'#/B5'},'体验馆')),hall(D.x.B5)),
  h('section.part',{},h('div.head',{},h('h2',{},'科技'),h('a',{href:'#/keji'},'都看看')),h('div.wall',{},['B1','B14','B4','B15'].map(n=>tile(C[n])))))]},
zhong(){title('众生');return [h('div.wrap',{},h('div.intro',{},h('h1',{},'众生'),h('p',{},'有的生来便是，有的后来转成，有的由人制造。站在街上，未必看得出来，一开口便能分辨。')),h('div.wall',{},wallOf('zhong').map(tile)))]},
keji(){title('科技');return [h('div.wrap',{},h('div.intro',{},h('h1',{},'科技'),h('p',{},'字和人投到眼前，人站着不动，景物自行到来。还有一个每天早上按一下的小按钮。')),h('div.wall',{},wallOf('keji').map(tile)))]},
cheng(){title('城和家');const L=wallOf('cheng'),home=/^B(3[3-9]|4[01])$/;
 return [h('div.wrap',{},h('div.intro',{},h('h1',{},'城和家'),h('p',{},'先到大街上走一走，再逐家敲门。')),h('div.wall',{},L.filter(c=>!home.test(c.no)).map(tile)),
  h('section.part',{},h('div.head',{},h('h2',{},'各回各的窝'),h('a',{href:'#/wo'},'从山上看到水底')),h('div.wall',{style:'margin-top:0'},L.filter(c=>home.test(c.no)).map(tile))))]},
wo(k){if(k&&jiaN(k)>=0)return [h('div.wrap',{},jinmen(k),h('section.part',{},h('div.head',{},h('h2',{},'别家'),h('a',{href:'#/wo'},'十七家都在这里')),h('div.bie',{},menpai(quanjia().filter(q=>q!==k),'.pai'))))];
 title('兽人的家');return [h('div.wrap',{},h('div.intro',{},h('h1',{},'兽人的家'),h('p',{},'散会以后，各回各的窝。从山上到水底，一共十七家。敲一敲门，便可以进去。')),menpai(quanjia()))]},
zi(){title('兽人的专用字');return [h('div.wrap',{},h('div.intro',{},h('h1',{},'兽人的专用字'),h('p',{},'字您都认识，各家用它表示什么，则未必相同。')),zipage())]},
ming(){title('姓什么');return [h('div.wrap',{},h('div.intro',{},h('h1',{},'姓什么？'),h('p',{},'各地来的人日益增多，姓与名分开办理。外国姓用汉字写出，同样是姓。您也可以办理一张。')),h('section.do.c-g',{},idcard()),h('div.wall',{},[tile(C.B79)]))]},
fan(){title('返话');return [h('div.wrap',{},h('div.intro',{},h('h1',{},'返话'),h('p',{},'托付一件事，对方把要办的逐条返回。一听便知，对方是AI。')),h('section.do.c-b',{},fanhua()),h('div.wall',{},[tile(C.B80)]),h('p',{style:'margin-top:34px'},h('a',{href:'#/wen'},'再短一点，跟AI赶一篇稿子')))]},
wen(){title('协作文言');return [h('div.wrap',{},jineng(),
  h('section.do.c-b',{},h('h2',{},'跟AI赶一篇稿子'),h('p.lead',{style:'margin-bottom:26px'},'对面这一位是AI人编辑，胸口有一个投屏孔，肉眼看不见，要用的时候才亮。'),wenyan()),
  ce(),h('section.part',{},h('div.head',{},h('h2',{},'他们正在用'),h('a',{href:'#/zhong'},'都看看')),h('div.wall',{},['B56','B57','B63','B65','B64','B58','B59','B60','B61','B62'].filter(n=>C[n]).map(n=>tile(C[n])))),h('div.more.c-b',{style:'margin-top:60px'},h('h3',{style:'margin-bottom:12px'},'进入材料'),mats(['协作文言','猫女之舞','对机器说的话'].filter(t=>D.read[t]))))]},
ti(){title('体验');const NEW=[['wen','b','跟AI赶一篇稿子','协作文言'],['wo','o','敲十七家的门','兽人的家'],['zi','r','一个字，三家说','兽人的专用字'],['B32','b','到窗口报一报','单飞，双飞，群飞'],['B35','p','看谁飞得远','飞到对着的那一头'],['A23','g','把桌椅拿掉','传统班和混合班'],['ming','g','办一张身份证','姓什么？'],['fan','b','托AI办一件事','返话']];
 const nw=h('section.part',{style:'margin-top:52px'},h('h2',{style:'margin-bottom:18px'},'新添的'),h('div.flips',{},NEW.map(([k,c,a,b])=>h('a.flip.c-'+c,{href:'#/'+k,style:'background:var(--c);text-decoration:none'},h('b',{},a),h('small',{style:'color:var(--ink)'},b)))));
 const G=[['说',['A1','A11','A18','A19','A22']],['看',['B1','B5','B4','B12','B14']],['听',['B16','A13','A4','A17','B15']]];
 return [h('div.wrap',{},h('div.intro',{},h('h1',{},'体验'),h('p',{},'每一项一两分钟，不必按照次序。')),nw,G.map(([n,l])=>h('section.part',{style:'margin-top:52px'},h('h2',{style:'margin-bottom:18px'},n),h('div.flips',{},l.map(k=>h('a.flip.c-'+C[k].c,{href:'#/'+k,style:'background:var(--c);text-decoration:none'},h('b',{},C[k].do),h('small',{style:'color:var(--ink)'},C[k].n)))))))]},
card(no){
 if(/^B[6789]$/.test(no))no='B5';
 const c=C[no],x=D.x[no],row=(k,v)=>v?[h('dt',{},k),h('dd',{},v)]:[];title(c.n);
 const L=wallOf(c.sec),i=L.indexOf(c),a=L[(i-1+L.length)%L.length],b=L[(i+1)%L.length];
 const turn=h('nav.turn',{'aria-label':'前后'},h('a',{href:'#/'+a.no},h('small',{},'前一张'),a.n),h('a',{href:'#/'+b.no},h('small',{},'后一张'),b.n));
 if(x&&x.t==='hall')return [h('div.wrap',{},hall(x),h('div.intro',{},h('h1',{},'体验馆'),h('p',{},'步定景移。每处投影一刻钟，结束以后，原地更换一处。这里无须等那么久。'),h('p',{style:'color:var(--sub);font-size:16px'},'见附赠小说')),turn)];
 return [h('div.wrap',{},h('article.card'+(c.r==='3:4'?'.tall':''),{},h('div.c-'+c.c,{},pic(c,ratio(c),1),c.pl?h('p.where',{},c.pl):null,cap(D.caps[no])),h('div',{},h('h1',{style:'font-size:clamp(30px,3.6vw,46px)'},c.n),
   c.q&&c.q.replace(/[。？！]+$/,'')!==c.n.replace(/[。？！]+$/,'')?h('blockquote.said',{},c.q):null,h('dl',{},row('本体',c.b),row('写作',c.p),row('会多少字',c.z),row('见',c.s&&(c.s==='附赠小说'?c.s:`《${c.s}》`))))),
  x?h('section.do.c-'+c.c,{},h('h2',{},c.do),halves(X[x.t](x,no),x.t)):null,turn)]}
};
/* 新结构：八个栏目，栏目底下放模块。旧网址都还在 */
const YEAR={A1:2057,A2:2057,A3:2070,A4:2067,A7:2065,A14:2057,A22:2072,B1:2060,B11:2075,B12:2040,B13:2055,B14:2047,B50:2063,B54:2075,B55:2065,B56:2080,B57:2080,B58:2080,B59:2080,B60:2080,B61:2080,B62:2080,B63:2075,B64:2075,B65:2065,B66:2075,B67:2075,B68:2075,B69:2075,B70:2075,B71:2040,B72:2057,B73:2052,B74:2062,B75:2076,B76:2078,B77:2078,B78:2050,B79:2076,B80:2055,B81:2070,B82:2069,B83:2070,B84:2061,B85:2066,B86:2074,B87:2070,B88:2080,B89:2066,B90:2075,B91:2075,B92:2075,B93:2080,B94:2071,B95:2074,B96:2060,B97:2060,B98:2040,B99:2075,B100:2075,B101:2075,B102:2075,B103:2075,B104:2075,B105:2075,B106:2075,B107:2075,B108:2075,B109:2075,B110:2075,B111:2075,B112:2075,B114:2075};
D.cards.forEach(c=>{if(c.y)YEAR[c.no]=c.y});
const has=n=>C[n]&&!/^B[6789]$/.test(n);
const xian=l=>l.map((n,i)=>[n,i]).sort((a,b)=>!!TU[b[0]]-!!TU[a[0]]||a[1]-b[1]).map(q=>q[0]);   // 图到了的排在前头
const QUN=[
 ['人','真人和AI人','有的生来是人，有的由人做成，在同一条街上过日子。','A1',['A2','A3','A4','B115','B118','B128','B72','B117','B150','B57','B129','B63','B134','B88','B130','B89','B137','B94','B96','A21','B79']],
 ['兽人','兽人','先是人，后来有了兽的那一半。','A7',['A5','A6','B120','A8','B156','A9','B157','A22','B121','B45','B139','B66','B151','B84','B152','B148','B122','B138']],
 ['接字','接了字的','猫、狗、鹦鹉、鲤鱼，接了字便会说话。','A17',['A18','B119','A19','B123','A20','B147','B44','B149','B95','B143','A23']],
 ['古人','古人','字库只收古书里有的字。今天的东西，他们另有叫法。','A10',['B145','B92','B65','B61','B70']],
 ['虚人','虚人和神人','一种伸手会穿过去，一种手能变成别的。','A15',['A14','B20','B24','B25']],
 ['工人','工人和小库','整天在帮忙，话不多。','A11',['B140','B52','B131','A16','B141','B155']]];
const GAO=[
 ['天舟','一座会飞的城','#1b1430','#ffe9c9',['B165','B99','B100','B102','B101','B104','B114','B103','B111','B112','B110','B109','B108','B107','B105','B106','B113']],
 ['火星','走二十分钟的信','#3b1713','#ffd9c9',['B126','B29','B162','B55']],
 ['月球','抬头看得见地球','#15151f','#e9e6ff',['B125','B30','B153','B54','B161','B83','B124','B31']],
 ['天上','先报批，后起飞','#2f6fb5','#eaf5ff',['B42','B32','B64','B35']],
 ['屋顶和梁上','有的人家没有屋顶','#a9d6f5','#17324a',['B33','B158','B34','B36']],
 ['街上','什么人都有','#ffe59a','#3c2c00',['B27','B163','B116','B26','B154','B28','B160','B50','B51','B71','B74','B67','B77','B78','B82','B87']],
 ['家里','门关上以后','#ffc9a3','#42200a',['B38','B133','B40','B142','B39','B115','B37','B132','B75','B143','B144','B164','B135','B136','B76','B73','B81','B80','B86','B97','B98']],
 ['水底','沉到底','#0f4a55','#d5fbff',['B41','B159']]];
const JI=[
 ['投屏','投到眼前','字、人、景物，都从一只圆座里出来。','B2',['B1','B3','B4','B5','B10','B11','B21','B22','B23']],
 ['灯','无影灯','一整面屋顶都能投。','B17',['B18','B19']],
 ['字库','字和格','机器有多少字，胸口写着。','B12',['B13']],
 ['飞','飞行和掌舵','字浮在自己眼前，别人看不见。','B43',['B46']],
 ['仿生','仿生学','做出来的，会动，会躲。','B69',['B68','B66','B67','B70']],
 ['日常','每天都用','几十年里，用的人变了，东西还在原处。老式的电梯，有的小县城还在用。','B14',['B15','B16']]];
const MU=['B56','B58','B59','B62','B61','B60'];
const TAI=[['台上和台下','A12',['A13','B146','A15','B85','B20']],['走失和招领','B91',['B90','B92','B93']],['散场以后','B47',['B48','B53','B19']]];
const TAISET=new Set([...MU,...TAI.flatMap(t=>[t[1],...t[2]])]);
const LAN=[['zhong','众生','他是谁','A5','o'],['cheng','城和家','住在哪里','B38','y'],['keji','科技','用什么','B2','p'],['nian','年代','哪一年','B71','g'],['shuo','说话','怎么说','A1','b'],['tai','台上','演给谁看','B58','k'],['xin','落地以后','到了那边','B113','o'],['ti','体验','动手试试','B1','r'],['wen','协作文言','一起办事','B56','b']];
const CI=['投屏','终投','接字','绕说','兽语','扑','啄','信','虚人','舞人','猫女','近代人','改造人','仿生蝶','无影灯','电梯','点名','入言','凌霄','广寒'];
const txt=bs=>bs.map(b=>b.k==='t'?b.r.flat().join('　'):b.t||'').join('\n');
let RT=null;const reads=()=>RT||(RT=Object.fromEntries(Object.entries(D.read).map(([t,b])=>[t,txt(b)])));
const cnt=(s,w)=>s.split(w).length-1;
let CC=null;
function ci(w){CC=CC||{};if(CC[w])return CC[w];const R=reads();
 const ms=Object.keys(R).map(t=>[t,cnt(R[t],w)+(t.includes(w)?20:0)]).filter(q=>q[1]).sort((a,b)=>b[1]-a[1]).slice(0,5).map(q=>q[0]);
 const cs=D.cards.filter(c=>has(c.no)).map(c=>{const p=D.caps[c.no];const s=c.n+(c.b||'')+(p?p.d.map(d=>d.w+d.t).join(''):'');return [c.no,cnt(s,w)*3+(p&&p.m[0]===ms[0]?1:0)]}).filter(q=>q[1]).sort((a,b)=>b[1]-a[1]).slice(0,6).map(q=>q[0]);
 const say=[];for(const t of ms){for(const b of D.read[t])if(b.k==='d'&&b.w&&b.t.includes(w)&&b.t.length<60&&!/[①②]|^（?[名动]）/.test(b.t)){say.push([b,t]);break}if(say.length>2)break}
 return CC[w]={w,ms,cs,say}}
const words=no=>{const c=C[no],p=D.caps[no],s=c.n+(p?p.d.map(d=>d.w+d.t).join('')+p.m.join(''):'');return CI.filter(w=>s.includes(w)||ci(w).cs.slice(0,4).includes(no)).slice(0,5)};
const ciLink=w=>h('a.pill',{href:'#/ci/'+encodeURIComponent(w)},w);

const strip=l=>{const s=h('div.liu',{tabindex:'0',role:'region','aria-label':'可以左右滑'},(LOCAL?l:xian(l)).filter(has).map(n=>tile(C[n])));return s};
/* 一幕：图在一边，话在另一边，一句一句听 */
function mu(no){const c=C[no],p=D.caps[no],d=p&&p.d.length?p.d:null;
 return h('div.mu.c-'+c.c+(c.r==='3:4'?'.shu':''),{},h('a.mupic',{href:'#/'+no,'aria-label':c.n},pic(c,ratio(c))),h('div.muhua',{},h('h3',{},c.n),c.pl?h('p.shui',{},c.pl):null,d?talk(d):null,h('p.mudo',{},h('a.go',{href:'#/'+no},D.x[no]?c.do:'走近看看'))))}
const kuai=(id,n,sub,...k)=>h('section.kuai',{id:'k-'+id},h('div.head',{},h('h2',{},n),sub?h('span.shui',{},sub):null),...k);
const jump=ks=>h('nav.jump',{'aria-label':'这一栏里有什么'},ks.map(([id,n])=>h('button.pill',{type:'button',onclick(){const e=document.getElementById('k-'+id);scrollTo({top:e.getBoundingClientRect().top+scrollY-top0(),behavior:calm?'instant':'smooth'})}},n)));
const top0=()=>document.querySelector('.top').getBoundingClientRect().bottom+14;
const men=l=>h('div.men',{},l.map(([k,c,a,b])=>h('a.c-'+c,{href:'#/'+k},h('b',{},a),h('small',{},b))));
/* 选一群，看一幕，再看同伴 */
function qun(G,at0){const o=h('div',{'aria-live':'polite'}),bs=G.map((g,i)=>h('button',{type:'button',onclick:()=>go(i)},pic(C[g[3]],1),h('b',{},g[1])));
 const go=i=>{const g=G[i];bs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));o.replaceChildren(h('p.lead',{},g[2]),mu(g[3]),g[4].some(has)?strip(g[4]):'')};go(at0||0);
 return h('div.qun',{},h('div.quns',{},bs),o)}

/* 年代：一根轴，十站 */
function zhou(y0,mini){
 const S=D.x.B15.pages,L=Object.fromEntries(D.x.B16.pages.map(p=>[p.h,p])),Y=S.map(p=>+p.h);
 const near=y=>D.cards.filter(c=>has(c.no)&&YEAR[c.no]&&YEAR[c.no]>=y&&YEAR[c.no]<y+5).map(c=>c.no);
 const o=h('div',{'aria-live':'polite'}),n=h('b.nianshu',{}),r=h('input',{type:'range',min:0,max:Y.length-1,value:0,'aria-label':'年份',oninput:()=>go(+r.value)}),tk=h('div.ke',{},Y.map((y,i)=>h('button',{type:'button',onclick:()=>go(i)},String(y))));
 function go(i){r.value=i;const y=Y[i],p=S[i],e=L[y],ns=near(y);n.textContent=y;r.setAttribute('aria-valuetext',y+'年');[...tk.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  const f=e&&(e.b.find(b=>b.k==='d')||{}).w;
  o.replaceChildren(h('div.zhan2',{},h('div',{},h('p.shui',{},'这一年，要去看一个人，这样说'),h('p.zhanhua',{},segs(p.big)),all(p.b)),
    ns.length?h('div.zhantu',{},tile(C[ns[0]])):e?h('div.dian',{},h('h3',{},'老楼的电梯口，'+e.sub),all(e.b.slice(0,5))):null),
   ...(mini?[h('p',{style:'margin-top:22px'},h('a.go',{href:'#/nian/'+y},'在'+y+'年多待一会儿'))]:[
   ns.length>1?h('div',{},h('h3.xiao',{},'这几年里'),strip(ns.slice(1))):'',
   ns.length&&e?h('div.dian',{},h('h3',{},'老楼的电梯口，'+e.sub),...talk(e.b).filter(Boolean),h('p',{},h('a',{href:'#/B16'},'把十段都听完'))):'']))}
 const i0=Y.indexOf(y0);go(i0<0?Y.length-1:i0);
 return h('div.zhou',{},h('div.zhoutou',{},n,h('div.gun',{},r,tk)),o)}

/* 词连着词 */
function wang(w0){const o=h('div.wangka',{'aria-live':'polite'}),bs=CI.map(w=>h('button',{type:'button',style:`--s:${(1+Math.min(1.1,ci(w).ms.length*.1+ci(w).cs.length*.1)).toFixed(2)}`,onclick:()=>go(w)},w));
 function go(w){const q=ci(w);const kin=CI.filter(v=>v!==w&&(ci(v).ms.some(m=>q.ms.includes(m))));
  bs.forEach((b,i)=>{b.setAttribute('aria-pressed',String(CI[i]===w));b.classList.toggle('qin',kin.includes(CI[i]))});
  o.replaceChildren(h('b.wangzi',{},w),h('div',{},q.say.map(([b,t])=>h('div.ju',{},one(b,b.w),h('a.shui',{href:'#/hua/'+encodeURIComponent(t)},'《'+t+'》')))),q.cs.length?strip(q.cs):'',h('p.into',{},'进入材料'),mats(q.ms))}
 go(CI.includes(w0)?w0:'接字');return h('div.wang',{},h('div.wangbs',{},bs),o)}

/* 换一位来说 */
function huan(){const G=[['猫人',D.x.A5.rows,'A5'],['蛇人',D.x.A8.rows,'A8'],['萤火虫人',D.x.A9.rows,'A9'],['古人',D.x.A10.rows,'A10']],o=h('div',{'aria-live':'polite'}),bs=G.map((g,i)=>h('button.pill',{type:'button',onclick:()=>go(i)},g[0]));
 const go=i=>{bs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));const g=G[i];o.replaceChildren(h('div.huan.c-'+C[g[2]].c,{},tile(C[g[2]]),flips(g[1])))};go(0);return h('div',{},h('div.chips.hui',{},bs),o)}

/* 一出戏，六幕 */
function xi(){const o=h('div',{'aria-live':'polite'}),ds=h('div.muci',{},MU.map((n,i)=>h('button',{type:'button',onclick:()=>go(i),'aria-label':C[n].n},pic(C[n],16/9),h('span',{},C[n].n))));let at=0;
 const nx=h('button.go',{type:'button',onclick:()=>go((at+1)%MU.length)},'');
 const go=i=>{at=i;[...ds.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));o.replaceChildren(mu(MU[i]));nx.textContent=i===MU.length-1?'从头再来':'下一幕'};go(0);
 return h('div.xi2',{},o,h('div.xia',{},nx),ds)}

Object.assign(P,{
zhong(){title('众生');return [h('div.wrap',{},h('div.intro',{},h('h1',{},'众生'),h('p',{},'有的生来便是，有的后来转成，有的由人制造。站在街上，未必看得出来，一开口便能分辨。'),jump([['qun','碰见谁'],['jia','兽人的家'],['mao','四样猫'],['zi','专用字'],['ming','姓什么']])),
 kuai('qun','今天碰见谁','',qun(QUN)),
 kuai('jia','兽人的家','敲一敲门，便可以进去',menpai(quanjia(),'.pai')),
 kuai('mao','同一张沙发，四样猫','',h('div.do.c-o',{style:'margin-top:0'},X.cats(D.x.A20))),
 kuai('zi','认得字，未必认得意思','',men([['zi','r','一个字，三家说','兽人的专用字'],['wo','o','敲十七家的门','兽人的家'],['A21','g',C.A21.do,'译人'],['A9','y',C.A9.do,'萤火虫人']])),
 kuai('ming','到窗口办一张身份证','',idcardBox()))]},
cheng(){title('城和家');return [h('div.wrap',{},h('div.intro',{},h('h1',{},'城和家'),h('p',{},'从天舟往下走，经过火星、月球和屋顶，一直走到水底。每一层都住着人。'),jump([['wo','兽人的家'],...GAO.map((g,i)=>['g'+i,g[0]])])),kuai('wo','兽人的家','敲一敲门，便可以进去',menpai(quanjia(),'.pai'))),
 h('div.gao',{},GAO.map((g,i)=>h('section.ceng',{id:'k-g'+i,style:`background:linear-gradient(${g[2]} 72%,${(GAO[i+1]||g)[2]});color:${g[3]}`},h('div.wrap',{},h('div.head',{},h('h2',{},g[0]),h('span',{},g[1])),i?null:zoumen(),strip(g[4])))))]},
keji(){title('科技');return [h('div.wrap',{},h('div.intro',{},h('h1',{},'科技'),h('p',{},'字和人投到眼前，人站着不动，景物自行到来。还有一个每天早上按一下的小按钮。'),jump([['ji','六样东西'],['tou','投几个字'],['guan','体验馆'],['deng','一栋楼的灯']])),
 kuai('ji','六样东西','',qun(JI)),
 kuai('tou','投几个字到眼前','',h('div.do.c-p',{style:'margin-top:0'},projector())),
 kuai('guan','站着不动，走四座城','',hall(D.x.B5)),
 kuai('deng','把一栋楼都按亮','',h('div.do.c-y',{style:'margin-top:0'},halves(X.lamps(D.x.B14),'lamps'))))]},
nian(y){title('年代');return [h('div.wrap',{},h('div.intro',{},h('h1',{},'年代'),h('p',{},'从2035年到2080年，每五年停一站，看看同一句话怎样变。电梯口的录音都在一座小县城的一栋老楼里，等电梯还是老样子；稍大一点的城市，“电梯”已经开始化石。')),h('section.kuai',{},zhou(+y||2040)))]},
shuo(w){title('说话');return [h('div.wrap',{},h('div.intro',{},h('h1',{},'说话'),h('p',{},'字还是这些字。对谁说，由谁说，说法便不同。'),jump([['hear','对孩子说'],['huan','换一位说'],['wang','词连着词'],['yi','两位译者'],['duo','再试几样']])),
 kuai('hear','跟两个孩子说句话','',h('div.do.c-y',{style:'margin-top:0'},X.hear({...D.x.A1,more:null}))),
 kuai('huan','换一位来说','先猜，再翻开',huan()),
 kuai('wang','词连着词','点一个词，看它通到哪里',wang(w)),
 kuai('yi','两位译者，同一句话','一位近代人译英语，一位译日语',mu('B88'),strip(['B89','A21'])),
 kuai('duo','再试几样','',men([['fan','b','托AI办一件事','返话'],['B12','y',C.B12.do,'格数'],['B43','g',C.B43.do,'飞行话'],['wen','p','说一声“入言”','协作文言'],['B15','o','同一句话，走了十站','年代'],['A22','k',C.A22.do,'共字']])))]},
tai(){title('台上');return [h('div.tai',{},h('div.wrap',{},h('div.intro',{},h('h1',{},'台上'),h('p',{},'窗里赶稿子，窗外排舞，一共六幕。')),xi())),
 h('div.wrap',{},TAI.map(([n,a,l],i)=>kuai('t'+i,n,'',mu(a),strip(l))),
 kuai('shou','替牠喊一声','',h('div.do.c-k',{style:'margin-top:0'},halves(X.hold(D.x.A12),'hold'))),h('p.into',{style:'margin-top:50px'},'进入材料'),mats(['猫女之舞','招领登记簿','拟人魂','化石，又一层','唱旦角的那位'].filter(t=>D.read[t])))]}
});
/* 落地以后：一根年份的轴，一张会跟着变的线路图 */
const XIN=D.cards.filter(c=>c.sec==='xin').map(c=>c.no);
const NB={2306:'B174',2307:'B167',2310:'B168',2322:'B170',2330:'B169',2336:'B175',2370:'B172',2399:'B166',2400:'B177'};
const LUC={1:'#d8402a',2:'#2468b8',3:'#22875a',4:'#a4570c'},LUN={1:'苏沈线',2:'禹衡线',3:'通海线',4:'环山线'};
function luxian(y0){
 const U=SI.lu,Y=U.nb.map(r=>+r[0]),PO={},ON={},HX=[];
 for(const k in U.l)U.l[k].forEach(([a,x,y])=>{if(a==='.')return;if(a==='H')HX.push([x,y]);else PO[a]=PO[a]||[x,y];(ON[a]=ON[a]||[]).push(+k)});
 for(const a in ON)ON[a]=[...new Set(ON[a])];
 PO.H=[HX.reduce((s,p)=>s+p[0],0)/HX.length,HX[0][1]];
 const nm=(a,y)=>a==='H'?(y<2400?'天船边':'更新城'):a==='郑和'?(y<2400?'郑和村':'郑和港'):a+(y<2400?'村':'镇'),st=k=>U.l[k].map(q=>q[0]).filter(a=>a!=='.');
 const s=sv('svg',{viewBox:'34 56 700 800',class:'luxian',role:'group','aria-label':'公共汽车线路图，每一站都能点'}),gr=sv('g',{}),gh=sv('g',{}),gt=sv('g',{}),go2=sv('g',{});
 s.append(sv('path',{d:'M548 56L640 148H716V262L734 280V56Z',class:'hai'}),...[[560,800],[600,770],[640,790],[520,820],[480,800],[690,780],[660,830],[610,825],[560,845],[700,740],[430,835],[300,820],[250,800],[340,845],[200,835]].map(([x,y])=>sv('path',{d:`M${x-13} ${y}l10 -16 6 8 5 -6 9 14`,class:'shan'})),gr,go2,gh,gt);
 const T=(x,y,t,a)=>{const e=sv('text',{x,y,...a});e.textContent=t;return e};s.append(T(680,100,'海',{class:'haizi','text-anchor':'middle'}));
 s.append(T(PO.卓玛[0]+13,PO.卓玛[1]+5,'山口',{class:'dibiao'}),T(PO.买逊[0],PO.买逊[1]-13,'井',{class:'dibiao','text-anchor':'middle'}));
 const path=p=>'M'+p.map(q=>q[1]+' '+q[2]).join('L'),cut=(k,a,b)=>{const l=U.l[k],i=l.findIndex(q=>q[0]===a),j=l.findIndex(q=>q[0]===b);return l.slice(Math.min(i,j),Math.max(i,j)+1)};
 const L=(d,c,a={})=>sv('path',{d,class:c,...a});
 const zai=(r,d)=>+(U.nb.find(q=>r.test(q[1]))||[d])[0],QT=zai(/四路车全线通车/,2342),T3=zai(/1、2、3号线通车/,2392),T4=zai(/4号线通车/,2398);   /* 年份照年表现读 */
 let yr=2400,from=null,sel='H',ti=null;
 const pan=h('div.lupan',{'aria-live':'polite'}),big=h('b.nianshu',{}),say=h('div.luhua',{'aria-live':'polite'});
 const r=h('input',{type:'range',min:0,max:Y.length-1,value:0,'aria-label':'船历的年份',oninput:()=>{stop();nian(+r.value)}});
 const nx=h('button.pill',{type:'button',onclick(){stop();nian(Math.min(Y.length-1,+r.value+1))}},'下一年'),pv=h('button.pill',{type:'button',onclick(){stop();nian(Math.max(0,+r.value-1))}},'上一年');
 const pl=h('button.go',{type:'button',onclick(){if(ti)return stop();if(+r.value===Y.length-1)nian(0);pl.textContent='停';ti=setInterval(()=>{const i=+r.value+1;nian(i);if(i>=Y.length-1)stop()},2600)}},'从头放一遍');
 const stop=()=>{clearInterval(ti);ti=null;pl.textContent='从头放一遍'};off.push(stop);
 /* 点站 */
 const dots={};
 const lead={};for(const k in U.l)U.l[k].forEach((q,i)=>{const a=q[0];if(a==='.'||lead[a])return;const l=U.l[k],p=l[i-1]||q,n=l[i+1]||q;lead[a]=Math.abs(n[1]-p[1])>Math.abs(n[2]-p[2])*1.6?'d':'r'});
 Object.assign(lead,{苏轼:'l',沈望:'l',荀子:'d',大禹:'d',语棠:'r',应山:'l',见素:'r',屈原:'r',郑和:'l',湘云:'l',袁方:'l',汪渡:'l',一苇:'l',复礼:'l',苗晚:'l',延年:'l',知春:'u',越枝:'d',日新:'u',小妙:'d',雷震:'l',应声:'l',卓玛:'l',舒宁:'d',张衡:'d',半夜:'rd',沈括:'l',景蓝:'rd',仙姑:'u',温故:'u',知新:'d',有余:'u',采和:'d',拐李:'l',有福:'u',来晚:'u'});
 for(const a in PO){const [x,y]=PO[a],H=a==='H',X=ON[a].length>1,w=lead[a],g=sv('g',{class:'lz'+(X?' lzx':'')+(H?' lzH':''),tabindex:'0',role:'button'});
  const t=T(...({r:[x+12,y+5],l:[x-12,y+5],d:[x,y+24],u:[x,y-12],rd:[x+9,y+22]}[H?'l':w]),'',{'text-anchor':H?'end':w==='l'?'end':w==='d'||w==='u'?'middle':'start'});if(H){t.setAttribute('x',x-26);t.setAttribute('y',y+30)}
  g.append(sv('circle',{cx:x,cy:y,r:17,class:'an'}),H?sv('rect',{x:x-21,y:y-13,width:42,height:26,rx:13,class:'d'}):sv('circle',{cx:x,cy:y,r:X?7.5:5,class:'d'}),t);
  g.addEventListener('click',()=>dian(a));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();dian(a)}});dots[a]=[g,t];gt.append(g)}
 const cj=sv('g',{class:'lz mei',tabindex:'0',role:'button','aria-label':'仓颉村'},sv('path',{d:`M116 84L${PO.大禹[0]} ${PO.大禹[1]}`,class:'mei0'}),sv('circle',{cx:116,cy:84,r:17,class:'an'}),sv('circle',{cx:116,cy:84,r:5,class:'d'}),T(128,89,'仓颉',{}));cj.addEventListener('click',()=>dian('仓颉'));cj.addEventListener('keydown',e=>{if(e.key==='Enter')dian('仓颉')});gt.append(cj);
 /* 从一站到一站：四条线最多换一次 */
 function lu(a,b){let best=null;const leg=(k,p,q)=>{const l=st(k);return Math.abs(l.indexOf(p)-l.indexOf(q))},put=(n,x)=>{const c=n+(x.length-1)*3;if(!best||c<best.c)best={c,n,x}};
  for(const k of ON[a]){if(ON[b].includes(k))put(leg(k,a,b),[[k,a,b]]);for(const j of ON[b])if(j!==k)for(const m in ON)if(m!==a&&m!==b&&ON[m].includes(k)&&ON[m].includes(j))put(leg(k,a,m)+leg(j,m,b),[[k,a,m],[j,m,b]])}return best}
 const tag=k=>h('span.luhao',{style:'background:'+LUC[k]},k+'路');
 function dian(a){sel=a;if(from&&from!==a&&a!=='仓颉'){const p=lu(from,a);gh.replaceChildren(...p.x.map(([k,x,y])=>L(path(cut(k,x,y)),'liang',{stroke:LUC[k]})));s.classList.add('zoulu');
   pan.replaceChildren(h('h3',{},nm(from,yr)+'到'+nm(a,yr)),h('ol.lubu',{},p.x.map(([k,x,y])=>h('li',{},tag(k),nm(x,yr)+'上车，'+nm(y,yr)+(y===a?'到了':'换车')))),h('p',{},`一共${p.n}站，`+(p.x.length>1?'换一次车。':'不用换车。')),h('p.shui',{},'一路一辆车，错过了，下一趟是几天以后。'),h('button.pill',{type:'button',onclick(){from=null;dian(a)}},'换一段'));mark([from,a]);from=null;return}
  gh.replaceChildren();s.classList.remove('zoulu');mark([a]);
  if(a==='仓颉'){pan.replaceChildren(h('h3',{},yr<2400?'仓颉村':'仓颉镇'),h('p',{},'过了大禹村，就没有路了。'),h('p',{},yr>=2399?'一百零八村，末一村通了电。':'最远的一村，没有车到。'));return}
  const wk=U.w[a],c={沈望:'B171',郑和:'B169',宋江:'B174',念北:'B170',严缝:'B170',学森:'B175',H:yr<2400?'B113':'B177',苏轼:'B168',应声:'B176'}[a];
  pan.replaceChildren(...[h('h3',{},nm(a,yr)),h('p.luhaos',{},ON[a].map(k=>h('span',{},tag(k),LUN[k]))),
   ON[a].length>1?h('p',{},ON[a].length===4?'四条线都到这里。':'换乘站。'):null,
   {卓玛:h('p',{},'村子守着山口，运货的车也开到这里。'),买逊:h('p',{},'站边有一口井。')}[a]||null,
   ...(wk?wk.map(([v,d])=>h('p',{},`下车再走${'一二三'[d-1]}天，到${v}${yr<2400?'村':'镇'}。`)):[]),
   h('p',{},h('button.go',{type:'button',onclick(){from=a;s.classList.add('dengche');pan.replaceChildren(h('h3',{},'从'+nm(a,yr)+'出发'),h('p',{},'再点一站，看怎么走。'))}},'从这里上车')),
   c&&C[c]&&c!==NB[yr]?h('div.lutu1',{},tile(C[c])):null].filter(Boolean))}
 const mark=l=>{s.classList.remove('dengche');for(const a in dots)dots[a][0].classList.toggle('xuan',l.includes(a))};
 function nian(i){r.value=i;yr=Y[i];const q=U.nb[i];big.textContent=yr;r.setAttribute('aria-valuetext','船历'+yr+'年');pv.disabled=!i;nx.disabled=i===Y.length-1;
  say.replaceChildren(...[h('p',{},q[1].replace(/。?$/,'。')),q[2]?h('p.xinci',{},h('span.shui',{},'从此多了的话'),q[2].split('，').map(w=>h('b',{},w))):null].filter(Boolean));
  const all=yr>=QT,g=[];for(const k of [4,3,2,1]){const l=U.l[k],c=LUC[k];g.push(L(path(l),all?'lu':'lu xu',{stroke:all?c:'#cfc6ca'}));if(yr>=(k<4?T3:T4))g.push(L(path(l),'tie'))}
  if(!all){if(yr>=2310)g.push(L(path(cut(1,'H','沈望')),'lu',{stroke:LUC[1]}));if(yr>=2316)g.push(L(path(cut(3,'H','郑和')),'huo',{stroke:LUC[3]}));if(yr>=2322){g.push(L(path(cut(4,'念北','严缝')),'lu',{stroke:LUC[4]}))}}
  gr.replaceChildren(...g);
  s.classList.toggle('youdian',yr>=2378);s.classList.toggle('zao',!all);cj.classList.toggle('dl',yr>=2399);
  for(const a in dots){dots[a][1].textContent=a==='H'||a==='郑和'?nm(a,yr):a;dots[a][0].setAttribute('aria-label',nm(a,yr));const on=all||a==='H'||yr>=2310&&cut(1,'H','沈望').some(q=>q[0]===a)||yr>=2316&&a==='郑和'||yr>=2322&&(a==='念北'||a==='严缝');dots[a][0].classList.toggle('dan',!on)}
  go2.replaceChildren(...(yr===2330?[sv('path',{d:'M640 96h44l-9 15h-27ZM660 92V64l18 24Z',class:'chuan'})]:[]));
  const c=NB[yr];if(c&&C[c])say.append(h('div.lutu1',{},tile(C[c])));if(!from){gh.replaceChildren();s.classList.remove('zoulu');dian(sel)}}
 const i0=Y.indexOf(+y0);nian(i0<0?Y.length-1:i0);
 return h('div.lubox',{},h('div.luyou',{},h('p.shui',{},'船历'),big,h('div.gun',{},r),h('div.chips.hui',{},pl,pv,nx),say),h('div.luzuo',{},s),pan)}
P.xin=y=>{title('落地以后');return [h('div.wrap',{},h('div.intro',{},h('h1',{},'落地以后'),h('p',{},'先有路，再有铁和机器，再有电，最后有芯片。从落地到更新元年，一共94年。'),jump([['lu','年份和线路图'],['jing','他们那几天'],['ge','各项到了哪里']])),
 kuai('lu','四路公共汽车','拨一拨年份，点一点车站',luxian(y)),
 kuai('jing','他们那几天','',mu('B174'),strip(['B113','B106',...XIN.filter(n=>n!=='B174')])),
 kuai('ge','更新元年，各项到了哪里','先猜相当于地球上的哪一年，再翻开',h('div.do.c-o',{style:'margin-top:0'},flips(SI.lu.xm.map(r=>[r[0],r[2],r[1]])))))]};
/* 走进天舟：另一页，十六处景，能走 */
const zoumen=()=>h('a.zoumen',{href:'zou/'},pic(C.B104,null),h('span',{},h('b',{},'天舟走一走'),h('small',{},'十六处，推开门就到下一处')));
const idcardBox=()=>h('div.do.c-g',{style:'margin-top:0'},idcard());
P.ti=(old=>()=>{title('体验');const T={说:['A1','A11','A18','A19','A22','A7'],看:['B1','B5','B4','B12','B14','B35','B43'],听:['B16','A13','A4','A17','B15'],猜:['A2','A5','A8','A10','A21','A20','B69','B23'],办:[['wen','b','跟AI赶一篇稿子','协作文言'],['fan','b','托AI办一件事','返话'],['ming','g','办一张身份证','姓什么？'],['B32','b','到窗口报一报','单飞，双飞，群飞'],['A23','g','把桌椅拿掉','传统班和混合班'],['wo','o','敲十七家的门','兽人的家'],['zi','r','一个字，三家说','兽人的专用字']]};
 const mk=k=>typeof k==='string'?[k,C[k].c,C[k].do,C[k].n]:k,ks=Object.keys(T);
 return [h('div.wrap',{},h('div.intro',{},h('h1',{},'体验'),h('p',{},'每一项一两分钟，不必按照次序。'),jump(ks.map((k,i)=>['i'+i,k]))),ks.map((k,i)=>kuai('i'+i,k,'',men(T[k].map(mk)))))]})();

/* 图页：从这里往四面走 */
P.card=(old=>no=>{const v=old(no);if(/^B[56789]$/.test(no))return v;
 const c=C[no],p=D.caps[no],y=YEAR[no],used=new Set([no]),pick=l=>{const r=l.filter(n=>has(n)&&!used.has(n)).slice(0,6);r.forEach(n=>used.add(n));return r};
 const same=p?pick(D.cards.filter(q=>D.caps[q.no]&&D.caps[q.no].m.some(m=>p.m.includes(m))).map(q=>q.no)):[];
 const g=[...QUN.map(q=>[q[1],[q[3],...q[4]]]),...JI.map(q=>[q[1],[q[3],...q[4]]]),...GAO.map(q=>[q[0],q[4]]),['台上',[...TAISET]],['落地以后',XIN]].find(q=>q[1].includes(no));
 const gi=g?g[1].indexOf(no):0,near=g?pick([...g[1].slice(gi+1),...g[1].slice(0,gi)]):[],yr=y?pick(D.cards.filter(q=>YEAR[q.no]&&Math.abs(YEAR[q.no]-y)<3).map(q=>q.no)):[],ws=words(no);
 const T=[['同一话里',same,''],[g?g[0]:'',near,''],[y?y+'年前后':'',yr,y?'nian/'+Math.max(2035,Math.min(2080,Math.floor(y/5)*5)):'']].filter(t=>t[1].length);
 if(!T.length&&!ws.length)return v;
 const o=h('div',{'aria-live':'polite'}),bs=T.map((t,i)=>h('button.pill',{type:'button',onclick:()=>go(i)},t[0]));
 const go=i=>{bs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));o.replaceChildren(strip(T[i][1]),T[i][2]?h('p',{},h('a',{href:'#/'+T[i][2]},'到这一年去')):'')};if(T.length)go(0);
 const w=v[0],turn=w.querySelector('.turn');turn.before(h('section.kuai.cong',{},h('h2',{},'从这里往下走'),h('div.chips.hui',{},bs),o,ws.length?h('div.ciban',{},h('span.shui',{},'这几个词，别处也有'),ws.map(ciLink)):null));return v})(P.card);

/* 首页 */
P.home=(old=>()=>{const v=old(),w=v[0],s=[...w.children];
 const lan=h('section.part',{},h('h2',{style:'margin-bottom:22px'},'从哪里看起'),h('div.lan',{},LAN.map(([k,n,b,no,c])=>h('a.c-'+c,{href:'#/'+k},pic(C[no],1.25),h('b',{},n),h('small',{},b)))));
 const nz=h('section.part',{},h('div.head',{},h('h2',{},'今年是哪一年'),h('a',{href:'#/nian'},'一站一站走')),zhou(2040,1));
 const find1=t=>s.find(e=>e.querySelector('h2')&&e.querySelector('h2').textContent===t);
 [find1('众生'),find1('科技')].forEach(e=>e&&e.remove());s[0].after(h('section.part',{},h('div.head',{},h('h2',{},'兽人的家'),h('a',{href:'#/wo'},'十七家都在这里')),h('p.shui',{style:'margin-top:0'},'从山上到水底，敲一敲门，便可以进去。'),menpai(quanjia(),'.pai')),lan);const kid=find1('跟两个孩子说句话');kid.after(nz);lan.after(h('section.part',{},h('div.head',{},h('h2',{},'上船看看'),h('a',{href:'#/cheng'},'再看别的城和家')),zoumen()));w.append(find1('他们的话，书里还有很多'));return v})(P.home);

function route(){
 off.forEach(f=>f());off=[];
 const k=decodeURIComponent(location.hash.replace(/^#\/?/,''))||'home';
 const sec=C[k]?(TAISET.has(k)?'tai':C[k].sec):/^wo/.test(k)?'cheng':/^nian/.test(k)?'nian':/^xin/.test(k)?'xin':k.startsWith('ci/')?'shuo':({zi:'zhong',ming:'zhong',fan:'shuo'})[k]||k;
 const hua=k.startsWith('hua/')&&D.read[k.slice(4)]?k.slice(4):'';
 const wk=k.startsWith('wo/')?k.slice(3):'';
 const v=k.startsWith('xin/')?P.xin(k.slice(4)):k.startsWith('nian/')?P.nian(k.slice(5)):k.startsWith('ci/')?P.shuo(k.slice(3)):wk?P.wo(wk):hua?P.hua(hua):C[k]?P.card(k):(['zhong','keji','cheng','ti','wo','zi','ming','fan','wen','nian','shuo','tai','xin'].includes(k)?P[k]():P.home());
 main.replaceChildren(...v.flat(9).filter(Boolean));
 document.querySelectorAll('.top nav a,.xiazai').forEach(a=>a.getAttribute('href')==='#/'+sec?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 scrollTo({top:0,behavior:'instant'});if(k.startsWith('ci/')){const e=document.getElementById('k-wang');scrollTo({top:e.getBoundingClientRect().top+scrollY-top0(),behavior:'instant'})}if(k==='shu')document.getElementById('shu').scrollIntoView({behavior:'instant'});if(route.n)main.focus({preventScroll:true});route.n=(route.n||0)+1}
addEventListener('hashchange',e=>{if(location.hash==='#main'){history.replaceState(0,'','#/');return}route()});
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus()});
route()})();
