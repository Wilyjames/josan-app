// WILY · DER SATZLESER : ein kleiner Leser aus Schichten (wie BERT), 8-Bit-Gewichte, ein Satz auf einmal, ohne fremde Bibliothek.
//  clang --target=wasm32 -O3 [-msimd128] -nostdlib -Wl,--no-entry … ; Aufbau der Datei : siehe ausgeben.py
#ifdef __wasm_simd128__
#include <wasm_simd128.h>
#endif
typedef signed char i8; typedef short i16; typedef int i32; typedef unsigned u32;
extern unsigned char __heap_base; static u32 top;
#define EX(n) __attribute__((export_name(n)))
EX("platz") u32 platz(u32 n){ if(!top) top=((u32)&__heap_base+15)&~15u; u32 p=top; top=(top+n+15)&~15u; i32 f=(i32)((top+65535)>>16)-(i32)__builtin_wasm_memory_size(0); if(f>0&&__builtin_wasm_memory_grow(0,f)==(__SIZE_TYPE__)-1) return 0; return p; }
void*memcpy(void*d,const void*s,__SIZE_TYPE__ n){char*a=d;const char*b=s;while(n--)*a++=*b++;return d;} void*memset(void*d,int c,__SIZE_TYPE__ n){char*a=d;while(n--)*a++=c;return d;}
static float ex(float x){ if(x<-87)return 0; if(x>88)x=88; float t=x*1.44269504f; i32 k=(i32)(t+(t<0?-.5f:.5f)); float r=x-k*.693147181f; float p=1+r*(1+r*(.5f+r*(.166666667f+r*(.0416666667f+r*(.00833333333f+r*.00138888889f))))); union{i32 i;float f;}u; u.i=(k+127)<<23; return p*u.f; }
static float gelu(float x){ float a=__builtin_fabsf(x)*.707106781f,t=1/(1+.3275911f*a),e=1-(((((1.061405429f*t-1.453152027f)*t)+1.421413741f)*t-.284496736f)*t+.254829592f)*t*ex(-a*a); return .5f*x*(1+(x<0?-e:e)); }
typedef struct{float*s;i8*w;i32 r,c,b;}M;   // Zeilen r mit eigenem Maß, b : Spalten auf 16 aufgerundet
static i32 L,D,F,H,V,P,C; static M emb,pos,kl; static float *lnE,*klb; static struct{M q,k,v,o,f1,f2;float*bq,*bk,*bv,*bo,*b1,*b2,*n1,*n2;}S[12]; static unsigned char*z;
static void*nimm(u32 n){void*p=z;z+=(n+15)&~15u;return p;} static M mat(i32 r,i32 c){M m;m.r=r;m.c=c;m.b=(c+15)&~15;m.s=nimm(r*4);m.w=nimm(r*m.b);return m;}
#define N 64
static float *X,*Y,*Q,*K,*W,*Z2,*aus; static i16*A;
EX("lade") i32 lade(u32 p){ z=(unsigned char*)p; i32*h=nimm(32); if(h[0]!=0x31534c57)return 0; L=h[1];D=h[2];F=h[3];H=h[4];V=h[5];P=h[6];C=h[7]; if(L>12)return 0; emb=mat(V,D);pos=mat(P,D);lnE=nimm(D*8);
  for(i32 l=0;l<L;l++){S[l].q=mat(D,D);S[l].bq=nimm(D*4);S[l].k=mat(D,D);S[l].bk=nimm(D*4);S[l].v=mat(D,D);S[l].bv=nimm(D*4);S[l].o=mat(D,D);S[l].bo=nimm(D*4);S[l].n1=nimm(D*8);S[l].f1=mat(F,D);S[l].b1=nimm(F*4);S[l].f2=mat(D,F);S[l].b2=nimm(D*4);S[l].n2=nimm(D*8);}
  kl=mat(C,D);klb=nimm(C*4); X=(float*)platz(N*D*4);Y=(float*)platz(N*F*4);Q=(float*)platz(N*D*4);K=(float*)platz(N*D*4);W=(float*)platz(N*D*4);Z2=(float*)platz(N*D*4);aus=(float*)platz(C*4);A=(i16*)platz(N*(F>D?F:D)*2+64); return (i32)z-(i32)p; }
static inline i32 pkt(const i8*w,const i16*a,i32 n){
#ifdef __wasm_simd128__
  v128_t s=wasm_i32x4_splat(0),t=s; for(i32 i=0;i<n;i+=16){v128_t x=wasm_v128_load(w+i); s=wasm_i32x4_add(s,wasm_i32x4_dot_i16x8(wasm_i16x8_extend_low_i8x16(x),wasm_v128_load(a+i))); t=wasm_i32x4_add(t,wasm_i32x4_dot_i16x8(wasm_i16x8_extend_high_i8x16(x),wasm_v128_load(a+i+8)));} s=wasm_i32x4_add(s,t); return wasm_i32x4_extract_lane(s,0)+wasm_i32x4_extract_lane(s,1)+wasm_i32x4_extract_lane(s,2)+wasm_i32x4_extract_lane(s,3);
#else
  i32 s=0; for(i32 i=0;i<n;i+=4)s+=w[i]*a[i]+w[i+1]*a[i+1]+w[i+2]*a[i+2]+w[i+3]*a[i+3]; return s;
#endif
}
// y[t][r] = m · x[t] + b ; die Eingabe wird je Wort auf ±4095 gerundet
static void mal(M m,const float*b,const float*x,float*y,i32 n){ float sk[N]; for(i32 t=0;t<n;t++){const float*u=x+t*m.c;float g=1e-9f;for(i32 i=0;i<m.c;i++){float a=__builtin_fabsf(u[i]);if(a>g)g=a;}float f=4095/g;sk[t]=g/4095;i16*a=A+t*m.b;for(i32 i=0;i<m.c;i++){float v=u[i]*f;a[i]=(i16)(v<0?v-.5f:v+.5f);}for(i32 i=m.c;i<m.b;i++)a[i]=0;}
  for(i32 r=0;r<m.r;r++){const i8*w=m.w+r*m.b;float s=m.s[r],c=b?b[r]:0;for(i32 t=0;t<n;t++)y[t*m.r+r]=pkt(w,A+t*m.b,m.b)*s*sk[t]+c;} }
static void norm(float*x,const float*w,i32 n){ for(i32 t=0;t<n;t++){float*u=x+t*D,m=0,v=0;for(i32 i=0;i<D;i++)m+=u[i];m/=D;for(i32 i=0;i<D;i++){u[i]-=m;v+=u[i]*u[i];}v=1/__builtin_sqrtf(v/D+1e-12f);for(i32 i=0;i<D;i++)u[i]=u[i]*v*w[i]+w[D+i];} }
// ids : Wortstücke ; Ergebnis : Adresse der C Werte vor dem Softmax
EX("lies") u32 lies(u32 idp,i32 n){ i32*id=(i32*)idp; if(n>N)n=N; for(i32 t=0;t<n;t++){i8*a=emb.w+id[t]*emb.b,*b=pos.w+t*pos.b;float s=emb.s[id[t]],q=pos.s[t];for(i32 i=0;i<D;i++)X[t*D+i]=a[i]*s+b[i]*q;} norm(X,lnE,n); i32 hd=D/H; float sq=1/__builtin_sqrtf(hd);
  for(i32 l=0;l<L;l++){ mal(S[l].q,S[l].bq,X,Q,n);mal(S[l].k,S[l].bk,X,K,n);mal(S[l].v,S[l].bv,X,W,n); for(i32 i=0;i<n*D;i++)Z2[i]=0; for(i32 h=0;h<H;h++)for(i32 t=0;t<n;t++){float a[N],m=-1e9f,s=0;const float*q=Q+t*D+h*hd;for(i32 u=0;u<n;u++){const float*k=K+u*D+h*hd;float p=0;for(i32 i=0;i<hd;i++)p+=q[i]*k[i];a[u]=p*sq;if(a[u]>m)m=a[u];}for(i32 u=0;u<n;u++){a[u]=ex(a[u]-m);s+=a[u];}float*o=Z2+t*D+h*hd;for(i32 u=0;u<n;u++){float g=a[u]/s;const float*v=W+u*D+h*hd;for(i32 i=0;i<hd;i++)o[i]+=g*v[i];}}
    mal(S[l].o,S[l].bo,Z2,Q,n);for(i32 i=0;i<n*D;i++)X[i]+=Q[i];norm(X,S[l].n1,n); mal(S[l].f1,S[l].b1,X,Y,n);for(i32 i=0;i<n*F;i++)Y[i]=gelu(Y[i]);mal(S[l].f2,S[l].b2,Y,Q,n);for(i32 i=0;i<n*D;i++)X[i]+=Q[i];norm(X,S[l].n2,n); }
  for(i32 i=0;i<D;i++){float s=0;for(i32 t=0;t<n;t++)s+=X[t*D+i];Q[i]=s/n;} float g=0;for(i32 i=0;i<D;i++)g+=Q[i]*Q[i];g=20/__builtin_sqrtf(g+1e-12f);for(i32 i=0;i<D;i++)Q[i]*=g; mal(kl,klb,Q,aus,1); return (u32)aus; }
