// Painted sea floor with moving swell. The canvas scrolls with the page and is moved in steps, so it never lags.
(async()=>{
const small=matchMedia('(max-width:860px),(pointer:coarse)').matches;
const root=document.currentScript.src.replace(/[^/]*$/,'');
const voy=document.querySelector('.voyage');if(!voy)return;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const css=document.createElement('style');css.textContent=`
.voyage{background:linear-gradient(#0b5a8f,#0b5a8f00 130px) no-repeat,linear-gradient(#0b5a8f00,#0b5a8f) bottom/100% 220px no-repeat,url(${root}img/seabed-s.webp) center top/max(100%,1100px) auto repeat-y #0b5a8f}
.voyage .txt{text-shadow:0 0 14px #052f50a6,0 1px 2px #052f5080}
.isle{background:none}.isle::before{display:none}
canvas.sea{position:absolute;inset:0 auto auto 0;width:100%;opacity:1;z-index:-1;pointer-events:none}`;
document.head.append(css);
const cv=document.createElement('canvas');cv.className='sea';cv.setAttribute('aria-hidden','true');
// The painted floor is already there; the graphics card starts once the page has loaded
if(document.readyState!='complete')await new Promise(y=>addEventListener('load',y));await new Promise(y=>setTimeout(y,small?700:60));
const gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});if(!gl)return;
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;uniform sampler2D bed,wav;uniform vec2 size,voy;uniform float px,top,t;uniform vec4 txt[4];
void main(){
 vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/px;p.y+=top;
 vec2 q=vec2(p.x*.94-p.y*.34,p.x*.34+p.y*.94),r=vec2(p.x*.92+p.y*.39,-p.x*.39+p.y*.92);
 float gust=smoothstep(.3,.72,texture2D(wav,p/vec2(1900.,1300.)+vec2(t*.004,-t*.003)).b);
 vec2 g=(texture2D(wav,q/320.+vec2(t*.002,-t*.022)).rg+texture2D(wav,r/214.-vec2(t*.006,t*.031)).rg-1.0039)*.2;
 float w=max(voy.x,1100.),hh=w*2.5;vec2 b=p+g*9.;
 vec3 c=texture2D(bed,vec2((b.x-voy.x*.5)/w+.5,fract(b.y/hh))).rgb;
 float calm=0.;for(int i=0;i<4;i++){vec2 d=max(max(txt[i].xy-p,p-txt[i].zw),0.);calm=max(calm,1.-smoothstep(0.,130.,length(d)));}
 float l=(1.-.72*calm)*dot(g,vec2(.45,.9))*(.55+.8*gust);
 c*=mix(vec3(1.),vec3(.62,.72,.78),calm);
 c*=1.+clamp(l*2.2,-.24,.26);
 float crest=smoothstep(.05,.15,l)*smoothstep(.45,.65,texture2D(wav,p/vec2(210.,90.)+vec2(t*.01,-t*.02)).b);
 c+=vec3(.17,.29,.31)*crest*(.15+.7*gust)*(1.-calm);
 float L=dot(c*c,vec3(.2126,.7152,.0722));c*=min(1.,sqrt(.165/max(L,.001)));
 float f=smoothstep(0.,130.,p.y)*(1.-smoothstep(voy.y-220.,voy.y-30.,p.y));
 gl_FragColor=vec4(mix(vec3(.043,.353,.561),c,f),1.);}`;
// A small tile of waves (slope in RG, soft noise in B), built once so the shader stays cheap on phones.
const waves=()=>{const N=256,T=320,h=new Float32Array(N*N),o=new Uint8Array(N*N*3),S=.2;
 const add=(a,X,Y,k,seed)=>{const v=new Float32Array(X*Y);let s=seed;for(let i=0;i<v.length;i++){s=Math.imul(s^s>>>15,2246822507)+0x6d2b79f5|0;v[i]=((s^s>>>13)>>>0)/4294967296}
  const e=x=>x*x*(3-2*x);for(let y=0;y<N;y++){const fy=y*Y/N,y0=fy|0,wy=e(fy-y0),A=y0*X,B=(y0+1)%Y*X;for(let x=0;x<N;x++){const fx=x*X/N,x0=fx|0,x1=(x0+1)%X,wx=e(fx-x0);
   a[y*N+x]+=k*((v[A+x0]*(1-wx)+v[A+x1]*wx)*(1-wy)+(v[B+x0]*(1-wx)+v[B+x1]*wx)*wy)}}};
 add(h,6,16,1.5,11);add(h,11,31,.8,23);add(h,27,67,.34,37);add(h,40,100,.15,41);
 const n=new Float32Array(N*N);add(n,5,5,.5,53);add(n,11,11,.3,61);add(n,23,23,.2,71);
 const c=z=>Math.max(0,Math.min(255,z*255+.5));
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,a=h[i],k=N/T;o[i*3]=c((h[y*N+(x+1)%N]-a)*k/S*.5+.5);o[i*3+1]=c((h[(y+1)%N*N+x]-a)*k/S*.5+.5);o[i*3+2]=c(n[i])}
 return o};
const P=gl.createProgram();
for(const[ty,src]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(ty);gl.shaderSource(o,src);gl.compileShader(o);gl.attachShader(P,o)}
gl.bindAttribLocation(P,0,'a');gl.linkProgram(P);
const par=gl.getExtension('KHR_parallel_shader_compile');while(par&&!gl.isContextLost()&&!gl.getProgramParameter(P,par.COMPLETION_STATUS_KHR))await new Promise(y=>setTimeout(y,30));
if(!gl.getProgramParameter(P,gl.LINK_STATUS)){console.warn(gl.getProgramInfoLog(P));return}gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(P,n),u={size:U('size'),voy:U('voy'),px:U('px'),top:U('top'),t:U('t'),txt:U('txt')};
let budget=small?3e5:1.8e6,gap=small?48:31,n=0,sum=0,prev=0,frozen=still;
let W=0,H=0,ch=0,px=1,top=-1,ready=false,seen=false,raf=0,last=0;
const fit=()=>{W=voy.clientWidth;H=voy.clientHeight;ch=Math.min(H,Math.ceil(innerHeight*1.5));px=Math.min(1,Math.sqrt(budget/(W*ch)));
 cv.width=Math.round(W*px);cv.height=Math.round(ch*px);cv.style.height=ch+'px';
 const b=voy.getBoundingClientRect(),q=new Float32Array(16).fill(-9e3);[...voy.querySelectorAll('.txt')].slice(0,4).forEach((e,i)=>{const r=e.getBoundingClientRect();q.set([r.left-b.left,r.top-b.top,r.right-b.left,r.bottom-b.top],i*4)});gl.uniform4fv(u.txt,q);gl.viewport(0,0,cv.width,cv.height);top=-1;kick()};
const place=()=>{const y=-voy.getBoundingClientRect().top;
 if(top<0||y<top&&top>0||y+innerHeight>top+ch&&top<H-ch){top=Math.round(Math.max(0,Math.min(H-ch,y-innerHeight*.25)));cv.style.top=top+'px';return true}return false};
const draw=s=>{gl.uniform2f(u.size,cv.width,cv.height);gl.uniform2f(u.voy,W,H);gl.uniform1f(u.px,cv.width/W);gl.uniform1f(u.top,top);gl.uniform1f(u.t,s);gl.drawArrays(gl.TRIANGLES,0,3)};
const loop=ms=>{raf=0;if(!ready||!seen){prev=0;return}const moved=place();
 if(frozen){if(moved)draw(20);return}
 // Slow device: halve the pixels, then stop the waves and keep the still sea.
 if(prev&&ms-prev<200){sum+=ms-prev;if(++n==70){const a=sum/n;n=sum=0;if(a>45){if(budget>2e5){budget/=2;prev=0;fit()}else frozen=true}}}prev=ms;
 if(moved||ms-last>gap){last=ms;draw(20+ms/1000%2000)}raf=requestAnimationFrame(loop)};
const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
cv.addEventListener('webglcontextlost',()=>{seen=false;cv.remove()});
const im=new Image();im.onload=async()=>{await im.decode().catch(()=>{});gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,256,256,0,gl.RGB,gl.UNSIGNED_BYTE,waves());gl.generateMipmap(gl.TEXTURE_2D);
 gl.uniform1i(U('bed'),0);gl.uniform1i(U('wav'),1);ready=true;voy.prepend(cv);fit()};im.src=root+(small?'img/seabed-s.webp':'img/seabed.webp');
new ResizeObserver(fit).observe(voy);
new IntersectionObserver(x=>{seen=x[x.length-1].isIntersecting;if(seen)kick()},{rootMargin:'200px'}).observe(voy);
addEventListener('scroll',()=>{if(ready&&place()){draw(frozen?20:20+performance.now()/1000%2000);last=performance.now()}kick()},{passive:true});
})();
