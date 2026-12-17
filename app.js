const Q=s=>[...document.querySelectorAll(s)],cv=document.querySelector('#cv'),g=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const C=v=>Math.max(0,Math.min(1,v)),sm=(a,b,x)=>{x=C((x-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,rn=(i,k)=>{const v=Math.sin(i*k+k)*43758.5453;return v-Math.floor(v)};
// ================= story data: one illustrative long trade (entry 1.6 · stop 0.6 · target 3.6 => 1R / 2R) =================
const NC=60,E=1.6,SL=.6,TP=3.6,UP='#19E27A',DN='#FF4D5E',BL='#5AA2FF',price=v=>1000+v*25,fmt=v=>price(v).toLocaleString('en',{minimumFractionDigits:2,maximumFractionDigits:2});
const kp=[[0,4],[2,3.5],[4,3.9],[7,3.1],[9,3.4],[12,2.6],[14,2.9],[17,2.3],[19,2.0],[21,1.5],[22,1.1],[23,1.3],[24,.95],[25,1.25],[26,1.75],[27,1.45],[28,1.0],[29,1.2],[30,1.75],[32,2.1],[34,1.95],[36,2.6],[38,2.9],[40,3.3],[41,3.68],[44,3.45],[47,4.0],[50,3.8],[53,4.3],[56,4.2],[59,4.7]];
const Cl=[],Op=[],Hi=[],Lo=[],Vo=[],EM=[];
for(let i=0;i<NC;i++){let j=0;while(j<kp.length-2&&kp[j+1][0]<=i)j++;const a=kp[j],b=kp[j+1];Cl.push(a[1]+(b[1]-a[1])*(i-a[0])/(b[0]-a[0])+(kp.some(k=>k[0]==i)?0:(rn(i,12.9)-.5)*.34))}
for(let i=0;i<NC;i++){const o=i?Cl[i-1]+(rn(i,5.1)-.5)*.06:Cl[0]+.2,c=Cl[i];let h=Math.max(o,c)+.07+rn(i,33.3)*.26,l=Math.min(o,c)-.07-rn(i,71.7)*.26;
 l=Math.max(l,i<=30?.78:1.2);if(i>=22&&i<=25)h=Math.min(h,1.5);if(i==21)h=1.6;if(i>26&&i<41)h=Math.min(h,3.55);if(i==41)h=Math.max(h,3.8);if(i==28)l=.78;
 Op.push(o);Hi.push(h);Lo.push(l);Vo.push(.25+rn(i,9.7)*.55+Math.abs(c-o)*.25+(i==26||i==41?.35:0));EM.push(i?EM[i-1]*.82+c*.18:c)}
const ohlc=(i,f)=>{const o=Op[i],c=Cl[i],cur=o+(c-o)*f;return[o,Math.max(o,cur)+(Hi[i]-Math.max(o,c))*f,Math.min(o,cur)-(Math.min(o,c)-Lo[i])*f,cur]};
// scroll timeline: how many candles exist at progress p (fractional = candle still forming)
const hd=p=>p<1?8+17*sm(0,1,p):p<1.35?25+sm(1,1.35,p):p<1.7?26+sm(1.35,1.7,p):p<2.3?27:p<2.75?27+4*sm(2.3,2.75,p):p<3.25?31+11*sm(2.75,3.25,p):42+5*sm(3.25,4,p);
// camera: visible candle range + price range, eased between keyframes (the 2D "cinematic" move)
const KV=[[-2,38,-1.5,5.2],[6,44,-1.15,4.4],[16,46,-1.15,4.3],[20,50,-1,4.7],[24,58,-.7,5.3]];
const view=p=>{const i=Math.min(3,p|0),t=sm(0,1,p-i);return KV[i].map((v,k)=>lerp(v,KV[i+1][k],t))};
// ================= canvas layout =================
let W,H,dpr,mob,PX0,PX1,PY0,PY1,CX0,CX1,CY0,CY1,fs=11;
function layout(){const m=mob?8:16;PX0=m;PX1=W-m;PY0=mob?60:66;PY1=H-m;CX0=PX0+(mob?6:46);CX1=PX1-(mob?54:66);CY0=PY0+(mob?40:48);CY1=PY1-26;fs=mob?10:11}
const nc=document.createElement('canvas'),ng=nc.getContext('2d');let cells=[],ncols=0,nrows=0,lastTick=-1e9;
const rs=()=>{const k=Math.random(),sg=Math.random()<.5?'+':'−';return k<.5?(1000+Math.random()*130).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,','):k<.8?sg+(Math.random()*2.4).toFixed(2)+'%':sg+(Math.random()*2.4).toFixed(1)+'R'};
const cell=()=>{const s=rs();return{s,k:s[0]=='+'?1:s[0]=='−'?2:0}};
function renderNums(){ng.clearRect(0,0,nc.width,nc.height);ng.font='11px "Exo 2",sans-serif';ng.textBaseline='top';for(let c=0;c<ncols;c++)for(let r=0;r<nrows;r++){const k=cells[c][r];ng.fillStyle=k.k==1?'rgba(25,226,122,.075)':k.k==2?'rgba(255,77,94,.07)':'rgba(150,175,230,.06)';ng.fillText(k.s,c*112+10,r*30+8)}}
function numsInit(){ncols=Math.ceil((PX1-PX0)/112);nrows=Math.ceil((PY1-PY0)/30)+2;nc.width=PX1-PX0;nc.height=nrows*30;cells=Array.from({length:ncols},()=>Array.from({length:nrows},cell));renderNums()}
function size(){dpr=Math.min(devicePixelRatio||1,innerWidth<768?1.5:2);W=innerWidth;H=innerHeight;cv.width=W*dpr|0;cv.height=H*dpr|0;mob=W<768;layout();numsInit()}
addEventListener('resize',size);size();
// ================= drawing helpers =================
const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
function chip(x,y,txt,col,al='l',big=0,a=1){if(a<.02)return;g.save();g.globalAlpha=a;g.font=`700 ${big?13:fs}px "Exo 2",sans-serif`;const tw=g.measureText(txt).width,pd=big?13:9,hh=big?30:22,w=tw+pd*2+13,x0=al=='r'?x-w:al=='c'?x-w/2:x;
 rr(x0,y-hh/2,w,hh,6);g.fillStyle='rgba(8,12,24,.94)';g.fill();g.strokeStyle=col;g.lineWidth=1;if(big){g.shadowColor=col;g.shadowBlur=22}g.stroke();g.shadowBlur=0;
 g.fillStyle=col;g.beginPath();g.arc(x0+pd,y,3,0,7);g.fill();g.fillStyle='#EAF0FF';g.textBaseline='middle';g.textAlign='left';g.fillText(txt,x0+pd+10,y+.5);g.restore()}
function arrow(x,y,s,a,col){g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=a;g.shadowColor=col;g.shadowBlur=20;g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.lineTo(13,17);g.lineTo(5,17);g.lineTo(5,34);g.lineTo(-5,34);g.lineTo(-5,17);g.lineTo(-13,17);g.closePath();g.fill();g.restore()}
// ================= the frame =================
function draw(p,t){
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 const out=sm(3.35,3.9,p);cv.style.opacity=1-out;cv.style.transform=out?`translateY(${-out*5}vh) scale(${1-.03*out})`:'';if(out>=1)return;
 const head=hd(p),[i0,i1,v0,v1]=view(p),cw=CX1-CX0,ch=CY1-CY0,X=i=>CX0+(i-i0)/(i1-i0)*cw,Y=v=>CY1-(v-v0)/(v1-v0)*ch,step=cw/(i1-i0),bw=Math.max(2,step*.6);
 const hi=Math.min(NC-1,Math.floor(head)),f=head>=NC?1:head-hi,cur=ohlc(hi,Math.max(f,.001)),curP=cur[3];
 // panel
 g.save();rr(PX0,PY0,PX1-PX0,PY1-PY0,14);g.fillStyle='#0A1020';g.fill();g.clip();
 // live tint background: calm blue -> red while risk is open -> green after the target
 const wr=sm(1.75,2,p)*(1-sm(2.75,3.05,p)),wg=sm(3,3.3,p),w0=Math.max(0,1-wr-wg),tc=[0,1,2].map(k=>[47,140,255][k]*w0+[255,77,94][k]*wr+[25,226,122][k]*wg|0),sx=Math.sin(t*.0003)*30;
 for(const[gx,gy,r,al]of[[PX1-(PX1-PX0)*.15+sx,PY0,(PX1-PX0)*.6,.22],[PX0+(PX1-PX0)*.1-sx,PY1,(PX1-PX0)*.5,.13]]){const gr=g.createRadialGradient(gx,gy,0,gx,gy,r);gr.addColorStop(0,`rgba(${tc},${al})`);gr.addColorStop(1,`rgba(${tc},0)`);g.fillStyle=gr;g.fillRect(PX0,PY0,PX1-PX0,PY1-PY0)}
 if(!still&&t-lastTick>320){lastTick=t;for(let n=0;n<Math.ceil(ncols*nrows*.1);n++)cells[Math.random()*ncols|0][Math.random()*nrows|0]=cell();renderNums()}
 g.drawImage(nc,PX0,PY0-((still?0:t*.012)+p*140)%30);
 // grid + axes
 const rg=(v1-v0)*25,stp=[5,10,20,25,50,100].find(s=>rg/s<=9)||100;g.font=`${fs}px "Exo 2",sans-serif`;g.textBaseline='middle';
 g.save();g.beginPath();g.rect(CX0,CY0,cw,ch);g.clip();g.strokeStyle='rgba(120,150,220,.10)';g.lineWidth=1;g.beginPath();
 for(let P=Math.ceil(price(v0)/stp)*stp;P<=price(v1);P+=stp){const y=Math.round(Y((P-1000)/25))+.5;g.moveTo(CX0,y);g.lineTo(CX1,y)}
 for(let i=Math.ceil(i0/6)*6;i<=i1;i+=6){const x=Math.round(X(i))+.5;g.moveTo(x,CY0);g.lineTo(x,CY1)}g.stroke();g.restore();
 g.fillStyle='#6F7FA6';g.textAlign='left';for(let P=Math.ceil(price(v0)/stp)*stp;P<=price(v1);P+=stp){const y=Y((P-1000)/25);if(y>CY0+6&&y<CY1-6)g.fillText(P.toLocaleString('en'),CX1+8,y)}
 g.textAlign='center';for(let i=Math.ceil(i0/6)*6;i<=i1;i+=6){const x=X(i);if(x>CX0+20&&x<CX1-20)g.fillText(String((6+i)%24).padStart(2,'0')+':00',x,CY1+14)}
 g.save();g.beginPath();g.rect(CX0,CY0,cw,ch);g.clip();
 // support band
 const spA=sm(.35,.9,p)*(1-.5*sm(1.9,2.3,p));if(spA>.01){g.fillStyle=`rgba(47,140,255,${.13*spA})`;g.fillRect(X(20),Y(1.05),X(31)-X(20),Y(.78)-Y(1.05));g.fillStyle=`rgba(90,162,255,${.7*spA})`;g.fillRect(X(20),Y(.78)-1,X(31)-X(20),1.5);chip(X(20)+6,Y(.78)+16,'SUPPORT',BL,'l',0,spA)}
 // trade zones
 const eA=sm(.7,1,p),act=sm(1.58,1.78,p),slR=sm(1.8,2.1,p),tpR=sm(2.05,2.4,p),ex=X(26),boost=1+.8*sm(3.15,3.35,p);
 if(slR>.01){g.fillStyle='rgba(255,77,94,.11)';g.fillRect(ex,Y(E),(CX1-ex)*slR,Y(SL)-Y(E))}
 if(tpR>.01){g.fillStyle=`rgba(25,226,122,${.09*boost})`;g.fillRect(ex,Y(TP),(CX1-ex)*tpR,Y(E)-Y(TP))}
 const line=(v,col,x0,x1,w,dash)=>{g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.moveTo(x0,Math.round(Y(v))+.5);g.lineTo(x1,Math.round(Y(v))+.5);g.stroke();g.setLineDash([])};
 if(eA>.01)line(E,act>.5?'rgba(225,238,255,.9)':`rgba(190,214,255,${.65*eA})`,X(21),CX1,act>.5?1.6:1.2,act>.5?0:[6,5]);
 if(slR>.01)line(SL,DN,ex,ex+(CX1-ex)*slR,1.8);if(tpR>.01)line(TP,UP,ex,ex+(CX1-ex)*tpR,1.8);
 // volume
 for(let i=Math.max(0,Math.floor(i0)-1);i<=Math.min(hi,Math.ceil(i1));i++){const ff=i==hi?f:1;if(ff<=0)continue;const o=ohlc(i,ff),up=o[3]>=Op[i];g.fillStyle=up?'rgba(25,226,122,.22)':'rgba(255,77,94,.22)';const vh=Vo[i]*ch*.17*ff;g.fillRect(X(i)-bw/2,CY1-vh,bw,vh)}
 // moving average
 g.strokeStyle='rgba(90,162,255,.85)';g.lineWidth=1.6;g.shadowColor=BL;g.shadowBlur=8;g.beginPath();let st=0;for(let i=0;i<=hi;i++){if(i==hi&&f<.5)break;const x=X(i),y=Y(EM[i]);st?g.lineTo(x,y):g.moveTo(x,y);st=1}g.stroke();g.shadowBlur=0;
 // candles
 for(let i=Math.max(0,Math.floor(i0)-1);i<=Math.min(hi,Math.ceil(i1));i++){const ff=i==hi?f:1;if(ff<=.001)continue;const[o,h,l,c]=ohlc(i,ff),col=c>=Op[i]?UP:DN,x=X(i),yt=Y(Math.max(o,c)),yb=Y(Math.min(o,c));
  g.save();if((i==26||i==41)&&ff>=1){g.shadowColor=col;g.shadowBlur=18}g.fillStyle=col;g.fillRect(x-.8,Y(h),1.6,Y(l)-Y(h));g.fillRect(x-bw/2,yt,bw,Math.max(1.5,yb-yt));g.restore()}
 // entry marker: dot on the entry line + big up-arrow + chip
 if(act>.01){const ax=X(26),pop=act*(1+.28*Math.sin(act*Math.PI)),pulse=(t*.0011)%1,ya=Y(E);
  g.save();g.globalAlpha=act*(1-pulse)*(1-sm(2.4,2.8,p));g.strokeStyle=UP;g.lineWidth=2;g.beginPath();g.arc(ax,ya,6+pulse*30,0,7);g.stroke();g.restore();
  g.fillStyle='#fff';g.globalAlpha=act;g.beginPath();g.arc(ax,ya,4.5,0,7);g.fill();g.globalAlpha=1;
  const ay=Y(Lo[26])+14;arrow(ax,ay,pop*(mob?.8:1),act,UP);chip(ax+22,ay+34,'ENTRY ACTIVATED  ·  BUY',UP,'l',0,act*(1-sm(2.15,2.4,p)))}
 // stop-not-hit proof (price came close to the stop and held)
 const dpA=sm(2.55,2.68,p)*(1-sm(2.9,3,p));if(dpA>.01){const x=X(28),y0=Y(Lo[28]),y1=Y(SL);g.save();g.globalAlpha=dpA;g.strokeStyle=DN;g.lineWidth=1.4;g.setLineDash([3,4]);g.beginPath();g.moveTo(x,y0);g.lineTo(x,y1);g.stroke();g.restore();chip(x+12,(y0+y1)/2,'STOP NOT HIT · LOW '+fmt(Lo[28]),'#FF9AA5','l',0,dpA)}
 // target hit
 const hit=sm(3.15,3.32,p);if(hit>.01){const x=X(41),y=Y(TP),r=(t*.0009)%1;g.save();g.globalAlpha=hit*(1-r)*.9;g.strokeStyle=UP;g.lineWidth=2.5;g.beginPath();g.arc(x,y,8+r*60,0,7);g.stroke();g.restore();chip(Math.min(x,CX1-150),y-34,'TARGET HIT  ·  +2R',UP,'c',1,hit)}
 // zone labels on the right edge
 chip(CX1-8,Y(TP)-(mob?15:17),'TAKE PROFIT  '+fmt(TP),UP,'r',0,tpR);chip(CX1-8,Y(SL)+(mob?15:17),'STOP LOSS  '+fmt(SL),DN,'r',0,slR);
 chip(CX1-8,Y(E),'ENTRY  '+fmt(E),'#CFE3FF','r',0,eA*.9*(1-sm(3.3,3.5,p)));
 chip(X(26)+(mob?10:30),(Y(E)+Y(TP))/2,'R : R  1 : 2','#CFE3FF','l',0,tpR*.95);
 g.restore();
 // live price tag
 const py=Math.min(CY1-8,Math.max(CY0+8,Y(curP))),pcol=cur[3]>=cur[0]?UP:DN;g.setLineDash([2,4]);g.strokeStyle=pcol;g.globalAlpha=.55;g.lineWidth=1;g.beginPath();g.moveTo(CX0,Math.round(py)+.5);g.lineTo(CX1,Math.round(py)+.5);g.stroke();g.setLineDash([]);g.globalAlpha=1;
 g.fillStyle=pcol;rr(CX1+2,py-10,mob?52:62,20,4);g.fill();g.fillStyle='#04120B';g.font=`700 ${fs}px "Exo 2",sans-serif`;g.textAlign='left';g.fillText(price(curP).toLocaleString('en',{minimumFractionDigits:2,maximumFractionDigits:2}),CX1+6,py+.5);
 // header + left tools
 g.fillStyle='rgba(8,12,24,.55)';g.fillRect(PX0,PY0,PX1-PX0,CY0-PY0-4);g.strokeStyle='rgba(120,150,220,.16)';g.beginPath();g.moveTo(PX0,CY0-3.5);g.lineTo(PX1,CY0-3.5);g.stroke();
 g.textAlign='left';g.textBaseline='middle';const hy=PY0+(CY0-PY0-4)/2;g.font=`800 ${mob?12:14}px "Exo 2",sans-serif`;g.fillStyle='#EAF0FF';g.fillText('FOXPIPO · DEMO',PX0+14,hy);const sw=g.measureText('FOXPIPO · DEMO').width;
 g.font=`700 ${fs}px "Exo 2",sans-serif`;rr(PX0+sw+24,hy-10,28,20,5);g.fillStyle='rgba(47,140,255,.22)';g.fill();g.fillStyle='#9CC4FF';g.textAlign='center';g.fillText('1H',PX0+sw+38,hy);g.textAlign='left';
 if(!mob){const rx=PX0+sw+68;g.font=`600 ${fs}px "Exo 2",sans-serif`;let x=rx;for(const[k,v]of[['O',cur[0]],['H',cur[1]],['L',cur[2]],['C',cur[3]]]){g.fillStyle='#6F7FA6';g.fillText(k,x,hy);x+=12;g.fillStyle=pcol;const s=fmt(v);g.fillText(s,x,hy);x+=g.measureText(s).width+14}}
 g.textAlign='right';g.fillStyle='#6F7FA6';g.font=`600 ${mob?9:10}px "Exo 2",sans-serif`;g.fillText('ILLUSTRATIVE DATA',PX1-14,hy);
 if(!mob){g.strokeStyle='rgba(120,150,220,.16)';g.beginPath();g.moveTo(CX0-3.5,CY0-3);g.lineTo(CX0-3.5,PY1);g.stroke();const act2=p<1?1:p<2?2:p<3?3:4;
  for(let k=0;k<6;k++){const cx=PX0+23,cy=CY0+22+k*40;g.strokeStyle=k==act2?'#5AA2FF':'#6F7FA6';g.lineWidth=1.5;g.beginPath();
   if(k==0){g.moveTo(cx-7,cy);g.lineTo(cx+7,cy);g.moveTo(cx,cy-7);g.lineTo(cx,cy+7)}else if(k==1){g.moveTo(cx-8,cy+6);g.lineTo(cx+8,cy-6)}else if(k==2){g.rect(cx-8,cy-6,16,12)}else if(k==3){g.moveTo(cx-8,cy-6);g.lineTo(cx+8,cy-6);g.moveTo(cx-8,cy);g.lineTo(cx+8,cy);g.moveTo(cx-8,cy+6);g.lineTo(cx+8,cy+6)}else if(k==4){g.moveTo(cx-8,cy+7);g.lineTo(cx-8,cy-7);g.lineTo(cx+8,cy-7);g.lineTo(cx+8,cy+7)}else{g.moveTo(cx-6,cy-7);g.lineTo(cx+6,cy-7);g.moveTo(cx,cy-7);g.lineTo(cx,cy+7)}g.stroke()}}
 // hero dim so the title stays readable
 g.fillStyle=`rgba(10,14,26,${.6*(1-sm(0,.75,p))})`;g.fillRect(PX0,PY0,PX1-PX0,PY1-PY0);
 g.restore();g.strokeStyle='rgba(120,150,220,.22)';g.lineWidth=1;rr(PX0+.5,PY0+.5,PX1-PX0-1,PY1-PY0-1,14);g.stroke()}
// ================= scroll story =================
const S=Q('.s'),world=document.querySelector('#world'),res=document.querySelector('#res'),track=document.querySelector('#track');
let p=0;function loop(time){const end=track.offsetHeight-innerHeight,goal=C(scrollY/end)*4;p=still?goal:p+(goal-p)*.085;
 if(p<3.99)draw(p,time);else cv.style.opacity=0;
 world.style.opacity=scrollY>end+innerHeight?0:sm(3.4,3.9,p);const ro=sm(3.25,3.45,p)*(1-sm(3.58,3.72,p));res.style.opacity=ro;res.style.transform=`translateY(${(1-ro)*24}px)`;
 S.forEach((el,i)=>{const d=p-i,o=C(1.8-Math.abs(d)*3.2)*C(1-(scrollY-end)/innerHeight*1.5)*(i==4?sm(3.72,3.95,p):1);el.style.opacity=o;el.style.visibility=o?'visible':'hidden';el.style.transform=`translateY(${-d*60}px)`});requestAnimationFrame(loop)}
requestAnimationFrame(loop);
// replaceable media and prompts
const slots={world1:['world1.jpg / world1.mp4','Photorealistic cinematic 3D, deep navy #0A0E1A with sapphire #2F8CFF and coral #FF5A6E light, volumetric haze, shallow depth of field, premium sci-fi film look, no text, no logo, no UI, 16:9, 4K. Keep the right half calm and dark for text. A futuristic risk-control chamber: a transparent glass core with concentric precision rings and thin streams of light converging into order. VIDEO: 8 seconds, seamless loop, very slow dolly-in, subtle particle motion, no cuts.'],world2:['world2.jpg / world2.mp4','Photorealistic cinematic 3D, deep navy #0A0E1A with sapphire #2F8CFF and coral #FF5A6E light, volumetric haze, shallow depth of field, premium sci-fi film look, no text, no logo, no UI, 16:9, 4K. Keep the right half calm and dark for text. A holographic trading laboratory at night: floating layered glass planes with abstract candlestick sculptures, reflective floor. VIDEO: 8 seconds, seamless loop, very slow dolly-in, subtle particle motion, no cuts.'],world3:['world3.jpg / world3.mp4','Photorealistic cinematic 3D, deep navy #0A0E1A with sapphire #2F8CFF and coral #FF5A6E light, volumetric haze, shallow depth of field, premium sci-fi film look, no text, no logo, no UI, 16:9, 4K. Keep the right half calm and dark for text. A vast calm horizon above a sea of clouds at dawn, aurora ribbons and a constellation-like data network, hopeful warm gold accent. VIDEO: 8 seconds, seamless loop, very slow dolly-in, subtle particle motion, no cuts.'],
 pipoSit:['pipo-sit.webp','Use the attached official Pipo character sheet as strict reference. Same fox, same proportions and colors. Sitting, supportive smile, cinematic blue and coral rim light, transparent background, 2048px PNG.'],
 pipoThink:['pipo-think.webp','Use the attached official Pipo character sheet as strict reference. Thoughtful, hand on chin, transparent background, 2048px PNG.'],
 pipoStand:['pipo-stand.webp','Use the attached official Pipo character sheet as strict reference. Confident calm standing pose, transparent background, 2048px PNG.']};
function media(name,url,video){const host=document.querySelector(`[data-slot=${name}]`);if(!host){Q(`[data-img=${name}]`).forEach(i=>i.src=url);return}const el=document.createElement(video?'video':'img');if(video)Object.assign(el,{muted:true,loop:true,autoplay:!still,playsInline:true});el.onerror=()=>el.remove();el.src=url;host.replaceChildren(el)}
const panel=document.querySelector('#panel');for(const[n,[file,prompt]]of Object.entries(slots)){const d=document.createElement('div');d.innerHTML=`<b dir="ltr">assets/${file}</b><input type="file" accept="image/*,video/mp4"><button>کپی پرامپت</button>`;d.querySelector('input').onchange=e=>{const f=e.target.files[0];if(f)media(n,URL.createObjectURL(f),f.type.startsWith('video'))};d.querySelector('button').onclick=e=>navigator.clipboard.writeText(prompt).then(()=>e.target.textContent='کپی شد ✓',()=>window.prompt('',prompt));panel.append(d)}
document.querySelector('#assets').onclick=()=>panel.hidden=!panel.hidden;
document.querySelector('#lang').onclick=()=>{const en=document.dir==='rtl';document.documentElement.lang=en?'en':'fa';document.documentElement.dir=en?'ltr':'rtl';Q('[data-en]').forEach(e=>{e.dataset.fa??=e.textContent;e.textContent=en?e.dataset.en:e.dataset.fa})};

const seen=()=>{try{localStorage.setItem('fp-seen','1')}catch{}};Q('[data-go]').forEach(a=>a.addEventListener('click',seen));
Q('.tabs button').forEach(b=>b.onclick=()=>{const w=b.closest('.world2');w.querySelector('output').textContent=b.dataset.t;w.querySelectorAll('.tabs button').forEach(x=>x.ariaPressed=x===b)});
const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('in',e.isIntersecting)),{threshold:.3});Q('.world2,.final').forEach(e=>io.observe(e));
for(const n of['world1','world2','world3']){media(n,`assets/${n}.jpg`);const v=document.createElement('video');v.onloadeddata=()=>media(n,v.src,true);v.muted=true;v.src=`assets/${n}.mp4`;}

