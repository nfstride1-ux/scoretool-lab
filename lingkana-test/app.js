/* Lingkana league TEST page UI (9 Dec 2026). Standalone: no ScoreTool code, no service worker, no network.
   Storage: only localStorage key "lktest_v1" (prefix lktest_). ScoreTool keys are never read or written. */
(function(){
'use strict';
var E=window.LKT,KEY='lktest_v1',root=document.getElementById('app');
var FIRST='lo',SECOND='hi';
function h(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fresh(){return{pot7:true,v:1,rs:0,pool:0,cut:E.SHOOTUP_CUT||0,rp:null,su:null,ui:{tab:'nights',view:'ladder',i:0,who:FIRST,stage:'ends',k:0,call:false},open:{},cards:{}}}
function load(){try{var o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.v===1&&o.ui){o.open={};o.cards={};if(typeof o.cut!=='number')o.cut=E.SHOOTUP_CUT||0;delete o.absent;if(typeof o.pot7!=='boolean')o.pot7=true;return o}}catch(e){}return fresh()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
var st=load(),LG=null,LGk='',armed=null,msg='';
function lg(){var k=st.rs+'|'+st.pool;if(k!==LGk){LG=E.makeLeague(st.rs,st.pool);LGk=k}return LG}
function arc(id){return lg().archers.find(function(a){return a.id==id})}
function nm(id){var a=arc(id);return a?a.nm:'—'}
function cutNow(){return st.cut|0}
/* Registered Archers + paid ticks (one source of truth for the night 7 shoot-up and the pot) */
function rp(){if(!st.rp||!st.rp.reg||!st.rp.paid||st.rp.pool!==(st.pool|0)){st.rp=E.defaultRegPaid(lg().archers);st.rp.pool=st.pool|0}return st.rp}
function leftOut(){return lg().rows.filter(function(r){return !E.night7Eligible(r.id,rp())}).map(function(r){return r.id})}
function absKey(){return leftOut().slice().sort().join(',')}
function suStarted(){var S=st.su;if(!S)return false;return Object.keys(S.M||{}).some(function(i){var m=S.M[i];return E.flat(m.lo).length+E.flat(m.hi).length+m.lo.so.length+m.hi.so.length>0||!!m.ctc})}
function reseedAsk(){var S=st.su;return !!(S&&S.abs!==absKey()&&suStarted()&&S.keepAbs!==absKey())}
function su(){var L=lg();if(!st.su||st.su.rs!==st.rs||st.su.pool!==st.pool||st.su.cut!==cutNow()||(st.su.abs!==absKey()&&!suStarted())){var s=E.seedsFrom(L.rows,cutNow(),leftOut());st.su={rs:st.rs,pool:st.pool,cut:cutNow(),abs:absKey(),seeds:s.seeds,cutTie:s.cutTie,M:{}};st.ui.view='ladder';st.ui.i=0;save()}return st.su}
function M(i){var S=su();return S.M[i]=S.M[i]||E.blankMatch()}
function ladder(){var S=su();return E.buildLadder(S.seeds,S.M)}
function laterArrows(i){var S=su();return Object.keys(S.M).some(function(j){if(+j<=i)return false;var m=S.M[j];return E.flat(m.lo).length+E.flat(m.hi).length+m.lo.so.length+m.hi.so.length>0||!!m.ctc})}
function chip(a,called){if(a==null)return'';var c=a=='12'?'v12':a=='11'?'v11':a=='10'?'v10':a=='M'?'vM':'';return'<span class="ch '+c+(called&&a!='12'?' called':'')+'" title="'+(called?'12 called':'')+'">'+h(a)+'</span>'}
function tab(id,label){return'<button type="button" role="tab" data-act="tab" data-tab="'+id+'" aria-selected="'+(st.ui.tab==id)+'" id="tab-'+id+'">'+label+'</button>'}
function fmt(n){return Number(n).toLocaleString('en-AU')}
function render(){su();var t=st.ui.tab,body=t=='nights'?nightsHTML():t=='ladder'?ladderHTML():t=='pot'?potPageHTML():t=='reg'?regHTML():n7HTML();
 root.innerHTML='<header class="lkt-head"><span class="lkt-badge">TEST PAGE</span><h1>Lingkana Indoor League</h1><p class="sub">Lingkana Archery Range, Belmont WA · Lancaster 660 (20 ends of 3, X = 11, 40 cm triangular 3-spot, 18 m). Made-up test scores only. This is not ScoreTool and cannot change any real league scores.</p></header>'
 +'<nav class="lkt-tabs" role="tablist">'+tab('nights','Nights 1–6')+tab('ladder','League Ladder')+tab('n7','Night 7 Shoot-up')+tab('pot','Prize Pot')+tab('reg','Registered')+'</nav>'
 +'<main id="lkt-main">'+body+'</main>'+(t!='n7'||st.ui.view=='ladder'?controlsHTML():'');
}
/* ---------- nights ---------- */
function cardHTML(e){var run=0,rows=e.map(function(E3,k){var s=E3.reduce(function(t,a){return t+E.aval(a)},0);run+=s;return'<tr><td>'+(k+1)+'</td><td style="text-align:left">'+E3.map(function(a){return chip(a)}).join('')+'</td><td>'+s+'</td><td>'+run+'</td></tr>'}).join('');
 return'<table class="lkt-card"><thead><tr><th>End</th><th style="text-align:left">Arrows</th><th>End</th><th>Total</th></tr></thead><tbody>'+rows+'</tbody></table>'}
function nightsHTML(){var A=lg().archers;
 return'<p class="small muted">Tap a night to open it. Results are ranked by score, then 11s, then 10s. Tap Card to see an archer\'s 20 ends.</p>'+E.NIGHTS.map(function(N,k){var rows=E.nightRows(A,k),miss=A.filter(function(a){return!a.W[k]}).map(function(a){return a.nm});
  return'<details class="card lkt-night" data-night="'+(k+1)+'"'+(st.open['n'+k]?' open':'')+'><summary><b>Night '+(k+1)+'</b> · '+N[1]+' <span class="muted small">· '+rows.length+' shot'+(rows[0]?' · top '+h(rows[0].nm)+' '+rows[0].s:'')+'</span></summary>'
  +'<div class="lkt-wrap"><table class="lkt-res"><thead><tr><th></th><th class="nm">Archer</th><th>Score</th><th>11s</th><th>10s</th><th></th></tr></thead><tbody>'
  +rows.map(function(r){var key=k+'|'+r.id,op=!!st.cards[key];return'<tr><td>'+(r.tie?'=':'')+r.rk+'</td><td class="nm">'+h(r.nm)+'</td><td><b>'+r.s+'</b></td><td>'+r.x+'</td><td>'+r.t10+'</td><td><button type="button" class="lkt-link" data-act="card" data-key="'+key+'" aria-expanded="'+op+'">'+(op?'Hide':'Card')+'</button></td></tr>'+(op?'<tr><td colspan="6" style="text-align:left">'+cardHTML(r.e)+'</td></tr>':'')}).join('')
  +'</tbody></table></div><p class="small muted">Did not shoot: '+(miss.length?h(miss.join(', ')):'nobody')+'</p></details>'}).join('')}
/* ---------- league ladder ---------- */
function ladderHTML(){var L=lg(),rows=L.rows,S=E.seedsFrom(rows,cutNow(),leftOut()),n=S.seeds.length,hasCut=cutNow()>0&&rows.length>n,last=0;
 rows.forEach(function(r){r.W.forEach(function(c,i){if(c)last=Math.max(last,i+1)})});
 var cell=function(r,c,i){if(!c)return'<td class="lk-miss">—</td>';var on=r.count.indexOf(i)>=0;return'<td class="'+(on?'lk-keep':'lk-drop')+'"'+(on?' title="Counts in the best 4"':' title="Dropped"')+'>'+c.s+'</td>'};
 var body=rows.map(function(r,k){var tr='<tr class="'+(hasCut&&k==n-1?'lkt-cut':'')+'" data-row="'+h(r.id)+'"><td class="rk">'+(r.tie?'=':'')+r.rk+'</td><td class="nm">'+h(r.nm)+'</td>'+r.W.map(function(c,i){return cell(r,c,i)}).join('')+'<td class="best">'+fmt(r.t)+'</td><td class="xs">'+r.x+'</td><td class="ts">'+r.tens+'</td></tr>';
  if(hasCut&&k==n-1)tr+='<tr class="lkt-cutrow"><td colspan="11">▲ Top '+n+' go to the Night 7 shoot-up</td></tr>';return tr}).join('');
 var ties=rows.filter(function(r,k){return k<n&&r.tie});
 return'<div class="card" id="lkstand"><h3>Ladder · Best 4 of 6</h3><p class="small muted">'+(last?'After Night '+last+' · '+E.NIGHTS[last-1][1]:'No nights scored yet')+'</p>'
 +'<div class="lk-standwrap"><table class="lk-stand" id="lktab"><colgroup><col class="rk"><col class="nm"><col class="n"><col class="n"><col class="n"><col class="n"><col class="n"><col class="n"><col class="best"><col class="xs"><col class="ts"></colgroup>'
 +'<thead><tr><th></th><th class="nm">Archer</th><th>N1</th><th>N2</th><th>N3</th><th>N4</th><th>N5</th><th>N6</th><th>Best 4</th><th>11s</th><th>10s</th></tr></thead><tbody>'+(body||'<tr><td colspan="11">No scores yet.</td></tr>')+'</tbody></table></div>'
 +(S.cutTie?'<p class="lkt-warn">Tie for the last shoot-up place. On the night this needs a closest-to-centre arrow. The test page seeds them by name.</p>':'')
 +(ties.length?'<p class="lkt-warn">Tied ranks'+(cutNow()?' inside the top '+n:'')+' ('+ties.map(function(r){return h(r.nm)+' ='+r.rk}).join(', ')+'). For seeding, the test page puts them in name order. On the night a closest-to-centre arrow would split them.</p>':'')
 +'<p class="small muted">No minimum nights. The total is the best 4 scores from the nights shot (or all of them if fewer than four). Shaded = counts, struck through = dropped, — = missed (not a zero). Rank is by total, then 11s on the counting scores, then 10s. '+(cutNow()?'The shoot-up is the top '+cutNow()+'.':'Only archers registered and paid for Night 7 are in the shoot-up, seeded by this ladder.')+'</p></div>'}
/* ---------- night 7 ---------- */
function rulesHTML(){return'<details class="card" id="lkt-rules"'+(st.open.rules?' open':'')+'><summary><b>Shoot-up rules used</b> <span class="muted small">· Lingkana night 7 rules (Nate Evans)</span></summary><ul class="tight small">'
 +'<li>Ladder: the lowest seed shoots the next lowest, the winner moves up to the next seed, and so on up to #1 in the final.</li>'+'<li>'+(cutNow()?'Only the top '+cutNow()+' from the League Ladder are in the shoot-up.':'Everyone who shoots on night 7 is in the shoot-up (no top-12 cut this time). Only archers who are registered and paid for night 7 are in (see the Registered tab).')+'</li>'
 +'<li>Each match: 3 ends of 3 arrows, highest total wins. X = 11. Max '+E.maxMatch()+'.</li>'
 +'<li>12 ring: the small white dot at six o\'clock between the 8 and 7. It only scores 12 if you tap Call 12 before the arrow. Ends 1 and 2: one 12 call per end. End 3: a 12 call on every arrow (all 3) if you want. A called arrow that misses the dot scores the ring it hits and the call is used. A dot hit that was not called scores the ring it sits in.</li>'
 +'<li>Tie after 3 ends: one arrow each, closest to the X (centre) wins. No scored shoot-off arrows.</li>'
 +
 +'<li>Placings: final winner 1st, final loser 2nd. Everyone else finishes on the rung where they lost (lost the first match = last place, and so on).</li>'
 +'<li>Before the ladder: a warm-up of 3 ends, not scored.</li></ul><p class="small muted">Source: Lingkana night 7 match rules from co-host Nate Evans (9 Dec 2026).</p></details>'}
function n7HTML(){var v=st.ui.view;var head='<div class="card"><h2>Night 7 · '+E.NIGHT7.label+'</h2><ol class="tight small"><li><b>Warm-up: 3 ends</b> · not scored, no score entry.</li><li><b>Shoot-up ladder</b> · '+(cutNow()?'top '+su().seeds.length+' from the League Ladder':'archers registered and paid for night 7 ('+su().seeds.length+'), seeded by the League Ladder')+'.</li></ol></div>';
 if(v=='entry')return entryHTML();if(v=='sheet'){var X=ladder()[st.ui.i];return sheetHTML(st.ui.i)+(X&&X.final&&finalDone()?threeWinnersHTML():'')}return head+rulesHTML()+ladderViewHTML()+(finalDone()?threeWinnersHTML():'')}
function seedLbl(x,side){var id=x[side],s=side=='lo'?x.loSeed:x.hiSeed;return id?'#'+s+' '+h(nm(id)):'Winner of match '+x.i}
function attendHTML(){var out=E.night7LeftOut(lg().rows,rp()),n=su().seeds.length,ask='';
 if(reseedAsk())ask='<div class="lkt-warn lkt-reseed" id="lkt-reseedask"><p><b>The shoot-up has already started.</b> The night 7 registered and paid ticks have changed since it was seeded. Reseed it?</p><div class="lkt-row"><button type="button" class="btn neon" data-act="reseed-yes" id="reseedyes">Reseed the shoot-up</button><button type="button" class="btn ghost" data-act="reseed-no" id="reseedno">Keep the current shoot-up</button></div></div>';
 else if(st.su&&st.su.abs!==absKey()&&st.su.keepAbs===absKey())ask='<p class="small muted" id="lkt-keptseeds">The shoot-up is kept with its earlier seeds. The night 7 ticks have changed since then.</p>';
 return ask+'<p class="small" id="lkt-leftout"><b>In the shoot-up:</b> '+n+' archers, registered and paid for night 7, in League Ladder order.'
  +(out.length?' <b>Not in the shoot-up:</b> '+out.map(function(o){return h(o.nm)+' ('+h(o.why)+')'}).join(', ')+'.':'')
  +' <button type="button" class="lkt-link" data-act="tab" data-tab="reg" id="gotoreg">Registered Archers and paid ticks</button></p>'}
function ladderViewHTML(){var S=su(),L=ladder(),cur=E.curMatch(L),n=S.seeds.length,rows=lg().rows,P=E.placings(S.seeds,L);
 if(n<2)return'<div class="card"><p>'+(n==1?h(nm(S.seeds[0]))+' is the only qualifier and wins without a match.':'Nobody has qualified yet.')+'</p></div>';
 var seedList=S.seeds.map(function(id,k){var r=rows.find(function(x){return x.id==id});return'<li>#'+(k+1)+' '+h(nm(id))+' <span class="muted">· '+fmt(r.t)+'</span></li>'}).join('');
 var rungs=L.map(function(x){var r=x.res,res=x.winnerId?h(nm(x.winnerId))+' won '+r.ta+'–'+r.tb+(r.how=='ctc'?' (closest to the X)':''):x.i==cur?(r.na+r.nb?'In progress · '+r.ta+'–'+r.tb:'Up next'):'Waiting';
  if(x.winnerId)res=h(nm(x.winnerId))+' wins · '+(x.res.winner=='lo'?x.res.ta+'–'+x.res.tb:x.res.tb+'–'+x.res.ta)+(r.how=='ctc'?' · closest to the X':'');
  var btn=x.i==cur?'<button type="button" class="btn neon" data-act="open" data-i="'+x.i+'" id="open-'+x.i+'">Score</button>':x.winnerId?'<button type="button" class="btn ghost" data-act="open" data-i="'+x.i+'">View</button>':'';
  return'<div class="lkt-rung'+(x.i==cur?' cur':'')+(x.winnerId?' done':'')+'" data-rung="'+x.i+'"><div class="lab">'+(x.final?'Final':'Match '+(x.i+1))+'</div><div class="pair">'+seedLbl(x,'lo')+' <span class="muted">v</span> '+seedLbl(x,'hi')+'</div><div class="resl">'+res+'</div>'+btn+'</div>'}).join('');
 var pl='<div class="card" id="lkt-places"><h3>Placings</h3>'+(P.length?'<table class="lkt-res"><thead><tr><th>Place</th><th class="nm">Archer</th><th>Seed</th><th class="nm">How</th></tr></thead><tbody>'+P.map(function(p){var lx=p.match==null?null:L[p.match];return'<tr data-place="'+p.place+'"><td><b>'+p.place+'</b></td><td class="nm">'+h(nm(p.id))+'</td><td>#'+(S.seeds.indexOf(p.id)+1)+'</td><td class="nm small">'+(p.place==1?(lx?'Won the final':'Only qualifier'):p.place==2?'Lost the final':'Lost '+(lx.final?'the final':'match '+(lx.i+1)))+'</td></tr>'}).join('')+'</tbody></table>':'<p class="small muted">Placings fill in as archers go out.</p>')+'</div>';
 return'<div class="card"><h3>Shoot-up ladder</h3><details id="lkt-seeds"'+(st.open.seeds?' open':'')+'><summary class="small">Seeds from the League Ladder ('+n+')</summary><ol class="tight small" style="list-style:none;padding-left:4px">'+seedList+'</ol></details>'
 +(S.cutTie?'<p class="lkt-warn">Tie for the last place: seeded by name on this test page.</p>':'')+attendHTML()+rungs
 +'<div class="lkt-row" style="margin-top:10px">'+(cur>=0?'<button type="button" class="btn ghost" data-act="sim" id="simone">Simulate this match</button><button type="button" class="btn ghost" data-act="simall" id="simall">Simulate whole shoot-up</button>':'')
 +'<button type="button" class="btn ghost'+(armed=='resetsu'?' armed':'')+'" data-act="resetsu" id="resetsu">'+(armed=='resetsu'?'Tap again to reset':'Reset and reseed')+'</button></div><p class="lkt-msg" role="status">'+h(msg)+'</p></div>'+pl}
function sideRows(m,x){var rows='',rl=0,rh=0;for(var k=0;k<E.ENDS;k++){var a=m.lo.e[k]||[],b=m.hi.e[k]||[],ca=m.lo.c[k]||[],cb=m.hi.c[k]||[];var sa=E.sum(a),sb=E.sum(b);rl+=sa;rh+=sb;
  rows+='<tr data-end="'+(k+1)+'"><td>'+(k+1)+'</td><td>'+a.map(function(v,j){return chip(v,ca[j])}).join('')+'</td><td>'+(a.length?sa:'')+'</td><td class="tot">'+(a.length?rl:'')+'</td><td>'+b.map(function(v,j){return chip(v,cb[j])}).join('')+'</td><td>'+(b.length?sb:'')+'</td><td class="tot">'+(b.length?rh:'')+'</td></tr>'}
 if(m.ctc)rows+='<tr data-ctc="1"><td>Tie</td><td colspan="3">'+(m.ctc=='lo'?'Closest to centre':'')+'</td><td colspan="3">'+(m.ctc=='hi'?'Closest to centre':'')+'</td></tr>';
 return rows}
function sheetHTML(i){var L=ladder(),x=L[i];if(!x){st.ui.view='ladder';return n7HTML()}var m=M(i),r=x.res,cur=E.curMatch(L),live=i==cur;
 var st1=r.winner?'<span id="lkt-winner">'+h(nm(x.winnerId))+' wins'+(r.how=='score'?' '+Math.max(r.ta,r.tb)+'–'+Math.min(r.ta,r.tb):' on closest to the X')+'</span>'
  :r.phase=='ctc'?'Tied '+r.ta+'–'+r.tb+' after 3 ends · one arrow each, closest to the X wins':(r.na+r.nb?'After end '+r.endsDone+' · '+r.ta+'–'+r.tb:'Not started');
 var btns='';
 if(live&&!r.winner){if(r.phase=='ends')btns='<button type="button" class="btn neon" data-act="score" id="scorebtn">Score end '+(r.endsDone+1)+'</button>';
  else btns='<p class="small">Whose arrow is closer to the X?</p><button type="button" class="btn neon" data-act="ctc" data-side="lo" id="ctc-lo">'+h(nm(x.lo))+'</button><button type="button" class="btn neon" data-act="ctc" data-side="hi" id="ctc-hi">'+h(nm(x.hi))+'</button>';
  btns+='<button type="button" class="btn ghost" data-act="sim" id="simone">Simulate this match</button>'}
 if(r.winner){if(!x.final)btns='<button type="button" class="btn neon" data-act="gonext" id="gonext">Next match: '+h(nm(x.winnerId))+' v #'+(x.hiSeed-1)+' '+h(nm(L[i+1].hi))+'</button>';else btns='<button type="button" class="btn neon" data-act="toladder" id="seeplaces">See final placings</button>';
  if(r.how=='ctc'&&!laterArrows(i))btns+='<button type="button" class="btn ghost" data-act="unctc" id="unctc">Change closest-to-X pick</button>'}
 return'<div class="card" id="lkt-sheet" data-match="'+i+'"><p class="small muted">Night 7 shoot-up · '+(x.final?'Final':'Match '+(i+1))+' · Score sheet</p><h2>'+seedLbl(x,'lo')+' v '+seedLbl(x,'hi')+'</h2>'
 +'<div class="lkt-wrap"><table class="lkt-sheet"><thead><tr><th>End</th><th colspan="3">'+h(nm(x.lo))+'</th><th colspan="3">'+h(nm(x.hi))+'</th></tr><tr><th></th><th>Arrows</th><th>End</th><th>Tot</th><th>Arrows</th><th>End</th><th>Tot</th></tr></thead><tbody>'+sideRows(m,x)+'</tbody></table></div>'
 +'<p class="small muted">11s: '+h(nm(x.lo))+' '+E.elevens(m.lo)+' · '+h(nm(x.hi))+' '+E.elevens(m.hi)+' · 12 calls used by end: '+h(nm(x.lo))+' '+[0,1,2].map(function(k){return E.callsInEnd(m.lo,k)}).join('/')+' · '+h(nm(x.hi))+' '+[0,1,2].map(function(k){return E.callsInEnd(m.hi,k)}).join('/')+' (allowed 1/1/3)</p>'
 +'<p class="lkt-status" id="lkt-status">'+st1+'</p><div class="lkt-row">'+btns+'<button type="button" class="btn ghost" data-act="toladder" id="toladder">Ladder</button></div><p class="lkt-msg" role="status">'+h(msg)+'</p></div>'}
function entryInfo(){var i=st.ui.i,L=ladder(),x=L[i],m=M(i),who=st.ui.who,s=m[who],stage=st.ui.stage,k=st.ui.k,per=stage=='ends'?E.PER:1;
 var arrows=stage=='ends'?(s.e[k]||[]):s.so.slice(k,k+1),calls=stage=='ends'?(s.c[k]||[]):s.soc.slice(k,k+1);
 return{i:i,L:L,x:x,m:m,who:who,s:s,stage:stage,k:k,per:per,arrows:arrows,calls:calls,full:arrows.length>=per}}
function entryHTML(){var I=entryInfo(),x=I.x;if(!x){st.ui.view='ladder';return n7HTML()}
 var id=x[I.who],seed=I.who=='lo'?x.loSeed:x.hiSeed,canC=!I.full&&E.canCall(I.m,I.who,I.stage,I.k)&&!I.x.res.winner;
 if(!canC&&st.ui.call)st.ui.call=false;
 var slots='';for(var j=0;j<I.per;j++){var a=I.arrows[j];slots+='<div class="lkt-slot'+(a!=null?' f'+(a=='12'?' v12':''):'')+'" data-slot="'+j+'">'+(a!=null?h(a):'')+'</div>'}
 var tot=E.sum(E.flat(I.s)),left=E.callLimit(I.k)-E.callsInEnd(I.s,I.k);
 var keys=E.KEYS.map(function(kk){var dis=I.full||(kk=='12'&&!st.ui.call);return'<button type="button" class="btn" data-act="key" data-k="'+kk+'" id="key-'+kk+'"'+(dis?' disabled':'')+'>'+kk+'</button>'}).join('');
 return'<div class="card" id="lkt-entry" data-who="'+I.who+'" data-stage="'+I.stage+'" data-k="'+I.k+'"><p class="small muted">'+(x.final?'Final':'Match '+(I.i+1))+' · '+(I.stage=='ends'?'End '+(I.k+1)+' of '+E.ENDS:'Shoot-off arrow '+(I.k+1)+' (for score)')+' · archer '+(I.who==FIRST?'1':'2')+' of 2</p>'
 +'<div class="lkt-who" id="lkt-who">#'+seed+' '+h(nm(id))+'</div><p class="small muted">Match total so far: '+tot+(I.stage=='ends'?' · 12 calls left this end: '+left+(I.k>=2?' (a call on every arrow allowed)':' (one per end)'):'')+'</p>'
 +'<div class="lkt-slots">'+slots+'</div>'
 +'<div class="lkt-row"><button type="button" class="btn'+(st.ui.call?' armed':' ghost')+'" data-act="call" id="callbtn" aria-pressed="'+!!st.ui.call+'"'+(canC?'':' disabled')+'>'+(st.ui.call?'12 called · tap to cancel':'Call 12')+'</button></div>'
 +'<div class="lkt-keys">'+keys+'</div>'
 +'<div class="lkt-row"><button type="button" class="btn ghost" data-act="undo" id="undobtn"'+(I.arrows.length?'':' disabled')+'>Undo</button><button type="button" class="btn next'+(I.full?' lit':'')+'" data-act="next" id="nextbtn"'+(I.full?'':' disabled')+'>Next</button><button type="button" class="btn ghost" data-act="tosheet" id="tosheet">Score sheet</button></div>'
 +'<p class="lkt-msg" role="status">'+h(msg)+'</p><p class="small muted">An uncalled arrow in the dot scores the ring it sits in. Next lights up after the last arrow; only Next moves on.</p></div>'}
function pot(){return E.prizePot(lg().archers,rp(),st.pot7!==false)}
function finalDone(){var L=ladder();return !!(L.length&&L[L.length-1].winnerId)||su().seeds.length==1}
function topThree(){var S=su(),L=ladder(),P=E.placings(S.seeds,L);return [1,2,3].map(function(pl){return P.find(function(x){return x.place==pl})})}
function potLink(){return'<button type="button" class="lkt-link" data-act="tab" data-tab="pot" id="gotopot">See results and winnings on the Prize Pot</button>'}
/* Night 7: only the 3 winners' names, no money, at the bottom once the final is done */
function threeWinnersHTML(){if(!finalDone())return'';var top=topThree(),lab=['1st','2nd','3rd'];
 return'<div class="card lkt-threewin" id="lkt-threewin"><h3>Winners</h3><ol class="lkt-threelist">'+top.map(function(x,k){return x?'<li data-win="'+(k+1)+'"><b>'+lab[k]+'</b> <span>'+h(nm(x.id))+'</span></li>':''}).join('')+'</ol><p class="small">'+potLink()+'</p></div>'}
/* Prize Pot tab, laid out like the real Lingkana Prize Pot page (lingkana.js lkPotView) */
function potPageHTML(){var p=pot(),done=finalDone();
 var rows=p.nights.map(function(n){var d=n.w<=6?E.NIGHTS[n.w-1][1]:E.NIGHT7.label;return'<tr data-potnight="'+n.w+'"><td>N'+n.w+' <span class="muted small">· '+h(d.replace(/^Wed /,''))+'</span></td><td>'+n.paid+'</td><td>$'+n.total+'</td></tr>'}).join('')
  +'<tr class="lkt-pottot"><td><b>Pot</b></td><td><b>'+p.entries+'</b></td><td><b>$'+p.pot+'</b></td></tr>';
 var res;
 if(!done)res='<p class="small muted" id="lkt-pot-wait">Winners appear when the final is done.</p>';
 else{var top=topThree(),prize=[p.first,p.second,p.third],lab=['1st','2nd','3rd'];
  res='<table class="lkt-res lkt-wintab" id="lkt-potwins"><thead><tr><th>Place</th><th class="nm">Archer</th><th>Winnings</th></tr></thead><tbody>'
  +top.map(function(x,k){return x?'<tr data-win="'+(k+1)+'"><td><b>'+lab[k]+'</b></td><td class="nm">'+h(nm(x.id))+'</td><td class="prize">$'+prize[k]+'</td></tr>':''}).join('')+'</tbody></table>'}
 return'<div class="card lk-potview" id="lkt-potview"><span class="lkt-kicker">Prize Pot</span>'
 +'<h2 class="lkt-potamt" id="lkt-potamt">$'+p.pot+' in the pot</h2>'
 +'<p>Live split 60 / 30 / 10: <b>$'+p.first+'</b> / <b>$'+p.second+'</b> / <b>$'+p.third+'</b>.</p>'
 +'<p class="small">'+p.entries+' shoots × $'+p.fee+'.</p>'
 +'<p class="small muted">The $25 range fee is paid to the venue and is not in this pot. Night 7 also puts $'+p.fee+' into the pot.'+(st.pot7===false?' (Night 7 is switched off in Test controls.)':'')+'</p>'
 +'<table class="lkt-res" id="lkt-potnights"><thead><tr><th class="nm">Night</th><th>Shoots</th><th>Total</th></tr></thead><tbody>'+rows+'</tbody></table>'
 +'<p class="small muted">$'+p.fee+' per shoot. Nights 1–6: each archer who shot that night. Nights 1–7: the paid ticks on the Registered Archers tab (the same ticks decide who is in the night 7 shoot-up).</p></div>'
 +'<div class="card lkt-winners" id="lkt-potresults"><h3>Results and winnings</h3>'+res+'</div>'}
/* Registered Archers tab, like the real Lingkana Registered Archers page (lkflow.js roster): a box per night,
   blue = registered for that night but not paid yet, ticked = paid. The host (Nathe) ticks and unticks paid here. */
function regHTML(){var A=lg().archers,R=rp(),nights=[1,2,3,4,5,6,7],ask='';
 if(reseedAsk())ask='<div class="lkt-warn lkt-reseed" id="lkt-reseedask"><p><b>The shoot-up has already started.</b> The night 7 registered and paid ticks have changed since it was seeded. Reseed it?</p><div class="lkt-row"><button type="button" class="btn neon" data-act="reseed-yes" id="reseedyes">Reseed the shoot-up</button><button type="button" class="btn ghost" data-act="reseed-no" id="reseedno">Keep the current shoot-up</button></div></div>';
 var list=A.slice().sort(function(a,b){return String(a.nm).localeCompare(String(b.nm))});
 var nreg=list.filter(function(a){return nights.some(function(w){return E.isReg(R,w,a.id)})}).length;
 function cell(a,w){var reg=E.isReg(R,w,a.id),paid=E.isPaid(R,w,a.id),tip=paid?'Paid':(reg?'Registered, not paid yet':'Not registered for this night');
  return'<td class="lkt-pcell'+(w==7?' n7':'')+'"><input type="checkbox" class="lk-paidbox'+(reg&&!paid?' lk-regd':'')+(!reg&&!paid?' lk-unreg':'')+'" data-paid="'+h(a.id)+'" data-night="'+w+'"'+(paid?' checked':'')+' aria-label="'+h(a.nm)+' night '+w+': '+tip+'" title="'+tip+'"></td>'}
 var rows=list.map(function(a){return'<tr data-reg-row="'+h(a.id)+'"><td class="nm">'+h(a.nm)+(a.guest?' <span class="muted small">(not registered)</span>':'')+'</td>'+nights.map(function(w){return cell(a,w)}).join('')+'</tr>'}).join('');
 var out=E.night7LeftOut(lg().rows,R);
 return ask+'<div class="card" id="lkt-roster"><h2>Registered Archers</h2>'
 +'<p class="small muted">'+nreg+' archers registered. <span class="lk-key lk-key-reg"></span> Blue = registered for that night, not paid yet. <span class="lk-key lk-key-paid"></span> Ticked = paid. Tap a box to tick or untick paid (host only on the real page).</p>'
 +'<div class="lkt-wrap"><table class="lkt-res lkt-roster"><thead><tr><th class="nm">Name</th>'+nights.map(function(w){return'<th'+(w==7?' class="n7"':'')+'>N'+w+'</th>'}).join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'
 +'<p class="small" id="lkt-reg-n7"><b>Night 7 shoot-up:</b> only archers registered and paid for night 7 are in. '+(out.length?'<b>Not in the shoot-up:</b> '+out.map(function(o){return h(o.nm)+' ('+h(o.why)+')'}).join(', ')+'.':'Everyone registered is paid for night 7.')+'</p>'
 +'<p class="small muted">Test data: the Guest Archer has scores on nights 2 and 4 but is not on the Registered Archers list. Like the real League Ladder, the scores stay on the ladder; the Guest Archer is left out of the night 7 shoot-up and adds nothing to the pot.</p></div>'}
function controlsHTML(){var pools=[[0,'All 18 archers'],[10,'Only 10 archers'],[7,'Only 7 archers'],[2,'Only 2 archers']];
 return'<details class="card" id="lkt-controls"'+(st.open.controls?' open':'')+'><summary><b>Test controls</b></summary>'
 +'<p class="small">Archers in the league (to test fewer archers in the shoot-up):</p><select id="poolsel" data-act="pool" aria-label="Archers in the league">'+pools.map(function(p){return'<option value="'+p[0]+'"'+(st.pool==p[0]?' selected':'')+'>'+p[1]+'</option>'}).join('')+'</select>'
 +'<p class="small" style="margin-top:10px">Shoot-up cut:</p><select id="cutsel" aria-label="Shoot-up cut"><option value="0"'+(cutNow()?'':' selected')+'>Everyone who shoots night 7</option><option value="12"'+(cutNow()==12?' selected':'')+'>Top 12 only (future leagues)</option></select>'
 +'<label class="small lkt-att"><input type="checkbox" id="pot7box"'+(st.pot7!==false?' checked':'')+'> Night 7 shooters add $10 each to the pot</label>'
 +'<div class="lkt-row" style="margin-top:10px"><button type="button" class="btn ghost" data-act="rand" id="randbtn">New random scores</button><button type="button" class="btn ghost" data-act="std" id="stdbtn"'+(st.rs?'':' disabled')+'>Back to standard test scores</button><button type="button" class="btn ghost'+(armed=='resetall'?' armed':'')+'" data-act="resetall" id="resetall">'+(armed=='resetall'?'Tap again to reset everything':'Reset everything')+'</button></div>'
 +'<p class="small muted">'+(st.rs?'Random score set '+st.rs+'.':'Standard test scores (hand-checked).')+' Changing scores or archers reseeds the shoot-up. All 18 names are the Lingkana registered archers. All scores are made-up test scores.</p></details>'}
/* ---------- actions ---------- */
function act(a,d){var keepArm=false;msg='';
 if(a=='tab'){st.ui.tab=d.tab;if(d.tab=='n7'&&st.ui.view!='entry'&&st.ui.view!='sheet')st.ui.view='ladder'}
 else if(a=='card'){st.cards[d.key]=!st.cards[d.key];if(!st.cards[d.key])delete st.cards[d.key]}
 else if(a=='open'){st.ui.i=+d.i;st.ui.view='sheet'}
 else if(a=='toladder'){st.ui.view='ladder'}
 else if(a=='tosheet'){st.ui.view='sheet';st.ui.call=false}
 else if(a=='score'){var L=ladder(),x=L[st.ui.i],m=M(st.ui.i),r=x.res;st.ui.call=false;
  if(r.phase=='ends'){var k=r.endsDone;st.ui.stage='ends';st.ui.k=k;st.ui.who=E.flat(m[FIRST]).length>=(k+1)*E.PER?SECOND:FIRST}
  else if(r.phase=='so'){st.ui.stage='so';st.ui.k=r.soK;st.ui.who=m[FIRST].so.length>r.soK?SECOND:FIRST}
  st.ui.view='entry'}
 else if(a=='key'){var I=entryInfo();if(I.full)return;var err=E.addArrow(I.m,I.who,I.stage,I.k,d.k,!!st.ui.call);if(err)msg=err;else st.ui.call=false}
 else if(a=='call'){st.ui.call=!st.ui.call}
 else if(a=='undo'){var J=entryInfo();if(laterArrows(J.i))msg='A later match has started, so this one can\'t be changed.';else if(!E.undoArrow(J.m,J.who,J.stage,J.k))msg='Nothing to undo here.'}
 else if(a=='next'){var N=entryInfo();if(!N.full)return;st.ui.call=false;if(N.who==FIRST)st.ui.who=SECOND;else st.ui.view='sheet'}
 else if(a=='ctc'){var c=ladder()[st.ui.i];if(c&&c.res.phase=='ctc')M(st.ui.i).ctc=d.side}
 else if(a=='unctc'){if(!laterArrows(st.ui.i))M(st.ui.i).ctc=null}
 else if(a=='gonext'){st.ui.i=st.ui.i+1;st.ui.view='sheet'}
 else if(a=='sim'){var cur=E.curMatch(ladder());if(cur>=0){E.simMatch(M(cur));st.ui.i=cur;st.ui.view='sheet'}}
 else if(a=='simall'){var g=0,cc;while((cc=E.curMatch(ladder()))>=0&&g++<20)E.simMatch(M(cc));st.ui.view='ladder';msg='Whole shoot-up simulated.'}
 else if(a=='reseed-yes'){st.su=null;su();msg='Shoot-up reseeded from the night 7 registered and paid ticks.'}
 else if(a=='reseed-no'){if(st.su)st.su.keepAbs=absKey();msg='Shoot-up kept with its earlier seeds.'}
 else if(a=='resetsu'){if(armed!='resetsu'){armed='resetsu';keepArm=true}else{st.su=null;su();msg='Shoot-up reset and reseeded.'}}
 else if(a=='resetall'){if(armed!='resetall'){armed='resetall';keepArm=true}else{try{localStorage.removeItem(KEY)}catch(e){}st=fresh();msg=''}}
 else if(a=='rand'){st.rs=1+Math.floor(Math.random()*999999);st.su=null}
 else if(a=='std'){st.rs=0;st.su=null}
 if(!keepArm)armed=null;save();render();
 if(a=='tab'||a=='open'||a=='score'||a=='gonext'||(a=='next'&&st.ui.view=='sheet')||a=='tosheet'||a=='toladder')try{window.scrollTo(0,0)}catch(e){}}
root.addEventListener('click',function(e){var b=e.target.closest('[data-act]');if(!b||b.disabled||b.tagName=='SELECT')return;act(b.dataset.act,b.dataset)});
root.addEventListener('change',function(e){if(e.target&&e.target.dataset&&e.target.dataset.paid){var pid=e.target.dataset.paid,pw=+e.target.dataset.night;E.setPaid(rp(),pw,pid,e.target.checked);save();render();return}
 if(e.target&&e.target.id=='poolsel'){st.pool=+e.target.value;st.su=null;save();render()}
 else if(e.target&&e.target.id=='pot7box'){st.pot7=e.target.checked;save();render()}
 else if(e.target&&e.target.id=='cutsel'){st.cut=+e.target.value;st.su=null;save();render()}
});
root.addEventListener('toggle',function(e){var t=e.target;if(!t||t.tagName!='DETAILS')return;var k=t.dataset.night?'n'+(t.dataset.night-1):t.id=='lkt-rules'?'rules':t.id=='lkt-seeds'?'seeds':t.id=='lkt-controls'?'controls':t.id=='lkt-attend'?'attend':t.id=='lkt-potbreak'?'pot':null;if(k){if(t.open)st.open[k]=true;else delete st.open[k];save()}},true);
render();
})();
