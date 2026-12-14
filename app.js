const Q=s=>[...document.querySelectorAll(s)],cv=document.querySelector('canvas'),gl=cv.getContext('webgl',{antialias:false}),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
// geometry: original double-helix spine retained; radial rods become OHLC candlesticks.
// The camera, animation, shaders, particles, lighting and post-processing are untouched.
const V=[],add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(v=>v*s),norm=a=>mul(a,1/Math.hypot(...a)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function tube(a,b,r,col,glow=0,sp=[0,0,0],n=14){const d=norm(add(b,mul(a,-1))),u=norm(cross(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),w=cross(d,u),N=i=>add(mul(u,Math.cos(i/n*6.2832)),mul(w,Math.sin(i/n*6.2832))),P=(e,m)=>add(e,mul(m,r)),v=(p,m)=>V.push(...p,...m,...col,glow,...sp);
 for(let i=0;i<n;i++){const m=N(i),o=N(i+1);v(P(a,m),m);v(P(b,m),m);v(P(b,o),o);v(P(a,m),m);v(P(b,o),o);v(P(a,o),o);for(const[c,s]of[[a,-1],[b,1]]){const e=mul(d,s);v(c,e);v(P(c,m),e);v(P(c,o),e)}}}
const ball=(c,r,col,g=0,sp=[0,0,0])=>{const P=(a,b)=>[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)],v=m=>V.push(...add(c,mul(m,r)),...m,...col,g,...sp);for(let a=0;a<8;a++)for(let b=0;b<12;b++){const A=a*.3927,B=b*.5236,q=[P(A,B),P(A+.3927,B),P(A+.3927,B+.5236),P(A,B+.5236)];[0,1,2,0,2,3].forEach(i=>v(q[i]))}};
// A rectangular candle body oriented along the helix's local radial direction.
// This keeps each candle attached to the same DNA strand position as the original rod.
function candleBody(x,dir,low,high,width,depth,col,glow=0,sp=[0,0,0]){
 const u=[1,0,0],v=[0,dir[2],-dir[1]],p=(t,a,b)=>add(add([x,0,0],mul(dir,t)),add(mul(u,a),mul(v,b))),hw=width/2,hd=depth/2;
 const emit=(a,b,c,d,n)=>{for(const q of[a,b,c,a,c,d])V.push(...q,...n,...col,glow,...sp)};
 // Four longitudinal faces and the two end faces.
 emit(p(low,-hw,-hd),p(high,-hw,-hd),p(high,-hw,hd),p(low,-hw,hd),[-1,0,0]);
 emit(p(low,hw,hd),p(high,hw,hd),p(high,hw,-hd),p(low,hw,-hd),[1,0,0]);
 emit(p(low,-hw,-hd),p(low,hw,-hd),p(high,hw,-hd),p(high,-hw,-hd),mul(v,-1));
 emit(p(low,hw,hd),p(low,-hw,hd),p(high,-hw,hd),p(high,hw,hd),v);
 emit(p(high,-hw,-hd),p(high,hw,-hd),p(high,hw,hd),p(high,-hw,hd),dir);
 emit(p(low,-hw,hd),p(low,hw,hd),p(low,hw,-hd),p(low,-hw,-hd),mul(dir,-1));
}
const coral=[.88,.075,.18],green=[.025,.78,.43],blue=[.05,.32,.72],metal=[.16,.22,.34],gold=[.85,.6,.22],at=(x,s,r=2.3)=>[x,Math.cos(x*.42+s)*r,Math.sin(x*.42+s)*r];
// Restore the original paired helical backbones exactly: same sampling, radii and connectors.
for(const s of[0,Math.PI]){for(let x=-30,n=0;x<30;x+=.42,n++){ball(at(x,s),n%3?.2:.29,n%3?metal:s?coral:blue,n%3?0:.12);tube(at(x,s),at(x+.42,s),.07,metal,0,[0,0,0],6);tube(at(x,s,2.62),at(x+.42,s,2.62),.014,s?coral:blue,2.2,[0,0,0],4)}}
// Keep the original 58 candle stations on both sides of the helix.
// Their shape is now a crisp OHLC body + wick, replacing only the old cylindrical bars.
for(let i=0;i<58;i++){
 const x=-29+i;
 for(let lane=0;lane<2;lane++){
  const s=lane*Math.PI,o=at(x,s),dir=norm([0,o[1],o[2]]),q=t=>add([x,0,0],mul(dir,t));
  const phase=i*.63+lane*1.37;
  const mid=.76+.22*Math.sin(i*.27+lane*.85);
  const delta=(.24+.22*Math.abs(Math.sin(i*.91+lane*1.13)))*(Math.sin(i*.58+lane*1.7)>=0?1:-1);
  const open=mid-delta*.5,close=mid+delta*.5;
  const bodyLow=Math.min(open,close),bodyHigh=Math.max(open,close);
  const wickLow=bodyLow-.16-.09*(.5+.5*Math.sin(phase*1.4));
  const wickHigh=bodyHigh+.16+.09*(.5+.5*Math.cos(phase*1.2));
  const color=close>=open?green:coral;
  // Original short inner connector and anchor are retained.
  tube(q(.15),o,.035,metal,0,dir,6);
  // Real candlestick wick and rectangular body.
  tube(q(wickLow),q(wickHigh),.022,color,1.1,dir,8);
  candleBody(x,dir,bodyLow,bodyHigh,.24,.19,color,.9,dir);
  ball(q(.2),.085,i%9===4?gold:color,1.25,dir);
 }
}
const sh=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[35633,v],[35632,'precision mediump float;'+f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,35713))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}['P','N','C','G','S'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);return p};
const scene=sh(`attribute vec3 P,N,C,S;attribute float G;uniform mat4 M;uniform vec3 E;uniform float R,O,Z;uniform vec3 T;varying vec3 n,c,v;varying float g,d;
void main(){vec3 p=P+S*O*exp(-P.x*P.x*.12);float a=cos(R),b=sin(R);mat3 r=mat3(1,0,0,0,a,b,0,-b,a);p=r*p*Z+T;n=r*N;c=C;g=G;v=E-p;gl_Position=M*vec4(p,1);d=gl_Position.w;}`,
`varying vec3 n,c,v;varying float g,d;uniform float F;
vec3 env(vec3 r){vec3 e=mix(vec3(.01,.02,.06),vec3(.08,.2,.42),smoothstep(-.6,.9,r.y));e+=vec3(1.,.3,.45)*pow(max(dot(r,normalize(vec3(.8,-.3,.4))),0.),6.);e+=vec3(.2,.9,.95)*pow(max(dot(r,normalize(vec3(-.9,.2,.3))),0.),8.);e+=vec3(1.4)*smoothstep(.93,.99,dot(r,normalize(vec3(-.3,.8,.5))));return e;}
void main(){vec3 V=normalize(v),N=normalize(n+.035*sin(n.yzx*23.+c.zxy*9.));float fr=pow(1.-max(dot(N,V),0.),3.);vec3 L=normalize(vec3(-.5,.8,.4));
vec3 col=c*(.08+.55*max(dot(N,L),0.))+env(reflect(-V,N))*(.22+.9*fr)+pow(max(dot(reflect(-L,N),V),0.),60.)*.8+c*g*(.5+.5*max(dot(N,V),0.));
col=mix(col,vec3(.02,.04,.1),clamp((d-F-3.)/30.,0.,.9));gl_FragColor=vec4(col,clamp((abs(d-F)-.9)/(F*.8),0.,1.));}`);
const neb=sh('attribute vec2 P;varying vec2 u;void main(){u=P*.5+.5;gl_Position=vec4(P,0,1);}',`varying vec2 u;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 p=u*3.;float a=N(p+t*.05)*.6+N(p*2.3-t*.07)*.3+N(p*5.)*.1;vec3 c=vec3(.008,.015,.05)+vec3(.02,.16,.34)*smoothstep(.35,.9,a)+vec3(.3,.03,.2)*smoothstep(.45,.95,N(p*1.4+7.+t*.03))*(1.-u.y*.6)+vec3(.0,.14,.16)*smoothstep(.5,1.,N(p*.9-3.))*u.x;gl_FragColor=vec4(c,.75);}`);
const dust=sh(`attribute vec3 P;uniform mat4 M;uniform float t,F;varying float a,s;void main(){vec3 p=P;p.y+=sin(t*.3+P.x)*.5;gl_Position=M*vec4(p,1);s=clamp(abs(gl_Position.w-F)/F,0.,1.);gl_PointSize=clamp((40.+s*220.)/gl_Position.w,1.,40.);a=mix(.8,.14,s);}`,`varying float a,s;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.45,.75,1.)*a*smoothstep(.5,.5-mix(.45,.12,s),r),1);}`);
const rnd=(i,k)=>(Math.sin(i*k)*43758.5%1);
const quad='attribute vec2 P;varying vec2 u;void main(){u=P*.5+.5;gl_Position=vec4(P,0,1);}';
const blur=sh(quad,`varying vec2 u;uniform sampler2D T;uniform vec2 D;void main(){vec4 s=vec4(0);for(int i=-4;i<=4;i++){float f=float(i);s+=texture2D(T,u+D*f)*exp(-f*f/9.);}gl_FragColor=s/5.17;}`);
const post=sh(quad,`varying vec2 u;uniform sampler2D T,U;uniform float t;void main(){vec4 s=texture2D(T,u),b=texture2D(U,u);vec2 q=(u-.5)*.004;s.r=texture2D(T,u+q).r;s.b=texture2D(T,u-q).b;vec3 c=mix(s.rgb,b.rgb,max(s.a,b.a*.6))+max(b.rgb-.22,0.)*1.5;c*=1.-.55*pow(length(u-.5),2.);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c+=(fract(sin(dot(u*(1.+fract(t)),vec2(12.9,78.2)))*43758.5)-.5)*.035;gl_FragColor=vec4(c,1);}`);
const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(34962,b);gl.bufferData(34962,new Float32Array(d),35044);return b},mesh=buf(V),tri=buf([-1,-1,3,-1,-1,3]),motes=buf(Array.from({length:900},(_,i)=>[rnd(i,12.9)*30,rnd(i,78.2)*11,rnd(i,39.4)*12]).flat()),U=(p,n)=>gl.getUniformLocation(p,n);
let W,H,F;const fbo=(w,h,depth)=>{const t=gl.createTexture();gl.bindTexture(3553,t);gl.texImage2D(3553,0,6408,w,h,0,6408,5121,null);for(const[k,v]of[[10240,9729],[10241,9729],[10242,33071],[10243,33071]])gl.texParameteri(3553,k,v);const f=gl.createFramebuffer();gl.bindFramebuffer(36160,f);gl.framebufferTexture2D(36160,36064,3553,t,0);if(depth){const r=gl.createRenderbuffer();gl.bindRenderbuffer(36161,r);gl.renderbufferStorage(36161,33189,w,h);gl.framebufferRenderbuffer(36160,36096,36161,r)}return{f,t,w,h}};
function size(){const d=Math.min(devicePixelRatio,1.5);W=cv.width=innerWidth*d|0;H=cv.height=innerHeight*d|0;F=[fbo(W,H,1),fbo(W>>2,H>>2),fbo(W>>2,H>>2)]}addEventListener('resize',size);size();
// camera shots: eye, target, roll, helix turn, candle split
const K=[[-6,2,19, 1,0,0, -.38,0,0],[3,2,12, 2,0,0, .28,1.3,0],[2.6,1,5.6, -.4,.5,0, -.85,2.5,.55],[-2.4,-.8,5, .3,-.2,0, .75,3.7,1],[12,3,27, 0,0,0, -.3,5,.2],[12,3,30, 0,0,0, -.3,5.6,0]];
function camera(e,t,roll,asp,shift){const z=norm(add(e,mul(t,-1))),x0=norm(cross([0,1,0],z)),y0=cross(z,x0),x=add(mul(x0,Math.cos(roll)),mul(y0,Math.sin(roll))),y=cross(z,x),f=2.2,dot=a=>a[0]*e[0]+a[1]*e[1]+a[2]*e[2],view=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x),-dot(y),-dot(z),1],
 pr=[f/Math.max(asp,.8),0,0,0,0,f/Math.max(asp,.8)*asp,0,0,shift,0,-1.002,-1,0,0,-.2,0],M=[];for(let c=0;c<4;c++)for(let r=0;r<4;r++)M[c*4+r]=[0,1,2,3].reduce((s,k)=>s+pr[k*4+r]*view[c*4+k],0);return M}
const pass=(prog,dst,tex,extra)=>{gl.bindFramebuffer(36160,dst&&dst.f);gl.viewport(0,0,dst?dst.w:W,dst?dst.h:H);gl.useProgram(prog);gl.bindBuffer(34962,tri);for(let i=1;i<5;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,5126,false,0,0);gl.activeTexture(33984);gl.bindTexture(3553,tex);extra();gl.drawArrays(4,0,3)};
function render(p,time){const i=Math.min(4,p|0),f=p-i,m=f*f*(3-2*f),k=K[i].map((v,j)=>v+(K[i+1][j]-v)*m),e=k.slice(0,3),t=k.slice(3,6),dist=Math.hypot(...add(e,mul(t,-1))),asp=W/H,side=[0,-1,1,-1,0,0],rtl=document.dir==='rtl'?1:-1,shift=asp>1?(side[i]+(side[i+1]-side[i])*m)*.48*rtl:0;
 const M=camera(e,t,k[6],asp,shift),spin=k[7]+(still?0:time*.00012),tm=still?0:time*.001;pass(neb,F[0],null,()=>gl.uniform1f(U(neb,'t'),tm));
 gl.clear(256);gl.enable(2929);gl.useProgram(scene);gl.bindBuffer(34962,mesh);[[3,0],[3,3],[3,6],[1,9],[3,10]].forEach(([n,o],a)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,5126,false,52,o*4)});
 gl.uniformMatrix4fv(U(scene,'M'),false,M);gl.uniform3fv(U(scene,'E'),e);gl.uniform1f(U(scene,'F'),dist);
 for(const[T,z,r,o]of[[[0,0,0],1,spin,k[8]],[[-6,8,-18],.8,-spin*.6,0],[[9,-10,-26],.9,spin*.4+2,0]]){gl.uniform3fv(U(scene,'T'),T);gl.uniform1f(U(scene,'Z'),z);gl.uniform1f(U(scene,'R'),r);gl.uniform1f(U(scene,'O'),o);gl.drawArrays(4,0,V.length/13)}
 gl.useProgram(dust);gl.bindBuffer(34962,motes);for(let a=1;a<5;a++)gl.disableVertexAttribArray(a);gl.vertexAttribPointer(0,3,5126,false,0,0);gl.uniformMatrix4fv(U(dust,'M'),false,M);gl.uniform1f(U(dust,'t'),tm);gl.uniform1f(U(dust,'F'),dist);gl.enable(3042);gl.blendFunc(1,1);gl.depthMask(false);gl.drawArrays(0,0,900);gl.depthMask(true);gl.disable(3042);gl.disable(2929);spots(p,M,spin,time);
 pass(blur,F[1],F[0].t,()=>gl.uniform2f(U(blur,'D'),2.2/W*2,0));pass(blur,F[2],F[1].t,()=>gl.uniform2f(U(blur,'D'),0,2.2/H*2));
 pass(post,null,F[0].t,()=>{gl.activeTexture(33985);gl.bindTexture(3553,F[2].t);gl.uniform1i(U(post,'U'),1);gl.uniform1f(U(post,'t'),time*.001)})}
// story
const S=Q('.s'),world=document.querySelector('#world'),cloud=document.querySelector('#cloud'),track=document.querySelector('#track'),C=v=>Math.max(0,Math.min(1,v));
for(let i=0;i<46;i++){const b=document.createElement('i'),s=18+i*37%22;b.style.cssText=`width:${s}vmax;height:${s}vmax;left:${i*23%110-15}%;top:${i*41%120-15}%`;cloud.append(b)}
let p=0;function loop(time){const end=track.offsetHeight-innerHeight,goal=C(scrollY/end)*4;p=still?goal:p+(goal-p)*.085;
 if(p<4)render(p,time);
 world.style.opacity=scrollY>end+innerHeight?0:C((p-3.3)*4);const c=C(1-Math.abs(p-3.5)*2.5);cloud.style.opacity=C(c*1.6);cloud.style.transform=`translateY(${(3.55-p)*110}vh) scale(${1+c*.3})`;document.querySelector('#m').style.transform=`translateY(${C(4.6-p)*30}%)`;
 S.forEach((el,i)=>{const d=p-i,o=C(1.8-Math.abs(d)*3.2)*C(1-(scrollY-end)/innerHeight*1.5);el.style.opacity=o;el.style.visibility=o?'visible':'hidden';el.style.transform=`translateY(${-d*90}px)`});requestAnimationFrame(loop)}
requestAnimationFrame(loop);
// replaceable media and prompts
const slots={world1:['world1.jpg / world1.mp4','Photorealistic cinematic 3D, deep navy #0A0E1A with sapphire #2F8CFF and coral #FF5A6E light, volumetric haze, shallow depth of field, premium sci-fi film look, no text, no logo, no UI, 16:9, 4K. Keep the right half calm and dark for text. A futuristic risk-control chamber: a transparent glass core with concentric precision rings and thin streams of light converging into order. VIDEO: 8 seconds, seamless loop, very slow dolly-in, subtle particle motion, no cuts.'],world2:['world2.jpg / world2.mp4','Photorealistic cinematic 3D, deep navy #0A0E1A with sapphire #2F8CFF and coral #FF5A6E light, volumetric haze, shallow depth of field, premium sci-fi film look, no text, no logo, no UI, 16:9, 4K. Keep the right half calm and dark for text. A holographic trading laboratory at night: floating layered glass planes with abstract candlestick sculptures, reflective floor. VIDEO: 8 seconds, seamless loop, very slow dolly-in, subtle particle motion, no cuts.'],world3:['world3.jpg / world3.mp4','Photorealistic cinematic 3D, deep navy #0A0E1A with sapphire #2F8CFF and coral #FF5A6E light, volumetric haze, shallow depth of field, premium sci-fi film look, no text, no logo, no UI, 16:9, 4K. Keep the right half calm and dark for text. A vast calm horizon above a sea of clouds at dawn, aurora ribbons and a constellation-like data network, hopeful warm gold accent. VIDEO: 8 seconds, seamless loop, very slow dolly-in, subtle particle motion, no cuts.'],sky:['sky.jpg / sky.mp4','Cinematic wide night sky over a futuristic financial world, deep navy #0A0E1A, soft blue #2F8CFF and coral #FF5A6E aurora, layered depth, stylized 3D matte painting, empty center, no text, 16:9, 3840x2160. Video: slow forward camera drift, 8s seamless loop.'],
 land:['land.png','Transparent PNG foreground landscape for parallax: stylized 3D low-poly mountains and glowing data ridges, navy and violet with coral rim light, occupies bottom 45% only, no sky, no text, 3840x2160.'],
 pipoSit:['pipo-sit.webp','Use the attached official Pipo character sheet as strict reference. Same fox, same proportions and colors. Sitting, supportive smile, cinematic blue and coral rim light, transparent background, 2048px PNG.'],
 pipoThink:['pipo-think.webp','Use the attached official Pipo character sheet as strict reference. Thoughtful, hand on chin, transparent background, 2048px PNG.'],
 pipoStand:['pipo-stand.webp','Use the attached official Pipo character sheet as strict reference. Confident calm standing pose, transparent background, 2048px PNG.']};
function media(name,url,video){const host=document.querySelector(`[data-slot=${name}]`);if(!host){Q(`[data-img=${name}]`).forEach(i=>i.src=url);return}const el=document.createElement(video?'video':'img');if(video)Object.assign(el,{muted:true,loop:true,autoplay:!still,playsInline:true});el.onerror=()=>el.remove();el.onload=el.onloadeddata=()=>{if(name==='land')document.querySelector('#m').style.display='none'};el.src=url;host.replaceChildren(el)}
media('sky','assets/sky.jpg');media('land','assets/land.png');
const panel=document.querySelector('#panel');for(const[n,[file,prompt]]of Object.entries(slots)){const d=document.createElement('div');d.innerHTML=`<b dir="ltr">assets/${file}</b><input type="file" accept="image/*,video/mp4"><button>کپی پرامپت</button>`;d.querySelector('input').onchange=e=>{const f=e.target.files[0];if(f)media(n,URL.createObjectURL(f),f.type.startsWith('video'))};d.querySelector('button').onclick=e=>navigator.clipboard.writeText(prompt).then(()=>e.target.textContent='کپی شد ✓',()=>window.prompt('',prompt));panel.append(d)}
document.querySelector('#assets').onclick=()=>panel.hidden=!panel.hidden;
document.querySelector('#lang').onclick=()=>{const en=document.dir==='rtl';document.documentElement.lang=en?'en':'fa';document.documentElement.dir=en?'ltr':'rtl';Q('[data-en]').forEach(e=>{e.dataset.fa??=e.textContent;e.textContent=en?e.dataset.en:e.dataset.fa})};

const info=[[1,2,'ساختار بازار','روند، سطوح و رفتار کندل‌ها را کنار هم ببین. نمایشی است و سیگنال معامله نیست.'],[2,-1,'مدیریت ریسک','اول مقدار ضرر قابل‌تحمل، بعد حد ضرر، بعد حجم معامله.'],[3,0,'ژورنال و آموزش','دلیل هر تصمیم را ثبت کن و از الگوی خطاهای خودت یاد بگیر. در مسیر ساخت.']];
const dots=info.map(([c,x,title,text])=>{const b=document.createElement('button');b.className='spot';b.innerHTML=`<i>+</i><span>${title}</span>`;b.onclick=()=>{note.innerHTML=`<h3>${title}</h3><p>${text}</p><button>بستن</button>`;note.hidden=false;note.querySelector('button').onclick=()=>note.hidden=true};document.body.append(b);return b});
const note=document.createElement('div');note.id='note';note.hidden=true;document.body.append(note);
function spots(p,M,R){info.forEach(([c,x],i)=>{const y=Math.cos(x*.42)*2.3,z=Math.sin(x*.42)*2.3,w=[x,y*Math.cos(R)-z*Math.sin(R),y*Math.sin(R)+z*Math.cos(R),1],q=[0,1,3].map(r=>w.reduce((s,v,k)=>s+v*M[k*4+r],0)),on=Math.abs(p-c)<.3&&q[2]>0,d=dots[i];d.style.display=on?'flex':'none';if(!on)return;const W0=innerWidth,right=(c===2)===(document.dir==='rtl'),lo=W0<768?20:W0*(right?.58:.14),hi=W0<768?W0-190:lo+W0*.24;d.style.left=Math.max(lo,Math.min(hi,(q[0]/q[2]+1)/2*W0))+'px';d.style.top=Math.max(80,Math.min(innerHeight*(W0<768?.45:.7),(1-q[1]/q[2])/2*innerHeight))+'px'})}
const seen=()=>{try{localStorage.setItem('fp-seen','1')}catch{}};Q('[data-go]').forEach(a=>a.addEventListener('click',seen));
Q('.tabs button').forEach(b=>b.onclick=()=>{const w=b.closest('.world2');w.querySelector('output').textContent=b.dataset.t;w.querySelectorAll('.tabs button').forEach(x=>x.ariaPressed=x===b)});
const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('in',e.isIntersecting)),{threshold:.3});Q('.world2,.final').forEach(e=>io.observe(e));
for(const n of['world1','world2','world3']){media(n,`assets/${n}.jpg`);const v=document.createElement('video');v.onloadeddata=()=>media(n,v.src,true);v.muted=true;v.src=`assets/${n}.mp4`;}
