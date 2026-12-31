// Bake contact and cavity shading on the final tessellation. The scene still relights at runtime.
// c++ -O3 -std=c++17 -pthread occlusion.cpp -o occlusion
#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <thread>
#include <vector>
using namespace std;
struct Vec{
 float x,y,z;
 float operator[](int i)const{return i==0?x:i==1?y:z;}
 Vec operator+(Vec b)const{return {x+b.x,y+b.y,z+b.z};}
 Vec operator-(Vec b)const{return {x-b.x,y-b.y,z-b.z};}
 Vec operator*(float b)const{return {x*b,y*b,z*b};}
 Vec operator*(Vec b)const{return {x*b.x,y*b.y,z*b.z};}
 Vec cross(Vec b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 float dot(Vec b)const{return x*b.x+y*b.y+z*b.z;}
 Vec norm()const{return *this*(1.f/sqrtf(max(1e-18f,dot(*this))));}
};
Vec lower(Vec a,Vec b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
Vec upper(Vec a,Vec b){return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
struct Face{
 Vec a,e,f,mid;
 float hit(const Vec &o,const Vec &d,float t)const{
  Vec h=d.cross(f),s=o-a;
  float det=e.dot(h);
  if(fabsf(det)<1e-8f)return t;
  float id=1.f/det,u=id*s.dot(h);
  if(u<0||u>1)return t;
  Vec q=s.cross(e);
  float v=id*d.dot(q);
  if(v<0||v+u>1)return t;
  float z=id*f.dot(q);
  return z>.025f?min(t,z):t;
 }
};
constexpr float inf=1e9f;
struct Box {
 Vec lo={inf,inf,inf},hi={-inf,-inf,-inf};
 void add(Vec p){lo=lower(lo,p);hi=upper(hi,p);}
 void add(const Face &t){add(t.a);add(t.a+t.e);add(t.a+t.f);}
 void add(const Box&b){lo=lower(lo,b.lo);hi=upper(hi,b.hi);}
 float area()const{Vec e=hi-lo;return e.x*(e.y+e.z)+e.y*e.z;}
 float hit(const Vec &o,const Vec &rd,float t)const{
  Vec a=(lo-o)*rd,b=(hi-o)*rd,c=lower(a,b),d=upper(a,b);
  float enter=max(max(c.x,c.y),max(c.z,0.f)),exit=min(min(d.x,d.y),min(d.z,t));
  return enter<=exit?enter:inf;
 }
};
struct Node{
 Box bounds;
 int a,b;
};
vector<Node> nodes;
vector<Face> faces;
vector<Vec> v,n;
vector<uint8_t> ao;
int build(int a,int b){
 const int id=nodes.size();
 nodes.push_back({});
 Box box,centers;
 for(int i=a;i<b;i++){box.add(faces[i]);centers.add(faces[i].mid);}
 nodes[id].bounds=box;
 int count=b-a;
 if(count<=5){nodes[id].a=a;nodes[id].b=-b;return id;}
 constexpr int bins=12;
 float cost=inf,split=0;
 int axis=-1;
 for(int k=0;k<3;k++){
  float base=centers.lo[k],d=(centers.hi[k]-base)/bins;
  if(d<1e-6f)continue;
  Box spans[bins],l,r;
  int sizes[bins]={},nl=0,nr=0;
  for(int i=a;i<b;i++){
   int j=min(bins-1,max(0,int((faces[i].mid[k]-base)/d)));
   sizes[j]++;spans[j].add(faces[i]);
  }
  float score[bins]={};
  for(int i=0;i<bins-1;i++){
   int j=bins-1-i;
   l.add(spans[i]);r.add(spans[j]);
   nl+=sizes[i];nr+=sizes[j];
   score[i]+=l.area()*nl;score[j-1]+=r.area()*nr;
  }
  for(int i=0;i<bins-1;i++)if(score[i]<cost){axis=k;cost=score[i];split=base+d*(i+1);}
 }
 int m=a;
 if(axis>=0)m=partition(faces.begin()+a,faces.begin()+b,[&](const Face&f){return f.mid[axis]<split;})-faces.begin();
 if(m<=a||m>=b)m=(a+b)/2;
 int left=build(a,m),right=build(m,b);
 nodes[id].a=left;nodes[id].b=right;
 return id;
}
float trace(Vec org,Vec dir){
 Vec rd{1.f/(dir.x+1e-12f),1.f/(dir.y+1e-12f),1.f/(dir.z+1e-12f)};
 int todo[96]={0};int count=1;float nearest=675.f;
 while(count){
  auto &b=nodes[todo[--count]];
  if(b.b<0){
   for(int i=b.a;i<-b.b;i++)nearest=faces[i].hit(org,dir,nearest);
  }else{
   float d1=nodes[b.a].bounds.hit(org,rd,nearest),d2=nodes[b.b].bounds.hit(org,rd,nearest);
   if(d1<d2){
    if(d2<nearest)todo[count++]=b.b;
    if(d1<nearest)todo[count++]=b.a;
   }else{
    if(d1<nearest)todo[count++]=b.a;
    if(d2<nearest)todo[count++]=b.b;
   }
  }
 }
 return nearest;
}
int main(int argc,char **argv){
 if(argc<3)return 1;
 int samples=argc>3?max(1,atoi(argv[3])):64;
 FILE* in=fopen(argv[1],"rb");if(!in)return 1;
 uint32_t count=0,k=0;
 if(!fread(&count,4,1,in)||!fread(&k,4,1,in)||count>5000000||k>30000000||k%3)return 2;
 v.resize(count);n.resize(count);ao.resize(count);
 vector<uint32_t> indices(k);
 if(fread(v.data(),sizeof(Vec),count,in)!=count||fread(n.data(),sizeof(Vec),count,in)!=count||fread(indices.data(),4,k,in)!=k)return 3;
 fclose(in);
 for(unsigned i=0;i<k;i+=3){
  Vec a=v.at(indices[i]),b=v.at(indices[i+1]),c=v.at(indices[i+2]);
  Vec N=(b-a).cross(c-a);
  if(N.dot(N)<1e-9)continue;
  faces.push_back({a,b-a,c-a,(a+b+c)*(1.f/3)});
 }
 build(0,faces.size());
 vector<Vec> directions;
 for(int i=0;i<samples;i++){
  float r=sqrtf((i+.5f)/samples),phi=2.39996323f*i;
  directions.push_back({r*cosf(phi),r*sinf(phi),sqrtf(1-r*r)});
 }
 atomic<int> next{0};
 const auto worker=[&](){
  for(;;){
   int a=next.fetch_add(64);
   if(a>=int(count))break;
   for(int i=a;i<min(a+64,int(count));i++){
    Vec N=n[i],p=v[i]+N*.43f;
    Vec x=N.cross(fabs(N.y)>.9f?Vec{1,0,0}:Vec{0,1,0}).norm(),y=x.cross(N);
    float sum=0;
    for(auto d:directions){
     Vec ray=x*d.x+y*d.y+N*d.z;
     float t=trace(p,ray);
     if(t<674.f)sum+=(1.f-t/675.f)/(1.f+t/165.f);
    }
    ao[i]=uint8_t(255.f*max(.05f,1.f-sum/samples)+.5f);
   }
  }
 };
 vector<thread> pool;
 for(unsigned i=0;i<min(10u,max(2u,thread::hardware_concurrency()));i++)pool.emplace_back(worker);
 for(auto &t:pool)t.join();
 FILE*out=fopen(argv[2],"wb");if(!out)return 4;
 auto written=fwrite(ao.data(),1,ao.size(),out);fclose(out);
 fprintf(stderr,"%u vertices with %d rays each\n",count,samples);
 return written==ao.size()?0:5;
}
