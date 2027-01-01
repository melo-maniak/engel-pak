// The way to another place: a wide brush drags the page itself to the left, letters, pictures and all, in the colours that stand there;
// a second stroke comes back and brings the new page. Uses c01, mix, smooth, wake from index.html and voyage.js.
const sweep=document.createElement("canvas");sweep.id="sweep";document.body.append(sweep);let sweeping=0,SW=null;const hand=new Image;hand.src="ui/EP.png";
// a picture of what is on the screen now: paper, paintings, lines and letters, drawn again into a canvas
function shoot(W,H,k){const c=document.createElement("canvas"),x=c.getContext("2d");c.width=W*k;c.height=H*k;x.setTransform(k,0,0,k,0,0);x.fillStyle=getComputedStyle(document.documentElement).backgroundColor;x.fillRect(0,0,W,H);
 const out=r=>r.right<=0||r.left>=W||r.bottom<=0||r.top>=H||!r.width||!r.height,word=document.createRange();
 const letters=(n,cs)=>{const t=n.data;if(!/\S/.test(t)||cs.writingMode.startsWith("vertical"))return;x.font=`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;if("letterSpacing"in x)x.letterSpacing=cs.letterSpacing==="normal"?"0px":cs.letterSpacing;x.fillStyle=cs.color;const up=x.measureText("x").fontBoundingBoxAscent||parseFloat(cs.fontSize)*.9;
  for(const m of t.matchAll(/\S+/g)){word.setStart(n,m.index);word.setEnd(n,m.index+m[0].length);const r=word.getBoundingClientRect();if(!out(r))x.fillText(m[0],r.left,r.top+up)}};
 const paint=(e,a)=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);if(cs.display==="none")return;a*=+cs.opacity;if(a<.04)return;const gone=out(r),seen=cs.visibility!=="hidden";if(gone&&r.height&&r.width&&e.parentNode===story)return;x.globalAlpha=a;
  if(seen&&!gone){if(!/, 0\)$|transparent/.test(cs.backgroundColor)){x.fillStyle=cs.backgroundColor;x.fillRect(r.left,r.top,r.width,r.height)}
   if(e.tagName==="CANVAS"&&e.width)x.drawImage(e,r.left,r.top,r.width,r.height);
   else if(e.tagName==="IMG"&&e.complete&&e.naturalWidth){let w=r.width,h=r.height,q=e.naturalWidth/e.naturalHeight;if(cs.objectFit==="contain"){if(w/h>q)w=h*q;else h=w/q}const end=cs.objectPosition.startsWith("100%");x.drawImage(e,end?r.right-w:r.left+(r.width-w)/2,end?r.top:r.top+(r.height-h)/2,w,h)}
   else if(e.tagName==="svg"){for(const p of e.querySelectorAll("path,image")){if(p.closest("defs"))continue;const m=p.getScreenCTM(),f=getComputedStyle(p).fill;if(!m||f.startsWith("url")&&p.tagName==="path")continue;x.save();x.transform(m.a,m.b,m.c,m.d,m.e,m.f);if(p.tagName==="path"){if(f!=="none"){x.fillStyle=f;x.fill(new Path2D(p.getAttribute("d")),"evenodd")}}
     else{const id=(p.getAttribute("clip-path")||"").match(/#([\w-]+)/),q=id&&document.querySelector(`#${id[1]} path`),i=svgPic(p.getAttribute("href"));if(q)x.clip(new Path2D(q.getAttribute("d")));const g=n=>+p.getAttribute(n);if(i)x.drawImage(i,g("x"),g("y"),g("width"),g("height"))}x.restore()}return}}
  for(const n of e.childNodes)if(n.nodeType===1)paint(n,a);else if(n.nodeType===3&&seen)letters(n,cs),x.globalAlpha=a};
 const th=document.getElementById("thread");for(const e of[cv,th,document.getElementById("chrome"),story])paint(e,1);x.globalCompositeOperation="difference";paint(document.getElementById("dates"),1);x.globalCompositeOperation="source-over";paint(sheet,1);if(+getComputedStyle(sign).opacity>.3){x.globalAlpha=1;if(hand.naturalWidth){const b=sign.firstElementChild.getBoundingClientRect(),o=document.createElement("canvas"),z=o.getContext("2d");o.width=247;o.height=120;z.drawImage(hand,0,0,247,120);z.globalCompositeOperation="source-in";z.fillStyle=getComputedStyle(sign).color;z.fillRect(0,0,247,120);x.drawImage(o,b.left,b.top,b.width,b.height)}}return c}
const svgPic=h=>[...document.images].find(i=>i.getAttribute("src")===h&&i.naturalWidth);
function smudger(){const g=sweep.getContext("webgl",{premultipliedAlpha:true,antialias:false});if(!g)return null;
 const head=`precision highp float;varying vec2 u;uniform float A;
float h(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
// the hand is never quite straight
float lane(vec2 u){return u.y+.013*sin(u.x*A*2.6+.7)+.006*sin(u.x*A*6.1+u.y*3.);}
`,make=f=>{const p=g.createProgram();for(const[t,q]of[[g.VERTEX_SHADER,"attribute vec2 v;varying vec2 u;void main(){u=vec2(v.x*.5+.5,.5-v.y*.5);gl_Position=vec4(v,0,1);}"],[g.FRAGMENT_SHADER,head+f]]){const o=g.createShader(t);g.shaderSource(o,q);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.bindAttribLocation(p,0,"v");g.linkProgram(p);const L={};return{p,l:k=>L[k]??=g.getUniformLocation(p,k)}};
 // drag: every hair carries the colours it has picked up along its way; flip: what was painted into a texture lies upside down
 const drag=make(`uniform sampler2D t;uniform float dir,len,flip,pass_;void main(){float y=lane(u),hair=n(y*210.),tuft=n(y*38.+5.),L=len*(.25+.75*tuft)*(.55+.45*hair);vec3 c=vec3(0.);float W=0.,j=h2(gl_FragCoord.xy+pass_)*.9;
 for(int i=0;i<18;i++){float s=(float(i)+j)/18.,x=u.x+dir*s*L;if(x>1.)x=2.-x;if(x<0.)x=-x;float yy=u.y+(lane(vec2(u.x,u.y))-lane(vec2(x,u.y)))+(hair-.5)*.006*s;vec2 q=vec2(x,clamp(yy,.001,.999));if(flip>.5)q.y=1.-q.y;
  float w=(1.-s*.75)*(.25+pow(n2(vec2(x*A*9.,y*46.)),2.)*2.2);c+=texture2D(t,q).rgb*w;W+=w;}gl_FragColor=vec4(c/W,1.);}`);
 const show=make(`uniform sampler2D a,as,bs;uniform float pos,phase;void main(){float y=lane(u),hair=n(y*210.),tuft=n(y*26.+2.),wide=n(y*6.+9.);vec2 q=vec2(u.x,1.-u.y);
 float ridge=(n(y*210.+.45)-n(y*210.-.45))*.55+(n(y*70.+.4)-n(y*70.-.4))*.6,ahead=(wide-.5)*.20+(tuft-.5)*.11+(hair-.5)*.035+.07*cos((u.y-.5)*3.);
 if(phase<.5){float t=u.x-pos+ahead,dry=smoothstep(.0,.16,t+(hair-.35)*.20);if(t<=0.){gl_FragColor=vec4(0.);return;}
  vec3 c=mix(texture2D(a,u).rgb,texture2D(as,q).rgb,smoothstep(0.,.10,t));c*=1.+ridge*.16*smoothstep(0.,.1,t);c*=1.-.16*exp(-t*26.);float on=smoothstep(0.,.006,t)*dry;gl_FragColor=vec4(c*on,on);return;}
 float t=pos-u.x+ahead,k=smoothstep(-.004,.05+.05*hair,t);vec3 c=mix(texture2D(as,q).rgb,texture2D(bs,q).rgb,k);c*=1.+ridge*mix(.16,.13,k);c*=1.-.14*exp(-abs(t)*30.);
 float on=1.-smoothstep(.10+.16*tuft,.30+.26*tuft+.10*hair,t);gl_FragColor=vec4(c*on,on);}`);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const tex=()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const q of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,q,g.CLAMP_TO_EDGE);for(const q of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,q,g.LINEAR);return t},T={a:tex(),b:tex(),m:tex(),as:tex(),bs:tex()},fb=g.createFramebuffer();
 const bind=(P,k,i,t)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(P.l(k),i)};
 return{g,load(which,pic,dir){const w=sweep.width,h=sweep.height;g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,T[which]);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,pic);g.useProgram(drag.p);g.viewport(0,0,w,h);g.uniform1f(drag.l("A"),w/h);g.uniform1f(drag.l("dir"),dir);g.bindFramebuffer(g.FRAMEBUFFER,fb);
   for(const[from,to,len,flip]of[[T[which],T.m,.16,0],[T.m,T[which+"s"],.46,1]]){g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,to);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,to,0);bind(drag,"t",0,from);g.uniform1f(drag.l("len"),len);g.uniform1f(drag.l("flip"),flip);g.uniform1f(drag.l("pass_"),len*77);g.drawArrays(g.TRIANGLES,0,3)}g.bindFramebuffer(g.FRAMEBUFFER,null)},
  show(phase,pos){const w=sweep.width,h=sweep.height;g.useProgram(show.p);g.viewport(0,0,w,h);g.uniform1f(show.l("A"),w/h);bind(show,"a",0,T.a);bind(show,"as",1,T.as);bind(show,"bs",2,T.bs);g.uniform1f(show.l("phase"),phase);g.uniform1f(show.l("pos"),pos);g.drawArrays(g.TRIANGLES,0,3)}}}
function brush(go){if(sweeping)return;if(matchMedia("(prefers-reduced-motion:reduce)").matches)return go();const W=innerWidth,H=innerHeight,k=Math.min(devicePixelRatio||1,1700/Math.max(W,H),1.5),T1=780,T2=1150,inout=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
 try{sweep.width=W*k;sweep.height=H*k;SW??=smudger();SW.load("a",shoot(W,H,k),1)}catch(e){console.warn("smudge",e.message);sweep.style.display="none";return go()}
 sweeping=1;SW.show(0,1.4);sweep.style.display="block";let t0=0,half=0;
 const ready=until=>{const late=[...document.images].some(i=>{if(i.complete)return false;const r=i.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(i).visibility!=="hidden"});if(late&&performance.now()<until)return setTimeout(ready,40,until);
  try{SW.load("b",shoot(W,H,k),-1)}catch(e){sweep.style.display="none";sweeping=0;wake();return}half=1;t0=0;sweeping=2;wake();requestAnimationFrame(step)};
 const step=n=>{t0||=n;const t=n-t0;if(!half){SW.show(0,mix(1.22,-.24,inout(c01(t/T1))));if(t>=T1){go();wake();setTimeout(ready,90,performance.now()+700);return}}
  else{SW.show(1,mix(-.22,1.95,inout(c01(t/T2))));if(t>=T2){sweep.style.display="none";sweeping=0;wake();return}}requestAnimationFrame(step)};requestAnimationFrame(step)}
