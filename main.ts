import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const EV={e:'#VALUE!'},ED={e:'#DIV/0!'},ER={e:'#REF!'},EN={e:'#NAME?'},EA={e:'#N/A'},EU={e:'#NUM!'},EC={e:'#CIRC!'};
const Z=v=>v!=null&&typeof v==='object'&&'e'in v,F=v=>typeof v==='number',Y=v=>typeof v==='string',iB=v=>typeof v==='boolean',V='TRUE',J='FALSE',SI=61,SX=2958465,MT=Math;
function ps(s){
let ts=[],m;
TOK.lastIndex=0;
while(TOK.lastIndex<s.length&&(m=TOK.exec(s)))ts.push(m);
let i=0;
const o=v=>ts[i]?.[5]===v;
const b=(n,o)=>()=>{
let a=n();
while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,n()];
return a};
const r=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){
const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);
return['g',{c:MT.min(p[0],q[0]),r:MT.min(p[1],q[1]),w:MT.max(p[0],q[0]),h:MT.max(p[1],q[1])},p===q]}
if(t[4]){
const w=t[4].toUpperCase();
if(!o('(')){
const j=[V,J].indexOf(w);
return['l',j<0?EN:!j]}
i++;
const g=[];
while(!o(')')){
g.push(d());
o(',')&&i++}
i++;
return['f',w,g]}
const e=d();
i++;
return e};
const u=()=>o('-')||o('+')?['n',ts[i++][5],u()]:r();
const h=()=>{
let a=u();
while(o('%')){
i++;
a=['p',a]}
return a};
const d=b(b(b(b(b(h,['^']),['*','/']),['+','-']),['&']),OP);
return d()}
const EP=Date.UTC(1899,11,30),K=v=>F(v)?0:Y(v)?1:2,NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const CO=(v,k)=>{
if(Z(v))throw v;
const t=typeof v;
if(v===null)return[0,'',!1][k];
if(t==='boolean')return[+v,v?V:J,v][k];
if(t==='number')return[v,!v?'0':+v.toPrecision(15)+'',!!v][k];
if(k===1)return v;
if(k===2){
const i=[V,J].indexOf(v.toUpperCase());
if(i<0)throw EV;
return!i}
const m=NR.exec(v);
if(!m)throw EV;
return m[2]?+m[1]/100:+m[1]};
const N=v=>CO(v,0),S=v=>CO(v,1),B=v=>CO(v,2);
const D=(a,b)=>{
if(a===null&&b===null)return 0;
a===null?a=F(b)?0:Y(b)&&'':b===null&&(b=F(a)?0:Y(a)&&'');
const ra=K(a),rb=K(b);
if(ra!==rb)return ra<rb?-1:1;
if(ra===1){
const la=a.toLowerCase(),lb=b.toLowerCase();
return la<lb?-1:la>lb?1:0}
const x=+a,y=+b;
return x<y?-1:x>y?1:0};
const ST=(a,b)=>a!==null&&b!==null&&!Z(a)&&!Z(b)&&K(a)===K(b),U=x=>Number.isFinite(x)?x:EU,OP=['=','<>','<','>','<=','>='];
function bn(op,a,b){
if(op==='&')return S(a)+S(b);
if(OP.includes(op)){
const o=D(a,b);
return[!o,!!o,o<0,o>0,o<=0,o>=0][OP.indexOf(op)]}
const x=N(a),y=N(b);
if(op==='+')return U(x+y);
if(op==='-')return U(x-y);
if(op==='*')return U(x*y);
if(op==='/')return!y?ED:U(x/y);
if(!x&&!y)return EU;
if(!x&&y<0)return ED;
const p=MT.pow(x,y);
return Number.isNaN(p)?EU:U(p)}
function wb(t){
const q={},y=[];
for(const l of t.split('\n')){
if(!l)continue;
const b=l.indexOf('\t'),f=l.slice(0,b),s=l.slice(b+1);
const[c,r]=at(f);
const x=s[0]==='='?{a:ps(s.slice(1)),f,c,r}:{v:s[0]==="'"?s.slice(1):s===V?!0:s===J?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s};
s[0]==='='&&y.push(x);
q[r*32+c]=x}
function G(c,r){
const x=q[r*32+c];
if(!x)return null;
if(!x.a)return x.v;
if(x.z)return EC;
if(!('v'in x)){
x.z=!0;
let v;
try{v=E(x.a)}catch(e){v=e}
x.z=!1;
x.v=v??0}
return x.v}
const R=n=>n[0]==='g'?n[1]:null,W=x=>MT.trunc(N(E(x)));
const C=q=>{
const o=[];
for(let r=q.r;r<=q.h;r++)for(let c=q.c;c<=q.w;c++)o.push(G(c,r));
return o};
const M=g=>g.flatMap(a=>{
const q=R(a);
if(q){
const r=C(q),e=r.find(Z);
if(e)throw e;
return r.filter(F)}
return[N(E(a))]});
const L=(v,w,t)=>{
if(!t)return w.findIndex(x=>ST(x,v)&&!D(x,v));
let f=-1;
for(let k=0;k<w.length;k++){
if(!ST(w[k],v))continue;
const o=D(w[k],v);
if(t>0?o>0:o<0)break;
f=k}
return f};
const X=a=>{
const v=E(a);
if(v===null)throw EA;
return v},rq=a=>{
const q=R(a);
if(!q)throw EV;
return q};
const Q=(q,r,c)=>{
if(r<1||c<1)throw EV;
if(r>q.h-q.r+1||c>q.w-q.c+1)throw ER;
return G(q.c+c-1,q.r+r-1)},T=xs=>xs.reduce((s,x)=>s+x,0);
function H(g,left){
const t=S(E(g[0])),n=g.length>1?W(g[1]):1;
if(n<0)throw EV;
return left?t.slice(0,n):n?t.slice(-n):''}
const cd=n=>{
if(n<SI||n>SX)throw EU;
return n};
function P(g,k){
const n=cd(MT.floor(N(E(g[0]))));
const d=new Date(n*86400000+EP);
return k?k===1?d.getUTCMonth()+1:d.getUTCDate():d.getUTCFullYear()}
const FN={
SUM:a=>U(T(M(a))),
AVERAGE:a=>{
const s=M(a);
if(!s.length)throw ED;
return U(T(s)/s.length)},
MIN:a=>{
const s=M(a);
return s.length?MT.min(...s):0},
MAX:a=>{
const s=M(a);
return s.length?MT.max(...s):0},
COUNT:a=>a.reduce((n,x)=>{
const q=R(x);
if(q)return n+C(q).filter(F).length;
try{
const v=E(x);
return F(v)||iB(v)||Y(v)&&NR.test(v)?n+1:n}catch{return n}},0),
IF:a=>B(E(a[0]))?E(a[1]):a.length>2&&E(a[2]),
VLOOKUP:a=>{
const v=X(a[0]),q=rq(a[1]),c=W(a[2]),o=a.length<4||B(E(a[3]));
if(c<1)throw EV;
if(c>q.w-q.c+1)throw ER;
const i=C({...q,w:q.c}),k=L(v,i,+o);
if(k<0)throw EA;
return Q(q,k+1,c)},
INDEX:a=>{
const q=rq(a[0]);
let r=W(a[1]),c=1;
a.length>2?c=W(a[2]):q.r===q.h&&q.w>q.c&&([c,r]=[r,1]);
return Q(q,r,c)},
MATCH:a=>{
const v=X(a[0]),q=rq(a[1]);
let t=1;
if(a.length>2)t=MT.sign(W(a[2]));
if(q.r!==q.h&&q.c!==q.w)throw EA;
const k=L(v,C(q),t);
if(k<0)throw EA;
return k+1},
CONCAT:a=>a.flatMap(x=>{const q=R(x);return q?C(q):[E(x)]}).map(S).join(''),
LEFT:a=>H(a,!0),
RIGHT:a=>H(a,!1),
LEN:a=>S(E(a[0])).length,
DATE:a=>{
const[y,m,d]=a.map(W);
if(y<1900||y>9999)throw EU;
return cd(MT.round((Date.UTC(y,m-1,d)-EP)/86400000))},
YEAR:a=>P(a,0),
MONTH:a=>P(a,1),
DAY:a=>P(a,2)};
const ck=v=>{
if(Z(v))throw v;
return v};
function E(n){
const k=n[0];
if(k==='l')return ck(n[1]);
if(k==='g'){
if(!n[2])throw EV;
return ck(G(n[1].c,n[1].r))}
if(k==='n'){
const v=E(n[2]);
if(n[1]==='+')return v;
const x=N(v);
return x?-x:0}
if(k==='p')return N(E(n[1]))/100;
if(k==='f'){
const f=FN[n[1]];
if(!f)throw EN;
return ck(f(n[2]))}
return ck(bn(n[1],E(n[2]),E(n[3])))}
const A=v=>Z(v)?v.e:iB(v)?v?V:J:Y(v)?JSON.stringify(v):!v?'0':v+'';
return y.map(x=>`${x.f}\t${A(G(x.c,x.r))}\n`).join('')}
for(const id of readdirSync(I).sort()){
const d=`${O}/${id}`;
mkdirSync(d,{recursive:!0});
writeFileSync(d+'/values.txt',wb(readFileSync(`${I}/${id}/workbook.txt`,'utf8')))}
