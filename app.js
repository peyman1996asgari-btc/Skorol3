const Q=s=>[...document.querySelectorAll(s)],cv=document.querySelector('canvas'),gl=cv.getContext('webgl',{antialias:false}),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
// geometry: one buffer of cylinders = [pos3, normal3, color3, glow, split3]
const V=[],add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(v=>v*s),norm=a=>mul(a,1/Math.hypot(...a)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function tube(a,b,r,col,glow=0,sp=[0,0,0],n=14){const d=norm(add(b,mul(a,-1))),u=norm(cross(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),w=cross(d,u),N=i=>add(mul(u,Math.cos(i/n*6.2832)),mul(w,Math.sin(i/n*6.2832))),P=(e,m)=>add(e,mul(m,r)),v=(p,m)=>V.push(...p,...m,...col,glow,...sp);
 for(let i=0;i<n;i++){const m=N(i),o=N(i+1);v(P(a,m),m);v(P(b,m),m);v(P(b,o),o);v(P(a,m),m);v(P(b,o),o);v(P(a,o),o);for(const[c,s]of[[a,-1],[b,1]]){const e=mul(d,s);v(c,e);v(P(c,m),e);v(P(c,o),e)}}}
const ball=(c,r,col,g=0,sp=[0,0,0],SA=8,SB=12)=>{const P=(a,b)=>[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)],v=m=>V.push(...add(c,mul(m,r)),...m,...col,g,...sp);for(let a=0;a<SA;a++)for(let b=0;b<SB;b++){const da=Math.PI/SA,db=6.2832/SB,A=a*da,B=b*db,q=[P(A,B),P(A+da,B),P(A+da,B+db),P(A,B+db)];[0,1,2,0,2,3].forEach(i=>v(q[i]))}};
// ---- Market Story v5: price chart (OHLC) + thin DNA strands + trade zones. Camera/DoF pipeline untouched. ----
const lowEnd=matchMedia('(max-width:767px)').matches||(navigator.hardwareConcurrency||8)<=4;
const green=[.06,.8,.42],red=[.95,.16,.24],glassA=[.05,.36,.85],glassB=[.04,.6,.8],aqua=[.25,.9,1];
const rn=(i,k)=>{const v=Math.sin(i*k+k)*43758.5453;return v-Math.floor(v)},sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const EX=-3,XE=12.6,SLy=-2.2,TPy=4.4,yv=v=>(v-1.6)*2.2,NC=60;let head=-8;
// story prices (units: entry = 1.6, stop = 0.6 -> 1R = 1.0, target = 3.6 -> 2R)
const kp=[[0,4],[2,3.5],[4,3.9],[7,3.1],[9,3.4],[12,2.6],[14,2.9],[17,2.1],[19,2.3],[21,1.5],[22,1.2],[23,1.45],[24,1.0],[25,1.15],[26,1.6],[28,2.0],[30,2.15],[31,2.6],[33,2.4],[35,3.0],[37,2.85],[39,3.35],[40,3.3],[41,3.65],[44,3.5],[47,4.0],[50,3.8],[53,4.3],[56,4.2],[59,4.7]];
const Cl=[],Op=[],Hi=[],Lo=[],EM=[];
for(let i=0;i<NC;i++){let j=0;while(j<kp.length-2&&kp[j+1][0]<=i)j++;const a=kp[j],b=kp[j+1];Cl.push(a[1]+(b[1]-a[1])*(i-a[0])/(b[0]-a[0])+(i==26?0:(rn(i,12.9)-.5)*.42))}
for(let i=0;i<NC;i++){const o=i==26?1.1:i?Cl[i-1]+(rn(i,5.1)-.5)*.1:Cl[0]+.2,c=Cl[i];let h=Math.max(o,c)+.08+rn(i,33.3)*.3,l=Math.min(o,c)-.08-rn(i,71.7)*.3;
 l=Math.max(l,i<=26?.8:1.15);if(i>26&&i<41)h=Math.min(h,3.55);if(i==41)h=Math.max(h,3.8);Op.push(o);Hi.push(h);Lo.push(l);EM.push(i?EM[i-1]*.8+c*.2:c)}
const ycl=Cl.map(yv),px=i=>-29+i;
const ema=x=>{const f=Math.min(NC-1,Math.max(0,x+29)),i=f|0,t=f-i;return yv(EM[i]+(EM[Math.min(NC-1,i+1)]-EM[i])*t)},hx=(x,s)=>[x,ema(x)+Math.cos(x*.42+s)*.7,Math.sin(x*.42+s)*1.2];
// (1) lite = candles + two thin glass strands woven around the trend (also used by far copies)
for(let i=0;i<NC;i++){const x=px(i),up=Cl[i]>=Op[i],col=up?green:red,g=i==26||i==41?.95:.34,yo=yv(Op[i]),yc=yv(Cl[i]);
 tube([x,Math.min(yo,yc),0],[x,Math.max(yo,yc)+.001,0],.21,col,g,[0,0,0],8);
 tube([x,yv(Lo[i]),0],[x,yv(Hi[i]),0],.03,col.map(v=>Math.min(1,v*1.3+.1)),1.4,[0,0,0],5)}
for(const s of[0,Math.PI]){const col=s?glassB:glassA;for(let x=-30,n=0;x<30;x+=.35,n++)tube(hx(x,s),hx(x+.35,s),.05,col,.45,[0,0,0],6)}
const NL=V.length/13;
// (2) detail (hero only): grid, volume, beads
for(const y of[-2.2,0,2.2,4.4,6.6])tube([-30,y,-1.3],[30,y,-1.3],.022,[.18,.32,.6],.3,[0,0,0],4);
for(let i=0;i<NC;i++){const x=px(i),v=.15+rn(i,9.7)*.7+(i==26||i==41?.35:0);tube([x,-5.4,-.5],[x,-5.4+v,-.5],.16,(Cl[i]>=Op[i]?green:red).map(c=>c*.5),.1,[0,0,0],4)}
for(const s of[0,Math.PI])for(let x=-29,n=0;x<29;x+=lowEnd?3.5:1.75,n++)ball(hx(x,s),.1,s?aqua:glassA,.9,[0,0,0],5,8);
const NV=V.length/13,headAt=p=>p<1?-8+3.8*sm(0,1,p):p<1.45?-4.2:p<1.8?-4.2+1.6*sm(1.45,1.8,p):p<2.3?-2.6:p<3.02?-2.6+15.2*sm(2.3,3.02,p):p<3.1?12.6:12.6+19*sm(3.1,3.7,p);
const sh=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[35633,v],[35632,'precision mediump float;'+f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,35713))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}['P','N','C','G','S'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);return p};
const scene=sh(`attribute vec3 P,N,C,S;attribute float G;uniform mat4 M;uniform vec3 E;uniform float R,O,Z;uniform vec3 T;varying vec3 n,c,v;varying float g,d,w;
void main(){w=P.x;vec3 p=P+S*O*exp(-P.x*P.x*.12);float a=cos(R),b=sin(R);mat3 r=mat3(1,0,0,0,a,b,0,-b,a);p=r*p*Z+T;n=r*N;c=C;g=G;v=E-p;gl_Position=M*vec4(p,1);d=gl_Position.w;}`,
`varying vec3 n,c,v;varying float g,d,w;uniform float F,H;
vec3 env(vec3 r){vec3 e=mix(vec3(.01,.02,.06),vec3(.08,.2,.42),smoothstep(-.6,.9,r.y));e+=vec3(1.,.3,.45)*pow(max(dot(r,normalize(vec3(.8,-.3,.4))),0.),6.);e+=vec3(.2,.9,.95)*pow(max(dot(r,normalize(vec3(-.9,.2,.3))),0.),8.);e+=vec3(1.4)*smoothstep(.93,.99,dot(r,normalize(vec3(-.3,.8,.5))));return e;}
void main(){if(w>H)discard;vec3 V=normalize(v),N=normalize(n+.035*sin(n.yzx*23.+c.zxy*9.));float fr=pow(1.-max(dot(N,V),0.),3.);vec3 L=normalize(vec3(-.5,.8,.4));
vec3 col=c*(.08+.55*max(dot(N,L),0.))+env(reflect(-V,N))*(.22+.9*fr)+pow(max(dot(reflect(-L,N),V),0.),60.)*.8+c*g*(.5+.5*max(dot(N,V),0.));
col=mix(col,vec3(.02,.04,.1),clamp((d-F-3.)/30.,0.,.9));gl_FragColor=vec4(col,clamp((abs(d-F)-.9)/(F*.8),0.,1.));}`);
const neb=sh('attribute vec2 P;varying vec2 u;void main(){u=P*.5+.5;gl_Position=vec4(P,0,1);}',`varying vec2 u;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 p=u*3.;float a=N(p+t*.05)*.6+N(p*2.3-t*.07)*.3+N(p*5.)*.1;vec3 c=vec3(.008,.015,.05)+vec3(.02,.16,.34)*smoothstep(.35,.9,a)+vec3(.3,.03,.2)*smoothstep(.45,.95,N(p*1.4+7.+t*.03))*(1.-u.y*.6)+vec3(.0,.14,.16)*smoothstep(.5,1.,N(p*.9-3.))*u.x;gl_FragColor=vec4(c*.62,.75);}`);
const dust=sh(`attribute vec3 P;uniform mat4 M;uniform float t,F;varying float a,s;void main(){vec3 p=P;p.y+=sin(t*.3+P.x)*.5;gl_Position=M*vec4(p,1);s=clamp(abs(gl_Position.w-F)/F,0.,1.);gl_PointSize=clamp((40.+s*220.)/gl_Position.w,1.,40.);a=mix(.8,.14,s);}`,`varying float a,s;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.45,.75,1.)*a*smoothstep(.5,.5-mix(.45,.12,s),r),1);}`);
const zone=sh(`attribute vec2 P;uniform mat4 M;uniform vec4 B;uniform vec2 K;uniform float Zd;varying vec2 u;void main(){u=P;gl_Position=M*vec4(B.x+(B.y-B.x)*P.x*K.x,B.z+(B.w-B.z)*P.y*K.y,Zd,1);}`,`varying vec2 u;uniform vec3 Q;uniform float A,L;void main(){float s=.9+.1*sin(u.y*160.);float e=smoothstep(.94,1.,u.y)*1.1+smoothstep(.05,0.,u.y)*.5+smoothstep(.012,0.,u.x)*.6;float f=L>.5?1.-abs(u.y-.5)*1.8:(.07+.15*u.y)*s+e*.3;gl_FragColor=vec4(Q*f*A,1);}`);
const rnd=(i,k)=>(Math.sin(i*k)*43758.5%1);
const quad='attribute vec2 P;varying vec2 u;void main(){u=P*.5+.5;gl_Position=vec4(P,0,1);}';
const blur=sh(quad,`varying vec2 u;uniform sampler2D T;uniform vec2 D;void main(){vec4 s=vec4(0);for(int i=-4;i<=4;i++){float f=float(i);s+=texture2D(T,u+D*f)*exp(-f*f/9.);}gl_FragColor=s/5.17;}`);
const post=sh(quad,`varying vec2 u;uniform sampler2D T,U;uniform float t;void main(){vec4 s=texture2D(T,u),b=texture2D(U,u);vec2 q=(u-.5)*.0022;s.r=texture2D(T,u+q).r;s.b=texture2D(T,u-q).b;vec3 c=mix(s.rgb,b.rgb,max(s.a,b.a*.6))+max(b.rgb-.22,0.)*1.5;c*=1.-.55*pow(length(u-.5),2.);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c+=(fract(sin(dot(u*(1.+fract(t)),vec2(12.9,78.2)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1);}`);
const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(34962,b);gl.bufferData(34962,new Float32Array(d),35044);return b},mesh=buf(V),tri=buf([-1,-1,3,-1,-1,3]),quadB=buf([0,0,1,0,1,1,0,0,1,1,0,1]),motes=buf(Array.from({length:900},(_,i)=>[rnd(i,12.9)*30,rnd(i,78.2)*11,rnd(i,39.4)*12]).flat()),U=(p,n)=>gl.getUniformLocation(p,n);
let W,H,F;const fbo=(w,h,depth)=>{const t=gl.createTexture();gl.bindTexture(3553,t);gl.texImage2D(3553,0,6408,w,h,0,6408,5121,null);for(const[k,v]of[[10240,9729],[10241,9729],[10242,33071],[10243,33071]])gl.texParameteri(3553,k,v);const f=gl.createFramebuffer();gl.bindFramebuffer(36160,f);gl.framebufferTexture2D(36160,36064,3553,t,0);if(depth){const r=gl.createRenderbuffer();gl.bindRenderbuffer(36161,r);gl.renderbufferStorage(36161,33189,w,h);gl.framebufferRenderbuffer(36160,36096,36161,r)}return{f,t,w,h}};
function size(){const d=Math.min(devicePixelRatio,lowEnd?1.1:1.5);W=cv.width=innerWidth*d|0;H=cv.height=innerHeight*d|0;F=[fbo(W,H,1),fbo(W>>2,H>>2),fbo(W>>2,H>>2)]}addEventListener('resize',size);size();
// camera shots: eye, target, roll, helix turn, candle split
const K=[[-12,3.5,26, -9,1.8,0, 0,0,0],[-9,1.6,17, -8,.8,0, 0,0,0],[7.3,.8,20, 7.3,.9,0, 0,0,0],[6.5,2.6,20, 6.5,2.4,0, 0,0,0],[3,6,48, 2,2.5,0, 0,0,0],[3,6,52, 2,2.5,0, 0,0,0]];
function camera(e,t,roll,asp,shift){const z=norm(add(e,mul(t,-1))),x0=norm(cross([0,1,0],z)),y0=cross(z,x0),x=add(mul(x0,Math.cos(roll)),mul(y0,Math.sin(roll))),y=cross(z,x),f=2.2,dot=a=>a[0]*e[0]+a[1]*e[1]+a[2]*e[2],view=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x),-dot(y),-dot(z),1],
 pr=[f/Math.max(asp,.8),0,0,0,0,f/Math.max(asp,.8)*asp,0,0,shift,0,-1.002,-1,0,0,-.2,0],M=[];for(let c=0;c<4;c++)for(let r=0;r<4;r++)M[c*4+r]=[0,1,2,3].reduce((s,k)=>s+pr[k*4+r]*view[c*4+k],0);return M}
const pass=(prog,dst,tex,extra)=>{gl.bindFramebuffer(36160,dst&&dst.f);gl.viewport(0,0,dst?dst.w:W,dst?dst.h:H);gl.useProgram(prog);gl.bindBuffer(34962,tri);for(let i=1;i<5;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,5126,false,0,0);gl.activeTexture(33984);gl.bindTexture(3553,tex);extra();gl.drawArrays(4,0,3)};
function render(p,time){const i=Math.min(4,p|0),f=p-i,m=f*f*(3-2*f),k=K[i].map((v,j)=>v+(K[i+1][j]-v)*m),e=k.slice(0,3),t=k.slice(3,6),dist=Math.hypot(...add(e,mul(t,-1))),asp=W/H,side=[0,1,-1,1,0,0],rtl=document.dir==='rtl'?1:-1,shift=asp>1?(side[i]+(side[i+1]-side[i])*m)*.48*rtl:0;
 const M=camera(e,t,k[6],asp,shift),spin=still?0:Math.sin(time*.00025)*.03,tm=still?0:time*.001;head=headAt(p);document.body.classList.remove('nolab');pass(neb,F[0],null,()=>gl.uniform1f(U(neb,'t'),tm));
 gl.clear(256);gl.enable(2929);gl.useProgram(scene);gl.bindBuffer(34962,mesh);[[3,0],[3,3],[3,6],[1,9],[3,10]].forEach(([n,o],a)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,5126,false,52,o*4)});
 gl.uniformMatrix4fv(U(scene,'M'),false,M);gl.uniform3fv(U(scene,'E'),e);gl.uniform1f(U(scene,'F'),dist);
 for(const[T,z,r,o,cnt]of[[[0,0,0],1,spin,0,NV],[[-6,12,-22],.85,-.1-spin,0,NL],[[9,-12,-30],.9,.12+spin,0,NL]]){gl.uniform3fv(U(scene,'T'),T);gl.uniform1f(U(scene,'Z'),z);gl.uniform1f(U(scene,'R'),r);gl.uniform1f(U(scene,'O'),o);gl.uniform1f(U(scene,'H'),cnt==NV?Math.floor(head+.5)+.49:1e3);gl.drawArrays(4,0,cnt)}
 zones(p,M);gl.useProgram(dust);gl.bindBuffer(34962,motes);for(let a=1;a<5;a++)gl.disableVertexAttribArray(a);gl.vertexAttribPointer(0,3,5126,false,0,0);gl.uniformMatrix4fv(U(dust,'M'),false,M);gl.uniform1f(U(dust,'t'),tm);gl.uniform1f(U(dust,'F'),dist);gl.enable(3042);gl.blendFunc(1,1);gl.depthMask(false);gl.drawArrays(0,0,900);gl.depthMask(true);gl.disable(3042);gl.disable(2929);labels(p,M);
 pass(blur,F[1],F[0].t,()=>gl.uniform2f(U(blur,'D'),2.2/W*2,0));pass(blur,F[2],F[1].t,()=>gl.uniform2f(U(blur,'D'),0,2.2/H*2));
 pass(post,null,F[0].t,()=>{gl.activeTexture(33985);gl.bindTexture(3553,F[2].t);gl.uniform1i(U(post,'U'),1);gl.uniform1f(U(post,'t'),time*.001)})}
// story
const S=Q('.s'),world=document.querySelector('#world'),cloud=document.querySelector('#cloud'),track=document.querySelector('#track'),C=v=>Math.max(0,Math.min(1,v));
for(let i=0;i<46;i++){const b=document.createElement('i'),s=18+i*37%22;b.style.cssText=`width:${s}vmax;height:${s}vmax;left:${i*23%110-15}%;top:${i*41%120-15}%`;cloud.append(b)}
let p=0;function loop(time){const end=track.offsetHeight-innerHeight,goal=C(scrollY/end)*4;p=still?goal:p+(goal-p)*.085;
 if(p<4)render(p,time);else document.body.classList.add('nolab');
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

const seen=()=>{try{localStorage.setItem('fp-seen','1')}catch{}};Q('[data-go]').forEach(a=>a.addEventListener('click',seen));
Q('.tabs button').forEach(b=>b.onclick=()=>{const w=b.closest('.world2');w.querySelector('output').textContent=b.dataset.t;w.querySelectorAll('.tabs button').forEach(x=>x.ariaPressed=x===b)});
const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('in',e.isIntersecting)),{threshold:.3});Q('.world2,.final').forEach(e=>io.observe(e));
for(const n of['world1','world2','world3']){media(n,`assets/${n}.jpg`);const v=document.createElement('video');v.onloadeddata=()=>media(n,v.src,true);v.muted=true;v.src=`assets/${n}.mp4`;}

// ---- trade zones (SL / TP / support / entry line) ----
function zones(p,M){const ru=sm(1.55,1.85,p),sl=sm(1.8,2.15,p),tp=sm(2.1,2.65,p),sp=sm(.4,1,p)*(1-.6*sm(1.7,2.2,p)),hit=1+.7*sm(2.98,3.12,p)*(1-sm(3.3,3.6,p));
 gl.useProgram(zone);gl.bindBuffer(34962,quadB);for(let a=1;a<5;a++)gl.disableVertexAttribArray(a);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,5126,false,0,0);
 gl.uniformMatrix4fv(U(zone,'M'),false,M);gl.enable(3042);gl.blendFuncSeparate(1,1,0,1);gl.depthMask(false);
 const d=(b,k,z,q,a,l)=>{if(a<.01)return;gl.uniform4fv(U(zone,'B'),b);gl.uniform2fv(U(zone,'K'),k);gl.uniform1f(U(zone,'Zd'),z);gl.uniform3fv(U(zone,'Q'),q);gl.uniform1f(U(zone,'A'),a);gl.uniform1f(U(zone,'L'),l);gl.drawArrays(4,0,6)};
 d([-14,-2.6,-1.95,-1.3],[1,1],-.6,[.2,.55,1],sp*1.1,0);d([EX,XE,-.045,.045],[ru,1],.05,[.85,.93,1],ru*1.6,1);
 d([EX,XE,0,SLy],[1,sl],-.5,[1,.2,.3],sl*1.2,0);d([EX,XE,0,TPy],[1,tp],-.5,[.1,1,.45],tp*hit*1.5,0);gl.disable(3042);gl.depthMask(true)}
// ---- 3D-anchored labels ----
const TG=[['SUPPORT',[-8.5,-1.3,-.5],'b',.55,1.75],['ENTRY · BUY',[EX,0,.05],'w',1.75,3.35],['STOP LOSS · −1R',[XE-.3,SLy,-.5],'r l',1.95,3.35],['R : R  1 : 2',[XE-.3,0,.05],'w l',2.35,3.35],['TAKE PROFIT · +2R',[XE-.3,TPy,-.5],'g l',2.3,3.0],['TARGET HIT · +2R',[XE-.3,TPy,-.5],'g big l',3.0,3.55]].map(([t,pos,c,a,b])=>{const e=document.createElement('div');e.className='tag '+c;e.innerHTML=`<i></i>${t}`;document.body.append(e);return{e,pos,a,b}});
const hd=document.createElement('div');hd.className='tag head';hd.innerHTML='<i></i>';document.body.append(hd);
function labels(p,M){const W0=innerWidth,H0=innerHeight,P=(x,y,z)=>{const q=[0,1,3].map(r=>x*M[r]+y*M[4+r]+z*M[8+r]+M[12+r]);return q[2]>0?[(q[0]/q[2]+1)/2*W0,(1-q[1]/q[2])/2*H0]:null},put=(e,pos,o)=>{const q=P(...pos);if(!q||o<.01){e.style.opacity=0;return}e.style.opacity=o;e.style.left=Math.max(8,Math.min(W0-8,q[0]))+'px';e.style.top=Math.max(70,Math.min(H0-20,q[1]))+'px'};
 TG.forEach(t=>put(t.e,t.pos,sm(t.a,t.a+.12,p)*(1-sm(t.b-.12,t.b,p))));const i=Math.min(NC-1,Math.max(0,Math.floor(head+.5)+29));put(hd,[px(i),ycl[i],0],1-sm(3.4,3.6,p))}
