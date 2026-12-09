/* Lingkana league TEST page engine (9 Dec 2026). Pure logic, no storage, no network.
   Standalone copy for testing only. Ranking copied from ScoreTool lingkana.js (lkPickBest / lkTable):
   best 4 of 6, no minimum nights, a miss is not a zero; rank by total, then 11s on the counting
   scores, then 10s. Shoot-up follows the 2027 Lancaster Archery Classic rules, chapter 12. */
(function(root){
'use strict';
var NIGHTS=[['2026-11-18','Wed 18 Nov 2026'],['2026-12-02','Wed 2 Dec 2026'],['2026-12-16','Wed 16 Dec 2026'],['2026-12-30','Wed 30 Dec 2026'],['2027-01-13','Wed 13 Jan 2027'],['2027-01-27','Wed 27 Jan 2027']];
var NIGHT7={d:'2027-02-10',label:'Wed 10 Feb 2027'};
/* Lingkana registered archers: display names from the saved Lingkana ladder of 2-4 Dec 2026. */
var REAL=['Nathaniel Stride','Snooky','Joseph Snook','Nate Evans','Dana Chapman','Michael Choong','Logan Wolfe','Mitchell Norton','Tahuri','Andrew Schrape','Xavier Clark','William schrape','Danie Oosthuizen','Estiaan Cronje','Kevin Cottier','Leslie Anderson','Sonam','Phillip Bodey'];
/* score, or "score/11s/10s" where a tie is set up on purpose; null = missed night */
var DATA=[
 ['Nathaniel Stride',[628,634,null,631,639,625]],
 ['Snooky',[636,630,633,629,null,635]],
 ['Joseph Snook',[613,620,618,null,624,615]],
 ['Nate Evans',[605,null,611,608,615,null]],
 ['Dana Chapman',[598,602,607,null,null,601]],
 ['Michael Choong',[622,618,625,627,620,null]],
 ['Logan Wolfe',['600/30/4','600/30/4',595,'600/30/4','600/30/4',null]],
 ['Mitchell Norton',[null,'600/30/4','600/30/4',598,'600/30/4','600/30/4']],
 ['Tahuri',['590/24/6','590/24/6',570,'590/24/6',null,'590/24/6']],
 ['Andrew Schrape',[585,'590/22/8','590/22/8','590/22/8','590/22/8',null]],
 ['Xavier Clark',['580/20/6','580/20/6','580/20/6','580/20/6',null,560]],
 ['William schrape',[575,'580/20/2',null,'580/20/2','580/20/2','580/20/2']],
 ['Danie Oosthuizen',[585,null,null,588,583,null]],
 ['Estiaan Cronje',[560,565,570,572,568,575]],
 ['Kevin Cottier',[550,null,null,null,555,null]],
 ['Leslie Anderson',[540,null,538,545,null,536]],
 ['Sonam',[530,528,null,null,533,null]],
 ['Phillip Bodey',[520,null,null,522,null,null]]
];
function rngOf(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function feasible(s,x,t){var n=60-x-t;if(n<0)return false;var r=s-11*x-10*t;return r>=6*n&&r<=9*n}
function autoXT(s,v){var x0=Math.round(Math.max(0,s-540)*0.42+v*5),tt=Math.round(v*7)+2,best=null,bs=1e9;
 for(var x=0;x<=60;x++)for(var t=0;t+x<=60;t++){if(!feasible(s,x,t))continue;var sc=Math.abs(x-x0)*2+Math.abs(t-(Math.max(0,s-540-2*x)+tt));if(sc<bs){bs=sc;best=[x,t]}}
 if(!best)throw new Error('no 11s/10s mix for '+s);return best}
function genCard(s,x,t,rng){if(!feasible(s,x,t))throw new Error('infeasible '+s+'/'+x+'/'+t);
 var n=60-x-t,r=s-11*x-10*t,v=[],i;for(i=0;i<n;i++)v.push(9);var d=9*n-r,g=0;
 while(d>0){var k=Math.floor(rng()*n);if(v[k]>6){v[k]--;d--}if(++g>1e6)throw new Error('gen')}
 var all=[];for(i=0;i<x;i++)all.push('11');for(i=0;i<t;i++)all.push('10');v.forEach(function(a){all.push(String(a))});
 for(i=all.length-1;i>0;i--){var j=Math.floor(rng()*(i+1)),q=all[i];all[i]=all[j];all[j]=q}
 var e=[];for(i=0;i<20;i++)e.push(all.slice(i*3,i*3+3));return{s:s,x:x,t10:t,e:e}}
function makeLeague(rs,pool){rs=rs|0;var src=pool?DATA.slice(0,pool):DATA;
 var archers=src.map(function(row,ai){var nm=row[0];
  var W=row[1].map(function(c,ni){var rng=rngOf(hashStr(nm+'|'+ni+'|'+rs)),spec=c;
   if(rs){if(rng()<0.15)return null;var base=c==null?560+Math.floor(rng()*80):parseInt(c,10);spec=Math.max(520,Math.min(655,base+Math.round((rng()-0.5)*30)))}
   if(spec==null)return null;var s,x,t;
   if(typeof spec=='string'){var p=spec.split('/').map(Number);s=p[0];x=p[1];t=p[2]}else{s=spec;var xt=autoXT(s,rng());x=xt[0];t=xt[1]}
   return genCard(s,x,t,rng)});
  return{id:'a'+(ai+1),nm:nm,real:REAL.indexOf(nm)>=0,W:W}});
 /* Test case (9 Dec 2026): a walk-in who shot but is NOT on the Registered Archers list. */
 var grng=rngOf(hashStr('guest|'+rs)),gW=[null,null,null,null,null,null];
 gW[1]=genCard(592,autoXT(592,grng())[0],autoXT(592,grng())[1],grng);gW[3]=genCard(588,autoXT(588,grng())[0],autoXT(588,grng())[1],grng);
 if(!pool)archers.push({id:'g1',nm:GUEST,real:false,guest:true,W:gW}); /* only in the full test league */
 return{archers:archers,rows:ladderRows(archers)}}
/* same as lkPickBest */
function pickBest(W){var idx=[];(W||[]).forEach(function(c,i){if(c)idx.push(i)});
 idx.sort(function(a,b){return(W[b].s-W[a].s)||(W[b].x-W[a].x)||((W[b].t10||0)-(W[a].t10||0))||a-b});
 var count=idx.slice(0,4);
 return{count:count,t:count.reduce(function(n,i){return n+W[i].s},0),x:count.reduce(function(n,i){return n+W[i].x},0),tens:count.reduce(function(n,i){return n+(W[i].t10||0)},0)}}
function rankIt(rows,f){rows.forEach(function(r,k){var p=rows[k-1];r.rk=k&&f(p,r)?p.rk:k+1});rows.forEach(function(r){r.tie=rows.filter(function(o){return o.rk==r.rk}).length>1})}
function ladderRows(archers){var rows=archers.filter(function(a){return a.W.some(Boolean)}).map(function(a){var b=pickBest(a.W);return{id:a.id,nm:a.nm,W:a.W,count:b.count,t:b.t,x:b.x,tens:b.tens,nights:a.W.filter(Boolean).length}});
 rows.sort(function(a,b){return b.t-a.t||b.x-a.x||b.tens-a.tens||String(a.nm).localeCompare(String(b.nm))});
 rankIt(rows,function(p,r){return p.t==r.t&&p.x==r.x&&p.tens==r.tens});return rows}
function nightRows(archers,k){var rows=archers.filter(function(a){return a.W[k]}).map(function(a){var c=a.W[k];return{id:a.id,nm:a.nm,s:c.s,x:c.x,t10:c.t10,e:c.e}});
 rows.sort(function(a,b){return b.s-a.s||b.x-a.x||b.t10-a.t10||String(a.nm).localeCompare(String(b.nm))});
 rankIt(rows,function(p,r){return p.s==r.s&&p.x==r.x&&p.t10==r.t10});return rows}
/* Shoot-up cut: 0 = no cut, everyone who shoots on night 7 is in the ladder (Nathe, 9 Dec 2026). Set a number (e.g. 12) for a future top-N league. */
var GUEST='Guest Archer';
var SHOOTUP_CUT=0;
function seedsFrom(rows,cap,absent){cap=cap||0;absent=absent||[];var el=rows.filter(function(r){return absent.indexOf(r.id)<0});var n=cap?Math.min(cap,el.length):el.length;return{seeds:el.slice(0,n).map(function(r){return r.id}),cutTie:el.length>n&&n>0&&el[n-1].rk==el[n].rk}}
/* ---------- shoot-up match (Lancaster Classic 12.5-12.11) ---------- */
var PER=3,ENDS=3,CALLS_E12=1,CALLS_E3=3,KEYS=['12','11','10','9','8','7','6','M'];
function aval(a){return a=='12'?12:a=='M'?0:(+a||0)}
function blankSide(){return{e:[],c:[],so:[],soc:[]}}
function blankMatch(){return{lo:blankSide(),hi:blankSide(),ctc:null}}
function flat(s){return[].concat.apply([],(s.e||[]).slice(0,ENDS))}
function sum(L){return L.reduce(function(t,a){return t+aval(a)},0)}
function callsUsed(s){return[].concat.apply([],s.c).filter(Boolean).length}
function elevens(s){return flat(s).filter(function(a){return a=='11'}).length}
function evalMatch(m){var fa=flat(m.lo),fb=flat(m.hi),r={ta:sum(fa)+0,tb:sum(fb),na:fa.length,nb:fb.length,phase:'ends',winner:null,how:null,soK:0};
 r.endsDone=Math.min(Math.floor(r.na/PER),Math.floor(r.nb/PER));
 if(r.na<PER*ENDS||r.nb<PER*ENDS)return r;
 if(r.ta!=r.tb){r.winner=r.ta>r.tb?'lo':'hi';r.phase='done';r.how='score';return r}
 r.phase='ctc';if(m.ctc=='lo'||m.ctc=='hi'){r.winner=m.ctc;r.phase='done';r.how='ctc'}return r}
/* Lingkana night 7 (Nate Evans): ends 1 and 2 allow one 12 call each; end 3 allows a 12 call on every arrow. */
function callsInEnd(s,k){return ((s.c||[])[k]||[]).filter(Boolean).length}
function callLimit(k){return k>=2?CALLS_E3:CALLS_E12}
function canCall(m,side,stage,k){return stage=='ends'&&k>=0&&k<ENDS&&callsInEnd(m[side],k)<callLimit(k)}
function maxMatch(){var t=0;for(var k=0;k<ENDS;k++)t+=callLimit(k)*12+11*(PER-callLimit(k));return t}
function addArrow(m,side,stage,k,key,called){if(KEYS.indexOf(key)<0)return'bad key';if(side!='lo'&&side!='hi')return'bad side';
 var s=m[side],o=m[side=='lo'?'hi':'lo'],r=evalMatch(m);called=!!called;
 if(r.winner)return'match over';if(key=='12'&&!called)return'12 must be called first';
 if(called&&!canCall(m,side,stage,k))return k>=2?'no 12 calls left':'only one 12 call in end '+(k+1);
 if(stage=='ends'){if(r.phase!='ends')return'regulation over';if(!(k>=0&&k<ENDS))return'bad end';
  var have=flat(s).length;if(have<k*PER)return'earlier end not finished';if(have>=(k+1)*PER)return'end full';
  if(flat(o).length<k*PER)return'other archer behind';
  (s.e[k]=s.e[k]||[]).push(key);(s.c[k]=s.c[k]||[]).push(called);return null}
 if(stage=='so'){if(r.phase!='so')return'no shoot-off';if(k!==r.soK||k>1)return'bad shoot-off arrow';if(s.so.length!==k)return'already shot';s.so.push(key);s.soc.push(called);return null}
 return'bad stage'}
function undoArrow(m,side,stage,k){var s=m[side];
 if(stage=='ends'){var E=s.e[k];if(!E||!E.length||flat(s).length>(k+1)*PER)return false;if(m.ctc)m.ctc=null;E.pop();s.c[k].pop();if(!E.length){s.e.length=k;s.c.length=k}return true}
 if(stage=='so'){if(s.so.length!==k+1)return false;if(m.ctc)m.ctc=null;s.so.pop();s.soc.pop();return true}return false}
function buildLadder(seeds,M){var n=seeds.length,out=[];
 for(var i=0;i<n-1;i++){var lo=i==0?seeds[n-1]:out[i-1].winnerId,hi=seeds[n-2-i],m=(M&&M[i])||blankMatch();
  var res=lo?evalMatch(m):{phase:'wait',winner:null,ta:0,tb:0,na:0,nb:0,endsDone:0,soK:0};
  var w=res.winner?(res.winner=='lo'?lo:hi):null,l=res.winner?(res.winner=='lo'?hi:lo):null;
  out.push({i:i,lo:lo,hi:hi,loSeed:lo?seeds.indexOf(lo)+1:null,hiSeed:n-1-i,res:res,winnerId:w,loserId:l,final:i==n-2})}
 return out}
/* loser of match i finishes n-i (the rung they went out on); final winner 1st, final loser 2nd */
function placings(seeds,L){var n=seeds.length,P=[];if(n==1)return[{place:1,id:seeds[0],match:null}];
 L.forEach(function(x){if(x.loserId)P.push({place:n-x.i,id:x.loserId,match:x.i})});var f=L[L.length-1];if(f&&f.winnerId)P.push({place:1,id:f.winnerId,match:f.i});
 return P.sort(function(a,b){return a.place-b.place})}
function curMatch(L){return L.findIndex(function(x){return!x.winnerId})}
function rndArrow(rng){var r=rng();return r<.3?'11':r<.72?'10':r<.9?'9':r<.97?'8':'7'}
function simMatch(m,rng){var g=0;rng=rng||Math.random;
 while(!evalMatch(m).winner&&g++<200){var r=evalMatch(m);
  if(r.phase=='ends'){var k=r.endsDone;['lo','hi'].forEach(function(sd){while(flat(m[sd]).length<(k+1)*PER){var c=canCall(m,sd,'ends',k)&&rng()<0.06;var e=addArrow(m,sd,'ends',k,c&&rng()<0.4?'12':rndArrow(rng),c);if(e)throw new Error(e)}})}
  else if(r.phase=='so'){var kk=r.soK;['lo','hi'].forEach(function(sd){if(m[sd].so.length==kk){var c=rng()<.1;var e=addArrow(m,sd,'so',kk,c&&rng()<.4?'12':rndArrow(rng),c);if(e)throw new Error(e)}})}
  else if(r.phase=='ctc')m.ctc=rng()<.5?'lo':'hi'}
 return evalMatch(m)}

/* ---------- Registered Archers and paid ticks (copied logic from ScoreTool lingkana.js / lkflow.js roster) ----------
   Real Lingkana keeps, per night: who signed up for that night (lg.reg[night], "registered for this night", shown blue when
   not paid yet) and who the host ticked paid (lg.paid[night][id], lkSetPaid). lkNightPaid counts the paid ticks on a night.
   Test page: reg[w][id] = registered for night w (1-7); paid[w][id] = paid tick for night w.
   Defaults: the 18 Lingkana archers are registered for every night; paid on nights 1-6 = they shot that night; night 7 = all
   registered paid. The Guest Archer has scores but is not registered for any night. */
function nightKeys(){return NIGHTS.map(function(n){return n[0]}).concat([NIGHT7.d])}
function defaultRegPaid(archers){var reg={},paid={};
 for(var w=1;w<=7;w++){reg[w]={};paid[w]={};
  archers.forEach(function(a){if(a.guest)return;reg[w][a.id]=1;if(w<=6){if(a.W[w-1])paid[w][a.id]=1}else paid[w][a.id]=1})}
 return{reg:reg,paid:paid}}
function isReg(RP,w,id){return !!(RP&&RP.reg&&RP.reg[w]&&RP.reg[w][id])}
function isPaid(RP,w,id){return !!(RP&&RP.paid&&RP.paid[w]&&RP.paid[w][id])}
/* like lkSetPaid: host ticks/unticks paid for one archer on one night */
function setPaid(RP,w,id,on){RP.paid[w]=RP.paid[w]||{};if(on)RP.paid[w][id]=1;else delete RP.paid[w][id];return RP}
function setReg(RP,w,id,on){RP.reg[w]=RP.reg[w]||{};if(on)RP.reg[w][id]=1;else delete RP.reg[w][id];return RP}
/* Night 7 shoot-up: only archers REGISTERED and PAID for night 7, in League Ladder order. */
function night7Eligible(id,RP){return isReg(RP,7,id)&&isPaid(RP,7,id)}
function night7LeftOut(rows,RP){return rows.filter(function(r){return !night7Eligible(r.id,RP)}).map(function(r){
  var why=!isReg(RP,7,r.id)?(isPaid(RP,7,r.id)?'not registered night 7 (paid)':'not registered night 7'):'not paid night 7';
  return{id:r.id,nm:r.nm,why:why}})}
/* Prize pot, same as ScoreTool lingkana.js lkPot / lkNightPaid: $10 per paid entry per night, nights 1-7 (night 7 included),
   split 60/30/10, whole Australian dollars (Math.round). Test page: a shoot in nights 1-6 = a scored night; night 7 = the archers ticked in "Who is shooting night 7". */
var POT_FEE=10,POT_SPLIT=[0.6,0.3,0.1];
function prizePot(archers,RP,pot7){var nights=[],entries=0;
 for(var w=1;w<=7;w++){if(w==7&&pot7===false)continue;var n=0;archers.forEach(function(a){if(isPaid(RP,w,a.id))n++});nights.push({w:w,paid:n,total:n*POT_FEE});entries+=n}
 var pot=entries*POT_FEE,sh=POT_SPLIT.map(function(f){return Math.round(pot*f)});
 var d=pot-(sh[0]+sh[1]+sh[2]);if(d)sh[0]+=d; /* keep the three shares adding up to the pot */
 return{entries:entries,pot:pot,fee:POT_FEE,nights:nights,first:sh[0],second:sh[1],third:sh[2]}}
var API={NIGHTS:NIGHTS,NIGHT7:NIGHT7,DATA:DATA,REAL:REAL,makeLeague:makeLeague,pickBest:pickBest,ladderRows:ladderRows,nightRows:nightRows,seedsFrom:seedsFrom,SHOOTUP_CUT:SHOOTUP_CUT,prizePot:prizePot,POT_FEE:POT_FEE,defaultRegPaid:defaultRegPaid,isReg:isReg,isPaid:isPaid,setPaid:setPaid,setReg:setReg,night7Eligible:night7Eligible,night7LeftOut:night7LeftOut,GUEST:GUEST,
 PER:PER,ENDS:ENDS,callLimit:callLimit,maxMatch:maxMatch,KEYS:KEYS,aval:aval,flat:flat,sum:sum,callsUsed:callsUsed,elevens:elevens,callsInEnd:callsInEnd,blankMatch:blankMatch,evalMatch:evalMatch,canCall:canCall,addArrow:addArrow,undoArrow:undoArrow,
 buildLadder:buildLadder,placings:placings,curMatch:curMatch,simMatch:simMatch,rngOf:rngOf};
if(typeof module!='undefined'&&module.exports)module.exports=API;else root.LKT=API;
})(this);
