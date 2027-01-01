// The way down: past the letters, the painting turns white, the dash becomes a drop of ink and falls between his paintings from 1885 to 1965;
// we rise above it, it lands and spreads, and a thread of ink runs down the page: what it touches opens like ink in water.
// Everything follows the scroll (y = how many screens down), so scrolling back plays it backwards. Uses gl, cv, draw, trip, ... from index.html.
// the big dates in the middle; WALL (wall.js) = his paintings: file, width, height, place on this line of dates
const DATES=[["1885","Marie Guillaume Ernest Engel naît à Spa, en Belgique."],["1914","Il est mobilisé."],["1923","Il épouse Claire Rozier. Il signera Engel-Rozier."],["1926","Première exposition à Paris, galerie Vignol."],["1928","Le Salon d’Automne le refuse."],["1931","Il rejoint Abstraction-Création."],["1942","Duchamp et Arp sont chez lui, près de Sanary."],["1943","Il rencontre Bic. Engel-Rozier devient Engel-Pak."],["1946","Seize lithographies pour Paul Éluard."],["1954","Il s’installe à Valabre."],["1957","Palais des Beaux-Arts de Bruxelles."],["1963","« Hommage à un précurseur », galerie Ravenstein."],["1965","Il dessine des vitraux. Il meurt à Valabre."]];
// in screens: the wall, the camera above the drop, the hit, the moment the paper starts to scroll
const WALL0=2.7,STEP=.82,WALL1=WALL0+STEP*DATES.length,ABOVE=WALL1+.2,HIT=ABOVE+2.4,FREE=HIT+1;
let later;const story=document.getElementById("story"),nav=document.getElementById("chapters");
story.innerHTML=`<section id="fall" style="height:${(FREE+.6)*100}vh"><div id="wall" style="top:${(WALL0-.6)*100}vh;height:${(WALL1-WALL0+2.2)*100}vh"><div id="stage"></div></div></section>`+VIE;
document.body.insertAdjacentHTML("beforeend",'<div id="dates" aria-hidden="true"></div><div id="hint" aria-hidden="true">Défilez</div>');story.insertAdjacentHTML("beforebegin",'<canvas id="thread" aria-hidden="true"></canvas>');
nav.innerHTML='<a class="home" href="#" aria-label="Engel-Pak, retour à l’ouverture"><img src="ui/nom.png" alt=""></a><span class="nums">'+CH.map((c,n)=>`<a href="#chapitre-${n+1}" aria-label="Chapitre ${n+1} : ${c.t}"><img src="ui/${["I","II","III","IV","V","VI"][n]}.png" alt=""></a>`).join("")+'</span><span class="now" aria-live="polite"></span>';nav.append(btn);btn.textContent="Revoir l’ouverture";
nav.onclick=e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();if(a.className==="home")return scrollTo(0,0);scrollTo(0,scrollY+document.querySelector(a.hash).getBoundingClientRect().top+vh()*.55)};
// ---- the wall: four columns, two go up and two go down, only when we scroll. The older paintings come first
const stage=document.getElementById("stage"),board=document.getElementById("dates"),COLS=[[0,1],[1,-1],[2,-1],[3,1]].map(([c,dir])=>({c,dir,L:[]}));
WALL.forEach((w,i)=>COLS[[0,2,1,3][i%4]].L.push(w));board.innerHTML=DATES.map(d=>`<div class="date"><b>${d[0]}</b><p>${d[1]}</p></div>`).join("");
stage.innerHTML=COLS.map(C=>`<div class="col c${C.c}">${C.L.map(w=>`<img src="wall/${w[0]}" width="${w[1]}" height="${w[2]}" alt="" loading="lazy" decoding="sync" style="visibility:hidden">`).join("")}</div>`).join("");
COLS.forEach(C=>{C.el=stage.querySelector(".c"+C.c);C.I=[...C.el.children]});const dates=[...board.children];
function hang(){const W=innerWidth,H=vh();for(const C of COLS){const w=C.el.offsetWidth;let at=0;C.at=C.L.map((p,i)=>{const h=w*p[2]/p[1],c=at+h/2;at+=h+W*.014;C.I[i].h=h;return c})}}
function wall(y){const H=vh(),on=y>WALL0-.6&&y<WALL1+1.2;stage.style.visibility=board.style.visibility=on?"":"hidden";if(!on)return;const u=(y-WALL0-.3)/STEP;
 for(const C of COLS){const A=C.L,n=A.length;let j=0;while(j<n-2&&A[j+1][3]<u)j++;const k=(u-A[j][3])/(A[j+1][3]-A[j][3]||1);let f=C.at[j]+(C.at[j+1]-C.at[j])*k;const last=C.at[n-1];
  if(u<A[0][3])f=C.at[0]+(u-A[0][3])*H*.9;if(u>A[n-1][3])f=last+(u-A[n-1][3])*H*.9;C.I.forEach((m,i)=>{const p=H/2+C.dir*(C.at[i]-f)-m.h/2,near=p<H*1.35&&p+m.h>-H*.35;if(near)m.style.transform=`translate3d(0,${p.toFixed(1)}px,0)`;if(near!==m.near){m.near=near;m.style.visibility=near?"":"hidden"}})}
 dates.forEach((d,i)=>{const p=(i-u)*H*STEP+H*.5;d.style.transform=`translate3d(0,${p.toFixed(1)}px,0)`;d.style.visibility=p>-H*.6&&p<H*1.5?"":"hidden"})}


// the drop, its shadow and the wet ink on the paper
const FD=`precision highp float;uniform vec2 R,C,S;uniform float unit,rad,m,tail,spin,T,shade,lift,land,here;uniform sampler2D dash,paint;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float w2(float y){return y<=-1.||y>=1.?0.:(1.-y*y)*pow((1.+y)*.5,tail*1.5);}                                   // half width of the drop, squared: one smooth curve from the tip to the bottom
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec4 o=vec4(0.);
 if(shade>0.){float q=length(px-S)/R.y,b=.02+.16*shade;o.a=.34*exp(-q*q/(b*b))*(1.-shade*.72)*lift;}
 if(land>0.){vec2 g=(px-S)/R.y,a=g/max(length(g),1e-4);float r=.016+.030*pow(land,.4)+(n(a*2.1+5.)-.5)*.014*land+(n(a*5.3+9.)-.5)*.006*land,f=(r-length(g))*R.y,k=smoothstep(-.8,.8,f);                // it lands: one clean drop of ink, wet at the rim
  vec3 c=vec3(.05,.047,.047)+.35*exp(-pow((f-6.)/2.5,2.))*max(0.,dot(a,vec2(-.6,-.8)))*(1.-land*.7);o=vec4(mix(o.rgb,c*k,k),max(o.a,k));}
 if(here>0.){float K=1.+tail*.42;vec2 q=(px-C)/rad;q.x+=sin(q.y*1.8+T*1.5)*.035*tail;q*=1.+.018*sin(T*2.1+q.y*2.)*m;q.y/=K;float wide=1.+tail*.16;q.x*=1./wide;
  float w=w2(q.y),e=.004,dw=(w2(q.y+e)-w2(q.y-e))/(2.*e),f=q.x*q.x-w;float dd=abs(q.y)>=1.?-rad*(length(vec2(q.x,abs(q.y)-1.))+.004):-f/(length(vec2(2.*q.x,dw/K))+.03)*rad;
  vec2 t=((px-C)/unit+28.)/56.;float a=t.x>0.&&t.y>0.&&t.x<1.&&t.y<1.?(texture2D(dash,t).r*255.-127.5)/8.*unit:-16.*unit;
  float d=mix(a,dd,m),on=smoothstep(-.8,.8,d)*here;vec3 c=vec3(.055,.05,.05);
  if(m>0.&&on>0.){vec3 N=normalize(vec3(2.*q.x,-dw/K,2.*sqrt(max(w-q.x*q.x,0.))+.02));vec3 r=2.*N.z*N-vec3(0.,0.,1.);float cs=cos(spin),sn=sin(spin);vec3 e3=vec3(cs*r.x+sn*r.z,r.y,cs*r.z-sn*r.x);
   float F=.035+.965*pow(1.-N.z,5.);
   // a white room with tall windows; they wander over the drop when we turn around it
   float win=0.;for(int i=0;i<3;i++){float b=float(i)*2.1+.5;vec3 W=vec3(sin(b),-.42,cos(b));vec3 X=vec3(cos(b),0.,-sin(b));float z=dot(e3,W);vec2 p=vec2(dot(e3,X),e3.y+.42)/max(z,.05);win+=step(.05,z)*smoothstep(.34,.18,abs(p.x))*smoothstep(.66,.44,abs(p.y));}
   vec3 g=vec3(.012,.011,.013)+F*vec3(.92,.93,.95)*(.75-.35*N.y)+win*(.24+F)*vec3(1.,.99,.97);
   // inside the ink: his colours, deep down, behind moving veils
   vec2 i2=N.xy*.30/(.55+N.z);float veil=smoothstep(.36,.78,fbm(i2*5.+vec2(spin*.55,T*.10)));vec3 deep=texture2D(paint,fract(vec2(.5+i2.y*.8,.5+i2.x*.8+spin*.05))).rgb;g+=deep*deep*veil*1.25*pow(N.z,1.3);
   g+=vec3(.10,.10,.11)*pow(max(0.,N.y),3.)*(1.-F);                                                                               // light coming back from the paper
   c=mix(c,g,smoothstep(.25,1.,m));}
  o=vec4(mix(o.rgb,c*on,on),max(o.a,on));}
 gl_FragColor=o;}`;
// the droplets: thrown out of the hit towards us, down on the paper, then they run together into the letters
const FP=`precision highp float;varying float air,size,see;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p),on=smoothstep(1.,1.-2.4/size,d)*see;if(on<=0.)discard;vec2 l=p-vec2(-.34,-.38);vec3 c=vec3(.035,.033,.037)+air*(.85*exp(-dot(l,l)*26.)+.22*smoothstep(.55,.95,d)*max(0.,p.y));gl_FragColor=vec4(c*on,on);}`,
 VP=`attribute vec4 a;attribute vec4 b;uniform vec2 R,S;uniform float fly,write,k;varying float air,size,see;
void main(){float t=clamp((fly-a.w*.22)/(.5+.28*fract(a.w*7.3)),0.,1.),z=0.,out_=1.-pow(1.-t,2.2);vec2 dir=vec2(cos(a.x),sin(a.x));vec2 p=S+dir*a.y*out_*(1.+z*.32)*R.y;
 float g=clamp((write-b.w*.38)/.6,0.,1.);g=g*g*(3.-2.*g);vec2 q=mix(p,b.xy,g);q+=vec2(-(b.y-p.y),b.x-p.x)*.22*sin(g*3.14159)*(fract(a.w*5.1)-.5);
 air=z;size=max(2.*mix(a.z*R.y*(1.+z*2.3),b.z,g),0.);see=t>0.?1.:0.;if(b.z<=0.&&write>0.)size*=1.-g;gl_Position=vec4(q.x/R.x*2.-1.,1.-q.y/R.y*2.,0,1);gl_PointSize=size+1.5;if(t<=0.||size<.3)gl_Position=vec4(2,2,0,1);}`;
const pp=gl.createProgram();gl.attachShader(pp,sh(gl.VERTEX_SHADER,VP));gl.attachShader(pp,sh(gl.FRAGMENT_SHADER,FP));gl.linkProgram(pp);const PU=k=>gl.getUniformLocation(pp,k),drops=gl.createBuffer(),PA=gl.getAttribLocation(pp,"a"),PB=gl.getAttribLocation(pp,"b");let many=0;
{let z=7;const rnd=()=>(z=(z*16807)%2147483647)/2147483647,D=[];for(let i=0;i<64;i++){const far=.10+.26*Math.pow(rnd(),1.6);D.push(rnd()*6.28318,far,(i%9==0?.0075:.0012+.0036*rnd())*(1.2-far*1.6),rnd(),0,0,0,0)}many=64;gl.bindBuffer(gl.ARRAY_BUFFER,drops);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(D),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,quad)}   // a few flat droplets around it
const pd=gl.createProgram();gl.attachShader(pd,sh(gl.VERTEX_SHADER,"attribute vec2 v;void main(){gl_Position=vec4(v,0,1);}"));gl.attachShader(pd,sh(gl.FRAGMENT_SHADER,FD));gl.bindAttribLocation(pd,at,"v");gl.linkProgram(pd);if(!gl.getProgramParameter(pd,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pd));
const UD={},ud=k=>UD[k]??=gl.getUniformLocation(pd,k);let dashTex=null,awake=0,skipped=false;
const span=(y,a,b)=>c01((y-a)/(b-a)),smooth=x=>x*x*(3-2*x);
{const im=new Image;im.onload=()=>{dashTex=gl.createTexture();gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,dashTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);wake()};im.src=EP.dash}
function scene(y,time){const w=cv.width,h=cv.height,a=w/h,W=a>1?.6:.82,px=W*w/745;
 trip.near=y>0?Math.exp(Math.pow(span(y,0,1.7),1.25)*3.7)+1e-4:1;trip.zoom=1.0001+.5*smooth(span(y,0,2.4));trip.tilt=span(y,.95,2.5);
 if(y<2.5)draw(END);else{gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
 if(!dashTex)return;
 // the drop: where the dash was, then in the middle; at the end we look down on it: it comes close, then falls away from us
 const go=smooth(span(y,.9,2.3)),up=smooth(span(y,ABOVE,ABOVE+1.1)),down=span(y,ABOVE+.9,HIT),base=h*(a>1?.085:.055),sx=w/2,sy=h*.44;
 let r=mix(9*px,base,smooth(span(y,.9,2.5)));r*=(1+1.35*up)*mix(1,.13,Math.pow(down,1.5));
 const x=mix(w/2+(a>1?10:-7)*px,sx,go),cy=mix(h/2+6*px,mix(h*.46,sy,up),go),tail=.95*smooth(span(y,2.4,3.4))*(1-up)*(.86+.14*Math.sin(y*4)),here=y<HIT?1:0,land=span(y,HIT,FREE+.1),lift=Math.max(0,y-FREE)*h;
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 {gl.useProgram(pd);gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,dashTex);gl.uniform1i(ud("dash"),8);gl.uniform1i(ud("paint"),0);gl.uniform2f(ud("R"),w,h);gl.uniform2f(ud("C"),x,cy);gl.uniform2f(ud("S"),sx+(1-down)*h*.10*up,sy+(1-down)*h*.13*up-lift);
  for(const[k,v]of Object.entries({unit:px,rad:r,m:smooth(span(y,.45,1.7)),tail,spin:y*1.1,T:time/1000,shade:here&&up>0?Math.max(.001,1-down*up)*(up>.02?1:0):0,land,here,lift:here*c01(up*1.6)}))gl.uniform1f(ud(k),v);gl.drawArrays(gl.TRIANGLES,0,3)}
 if(y>HIT){gl.useProgram(pp);gl.uniform2f(PU("R"),w,h);gl.uniform2f(PU("S"),sx,sy-lift);gl.uniform1f(PU("fly"),span(y,HIT,HIT+.55));gl.uniform1f(PU("write"),0);
  gl.disableVertexAttribArray(at);gl.bindBuffer(gl.ARRAY_BUFFER,drops);gl.enableVertexAttribArray(PA);gl.enableVertexAttribArray(PB);gl.vertexAttribPointer(PA,4,gl.FLOAT,false,32,0);gl.vertexAttribPointer(PB,4,gl.FLOAT,false,32,16);gl.drawArrays(gl.POINTS,0,many);
  gl.disableVertexAttribArray(PA);gl.disableVertexAttribArray(PB);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0)}
 gl.disable(gl.BLEND);gl.useProgram(pr)}
function page(){const H=vh(),y=scrollY/H;wall(y);life();
 let now=0;for(let n=1;n<=CH.length;n++)if(document.getElementById("chapitre-"+n).getBoundingClientRect().top<H*.6)now=n;
 nav.querySelectorAll(".nums a").forEach((e,i)=>i+1===now?e.setAttribute("aria-current","true"):e.removeAttribute("aria-current"));const t=now?CH[now-1].t:"",e=nav.querySelector(".now");if(e.textContent!==t)e.textContent=t;document.body.classList.toggle("gone",y>.04)}
let was=0;function tick(time){awake=0;const y=scrollY/vh();page();
 if(y>.002){if(!skipped){t0=performance.now()-END*1000;cancelAnimationFrame(raf);btn.classList.add("on");document.body.classList.add("open");draw(END);skipped=true}
  if(y<FREE+1){cv.style.visibility="";scene(y,time);if(y<HIT&&!document.hidden)wake()}else cv.style.visibility="hidden"}
 else if(was>.002){Object.assign(trip,{near:1,zoom:1,tilt:0});cv.style.visibility="";if(btn.classList.contains("on"))draw(END);skipped=false}
 was=y}
function wake(){if(!awake)awake=requestAnimationFrame(tick)}
addEventListener("scroll",wake,{passive:true});function fit(){hang();layLife();wake()}let wide=innerWidth,tall=innerHeight;addEventListener("resize",()=>{if(innerWidth===wide&&matchMedia("(pointer:coarse)").matches&&Math.abs(innerHeight-tall)<160)return;wide=innerWidth;tall=innerHeight;clearTimeout(later);later=setTimeout(fit,120)});addEventListener("load",()=>setTimeout(fit,60));document.fonts.load("500 90px Jost").then(()=>document.fonts.load("400 20px Jost")).then(fit);document.addEventListener("visibilitychange",wake);history.scrollRestoration="manual";
btn.addEventListener("click",()=>{Object.assign(trip,{near:1,zoom:1,tilt:0});cv.style.visibility=""},true);   // before the opening starts again
