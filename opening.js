const FS=`precision highp float;
uniform vec2 R;uniform float grow,wE,wR,mv,ratio;uniform float marks,near,zoom,tilt,tm,tw;uniform vec4 blobs[120],air[30];uniform float landed,flying;uniform vec2 light;uniform vec4 bareBox,box;uniform sampler2D bare,paint,tmap,engel,rozier,strokes;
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
// drops, each with its own place, moment and size: how deep we are in the ink, which way its edge lies, how wide its round rim is
float ball(float w){return (.008+.25*w)*(R.x>R.y?1.:.62);}
void drops(vec2 q,float a,out float d,out vec2 g,out float E,out vec2 S){d=-9.;S=vec2(0.);g=vec2(0.);E=.01;
 float big_=a>1.?1.:.62;
 for(int i=0;i<120;i++){if(float(i)>=landed)break;vec4 o=blobs[i];float u=o.z,f=float(i),few=step(o.w,0.),k=.07*big_,h1=fract(sin(o.x*91.7+o.y*47.3)*437.5),h2=fract(h1*57.31);if(few>.5){h1=.5;h2=.3;}o.w=abs(o.w);k*=clamp(o.w*9.,.16,1.);vec2 c=o.xy*vec2(a,1.),v=q-c;if(few<.5){v.y-=.030*big_*(1.-exp(-u*4.));v.y*=v.y>0.?1.-(.10+.26*h2)*smoothstep(0.,1.6,u):1.;float t_=(h1-.5)*2.6+1.57;vec2 ax=vec2(cos(t_),sin(t_));v+=ax*dot(v,ax)*(-.30*h2);}
  float l=length(v)+1e-4,fast=1.-exp(-u*(9.+9.*h2)),r=mix(mix(ball(o.w)*.8,o.w*big_,fast*.66+.34*(1.-exp(-u*(.7+.9*h1)))),o.w*big_*(1.-exp(-u*8.)),few)*(1.+.20*exp(-u*(3.+3.*h1))*sin(u*(10.+9.*h2)))+.016*u*(1.-few*.8);if(l>r*1.95+k*1.5){d=max(d,r-l);continue;}
  float far_=smoothstep(.25,1.,l/max(r,.001)),warp=1.;if(few<.5){vec2 z=q*(3.+.16/max(o.w,.02))+h1*40.;v+=(vec2(n(z),n(z+19.))-.5)*r*.62;l=length(v)+1e-4;}float arm=smoothstep(.52,.95,n(v/l*(1.5+1.5*h2)+h1*61.))*(.10+.75*h1*h1)*smoothstep(.015,.10,o.w)*exp(-u*1.5)*(1.-few);
  float th=atan(v.y,v.x),soft=.15*h1*sin(th*2.+h2*40.)+.13*h2*sin(th*3.+h1*70.)+.05*sin(th*5.+h1*31.+1.3*sin(th+h2*50.))*smoothstep(.02,.08,o.w);l*=1.+soft*far_*(.45+.55*smoothstep(0.,.9,u))*(1.-few*.6);l/=1.+arm*far_*far_;
  float b=r-l,w=clamp(.5+.5*(b-d)/k,0.,1.);d=mix(d,b,w)+k*w*(1.-w);g=mix(g,-v/length(v+1e-5),w);E=mix(E,clamp(r*.8,.004,.062),w);S=mix(S,(c-q)*.86*(1.-smoothstep(.15,2.1,u)),w);}
 d+=.8*pow(clamp((tm-4.3)/3.3,0.,1.),3.);}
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
 float D=1.,E=.06;vec2 G=vec2(0.),S=vec2(0.);if(tm<8.)drops(q,a,D,G,E,S);S*=1.-smoothstep(5.6,6.9,tm);float rim=pow(1.-clamp(D/E,0.,1.),1.5);wet=1.;float calm_=smoothstep(4.8,10.5,tm);
 vec2 roll=vec2(n(q*6.+tw*.5),n(q*6.+vec2(4.,-tw*.45)))-.5,flow=(vec2(n(q*3.2+tw*.28),n(q*3.2+vec2(7.,-tw*.24)))-.5)*mix(.13,0.,calm_)*exp(-clamp(D,0.,.8)*2.);      // the surface rolls, the colours still swim
 bend_=-G*rim*.97+roll*.62*wet*(1.-rim);c=pt(pu+(S+flow+G*rim*.06)/vec2(a,1.)*k);
 shine=clamp(rim*1.3,0.,1.)*.85+.05*(1.-calm_);float clear=mix(smoothstep(-.01,.17,D),1.,calm_);c=mix(vec3(.010,.009,.011)+c*(.46+.46*c),c,clear);                                                            // dark ink at the rim, the painting inside it
 on=smoothstep(-.0012,.0012,D);shade=exp(-max(-D,0.)*85.)*(1.-on);}}
 // relief: the ridges of the paint, near and wide, and the thick edge of a fresh stroke
 vec2 o1=k/R*1.6,o2=k/R*6.;
 vec2 b1=vec2(lum(pu+vec2(o1.x,0.))-lum(pu-vec2(o1.x,0.)),lum(pu+vec2(0.,o1.y))-lum(pu-vec2(0.,o1.y)));
 vec2 b2=vec2(lum(pu+vec2(o2.x,0.))-lum(pu-vec2(o2.x,0.)),lum(pu+vec2(0.,o2.y))-lum(pu-vec2(0.,o2.y)));
 vec2 slope=b1*1.5+b2*.55;slope/=1.+length(slope)*1.6;slope+=-d*edge*.9+s*hair*fresh*.7;
 vec2 L=light-uv;L.x*=a;vec3 l3=normalize(vec3(L*1.1,.62)),N3=normalize(vec3(-slope,1.)),h3=normalize(l3+vec3(0.,0.,1.));
 float dif=dot(N3,l3)-l3.z,spec=pow(max(dot(N3,h3),0.),42.)-pow(h3.z,42.);
 dif=dif>0.?dif*.55:dif*.42;c*=1.+dif;c+=vec3(1.,.97,.9)*max(spec,0.)*.20;
 if(shine>0.)c=1.-(1.-min(c,1.))*(1.-min(wetlight(bend_)*shine,.8));
 vec3 col=mix(canvas*(1.-shade*.17),c,on);
 for(int i=0;i<30;i++){if(float(i)>=flying)break;vec4 o=air[i];float z=o.z;float left_=z*.95;vec2 to=o.xy*vec2(a,1.),at_=to-vec2((fract(sin(o.x*91.7+o.y*47.3)*437.5)-.62)*.34*left_,1.85*left_-.50*left_*left_),sh_=to+vec2(.006,.010);z=clamp(left_/.34,0.,1.);float r=ball(o.w)*1.05,h1=fract(sin(o.x*91.7+o.y*47.3)*437.5);
  float l=length(q-sh_);col*=1.-.30*(1.-z)*(1.-z)*(1.-smoothstep(r*.2,r*1.25,l));
  vec2 v=(q-at_)/r;if(dot(v,v)>5.)continue;float sw=(.05+.11*h1)*sin(left_*(17.+14.*h1)+h1*40.);v*=vec2(1.-sw,1.+sw);v.x+=v.y*(h1-.62)*.34;v.y*=v.y>0.?1.:mix(.62,.92,fract(h1*57.31));v.x*=1.+.16*smoothstep(0.,-1.,v.y);v*=1.+(n(v/(length(v)+1e-4)*1.1+h1*31.+left_*2.6)-.5)*.34;float m=length(v),e=1.5/(r*R.y);if(m<1.+e){float in_=clamp(m,0.,1.);vec3 b=pt(pu+(to-q+v*.045*(1.+in_*in_))/vec2(a,1.)*k);b=mix(b*b*.75+b*.25,vec3(.014,.012,.015),.80*pow(in_,5.));col=mix(col,b*(.80+.35*(1.-in_))+wetlight(v)*1.15,1.-smoothstep(1.-e,1.+e,m));}}                               // a stroke throws a small shadow on the canvas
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
function draw(t){gl.uniform1f(U("tm"),t);gl.uniform1f(U("tw"),fixed!==null?t:Math.max(t,(performance.now()-t0)/1000%5000));if(t>=8)gl.uniform1f(U("flying"),0);if(t<8)pour(t);t=Math.max(0,t-1);for(const k in trip)gl.uniform1f(U(k),trip[k]);gl.uniform2f(U("light"),lx,ly);lx+=(mx-lx)*.07;ly+=(my-ly)*.07;const g=c01(t/5);if(t>10&&trip.near<=1)letters(t);gl.uniform1f(U("marks"),t>12.7||cv.width<cv.height?1:0);gl.uniform4fv(U("bareBox"),EP.bareBox);gl.uniform2f(U("R"),cv.width,cv.height);gl.uniform1f(U("ratio"),EP.ratio);gl.uniform1f(U("grow"),g<1?.05+g*.62+.33*g*g:Math.min(1.8,1+(t-5)*.256));gl.uniform1f(U("wE"),c01((t-5.2)/2.2));gl.uniform1f(U("wR"),c01((t-7.5)/2));gl.uniform1f(U("mv"),t>10?1:0);gl.drawArrays(gl.TRIANGLES,0,3)}
function run(n){const t=(n-t0)/1000;draw(t);if(t<END)raf=requestAnimationFrame(run);else{btn.classList.add("on");document.body.classList.add("open");still_()}}
// the light follows the mouse, slowly
const quiet=matchMedia("(prefers-reduced-motion:reduce)");function follow(){if(scrollY>1||document.hidden||quiet.matches||!btn.classList.contains("on")){moving=0;return}draw(END);if(Math.abs(mx-lx)+Math.abs(my-ly)>.002)requestAnimationFrame(follow);else moving=0}function still_(){if(!moving){moving=1;follow()}}addEventListener("visibilitychange",still_);
addEventListener("pointermove",e=>{mx=e.clientX/innerWidth;my=e.clientY/innerHeight;if(btn.classList.contains("on")&&scrollY<2)still_()});
// the drops fall somewhere else at every visit: first large ones all over the canvas, then more and more small ones where it is still white. Each throws out droplets
let DROPS=[];const FALL=.95;
function rain(){const a=cv.width/cv.height,k=a>1?1:.62,R=Math.random,P=[],G=[],nx=a>1?44:22,ny=a>1?25:46;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)G.push([(i+.5)/nx,(j+.5)/ny]);let white=G,i=0;
 const fall=(c,t,w)=>{P.push({x:c[0],y:c[1],t,w});const r=w*k*1.02;white=white.filter(q=>Math.hypot((q[0]-c[0])*a,q[1]-c[1])>r)};
 for(;i<9;i++){let best=null,far=-1;for(let j=0;j<(i?10:1);j++){const c=[R(),R()],m=Math.min(9,...P.map(o=>Math.hypot((o.x-c[0])*a,o.y-c[1])-o.w*k*.7));if(m>far){far=m;best=c}}fall(best,i?1.25+i*.15+R()*R()*.7:.98,i?.035+.27*Math.pow(R(),1.5):.25)}
 const many=74,ph=R()*6.28,gust=t=>t+.17*Math.sin(t*5.2+ph)+.35*Math.pow(R(),4);for(i=0;i<many;i++){const q=white.length?white[Math.floor(R()*white.length)]:[R(),R()];fall([q[0]+(R()-.5)/nx,q[1]+(R()-.5)/ny],gust(1.3+3.5*Math.pow((i+R())/many,.78)),R()<.42?.008+.022*R():.03+.17*Math.pow(R(),2))}
 const big=[...P].filter(o=>o.w>.045),all=big.reduce((q,o)=>q+o.w,0);for(const o of big){o.g=R()*6.283;o.open=.35+R()*R()*2.8}
 for(i=0;i<36;i++){let z=R()*all,n=0;while(n<big.length-1&&(z-=big[n].w)>0)n++;const o=big[n],g=o.g+(R()+R()-1)*o.open,e=-Math.log(1-R()*.93),d=o.w*k*(.95+.42*e);P.push({x:o.x+Math.cos(g)*d/a,y:o.y+Math.sin(g)*d,t:o.t+.01+R()*.05,w:Math.max(.0035,(.006+o.w*.20*Math.pow(R(),2.2))/(1+.35*e)),from:o,v:6+R()*8})}
 for(const o of P)o.f=FALL*(1.22-.9*Math.min(.3,o.w))*(.86+.3*R());DROPS=P.sort((p,q)=>p.t-q.t)}
function pour(t){const L=[],A=[];for(const o of DROPS){const u=t-o.t;if(u>0){const f=o.from?1-Math.exp(-u*o.v):1;L.push(o.from?mix(o.from.x,o.x,f):o.x,o.from?mix(o.from.y,o.y,f):o.y,u,o.from?-o.w:o.w)}else if(u>-o.f&&!o.from&&A.length<120)A.push(o.x,o.y,-u/o.f,o.w)}gl.uniform1f(U("landed"),L.length/4);gl.uniform1f(U("flying"),A.length/4);if(L.length)gl.uniform4fv(U("blobs"),L);if(A.length)gl.uniform4fv(U("air"),A)}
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
