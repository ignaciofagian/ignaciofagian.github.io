// Dolphins and fish leap now and then in open water, or wherever the sea is clicked.
(()=>{
const voy=document.querySelector('.voyage');if(!voy||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
let cv,g;
const small=matchMedia('(max-width:860px)').matches,q=Math.min(devicePixelRatio||1,2),W=460,H=300,Y=205;
// Half-widths of the back and the belly from nose to tail, as a share of the length
const KIND={
 dolphin:{L:104,R:196,H:92,T:1500,back:[.013,.022,.06,.08,.092,.1,.105,.107,.106,.102,.096,.088,.078,.067,.055,.044,.034,.026,.02,.017,.015],belly:[.012,.024,.038,.054,.068,.08,.088,.092,.092,.089,.083,.075,.065,.054,.043,.033,.025,.019,.015,.013,.012],top:'#2c5871',mid:'#7fa7b8',low:'#eef6f7'},
 fish:{L:54,R:128,H:72,T:1050,back:[.01,.075,.12,.14,.145,.135,.11,.085,.06,.04,.032],belly:[.01,.07,.115,.135,.135,.12,.095,.07,.05,.036,.03],top:'#48808c',mid:'#b9d3cf',low:'#fbf6df'}};
const path=(k,z)=>{const N=300,u0=-1.1,u1=2.1,p=[];let s=0;for(let i=0;i<=N;i++){const u=u0+(u1-u0)*i/N,x=k.R*z*(u-.5),y=-k.H*z*4*u*(1-u);if(i)s+=Math.hypot(x-p[i-1][0],y-p[i-1][1]);p.push([x,y,s])}
 const at=s=>{let a=0,b=N;while(b-a>1){const m=a+b>>1;p[m][2]<s?a=m:b=m}const f=(s-p[a][2])/(p[b][2]-p[a][2]);return[p[a][0]+(p[b][0]-p[a][0])*f,p[a][1]+(p[b][1]-p[a][1])*f]};
 return{at,len:u=>{const i=(u-u0)/(u1-u0)*N,a=Math.max(0,Math.min(N-1,Math.floor(i)));return p[a][2]+(p[a+1][2]-p[a][2])*(i-a)}}};
const curve=p=>{for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);const e=p[p.length-1];g.lineTo(e[0],e[1])};
const body=(a,head,beat)=>{const k=a.k,L=k.L*a.z,sp=[];
 for(let i=0;i<=20;i++){const t=i/20,s=head-t*L,c=a.p.at(s),n=a.p.at(s+1);let dx=n[0]-c[0],dy=n[1]-c[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const w=beat*t*t*L*.09;sp.push([c[0]+dy*w,c[1]-dx*w,dx,dy])}
 const wid=(A,t)=>{const N=A.length-1,f=t*N,i=Math.min(N-1,Math.floor(f));return(A[i]+(A[i+1]-A[i])*(f-i))*L};
 // out: distance from the spine towards the back; along: towards the nose
 const pt=(t,out,along=0)=>{const f=Math.max(0,Math.min(1,t))*20,i=Math.min(19,Math.floor(f)),m=f-i,c=sp[i],n=sp[i+1],dx=c[2]+(n[2]-c[2])*m,dy=c[3]+(n[3]-c[3])*m;return[c[0]+(n[0]-c[0])*m+dy*out*L+dx*along*L,c[1]+(n[1]-c[1])*m-dx*out*L+dy*along*L]};
 const up=[],lo=[];for(let i=0;i<=20;i++){const t=i/20;up.push(pt(t,wid(k.back,t)/L));lo.push(pt(t,-wid(k.belly,t)/L))}
 const fin=(c,...p)=>{g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i+=2)g.quadraticCurveTo(...p[i],...p[i+1]);g.closePath();g.fillStyle=c;g.fill();g.stroke()};
 g.lineWidth=Math.max(.9,L*.011);g.strokeStyle='#06263b';g.lineJoin='round';
 if(k==KIND.dolphin){fin(k.top,pt(.97,.01),pt(1,.07,-.03),pt(1,.115,-.13),pt(1,.045,-.085),pt(1,0,-.06),pt(1,-.03,-.095),pt(1,-.085,-.12),pt(1,-.05,-.02),pt(.97,-.01));
  fin(k.top,pt(.4,.09),pt(.46,.165),pt(.555,.185),pt(.51,.13),pt(.545,.082))}
 else{fin(k.top,pt(.95,.02),pt(1,.1,-.05),pt(1,.19,-.2),pt(1,.05,-.12),pt(1,0,-.1),pt(1,-.05,-.12),pt(1,-.18,-.19),pt(1,-.1,-.05),pt(.95,-.02));fin(k.top,pt(.34,.13),pt(.42,.24),pt(.6,.2),pt(.6,.14),pt(.62,.1))}
 g.beginPath();g.moveTo(...up[0]);curve(up);const r=lo.slice().reverse();g.lineTo(...r[0]);curve(r);g.closePath();
 g.fillStyle=k.top;g.fill();g.stroke();
 // Lighter flank, then the pale belly, both narrowing towards the tail
 const patch=(c,A,m,t0,t1)=>{const e=[],n=16;for(let i=0;i<=n;i++){const u=i/n,t=t0+(t1-t0)*u,o=-wid(k.belly,t)/L*.93,s=Math.sin(Math.PI*Math.min(1,u*1.25+.12)*.5)*(1-u*u*u);e.push(pt(t,o+(wid(A,t)/L*m-o)*s))}g.beginPath();g.moveTo(...e[0]);curve(e);for(let i=n;i>=0;i--)g.lineTo(...pt(t0+(t1-t0)*i/n,-wid(k.belly,t0+(t1-t0)*i/n)/L*.93));g.closePath();g.fillStyle=c;g.fill()};
 patch(k.mid,k.back,.18,.03,.86);patch(k.low,k.belly,-.3,.03,.7);
 if(k==KIND.dolphin){fin(k.top,pt(.27,-.045),pt(.33,-.13),pt(.44,-.165),pt(.4,-.1),pt(.37,-.05));
  g.beginPath();g.moveTo(...pt(.02,-.006));g.quadraticCurveTo(...pt(.07,-.014),...pt(.12,.002));g.lineWidth*=.7;g.stroke()}
 g.beginPath();g.arc(...pt(k==KIND.dolphin?.155:.13,k==KIND.dolphin?.022:.03),Math.max(.9,L*(k==KIND.dolphin?.011:.03)),0,7);g.fillStyle='#06263b';g.fill()};
let acts=[],drops=[],rings=[],t0=0,dir=1,busy=false;
const splash=(x,y,z,n,vx)=>{rings.push([x,y,z,0]);for(let i=0;i<n;i++){const a=(Math.random()-.5)*2;drops.push([x+a*7*z,y,a*52*z+vx*.22,-(50+Math.random()*115)*z*(1-Math.abs(a)*.4),(.8+Math.random()*1.7)*z,0])}};
const frame=now=>{const dt=Math.min(.04,(now-(frame.l||now))/1000);frame.l=now;g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,W,H);g.translate(W/2,0);g.scale(dir,1);
 rings=rings.filter(r=>(r[3]+=dt)<1.7);for(const[x,y,z,a]of rings)for(const d of[0,.22,.44]){const e=(a-d)/1.2;if(e<=0||e>=1)continue;g.beginPath();g.ellipse(x,y,(6+46*e)*z,(2.2+15*e)*z,0,0,7);g.strokeStyle=`rgba(255,255,255,${.6*(1-e)*(1-e)})`;g.lineWidth=1.6;g.stroke()}
 let more=rings.length>0;
 for(const a of acts){const e=(now-t0-a.wait)/a.k.T;if(e<-.35){more=true;continue}const u=e;if(u>1.75)continue;more=true;const head=a.p.len(u),L=a.k.L*a.z,n=a.p.at(head),z=a.z*(a.k==KIND.fish?.6:1),v=a.k.R*a.z/a.k.T*1000;
  if(!a.out&&u>=0){a.out=1;splash(-a.k.R*a.z/2+a.x,Y+a.y,z,14,v)}if(!a.in&&u>=1){a.in=1;splash(a.k.R*a.z/2+a.x,Y+a.y,z,24,v)}
  const h=Math.max(0,-n[1]/(a.k.H*a.z));if(u>0&&u<1.2){g.beginPath();g.ellipse(n[0]+a.x-L*.35,Y+a.y+7*a.z,L*.36,L*.07,0,0,7);g.fillStyle=`rgba(3,28,48,${.34-.14*h})`;g.fill()}
  g.save();g.translate(a.x,Y+a.y);const beat=Math.sin(u*9+a.wait)*.8;
  g.save();g.beginPath();g.rect(-W,0,2*W,H);g.clip();g.globalAlpha=.2*Math.max(0,Math.min(1,(u+.3)*4,(1.7-u)*3));body(a,head,beat);g.restore();
  g.beginPath();g.rect(-W,-H,2*W,H);g.clip();body(a,head,beat);g.restore()}
 g.fillStyle='#fff';drops=drops.filter(d=>d[5]<1.1);for(const d of drops){d[5]+=dt;d[0]+=d[2]*dt;d[1]+=d[3]*dt;d[3]+=330*dt;if(d[3]>0&&d[1]>Y+14){d[5]=9;continue}g.globalAlpha=Math.max(0,.95-d[5]*.8);g.beginPath();g.arc(d[0],d[1],d[4],0,7);g.fill()}g.globalAlpha=1;
 if(more||drops.length)requestAnimationFrame(frame);else{busy=false;frame.l=0;cv.remove()}};
const leap=(x,y,kind,d,z=1)=>{const on=busy;if(on){const r=cv.getBoundingClientRect();if(r.bottom>90&&r.top<innerHeight-30)return;cv.remove()}busy=true;dir=d;if(small)z*=.72;const k=KIND[kind],one=(wait,x,y,s)=>({k,z:z*s,p:path(k,z*s),wait,x,y});
 acts=kind=='dolphin'?[one(330,-34*z,-15*z,.84),one(0,16*z,6*z,1)]:[one(0,46*z,6*z,1),one(260,-8*z,-14*z,.84),one(560,-52*z,12*z,.93)];
 drops=[];rings=[];
 // A new canvas each time: a moved one may not be repainted
 cv=document.createElement('canvas');g=cv.getContext('2d');cv.className='leap';cv.setAttribute('aria-hidden','true');cv.width=W*q;cv.height=H*q;cv.style.left=x-W/2+'px';cv.style.top=y-Y+'px';voy.append(cv);t0=performance.now()+400;if(!on)requestAnimationFrame(frame)};
// Where the land is in each island picture: one bit per cell, 100 cells across
const lands=[...voy.querySelectorAll('.land>img')].map((i,n)=>[i,Uint8Array.from(atob(['AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAgAcAAAAAAAAAAAAAAHwAAAAAAAAAAAAAAMAHAAAAAAAAAAAAAAB+AAAAAAAAAAAAAADgBwAAAAAAAAAAAAAAPgAAAAAAAAAAAAAA4AEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAADAAQAAAAAAAAAAAIAPHAAAAAAAAAAAAAD84AEAAAAAAAAAAADwDx8AAAAAAAAAAAAA//ABAAAAAAAAAAAA/IcfAAAAAAAAAAAA4D/8AQAAAAAAAAAAgP/hDwAAAAAAAAAAAP4P/gAAAAAAAAAAAPD/+A8AAAAAAAAAAAD/h38AYAAAAAAAAAD4P/wHAA8AAAAAAADg/+EfAPgDAAAAAACA/4//AQA/AAAAAACA/3/8DwDwBw8AAAAA/v/hfwAAfmAAAAAA/P8P/wMAwAPABwAA/P8//B8AAADA/wEA4P//4f8AAAMA/v8AAP//D/8HAHgA4P8/APz/f/g/AIA/AP7/B8D///P/AQD4H+D/fwD+/5//BwCA/z/4/wfg/3//PwAA+P8f/n8A/v/5/wEAAP//P/8D4P///wcAAMD//z8PAH/g/x8AAADg//9/AID//38AAAAA/P////////8BAAAAAPj///////8HAAAAAAD8//////8fAAAAAAAAgP////8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA','AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAACM/QEAAAAAAAAAAADA/x8AAAAAAAAAAAAA/v8PAAAAAAAAAAAA8P//AwAAAAAAAAAAgP///wMAAAAAAAAAAP7///8BAAAAAAAAAPD///9/AD4AAAAAAAD/////H/g/AAAAAADw/////+f/AwAAAACA////////fwAAAAAA+P///////wcAAAAAgP///////38AAAAAAPj///////8PAAAAAAD/////////AAAAAAD4////////DwAAAHCA/////////wAAAICP/////////w8AAADw//////////8AAAAA//////////8PAAAA+P//////////AAAAwP//////////DwAAAPj//////////wAAAAD8/////////w8AAACA//////////8BAAAA8P////////8fAAAAAP7/////////AQAAAMD/////////HwAAAAD4/////////wEAAAAA/////////w8AAAAAzv////////8AAAAA4PD/////v/8DAAAAAA74////A4A/AAAAAAAAgP/jAwDwAQAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==','AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAA/AEAAAAAAAAAAAAA4H8AAAAAAAAAAAAAgP8PAAAAAAAAAAAAAP7/AQAAAAAAAAAAAPD//wMAAAAAAAAAAID///8PDAAAAAAAAAD4////zAAAAAAAAADA/////x8AAAAAAAAA/P////8AAAAAAADA4f////8PAAAAAAAAPP//////AAAAAAAAAPn/////DwAAAAAAAMD/////fwMAAAAAAAD+/////38AAAAAAADg//////8HAAAAAAAA/v////9/AAAAAAAA4P//////DwAAAAAAAP7//////wAAAAAAAOD//////w8AAAAAAAD+//////8AAAAAAADw//////8PAAAAAAAA////////AAAAAAAA8P//////DwAAAAAAAP///////wAAAAAAAPD//////x8AAAAAAID///////8BAAAAAAD4//////8fAAAAAAAA////////AAAAAAAA8P//////DwAAAAAAAP///////wAAAAAAAOD//////wcAAAAAAAD+/////78BAAAAAACA/////wM4AAAAAAAA8P///wGAAwAAAAAAAP///wcAAAAAAAAAAMD/P2YAAAAAAAAAAADwfwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA='][n]),c=>c.charCodeAt(0)),[59,61,57][n]]);
const scan=()=>({solid:[...voy.querySelectorAll('.txt>*,.sheet,fieldset,.scene4 img,.buoy,.boat')].map(e=>e.getBoundingClientRect()).filter(r=>r.width),isles:lands.map(([i,m,h])=>[i.getBoundingClientRect(),m,h]),b:voy.getBoundingClientRect()});
const land=(s,x,y)=>s.isles.some(([r,m,h])=>{const u=(x-r.left)/r.width,v=(y-r.top)/r.height;if(!(u>=0&&v>=0&&u<1&&v<1))return false;const k=Math.floor(v*h)*100+Math.floor(u*100);return m[k>>3]>>(k&7)&1});
// Room for the whole leap: no text, recording, panel or land under it
const clear=(s,x,y,kind)=>{const z=small?.72:1,w=(kind=='dolphin'?165:140)*z,h=(kind=='dolphin'?135:105)*z;
 if(x<w||x>s.b.width-w||y-h<s.b.top+30||y>s.b.bottom-90)return false;
 if(s.solid.some(r=>r.left<x+w&&r.right>x-w&&r.top<y+24&&r.bottom>y-h))return false;
 for(let i=0;i<=8;i++)for(let j=0;j<=4;j++)if(land(s,x-w+w*i/4,y-h+(h+24)*j/4))return false;return true};
const find=()=>{const s=scan();for(const kind of Math.random()<.75?['dolphin','fish']:['fish'])for(let n=0;n<70;n++){const x=Math.random()*s.b.width,y=150+Math.random()*(innerHeight-190);if(clear(s,x,y,kind))return[x-s.b.left,y-s.b.top,kind]}};
const side=()=>Math.random()<.5?1:-1;
let moved=0;addEventListener('scroll',()=>moved=performance.now(),{passive:true});
const turn=()=>{if(performance.now()-moved<500){setTimeout(turn,600);return}if(!document.hidden&&!busy&&!document.querySelector('dialog[open]')){const s=find();if(s)leap(...s,side())}setTimeout(turn,4200+Math.random()*3800)};
setTimeout(turn,2600);
voy.addEventListener('click',e=>{if(e.target.closest('a,button,label,input,figure,.txt,fieldset'))return;const s=scan();if(land(s,e.clientX,e.clientY))return;leap(e.clientX-s.b.left,e.clientY-s.b.top,clear(s,e.clientX,e.clientY,'dolphin')?'dolphin':'fish',side())});
})();
