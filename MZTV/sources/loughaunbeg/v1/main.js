import * as T from 'three';
// World: x = ITM easting - 506200, z = -(ITM northing - 721400), y = metres above Ordnance Datum Malin.
const $=i=>document.getElementById(i),msg=t=>$('msg').textContent=t;
const HERO={x:-800,z:-480,w:1650,h:960},WIDE={x:-2100,z:-4500,w:4500,h:6800},FAR={x:-34200,z:-7600,s:90};
const phone=Math.min(innerWidth,innerHeight)<700;
const cv=$('c'),R=new T.WebGLRenderer({canvas:cv,antialias:true,logarithmicDepthBuffer:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,phone?1.5:1.75));R.outputColorSpace=T.LinearSRGBColorSpace;R.sortObjects=true;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.12,70000);cam.rotation.order='YXZ';
const json=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()});
async function heights(u,lo,hi){
  const b=await fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.blob()});
  const im=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'});
  const c=new OffscreenCanvas(im.width,im.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
  const p=g.getImageData(0,0,im.width,im.height).data,n=im.width*im.height,h=new Float32Array(n),x=new Uint16Array(n*2);
  for(let i=0;i<n;i++){h[i]=lo+(p[i*4]*256+p[i*4+1])/65535*(hi-lo);x[i*2]=T.DataUtils.toHalfFloat(h[i]);x[i*2+1]=T.DataUtils.toHalfFloat(p[i*4+2]/255)}
  const t=new T.DataTexture(x,im.width,im.height,T.RGFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
  return{h,w:im.width,H:im.height,t};
}
async function photo(u,half){
  const b=await fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.blob()});let im=await createImageBitmap(b);
  if(half)im=await createImageBitmap(b,{resizeWidth:im.width>>1,resizeHeight:im.height>>1,resizeQuality:'high'});
  const t=new T.Texture(im);t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t;
}
const U={time:{value:0},tide:{value:0},wetTo:{value:2.2},eye:{value:new T.Vector3()},sun:{value:new T.Vector3(.42,.62,.66).normalize()},hH:{value:null},wH:{value:null},wC:{value:null},p0:{value:null},p1:{value:null},p2:{value:null},p3:{value:null},fC:{value:null}};
const COMMON=`
precision highp float;precision highp sampler2D;
uniform float time,tide,wetTo;uniform vec3 eye,sun;uniform sampler2D hH,wH,wC;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
bool inHero(vec2 p){return p.x>-799.&&p.x<849.&&p.y>-479.&&p.y<479.;}
float ground(vec2 p){if(inHero(p))return texture(hH,(p-vec2(-800.,-480.))/vec2(1650.,960.)).r;
 vec2 u=(p-vec2(-2100.,-4500.))/vec2(4500.,6800.);if(u.x>.001&&u.x<.999&&u.y>.001&&u.y<.999)return texture(wH,u).r;return -30.;}
float drop(vec2 p){vec2 d=p-eye.xz;return dot(d,d)/14.8e6;}
vec3 lin(vec3 c){return c*c*(c*.305+.682)+c*.0125;}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.50,.60,.67),vec3(.095,.23,.45),pow(y,.45));
 float s=max(dot(d,sun),0.);c+=vec3(1.,.86,.62)*(.10*pow(s,6.)+.35*pow(s,60.));
 if(d.y>.005){vec2 q=d.xz/(d.y+.09)*1.1+vec2(time*.002,0.);float n=fbm(q*1.3)+.35*fbm(q*4.1);float k=smoothstep(.62,1.02,n)*smoothstep(.0,.16,d.y);c=mix(c,mix(vec3(.80,.82,.83),vec3(.40,.45,.50),smoothstep(.75,1.2,n)),k*.85);}
 return c;}
vec3 hazeCol(vec3 d){return mix(vec3(.46,.56,.63),sky(normalize(vec3(d.x,.03,d.z))),.4);}
vec3 haze(vec3 c,vec3 w){vec3 v=w-eye;float d=length(v);return mix(c,hazeCol(v/d),1.-exp(-d/30000.));}
vec3 grade(vec3 c){c*=.93;c=c*(1.+c*.12)/(1.+c*.30);c=mix(c,c*c*(3.-2.*c),.18);return pow(clamp(c,0.,1.),vec3(1./2.2));}
`;
const own=s=>s.replace(/#include <logdepthbuf_(vertex|fragment)>/g,m=>'\n'+m+'\n');
const mat=(v,f,o={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{...U,...(o.u||{})},vertexShader:'#include <common>\n#include <logdepthbuf_pars_vertex>\n'+COMMON+own(v),fragmentShader:'#include <common>\n#include <logdepthbuf_pars_fragment>\nout vec4 outC;\n'+COMMON+own(f),...(o.p||{})});
const END='#include <logdepthbuf_vertex>';
// ---------- ground
function patch(n){const m=n+3,p=[],id=[];for(let j=0;j<m;j++)for(let i=0;i<m;i++){const s=(i==0||j==0||i==m-1||j==m-1)?1:0;p.push(Math.min(Math.max(i-1,0),n)/n,s,Math.min(Math.max(j-1,0),n)/n)}
 for(let j=0;j<m-1;j++)for(let i=0;i<m-1;i++){const a=j*m+i;id.push(a,a+m,a+1,a+1,a+m,a+m+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);return g}
const TV=`uniform vec4 box;out vec3 w;void main(){vec2 p=box.xy+position.xz*box.zw;float y=SRC;w=vec3(p.x,y,p.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(p.x,y-drop(p)-position.y*box.z*.03,p.y,1.);${END}}`;
const LIT=`
vec3 surf(vec3 alb,vec3 n,vec3 w,float rel){float l=max(dot(n,sun),0.),f=sun.y;float s=mix(1.,(.38+l*.95)/(.38+f*.95),rel);return alb*s*vec3(1.16,1.12,1.04);}
float wetness(vec3 w){return smoothstep(.12,-.05,w.y-max(tide,min(wetTo,tide+.9)))*.9;}
`;
const heroF=`uniform sampler2D p0,p1,p2,p3;in vec3 w;`+LIT+`
void main(){#include <logdepthbuf_fragment>
 vec2 u=(w.xz-vec2(-800.,-480.))/vec2(1650.,960.);vec2 q=u*2.,dx=dFdx(q),dy=dFdy(q);ivec2 k=ivec2(clamp(floor(q),0.,1.));vec2 t=clamp(q-vec2(k),.0004,.9996);
 vec3 c=k.y==0?(k.x==0?textureGrad(p0,t,dx,dy).rgb:textureGrad(p1,t,dx,dy).rgb):(k.x==0?textureGrad(p2,t,dx,dy).rgb:textureGrad(p3,t,dx,dy).rgb);
 c=lin(c);float e=.8;vec2 a=w.xz;float d=length(w-eye);
 vec3 n=normalize(vec3(ground(a-vec2(e,0))-ground(a+vec2(e,0)),2.*e,ground(a-vec2(0,e))-ground(a+vec2(0,e))));
 float steep=1.-n.y,lum=dot(c,vec3(.3,.6,.1)),rock=smoothstep(.02,.16,steep)*smoothstep(4.5,3.,w.y);
 float near=exp(-d/38.),g1=vn(a*7.)*.5+vn(a*19.)*.3+vn(a*53.)*.2,g2=vn(a*2.1)*.6+vn(a*5.3)*.4;
 float amp=mix(.16,.75,max(rock,smoothstep(.02,.0,c.g-c.r*1.02)*0.+step(3.4,w.y)*.5));
 c*=1.+near*amp*(g1-.5)*1.7+exp(-d/160.)*rock*(g2-.5)*.8;
 n=normalize(n+near*amp*.6*vec3(vn(a*11.)-.5,0.,vn(a*11.+7.)-.5));
 float wt=wetness(w)*step(w.y,3.);c*=mix(1.,.62,wt);c=surf(c,n,w,.75);
 vec3 v=normalize(eye-w);float fr=pow(1.-max(dot(n,v),0.),5.);c+=wt*(1.-rock*.6)*(.02+.5*fr)*sky(reflect(-v,n))*.8;
 outC=vec4(grade(haze(c,w)),1.);}`;
const wideF=`in vec3 w;`+LIT+`
void main(){#include <logdepthbuf_fragment>
 if(inHero(w.xz))discard;vec2 u=(w.xz-vec2(-2100.,-4500.))/vec2(4500.,6800.);vec3 c=lin(texture(wC,u).rgb);float lake=smoothstep(.45,.6,texture(wH,u).g);
 vec2 a=w.xz;float e=10.,d=length(w-eye);vec3 n=normalize(vec3(ground(a-vec2(e,0))-ground(a+vec2(e,0)),2.*e,ground(a-vec2(0,e))-ground(a+vec2(0,e))));
 float near=exp(-d/60.),mid=exp(-d/420.);c*=1.+near*(vn(a*6.)*.5+vn(a*17.)*.5-.5)*1.1+mid*(fbm(a*.35)-.47)*.9;
 n=normalize(n+near*.45*vec3(vn(a*3.)-.5,0.,vn(a*3.+9.)-.5));c=surf(c,n,w,.8);
 vec3 v=normalize(eye-w);if(lake>.01){vec3 m=normalize(vec3(vn(a*1.3+time*.5)-.5,14.,vn(a*1.3+20.-time*.4)-.5));float fr=.03+.9*pow(1.-max(dot(m,v),0.),5.);c=mix(c,vec3(.012,.012,.010)+fr*sky(reflect(-v,m)),lake);}
 outC=vec4(grade(haze(c,w)),1.);}`;
const G={};const geo=n=>G[n]||(G[n]=patch(n));
const chunks=[];
function tiles(B,nx,nz,src,frag,lods){for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const sx=B.w/nx,sz=B.h/nz,x=B.x+i*sx,z=B.z+j*sz;const m=new T.Mesh(geo(lods[lods.length-1][1]),null);m.frustumCulled=false;m.userData={x:x+sx/2,z:z+sz/2,r:Math.max(sx,sz)*.71,lods,bb:new T.Box3(new T.Vector3(x,-40,z),new T.Vector3(x+sx,110,z+sz))};
  m.material=frag.clone();for(const k in U)m.material.uniforms[k]=U[k];m.material.uniforms.box={value:new T.Vector4(x,z,sx,sz)};scene.add(m);chunks.push(m)}}
// ---------- water
function ringGeo(){const N=phone?120:180,p=[0,0,0],id=[];let r=.6,k=0;const rs=[];while(r<62000){rs.push(r);r*=phone?1.075:1.055;}
 for(const q of rs)for(let i=0;i<N;i++){const a=i/N*Math.PI*2;p.push(Math.cos(a)*q,0,Math.sin(a)*q)}
 for(let i=0;i<N;i++)id.push(0,1+(i+1)%N,1+i);
 for(let j=0;j<rs.length-1;j++)for(let i=0;i<N;i++){const a=1+j*N+i,b=1+j*N+(i+1)%N;id.push(a,b,a+N,b,b+N,a+N)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);return g}
const WAVE=`
const vec4 W[6]=vec4[6](vec4(.10,-.99,21.,.13),vec4(-.25,-.97,13.,.085),vec4(.38,-.92,8.2,.05),vec4(-.5,-.86,5.1,.032),vec4(.62,-.78,3.1,.02),vec4(-.08,-1.,1.9,.012));
vec3 wave(vec2 p,float d,float r){float y=0.;vec2 g=vec2(0.);float k0=smoothstep(.0,3.,d);for(int i=0;i<6;i++){float k=6.283/W[i].z,om=sqrt(9.8*k*tanh(k*max(d,.3)));float a=W[i].w*k0*smoothstep(W[i].z*90.,W[i].z*12.,r);float f=dot(W[i].xy,p)*k-om*time+float(i)*1.7;y+=a*sin(f);g+=a*k*cos(f)*W[i].xy;}return vec3(y,g);}`;
const waterV=WAVE+`out vec3 w;out float dep;void main(){vec2 p=position.xz+eye.xz;float r=length(position.xz),d=tide-ground(p);dep=d;float y=tide+(d>0.?wave(p,d,r).x:0.);w=vec3(p.x,y,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(p.x,y-drop(p),p.y,1.);${END}}`;
const waterF=WAVE+`in vec3 w;in float dep;void main(){#include <logdepthbuf_fragment>
 vec2 p=w.xz;float gy=ground(p),d=tide-gy;if(gy>tide+.45)discard;float r=length(p-eye.xz);vec3 wv=wave(p,max(d,0.),r);vec2 g=wv.yz;
 float nr=exp(-r/70.),mr=exp(-r/900.);g+=(vec2(vn(p*2.3+time*vec2(.5,.9)),vn(p*2.3+vec2(17.,3.)-time*vec2(.7,.4)))-.5)*.13*mr+(vec2(vn(p*7.+time*1.1),vn(p*7.+31.-time*1.3))-.5)*.11*nr;
 g*=mix(.35,1.,smoothstep(0.,1.2,d));vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=normalize(eye-w);float c=max(dot(n,v),.02);
 float far=smoothstep(200.,9000.,r);float F=.02+.98*pow(1.-c,5.);F=mix(F,min(F,.42),far*.8+.1);
 vec3 rf=reflect(-v,n);rf.y=abs(rf.y)+.05*far;vec3 S=sky(normalize(rf));float gl=pow(max(dot(rf,sun),0.),mix(320.,60.,far))*mix(5.,1.2,far);
 float dd=max(d+wv.x*.5,0.),path=dd*(1.+.7/max(v.y,.25));float a=1.-exp(-path*.42);vec3 body=mix(vec3(.10,.20,.17),vec3(.016,.066,.088),1.-exp(-dd*.33));
 float swash=.07*sin(time*.75+vn(p*.08)*9.)+.05;float fo=0.;
 float line=exp(-pow((d-.05-swash)/.055,2.));float roll=pow(.5+.5*sin(8.5*sqrt(max(d,0.))+time*.95+vn(p*.045)*7.),14.)*smoothstep(1.5,.35,d)*smoothstep(.02,.15,d);
 float tx=smoothstep(.36,.72,vn(p*5.+time*.2)*.55+vn(p*14.)*.45);fo=clamp(line*.85+roll*.6,0.,1.)*mix(tx*.85,.45,smoothstep(20.,160.,r))*exp(-r/1400.);
 float A=1.-(1.-a)*(1.-F);vec3 col=body*a*(1.-F)+F*S+gl*vec3(1.,.9,.72)*.5*smoothstep(0.,.3,d);
 vec3 V=w-eye;float hz=1.-exp(-length(V)/30000.);col=mix(col,hazeCol(normalize(V)),hz*A);col=mix(col,vec3(.80,.83,.82),fo);A=mix(A,1.,fo);
 A*=smoothstep(-.02,.04,d+swash*.6+.02);if(A<.004)discard;outC=vec4(grade(col/max(A,.02)),A);}`;
// ---------- solids: buildings, rocks, turbines
const solidF=`in vec3 w,nn,co;in float wetK;`+LIT+`void main(){#include <logdepthbuf_fragment>
 vec3 n=normalize(nn);float d=length(w-eye);vec3 c=co*(1.+exp(-d/30.)*wetK*(vn(w.xz*9.+w.y*5.)*.6+vn(w.xy*23.+w.z*7.)*.4-.5)*1.1);float wt=wetK*wetness(w);c*=mix(1.,.6,wt);
 float l=max(dot(n,sun),0.);c*=.42+.18*n.y+l*.82;vec3 v=normalize(eye-w);c+=wt*.05*sky(reflect(-v,n));outC=vec4(grade(haze(c,w)),1.);}`;
const solidV=`in vec3 color;out vec3 w,nn,co;out float wetK;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;nn=mat3(modelMatrix)*normal;co=color;wetK=0.;q.y-=drop(q.xz);gl_Position=projectionMatrix*viewMatrix*q;${END}}`;
const rockV=`out vec3 w,nn,co;out float wetK;void main(){vec4 q=instanceMatrix*vec4(position,1.);w=q.xyz;nn=normalize(mat3(instanceMatrix)*normal);co=instanceColor;wetK=1.;q.y-=drop(q.xz);gl_Position=projectionMatrix*viewMatrix*q;${END}}`;
let _;const rnd=(s=>()=>(s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296))(77123);
const l1=c=>{c/=255;return c*c*(c*.305+.682)+c*.0125};
function rockGeo(q=2){const g=new T.IcosahedronGeometry(1,q),p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=.82+.22*Math.sin(v.x*3.1+1)*Math.sin(v.y*2.7+2)*Math.sin(v.z*3.3)+.14*Math.sin(v.x*7+v.z*6);v.multiplyScalar(k);v.y=Math.min(v.y,.72);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
// near ground cover that follows the viewer: grass, heather, stones
const coverV=`in vec2 cell;in float sd;out vec3 w,nn,co;out float wetK;uniform float SP,CNT;uniform int kind;
void main(){vec2 b=floor(eye.xz/SP)+cell;vec2 r=vec2(h1(b),h1(b+71.3));vec2 p=(b+r)*SP;float d=length(p-eye.xz),y=ground(p),R=SP*CNT*.5;
 float a=h1(b+5.1)*6.283,s=0.;vec3 q=position;vec3 ph=lin(texture(wC,(p-vec2(-2100.,-4500.))/vec2(4500.,6800.)).rgb);co=ph;wetK=0.;
 if(kind==0){float gr=ph.g-ph.r,bog=smoothstep(28.,40.,y);float ok=step(3.7,y)*step(texture(wH,(p-vec2(-2100.,-4500.))/vec2(4500.,6800.)).g,.3)*step(max(ph.r,ph.b*1.6),max(ph.g*1.02,bog*9.));s=ok*mix(.13,.34,bog*step(gr,.0)*h1(b+2.))*(.6+.8*h1(b+9.));
  float t=q.y;q.xz*=mix(1.,1.5,bog);q.x+=t*t*.35*(1.+.5*sin(time*1.7+p.x*.4+p.y*.3));co=mix(ph*.55,ph*vec3(1.35,1.32,1.12)+.004,t)*(.7+.6*h1(b+3.));}
 else{float e=2.5,av=.25*(ground(p+vec2(e,0))+ground(p-vec2(e,0))+ground(p+vec2(0,e))+ground(p-vec2(0,e)));float ro=abs(y-av)+.35*abs(ground(p+vec2(1.,0))-ground(p-vec2(1.,0)));s=step(y,3.1)*step(ph.g,ph.r*1.07)*smoothstep(.05,.16,ro)*mix(.05,.30,pow(h1(b+4.),3.));co=mix(ph,mix(vec3(.17,.155,.135),vec3(.30,.26,.22),h1(b+1.)),.6)*(.55+.7*h1(b+8.));wetK=1.;q*=vec3(1.,.62+.3*h1(b+6.),.75+.4*h1(b+7.));}
 s*=smoothstep(R,R*.72,d);float C=cos(a),S=sin(a);q.xz=mat2(C,S,-S,C)*q.xz;nn=normal;nn.xz=mat2(C,S,-S,C)*nn.xz;if(kind==0)nn=vec3(0,1,0);
 w=vec3(p.x,y,p.y)+q*s;gl_Position=s<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.);${END}}`;
function cover(kind,g,CNT,SP){const ig=new T.InstancedBufferGeometry();ig.index=g.index;for(const k of['position','normal'])ig.setAttribute(k,g.attributes[k]);const a=new Float32Array(CNT*CNT*2);let i=0;for(let y=0;y<CNT;y++)for(let x=0;x<CNT;x++){a[i++]=x-CNT/2;a[i++]=y-CNT/2}ig.setAttribute('cell',new T.InstancedBufferAttribute(a,2));ig.instanceCount=CNT*CNT;
 const m=new T.Mesh(ig,mat(coverV,solidF,{u:{SP:{value:SP},CNT:{value:CNT},kind:{value:kind}},p:{side:T.DoubleSide}}));m.frustumCulled=false;scene.add(m);return m}
function tuft(){const p=[],n=[];for(let k=0;k<7;k++){const a=k*.9+.3,l=.55+.45*((k*37%10)/10),r=.35*((k*13%7)/7),x=Math.cos(a*2.1)*r,z=Math.sin(a*2.1)*r,dx=Math.cos(a)*.07,dz=Math.sin(a)*.07;p.push(x-dx,0,z-dz,x+dx,0,z+dz,x+Math.cos(a*3)*.3,l,z+Math.sin(a*3)*.3);for(let i=0;i<3;i++)n.push(0,1,0)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g}
// ---------- tide, from published harmonic constants
let H;function tideAt(ms){const d=ms/864e5-10957.5,c=d/36525,r=Math.PI/180,D=((d+.5)%1)*360,s=218.3164477+481267.88123421*c,h=280.46646+36000.76983*c,p=83.3532465+4069.0137287*c,N=(125.04452-1934.136261*c)*r,cN=Math.cos(N),sN=Math.sin(N);
 const V={M2:2*D-2*s+2*h,S2:2*D,N2:2*D-3*s+2*h+p,K2:2*D+2*h,K1:D+h+90,O1:D-2*s+h-90},f={M2:1-.037*cN,N2:1-.037*cN,S2:1,K2:1.024+.286*cN,K1:1.006+.115*cN,O1:1.009+.187*cN},u={M2:-2.1*sN,N2:-2.1*sN,S2:0,K2:-17.7*sN,K1:-8.9*sN,O1:10.8*sN};
 let y=.045;for(const k in H)y+=f[k]*H[k][0]*Math.cos((V[k]+u[k]-H[k][1])*r);return y}
// ---------- viewer
let hero,wide;const smp=(A,B,x,z)=>{const u=Math.min(Math.max((x-B.x)/B.w*A.w-.5,0),A.w-1.001),v=Math.min(Math.max((z-B.z)/B.h*A.H-.5,0),A.H-1.001),i=u|0,j=v|0,f=u-i,g=v-j,h=A.h,k=j*A.w+i;return(h[k]*(1-f)+h[k+1]*f)*(1-g)+(h[k+A.w]*(1-f)+h[k+A.w+1]*f)*g};
const gy=(x,z)=>x>-799&&x<849&&z>-479&&z<479?smp(hero,HERO,x,z):smp(wide,WIDE,x,z);
const VIEWS=[['On the sand',-225,0,1.7,205,-3],['The rocks',-140,192,1.7,345,-5],['Slipway',686,17,1.7,132,-9],['From the sea',-330,420,5,18,-3],['The lake',60,-2990,1.8,158,-3],['Turf bog',-190,-3700,1.8,172,-4],['From the air',-250,1050,330,8,-20]];
let pos=new T.Vector3(),yaw=0,pitch=0,fly=0,mode='now',sim=Date.now(),man=0,cur=0;
function go(i){cur=i;zoom=1;size();const v=VIEWS[i];pos.set(v[1],0,v[2]);fly=v[3]>4?v[3]:0;yaw=-v[4]*Math.PI/180;pitch=v[5]*Math.PI/180;[...$('views').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));}
VIEWS.forEach((v,i)=>{const b=document.createElement('button');b.textContent=v[0];b.onclick=()=>go(i);$('views').append(b)});
const keys={};addEventListener('keydown',e=>{if(e.target.tagName!=='INPUT')keys[e.key.toLowerCase()]=1});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
let drag=null,zoom=1,pin=0;const pts=new Map(),setZoom=z=>{zoom=Math.max(1,Math.min(12,z));size()};cv.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.0015))},{passive:false});
cv.onpointerdown=e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);drag=[e.clientX,e.clientY];pin=0;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)setZoom(zoom*d/pin);pin=d;drag=null;return}if(!drag)return;const k=cam.fov*Math.PI/180/innerHeight;yaw+=(e.clientX-drag[0])*k;pitch=Math.max(-1.4,Math.min(1.2,pitch+(e.clientY-drag[1])*k));drag=[e.clientX,e.clientY]};cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);drag=null;pin=0};
const wb=$('walk');wb.onpointerdown=e=>{keys.w=1;wb.setPointerCapture(e.pointerId)};wb.onpointerup=wb.onpointercancel=()=>keys.w=0;wb.oncontextmenu=e=>e.preventDefault();
const setMode=m=>{mode=m;$('now').setAttribute('aria-pressed',m==='now');$('run').setAttribute('aria-pressed',m==='run')};
$('now').onclick=()=>setMode('now');$('run').onclick=()=>{sim=mode==='run'?sim:Date.now();setMode('run')};$('tide').oninput=e=>{man=+e.target.value;setMode('man')};
const fmt=new Intl.DateTimeFormat('en-IE',{timeZone:'Europe/Dublin',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false});
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;{const f=cam.aspect<1?68:58;cam.fov=2*Math.atan(Math.tan(f*Math.PI/360)/zoom)*180/Math.PI}cam.updateProjectionMatrix()}addEventListener('resize',size);
const fr=new T.Frustum(),pm=new T.Matrix4(),rot=[];let peak=2.2,lastTxt=0;
function frame(dt){U.time.value+=dt;
 const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),s=(keys.d?1:0)-(keys.a?1:0);if(keys.arrowleft)yaw+=dt*1.2;if(keys.arrowright)yaw-=dt*1.2;
 const sp=(fly?60:keys.shift?9:3.2)*dt,sy=Math.sin(yaw),cy=Math.cos(yaw),nx=pos.x+(-sy*f+cy*s)*sp,nz=pos.z+(-cy*f-sy*s)*sp;
 if(mode==='run')sim+=dt*1000*720;const t=mode==='man'?man:tideAt(mode==='run'?sim:Date.now());U.tide.value+=(t-U.tide.value)*(mode==='man'?Math.min(1,dt*6):1);
 const td=U.tide.value;if(nx>WIDE.x+30&&nx<WIDE.x+WIDE.w-30&&nz>WIDE.z+30&&nz<WIDE.z+WIDE.h-30&&(fly||gy(nx,nz)>td-1.15)){pos.x=nx;pos.z=nz}
 const g=gy(pos.x,pos.z),ey=fly?Math.max(g+3,fly):Math.max(g+1.7,td+.5);pos.y+=(ey-pos.y)*(Math.abs(ey-pos.y)>4?1:Math.min(1,dt*9));
 cam.position.copy(pos);cam.rotation.set(pitch,yaw,0);cam.updateMatrixWorld();U.eye.value.copy(pos);
 pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);
 for(const m of chunks){const u=m.userData;m.visible=fr.intersectsBox(u.bb);if(!m.visible)continue;const d=Math.max(0,Math.hypot(u.x-pos.x,u.z-pos.z)-u.r)+pos.y*.6;for(const[l,n]of u.lods)if(d<l){m.geometry=geo(n);break}}
 for(const o of rot)o.rotation.z-=dt*1.6;sea.position.y=0;
 lastTxt-=dt;if(lastTxt<=0){lastTxt=.2;const ms=mode==='run'?sim:Date.now();const up=tideAt(ms+3e5)>tideAt(ms);$('txt').textContent=mode==='man'?'Your tide':fmt.format(ms)+(up?', rising':', falling');$('hgt').textContent=(td<0?'−':'+')+Math.abs(td).toFixed(1)+' m';if(mode!=='man')$('tide').value=td}
 R.render(scene,cam)}
let sea;
try{
 let k=0;const N=11,tick=p=>p.then(v=>(msg('Loading the shore, '+Math.round(++k/N*100)+'%'),v));
 const big=!phone&&R.capabilities.maxTextureSize>=4096;
 const [a,b,far,q0,q1,q2,q3,wc,fc,bld,rk,hc]=await Promise.all([tick(heights('hero_h.png',-20,44)),tick(heights('wide_h.png',-60,150)),tick(heights('far_h.png',-30,400)),...['hero_00','hero_10','hero_01','hero_11'].map(n=>tick(photo(n+'.jpg',!big))),tick(photo('wide.jpg')),tick(photo('far.jpg')),tick(json('buildings.json')),tick(json('rocks.json')),json('tide.json')]);
 hero=a;wide=b;H=hc;U.hH.value=a.t;U.wH.value=b.t;U.wC.value=wc;U.p0.value=q0;U.p1.value=q1;U.p2.value=q2;U.p3.value=q3;U.fC.value=fc;msg('Raising the ground');
 tiles(HERO,15,10,0,mat(TV.replace('SRC','texture(hH,(p-vec2(-800.,-480.))/vec2(1650.,960.)).r'),heroF),[[phone?70:130,110],[phone?200:320,55],[800,22],[1e9,8]]);
 tiles(WIDE,9,14,0,mat(TV.replace('SRC','texture(wH,(p-vec2(-2100.,-4500.))/vec2(4500.,6800.)).r'),wideF),[[700,50],[2200,25],[1e9,10]]);
 {const w=far.w,h=far.H,p=new Float32Array(w*h*3),id=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i;p[n*3]=FAR.x+(i+.5)*90;p[n*3+1]=far.h[n];p[n*3+2]=FAR.z+(j+.5)*90}
  for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const n=j*w+i,x=p[n*3],z=p[n*3+2];if(x>-2010&&x<2220&&z>-4400&&z<2200)continue;if(Math.max(far.h[n],far.h[n+1],far.h[n+w],far.h[n+w+1])>.3)id.push(n,n+w,n+1,n+1,n+w,n+w+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();
  const m=new T.Mesh(g,mat(`out vec3 w,nn;void main(){w=position;nn=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position.x,position.y-drop(position.xz),position.z,1.);${END}}`,`uniform sampler2D fC;in vec3 w,nn;`+LIT+`void main(){#include <logdepthbuf_fragment>
   if(w.x>-2060.&&w.x<2360.&&w.z>-4460.&&w.z<2260.)discard;vec3 c=lin(texture(fC,(w.xz-vec2(-34200.,-7600.))/vec2(49950.,37980.)).rgb);outC=vec4(grade(haze(surf(c,normalize(nn),w,.9),w)),1.);}`));m.frustumCulled=false;scene.add(m)}
 {const P=[],C=[],Nn=[];const tri=(a,b,c,k)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)||1;for(const v of[a,b,c]){P.push(...v);C.push(...k);Nn.push(n[0]/l,n[1]/l,n[2]/l)}},quad=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k)};
  for(const[x,z,y,L,W,r,kind]of bld){const co=Math.cos(r),si=Math.sin(r),h=kind==0?2.9:kind==1?2.4:1.7,rf=kind==2?0:Math.min(W*.42,3.2),o=.98,wl=kind==0?[.62,.61,.57]:kind==1?[.36,.36,.34]:[.24,.24,.22],ro=kind==0?[.055,.06,.07]:[.10,.10,.10];
   const q=(u,v,e)=>[x+u*co+v*si,y+e,z-u*si+v*co],a=L/2*o,b=W/2*o;const A=q(-a,-b,-1.5),B=q(a,-b,-1.5),D=q(a,b,-1.5),E=q(-a,b,-1.5),A1=q(-a,-b,h),B1=q(a,-b,h),D1=q(a,b,h),E1=q(-a,b,h),R0=q(-a,0,h+rf),R1=q(a,0,h+rf);
   quad(A,A1,B1,B,wl);quad(D,D1,E1,E,wl);quad(B,B1,D1,D,wl);quad(E,E1,A1,A,wl);if(rf){tri(B1,R1,D1,wl);tri(E1,R0,A1,wl);quad(A1,R0,R1,B1,ro);quad(E1,D1,R1,R0,ro)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));const m=new T.Mesh(g,mat(solidV,solidF,{p:{side:T.DoubleSide}}));m.frustumCulled=false;scene.add(m)}
 {const m=new T.InstancedMesh(rockGeo(),null,rk.length),o=new T.Object3D(),c=new T.Color();rk.forEach((r,i)=>{o.position.set(r[0],r[2]-r[3]*.42,r[1]);o.rotation.set((rnd()-.5)*.5,rnd()*6.3,(rnd()-.5)*.5);o.scale.set(r[3]*(.75+rnd()*.5),r[3]*.75,r[3]*(.65+rnd()*.5));o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.setRGB(l1(r[4])*.55+.12,l1(r[5])*.55+.108,l1(r[6])*.55+.095))});m.material=mat(rockV,solidF);m.frustumCulled=false;scene.add(m)}
 cover(1,rockGeo(1),phone?90:130,phone?.55:.5);cover(0,tuft(),phone?120:190,phone?.32:.27);
 {const col=(g,k)=>{const a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3)a.set(k,i);g.setAttribute('color',new T.BufferAttribute(a,3));return g},mm=mat(solidV,solidF);for(const[e,n]of[[508483,724627],[508668,724587],[508690,724759]]){const x=e-506200,z=721400-n,y=gy(Math.min(x,2390),z);const t=new T.Mesh(col(new T.CylinderGeometry(1.1,1.9,45,12),[.7,.71,.71]),mm);t.position.set(x,y+22.5,z);const r=new T.Group();r.position.set(x,y+46,z+2.6);for(let i=0;i<3;i++){const b=new T.Mesh(col(new T.BoxGeometry(1.3,23,.3).translate(0,11.5,0),[.72,.73,.73]),mm);b.rotation.z=i*2.094;b.frustumCulled=false;r.add(b)}t.frustumCulled=false;scene.add(t,r);rot.push(r)}}
 sea=new T.Mesh(ringGeo(),mat(waterV,waterF,{p:{transparent:true,depthWrite:false,side:T.DoubleSide}}));sea.frustumCulled=false;sea.renderOrder=5;scene.add(sea);
 {const m=new T.Mesh(new T.SphereGeometry(1,32,20),mat(`out vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position*60000.+eye,1.);${END}}`,`in vec3 d;void main(){#include <logdepthbuf_fragment>
  vec3 v=normalize(d),c=sky(v);c=mix(hazeCol(v),c,smoothstep(-.005,.10,v.y));c+=vec3(1.,.92,.75)*smoothstep(.99985,.99996,dot(v,sun))*3.;outC=vec4(grade(c),1.);}`,{p:{side:T.BackSide}}));m.frustumCulled=false;scene.add(m)}
 size();go(0);setMode('now');U.tide.value=tideAt(Date.now());
 window.MZ={setZoom,frame,go,pos,U,gy,tideAt,tide(v){man=v;$('tide').value=v;setMode('man');U.tide.value=v},look(x,z,f,y,p){pos.set(x,0,z);fly=f;yaw=-y*Math.PI/180;pitch=p*Math.PI/180},R};
 if(!window.MZ_HOLD){let l=performance.now();R.setAnimationLoop(t=>{frame(Math.min(.1,Math.max(0,(t-l)/1000)));l=t})}
 $('load').remove();window.MZ_READY=1;
}catch(e){console.error(e);msg('This could not load. Reload the page to try again. '+e.message)}
