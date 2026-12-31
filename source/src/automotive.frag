#version 300 es
precision highp float;
precision highp int;
centroid in vec4 vP, vB0, vB1;
centroid in vec3 vNorm;
flat in ivec2 vId;
layout(location = 0) out vec4 color;
layout(location = 1) out vec4 depth;
uniform vec3 uEye;
uniform vec4 uTop[10], uTint[10], uFeel[10];
uniform float uGlow[10],uPebble[10];
uniform vec3 uEnv[9];
#include studio
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float hash(vec3 p){
 p=fract(p*vec3(.1031,.11369,.13787));
 p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);
}
float band(float x,float a,float w){return 1.-smoothstep(a-w,a+w,abs(x));}
float cell(float x){return abs(fract(x+.5)-.5);}
vec3 ambient(vec3 n){
 vec3 q=n*n;
 return max(vec3(0.),uEnv[0]*.282095+.488603*(uEnv[1]*n.y+uEnv[2]*n.z+uEnv[3]*n.x)
 +1.092548*(uEnv[4]*n.x*n.y+uEnv[5]*n.y*n.z+uEnv[7]*n.x*n.z)
 +uEnv[6]*.315392*(3.*q.z-1.)+uEnv[8]*.546274*(q.x-q.y));
}
// Virtual photographic flags break up broad light sources into diffusers.
// The five studio lights and the room settings still supply all the radiance.
vec3 studioRay(vec3 p, vec3 r, float blur){
 float soft=max(blur,.002);
 float horizon=smoothstep(-.024-soft,.012+soft,r.y);
 vec3 ground=uGround*(.5+1.23*smoothstep(.0,.38,-r.y));
 if(r.y<-.001){
   float dist=-p.y/r.y;
   ground*=floorAt(p.xz+dist*r.xz,clamp(log2(1.0+dist*soft/uGridStep),0.,9.));
 }
 vec3 room=mix(uSide*.17,uAbove*1.25,smoothstep(-.02,.47,r.y));
 vec3 env=mix(ground,room,horizon);
 // Perimeter diffuser strips at two heights; narrow dark baffles after each strip.
 float dist=min((4.8-sign(r.x)*p.x)/max(.001,abs(r.x)),(6.1-sign(r.z)*p.z)/max(.001,abs(r.z)));
 vec3 hit=p+dist*r;
 float y=hit.y,wx=soft*dist+.012;
 float side=mix(hit.x,hit.z,smoothstep(4.65,4.8,abs(hit.x)));
 float strength=1.-smoothstep(.025,.176,soft);
 float wall=(.68*band(y-1.56,.071,wx)+.27*band(y-1.86,.024,wx)+1.62*band(y-3.1,.056,wx)+.47*band(y-3.53,.179,wx))*band(side,.94*5.,wx);
 float zbay=1.-band(cell((side+.23)/3.),.018,.01+wx*.16);
 float flange=band(y-.64,.14,wx);
 vec3 lightAvg=max(vec3(.0),uEnv[0]*.282095);
 float strip=band(y-3.82,.067,wx)*band(cell(side/2.92),.35,wx/2.92);
 float lampLine=3.75*band(y-2.44,.027,wx)*band(side,2.71,wx);
 float panels=band(y-3.38,.23,wx)*band(cell((side+.32)/2.61),.081,wx/2.61);
 env+=lightAvg*(wall*zbay+.23*flange+4.12*strip+lampLine+4.7*panels)*strength*vec3(.89,.967,1.08);
 for(int i=0;i<MOST;i++){
  if(i>=uLamps)break;
  vec4 c=uLampC[i];float q=dot(c.xyz,r);
  if(q<=.05)continue;
  vec3 d=p-uLook-c.xyz*c.w;
  float t=-dot(d,c.xyz)/q;
  if(t<=0.)continue;
  d+=r*t;
  vec4 a=uLampU[i],b=uLampW[i];
  float x=dot(d,a.xyz)/a.w,v=dot(d,b.xyz)/b.w;
  float feather=(soft*t+max(.01,uLampP[i].w*.12));
  float sx=feather/a.w,sy=feather/b.w;
  float lamp=band(x,1.,sx)*band(v,1.,sy);
  float mask=band(x,.956,sx)*band(v,.91,sy);
  float sheet=band(v-.81,.021,sy)+band(v+.81,.021,sy);
  float film=.014+.301*smoothstep(-.98,.4,v);
  float panel=max(sheet,film*band(v,.72,sy)*band(x,.97,sx));
  if(c.y>.96){
   float tile=band(cell(x*3.4),.409,sx*2.5);
   panel=1.09*tile*band(abs(v)-.506,.209,sy)+.12*panel;
  }
  vec3 L=uLampP[i].rgb;
  env+=L*lamp*mix(1.,.05+mask*(panel*1.72+.042),strength);
 }
 // Twin rows of the overhead soft boxes reflected in glass and clear coat.
 if(r.y>.025){
  float t=(4.05-p.y)/r.y;
  vec2 roof=p.xz+t*r.xz;
  float edge=.018+soft*t;
  float stripe=band(abs(roof.x)-1.38,.596,edge)*band(cell((roof.y+.33)/1.93),.304,edge/1.93)*band(roof.y,6.6,edge);
  float trace=band(abs(roof.x)-2.285,.021,edge)*band(roof.y,6.6,edge);
  float boxes=band(abs(roof.x)-3.38,.46,edge)*band(cell((roof.y-.1)/2.21),.329,edge/2.21)*band(roof.y,5.5,edge);
  float rim=band(abs(roof.x)-2.44,.049,edge)*band(roof.y,4.77,edge);
  env+=lightAvg*strength*(stripe*24.5+rim*1.38+trace*3.2+boxes*8.24)*vec3(.975,1.04,1.15)*smoothstep(.1,.38,r.y);
 }
 return max(vec3(.0),env);
}
float hexGrid(vec2 uv){
 const vec2 a=vec2(1.,1.73205);
 vec2 p=mod(uv,a)-.5*a,q=mod(uv+a*.5,a)-.5*a;
 vec2 d=abs(dot(p,p)<dot(q,q)?p:q);
 return max(d.x,dot(d,vec2(.5,.866025)));
}
void main(){
 vec3 p=vP.xyz,V=normalize(uEye-p);
 vec3 N=normalize(vNorm);
 if(dot(N,V)<0.)N=-N;
 vec2 uv=vB0.xy*(32767./2048.); float shade=vB0.z, detail=vB0.w, ao=vB1.x;
 int part=vId.x,id=vId.y;
 vec4 tint=uTint[id],settings=uFeel[id],top=uTop[id];
 float rough=settings.x,metal=tint.a;
 vec3 base=tint.rgb;
 float px=max(.00002,length(fwidth(p)));
 float dust=hash(floor(p*vec3(2301.,2034.,2188.)));
 float glow=uGlow[id];if(part==28)glow=0.;
 float spec=1.;
 float nv=sat(dot(N,V));
 if(part==9||part==15||part==30){spec=.09;shade*=.15;}
 if(part==18){
  float grid=hexGrid(uv);
  float a=clamp(fwidth(grid)*.83,.016,.19);
  float mask=smoothstep(.318-a,.389+a,grid);
  shade*=.054+.345*mask;
  spec*=.003+.31*mask;
  rough=.52;
  N=normalize(N+.17*vec3(.13,1.,-.2)*mask*(1.-smoothstep(.395,.44,grid)));
 }
 if(part==16||part==3){
  vec3 tire=vec3(abs(p.x)-.775,p.y-.373,abs(p.z)-1.3725);
  float rad=length(tire.yz);
  float angle=atan(tire.z,tire.y);
  float U=tire.x;
  if(part==16){
   float tread=cell(U/.048+.5)*.048;
   float repeat=cell(angle*11.45916+1.32*abs(U)+.084*floor(U/.05));
   float m=1.-smoothstep(.0025,.0049,tread);
   m=max(m,(1.-smoothstep(.038,.111,repeat))*smoothstep(.026,.085,abs(U)));
   float cuts=band(cell(angle*22.92+abs(U)*6.67),.015,.048);
   float notch=cuts*smoothstep(.067,.087,abs(U));
   m=max(m,notch);
   shade*=1.-.82*m;spec*=1.-.86*m;
   float sidewall=smoothstep(.051,.127,abs(U));
   shade*=1.-.18*sidewall;
   float ridge=cos(U*(6.283185/.048))*smoothstep(.001,.006,tread);
   N=normalize(N+.054*vec3(ridge*sign(p.x),.0,(dust-.5)*.55));
  }else{
   float letters=smoothstep(.307,.31,rad)*(1.-smoothstep(.324,.326,rad))*(1.-smoothstep(.47,.48,cell(angle*1.90986)));
   float ridge=band(cell(angle*56.),.31,.05);
   shade*=.98+.26*letters*ridge+.04*sin(rad*1660.);
   shade*=1.-.22*smoothstep(.327,.356,rad);
  }
  spec*=.47;
  shade*=.91+.17*dust;
 }
 if(part==4||part==26){
  float rim=min(min(uv.y,1.-uv.y),min(uv.x,1.-uv.x));
  shade*=.25+.75*smoothstep(.011,.043,rim);
  spec*=part==26?.252:.39;
  if(detail>.5){
   float grid=cell(uv.y*12.3);
   base+=vec3(.009,.005,.002)*(1.-smoothstep(.006,.019,grid));
  }
 }
 if(part==12||part==24||part==2||part==27){
  float bars=cell(uv.y*4.);
  float rib=.46+.53*smoothstep(.0,.13,bars);
  float led=band(uv.y-.43,.033,.023)+.41*band(uv.y-.749,.021,.008);
  shade*=rib*(.51+led*.9);
  spec*=.91;
  if(part==24)glow+=1.71;
  if(part==27)shade*=.68+.25*band(cell(uv.x*45.),.28,.12);
 }
 if(part==11||part==21||part==28){
  spec*=.8;
  float crenel=cell(uv.x*41.83);
  shade*=.76+.27*smoothstep(.028,.13,crenel);
 }
 if(part==1||part==22){spec*=.51;shade*=.94+.12*dust;}
 if(part==25){shade*=.65+.15*dust;spec*=.53;}
 if(part==31){spec*=.54;}
 if(part==6||part==7||part==13||part==19||part==29){spec*=1.12;}
 if(part==23){spec*=.93;metal=min(.62,metal);}
 if(part==10)spec*=.6;
 if(settings.y>.0001){
  vec3 grainPoint=floor(p*settings.z*vec3(6./settings.w,6.,6.));
  vec3 grain=vec3(hash(grainPoint),hash(grainPoint+17.),hash(grainPoint-19.))-.5;
  N=normalize(N+grain*settings.y*(1.-smoothstep(.0002,.005,px)));
 }
 // Curvature and distance increase the effective width of the reflection.
 float bend=min(.21,.189*(length(dFdx(N))+length(dFdy(N))));
 vec3 R=reflect(-V,N);
 vec3 irradiance=ambient(N);
 vec3 avg=max(vec3(.0),uEnv[0]*.282095);
 vec3 light=mix(irradiance,avg,.109);
 if(part==0||part==17||part==20){
  float sky=smoothstep(.27,1.59,p.y);
  float crown=smoothstep(.82,1.29,p.y);
  float shoulder=.959+.096*crown-.15*band(p.y-.676+.023*p.z,.148,.14);
  float reflected=.94+.06*smoothstep(-.2,.6,N.y);
  float mirror=length((abs(p.x)-.84)*vec3(7.,0.,0.)+vec3(0.,p.y-1.26,p.z-.712)*vec3(0.,5.1,4.2));
  float handle=min(length((p.yz-vec2(1.114,-.032))*vec2(18.,9.3)),length((p.yz-vec2(1.148,-1.06))*vec2(18.,9.3)));
  if(part==0){
   float form=smoothstep(.67,.8,abs(p.x));
   light*=1.-form*(.42*exp(-mirror*mirror)+.41*exp(-handle*handle));
   light*=1.-.39*smoothstep(2.045,2.22,p.z)*exp(-sq((p.y-.757)/.031));
   light*=1.-.29*smoothstep(2.08,2.3,-p.z)*exp(-sq((p.y-1.105)/.044));
  }
  light*=mix(vec3(.685,.655,.601),vec3(.981,1.027,1.02),sky)*shoulder*reflected;
  // Pearl base coat reflects the warm floor below, then a cooler white above the shoulder.
  float doors=smoothstep(.66,.89,abs(p.x))*(1.-smoothstep(1.61,2.12,abs(p.z)));
  float ledge=1.-smoothstep(.45,.595,p.y);
  float beam=band(p.y-1.028+.031*p.z,.012,.024);
  light*=1.+doors*(.19*ledge+.07*beam-.12*band(p.y-.88+.025*p.z,.29,.22));
  if(part==0){
    light*=1.-.15*smoothstep(2.0,2.18,p.z)*band(p.y-.85,.018,.037);
    light*=1.-.21*smoothstep(2.18,2.27,-p.z)*band(p.y-1.077,.026,.056);
  }
  light*=.68+.32*smoothstep(-.32,.09,N.y);
  float sidecast=.96+.053*sin(3.73*p.z+2.06*p.y)+.032*sin(9.4*p.z-2.7*p.y);
  light*=mix(1.,sidecast,abs(N.x));
 }
 if(part==3||part==16)light+=avg*.24;
 float horizon=smoothstep(.03,.79,p.y);
 float fall=mix(.414,1.,horizon);
 float F=pow(1.-nv,5.);
 vec3 fresnel=mix(vec3(.042),base,metal);
 fresnel=mix(fresnel,vec3(.88),F);
 vec3 radiance=studioRay(p,R,rough*rough*.38+bend);
 vec3 bounce=avg*vec3(.79,.82,.88)*(.2+.32*max(N.y,0.));
 vec3 refl=mix(radiance,bounce,smoothstep(.15,.81,rough));
 vec3 scatter=mix(base,vec3(.51)*mix(base,vec3(1.),.67),top.z*pow(1.-nv,2.5));
 vec3 colorD=scatter*(1.-metal)*light*shade*fall*(.20+.80*ao)*1.61;
 vec3 colorS=fresnel*refl*spec*shade*mix(.13,1.,ao)*(.49+.51*fall);
 if(top.x>.001){
  vec3 coat=studioRay(p,R,top.y*top.y*.29+bend);
  float strength=top.x*(.097+.56*F);
  colorS=mix(colorS,coat*spec*shade*ao,strength);
 }
 if(part==4||part==26){
   // Polarised laminated glass. Keep broad reflections subdued and small diffusers crisp.
   float l=dot(radiance,vec3(.23,.66,.11));
   colorS*=.194+.174*smoothstep(.47,2.,l)+3.01*smoothstep(3.41,8.,l);
   colorS*=(part==4 && detail<.5)?.54:1.;
   colorS+=vec3(.0025,.00267,.0053)*shade*mix(.4,1.,smoothstep(1.25,1.59,p.y));
   colorD*=.52;
 }
 if(part==12||part==24||part==27){
  float a=uv.x;
  float y=uv.y;
  float roll=band(y-.065,.029,.029)*(1.-smoothstep(.055,.58,y));
  float cut=band(y-.22,.048,.031)+.48*band(y-.71,.014,.022);
  float ribs=smoothstep(.16,.32,cell(a*53.));
  float segments=band(cell(a*4.6+.137),.277,.07);
  float edge=band(y,.027,.044)+band(y-1.,.015,.05);
  colorD*=.59+.54*cut+.05*ribs;
  colorS*=1.23;
  if(part==12){
    // Side light through the faceted ruby inner reflector under a smooth clear cover.
    vec3 reflected=studioRay(p,reflect(-V,normalize(N+vec3(0.,.92-.8*y,0.))),.013+bend);
    vec3 prismatic=base*vec3(1.,.41,.45)+vec3(.01,.0019,.003);
    colorS+=avg*prismatic*shade*(.88*cut*(.29+.73*segments)+.15*edge);
    colorS+=shade*roll*min(reflected,vec3(6.))*.31;
    colorS+=shade*band(y-.141,.009,.013)*avg*vec3(.38,.044,.09);
    colorS+=avg*band(y-.51,.063,.045)*prismatic*.42*ribs;
  }
  if(part==24)colorS+=avg*base*shade*.78*(.39+.61*segments);
 }
 if(part==29||part==7){
   colorS*=vec3(.94,.961,.944);
   colorS+=avg*shade*ao*.64*base*vec3(1.,1.,.95);
 }
 if(part==23)colorS+=avg*shade*ao*.064*base;
 if(part==13)colorS*=.49;
 if(part==21||part==11){
   float edge=band(uv.y-.374,.024,.021);
   float ripple=band(cell(uv.x*32.),.18,.12);
   float isLamp=smoothstep(.5,.59,abs(p.x))*smoothstep(.86,.94,p.y)*step(0.,p.z);
   colorS+=isLamp*(vec3(.009,.013,.024)*shade+vec3(.068,.073,.086)*edge*ripple*avg);
   colorS*=mix(.78,1.17,isLamp);
 }
 if(part==1||part==22)colorD*=.63;
 if(part==16||part==3)colorD*=.67;
 vec3 rgb=colorD*(1.-.37*F)+colorS+base*glow*shade;
 if(part==6||part==19){
  rgb+=.087*avg*ao*shade;
 }
 if(part==0||part==17||part==20){
  rgb+=avg*base*(.005+(.0038*dust))*ao;
 }
 rgb*=uPower;
 vec3 outp=vec3(develop(rgb.r,uToe),develop(rgb.g,uToe),develop(rgb.b,uToe));
 color=vec4(outp,1.);
 float z=vP.w*255.;
 depth=vec4(floor(z)/255.,1.,fract(z),1.);
}
