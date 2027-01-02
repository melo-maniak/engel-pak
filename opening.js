const FS=`precision highp float;
uniform vec2 R;uniform float grow,wE,wR,mv,ratio;uniform float marks,near,zoom,tilt,tm,tw;uniform vec4 hand;uniform sampler2D daub;uniform vec2 light;uniform vec4 bareBox,box;uniform sampler2D bare,paint,tmap,engel,rozier,strokes;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float word(sampler2D s,vec2 p,vec2 o,vec2 z,float w){vec2 u=(p-o)/z;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 0.;vec4 c=texture2D(s,u);
 float e=w*1.06-c.g+(n(p*vec2(1.3,.9))-.5)*.012;return smoothstep(.34,.62,c.r)*smoothstep(0.,.012,e)*step(.0001,w);}
// on a wide screen the painting lies on its side
// the black marks above the name are missing until the letters have flown there
float seen=0.;
vec2 lie_(vec2 u){return R.x>R.y?vec2(1.-u.y,u.x):u;}
vec3 pt(vec2 u){bool w=R.x>R.y;vec3 c=texture2D(paint,w?vec2(1.-u.y,u.x):u).rgb;if(seen>=1.)return c;
 vec2 b=((w?u:vec2(u.y,1.-u.x))-bareBox.xy)/bareBox.zw;return b.x>0.&&b.y>0.&&b.x<1.&&b.y<1.?mix(texture2D(bare,b).rgb,c,seen):c;}
float lum(vec2 u){return dot(pt(u),vec3(.3,.59,.11));}
// the light of the drop: a white room with tall windows (the same as in voyage.js)
vec3 wetlight(vec2 f){f*=min(1.,.985/max(length(f),1e-4));vec3 N=vec3(f,sqrt(max(0.,1.-dot(f,f)))),r=2.*N.z*N-vec3(0.,0.,1.);float F=.035+.965*pow(1.-N.z,5.),win=0.;
 for(int i=0;i<3;i++){float b=float(i)*2.1+.5;vec3 W=vec3(sin(b),-.42,cos(b)),X=vec3(cos(b),0.,-sin(b));float z=dot(r,W);vec2 p=vec2(dot(r,X),r.y+.42)/max(z,.05);win+=step(.05,z)*smoothstep(.34,.18,abs(p.x))*smoothstep(.66,.44,abs(p.y));}
 return F*vec3(.92,.93,.95)*(.75-.35*N.y)+win*(.20+F)*vec3(1.,.99,.97);}
void main(){
 vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),uv=px/R;float a=R.x/R.y;
 // the painting covers the screen
 float ra=a>1.?1./ratio:ratio;vec2 k=a>ra?vec2(1.,ra/a):vec2(a/ra,1.);vec2 pu=(uv-.5)*k+.5;
 vec2 q=uv*vec2(a,1.);float there=1.;
 if(zoom>1.){vec2 z=(px-.5*R)/R.y,o=vec2(a>1.?10.:-7.,6.)/745.*(a>1.?.6:.82)*a;z=(z-o)/zoom+o;                          // closer, around the dash
  pu=(z*R.y/R)*k+.5;vec2 b=min(pu,1.-pu);there*=smoothstep(0.,.004,min(b.x,b.y));
  if(tilt>0.)there*=1.-smoothstep(0.,.42,tilt*1.45-n(q*3.1)*.42-n(q*9.+5.)*.26-n(q*31.)*.14-dot(texture2D(paint,lie_(pu)).rgb,vec3(.1,.12,.03)));}   // it turns white, the dark paint last
 float W=a>1.?.60:.82;float u=745./(W*R.x);vec2 p=(px-R*.5)*u+vec2(a>1.?343.:360.,76.),way=(p-box.xy)*box.zw;
 seen=marks>=1.?1.:mv>0.&&way.x>0.&&way.x<1.&&way.y>0.&&way.y<1.?texture2D(strokes,way).b:0.;
 float wet=0.,shine=0.;vec2 bend_=vec2(0.);vec3 c,canvas=vec3(0.);vec2 d=vec2(0.),s=vec2(0.);float on=1.,fresh=0.,edge=0.,hair=0.,shade=0.;
 {                                              // finished: only the light is left to compute
 // white canvas
 vec2 r1=mat2(.8,.6,-.6,.8)*px;                                          // no weave, no squares: only a fine grain, turned out of the pixel grid
 canvas=vec3(.984,.984,.980)+(n(r1*.62)+n(r1.yx*.31+7.)-1.)*.007;
 {
 c=pt(pu);if(tm<8.){                          // touch by touch: daub holds what his brush has laid down (r: covered, g: how high the paint stands)
 vec2 e=max(vec2(1.),R/1280.)*1.5/R;vec4 m=texture2D(daub,uv);vec2 up_=vec2(texture2D(daub,uv+vec2(e.x,0.)).g-texture2D(daub,uv-vec2(e.x,0.)).g,texture2D(daub,uv+vec2(0.,e.y)).g-texture2D(daub,uv-vec2(0.,e.y)).g);
 float fill=smoothstep(0.,.22,(tm-5.35)/1.2*1.25-n(q*7.)*.6-n(q*26.)*.35);wet=(1.-smoothstep(5.6,7.8,tm))*(1.-fill);                       // the last bare spots between the touches close by themselves
 on=max(smoothstep(.30,.62,m.r),fill);s=up_*wet;fresh=1.;hair=1.;bend_=clamp(-up_*1.5,-.92,.92);shine=wet*.55*smoothstep(.10,.5,length(up_));
 shade=texture2D(daub,uv-vec2(.0022/a,.0034)).r*(1.-on)*wet*1.5;}}}
 // relief: the ridges of the paint, near and wide, and the thick edge of a fresh stroke
 vec2 o1=k/R*1.6,o2=k/R*6.;
 vec2 b1=vec2(lum(pu+vec2(o1.x,0.))-lum(pu-vec2(o1.x,0.)),lum(pu+vec2(0.,o1.y))-lum(pu-vec2(0.,o1.y)));
 vec2 b2=vec2(lum(pu+vec2(o2.x,0.))-lum(pu-vec2(o2.x,0.)),lum(pu+vec2(0.,o2.y))-lum(pu-vec2(0.,o2.y)));
 vec2 slope=b1*1.5+b2*.55;slope/=1.+length(slope)*1.6;slope+=-d*edge*.9-s*hair*fresh*1.1;
 vec2 L=light-uv;L.x*=a;vec3 l3=normalize(vec3(L*1.1,.62)),N3=normalize(vec3(-slope,1.)),h3=normalize(l3+vec3(0.,0.,1.));
 float dif=dot(N3,l3)-l3.z,spec=pow(max(dot(N3,h3),0.),42.)-pow(h3.z,42.);
 dif=dif>0.?dif*.55:dif*.42;c*=1.+dif;c+=vec3(1.,.97,.9)*max(spec,0.)*.20;
 if(shine>0.)c=1.-(1.-min(c,1.))*(1.-min(wetlight(bend_)*shine,.8));
 vec3 col=mix(canvas*(1.-shade*.17),c,on);
 // only the shadow of the brush is seen: wide hairs and the handle, sharper and darker the nearer it comes
 if(hand.w>0.){vec2 v=q-hand.xy;v=mat2(.814,.581,-.581,.814)*v;float soft=hand.w*(.10+.55*hand.z),b=length(v/vec2(.62,.95))-hand.w*.72,st=max(abs(v.x)-hand.w*.10,max(v.y,-v.y-hand.w*6.5));col*=1.-(.34-.20*hand.z)*(1.-smoothstep(-soft,soft,min(b,st)));}
 // the name, in his hand. Units: pixels of the drawing of 1930
 p=(p-vec2(353.,82.))/near+vec2(353.,82.);
 vec2 Z=vec2(366.,170.);
 float ink=word(engel,p,vec2(10.,0.),Z,wE);if(near>1.&&p.x>340.5&&p.x<371.&&p.y<94.5)ink=0.;                 // the dash stays behind: voyage.js draws it
 float moved=ink,ridge=0.;if(mv<1.)ink=max(ink,word(rozier,p,vec2(380.,0.),vec2(376.,170.),wR));
 if(mv>0.){vec2 v=(p-box.xy)*box.zw;if(v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.){moved=max(moved,texture2D(strokes,v).r);vec2 e=box.zw*.55;ridge=clamp(dot(vec2(texture2D(strokes,v-vec2(e.x,0.)).g-texture2D(strokes,v+vec2(e.x,0.)).g,texture2D(strokes,v-vec2(0.,e.y)).g-texture2D(strokes,v+vec2(0.,e.y)).g),normalize(L+vec2(.001))),-1.,1.);}ink=mix(ink,moved,mv);}
 ink*=1.-smoothstep(7.,24.,near);
 float dry=n(p*vec2(.35,2.2))*.10;col=mix(col,vec3(.055,.045,.045)+dry*.35,ink*(.97-dry*.5));col+=ink*(max(dif,0.)*.10+max(ridge,0.)*vec3(.62,.60,.58));                  // black paint shines on its ridges
 gl_FragColor=vec4(mix(vec3(.9843,.9843,.9804),col,there),1.);}`;
const cv=document.getElementById("c"),btn=document.getElementById("again"),gl=cv.getContext("webgl",{antialias:false,preserveDrawingBuffer:true});
if(!gl){location.replace(document.documentElement.lang==="en"?"plain-en.html":"plain.html");throw Error("no WebGL")}
addEventListener("webglcontextlost",e=>{e.preventDefault();if(document.hidden)addEventListener("visibilitychange",()=>again(),{once:true});else again()},true);
function again(){const n=+(sessionStorage.getItem("lost")||0);if(n>2)return location.replace(document.documentElement.lang==="en"?"plain-en.html":"plain.html");sessionStorage.setItem("lost",n+1);sessionStorage.setItem("at",scrollY/innerHeight);location.reload()}
let Q=1;const sharp=max=>Math.min(devicePixelRatio||1,max)*Q;{let l=0,n=0,slow=0;const see=t=>{if(l&&t-l<250){n++;if(t-l>27)slow++;if(n>=90){if(slow>45&&Q>.5){Q=Math.max(.5,Q*.78);size();if(typeof wake==="function")wake()}n=slow=0}}l=t;requestAnimationFrame(see)};requestAnimationFrame(see)}
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,"attribute vec2 v;void main(){gl_Position=vec4(v,0,1);}"));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const at=gl.getAttribLocation(pr,"v");gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
const U=k=>gl.getUniformLocation(pr,k),load=(k,i,name)=>new Promise(r=>{const m=new Image;m.onload=()=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);gl.uniform1i(U(name),i);r()};m.src=EP[k]});
const probe=document.getElementById("probe"),vh=()=>probe.getBoundingClientRect().height||innerHeight;
const size=()=>{const d=sharp(2);cv.width=innerWidth*d;cv.height=vh()*d;gl.viewport(0,0,cv.width,cv.height)};
const c01=x=>Math.max(0,Math.min(1,x)),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
// the letters on their way: strips of his real ink, drawn into a picture of their own (units: the drawing of 1930)
const pl=gl.createProgram();gl.attachShader(pl,sh(gl.VERTEX_SHADER,"attribute vec2 a;attribute vec4 b;uniform vec4 box;varying vec4 f;void main(){f=b;gl_Position=vec4((a-box.xy)*box.zw*2.-1.,0,1);}"));
gl.attachShader(pl,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec4 f;uniform sampler2D strips,zie;uniform float head,tail,len,past,mode,seed;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
// one loaded brush: s along the stroke, o across. Every hair has its own paint, starts and lets go at its own moment
vec4 brush(float s,float o){float c=o*2.-1.;o+=(n(vec2(s*.021,o*3.))-.5)*.06;
 float hair=n(vec2(o*44.+seed,s*.012))*.6+n(vec2(o*118.+seed,s*.03+9.))*.4,tuft=n(vec2(o*13.+seed,4.));
 float front=head-s-c*c*10.-tuft*9.-hair*5.,back=s-tail+(hair*.55+tuft*.45-.55)*mix(16.,105.,smoothstep(0.,70.,tail));
 float side=1.-abs(c)-n(vec2(s*.035,c>0.?1.:7.))*.10-hair*.09;
 float dry=.13+.13*s/len+.20*exp(-max(back,0.)/38.)+.16*c*c*c*c
  +smoothstep(.85,.45,f.w)*smoothstep(22.,190.,past-s)*1.1;
 float ink=smoothstep(0.,2.2,front)*smoothstep(0.,3.,back)*smoothstep(0.,.03,side)*smoothstep(0.,.07,hair-dry);
 float high=hair*.75+.25*smoothstep(.25,0.,side)+.3*exp(-max(front,0.)/7.);                                   // ridges between the hairs, paint pushed to the sides and to the front
 return vec4(ink,ink*high,0.,1.);}
void main(){float v,e=f.z;
 if(mode>1.5){gl_FragColor=vec4(0.,0.,smoothstep(0.,.07,f.y-1.+head-n(vec2(f.x*30.,2.))*.09),1.);return;}   // what the brush has uncovered
 if(mode>.5){gl_FragColor=brush(f.x,f.y);return;}
 if(f.w<.5){vec4 t=texture2D(strips,f.xy);v=mix(t.r,t.g,e);}
 else if(f.w<1.5)v=texture2D(strips,f.xy).g-smoothstep(0.,.14,f.x+n(f.xy*vec2(3.,260.))*.12-e*1.3);            // the bar of the A follows the brush
 else v=texture2D(zie,f.xy).r-smoothstep(.6,1.,e);                                                                        // Z, i, E until the brush has covered them
 gl_FragColor=vec4(smoothstep(.488,.512,v),0.,0.,1.);}`));gl.linkProgram(pl);
const V=k=>gl.getUniformLocation(pl,k),quad=gl.getParameter(gl.ARRAY_BUFFER_BINDING),mesh=gl.createBuffer(),fb=gl.createFramebuffer();let stex,box,bw,bh,road;
const ease=x=>x*x*x*(x*(x*6-15)+10),mix=(a,b,e)=>a+(b-a)*e,slide=t=>io(c01((t-11.5)/1.5));
// where a spot of the painting is on this screen, seen from the name
function spot(u,v){const w=cv.width,h=cv.height,a=w/h,W=a>1?.6:.82,r=a>1?1/EP.ratio:EP.ratio,kx=a>r?1:a/r,ky=a>r?r/a:1,s=745/(W*w);return[((a>1?u:1-v)-.5)/kx*w*s+(a>1?343:360),((a>1?v:u)-.5)/ky*h*s+76]}
function frame(){const[u0,v0,u1,v1]=EP.markBox,P=[spot(u0,v0),spot(u1,v1)],x=P.map(p=>p[0]),y=P.map(p=>p[1]),x0=Math.min(368,...x)-8,x1=Math.max(766,...x)+8,y0=Math.min(0,...y)-10,y1=Math.max(170,...y)+10;
 box=[x0,y0,1/(x1-x0),1/(y1-y0)];bw=Math.round((x1-x0)*3);bh=Math.round((y1-y0)*3);
 gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,stex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,bw,bh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,stex,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);road=[way(1),way(0)];loads()}
// a stroke turns and uncurls like a real one: its direction changes, it is never pulled across
function bend(A,B,e,hold){const n=A.length,dir=P=>{const o=[];for(let j=1;j<n;j++){let v=Math.atan2(P[j][1]-P[j-1][1],P[j][0]-P[j-1][0]);if(j>1)v+=Math.round((o[j-2]-v)/6.28319)*6.28319;o.push(v)}return o},len=(P,j)=>Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);
 const a=dir(A),b=dir(B),f=hold?n-2:0,turn=Math.round((a[f]-b[f])/6.28319)*6.28319,q=[[0,0]];
 for(let j=1;j<n;j++){const v=mix(a[j-1],b[j-1]+turn,e),l=mix(len(A,j),len(B,j),e);q.push([q[j-1][0]+Math.cos(v)*l,q[j-1][1]+Math.sin(v)*l])}
 const h=hold?n-1:0,x=mix(A[h][0],B[h][0],e)-q[h][0],y=mix(A[h][1],B[h][1],e)-q[h][1];return q.map(p=>[p[0]+x,p[1]+y])}
// the ways of the two brushes: one from the last R, one from the O. They meet at the i, right under the black marks, and rise side by side, together as wide as the marks. [x, y, half width]
function way(right){const M=EP.markBox,u=(M[0]+M[2])/2,m=k=>spot(u,mix(M[3],M[1],k)),a=m(.3),b=m(.7),c=m(1.1),d0=spot(M[0],M[1]),d1=spot(M[2],M[1]),w=Math.hypot(d1[0]-d0[0],d1[1]-d0[1])/2*.46,g=right?1:-1,X=a[0]+g*w*.46,h=w*.80;
 const D=[(d1[0]-d0[0])/w/2,(d1[1]-d0[1])/w/2],on=(p,k)=>[p[0]+D[0]*g*w*.46+k,p[1]+D[1]*g*w*.46,h];
 let P=[...(right?[[699,104,32],[672,102,33],[644,97,30],[620,82,21]]:[[516,88,25],[536,88,27],[556,86,27],[574,77,20]]),[X+g*3,54,h*1.7],[X+g*1,mix(54,a[1],.5),h*1.15],on(a,0),on(b,1),on(c,-1)];
 for(let i=0;i<3;i++)P=P.flatMap((p,j)=>j<P.length-1?[...(j?[]:[p]),p.map((v,k)=>mix(v,P[j+1][k],.25)),p.map((v,k)=>mix(v,P[j+1][k],.75)),...(j<P.length-2?[]:[P[j+1]])]:[]);
 const d=[0];for(let j=1;j<P.length;j++)d.push(d[j-1]+Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]));const L=d[d.length-1],q=[];
 for(let i=0,j=1;i<=90;i++){const s=L*i/90;while(j<d.length-1&&d[j]<s)j++;const f=(s-d[j-1])/(d[j]-d[j-1]||1);q.push(P[j].map((v,k)=>mix(P[j-1][k],v,f)))}
 const near=(x,y)=>q.reduce((o,p,i)=>Math.hypot(p[0]-x,p[1]-y)<Math.hypot(q[o][0]-x,q[o][1]-y)?i:o,0)/90*L;return{q,L,turn:near(X+g*6,62),up:near(...on(m(.42),0)),seed:right?0:31}}
// a place on the way of a brush: x, y, half width, and the direction across
function place(B,s){const f=Math.max(0,Math.min(89.999,s/B.L*90)),j=f|0,k=f-j,a=B.q[j],b=B.q[j+1],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),-y/l,x/l]}
// Z goes with the left brush, E with the right one, the i is parted between them and goes from the bottom to the top
let load_;function loads(){const[x0,y0,x1,y1]=EP.block;load_=[[1,518,586,16,20,0],[0,628,689,16,20,0],[1,589,608,26,6,1],[0,608,624,26,6,1]].map(([lane,xa,xb,m,k,up])=>{const B=road[lane],V=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=k;i++){const x=mix(xa,xb,i/k),y=mix(25,135,j/m);let s=up?B.turn:0;for(;s<B.L-2;s+=1){const p=place(B,s);if(up?p[1]<=y:lane?p[0]>=x:p[0]<=x)break}
  const p=place(B,s),o=((x-p[0])*p[3]+(y-p[1])*p[4])/p[2],c=Math.max(-.82,Math.min(.82,o));V.push({x,y,s,o,u:((x-380)*4-x0)/(x1-x0),r:(y*4-y0)/(y1-y0),dx:x-p[0]-p[3]*c*p[2],dy:y-p[1]-p[4]*c*p[2]})}
 return{lane,m,k,V}})}
let T=[];const grid=(m,k,at)=>{for(let j=0;j<m;j++)for(let i=0;i<k;i++)for(const[x,y]of[[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]])T.push(...at((j+y)/m,(i+x)/k))};
function strip(q,row,e,kind){const n=q.length-1,rows=EP.strokes.length+1,N=q.map((p,j)=>{const a=q[Math.max(0,j-1)],b=q[Math.min(n,j+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[-y/l,x/l]});
 grid(n,1,(u,o)=>{const j=Math.round(u*n),w=(o-.5)*120;return[(q[j][0]+N[j][0]*w)/4+380,(q[j][1]+N[j][1]*w)/4,(j/n*383+.5)/384,(row+(o*95+.5)/96)/rows,e,kind]})}
function letters(t){T=[];const open=(t-12.8)/2.7;
 EP.strokes.forEach((S,i)=>{const[A,B,C]=S.p,e=ease(c01((open-S.late)/.8));strip(open<=0?A.map((a,j)=>[mix(a[0],B[j][0],slide(t)),mix(a[1],B[j][1],slide(t))]):bend(B,C,e,S.hold),i,e,0)});
 const w=c01((t-15.2)/.8);if(w>0)strip(EP.bar,EP.strokes.length,w,1);
 // the hand: slow start, a little slower in the turn, quick upwards; the paint lets go behind it
 const hand=x=>x,h=c01((t-10.1)/1.75),g=c01((t-10.42)/1.5),at90=place;
 const two=road.map((B,i)=>({B,h:i?c01((t-10.18)/1.67):h})).map(({B,h})=>({B,head:h<=0?-60:mix(-6,B.L-3,mix(h,h*h*(3-2*h),.8)),tail:mix(-20,B.up,mix(g,g*g*(3-2*g),.8))}));
 const off=cv.width<cv.height?c01((t-10.3)/1.5):-1;   // upright screens: no brush (it broke there, his word of 2 Jan), Z i E simply dry up
 if(off>=0){if(off<1)for(const M of load_){const Q=M.V.map(v=>[v.x,v.y,v.u,v.r,.6+.4*off,2]);for(let j=0;j<M.m;j++)for(let i=0;i<M.k;i++){const a=j*(M.k+1)+i,b=a+M.k+1;T.push(...Q[a],...Q[a+1],...Q[b],...Q[b],...Q[a+1],...Q[b+1])}}}
 else if(h<1)for(const M of load_){const{B,head}=two[M.lane],Q=M.V.map(v=>{const d=head-v.s;if(d<=0)return[v.x,v.y,v.u,v.r,0,2];const p=place(B,head-13*(1-Math.exp(-d/18))),k=Math.exp(-d/22),o=Math.max(-.82,Math.min(.82,v.o));
   return[p[0]+p[3]*o*p[2]+v.dx*k,p[1]+p[4]*o*p[2]+v.dy*k,v.u,v.r,d/80,2]});for(let j=0;j<M.m;j++)for(let i=0;i<M.k;i++){const a=j*(M.k+1)+i,b=a+M.k+1;T.push(...Q[a],...Q[a+1],...Q[b],...Q[b],...Q[a+1],...Q[b+1])}}
 gl.useProgram(pl);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,bw,bh);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);
 gl.uniform4fv(V("box"),box);gl.uniform1i(V("strips"),7);gl.uniform1i(V("zie"),5);
 gl.bindBuffer(gl.ARRAY_BUFFER,mesh);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(T),gl.DYNAMIC_DRAW);const a=gl.getAttribLocation(pl,"a"),b=gl.getAttribLocation(pl,"b");gl.enableVertexAttribArray(a);gl.enableVertexAttribArray(b);gl.vertexAttribPointer(a,2,gl.FLOAT,false,24,0);gl.vertexAttribPointer(b,4,gl.FLOAT,false,24,8);
 gl.uniform1f(V("mode"),0);gl.drawArrays(gl.TRIANGLES,0,T.length/6);
 if(off<0&&h>0&&t<12.8){const a0=spot(EP.markBox[0],EP.markBox[1]),b0=spot(EP.markBox[2],EP.markBox[3]),wide=cv.width>cv.height;
  for(const{B,head,tail}of two){if(!B.buf){T=[];const q=B.q,n=90,N=q.map((p,j)=>{const a=q[Math.max(0,j-1)],b=q[Math.min(n,j+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[-y/l,x/l]});
    grid(n,8,(u,o)=>{const j=Math.round(u*n),w=(o*2-1)*q[j][2]*1.08,x=q[j][0]+N[j][0]*w,y=q[j][1]+N[j][1]*w,X=(x-a0[0])/(b0[0]-a0[0]),Y=(y-a0[1])/(b0[1]-a0[1]);return[x,y,u*B.L,o,wide?X:Y,wide?Y:X]});
    B.n=T.length/6;B.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,B.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(T),gl.STATIC_DRAW)}
   for(const[k,v]of Object.entries({mode:1,head,tail,len:B.L,seed:B.seed,past:head+Math.max(0,t-11.8)*340}))gl.uniform1f(V(k),v);
   gl.bindBuffer(gl.ARRAY_BUFFER,B.buf);gl.vertexAttribPointer(a,2,gl.FLOAT,false,24,0);gl.vertexAttribPointer(b,4,gl.FLOAT,false,24,8);gl.drawArrays(gl.TRIANGLES,0,B.n)}
  gl.bindBuffer(gl.ARRAY_BUFFER,mesh);gl.vertexAttribPointer(a,2,gl.FLOAT,false,24,0);gl.vertexAttribPointer(b,4,gl.FLOAT,false,24,8);
  const{B,head}=two[0];
  const m=place(B,head),[bx,by,bw_,bh_]=EP.bareBox,lo=spot(bx+bw_/2,by+bh_),hi=spot(bx+bw_/2,by),dx=hi[0]-lo[0],dy=hi[1]-lo[1],k=((m[0]-lo[0])*dx+(m[1]-lo[1])*dy)/(dx*dx+dy*dy);
  T=[];grid(1,1,(y,x)=>[...spot(bx+bw_*x,by+bh_*y),x,y,0,0]);gl.uniform1f(V("mode"),2);gl.uniform1f(V("head"),head<B.turn?0:k+Math.max(0,t-11.8)*.6);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(T),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.disableVertexAttribArray(a);gl.disableVertexAttribArray(b);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);gl.uniform4fv(U("box"),box)}
// seconds: painting 0-5, ENGEL 5.2-7.4, ROZIER 7.5-9.5, silence, two brushes, from the last R and from the O, cover E i Z, meet and rise into the painting 10.1-12.4, the last R comes closer 11.5-13, ROR opens to PAK 12.8-15.5, the bar of the A 15.2-16
const trip={near:1,zoom:1,tilt:0};
let t0=0,raf=0,lx=.22,ly=.12,mx=.22,my=.12,moving=0;const END=17.2,fixed=new URLSearchParams(location.search).get("t");
function draw(t){gl.uniform1f(U("tm"),t);gl.uniform1f(U("tw"),fixed!==null?t:Math.max(t,(performance.now()-t0)/1000%5000));if(t>=8)gl.uniform4f(U("hand"),0,0,1,0);if(t<8)pour(t);t=Math.max(0,t-1);for(const k in trip)gl.uniform1f(U(k),trip[k]);gl.uniform2f(U("light"),lx,ly);lx+=(mx-lx)*.07;ly+=(my-ly)*.07;const g=c01(t/5);if(t>10&&trip.near<=1)letters(t);gl.uniform1f(U("marks"),t>12.7||cv.width<cv.height?1:0);gl.uniform4fv(U("bareBox"),EP.bareBox);gl.uniform2f(U("R"),cv.width,cv.height);gl.uniform1f(U("ratio"),EP.ratio);gl.uniform1f(U("grow"),g<1?.05+g*.62+.33*g*g:Math.min(1.8,1+(t-5)*.256));gl.uniform1f(U("wE"),c01((t-5.2)/2.2));gl.uniform1f(U("wR"),c01((t-7.5)/2));gl.uniform1f(U("mv"),t>10?1:0);gl.drawArrays(gl.TRIANGLES,0,3)}
function run(n){const t=(n-t0)/1000;draw(t);if(t<END)raf=requestAnimationFrame(run);else{btn.classList.add("on");document.body.classList.add("open");still_()}}
// the light follows the mouse, slowly
const quiet=matchMedia("(prefers-reduced-motion:reduce)");function follow(){if(scrollY>1||document.hidden||quiet.matches||!btn.classList.contains("on")){moving=0;return}draw(END);if(Math.abs(mx-lx)+Math.abs(my-ly)>.002)requestAnimationFrame(follow);else moving=0}function still_(){if(!moving){moving=1;follow()}}addEventListener("visibilitychange",still_);
addEventListener("pointermove",e=>{mx=e.clientX/innerWidth;my=e.clientY/innerHeight;if(btn.classList.contains("on")&&scrollY<2)still_()});
// The painting comes the way he sets his touches in the film of 1958: the wide brush upright, pressed until the hairs spread, a short pull, lifted; a few close together, then a leap.
// The first ones slowly, then quicker and quicker. Somewhere else at every visit.
let TOUCH=[],HAND=null,laid=0,lastT=-1;const daub=document.createElement("canvas"),dx=daub.getContext("2d",{willReadFrequently:false}),dtex=gl.createTexture();
function rain(){const a=cv.width/cv.height,R=Math.random,nx=a>1?8:5,ny=Math.max(4,Math.round(nx/a)),G=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)G.push([(i+.5+(R()-.5)*.5)/nx,(j+.5+(R()-.5)*.5)/ny]);
 daub.width=a>1?1280:Math.round(1280*a);daub.height=a>1?Math.round(1280/a):1280;TOUCH=[];let left=G,at=[.3+.4*R(),.3+.4*R()],u=0;
 while(left.length){left.sort((p,q)=>Math.hypot((p[0]-at[0])*a,p[1]-at[1])-Math.hypot((q[0]-at[0])*a,q[1]-at[1]));const n=Math.min(left.length,3+(R()*3|0)),turn=(R()-.5)*1.5;for(const q of left.splice(0,n))TOUCH.push({x:q[0],y:q[1],w:(.60+.16*R())*(a>1?a/nx:1/ny*.86),a:turn+(R()-.5)*.5,s:R()*1e9|0,leap:0});TOUCH[TOUCH.length-n].leap=1;if(left.length)at=left[R()*left.length|0]}
 const gap=TOUCH.map((o,k)=>mix(1,.17,Math.pow(k/TOUCH.length,.42))*(o.leap?1.5:1)*(.85+.3*R())),all=gap.reduce((p,q)=>p+q,0);TOUCH.forEach((o,k)=>{u+=gap[k]*5.0/all;o.t=u+.25});
 laid=0;lastT=-1;dx.fillStyle="#000";dx.fillRect(0,0,daub.width,daub.height);up_()}
function up_(){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,dtex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,daub);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);gl.uniform1i(U("daub"),1)}
// one touch, e = how much of its pull is done: blunt where it came down, loose dry hairs where it leaves, every hair with its own height
function lay(o,e){let z=o.s;const rr=(p,q)=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return p+(q-p)*((t^t>>>14)>>>0)/4294967296},H=daub.height,r=o.w*H,n=44,bow=rr(-.16,.16),L=rr(1.15,1.6);dx.save();dx.translate(o.x*daub.width,o.y*H);dx.rotate(o.a);dx.lineCap="round";
 for(let i=0;i<=n;i++){const u=i/n*2-1,k=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(u),3.2))),X=u*r*.86,y0=-r*(.64*k+rr(0,.07)),len=r*L*(.55+.45*k)*rr(.8,1.14),w=r*rr(.045,.085),g=rr(70,255)|0,dry=rr(0,1)<.05;if(dry)continue;const y1=y0+len*(.22+.78*e);dx.strokeStyle=`rgb(255,${g},0)`;dx.lineWidth=w;dx.beginPath();dx.moveTo(X,y0);dx.quadraticCurveTo(X+bow*r*.5*e,(y0+y1)/2,X*(1+.06*e)+bow*r*e,y1);dx.stroke()}dx.restore()}
function pour(t){let fresh=0;if(Math.abs(Math.log(daub.width/daub.height*cv.height/cv.width))>.06)rain();if(t<lastT){laid=0;fresh=1;dx.fillStyle="#000";dx.fillRect(0,0,daub.width,daub.height)}lastT=t;const PULL=.20;for(let k=laid;k<TOUCH.length&&TOUCH[k].t<=t;k++){const e=c01((t-TOUCH[k].t)/PULL);lay(TOUCH[k],1-(1-e)*(1-e));fresh=1;if(e>=1&&k===laid)laid++}if(fresh)up_();
 const a=cv.width/cv.height,n=TOUCH.findIndex(o=>o.t>t),q=TOUCH[n],o=TOUCH[n-1];if(q){const f=c01(1-(q.t-t)/Math.max(.05,q.t-(o?o.t:q.t-.5))),e=f*f*(3-2*f),p=o||{x:q.x-.2,y:q.y-.1};gl.uniform4f(U("hand"),(mix(p.x,q.x,e)+.02*Math.sin(f*3.14))*a,mix(p.y,q.y,e),Math.sin(f*3.14),q.w*.62)}else gl.uniform4f(U("hand"),0,0,1,0)}
let first=1;addEventListener("pagehide",()=>{try{sessionStorage.setItem("at",scrollY/innerHeight)}catch(e){}});function start(){const again_=performance.getEntriesByType("navigation")[0]?.type!=="navigate",back=first&&again_&&+sessionStorage.getItem("at"),to=first&&!(back>.1)&&location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1)));sessionStorage.removeItem("at");first=0;
 if(back>.1||to){rain();t0=performance.now()-END*1000;draw(END);cv.style.opacity=0;btn.classList.add("on");document.body.classList.add("open");(document.readyState==="loading"?new Promise(r=>addEventListener("DOMContentLoaded",r)):document.fonts.ready).then(()=>document.fonts.ready).then(()=>{fit();setTimeout(()=>cv.style.opacity="",150);const go=()=>scrollTo(0,to?scrollY+to.getBoundingClientRect().top+(to.id.startsWith("chap")?vh()*.06:0):back*innerHeight);let mine=1;for(const k of["wheel","touchstart","keydown","pointerdown"])addEventListener(k,()=>mine=0,{once:true,passive:true});for(const m of[0,80,200,400,700,1100,1700,2600,4000])setTimeout(()=>{if(mine){go();wake()}},m)});return}
 rain();cancelAnimationFrame(raf);btn.classList.remove("on");document.body.classList.remove("open");scrollTo(0,0);t0=performance.now();raf=requestAnimationFrame(run)}
size();Promise.all([load("paint",0,"paint"),load("engel",2,"engel"),load("rozier",3,"rozier"),load("zie",5,"zie"),load("bare",6,"bare"),load("strips",7,"strips")]).then(()=>{
 stex=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,stex);frame();for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);gl.uniform1i(U("strokes"),4);
 rain();draw(3);draw(11.6);draw(13);draw(17);                                               // everything is prepared once before the start, so nothing stutters later
 if(fixed!==null){draw(+fixed);return}
 if(matchMedia("(prefers-reduced-motion:reduce)").matches){t0=-1e9;draw(END);btn.classList.add("on");document.body.classList.add("open")}else start();
 btn.onclick=start;document.body.onclick=e=>{if(e.target.closest("a,button"))return;if(!btn.classList.contains("on"))t0=performance.now()-END*1000}});
let lastW=innerWidth,lastH=innerHeight;addEventListener("resize",()=>{if(innerWidth===lastW&&matchMedia("(pointer:coarse)").matches&&Math.abs(innerHeight-lastH)<160)return;lastW=innerWidth;lastH=innerHeight;size();frame();draw(fixed!==null?+fixed:(performance.now()-t0)/1000)});
