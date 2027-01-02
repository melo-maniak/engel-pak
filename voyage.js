// The way down: past the letters, the painting turns white, the dash becomes a drop of ink and falls between his paintings from 1885 to 1965;
// we rise above it, it lands and lies there, and a droplet runs out of it and draws the line (vie.js).
// Everything follows the scroll (y = how many screens down), so scrolling back plays it backwards. Uses gl, cv, draw, trip, ... from index.html.
// the big dates in the middle; WALL (wall.js) = his paintings: file, width, height, place on this line of dates
const DATES=[["1885","Marie Guillaume Ernest Engel naît à Spa, en Belgique."],["1914","Il est mobilisé."],["1923","Il épouse Claire Rozier. Il signera Engel-Rozier."],["1926","Première exposition à Paris, galerie Vignol."],["1928","Le Salon d’Automne le refuse."],["1931","Il rejoint Abstraction-Création."],["1942","Duchamp et Arp sont chez lui, près de Sanary."],["1943","Il rencontre Bic. Engel-Rozier devient Engel-Pak."],["1946","Seize lithographies pour Paul Éluard."],["1954","Il s’installe à Valabre."],["1957","Palais des Beaux-Arts de Bruxelles."],["1963","« Hommage à un précurseur », galerie Ravenstein."],["1965","Il dessine des vitraux. Il meurt à Valabre."]];
// in screens: the wall, the camera above the drop, the hit, the moment the paper starts to scroll
const WALL0=2.7,STEP=.82,WALL1=WALL0+STEP*DATES.length,ABOVE=WALL1+.2,HIT=ABOVE+2.4,FREE=HIT+.8,LYING=()=>vh()*(innerWidth>vh()?.078:.052);   // LYING = size of the ink on the paper
let later;const story=document.getElementById("story"),nav=document.getElementById("chapters");
story.innerHTML=`<section id="fall" style="height:${(FREE+.6)*100}vh"><div id="wall" style="top:${(WALL0-.6)*100}vh;height:${(WALL1-WALL0+2.2)*100}vh"><div id="stage"></div></div></section>`+VIE;
document.body.insertAdjacentHTML("beforeend",'<div id="dates" aria-hidden="true"></div><div id="hint" aria-hidden="true">Défilez</div>');story.insertAdjacentHTML("beforebegin",'<canvas id="thread" aria-hidden="true"></canvas><canvas id="chrome" aria-hidden="true"></canvas>');
// at rest only his sign and the name of the chapter; a click opens the contents, a whole page
const PEEK=["WC_DSCF4164","OI_D6632825b","29_DSCF4160","48_D6632759b","58_DSCF4113","61_D6632765b"];
nav.innerHTML='<button class="sign" aria-expanded="false" aria-controls="sheet" aria-label="Sommaire"><i class="ep"></i><span class="now"></span></button><div class="sheet" id="sheet"><div class="nums">'+CH.map((c,n)=>`<a href="#chapitre-${n+1}"><i><img src="ui/${["I","II","III","IV","V","VI"][n]}.png" alt=""></i><b>${c.t}</b><em>${c.w}</em></a>`).join("")+'</div><div class="more"><a class="home" href="#">Ouverture</a><a href="#musees">Musées</a><a href="#livres">Livres</a><a href="#atelier">Atelier</a><a href="#contact">Contact</a><a class="tongue" href="'+(document.documentElement.lang==="en"?'./" lang="fr">Français':'en.html" lang="en">English')+'</a></div><div class="peek" aria-hidden="true">'+PEEK.map(n=>`<img src="img/${n}.jpg" alt="" loading="lazy">`).join("")+'</div></div>';nav.querySelector(".more").append(btn);btn.textContent="Revoir l’ouverture";
const sign=nav.querySelector(".sign"),sheet=nav.querySelector(".sheet"),peek=n=>nav.querySelectorAll(".peek img").forEach((m,i)=>m.classList.toggle("on",i===n)),open_sheet=o=>{nav.classList.toggle("open",o);sign.setAttribute("aria-expanded",o);if(o){const c=[...nav.querySelectorAll(".nums a")].findIndex(a=>a.hasAttribute("aria-current"));nav.querySelectorAll(".peek img").forEach(m=>m.loading="eager");peek(Math.max(0,c))}};
sign.onclick=()=>open_sheet(!nav.classList.contains("open"));nav.querySelectorAll(".nums a").forEach((a,i)=>{a.title_=CH[i].t;for(const k of["mouseenter","focus"])a.addEventListener(k,()=>peek(i))});addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")&&!document.querySelector("dialog[open]")){open_sheet(false);sign.focus()}});sheet.addEventListener("click",e=>{if(!e.target.closest("a,button"))open_sheet(false)});addEventListener("wheel",()=>{if(nav.classList.contains("open"))open_sheet(false)},{passive:true});
nav.onclick=e=>{const a=e.target.closest("a");if(!a||a.className==="tongue")return;e.preventDefault();brush(()=>{open_sheet(false);if(a.className==="home"){history.replaceState(null,"",location.pathname+location.search);return scrollTo(0,0)}history.replaceState(null,"",a.hash);scrollTo(0,scrollY+document.querySelector(a.hash).getBoundingClientRect().top+(a.hash.startsWith("#chap")?vh()*.06:0))})};
document.addEventListener("click",e=>{if(e.target!==btn||btn.through)return;e.stopImmediatePropagation();brush(()=>{open_sheet(false);btn.through=1;btn.click();btn.through=0})},true);
// ---- the wall: four columns, two go up and two go down, only when we scroll. The older paintings come first
const stage=document.getElementById("stage"),board=document.getElementById("dates"),COLS=[[0,1],[1,-1],[2,-1],[3,1]].map(([c,dir])=>({c,dir,L:[]}));
WALL.forEach((w,i)=>COLS[[0,2,1,3][i%4]].L.push(w));board.innerHTML=DATES.map(d=>`<div class="date"><b>${d[0]}</b><p>${d[1]}</p></div>`).join("");
stage.innerHTML=COLS.map(C=>`<div class="col c${C.c}">${C.L.map(w=>`<img src="${PICS}/${w[0]}" width="${w[1]}" height="${w[2]}" alt="" loading="lazy" decoding="sync" style="visibility:hidden">`).join("")}</div>`).join("");
COLS.forEach(C=>{C.el=stage.querySelector(".c"+C.c);C.I=[...C.el.children]});const dates=[...board.children];
function hang(){const W=innerWidth,H=vh();for(const C of COLS){const w=C.el.offsetWidth;let at=0;C.at=C.L.map((p,i)=>{const h=w*p[2]/p[1],c=at+h/2;at+=h+W*.014;C.I[i].h=h;return c})}}
function wall(y){const H=vh(),on=y>WALL0-.6&&y<WALL1+1.2;stage.style.visibility=board.style.visibility=on?"visible":"hidden";if(!on)return;const u=(y-WALL0-.3)/STEP;
 for(const C of COLS){const A=C.L,n=A.length;let j=0;while(j<n-2&&A[j+1][3]<u)j++;const k=(u-A[j][3])/(A[j+1][3]-A[j][3]||1);let f=C.at[j]+(C.at[j+1]-C.at[j])*k;const last=C.at[n-1];
  if(u<A[0][3])f=C.at[0]+(u-A[0][3])*H*.9;if(u>A[n-1][3])f=last+(u-A[n-1][3])*H*.9;C.I.forEach((m,i)=>{const p=H/2+C.dir*(C.at[i]-f)-m.h/2,near=p<H*1.35&&p+m.h>-H*.35;if(near)m.style.transform=`translate3d(0,${p.toFixed(1)}px,0)`;if(near!==m.near){m.near=near;m.style.visibility=near?"":"hidden"}})}
 dates.forEach((d,i)=>{const p=(i-u)*H*STEP+H*.5;d.style.transform=`translate3d(0,${p.toFixed(1)}px,0)`;d.style.visibility=p>-H*.6&&p<H*1.5?"":"hidden";if(innerWidth<=760)d.lastElementChild.style.opacity=Math.max(0,Math.min(1,(Math.abs(p/H-.36)-.08)/.05)).toFixed(2)})}   // on a phone the small words step aside while they pass the drop


// the drop, its shadow and the wet ink on the paper
const FD=`precision highp float;uniform vec2 R,C,S;uniform float unit,rad,m,tail,spin,T,shade,lift,here,hit,big;uniform vec4 blob[15];uniform sampler2D dash,paint;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float w2(float y){return y<=-1.||y>=1.?0.:(1.-y*y)*pow((1.+y)*.5,tail*1.5);}                                   // half width of the drop, squared: one smooth curve from the tip to the bottom
vec3 wet(vec3 N,vec2 at){vec3 r=2.*N.z*N-vec3(0.,0.,1.);float cs=cos(spin),sn=sin(spin);vec3 e3=vec3(cs*r.x+sn*r.z,r.y,cs*r.z-sn*r.x);
   float F=.035+.965*pow(1.-N.z,5.);
   // a white room with tall windows; they wander over the drop when we turn around it
   float win=0.;for(int i=0;i<3;i++){float b=float(i)*2.1+.5;vec3 W=vec3(sin(b),-.42,cos(b));vec3 X=vec3(cos(b),0.,-sin(b));float z=dot(e3,W);vec2 p=vec2(dot(e3,X),e3.y+.42)/max(z,.05);win+=step(.05,z)*smoothstep(.34,.18,abs(p.x))*smoothstep(.66,.44,abs(p.y));}
   vec3 g=vec3(.012,.011,.013)+F*vec3(.92,.93,.95)*(.75-.35*N.y)+win*(.24+F)*vec3(1.,.99,.97);
   // inside the ink: his colours, deep down, behind moving veils
   vec2 i2=N.xy*.30/(.55+N.z)+at;float veil=smoothstep(.36,.78,fbm(i2*5.+vec2(spin*.55,T*.10)));vec3 deep=texture2D(paint,1.-abs(1.-2.*fract(.5*vec2(.5+i2.y*.8,.5+i2.x*.8+spin*.05)))).rgb;g+=deep*deep*veil*1.25*pow(N.z,1.3);
   g+=vec3(.10,.10,.11)*pow(max(0.,N.y),3.)*(1.-F);                                                                               // light coming back from the paper
   return g;}
// the splash: the ink is pressed flat, throws arms and drops, and comes to rest. Gives how deep we are inside it, and how wide its round rim is
float cap(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 q=p-a,c=b-a;float t=clamp(dot(q,c)/dot(c,c),0.,1.);return mix(ra,rb,t)-length(q-c*t);}
void melt(inout float d,inout float e,float q,float r,float k){float w=clamp(.5+.5*(q-d)/k,0.,1.);d=mix(d,q,w)+k*w*(1.-w);e=mix(e,r,w);}
vec2 pool(vec2 g){float l=length(g),s=1.-exp(-6.5*hit)*cos(10.*hit),soon=min(1.,hit*4.),fly=1.-pow(1.-min(1.,hit*1.3),3.);g/=big;vec2 w=g+(vec2(n(g*2.3+3.),n(g*2.3+11.))-.5)*.16*soon;
 float r=.34+.44*s,d=r-length(w),e=mix(r,.50,soon);
 melt(d,e,.34+.34*s-length(w-vec2(.44,-.20)*s),.5,.30);melt(d,e,.34+.27*s-length(w-vec2(-.50,.10)*s),.5,.30);melt(d,e,.34+.20*s-length(w-vec2(.05,.46)*s),.5,.30);melt(d,e,.34+.12*s-length(w-vec2(-.22,-.55)*s),.5,.30);
 melt(d,e,cap(g,vec2(0.,.5),vec2(0.,.5+.66*soon),.20,.045),.16,.22);
 for(int i=0;i<15;i++){vec4 b=blob[i];vec2 u=normalize(b.xy),c=mix(u*.5,b.xy,fly);float q=b.z*soon;
  if(b.w>0.)melt(d,e,cap(w,u*.55,c,.20*soon,b.w*.5*soon),.13,.16);
  vec2 k=vec2(dot(g-c,u)*.84,dot(g-c,vec2(-u.y,u.x)));melt(d,e,q-length(k),max(q,.001),.06);}
 return vec2(d,max(e,.01))*big;}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec4 o=vec4(0.);
 if(shade>0.){float q=length(px-S)/R.y,b=.02+.16*shade;o.a=.34*exp(-q*q/(b*b))*(1.-shade*.72)*lift;}
 if(hit>0.){vec2 g=(px-C)/R.y;if(length(g)<big*3.4){vec2 u=pool(g-vec2(.0035,.0065));o.a=.20*smoothstep(-.7,.25,u.x/max(u.y,.006))*min(1.,hit*4.);vec2 v=pool(g);float on=smoothstep(-.8,.8,v.x*R.y);
  if(on>0.){const float E=.0011;vec2 w=vec2(pool(g+vec2(E,0.)).x,pool(g+vec2(0.,E)).x)-v.x;float rim=pow(1.-clamp(v.x/v.y,0.,1.),1.45);vec2 f=-w/max(length(w),1e-5)*rim*.97+g/big*.22*(1.-rim);f*=min(1.,.985/max(length(f),1e-4));
   vec3 c=wet(vec3(f,sqrt(max(0.,1.-dot(f,f)))),g/big*.20*min(1.,hit*3.));o=vec4(mix(o.rgb,c*on,on),max(o.a,on));}}}
 if(here>0.){float K=1.+tail*.42;vec2 q=(px-C)/rad;q.x+=sin(q.y*1.8+T*1.5)*.035*tail;q*=1.+.018*sin(T*2.1+q.y*2.)*m;q.y/=K;float wide=1.+tail*.16;q.x*=1./wide;
  float w=w2(q.y),e=.004,dw=(w2(q.y+e)-w2(q.y-e))/(2.*e),f=q.x*q.x-w;float dd=abs(q.y)>=1.?-rad*(length(vec2(q.x,abs(q.y)-1.))+.004):-f/(length(vec2(2.*q.x,dw/K))+.03)*rad;
  vec2 t=((px-C)/unit+28.)/56.;float a=t.x>0.&&t.y>0.&&t.x<1.&&t.y<1.?(texture2D(dash,t).r*255.-127.5)/8.*unit:-16.*unit;
  float d=mix(a,dd,m),on=smoothstep(-.8,.8,d)*here;vec3 c=vec3(.055,.05,.05);
  if(m>0.&&on>0.){vec3 N=normalize(vec3(2.*q.x,-dw/K,2.*sqrt(max(w-q.x*q.x,0.))+.02));c=mix(c,wet(N,vec2(0.)),smoothstep(.25,1.,m));}
  o=vec4(mix(o.rgb,c*on,on),max(o.a,on));}
 gl_FragColor=o;}`;
const pd=gl.createProgram();gl.attachShader(pd,sh(gl.VERTEX_SHADER,"attribute vec2 v;void main(){gl_Position=vec4(v,0,1);}"));gl.attachShader(pd,sh(gl.FRAGMENT_SHADER,FD));gl.bindAttribLocation(pd,at,"v");gl.linkProgram(pd);if(!gl.getProgramParameter(pd,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pd));
// the arms and drops of the splash, placed by hand: x, y, size, width of the arm that holds it (0 = flies free), in sizes of the ink
const BLOB=[2.08,-.66,.15,.08,-1.22,-.66,.13,.12,2.75,-1.02,.08,0,-2.25,-.28,.14,0,-1.62,1.2,.18,.09,1.16,.74,.11,.12,1.5,.06,.07,.06,-2.95,.62,.065,0,.34,-1.3,.11,.10,.85,-2.2,.06,0,-.82,-1.62,.06,.05,-2.3,1.95,.07,0,1.62,1.65,.10,0,-.8,1.75,.045,0,3.0,.12,.04,0];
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
 const x=mix(w/2+(a>1?10:-7)*px,sx,go),cy=mix(h/2+6*px,mix(h*.46,sy,up),go),tail=.95*smooth(span(y,2.4,3.4))*(1-up)*(.86+.14*Math.sin(y*4)),here=hit>0?0:1;

 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 {gl.useProgram(pd);gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,dashTex);gl.uniform1i(ud("dash"),8);gl.uniform4fv(ud("blob"),BLOB);gl.uniform1i(ud("paint"),0);gl.uniform2f(ud("R"),w,h);gl.uniform2f(ud("C"),x,cy);gl.uniform2f(ud("S"),sx+(1-down)*h*.10*up,sy+(1-down)*h*.13*up);
  for(const[k,v]of Object.entries({unit:px,rad:r,m:smooth(span(y,.45,1.7)),tail,spin:y*1.1,T:time/1000,hit,big:LYING()/vh(),shade:hit>0?0:up>.02?Math.max(.001,1-down*up):0,here,lift:here*c01(up*1.6)}))gl.uniform1f(ud(k),v);gl.drawArrays(gl.TRIANGLES,0,3)}
 gl.disable(gl.BLEND);gl.useProgram(pr)}
function page(){const H=vh(),y=scrollY/H;wall(y);life();
 let now=0;for(let n=1;n<=CH.length;n++)if(document.getElementById("chapitre-"+n).getBoundingClientRect().top<H*.6)now=n;
 nav.querySelectorAll(".nums a").forEach((e,i)=>i+1===now&&document.getElementById("musees").getBoundingClientRect().top>=H*.6?e.setAttribute("aria-current","true"):e.removeAttribute("aria-current"));const late=[["musees","Où le voir"],["livres","Livres"],["atelier","L’atelier"],["contact","Contact"]].map(q=>typeof english==="function"?[q[0],english(q[1])]:q).reduce((a,[k,n])=>document.getElementById(k).getBoundingClientRect().top<H*.6?n:a,""),t=late||(now?CH[now-1].t:""),e=nav.querySelector(".now");if(e.textContent!==t)e.textContent=t;document.body.classList.toggle("gone",y>.04)}
// the splash runs in real time once the drop touches the paper, like a real one; going back up, the ink gathers again
let hit=0,then=0;
let was=0;function tick(time){awake=0;const y=scrollY/vh(),dt=Math.min(50,time-then);then=time;hit=c01(hit+(y>=HIT?dt/900:-dt/260));page();
 // once the paper moves, the picture of the ink lies on the paper and moves with it, without a delay
 {const lies=y>=FREE,S=cv.style;if(lies!==cv.lies){cv.lies=lies;S.position=lies?"absolute":"fixed"}S.top=lies?FREE*vh()+"px":"0"}
 if(y>.002){if(!skipped){t0=performance.now()-END*1000;cancelAnimationFrame(raf);btn.classList.add("on");document.body.classList.add("open");draw(END);skipped=true}
  if(y<FREE+1){cv.style.visibility="";scene(y,time);if(!document.hidden)wake()}else cv.style.visibility="hidden"}
 else if(was>.002){Object.assign(trip,{near:1,zoom:1,tilt:0});cv.style.visibility="";if(btn.classList.contains("on")){draw(END);still_()}skipped=false}
 was=y}
function wake(){if(!awake)awake=requestAnimationFrame(tick)}
// E-P has no ground of its own: it looks at what lies behind it and takes the colour that is read best there: black, white, or yellow on a dark page
const INKS=[["#0d0c0c",13,12,12],["#ffffff",255,255,255],["#ffd95a",255,217,90]],look_=document.createElement("canvas");look_.width=24;look_.height=12;let inkNow=-1;
function clear_(){let on=false;if(innerWidth<=760&&!nav.classList.contains("open")){const r=sign.firstElementChild.getBoundingClientRect(),g=document.createRange();for(const e of document.querySelectorAll("#story p,#story h2,#story h3,#story blockquote,#story figcaption,#story .huge,#story .work span")){const b=e.getBoundingClientRect();if(b.bottom<r.top-8||b.top>r.bottom+8||e.closest(".mots"))continue;g.selectNodeContents(e);if([...g.getClientRects()].some(q=>q.right>r.left-10&&q.top<r.bottom+6&&q.bottom>r.top-6)){on=true;break}}}document.body.classList.toggle("words",on)}   // on a phone the sign never rests on words
function tint(){if(document.hidden||sweeping===1)return;clear_();const r=sign.firstElementChild.getBoundingClientRect(),x=look_.getContext("2d");if(!r.width)return;const k=24/r.width,q=12/r.height,L=[],has=new Set;x.setTransform(k,0,0,q,-r.left*k,-r.top*q);x.fillStyle=getComputedStyle(document.documentElement).backgroundColor;x.fillRect(r.left,r.top,r.width,r.height);
 const pic=e=>{const b=e.getBoundingClientRect();x.drawImage(e,b.left,b.top,b.width,b.height)};if(cv.style.visibility!=="hidden")pic(cv);
 for(const u of[.02,.35,.65,.98])for(const v of[.05,.5,.95])document.elementsFromPoint(r.left+r.width*u,r.top+r.height*v).reverse().forEach(e=>{if(has.has(e)||e===cv||e===document.documentElement||e.closest(".sign"))return;has.add(e);const c=getComputedStyle(e).backgroundColor;if(!/, 0\)$|transparent/.test(c)){const b=e.getBoundingClientRect();x.fillStyle=c;x.fillRect(b.left,b.top,b.width,b.height)}if(e.tagName==="IMG"&&e.complete&&e.naturalWidth||e.tagName==="CANVAS"&&e.width)pic(e)});
 let d;try{d=x.getImageData(0,0,24,12).data}catch(e){return}
 const lin=v=>{v/=255;return v<=.04?v/12.9:Math.pow((v+.055)/1.055,2.4)},Y=(a,b,c)=>.2126*lin(a)+.7152*lin(b)+.0722*lin(c);let sum=0;for(let i=0;i<d.length;i+=4){const y=Y(d[i],d[i+1],d[i+2]);sum+=y;L.push(y)}const dark=sum/L.length<.02;
 // how well each colour is read where it is read worst: the mean over the worst third
 const S=INKS.map(c=>{const y=Y(c[1],c[2],c[3]);return L.map(l=>(Math.max(l,y)+.05)/(Math.min(l,y)+.05)).sort((a,b)=>a-b).slice(0,96).reduce((a,b)=>a+b)/96});let n=S[0]>S[1]?0:dark?2:1;if(inkNow>=0&&n!==inkNow&&(n===0)!==(inkNow===0)&&S[n]<S[inkNow]*1.2)n=inkNow;
 inkNow=n;sign.style.color=INKS[n][0];sign.style.setProperty("--halo",S[n]<3?n?"#000c":"#fffc":"#0000")}
setInterval(()=>{if(!document.body.classList.contains("moving")&&document.body.classList.contains("open"))tint()},350);
// the sign steps aside while the page moves and comes back when it rests
let rest=0;addEventListener("scroll",()=>{wake();if(!nav.matches(":hover"))document.body.classList.add("moving");clearTimeout(rest);rest=setTimeout(()=>{tint();document.body.classList.remove("moving")},420)},{passive:true});function fit(){hang();layLife();wake()}let wide=innerWidth,tall=innerHeight;addEventListener("resize",()=>{if(innerWidth===wide&&matchMedia("(pointer:coarse)").matches&&Math.abs(innerHeight-tall)<160)return;wide=innerWidth;tall=innerHeight;clearTimeout(later);later=setTimeout(fit,120)});addEventListener("load",()=>setTimeout(fit,60));document.fonts.load("500 90px Jost").then(()=>document.fonts.load("400 20px Jost")).then(()=>Promise.all(["90px Abril","800 90px bricolage","90px gloock","90px bowlby","90px chonburi","90px yeseva"].map(f=>document.fonts.load(f,"rythme, pureté.")))).then(fit);document.addEventListener("visibilitychange",wake);history.scrollRestoration="manual";
btn.addEventListener("click",()=>{Object.assign(trip,{near:1,zoom:1,tilt:0});cv.style.visibility=""},true);   // before the opening starts again

if(typeof speakEnglish==="function")speakEnglish(document.body);
