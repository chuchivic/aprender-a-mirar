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
int main(int c,char**v){int W=atoi(v[1]),H=atoi(v[2]);string sal=v[3];V co={0,2.35f,4.6f},mi={.07f,.500f,.05f};F alto=.425f,yaw=-24;
  if(c>4){co={(F)atof(v[4]),(F)atof(v[5]),(F)atof(v[6])};mi={(F)atof(v[7]),(F)atof(v[8]),(F)atof(v[9])};alto=atof(v[10]);}if(c>11)yaw=atof(v[11]);
  G=marco({0,0,0},yaw,0,0);prepara();V a=nor(mi-co),d=nor(cross(a,{0,1,0})),u=cross(d,a);F as=(F)W/H;
  V L={-1.02f,1.42f,1.42f};if(c>14)L={(F)atof(v[12]),(F)atof(v[13]),(F)atof(v[14])};
  vector<float>out((size_t)W*H*11);atomic<int>fila(0);
  auto trab=[&]{for(int j;(j=fila++)<H;)for(int i=0;i<W;i++){V r=nor(a+d*(((i+.5f)/W-.5f)*alto*as)+u*((.5f-(j+.5f)/H)*alto));F t=2.;S s{1,0,0};
      F tp=r.z<0?(-1.05f-co.z)/r.z:1e5f,ts=r.y<0?-co.y/r.y:1e5f,tf=min(tp,ts);int m=tp<ts?PARED:SUELO;bool hit=false;
      for(int k=0;k<220&&t<min(tf,9.f);k++){s=escena(co+r*t);if(s.m>=0&&s.d<.0006f){hit=true;break;}t+=max(s.d*.7f,.0005f);}
      if(!hit)t=tf;V p=co+r*t,n;if(hit){m=s.m;F e=.0012f;auto f=[&](V q){return escena(q).d;};n=nor({f(p+V{e,0,0})-f(p-V{e,0,0}),f(p+V{0,e,0})-f(p-V{0,e,0}),f(p+V{0,0,e})-f(p-V{0,0,e})});}else n=m==PARED?V{0,0,1}:V{0,1,0};
      V al=color(m,p,n,s.u);F ao=0,q=1;for(int k=1;k<=5;k++){F h=.02f*k*k*.5f+.01f;S se=escena(p+n*h);if(se.m>=0)ao+=max(h-se.d,0.f)*q;q*=.62f;}ao=cl(1-ao*4.2f,0,1);
      V l=L-p;F D=len(l);l=l*(1/D);F so=1,tt=.02f;V o=p+n*.006f;for(int k=0;k<90&&tt<D;k++){S se=escena(o+l*tt);F h=se.d;int q2=se.m;if(q2>=0&&h<.0004f){so=0;break;}if(q2>=0)so=min(so,14*h/tt);tt+=cl(h,.006f,.2f);}so=so*so*(3-2*so);
      float*O=&out[((size_t)j*W+i)*11];F z[11]={(F)m,al.x,al.y,al.z,n.x,n.y,n.z,p.x,p.y,p.z,ao+floorf(so*100)*2};for(int k=0;k<11;k++)O[k]=z[k];}};
  vector<thread>T;for(int i=0;i<4;i++)T.emplace_back(trab);for(auto&x:T)x.join();
  FILE*f=fopen((sal+".g").c_str(),"wb");fwrite(out.data(),4,out.size(),f);fclose(f);
  // vista rápida
  f=fopen((sal+".ppm").c_str(),"wb");fprintf(f,"P6\n%d %d\n255\n",W,H);for(int i=0;i<W*H;i++){float*O=&out[(size_t)i*11];F so=floorf(O[10]/2)/100,ao=O[10]-floorf(O[10]/2)*2;V n={O[4],O[5],O[6]},p={O[7],O[8],O[9]},l=L-p;F D=len(l);l=l*(1/D);F k=max(dot(n,l),0.f)*so*5.2f/(D*D);
    V lu=V{1.25f,.95f,.62f}*k+V{.10f,.115f,.125f}*(ao*(.7f+.3f*n.y))+V{.10f,.05f,.02f}*(ao*max(-n.y*.5f+.5f,0.f));V al={O[1],O[2],O[3]};al=al*lu;F q[3]={al.x,al.y,al.z};for(F x:q){x=1-expf(-x*1.5f);fputc((int)(255*powf(cl(x,0,1),1/2.2f)),f);}}fclose(f);}
