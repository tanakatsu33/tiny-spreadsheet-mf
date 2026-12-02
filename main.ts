import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const a=process.env.MAKEFUN_INPUT_DIR??'/input',b=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const c=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const d=a=>[a.charCodeAt(0)-64,+a.slice(1)];
const e={e:'#VALUE!'},f={e:'#DIV/0!'},g={e:'#REF!'},h={e:'#NAME?'},i={e:'#N/A'},j={e:'#NUM!'},k={e:'#CIRC!'};
const l=a=>a!=null&&typeof a==='object'&&'e'in a,m=a=>typeof a==='number',n=a=>typeof a==='string',o=a=>typeof a==='boolean',p='TRUE',q='FALSE',r=61,s=2958465,t=Math;
function u(a){
let b=[],e;
c.lastIndex=0;
while(c.lastIndex<a.length&&(e=c.exec(a)))b.push(e);
let f=0;
const g=a=>b[f]?.[5]===a;
const i=(a,c)=>()=>{
let d=a();
while(b[f]&&c.includes(b[f][5]))d=['b',b[f++][5],d,a()];
return d};
const j=()=>{
const a=b[f++];
if(a[1])return['l',+a[1]];
if(a[2])return['l',a[2].slice(1,-1).replaceAll('""','"')];
if(a[3]){
const[b,c=b]=a[3].replaceAll('$','').split(':').map(d);
return['g',{c:t.min(b[0],c[0]),r:t.min(b[1],c[1]),w:t.max(b[0],c[0]),h:t.max(b[1],c[1])},b===c]}
if(a[4]){
const b=a[4].toUpperCase();
if(!g('(')){
const a=[p,q].indexOf(b);
return['l',a<0?h:!a]}
f++;
const c=[];
while(!g(')')){
c.push(m());
g(',')&&f++}
f++;
return['f',b,c]}
const c=m();
f++;
return c};
const k=()=>g('-')||g('+')?['n',b[f++][5],k()]:j();
const l=()=>{
let b=k();
while(g('%')){
f++;
b=['p',b]}
return b};
const m=i(i(i(i(i(l,['^']),['*','/']),['+','-']),['&']),F);
return m()}
const v=Date.UTC(1899,11,30),w=a=>m(a)?0:n(a)?1:2,x=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const y=(a,b)=>{
if(l(a))throw a;
const c=typeof a;
if(a===null)return[0,'',!1][b];
if(c==='boolean')return[+a,a?p:q,a][b];
if(c==='number')return[a,!a?'0':+a.toPrecision(15)+'',!!a][b];
if(b===1)return a;
if(b===2){
const b=[p,q].indexOf(a.toUpperCase());
if(b<0)throw e;
return!b}
const d=x.exec(a);
if(!d)throw e;
return d[2]?+d[1]/100:+d[1]};
const z=a=>y(a,0),A=a=>y(a,1),C=a=>y(a,2);
const B=(b,a)=>{
if(b===null&&a===null)return 0;
b===null?b=m(a)?0:n(a)&&'':a===null&&(a=m(b)?0:n(b)&&'');
const c=w(b),d=w(a);
if(c!==d)return c<d?-1:1;
if(c===1){
const c=b.toLowerCase(),d=a.toLowerCase();
return c<d?-1:c>d?1:0}
const e=+b,f=+a;
return e<f?-1:e>f?1:0};
const D=(b,a)=>b!==null&&a!==null&&!l(b)&&!l(a)&&w(b)===w(a),E=a=>Number.isFinite(a)?a:j,F=['=','<>','<','>','<=','>='];
function G(a,b,c){
if(a==='&')return A(b)+A(c);
if(F.includes(a)){
const d=B(b,c);
return[!d,!!d,d<0,d>0,d<=0,d>=0][F.indexOf(a)]}
const d=z(b),e=z(c);
const h={'+':()=>E(d+e),'-':()=>E(d-e),'*':()=>E(d*e),'/':()=>!e?f:E(d/e)}[a];
if(h)return h();
if(!d&&!e)return j;
if(!d&&e<0)return f;
const g=t.pow(d,e);
return Number.isNaN(g)?j:E(g)}
function H(a){
const b={},c=[];
for(const e of a.split('\n')){
if(!e)continue;
const a=e.indexOf('\t'),g=e.slice(0,a),f=e.slice(a+1);
const[h,i]=d(g);
const j=f[0]==='='?{a:u(f.slice(1)),f:g,c:h,r:i}:{v:f[0]==="'"?f.slice(1):f===p?!0:f===q?!1:/^-?\d+(\.\d+)?$/.test(f)?+f:f};
f[0]==='='&&c.push(j);
b[i*32+h]=j}
function w(a,c){
const d=b[c*32+a];
if(!d)return null;
if(!d.a)return d.v;
if(d.z)return k;
if(!('v'in d)){
d.z=!0;
let a;
try{a=T(d.a)}catch(b){a=b}
d.z=!1;
d.v=a??0}
return d.v}
const y=a=>a[0]==='g'?a[1]:null,F=a=>t.trunc(z(T(a)));
const H=a=>{
const b=[];
for(let c=a.r;c<=a.h;c++)for(let d=a.c;d<=a.w;d++)b.push(w(d,c));
return b};
const I=a=>a.flatMap(b=>{
const a=y(b);
if(a){
const b=H(a),c=b.find(l);
if(c)throw c;
return b.filter(m)}
return[z(T(b))]});
const J=(a,b,c)=>{
if(!c)return b.findIndex(b=>D(b,a)&&!B(b,a));
let d=-1;
for(let e=0;e<b.length;e++){
if(!D(b[e],a))continue;
const f=B(b[e],a);
if(c>0?f>0:f<0)break;
d=e}
return d};
const K=b=>{
const a=T(b);
if(a===null)throw i;
return a},L=b=>{
const a=y(b);
if(!a)throw e;
return a};
const M=(a,b,d)=>{
if(b<1||d<1)throw e;
if(b>a.h-a.r+1||d>a.w-a.c+1)throw g;
return w(a.c+d-1,a.r+b-1)},N=a=>a.reduce((a,b)=>a+b,0);
function O(a,b){
const c=A(T(a[0])),d=a.length>1?F(a[1]):1;
if(d<0)throw e;
if(b)return c.slice(0,d);
return d?c.slice(-d):''}
const P=a=>{
if(a<r||a>s)throw j;
return a};
function Q(a,b){
const c=P(t.floor(z(T(a[0]))));
const e=new Date(c*86400000+v);
return[e.getUTCFullYear(),e.getUTCMonth()+1,e.getUTCDate()][b]}
const R={
SUM:b=>E(N(I(b))),
AVERAGE:b=>{
const a=I(b);
if(!a.length)throw f;
return E(N(a)/a.length)},
MIN:b=>{
const a=I(b);
return a.length?t.min(...a):0},
MAX:b=>{
const a=I(b);
return a.length?t.max(...a):0},
COUNT:b=>b.reduce((a,b)=>{
const c=y(b);
if(c)return a+H(c).filter(m).length;
try{
const c=T(b);
return m(c)||o(c)||n(c)&&x.test(c)?a+1:a}catch{return a}},0),
IF:b=>C(T(b[0]))?T(b[1]):b.length>2&&T(b[2]),
VLOOKUP:b=>{
const a=K(b[0]),c=L(b[1]),d=F(b[2]),f=b.length<4||C(T(b[3]));
if(d<1)throw e;
if(d>c.w-c.c+1)throw g;
const h=H({...c,w:c.c}),j=J(a,h,+f);
if(j<0)throw i;
return M(c,j+1,d)},
INDEX:b=>{
const a=L(b[0]);
let c=F(b[1]),d=1;
b.length>2?d=F(b[2]):a.r===a.h&&a.w>a.c&&([d,c]=[c,1]);
return M(a,c,d)},
MATCH:b=>{
const a=K(b[0]),c=L(b[1]);
let d=1;
if(b.length>2)d=t.sign(F(b[2]));
if(c.r!==c.h&&c.c!==c.w)throw i;
const e=J(a,H(c),d);
if(e<0)throw i;
return e+1},
CONCAT:b=>b.flatMap(a=>{const b=y(a);return b?H(b):[T(a)]}).map(A).join(''),
LEFT:b=>O(b,!0),
RIGHT:b=>O(b,!1),
LEN:b=>A(T(b[0])).length,
DATE:b=>{
const[a,c,e]=b.map(F);
if(a<1900||a>9999)throw j;
return P(t.round((Date.UTC(a,c-1,e)-v)/86400000))},
YEAR:b=>Q(b,0),
MONTH:b=>Q(b,1),
DAY:b=>Q(b,2)};
const S=a=>{
if(l(a))throw a;
return a};
function T(a){
const b=a[0];
switch(b){
case'l':return S(a[1]);
case'g':
if(!a[2])throw e;
return S(w(a[1].c,a[1].r));
case'n':{
const c=T(a[2]);
if(a[1]==='+')return c;
const d=z(c);
return d?-d:0}
case'p':return z(T(a[1]))/100;
case'f':{
const c=R[a[1]];
if(!c)throw h;
return S(c(a[2]))}
default:return S(G(a[1],T(a[2]),T(a[3])))}}
const U=a=>l(a)?a.e:o(a)?a?p:q:n(a)?JSON.stringify(a):!a?'0':a+'';
return c.map(a=>`${a.f}\t${U(w(a.c,a.r))}\n`).join('')}
for(const c of readdirSync(a).sort()){
const e=`${b}/${c}`;
mkdirSync(e,{recursive:!0});
writeFileSync(e+'/values.txt',H(readFileSync(`${a}/${c}/workbook.txt`,'utf8')))}
