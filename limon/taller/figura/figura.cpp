// Modela a la persona del sillón y saca, para cada punto, su color sin luz, hacia dónde mira y dónde está.
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <thread>
#include <atomic>
#include <algorithm>
#include <string>
using namespace std;typedef float F;
struct V{F x,y,z;};
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V operator*(V a,F k){return{a.x*k,a.y*k,a.z*k};}static inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline F len(V a){return sqrtf(dot(a,a));}static inline V nor(V a){return a*(1/len(a));}
static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline F cl(F v,F a,F b){return v<a?a:v>b?b:v;}static inline F mix(F a,F b,F t){return a+(b-a)*t;}static inline V mix(V a,V b,F t){return a+(b-a)*t;}
static inline F ss(F a,F b,F v){F t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline F smin(F a,F b,F k){F h=max(k-fabsf(a-b),0.f)/k;return min(a,b)-h*h*k*.25f;}static inline F smax(F a,F b,F k){return-smin(-a,-b,k);}
static F azar3(int x,int y,int z){unsigned n=x*374761393u+y*668265263u+z*2147483647u;n=(n^(n>>13))*1274126177u;return((n^(n>>16))&0xffffff)/16777215.f;}
static F ruido(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);F a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
  auto h=[&](int i,int j,int k){return azar3(x+i,y+j,z+k);};return mix(mix(mix(h(0,0,0),h(1,0,0),a),mix(h(0,1,0),h(1,1,0),a),b),mix(mix(h(0,0,1),h(1,0,1),a),mix(h(0,1,1),h(1,1,1),a),b),c);}
// marcos
struct M{V o,x,y,z;V in(V p)const{p=p-o;return{dot(p,x),dot(p,y),dot(p,z)};}V out(V p)const{return o+x*p.x+y*p.y+z*p.z;}};
static M marco(V o,F yaw,F pit,F rol){// y arriba, z hacia delante
  F a=yaw*.0174533f,b=pit*.0174533f,c=rol*.0174533f;auto R=[&](V v){V q={v.x*cosf(c)-v.y*sinf(c),v.x*sinf(c)+v.y*cosf(c),v.z};q={q.x,q.y*cosf(b)-q.z*sinf(b),q.y*sinf(b)+q.z*cosf(b)};return V{q.x*cosf(a)+q.z*sinf(a),q.y,-q.x*sinf(a)+q.z*cosf(a)};};
  return{o,R({1,0,0}),R({0,1,0}),R({0,0,1})};}
static inline F elip(V p,V r){V a={p.x/r.x,p.y/r.y,p.z/r.z},b={a.x/r.x,a.y/r.y,a.z/r.z};F k=len(a);return k*(k-1)/max(len(b),1e-6f);}
static inline F caja(V p,V b,F r){V q={fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r};return len({max(q.x,0.f),max(q.y,0.f),max(q.z,0.f)})+min(max(q.x,max(q.y,q.z)),0.f)-r;}
static inline F cono(V p,V a,V b,F ra,F rb){V ab=b-a;F h=cl(dot(p-a,ab)/dot(ab,ab),0,1);return len(p-a-ab*h)-mix(ra,rb,h);}
struct S{F d;int m;F u;};// distancia, materia, dato
enum{PARED,SUELO,SILLON,MADERA,CAMISA,PANTALON,PIEL,PELO,ZAPATO,PIE_};
static M G,CAB,MI,MD;// grupo, cabeza, manos
#include "cuerpo.h"
static const V CAMINO={0,0,0};
struct Cam{V o,a,d,u;F al,as;};
int main(int c,char**v){// figura persona W H salida  |  figura volumen salida
  string modo=v[1];G=marco({0,0,0},-24,0,0);prepara();
  if(modo=="volumen"){// distancia a la figura en una rejilla de 2,5 cm: la página la usa para las sombras
    const int X=64,Y=60,Z=76,C=8;vector<unsigned char>o(X*C*Y*((Z+C-1)/C),0);
    for(int k=0;k<Z;k++)for(int j=0;j<Y;j++)for(int i=0;i<X;i++){F d=escena({-.80f+.025f*(i+.5f),.025f*(j+.5f),-.75f+.025f*(k+.5f)}).d;o[((k/C)*Y+j)*X*C+(k%C)*X+i]=(unsigned char)(cl((d+.10f)/.45f,0,1)*255+.5f);}
    FILE*f=fopen(v[2],"wb");fprintf(f,"P5\n%d %d\n255\n",X*C,Y*((Z+C-1)/C));fwrite(o.data(),1,o.size(),f);fclose(f);return 0;}
  int W=atoi(v[2]),H=atoi(v[3]);V co={0,2.5f,5.8f},mi={0,.62f,-.2f};F x0=-.135f,x1=.155f,y0=-.19f,y1=.15f;if(c>8){x0=atof(v[5]);x1=atof(v[6]);y0=atof(v[7]);y1=atof(v[8]);}
  V a=nor(mi-co),d=nor(cross(a,{0,1,0})),u=cross(d,a);vector<float>out((size_t)W*H*11);atomic<int>fila(0);
  auto trab=[&]{for(int j;(j=fila++)<H;)for(int i=0;i<W;i++){V r=a+d*mix(x0,x1,(i+.5f)/W)+u*mix(y1,y0,(j+.5f)/H);F t=3.;S s{1,0,0};int m=PARED;
      F tf=min(-co.y/r.y,8.f);bool hit=false;for(int k=0;k<260&&t<tf;k++){s=escena(co+r*t);if(s.m>=0&&s.d<.0006f){hit=true;break;}t+=max(s.d*.7f,.0005f);}
      V p=co+r*t,n={0,1,0},al={0,0,0};F ao=1;if(hit){m=s.m;F e=.0012f;auto f=[&](V q){return escena(q).d;};n=nor({f(p+V{e,0,0})-f(p-V{e,0,0}),f(p+V{0,e,0})-f(p-V{0,e,0}),f(p+V{0,0,e})-f(p-V{0,0,e})});al=color(m,p,n,s.u);
        F q=1;ao=0;for(int k=1;k<=5;k++){F h=.02f*k*k*.5f+.01f;S z=escena(p+n*h);if(z.m>=0)ao+=max(h-z.d,0.f)*q;q*=.62f;}ao=cl(1-ao*4.2f,0,1);}
      float*O=&out[((size_t)j*W+i)*11];F z[11]={(F)m,al.x,al.y,al.z,n.x,n.y,n.z,p.x,p.y,p.z,ao};for(int k=0;k<11;k++)O[k]=z[k];}};
  vector<thread>T;for(int i=0;i<4;i++)T.emplace_back(trab);for(auto&x:T)x.join();
  FILE*f=fopen(v[4],"wb");fwrite(out.data(),4,out.size(),f);fclose(f);}
