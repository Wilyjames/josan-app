// lern.c : le même apprentissage que kern.mjs (sacs de morceaux de mots -> classes), en C et en parallèle. gcc -O3 -march=native -ffast-math -fopenmp lern.c -o lern -lm
// lern eimer dim runden lr boost faeden [bits] [aus.bin]
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <omp.h>
#include <stdint.h>
typedef struct{int k,h,nur,nw,*w,nf[8],*f[8];float g;}S; static int R=3,NK,*art,*zn,**zw; static int *H[2],nH[2];
static int*lade(const char*p,long*n){FILE*f=fopen(p,"rb");fseek(f,0,2);long l=ftell(f);rewind(f);int*b=malloc(l);if(fread(b,1,l,f)!=l)exit(2);fclose(f);*n=l/4;return b;}
int main(int c,char**v){int E=atoi(v[1]),D=atoi(v[2]),RU=atoi(v[3]);float LR=atof(v[4]),BO=atof(v[5]);int T=atoi(v[6]),bits=c>7?atoi(v[7]):8;omp_set_num_threads(T);
 FILE*f=fopen("klassen.txt","r");char*z=malloc(1<<16);art=calloc(4096,4);zn=calloc(4096,4);zw=calloc(4096,8);while(fgets(z,1<<16,f)){char*t=strtok(z," \n");art[NK]=atoi(t);zw[NK]=malloc(400*4);while((t=strtok(0," \n")))zw[NK][zn[NK]++]=atoi(t);NK++;}
 for(int h=0;h<2;h++){H[h]=malloc(NK*4);for(int i=0;i<NK;i++)if(h?art[i]!=0:art[i]!=1)H[h][nH[h]++]=i;}
 long n;int*b=lade("daten.bin",&n);long N=0,cap=1<<20;S*X=malloc(cap*sizeof(S));for(long o=0;o<n;){if(N==cap)X=realloc(X,(cap*=2)*sizeof(S));S*s=X+N++;s->k=b[o];s->h=b[o+1];memcpy(&s->g,b+o+2,4);s->nur=b[o+3];s->nw=b[o+4];s->w=b+o+5;o+=5+2*s->nw;for(int r=0;r<R;r++)s->nf[r]=b[o++];for(int r=0;r<R;r++){s->f[r]=b+o;o+=s->nf[r];}}
 // Klassen dicht je Haus : A[haus] als zusammenhängende Matrix gibt Tempo ; hier eine Matrix, Zugriff über die Liste
 float*Em=malloc((long)E*D*4),*A=calloc((long)NK*D,4),*B=calloc(NK,4);srand48(7);for(long i=0;i<(long)E*D;i++)Em[i]=(drand48()-.5)/D;unsigned char*miss=calloc(N,1);long*I=malloc(N*8);for(long i=0;i<N;i++)I[i]=i;double t0=omp_get_wtime();
 for(int e=0;e<RU;e++){for(long i=N-1;i>0;i--){long j=drand48()*(i+1),t=I[i];I[i]=I[j];I[j]=t;}double su=0;long fal=0;
 #pragma omp parallel reduction(+:su,fal)
 {float*x=malloc(D*4),*g=malloc(D*4),*p=malloc(NK*4),*y=malloc(NK*4);unsigned se=omp_get_thread_num()*7919+e*31+1;
 #pragma omp for schedule(static,256)
 for(long q=0;q<N;q++){S*s=X+I[q];float lr=LR*(1-(double)(e*N+q)/((double)N*RU))*s->g*(BO>1&&miss[I[q]]?BO:1);int r=rand_r(&se)%R,nf=s->nf[r],*F=s->f[r];float m=powf(nf,-.75f);memset(x,0,D*4);memset(g,0,D*4);
  for(int i=0;i<nf;i++){float*o=Em+(long)((uint32_t)F[i]%(uint32_t)E)*D;for(int d=0;d<D;d++)x[d]+=o[d];}for(int d=0;d<D;d++)x[d]*=m;
  int h=s->h,K=nH[h],*L=H[h];float mx=-1e9;int best=0;for(int i=0;i<K;i++){float a=B[L[i]],*o=A+(long)L[i]*D;for(int d=0;d<D;d++)a+=o[d]*x[d];p[i]=a;if(a>mx){mx=a;best=L[i];}}float ss=0;for(int i=0;i<K;i++){p[i]=expf(p[i]-mx);ss+=p[i];}
  float gl=.05f/K;int Z=zn[s->k];memset(y,0,NK*4);if(!s->nur){float a=s->nw?.35f:1;for(int i=0;i<K;i++)y[L[i]]=a*gl;y[s->k]+=a*(1-.05f-(Z?.2f:0));for(int i=0;i<Z;i++)y[zw[s->k][i]]+=a*.2f/Z;for(int i=0;i<s->nw;i++){float w;memcpy(&w,s->w+2*i+1,4);y[s->w[2*i]]+=.65f*w;}}else for(int i=0;i<s->nw;i++){float w;memcpy(&w,s->w+2*i+1,4);y[s->w[2*i]]=w;}
  int ok=best==s->k;for(int i=0;i<Z&&!ok;i++)ok=zw[s->k][i]==best;miss[I[q]]=!ok;fal+=!ok;
  for(int i=0;i<K;i++){int k=L[i];float er=y[k]-p[i]/ss;if(k==s->k)su-=logf(p[i]/ss+1e-9f);if(er>-2e-5f&&er<2e-5f)continue;float*o=A+(long)k*D,hh=lr*er;for(int d=0;d<D;d++){g[d]+=er*o[d];o[d]+=hh*x[d];}B[k]+=hh*.1f;}
  float hh=lr*m;for(int i=0;i<nf;i++){float*o=Em+(long)((uint32_t)F[i]%(uint32_t)E)*D;for(int d=0;d<D;d++)o[d]+=hh*g[d];}}
 free(x);free(g);free(p);free(y);}
 if(e==RU-1||(e+1)%3==0)printf("  tour %d perte %.3f faux %.1f%% %.0fs\n",e+1,su/N,100.*fal/N,omp_get_wtime()-t0),fflush(stdout);}
 long np;int*P=lade("pruef.bin",&np);
 for(int qz=0;qz<2;qz++){if(qz){int M=(1<<(bits-1))-1;double q2=0;float mx=0;for(long i=0;i<(long)E*D;i++){q2+=Em[i]*Em[i];if(fabsf(Em[i])>mx)mx=fabsf(Em[i]);}float lim=(bits==8?12:3.2)*sqrt(q2/((double)E*D));if(lim>mx)lim=mx;float s=lim/M;for(long i=0;i<(long)E*D;i++){float r=roundf(Em[i]/s);Em[i]=s*(r>M?M:r<-M?-M:r);}for(int k=0;k<NK;k++){float m=1e-6;for(int d=0;d<D;d++)m=fmaxf(m,fabsf(A[(long)k*D+d]));m/=127;for(int d=0;d<D;d++)A[(long)k*D+d]=m*roundf(A[(long)k*D+d]/m);}}
 int a[4]={0},d3[4]={0},nn[4]={0},si[4]={0},sf[4]={0};float*x=malloc(D*4),*p=malloc(NK*4);for(long o=0;o<np;){int q=P[o++],h=P[o++],nz=P[o++],*Z=P+o;o+=nz;int nf=P[o++],*F=P+o;o+=nf;float m=powf(nf?nf:1,-.75f);memset(x,0,D*4);for(int i=0;i<nf;i++){float*w=Em+(long)((uint32_t)F[i]%(uint32_t)E)*D;for(int d=0;d<D;d++)x[d]+=w[d];}float ss=0,mx=-1e9;for(int i=0;i<NK;i++)p[i]=-1;for(int i=0;i<nH[h];i++){int k=H[h][i];float s=B[k];for(int d=0;d<D;d++)s+=A[(long)k*D+d]*x[d]*m;p[k]=s;if(s>mx)mx=s;}for(int i=0;i<nH[h];i++){int k=H[h][i];p[k]=expf(p[k]-mx);ss+=p[k];}
  float P2[4096];for(int k=0;k<NK;k++){P2[k]=p[k];if(p[k]>=0)for(int j=0;j<zn[k];j++)if(p[zw[k][j]]>0)P2[k]+=p[zw[k][j]];}
  int hit=-1;float s1=0;for(int t=0;t<3;t++){int bk=-1;float bv=-1;for(int k=0;k<NK;k++)if(P2[k]>bv||(P2[k]==bv&&bk>=0&&p[k]>p[bk])){bv=P2[k];bk=k;}if(bk<0)break;if(!t)s1=bv/ss;for(int j=0;j<nz;j++)if(Z[j]==bk&&hit<0)hit=t;P2[bk]=-2;for(int j=0;j<zn[bk];j++)P2[zw[bk][j]]=-2;}
  int Q[2]={q,3};for(int j=0;j<2;j++){int u=Q[j];nn[u]++;a[u]+=hit==0;d3[u]+=hit>=0;if(s1>=.9){si[u]++;sf[u]+=hit!=0;}}}
 const char*Nm[4]={"serie1","serie2","fragen","alles"};printf("%s E=%d D=%d R=%d lr=%.2f boost=%.1f %.2f MB |",qz?(bits==8?"int8 ":"int4 "):"float",E,D,RU,LR,BO,((double)E*D*bits/8+NK*D)*4/3/1e6);for(int u=0;u<4;u++)printf(" %s %.1f/%.1f",Nm[u],100.*a[u]/nn[u],100.*d3[u]/nn[u]);printf(" | ab 0.9: %.1f%% sûr, %.1f%% faux\n",100.*si[3]/nn[3],100.*sf[3]/si[3]);fflush(stdout);}
 return 0;}
