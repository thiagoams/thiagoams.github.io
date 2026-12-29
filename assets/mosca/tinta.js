// The drawing: the app's colours and pen (mosca.metal, vivo.metal), for WebGL.
const base = `precision highp float; precision highp int;
float sat(float x){ return clamp(x,0.,1.); }
#define C(r,g,b) (vec3(r,g,b)/255.)
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
const view = `uniform vec3 uRo,uDir,uCima,uOlho,uLuz; uniform vec3 uTam; uniform vec2 uLado;   // uTam: picture size, pixels per unit
vec4 naTela(vec3 w){ vec3 d=w-uRo; float z=-dot(d,uOlho); const float N=4.,F=26.; return vec4((dot(d,uDir)*13.-uLado.x*z)*2.*uTam.z/uTam.x,(dot(d,uCima)*13.-uLado.y*z)*2.*uTam.z/uTam.y,z*(F+N)/(F-N)-2.*F*N/(F-N),z); }
`;
const skin = `in vec3 position; in vec3 normal; in vec4 aInd,aPes; uniform sampler2D uMats;
mat4 osso(float i){ int k=int(i+.5); return mat4(texelFetch(uMats,ivec2(0,k),0),texelFetch(uMats,ivec2(1,k),0),texelFetch(uMats,ivec2(2,k),0),texelFetch(uMats,ivec2(3,k),0)); }
mat4 pele(){ mat4 m=osso(aInd.x)*aPes.x; if(aPes.y>0.) m+=osso(aInd.y)*aPes.y; if(aPes.z>0.) m+=osso(aInd.z)*aPes.z; if(aPes.w>0.) m+=osso(aInd.w)*aPes.w; return m; }
`;
const shade = `uniform sampler2D uSombra; uniform vec3 uLx,uLy;
float sombra(vec3 w,vec3 n){ vec3 q=w+n*.05-vec3(0,2.5,0); vec2 uv=vec2(dot(q,uLx),dot(q,uLy))/9.+.5; float z=.5-dot(q,uLuz)/18.; vec2 t=1./vec2(textureSize(uSombra,0)); float s=0.;
  for(int i=-1;i<2;i++) for(int j=-1;j<2;j++) s+=step(z-.0035,texture(uSombra,uv+vec2(i,j)*t*1.3).r); return s/9.; }
float luzEm(vec3 w,vec3 n,float aberto){ return sat(dot(n,uLuz)*.62+.40)*mix(.42,1.,sombra(w,n))*mix(.6,1.,sat(aberto)); }
`;

export const shadowV = base + skin + `uniform vec3 uLuz,uLx,uLy; void main(){ vec3 q=(pele()*vec4(position,1)).xyz-vec3(0,2.5,0); gl_Position=vec4(dot(q,uLx)/4.5,dot(q,uLy)/4.5,-dot(q,uLuz)/9.,1); }`;
export const shadowF = base + `out vec4 o; void main(){ o=vec4(1); }`;

export const flyV = base + view + skin + `in vec4 aInfo; in float aBoca; out vec3 w,n,p0,n0; out float boca,aberto; flat out ivec3 k;
void main(){ mat4 m=pele(); w=(m*vec4(position,1)).xyz; mat3 r=mat3(m); n=mat3(cross(r[1],r[2]),cross(r[2],r[0]),cross(r[0],r[1]))*normal; p0=position; n0=normal; boca=aBoca; aberto=aInfo.w/255.; k=ivec3(aInfo.xyz+.5); gl_Position=naTela(w); }`;
export const flyF = teethless => base + view + shade + `in vec3 w,n,p0,n0; in float boca,aberto; flat in ivec3 k; layout(location=0) out vec4 A; layout(location=1) out vec4 B;
uniform mat4 uCabeca0,uCorpo0,uCabeca,uCorpo,uOlho0[2],uOlhoI[2],uBone0; uniform vec3 uCorPele,uCorBone,uCorOlho,uCorAsa; uniform float uPintas,uPx,uSemente,uBrasa,uBone; uniform vec2 uPalpebra,uIris;
uniform vec4 uVerruga[${teethless.warts}]; uniform vec3 uVerrugaN[${teethless.warts}]; uniform int uNaCabeca; uniform vec4 uCig[2]; uniform vec4 uAsaO[2],uAsaU[2],uAsaN[2];
float seg(vec2 p,vec2 a,vec2 b){ vec2 pa=p-a,ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)); }
vec3 eyeC(float s){ return s<0.?vec3(-.45,3.94,.50):vec3(.50,4.02,.48); }
vec3 eyeR(float s){ return s<0.?vec3(.46,.52,.47):vec3(.55,.60,.54); }
vec3 eyeN(vec3 p,float s){ vec3 q=p-eyeC(s); float a=s<0.?.30:-.22,c=cos(a),n=sin(a); return vec3(c*q.x-n*q.y,n*q.x+c*q.y,q.z)/eyeR(s); }
vec3 capQ(vec3 h){ vec3 q=(uBone0*vec4(h,1)).xyz; return q; }
vec3 paint(int mat,float lit,float ndl){
  int pt=(mat==0||mat==6)?k.z:(mat==5||mat>=9)?2:0; vec3 p=p0,up=uCima;
  if(pt==0){ p=(uCabeca0*vec4(p0,1)).xyz; up=normalize(mat3(uCabeca)*uCima); } else if(pt==1){ p=(uCorpo0*vec4(p0,1)).xyz; up=normalize(mat3(uCorpo)*uCima); }
  float brush=vn(p*vec3(4.2,6.5,4.2))*.68+vn(p*vec3(11,17,11)+5.)*.32; vec3 pf=p*24.; float fine=vn(pf)*.55+vn(pf*2.1+7.)*.3+vn(pf*4.3+3.)*.15; vec3 col;
  if(mat==6) return mix(C(14,13,18),C(30,34,44),smoothstep(.5,1.,ndl+brush*.3));
  if(mat==0){
    vec3 sk=uCorPele,mid=sk*vec3(.849,.901,.916),dark=sk*vec3(.540,.589,.681),deep=sk*vec3(.444,.485,.586),hi=min(sk*vec3(1.135,1.064,1.063),1.); float v=lit+(brush-.5)*.17;
    col=mix(dark,mid,smoothstep(.33,.37,v)); col=mix(col,sk,smoothstep(.38,.62,v)); col=mix(col,hi,smoothstep(.86,.90,v+(fine-.5)*.35)*.55); col=mix(deep,col,smoothstep(.02,.20,v)); col*=.96+.09*fine;
    if(pt<2&&vn(p*1.7+20.)>.42){ vec3 g=p*7.,c=floor(g),half_=step(.5,1.-fract(g)); float d=1e3; for(int i=0;i<8;i++){ vec3 q=c+vec3(i&1,(i>>1)&1,i>>2)-half_; if(h31(q+3.)<1.-.20*uPintas) continue; d=min(d,length(g-(q+.25+.5*vec3(h31(q+11.),h31(q+23.),h31(q+37.))))); } if(d<.13) col=C(20,34,40); }
    if(pt<2) for(int i=(pt==0?0:uNaCabeca);i<(pt==0?uNaCabeca:${teethless.warts});i++){ vec3 q=p-uVerruga[i].xyz,wn=uVerrugaN[i]; float r=uVerruga[i].w,h=dot(q,wn); if(length(q)<r*1.8&&r>.035){ vec3 f=q-wn*h; float rr=length(f); vec3 dn=normalize(-up+wn*dot(up,wn)+1e-4); float a=dot(f/max(rr,1e-5),dn); if(a>.25&&h>-r*.6&&abs(rr-r*1.02)<uPx*smoothstep(.2,.7,a)) col=C(20,44,54); } }
    return col; }
  if(mat==1){ float side=k.y==4?1.:-1.; int e=k.y==4?0:1; vec3 l=normalize(eyeN((uOlho0[e]*vec4(p,1)).xyz,side)); l.x*=side; vec3 to=normalize(mat3(uOlhoI[e])*normalize(mat3(uCabeca)*uOlho)); float v=lit+(brush-.5)*.12;
    vec3 cell=uCorOlho,dark=cell*vec3(.74,.52,.74),fill=mix(dark,cell,smoothstep(.27,.33,v)); fill=mix(fill,min(cell+.13,1.),smoothstep(.90,.93,v+(fine-.5)*.2)); vec3 black=mix(C(13,11,17),C(36,31,46),smoothstep(.55,.95,v));
    vec3 wob=vec3(sin(l.y*6.1+l.z*3.3+1.),sin(l.z*6.7+l.x*2.9+2.6),sin(l.x*5.9+l.y*3.7+4.2)),w1=normalize(l+wob*.055);
    vec3 pd=normalize(vec3(.30,-.02,.95)+vec3(to.x*side,to.y*.4,to.z)),tx=normalize(cross(vec3(0,1,0),pd)),ty=cross(pd,tx); float ir=e==0?uIris.x:uIris.y; vec2 z=vec2(dot(w1,tx),dot(w1,ty)); { float th=acos(clamp(dot(w1,pd),-1.,1.)); if(th>.9) z*=(.7833+.6216*(th-.9))/max(sin(th),1e-3); }
    float ca=cos(.25),sa=sin(.25); z=vec2(ca*z.x-sa*z.y,sa*z.x+ca*z.y); col=mix(C(206,176,146),C(252,240,214),smoothstep(.27,.33,v)); vec2 zb=z; float fr=dot(l,pd); z/=ir; float lw=1./sqrt(ir),rr=length(z/vec2(.47,.62))+(vn(vec3(z*4.,side))-.5)*.16; vec2 a=z+vec2(.10*z.y*z.y,.12*z.x*z.x);
    const float S=.255; float da=abs(fract(a.x/S+.45)-.5)*S,db=abs(fract(a.y/S+.40)-.5)*S; if(rr<1.) col=mix(black,fill,smoothstep(-.004,.004,min(da,db)-.018*lw)); if(abs(rr-1.)<.055*lw) col=black;
    vec2 g=zb*13.,c=floor(g); if(fr>0.&&rr>1.18&&zb.y<-.34&&h31(vec3(c,side+4.))>.62&&length(fract(g)-.5)<.24) col=black;
    if(uPalpebra.x>.01){ float cov=acos(clamp(dot(l,normalize(vec3(uPalpebra.y,1.,.30))),-1.,1.))-uPalpebra.x*2.55; if(cov<0.) col=mix(uCorPele*vec3(.540,.589,.681),uCorPele*vec3(.94,.96,.965),smoothstep(.33,.40,v)); if(abs(cov)<.05) col=C(13,11,17); if(abs(cov+.20)<.018&&uPalpebra.x>.25) col=C(30,60,72); }
    return col; }
  if(mat==10){ vec3 a=uCig[0].xyz,b=uCig[1].xyz; float L=length(b-a),h=dot(p-a,normalize(b-a)),v=lit+(brush-.5)*.15; col=mix(C(198,190,186),C(252,250,244),smoothstep(.26,.34,v)); if(h<L*.34) col=mix(C(196,112,44),C(240,164,82),smoothstep(.26,.34,v)); if(abs(h-L*.34)<uPx*1.1) col=C(20,16,18);
    float jag=(vn((p-a)*17.)-.5)*.10-uBrasa*.10; if(h>L-.235+jag*.5) col=C(20,16,18); if(h>L-.205+jag*.5) col=mix(C(255,74,20),C(255,176,40),smoothstep(.45-uBrasa*.3,.62-uBrasa*.2,vn(p*22.+uSemente))); if(h>L-.055+jag*.6) col=mix(C(120,116,122),C(186,184,190),brush); return col; }
  if(mat==2||mat==7){ float v=lit+(brush-.5)*.16; vec3 ct=uCorBone; col=mix(ct*vec3(.50,.40,.58),ct*vec3(.80,.66,.80),smoothstep(.22,.30,v)); col=mix(col,ct,smoothstep(.36,.46,v)); col=mix(col,min(ct+.12,1.),smoothstep(.90,.95,v)*.7); col*=.96+.08*fine; vec3 q=capQ(p);
    if(mat==2){ if(q.z>-.1&&seg(vec2(q.x+.05,q.y-.26),vec2(-.02,-.10),vec2(.03,.10))<uPx*.9) col=C(30,14,20); if(q.z<.1&&seg(q.zy,vec2(-.45,.10),vec2(-.38,.26))<uPx*.9) col=C(30,14,20); }
    else { vec3 cn=normalize(mat3(uCabeca)*n); if(cos(uBone)*cn.y-sin(uBone)*cn.z<0.) col=mix(ct*vec3(.42,.32,.50),ct*vec3(.62,.48,.66),smoothstep(.1,.7,brush+q.z*.25)); } return col; }
  if(mat==3){ float v=lit+(brush-.5)*.2; col=mix(C(176,146,116),C(230,208,164),smoothstep(.12,.34,v)); return mix(col,C(243,226,188),smoothstep(.6,.8,v)); }
  int i=k.y==12?0:1; vec3 q=p-uAsaO[i].xyz,vv=cross(uAsaN[i].xyz,uAsaU[i].xyz); vec2 a=vec2(dot(q,vv)*uAsaN[i].w/uAsaO[i].w,dot(q,uAsaU[i].xyz)/(uAsaU[i].w+uAsaO[i].w)); float v=lit*.5+.42+(brush-.5)*.3; vec3 wc=uCorAsa;
  col=mix(wc*vec3(.823,.789,.759),wc,smoothstep(.35,.60,v)); col=mix(col,min(wc*vec3(1.044,1.061,1.092),1.),smoothstep(.75,.95,v)*.7); col=mix(col,wc*vec3(.867,.808,.759),(1.-smoothstep(0.,.35,a.y))*.7);
  vec2 z=a+vec2(vn(p*6.)-.5,0)*.10; z.y*=2.6; float br=vn(vec3(z*3.1,float(i)*5.)); if(i==1) z.x=-z.x; float d=seg(z,vec2(.02,.25),vec2(-.06,1.15)); d=min(d,seg(z,vec2(-.06,1.15),vec2(-.30,1.70))); d=min(d,seg(z,vec2(.02,1.30),vec2(.20,2.05))); d=min(d,seg(z,vec2(.10,.45),vec2(.44,1.20))); d=min(d,seg(z,vec2(.44,1.20),vec2(.46,1.55))); d=min(d,seg(z,vec2(-.16,.60),vec2(-.50,1.10))); d=min(d,seg(z,vec2(-.42,1.85),vec2(-.30,2.10))); if(br<.26) d=1e3;
  float th=mix(.044,.026,sat(z.y/2.)); return mix(C(18,18,22),col,smoothstep(th*.55,th*.9,d)); }
void main(){ vec3 v=w-uRo; float t=length(v); vec3 m=normalize(n); int mat=k.x; if(mat==0&&boca<0.) mat=6; vec3 col=paint(mat,luzEm(w,m,aberto),dot(m,uLuz));
  if(mat==1){ float ed=-dot(m,v)/t+(vn((uCabeca0*vec4(p0,1)).xyz*5.)-.5)*.14; col=mix(C(13,11,17),col,smoothstep(.20,.22,ed)); }
  A=vec4(col,2*k.y); B=vec4(dot(m,uDir),dot(m,uCima),float(mat),t); }`;

export const smokeV = base + view + `in vec3 position; in vec4 aBola; out vec3 w,n; void main(){ n=position; w=aBola.xyz+position*aBola.w; gl_Position=naTela(w); }`;
export const smokeF = base + view + `in vec3 w,n; layout(location=0) out vec4 A; layout(location=1) out vec4 B; void main(){ vec3 m=normalize(n); float brush=vn(w*vec3(4.2,6.5,4.2))*.68+vn(w*vec3(11,17,11)+5.)*.32; A=vec4(mix(C(196,202,214),C(250,249,246),smoothstep(.20,.30,dot(m,uLuz)*.5+.5+(brush-.5)*.2)),0); B=vec4(dot(m,uDir),dot(m,uCima),9,length(w-uRo)); }`;

export const fullV = `precision highp float; in vec3 position; void main(){ gl_Position=vec4(position.xy,.9999,1); }`;
/// Nothing, and the shadow on the floor.
export const floorF = base + view + `uniform vec3 uChao; layout(location=0) out vec4 A; layout(location=1) out vec4 B;
void main(){ vec2 xy=(gl_FragCoord.xy-uTam.xy*.5)/uTam.z+uLado; vec3 rd=normalize(vec3(0,2.5,0)+uDir*xy.x+uCima*xy.y-uRo); float s=0.; if(rd.y<0.&&uChao.x>0.){ vec3 q=uRo+rd*((.02-uRo.y)/rd.y); if(length((q.xz-uChao.yz)/(vec2(1.15,1.05)*uChao.x))+(vn(q*3.)-.5)*.25<1.) s=1.; } A=vec4(s,0,0,0); B=vec4(0,0,0,50); }`;

/// Hairs: only a mark over whatever is not in front of them.
export const hairV = base + view + `in vec3 position; in vec4 aA,aB; flat out vec2 a,b; flat out vec4 r;
vec3 px(vec4 q,out float t){ vec4 c=naTela(q.xyz); t=length(q.xyz-uRo); return vec3((c.xy/c.w*.5+.5)*uTam.xy,max(.35,q.w*uTam.z*13./c.w)); }
void main(){ float t0,t1; vec3 i=px(aA,t0),j=px(aB,t1); a=i.xy; b=j.xy; r=vec4(i.z,j.z,t0,t1); vec2 d=b-a; float l=length(d); d=l>1e-4?d/l:vec2(1,0); float m=max(i.z,j.z)+1.; vec2 q=(position.x>0.?b+d*m:a-d*m)+vec2(-d.y,d.x)*position.y*m; gl_Position=vec4(q/uTam.xy*2.-1.,0,1); }`;
export const hairF = base + `flat in vec2 a,b; flat in vec4 r; uniform sampler2D uB; out vec4 o; void main(){ vec2 ba=b-a,pa=gl_FragCoord.xy-a; float q=sat(dot(pa,ba)/max(dot(ba,ba),1e-4)); if(length(pa-ba*q)>=mix(r.x,r.y,q)||mix(r.z,r.w,q)>=texelFetch(uB,ivec2(gl_FragCoord.xy),0).w+.012) discard; o=vec4(1); }`;

/// The pen. The floor's shadow is a soft grey one, for there is no paper under it.
export const inkF = base + `uniform sampler2D uA,uB,uF; uniform vec4 uPena,uJeito; out vec4 o;   // pen pixel, line width | seed, wobble, looseness
vec2 drift(vec2 f,float sd,float k,float a){ return (vec2(vn(vec3(f*.045+k,sd*3.7)),vn(vec3(f*.045+40.+k,sd*3.7)))-.5)*a+(vec2(vn(vec3(f*.16+k,sd*3.7+9.)),vn(vec3(f*.16+40.+k,sd*3.7+9.)))-.5)*a*.35; }
ivec2 sz; ivec2 at(vec2 v){ return clamp(ivec2(floor(gl_FragCoord.xy)+v*uPena.x),ivec2(0),sz-1); }
float edge(ivec2 q,float w){ vec4 b=texelFetch(uB,q,0); for(int i=0;i<16;i++){ float an=float(i)*3.14159/16.; vec2 d=vec2(cos(an),sin(an)); ivec2 k=ivec2(round(d*w)); vec4 p=texelFetch(uB,clamp(q+k,ivec2(0),sz-1),0),m=texelFetch(uB,clamp(q-k,ivec2(0),sz-1),0); if(abs(p.w+m.w-2.*b.w)>.13) return 1.;
    if(p.w<40.&&m.w<40.&&b.w<40.){ if(p.z!=b.z||m.z!=b.z) return 1.; if(dot(p.xy-m.xy,d)<-.62) return 1.; } } return 0.; }
void main(){ sz=textureSize(uB,0); vec2 f=floor(gl_FragCoord.xy)/uPena.x; float sd=uJeito.x,wb=uJeito.y,loose=uJeito.z; ivec2 q=at(drift(f,sd,0.,wb)),qc=at(drift(f*.55,0.,90.,13.*loose)+vec2(-2.6,1.8)*loose);
  vec4 a=texelFetch(uA,qc,0),b=texelFetch(uB,qc,0); float w=uPena.y*(.42+vn(vec3(f*.035,3.+sd*2.1))),ink=edge(q,w); if(texelFetch(uF,q,0).r>.5) ink=1.;
  if(loose>0.&&ink<.5&&vn(vec3(f*.018,sd*.9+30.))>1.-.50*min(loose,1.6)) ink=edge(at(drift(f,sd+5.3,17.,wb*2.)+vec2(.8,.8)),uPena.y*.34);
  bool bg=b.w>40.; float s=bg?.13*texelFetch(uA,q,0).r*step(40.,texelFetch(uB,q,0).w):1.; if(ink>.5) o=vec4(C(12,14,17),1); else o=vec4((bg?vec3(0):a.rgb)*s,s); }`;
/// The finished picture, made smaller: that smooths the edges.
export const smallF = `precision highp float; uniform sampler2D uO; uniform vec2 uTela; out vec4 o; void main(){ o=texture(uO,gl_FragCoord.xy/uTela); }`;
