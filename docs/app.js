'use strict'
const version='1.0.18', $=id=>document.getElementById(id), main=$('main'), modal=$('modal')
const ico=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>'
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sign=n=>n<0?'−'+Math.abs(n):'+'+n
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
const tabs={character:'UserRound',abilities:'Swords',inventory:'Backpack',world:'Globe',assets:'Landmark',journal:'BookOpen'}
const label=s=>s[0].toUpperCase()+s.slice(1)
const route=()=>location.hash.slice(1)||'character'
const P=s=>'<p>'+esc(s)+'</p>'
const H=s=>'<h2>'+esc(s)+'</h2>'
const hint=s=>'<p class="note">'+esc(s)+'</p>'
const line=(s,v)=>'<div class="line"><span>'+esc(s)+'</span><b>'+esc(v)+'</b></div>'
const title=(s,tag='',action='')=>'<div class="title"><div><div class="eyebrow">'+esc(tag)+'</div><h1>'+esc(s)+'</h1></div>'+action+'</div>'
const link=(url,name,i='ChevronRight')=>'<a class="link" href="#'+url+'">'+ico(i)+esc(name)+'</a>'
const row=(id,name,info,extra,body,i='')=>'<details id="'+id+'"><summary>'+(i?ico(i):'')+'<div><strong>'+esc(name)+'</strong>'+(info?'<small>'+esc(info)+'</small>':'')+'</div>'+(extra?'<span class="tail">'+esc(extra)+'</span>':'')+ico('ChevronRight').replace('<svg','<svg class="chev"')+'</summary><div class="detail">'+body+'</div></details>'
const empty=(icon,name,body)=>'<div class="empty">'+ico(icon)+'<strong>'+esc(name)+'</strong>'+esc(body)+'</div>'
const stat=(icon,name,value)=>'<div class="stat">'+ico(icon)+'<div><div class="label">'+name+'</div><b>'+value+'</b></div></div>'
const chooser=(base,choices,active)=>'<div class="chooser">'+choices.map(([key,name])=>'<a href="#'+base+'/'+key+'"'+(key===active?' aria-current="page"':'')+'>'+esc(name)+'</a>').join('')+'</div>'
const search=(id,txt)=>'<label class="search">'+ico('Search')+'<input type="search" autocomplete="off" id="'+id+'" aria-label="'+txt+'" placeholder="'+txt+'"></label>'
let sheet,pc,world,rules,here='',focusBefore,searchIndex=[],statusTimer,waiting=false
const stored='edras-view-1'
let saved={}
try{saved=JSON.parse(sessionStorage.getItem(stored)||'{}')}catch{}
const meter=(i,n,v,m)=>'<div class="meter"><div class="flex"><span>'+ico(i)+n+'</span><b>'+v+' / '+m+'</b></div><div class="track"><i style="width:'+Math.min(100,100*v/m)+'%"></i></div></div>'
function character(){
 const names=['Strength','Dexterity','Constitution','Intelligence','Wisdom','Charisma']
 const symbols=['BicepsFlexed','Wind','HeartPulse','Brain','Eye','MessageCircle']
 const rows=names.map((n,i)=>'<tr class="'+(i===3?'best':'')+'"><td>'+ico(symbols[i])+n+'</td><td>'+pc.scores[i]+'</td><td>'+sign(pc.modifiers[i])+'</td><td class="'+([2,3].includes(i)?'prof':'')+'">'+sign(pc.saveBonuses[i])+'</td></tr>').join('')
 const skills=pc.checks.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(o=>line(o.name+' · '+o.ability,sign(o.bonus)+(pc.skills.includes(o.name)?' ◆':''))).join('')
 return '<section class="hero"><button class="art" id="art" aria-label="View full portrait of Nox" aria-haspopup="dialog"><img src="'+esc(pc.portrait)+'" alt="Nox on a sunlit forest path" fetchpriority="high">'+ico('Maximize2')+'</button><div class="copy"><div class="eyebrow">'+pc.race+'　·　Level '+pc.level+'</div><h1>'+esc(pc.name)+'</h1><div class="classline">'+pc.cls+'<span class="rank">'+pc.rank+'</span></div><div class="levels">'+meter('Heart','Hit points',pc.hp,pc.maxHp)+meter('Star','Experience',pc.xp,pc.nextXP)+'</div></div></section>'+
 '<div class="stats">'+stat('Shield','Armour class',pc.ac)+stat('Footprints','Speed',pc.speed+' ft')+stat('Zap','Initiative',sign(pc.initiative))+stat('Dices','Proficiency',sign(pc.pb))+'</div>'+
 '<div class="cols"><section>'+H('Ability scores')+'<table aria-label="Abilities and saving throws"><thead><tr><th>Ability</th><th>Score</th><th>Mod</th><th>Save</th></tr></thead><tbody>'+rows+'</tbody></table><p class="note legend"><span class="prof">Proficient</span></p>'+
 row('skills','Skills',pc.skills.join(' · '),'',skills,'ScrollText')+
 row('proficiency','Training & languages',pc.languages.join(' · '),'',line('Weapons','Simple weapons, tendrils')+line('Armour','Light and medium')+line('Tool',pc.tool)+line('Languages',pc.languages.join(' · '))+line('Background',pc.background.name),'BookOpen')+
 row('background',pc.background.name,'Background · '+pc.background.feature,'',line('Skills',pc.background.skills.join(' · '))+line('Languages',pc.background.languages.join(' · '))+P(pc.background.description),'BookOpen')+
 '</section><section>'+H('Gluttony')+line('Tendrils',pc.tendrils+' · '+pc.reach+' ft reach')+line('Feeding Reflex',pc.reflexes+' per turn')+line('Adaptations',pc.level===1?'Record only':rules.progress[pc.level-1][5]+' spaces')+line('Spell attack',sign(pc.spellAttack))+line('Spell save DC',pc.dc)+slotLine()+link('abilities','View actions & spells','Sparkles')+H('Condition')+line('Current state',pc.conditions.join(', ')||'Healthy')+line('Temporary HP',pc.temp)+line('Hit dice',pc.hd+' / 1d8')+line('Passive Perception',pc.passive)+line('Concentration',pc.concentration||'None')+'</section></div>'
}
function slotLine(){return '<div class="line"><span>Level 1 slots</span><b>'+[0,1].map(i=>'<i class="'+(pc.slots[0]>i?'on':'')+'"></i>').join('')+' '+pc.slots[0]+' / 2</b></div>'}
const digestionPath=()=> 'reference/features/book-'+rules.features.findIndex(x=>x.name.endsWith('· Digestion'))
function spell(s){return row('spell-'+slug(s.name),s.name,s.access+' · '+s.time+' · '+s.range,s.summary,
 '<div class="info">'+line('School',s.school)+line('Casting time',s.time)+line('Range',s.range)+line('Components',s.components)+line('Target',s.target)+line('Duration',s.duration)+'</div>'+P(s.description)+(s.scaling?P(s.scaling):'')+(s.name==='Drink the Blow'?link(digestionPath(),'Level 2 · Digestion','BookOpenText'):''),'Sparkles')}
function abilities(view='actions'){
 const tops=title('Abilities','Sin of Gluttony',link('reference','Class book','BookOpenText'))+'<div class="info">'+slotLine()+line('Concentration',pc.concentration||'None')+line('Adaptations',pc.level===1?'Record only':rules.progress[pc.level-1][5]+' spaces')+line('Spell attack',sign(pc.spellAttack))+line('Save DC',pc.dc)+'</div>'
 return tops+chooser('abilities',[['actions','Actions'],['features','Features'],['spells','Spells']],view)+
 (view==='spells'?H('Cantrips')+pc.spells.filter(s=>!s.level).map(spell).join('')+H('Level 1 spells')+pc.spells.filter(s=>s.level).map(spell).join(''):
 view==='features'?H('Class, race & background')+pc.features.map(([n,s,d])=>row('feature-'+slug(n),n,s,'',P(d))).join(''):
 H('Attacks & actions')+hint('Four tendrils · One independent Reflex on your turn')+pc.actions.map(([n,t,b,d,r,e])=>row('action-'+slug(n),n,t+' · '+r,b+' · '+d,P(e),'Swords')).join('')+H('Reactions')+pc.spells.filter(s=>s.time==='Reaction').map(spell).join('')+link('abilities/spells','All nine spells','WandSparkles'))
}
function inventory(view='carried'){
 const g=pc.coins
 return title('Inventory','Personal belongings','<div class="coin">'+ico('Coins')+g.gp+' gp</div>')+chooser('inventory',[['carried','On you'],['storage','Storage']],view)+
 (view==='storage'?empty('Backpack','No stored belongings','Nox has no recorded storage locations.'):H('Clothing')+pc.items.map(o=>row(o.id,o.name,'Worn','× '+o.quantity,P('Worn at character creation. Ordinary clothing provides no armour bonus.'),'Shirt')).join('')+H('Equipment')+line('Armour','Unarmoured · AC 10')+line('Carried weapons','None')+line('Attunement','0 / 3')+line('Purse',g.gp+' gp · '+g.sp+' sp · '+g.cp+' cp'))
}
const paragraphs=s=>s.split('\n\n').map(P).join('')
function encounter(x){
 const art=x.art?'<img loading="lazy" style="max-width:100%;height:auto" src="'+esc(x.art)+'" alt="'+esc(x.alt||x.name)+'">':''
 return row(x.id,x.name,x.firstSeen,'',art+paragraphs(x.desc))
}
let atlasCleanup
function atlasView(){
 const a=world.atlas
 return '<div class="atlasTools"><label for="mapSheet" class="srMap">Chart</label><select id="mapSheet">'+a.maps.map(m=>'<option value="'+m.key+'">'+esc(m.title)+'</option>').join('')+'</select><div class="atlasFind">'+search('atlasQuery','Find a place, trade or Dungeon')+'<div id="atlasList" hidden></div></div></div>'+
 '<div class="atlasFrame" id="viewportMap" tabindex="0" role="group" aria-label="Map of Edras. Use the arrow keys to pan, plus and minus to zoom."><img draggable="false" id="chart"><i id="atlasPin" hidden></i><span id="atlasWait" role="status">Loading chart…</span></div>'+
 '<div class="atlasControls"><button id="fitMap">Whole chart</button><span id="atlasZoom"></span><button id="lessMap" aria-label="Zoom out">−</button><button id="moreMap" aria-label="Zoom in">+</button><button id="bigMap" aria-label="Expand map">'+ico('Maximize2')+'</button></div>'+
 '<div id="atlasReadout" aria-live="polite"></div><section id="publicRecords"></section>'+
 '<details id="atlasGuide"><summary><div><strong>How the System maps Edras</strong><small>'+esc(a.date)+' · Shared survey</small></div>'+ico('ChevronRight')+'</summary><div class="detail">'+a.guide.map(P).join('')+'</div></details>'
}
function mountAtlas(id){
 const a=world.atlas,box=$('viewportMap'),img=$('chart'),pin=$('atlasPin'),pick=$('mapSheet'),query=$('atlasQuery'),list=$('atlasList'),info=$('atlasReadout')
 let selected=a.stops.find(t=>t.id===id),map,zoom=1,cx=.5,cy=.5,w,h,x,y,fit,items=[],coords=[],touch=new Map(),drag,dirty=false
 const key=k=>a.maps.find(m=>m.key===k)
 const norm=s=>s.toLowerCase().replaceAll('’',"'").trim()
 function point(t){
  if(!t)return
  if(map.region)return map.region===t.region?[t.u/2420,t.v/1670]:null
  if(map.key==='rosamund')return t.road?[(t.x-220)/450,(t.y-267)/315]:null
  if(map.key==='passages'&&!t.sea)return null
  return [t.x/1800,t.y/1260]
 }
 function paint(){
  if(!map||!box.clientWidth)return
  let W=box.clientWidth,H=box.clientHeight
  fit=Math.min(W/map.w,H/map.h);w=map.w*fit*zoom;h=map.h*fit*zoom
  const limit=(v,l,p)=>l<=p?.5:Math.min(1-p/(2*l),Math.max(p/(2*l),v))
  cx=limit(cx,w,W);cy=limit(cy,h,H)
  x=W/2-cx*w;y=H/2-cy*h
  img.style.width=w+'px';img.style.height=h+'px';img.style.transform='translate('+x+'px,'+y+'px)'
  const p=point(selected)
  pin.hidden=!p
  if(p){pin.style.left=x+p[0]*w+'px';pin.style.top=y+p[1]*h+'px'}
  $('atlasZoom').textContent=Number(zoom.toFixed(1))+'×'
  $('lessMap').disabled=zoom<=1;$('moreMap').disabled=zoom>=24
 }
function register(){
  const profiles=$('publicRecords'),ci=selected?.region||map.region||0
  const jump=(id,name,info='')=>'<button type="button" data-pin="'+id+'"><b>'+esc(name)+'</b><small>'+esc(info)+'</small></button>'
  const summaries=xs=>xs.map(e=>P(e.date+' · '+e.text)).join('')
  const notes=a.reports.slice().reverse()
  const badges={"guild-1":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#163f32\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M44 56Q17 46 24 20M24 33L16 26M29 44L35 25M33 33L30 22\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"3.4\"/><path d=\"M50 53L42 51L25 48L34 59L39 60L43 77L50 86Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M40 61L44 65\" fill=\"none\" stroke=\"#163f32\" stroke-width=\"2\"/><path d=\"M43 34Q37 31 44 21Q50 32 43 34\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><g transform=\"translate(100 0) scale(-1 1)\"><path d=\"M44 56Q17 46 24 20M24 33L16 26M29 44L35 25M33 33L30 22\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"3.4\"/><path d=\"M50 53L42 51L25 48L34 59L39 60L43 77L50 86Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M40 61L44 65\" fill=\"none\" stroke=\"#163f32\" stroke-width=\"2\"/><path d=\"M43 34Q37 31 44 21Q50 32 43 34\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><\/g><path d=\"M36 36H64L57 44H43Z\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><circle cx=\"50\" cy=\"80\" r=\"3\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><\/svg><\/div>","guild-2":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#231e29\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><circle cx=\"50\" cy=\"52\" r=\"30\" fill=\"#a87e37\" stroke=\"#dce8ed\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"52\" r=\"26\" fill=\"#f3bf55\" stroke=\"#211c2a\" stroke-width=\"2\"/><path d=\"M50.00 27.00L52.28 42.01L60.85 29.48L56.39 43.99L69.55 36.41L59.23 47.55L74.37 46.44L60.25 52.00L74.37 57.56L59.23 56.45L69.55 67.59L56.39 60.01L60.85 74.52L52.28 61.99L50.00 77.00L47.72 61.99L39.15 74.52L43.61 60.01L30.45 67.59L40.77 56.45L25.63 57.56L39.75 52.00L25.63 46.44L40.77 47.55L30.45 36.41L43.61 43.99L39.15 29.48L47.72 42.01Z\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2.6\"/><circle cx=\"50\" cy=\"52\" r=\"9\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><\/svg><\/div>","guild-3":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#873d2d\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M19 35L40 26L61 34L81 26V71L61 79L40 71L19 78Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M40 26L61 34V79L40 71Z\" fill=\"#d0ad77\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M24 59L31 45L53 50L69 42L76 50\" fill=\"none\" stroke=\"#873d2d\" stroke-width=\"2\"/><path d=\"M42 43H59V60H42Z\" fill=\"#873d2d\" stroke=\"#211c2a\" stroke-width=\"1\"/><\/svg><\/div>","guild-4":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#1c475d\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><circle cx=\"50\" cy=\"51\" r=\"32\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"4\"/><circle cx=\"50.0\" cy=\"25.0\" r=\"1.8\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"63.0\" cy=\"28.48\" r=\"1.8\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"72.52\" cy=\"38.0\" r=\"1.8\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"76.0\" cy=\"51.0\" r=\"1.8\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"72.52\" cy=\"64.0\" r=\"1.8\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"63.0\" cy=\"73.52\" r=\"1.8\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"50.0\" cy=\"77.0\" r=\"1.8\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"37.0\" cy=\"73.52\" r=\"1.8\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"27.48\" cy=\"64.0\" r=\"1.8\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"24.0\" cy=\"51.0\" r=\"1.8\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"27.48\" cy=\"38.0\" r=\"1.8\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"37.0\" cy=\"28.48\" r=\"1.8\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><path d=\"M23 60Q50 20 77 60L70 63H30Z\" fill=\"#211c2a\" stroke=\"#fff4d3\" stroke-width=\"1.6\"/><path d=\"M34 55Q50 38 66 55\" fill=\"none\" stroke=\"#f3bf55\" stroke-width=\"2\"/><\/svg><\/div>","guild-5":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#191c24\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M36 77L34 59L22 45Q19 36 29 40L37 47L34 27Q37 21 41 26L45 43L44 21Q47 15 51 21L53 42L56 24Q60 20 63 26L62 47L68 36Q74 33 74 40L66 60L61 78Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M55 34L63 35\" fill=\"none\" stroke=\"#f3bf55\" stroke-width=\"5\"/><path d=\"M23 65q8 -6 17 0t18 0t17 0\" fill=\"none\" stroke=\"#8796ae\" stroke-width=\"4\"/><path d=\"M23 73q8 -6 17 0t18 0t17 0\" fill=\"none\" stroke=\"#8796ae\" stroke-width=\"4\"/><path d=\"M23 81q8 -6 17 0t18 0t17 0\" fill=\"none\" stroke=\"#8796ae\" stroke-width=\"4\"/><\/svg><\/div>","guild-6":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#842228\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M22 24Q18 88 76 74L72 40Q28 71 26 23Z\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M59 49L54 59L63 58L56 74\" fill=\"none\" stroke=\"#842228\" stroke-width=\"4\"/><path d=\"M73 40L77 74\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"4\"/><\/svg><\/div>","guild-7":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#374351\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><circle cx=\"50.0\" cy=\"21.0\" r=\"4.6\" fill=\"#ed9855\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"73.45\" cy=\"32.3\" r=\"4.6\" fill=\"#ed9855\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"79.25\" cy=\"57.68\" r=\"4.6\" fill=\"#ed9855\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"63.02\" cy=\"78.03\" r=\"4.6\" fill=\"#ed9855\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"36.98\" cy=\"78.03\" r=\"4.6\" fill=\"#ed9855\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"20.75\" cy=\"57.68\" r=\"4.6\" fill=\"#ed9855\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"26.55\" cy=\"32.3\" r=\"4.6\" fill=\"#ed9855\" stroke=\"none\" stroke-width=\"2\"/><path d=\"M33 55a17 21 0 1 1 34 0l-4 14\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"2.2\"/><path d=\"M38 55a12 16 0 1 1 24 0l-4 12\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"2.2\"/><path d=\"M43 55a7 11 0 1 1 14 0l-4 9\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"2.2\"/><path d=\"M48 55a2 6 0 1 1 4 0l-4 7\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"2.2\"/><path d=\"M48 57L45 70M40 59L37 65\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"2\"/><\/svg><\/div>","guild-8":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#996224\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M26 72V30H74V72ZM26 30L50 18L74 30M35 31V70M48 31V70M61 31V70M73 31L86 24V63L73 72\" fill=\"none\" stroke=\"#211c2a\" stroke-width=\"3\"/><path d=\"M25 58Q26 31 51 40L69 52L53 62Z\" fill=\"#f3bf55\" stroke=\"#211c2a\" stroke-width=\"2.6\"/><circle cx=\"48\" cy=\"47\" r=\"3\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"67\" cy=\"52\" r=\"4\" fill=\"#fbada0\" stroke=\"none\" stroke-width=\"2\"/><path d=\"M33 59L32 66M39 60V67M46 61V67\" fill=\"none\" stroke=\"#ffb694\" stroke-width=\"4\"/><\/svg><\/div>","guild-9":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#29244c\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M50.00 16.00L52.49 36.87L61.97 18.11L57.17 38.57L72.50 24.19L60.99 41.78L80.31 33.50L63.48 46.09L84.47 44.92L64.35 51.00L84.47 57.08L63.48 55.91L80.31 68.50L60.99 60.22L72.50 77.81L57.18 63.43L61.97 83.89L52.49 65.13L50.00 86.00L47.51 65.13L38.03 83.89L42.82 63.43L27.50 77.81L39.01 60.22L19.69 68.50L36.52 55.91L15.53 57.08L35.65 51.00L15.53 44.92L36.52 46.09L19.69 33.50L39.01 41.78L27.50 24.19L42.83 38.57L38.03 18.11L47.51 36.87Z\" fill=\"#902934\" stroke=\"none\" stroke-width=\"2.6\"/><circle cx=\"50\" cy=\"51\" r=\"28\" fill=\"#aa3040\" stroke=\"#ea7862\" stroke-width=\"2\"/><path d=\"M30 41L41 50L48 36L53 42L52 46L57 45L61 50L70 41L65 62H35Z\" fill=\"#501c32\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M36 65H64\" fill=\"none\" stroke=\"#ed856b\" stroke-width=\"3\"/><\/svg><\/div>","guild-10":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#245145\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M21 66Q30 58 42 68T77 66M28 74L71 74\" fill=\"none\" stroke=\"#90bd84\" stroke-width=\"3\"/><path d=\"M31 25H61V44L73 51H39L31 44Z\" fill=\"#c08bd9\" stroke=\"#fff4d3\" stroke-width=\"2.6\"/><path d=\"M31 44V62M61 45V62M40 51V75M73 51V73\" fill=\"none\" stroke=\"#cb96e8\" stroke-width=\"4\"/><circle cx=\"31\" cy=\"62\" r=\"4\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"61\" cy=\"62\" r=\"4\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"40\" cy=\"75\" r=\"4\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"73\" cy=\"73\" r=\"4\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2\"/><\/svg><\/div>","guild-11":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#192e4a\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M32 36Q12 60 39 72Q65 87 77 56Q81 37 56 27\" fill=\"none\" stroke=\"#dce8ed\" stroke-width=\"9\"/><path d=\"M20 60Q40 60 43 32L41 21M50 26Q45 65 79 40\" fill=\"none\" stroke=\"#eb6143\" stroke-width=\"4\"/><\/svg><\/div>","guild-12":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#152538\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M17 55L23 52V34L29 25L35 34V52L42 44L50 52V39L59 32L66 39V51L72 51V23M72 33L80 28H72M24 65Q39 61 46 67T76 65M34 74L54 75\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"2.5\"/><\/svg><\/div>","guild-13":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#20362f\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M22 38L12 62H33Z\" fill=\"#90bd84\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M22 55V70M40 70L43 56H50\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"3\"/><g transform=\"translate(100 0) scale(-1 1)\"><path d=\"M22 38L12 62H33Z\" fill=\"#90bd84\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M22 55V70M40 70L43 56H50\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"3\"/><\/g><path d=\"M28 42L71 23M41 35L34 25M55 30L59 20M51 33L66 37\" fill=\"none\" stroke=\"#dce8ed\" stroke-width=\"3.5\"/><\/svg><\/div>","guild-14":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#dac498\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M27 54C20 14 67 14 70 42L78 52L66 55L62 65H30Z\" fill=\"#661c35\" stroke=\"#211c2a\" stroke-width=\"2.6\"/><path d=\"M53 44H65M55 40L57 47M61 40L63 47M33 65Q17 85 42 72Q59 56 60 84M40 66L42 73L31 81\" fill=\"none\" stroke=\"#aa7221\" stroke-width=\"2\"/><\/svg><\/div>","guild-15":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#e7d8b8\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M18 51H78L68 62H32Z\" fill=\"#9b4428\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M49 20V48H24Z M54 25L71 47H54Z\" fill=\"#397454\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M46 62Q46 75 29 75L26 70M46 67L42 81L36 84\" fill=\"none\" stroke=\"#513a2c\" stroke-width=\"2.4\"/><g transform=\"translate(100 0) scale(-1 1)\"><path d=\"M46 62Q46 75 29 75L26 70M46 67L42 81L36 84\" fill=\"none\" stroke=\"#513a2c\" stroke-width=\"2.4\"/><\/g><\/svg><\/div>","guild-16":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#dac49c\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M71 70A27 27 0 1 1 76 45\" fill=\"none\" stroke=\"#211c2a\" stroke-width=\"2\"/><circle cx=\"67.24\" cy=\"73.06\" r=\"6.5\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"51.74\" cy=\"78.95\" r=\"6.5\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"35.63\" cy=\"75.03\" r=\"6.5\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"24.55\" cy=\"62.69\" r=\"6.5\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"22.41\" cy=\"46.24\" r=\"6.5\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"29.93\" cy=\"31.47\" r=\"6.5\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"44.5\" cy=\"23.55\" r=\"6.5\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"60.99\" cy=\"25.25\" r=\"6.5\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"73.63\" cy=\"35.98\" r=\"6.5\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"67.24\" cy=\"73.06\" r=\"3.8\" fill=\"#dcc79e\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"51.74\" cy=\"78.95\" r=\"3.8\" fill=\"#dcc79e\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"35.63\" cy=\"75.03\" r=\"3.8\" fill=\"#dcc79e\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"24.55\" cy=\"62.69\" r=\"3.8\" fill=\"#dcc79e\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"22.41\" cy=\"46.24\" r=\"3.8\" fill=\"#dcc79e\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"29.93\" cy=\"31.47\" r=\"3.8\" fill=\"#dcc79e\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"44.5\" cy=\"23.55\" r=\"3.8\" fill=\"#dcc79e\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"60.99\" cy=\"25.25\" r=\"3.8\" fill=\"#dcc79e\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"73.63\" cy=\"35.98\" r=\"3.8\" fill=\"#dcc79e\" stroke=\"none\" stroke-width=\"2\"/><path d=\"M65 52H80V61H65Z\" fill=\"#a42621\" stroke=\"none\" stroke-width=\"2.6\"/><circle cx=\"68\" cy=\"63\" r=\"3\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"78\" cy=\"63\" r=\"3\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><\/svg><\/div>","guild-17":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#f2e1bb\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M26 76L66 32M72 76L32 32\" fill=\"none\" stroke=\"#211c2a\" stroke-width=\"3\"/><path d=\"M65 31L79 47L56 41ZM32 31L17 46L42 42Z\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M35 28L78 16L42 35Z\" fill=\"#eb6143\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M33.00 16.00L35.66 24.38L44.26 22.50L38.33 29.00L44.26 35.50L35.66 33.62L33.00 42.00L30.34 33.62L21.74 35.50L27.67 29.00L21.74 22.50L30.33 24.38Z\" fill=\"#bb2828\" stroke=\"none\" stroke-width=\"2.6\"/><\/svg><\/div>","guild-18":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#142e4b\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M54 17L60 34L48 34Z\" fill=\"#dce8ed\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M54 28V84\" fill=\"none\" stroke=\"#f3bf55\" stroke-width=\"4\"/><path d=\"M57 38Q43 31 24 45L18 67Q31 51 44 58L35 77Q62 59 57 38Z\" fill=\"#75bff2\" stroke=\"none\" stroke-width=\"2.6\"/><circle cx=\"54\" cy=\"39\" r=\"5\" fill=\"#80cee2\" stroke=\"none\" stroke-width=\"2\"/><\/svg><\/div>","guild-19":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#e5d4ae\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M22 36Q18 72 55 57Q84 45 76 77Q65 55 40 76Q10 81 22 36M21 41L34 21L39 28L60 28L54 42L39 46L34 53Z\" fill=\"#227353\" stroke=\"none\" stroke-width=\"2.6\"/><circle cx=\"41\" cy=\"34\" r=\"3\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2\"/><path d=\"M51 40L68 46\" fill=\"none\" stroke=\"#eb6143\" stroke-width=\"4\"/><path d=\"M65 39L82 44L78 53L63 46Z\" fill=\"#b22c25\" stroke=\"none\" stroke-width=\"2.6\"/><\/svg><\/div>","guild-20":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#b37224\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M19 56H81Q50 106 19 56\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M50 49Q26 47 48 18Q46 31 60 35Q71 43 50 49\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M32 64Q50 49 68 64Q50 79 32 64\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><circle cx=\"50\" cy=\"64\" r=\"7\" fill=\"#499c94\" stroke=\"none\" stroke-width=\"2\"/><circle cx=\"50\" cy=\"64\" r=\"3\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><\/svg><\/div>","guild-21":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#ebd8ae\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M27 23H67V75H27Z\" fill=\"#334d83\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M56 28L76 22L81 64L57 77Q68 51 56 28\" fill=\"#fff4d3\" stroke=\"#211c2a\" stroke-width=\"1\"/><path d=\"M24 30H34\" fill=\"none\" stroke=\"#eb6143\" stroke-width=\"3.5\"/><path d=\"M24 41H34\" fill=\"none\" stroke=\"#eb6143\" stroke-width=\"3.5\"/><path d=\"M24 52H34\" fill=\"none\" stroke=\"#eb6143\" stroke-width=\"3.5\"/><path d=\"M24 63H34\" fill=\"none\" stroke=\"#eb6143\" stroke-width=\"3.5\"/><\/svg><\/div>","guild-22":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#872d38\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M45 24L22 31Q16 63 45 81\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"4\"/><g transform=\"translate(100 0) scale(-1 1)\"><path d=\"M45 24L22 31Q16 63 45 81\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"4\"/><\/g><path d=\"M30 51H71Q54 78 30 51\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M32 66Q49 77 68 66\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"3\"/><path d=\"M39 51L56 32M46 44L39 36M50 40L63 39\" fill=\"none\" stroke=\"#90bd84\" stroke-width=\"4\"/><\/svg><\/div>","guild-23":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#2d2935\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M24 73Q16 25 83 20L49 43L75 35L44 54L65 49L32 78Z\" fill=\"#d67848\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M25 70Q16 37 64 27L36 48L55 42Z\" fill=\"#53c8bb\" stroke=\"none\" stroke-width=\"2.6\"/><\/svg><\/div>","guild-24":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#673234\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><circle cx=\"50\" cy=\"52\" r=\"32\" fill=\"#c48342\" stroke=\"none\" stroke-width=\"2\"/><path d=\"M50 21C37 21 17 60 36 72Q51 85 67 70C83 55 59 20 50 21\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M49 23L44 39L55 45L47 52L54 66M53 45L64 39\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"3\"/><\/svg><\/div>","guild-25":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#263e62\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M19 20H81V78H19Z\" fill=\"#6786a2\" stroke=\"#dce8ed\" stroke-width=\"2.6\"/><path d=\"M27.00 36.00L28.16 38.84L31.00 40.00L28.16 41.16L27.00 44.00L25.84 41.16L23.00 40.00L25.84 38.84Z\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M32.00 25.00L33.16 27.84L36.00 29.00L33.16 30.16L32.00 33.00L30.84 30.16L28.00 29.00L30.84 27.84Z\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M43.00 31.00L44.16 33.84L47.00 35.00L44.16 36.16L43.00 39.00L41.84 36.16L39.00 35.00L41.84 33.84Z\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M51.00 24.00L52.16 26.84L55.00 28.00L52.16 29.16L51.00 32.00L49.84 29.16L47.00 28.00L49.84 26.84Z\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M60.00 34.00L61.16 36.84L64.00 38.00L61.16 39.16L60.00 42.00L58.84 39.16L56.00 38.00L58.84 36.84Z\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M70.00 25.00L71.16 27.84L74.00 29.00L71.16 30.16L70.00 33.00L68.84 30.16L66.00 29.00L68.84 27.84Z\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M73.00 38.00L74.16 40.84L77.00 42.00L74.16 43.16L73.00 46.00L71.84 43.16L69.00 42.00L71.84 40.84Z\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M29 67L26 52L36 46L56 48L61 42L66 46L74 51L69 56L62 54L56 70H50L49 60L39 60L36 70Z\" fill=\"#15294a\" stroke=\"none\" stroke-width=\"2.6\"/><\/svg><\/div>","guild-26":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#912634\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M25 24L72 74M47 21L79 55M20 48L48 79\" fill=\"none\" stroke=\"#f3bf55\" stroke-width=\"6\"/><path d=\"M25 30Q50 20 75 30Q73 70 50 80Q28 70 25 30Z\" fill=\"#fff4d3\" stroke=\"#211c2a\" stroke-width=\"2.6\"/><path d=\"M33 42Q47 43 42 61Q32 57 33 42M54 44L69 42Q62 56 54 44\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2.6\"/><\/svg><\/div>","guild-27":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#1c3751\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M25 42H75V48H68V64H76V69H82V74H18V69H24V64H32V48H25Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M31 49H67M32 63H68\" fill=\"none\" stroke=\"#b3aa9e\" stroke-width=\"1\"/><path d=\"M40 65Q44 49 61 53Q57 67 40 65\" fill=\"#f3bf55\" stroke=\"#9d7522\" stroke-width=\"1\"/><\/svg><\/div>","guild-28":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#e7ddc2\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M35 27L67 20L72 32L45 42Z\" fill=\"#b37a27\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M45 42Q33 61 52 71\" fill=\"none\" stroke=\"#3388b6\" stroke-width=\"5\"/><path d=\"M35 73L31 51M20 51Q31 40 43 51M23 60L31 48L39 58\" fill=\"none\" stroke=\"#317352\" stroke-width=\"3\"/><g transform=\"translate(100 0) scale(-1 1)\"><path d=\"M35 73L31 51M20 51Q31 40 43 51M23 60L31 48L39 58\" fill=\"none\" stroke=\"#317352\" stroke-width=\"3\"/><\/g><\/svg><\/div>","guild-29":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#d4a544\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M21 26H79\" fill=\"none\" stroke=\"#211c2a\" stroke-width=\"5\"/><path d=\"M22 28l-8 21\" fill=\"none\" stroke=\"#211c2a\" stroke-width=\"1.8\"/><path d=\"M12 48h5l2 4v6l-4 4l-5 -4v-6Z\" fill=\"#a13820\" stroke=\"#211c2a\" stroke-width=\"1\"/><path d=\"M31 28l-8 32\" fill=\"none\" stroke=\"#211c2a\" stroke-width=\"1.8\"/><path d=\"M21 59h5l2 4v6l-4 4l-5 -4v-6Z\" fill=\"#a13820\" stroke=\"#211c2a\" stroke-width=\"1\"/><path d=\"M40 28l-8 21\" fill=\"none\" stroke=\"#211c2a\" stroke-width=\"1.8\"/><path d=\"M30 48h5l2 4v6l-4 4l-5 -4v-6Z\" fill=\"#a13820\" stroke=\"#211c2a\" stroke-width=\"1\"/><path d=\"M49 28l-8 32\" fill=\"none\" stroke=\"#211c2a\" stroke-width=\"1.8\"/><path d=\"M39 59h5l2 4v6l-4 4l-5 -4v-6Z\" fill=\"#a13820\" stroke=\"#211c2a\" stroke-width=\"1\"/><path d=\"M58 28l-8 21\" fill=\"none\" stroke=\"#211c2a\" stroke-width=\"1.8\"/><path d=\"M48 48h5l2 4v6l-4 4l-5 -4v-6Z\" fill=\"#a13820\" stroke=\"#211c2a\" stroke-width=\"1\"/><path d=\"M67 28l-8 32\" fill=\"none\" stroke=\"#211c2a\" stroke-width=\"1.8\"/><path d=\"M57 59h5l2 4v6l-4 4l-5 -4v-6Z\" fill=\"#a13820\" stroke=\"#211c2a\" stroke-width=\"1\"/><path d=\"M76 28l-8 21\" fill=\"none\" stroke=\"#211c2a\" stroke-width=\"1.8\"/><path d=\"M66 48h5l2 4v6l-4 4l-5 -4v-6Z\" fill=\"#a13820\" stroke=\"#211c2a\" stroke-width=\"1\"/><\/svg><\/div>","guild-30":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#9facbb\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M26 22H73L76 53Q64 49 52 54T23 54Z\" fill=\"#29537d\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M35 32H65M34 39H47M55 39H69\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"2\"/><path d=\"M24 57H74V68L63 80V63H55V70L47 80L40 70V62H34V72L24 63Z\" fill=\"#29537d\" stroke=\"none\" stroke-width=\"2.6\"/><\/svg><\/div>","guild-31":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#152958\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M34.00 29.00L36.82 40.18L46.73 34.27L40.82 44.18L52.00 47.00L40.82 49.82L46.73 59.73L36.82 53.82L34.00 65.00L31.18 53.82L21.27 59.73L27.18 49.82L16.00 47.00L27.18 44.18L21.27 34.27L31.18 40.18Z\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M69.00 30.00L71.67 40.56L81.02 34.98L75.44 44.33L86.00 47.00L75.44 49.67L81.02 59.02L71.67 53.44L69.00 64.00L66.33 53.44L56.98 59.02L62.56 49.67L52.00 47.00L62.56 44.33L56.98 34.98L66.33 40.56Z\" fill=\"#dce8ed\" stroke=\"none\" stroke-width=\"2.6\"/><\/svg><\/div>","guild-32":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#28526a\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M17 27L78 35L71 40L26 38L19 65L76 65L83 70L23 74Z\" fill=\"#65984e\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M27 38l4 6l4 -6ZM27 66l4 -6l4 6Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M36 38l4 6l4 -6ZM36 66l4 -6l4 6Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M45 38l4 6l4 -6ZM45 66l4 -6l4 6Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M54 38l4 6l4 -6ZM54 66l4 -6l4 6Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M63 38l4 6l4 -6ZM63 66l4 -6l4 6Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M34 55Q43 44 55 51L62 47L72 54L54 56L53 61H49V57L39 56L26 59Z\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><\/svg><\/div>","guild-33":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#792533\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M50 18Q68 18 68 35V64Q68 78 50 78Q32 78 32 64V35Q32 18 50 18Z\" fill=\"none\" stroke=\"#f3bf55\" stroke-width=\"4\"/><path d=\"M31 82H69\" fill=\"none\" stroke=\"#f3bf55\" stroke-width=\"3\"/><path d=\"M42 67Q30 47 58 32Q66 57 42 67\" fill=\"#7ab880\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M42 67L53 43\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"1.4\"/><\/svg><\/div>","guild-34":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#30234d\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M50.00 14.00L52.51 23.94L61.31 18.69L56.06 27.49L66.00 30.00L56.06 32.51L61.31 41.31L52.51 36.06L50.00 46.00L47.49 36.06L38.69 41.31L43.94 32.51L34.00 30.00L43.94 27.49L38.69 18.69L47.49 23.94Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M50 33V54\" fill=\"none\" stroke=\"#f3bf55\" stroke-width=\"2\"/><path d=\"M46 50H54L57 61H43Z\" fill=\"#f3bf55\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M18 55L43 67L62 66L79 56L70 71L48 81L33 73Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><\/svg><\/div>","guild-35":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#586473\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M24 72L76 46\" fill=\"none\" stroke=\"#fff4d3\" stroke-width=\"5\"/><path d=\"M20 74L30 69\" fill=\"none\" stroke=\"#90bd84\" stroke-width=\"6\"/><path d=\"M36 65L28 72L35 37L50 26L61 34L82 32L60 40L49 55Z\" fill=\"#46b6db\" stroke=\"#211c2a\" stroke-width=\"1\"/><path d=\"M37 55L39 37L57 36L51 52Z\" fill=\"#f79347\" stroke=\"none\" stroke-width=\"2.6\"/><circle cx=\"52\" cy=\"32\" r=\"2\" fill=\"#211c2a\" stroke=\"none\" stroke-width=\"2\"/><\/svg><\/div>","guild-36":"<div class=\"guildShield\"><svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 112\" width=\"100\" height=\"112\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M3 5H97V55Q96 88 50 109Q4 88 3 55Z\" fill=\"#402037\" stroke=\"#b2915a\" stroke-width=\"2\"/><path d=\"M9 11H91V54Q90 84 50 102Q10 84 9 54Z\" fill=\"none\" stroke=\"#e5c995\" stroke-width=\"0.9\"/><path d=\"M23 55L72 50L77 66L26 75Z\" fill=\"#ae8e94\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M40 54L64 51L47 67Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M12 14H51L26 48L31 75L17 62Z\" fill=\"#804168\" stroke=\"none\" stroke-width=\"2.6\"/><path d=\"M83 32L58 36L44 30L42 34L47 38L30 40L33 48L54 49L70 43L82 44Z\" fill=\"#fff4d3\" stroke=\"none\" stroke-width=\"2.6\"/><\/svg><\/div>"}
const observations=items=>(items||[]).slice().reverse().map(e=>P(e.date+' · '+e.sense+' · '+e.text)+(e.prior?'<details><summary>Earlier account</summary><div class="detail">'+Object.entries(e.prior).map(([key,v])=>line(key,v)).join('')+'</div></details>':'')).join('')
  const dungeon=(d,local=false)=>{
   const prefix=(local?'here-':'public-')+d.id
   const floor=(f,i)=>row(prefix+'-floor-'+(i+1),(i+1)+' · '+f.name,f.guard,'',
    observations(f.reports)+(f.desc?P(f.desc):'')+line('Recorded encounters',f.regular)+line('Elites',f.elite)+line('Floor Boss',f.guard)+line('Common finds',f.finds)+(f.unusual?line('Other recorded finds',f.unusual):''))
   let body=''
   if(d.records.length>12){
    for(let i=0;i<d.records.length;i+=10){
     const part=d.records.slice(i,i+10)
     body+=row(prefix+'-span-'+i,'Floors '+(i+1)+'–'+(i+part.length),part[0].name.split(' · ')[0]+' to '+part.at(-1).name.split(' · ')[0],'',part.map((f,j)=>floor(f,i+j)).join(''))
    }
   }else body=d.records.map(floor).join('')
   return row(prefix,d.name,[d.info,d.kind,'Rank '+d.rank,d.floors+' floors'].join(' · '),'',
    observations(d.reports)+paragraphs(d.desc)+line('Last recorded Dungeon Boss',d.boss)+(local?'':jump(d.place,'Show on map',d.info))+
    '<h3>Floor records</h3>'+hint('Encounters and finds reflect earlier visits. Conditions can change between descents.')+body)
  }
  const guild=g=>row('public-'+g.id,g.name,g.info,'',(badges[g.id]||'')+paragraphs(g.desc)+g.people.map(p=>row('public-'+p.id,p.name,p.role+' · '+p.info,'',P(p.detail)+(p.bio?P(p.bio):''))).join(''))
  const country=(n,i)=>{
   const group=a.groups.filter(g=>g.nation===n.short)
   return row('public-'+n.id,n.name,n.info,'',
    jump(n.capital,'Locate '+n.info.split(' · ')[0],'Capital')+summaries(notes.filter(e=>e.regions.includes(i+1)).slice(0,8))+
    n.parts.map(([label,s])=>'<h3>'+esc(label)+'</h3>'+P(s)).join('')+H('Guilds & adventurers')+group.map(guild).join('')+
    H('Dungeons')+n.dungeons.map(b=>dungeon(b)).join('')+
    '<button data-region="'+(i+1)+'">Open regional map</button>')
  }
  const order=a.countries.map((n,i)=>i).sort((i,j)=>(j+1===ci)-(i+1===ci))
  profiles.innerHTML='<div class="eyebrow">Public Register · '+esc(a.date)+'</div>'+
    (notes.length?row('dispatches','Recent reports',notes[0].date,'',summaries(notes.slice(0,30))):'')+
    H('The Twelve Nations')+order.map(i=>country(a.countries[i],i)).join('')
  profiles.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   if(b.dataset.pin)locate(a.stops.find(t=>t.id===b.dataset.pin))
   if(b.dataset.region){selected=null;loadChart(a.maps[Number(b.dataset.region)+4].key)}
   box.scrollIntoView({block:'center'})
  }
  if(selected){
   const t=selected,n=a.countries[ci-1],ds=n.dungeons.filter(d=>d.place===t.id)
   const wrap=document.createElement('div');wrap.className='townEntry'
   wrap.innerHTML=observations(t.reports)+paragraphs(t.desc)+P(t.access)+(t.residents?line('Residents',t.residents.toLocaleString('en-US')):'')+
    '<dl><dt>Market area</dt><dd>'+esc(t.district)+'</dd><dt>Local trade</dt><dd>'+esc(t.supply)+'</dd><dt>In demand</dt><dd>'+esc(t.need)+'</dd></dl>'+
    summaries(notes.filter(e=>e.stops.includes(t.id)))+
    (t.near?jump(t.near,'Nearby market',a.stops.find(s=>s.id===t.near).name):'')+
    (t.wards?row('wards','City wards','Ravenport','',paragraphs(t.extra)+t.wards.map(w=>P(w.name+' · '+w.desc)).join('')):'')+
    (ds.length?row('local-dungeons','Dungeons',ds.length+' recorded','',ds.map(b=>dungeon(b,true)).join('')):'')+
    '<button id="profileNav">'+esc(n.name)+' · Public Register</button>'
   info.append(wrap)
   wrap.onclick=e=>{const b=e.target.closest('button');if(b?.dataset.pin){locate(a.stops.find(s=>s.id===b.dataset.pin));box.scrollIntoView({block:'center'})}}
   $('profileNav').onclick=()=>openRecord(n.id)
  }
 }
 function openRecord(rid){
  const el=$('public-'+rid)
  if(!el)return
  for(let p=el;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true
  requestAnimationFrame(()=>el.scrollIntoView({block:'start'}))
 }

 function readout(){
  if(!selected){
   info.innerHTML=hint(map.note+' Tap a settlement marker or search by name. Pinch to zoom and drag to move.')
   register();return
  }
  const t=selected,r=a.maps.find(m=>m.region===t.region)
  const known=world.encounters.places.find(p=>p.id===t.id||p.mapId===t.id)
  info.innerHTML='<div class="atlasPlace"><div><div class="eyebrow">'+esc(t.kind)+' · '+esc(r.title)+'</div><h2>'+esc(t.name)+'</h2><p>'+esc(t.trade)+'</p></div><button id="dismissPin" aria-label="Clear selection">×</button></div><div class="atlasLinks"><button id="centrePin">Centre</button><button id="regionPin">'+(map.region?'World chart':'Regional chart')+'</button>'+(known?'<a href="#world/places/'+esc(known.id)+'">Visit notes</a>':'')+'</div>'
  register()
  $('centrePin').onclick=focusPin
  $('regionPin').onclick=()=>loadChart(map.region?'nations':r.key)
  $('dismissPin').onclick=()=>{selected=null;paint();readout()}
 }
 function focusPin(){
  const p=point(selected)
  if(!p)return
  cx=p[0];cy=p[1]
  const scale=map.region?1560:map.key==='rosamund'?2100:4400
  zoom=Math.max(1,Math.min(24,scale/(map.w*Math.min(box.clientWidth/map.w,box.clientHeight/map.h))))
  paint()
 }
 function loadChart(k){
  map=key(k)||a.maps[0];pick.value=map.key;touch.clear()
  if(!point(selected))selected=null
  items=a.stops.filter(t=>point(t));coords=items.map(point)
  $('atlasWait').hidden=false;$('atlasWait').textContent='Loading chart…'
  img.alt=map.title+' · '+map.note
  img.onload=()=>{$('atlasWait').hidden=true}
  img.onerror=()=>{$('atlasWait').textContent='Chart unavailable. Reopen the app online to refresh the maps.'}
  img.src='./maps/'+map.key+'.webp'
  if(img.complete&&img.naturalWidth)$('atlasWait').hidden=true
  zoom=1;cx=cy=.5;paint();focusPin();readout()
 }
 function locate(t){
  selected=t;query.value='';list.hidden=true;query.blur()
  if(!point(t))loadChart(a.maps.find(m=>m.region===t.region).key)
  else{focusPin();readout()}
 }
 function change(z,ax=box.clientWidth/2,ay=box.clientHeight/2,dx=0,dy=0){
  const u=(ax-x)/w,v=(ay-y)/h
  zoom=Math.max(1,Math.min(24,z))
  cx=u-(ax+dx-box.clientWidth/2)/(map.w*fit*zoom)
  cy=v-(ay+dy-box.clientHeight/2)/(map.h*fit*zoom)
  paint()
 }
 const searchableStops=new Map(a.stops.map(t=>[t.id,norm(t.name+' '+t.trade+' '+t.need+' '+t.district+' '+t.desc)]))
 query.oninput=()=>{
  const q=norm(query.value)
  list.hidden=!q
  if(!q)return
  const matches=a.countries.flatMap(n=>n.dungeons).filter(d=>norm(d.name+' '+d.records.map(r=>r.name+' '+r.guard).join(' ')).includes(q))
  const found=a.stops.filter(t=>searchableStops.get(t.id).includes(q)).sort((a,b)=>Number(norm(b.landmark||'').startsWith(q))-Number(norm(a.landmark||'').startsWith(q))||Number(norm(b.name).startsWith(q))-Number(norm(a.name).startsWith(q))||a.name.localeCompare(b.name))
  list.replaceChildren()
  for(const d of matches.slice(0,24)){
   const b=document.createElement('button')
   b.innerHTML=esc(d.name)+'<small>'+esc(d.info+' · '+d.kind+' · '+d.rank)+'</small>'
   b.onclick=()=>{locate(a.stops.find(t=>t.id===d.place));const j=d.records.findIndex(r=>norm(r.name+' '+r.guard).includes(q));openRecord(d.id+(j<0?'':'-floor-'+(j+1)))}
   list.append(b)
  }
  for(const t of found.slice(0,60)){
   const b=document.createElement('button')
   b.innerHTML=esc(t.name+(t.landmark?' · '+t.landmark:''))+'<small>'+esc(a.maps.find(m=>m.region===t.region).title)+' · '+esc(t.trade)+'</small>'
   b.onclick=()=>locate(t);list.append(b)
  }
  if(found.length>60)list.append('Showing 60 of '+found.length+'. Refine the search for more.')
  if(!matches.length&&!found.length)list.textContent='No matching places or Dungeons.'
 }
 query.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click();if(e.key==='Escape')list.hidden=true}
 query.onfocus=()=>query.oninput()
 const outside=e=>{if(!e.target.closest('.atlasFind'))list.hidden=true}
 document.addEventListener('pointerdown',outside)
 pick.onchange=()=>loadChart(pick.value)
 $('moreMap').onclick=()=>change(zoom*1.65);$('lessMap').onclick=()=>change(zoom/1.65)
 $('fitMap').onclick=()=>{zoom=1;cx=cy=.5;paint()}
 const expand=()=>{
  const on=main.classList.toggle('atlasExpanded')
  $('bigMap').setAttribute('aria-label',on?'Close expanded map':'Expand map')
  $('bigMap').innerHTML=on?'×':ico('Maximize2')
  document.body.classList.toggle('mapOpen',on);paint()
 }
 $('bigMap').onclick=expand
 const escape=e=>{if(e.key==='Escape'&&main.classList.contains('atlasExpanded'))expand()}
 document.addEventListener('keydown',escape)
 box.onkeydown=e=>{
  const vec={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
  if(vec){cx-=vec[0]*64/w;cy-=vec[1]*64/h;paint()}
  else if(['+','=','-'].includes(e.key))change(zoom*(e.key==='-'?1/1.5:1.5))
  else return
  e.preventDefault()
 }
 const loc=e=>{const r=box.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 function gesture(){
  const [p,q]=[...touch.values()]
  return q?[(p[0]+q[0])/2,(p[1]+q[1])/2,Math.max(1,Math.hypot(p[0]-q[0],p[1]-q[1]))]:[...p,1]
 }
 box.onpointerdown=e=>{
  if(e.button!==0)return
  box.setPointerCapture(e.pointerId);touch.set(e.pointerId,loc(e))
  dirty=touch.size>1;drag=gesture()
 }
 box.onpointermove=e=>{
  if(!touch.has(e.pointerId))return
  touch.set(e.pointerId,loc(e));const g=gesture(),dx=g[0]-drag[0],dy=g[1]-drag[1]
  if(!dirty&&Math.hypot(dx,dy)<4)return
  dirty=true;change(zoom*g[2]/drag[2],drag[0],drag[1],dx,dy);drag=g
 }
 box.onpointerup=box.onpointercancel=box.onlostpointercapture=e=>{
  if(!touch.delete(e.pointerId))return
  if(touch.size){dirty=true;drag=gesture();return}
  if(dirty||e.type!=='pointerup')return
  const [u,v]=loc(e)
  let near,dist=20
  coords.forEach(([tx,ty],i)=>{const d=Math.hypot(tx*w+x-u,ty*h+y-v);if(d<dist){dist=d;near=items[i]}})
  if(near)locate(near)
  else change(zoom*1.8,u,v)
 }
 box.onwheel=e=>{e.preventDefault();change(zoom*Math.exp(-e.deltaY*.002),...loc(e))}
 const observer=new ResizeObserver(paint);observer.observe(box)
 atlasCleanup=()=>{observer.disconnect();document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);main.classList.remove('atlasExpanded');document.body.classList.remove('mapOpen')}
 loadChart(key(id)?id:'nations')
 if(id&&!selected&&!key(id))openRecord(id)
}

function worldView(view='atlas'){
 const head=title('World',view==='atlas'?'System map · '+world.atlas.date:'Nox’s record')+chooser('world',[['atlas','Map'],['people','People'],['places','Places'],['ongoing','Ongoing']],view)
 if(view==='atlas')return head+atlasView()
 if(view==='ongoing')return head+empty('ScrollText','No active commitments','No contracts, promises or System quests have been recorded.')
 const people=view==='people'
 const entries=world.encounters[view].map(encounter)
 if(!entries.length)return head+empty(people?'Users':'MapPin',people?'No contacts yet':'No visits yet',people?'People Nox meets during play appear here.':'Places Nox visits during play appear here.')
 const label=people?'Find someone Nox has met':'Find a place Nox has visited'
 return head+search('filter',label)+'<div id="results" hidden></div><div id="directory">'+entries.join('')+'</div>'
}
function ref(view='levels'){
 const head=link('abilities','Abilities','ArrowLeft')+title('Gluttony','Class reference · SSS','<button id="emblem" aria-label="View the Gluttony emblem" aria-haspopup="dialog"><img src="./icons/edras-192.png" alt=""></button>')+hint('Full progression and options. Nox’s current choices are on the Abilities tab.')+chooser('reference',[['levels','Levels'],['features','Features'],['appetites','Appetites'],['spells','Spells']],view)
 const blocks=(list,id)=>list.map((x,i)=>row(id+'-'+i,x.name,'','',x.html)).join('')
 const swaps=row('preparations','Preparing adaptations','Rest choices, swaps and instant manifestation','',rules.preparation)
 if(view==='features')return head+swaps+blocks(rules.features,'book')
 if(view==='appetites')return head+rules.paths.map((x,i)=>H(x.name)+blocks(x.features,'path'+i)+row('grants-'+i,'Appetite spells','Always prepared once granted','',rules.grants.map(y=>line('Level '+y[0],y[2+i]+' · slot '+y[1])).join(''))).join('')
 if(view==='spells')return head+H('Spell list')+P('Stars mark original spells exclusive to Gluttony. A feature that explicitly steals or reproduces one can cross ranks, subject to its own limits.')+rules.list.map(x=>row('list-'+x[0],+x[0]?'Level '+x[0]:'Cantrips','Fixed · '+x[2],'',P(x[1]))).join('')+row('record-spells','Spells from your record','Additional preparations','',rules.recordSpells)+H('Original spells')+blocks(rules.originals,'original')
 return head+swaps+hint('Adaptations are prepared spaces. Retracting a power keeps its space occupied.')+'<div class="progressGrid"><table class="table" aria-label="Class progression"><thead><tr>'+['Level','Jaws','Reflex','Adaptations','Reach','Bite'].map((x,i)=>'<th><button data-sort="'+[0,3,4,5,6,7][i]+'">'+x+'</button></th>').join('')+'</tr></thead><tbody id="values">'+tableRows(rules.progress)+'</tbody></table></div>'+H('Level details & spell slots')+rules.progress.map((v,i)=>row('level-'+v[0],'Level '+v[0],v[2],'',line('Proficiency',v[1])+line('Adaptation spaces',v[5])+line('Rest',+v[0]===1?'Record only':+v[0]<7?'Long':'Short or Long')+line('On your turn',+v[0]<13?'No swaps':+v[0]<15?'Action · one':+v[0]<18?'Bonus Action · one':'Bonus Action · up to three')+line('Cantrips',v[8])+line('Prepared spells',v[9])+rules.slots[i].slice(1).map((n,s)=>Number(n)?line('Level '+(s+1)+' slots',n):'').join(''))).join('')
}
function tableRows(rows){return rows.map(r=>'<tr>'+[0,3,4,5,6,7].map(i=>'<td>'+esc(r[i])+'</td>').join('')+'</tr>').join('')}
function journal(){
 const v=pc.vision
 return title('Journal','Campaign record')+H('Before the first session')+
 row(v.id,v.name,'Divine vision · '+v.source,'',P(v.intro)+
 v.scenes.map(([topic,body])=>'<h3>'+esc(topic)+'</h3>'+P(body)).join('')+
 link('world/atlas','System map','Globe')+link('world/places','Places visited','MapPin'),'BookOpen')+
 '<button type="button" id="awakening" class="awakening" aria-haspopup="dialog">'+ico('Sparkles')+'<span><small>System notice</small>You are an adventurer.</span>'+ico('Maximize2')+'</button>'+
 hint('Character creation · No sessions recorded.')
}
function render(tab,view){
 switch(tab){
 case 'abilities':return abilities(view)
 case 'inventory':return inventory(view)
 case 'reference':return ref(view)
 case 'world':return worldView(view)
 case 'assets':return title('Assets','Holdings')+empty('Landmark','No holdings recorded','Nox has no property, mounts, vehicles or shared stores at character creation.')+link('inventory','Personal inventory','Backpack')
 case 'journal':return journal()
 default:return character()
 }
}
function buildIndex(){
 const push=(name,context,path,detail='')=>searchIndex.push([name,context,path,detail])
 for(const n of world.atlas.countries){
  push(n.name,'Public Register · Nation','world/atlas/'+n.id,n.info)
  for(const b of n.dungeons)push(b.name,'Dungeon · '+b.info,'world/atlas/'+b.id,b.kind+' '+b.rank+' '+b.records.map(r=>r.name+' '+r.guard).join(' '))
 }
 for(const g of world.atlas.groups){
  push(g.name,'Public Register · '+g.nation,'world/atlas/'+g.id,g.info)
  for(const p of g.people)push(p.name,p.role+' · '+g.name,'world/atlas/'+p.id)
 }
 for(const m of world.atlas.maps)push(m.title,'System map · Chart','world/atlas/'+m.key)
 for(const p of world.atlas.stops)push(p.name,'System map · '+world.atlas.maps[p.region+4].title+' · '+p.kind,'world/atlas/'+p.id,p.trade+' '+p.need+' '+p.district)
 for(const [kind,items] of Object.entries(world.encounters))for(const x of items)push(x.name,'Nox · '+x.firstSeen,'world/'+kind+'/'+x.id,x.desc)
 for(const key of Object.keys(tabs))push(label(key),'Companion',key)
 push(pc.background.name,'Background · '+pc.background.feature,'character/training/background')
 for(const skill of pc.skills)push(skill,'Skill · '+(pc.background.skills.includes(skill)?pc.background.name:'Gluttony'),'character/training/skills')
 push('Languages',pc.languages.join(' · '),'character/training/proficiency')
 push('First awakening','System notice · You are an adventurer','journal/origin/awakening')
 push(pc.vision.name,'Journal · '+pc.vision.source+' · Crossing from Earth','journal/origin/'+pc.vision.id)
 for(const [v] of pc.actions)push(v,'Actions','abilities/actions/action-'+slug(v))
 for(const [v] of pc.features)push(v,'Features','abilities/features/feature-'+slug(v))
 for(const s of pc.spells)push(s.name,s.access+' · '+s.school,'abilities/spells/spell-'+slug(s.name))
 for(const item of pc.items)push(item.name,'Worn clothing','inventory/carried/'+item.id)
 rules.originals.forEach((x,i)=>push(x.name,'Gluttony · Full reference','reference/spells/original-'+i))
 push('Damage Resistance','Digestion · Gluttony level 2',digestionPath())
 push('Preparing adaptations','Gluttony · Full reference','reference/levels/preparations',rules.preparation)
 rules.features.forEach((x,i)=>push(x.name,'Gluttony · Full reference','reference/features/book-'+i))
}
function results(input,output,scope=''){
 const norm=s=>s.toLowerCase().replaceAll('’',"'").trim()
 const q=norm(input.value)
 if(scope){$('directory').hidden=!!q;output.hidden=!q}
 if(!q){output.innerHTML='';return}
 const rows=searchIndex.filter(([a,b,c,detail])=>c.startsWith(scope)&&norm(a+' '+b+' '+detail).includes(q))
 rows.sort((a,b)=>Number(norm(b[0])===q)-Number(norm(a[0])===q)||Number(norm(b[0]).startsWith(q))-Number(norm(a[0]).startsWith(q)))
 output.innerHTML=rows.length?rows.slice(0,80).map(([a,b,c])=>'<a class="result" href="#'+c+'"><strong>'+esc(a)+'</strong><small>'+esc(b)+'</small></a>').join(''):hint('No matches found.')
}
function remember(){
 if(!here||!pc)return
 saved[here]={y:window.scrollY,open:[...main.querySelectorAll('details[open]')].map(el=>el.id),q:$('filter')?.value}
 try{sessionStorage.setItem(stored,JSON.stringify(saved))}catch{}
}
function jump(back=false){
 if(!pc)return
 if(modal.open)modal.close()
 remember()
 if(atlasCleanup){atlasCleanup();atlasCleanup=null}
 here=route()
 let [tab,view,id]=here.split('/')
 if(tab==='world'&&!['atlas','people','places','ongoing'].includes(view))view='atlas'
 if(tab==='main')tab='character'
 let current=tab==='reference'?'abilities':tab
 if(!Object.hasOwn(tabs,current))current='character'
 document.title=label(current)+' · Nox · Edras'
 $('tabs').innerHTML=Object.entries(tabs).map(([key,s])=>'<a href="#'+key+'" '+(current===key?'aria-current="page"':'')+'>'+ico(s)+label(key)+'</a>').join('')
 main.innerHTML=tab==='character'?character():'<section class="narrow">'+render(tab,view)+'</section>'
 if(tab==='world'&&view==='atlas')mountAtlas(id)
 const prev=saved[here]
 prev?.open?.forEach(k=>{if($(k)?.tagName==='DETAILS')$(k).open=true})
 if($('filter')){
  const f=$('filter')
  f.oninput=()=>results(f,$('results'),'world/'+(view||'people')+'/')
  if(prev?.q&&!id){f.value=prev.q;f.oninput()}
 }
 const target=id&&$(id)
 if(target&&main.contains(target)){
  for(let el=target;el&&el!==main;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true
 }
 if(target&&!back){target.scrollIntoView({block:'start'});target.querySelector('summary')?.focus({preventScroll:true})}
 else scrollTo(0,prev?.y||0)
 if($('awakening'))$('awakening').onclick=()=>{
  const a=pc.awakening
  show('System notice','<div class="notice"><div class="eyebrow">First awakening</div><h3>You are an adventurer.</h3>'+line('Class',a.cls)+line('Class rank',a.rank)+line('Level',a.level)+'</div>')
 }
 if(target?.id==='awakening'&&!back)target.click()
 if($('art'))$('art').onclick=()=>show(pc.name,'<img src="'+esc(pc.portrait)+'" alt="Nox standing barefoot on a forest path, wearing a black T-shirt and tracksuit pants">')
 if($('emblem'))$('emblem').onclick=()=>show('Sin of Gluttony','<img src="./art/crest.webp" alt="Crowned maw in violet on a black banner">')
}
function show(name,html){
 focusBefore=document.activeElement
 $('dialog-title').textContent=name
 $('panel').innerHTML=html
 modal.showModal()
 modal.scrollTop=0
 $('query')?.focus()
}
function notify(s){clearTimeout(statusTimer);$('status').textContent=s;statusTimer=setTimeout(()=>$('status').textContent='',4300)}
function about(){
 show('Edras Companion','<h3>Install on iPhone</h3>'+P('Open this page in Safari. Tap Share, then Add to Home Screen. Turn on Open as Web App if offered and tap Add. Open the installed app online once to download its offline files.')+P('Refresh app checks for a new release. Your sheet follows the published campaign record.')+H('Current release')+line('App',version)+line('Sheet',sheet.version)+line('Through',sheet.throughEvent)+line('Rules','2014 fifth edition')+line('Class','Gluttony · Playtest 10')+'<a href="./LUCIDE-LICENSE.txt" class="link">Lucide icon credits</a>')
}
function exportSheet(){
 const u=URL.createObjectURL(new Blob([JSON.stringify(sheet,null,2)],{type:'application/json'}))
 const a=document.createElement('a')
 a.href=u;a.download='Nox-Edras-'+sheet.version+'.json';document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(u),30000)
}
let checkActive=false,registration
function useUpdate(){
 if(modal.open){waiting=true;return}
 remember()
 if(registration?.waiting)registration.waiting.postMessage('activate')
 else if(!registration)location.reload()
 else notify('Update downloading. Refresh again after the download.')
}
async function check(manual=false){
 if(checkActive||document.hidden)return
 checkActive=true
 try{
  const r=await fetch('./release.json?check='+Date.now(),{cache:'no-store'})
  if(!r.ok)throw Error()
  const data=await r.json()
  if(data.version!==version){
   const last=sessionStorage.getItem('edras-refresh')
   if(last===data.version&&!manual)return
   if(registration){
    await registration.update()
    if(registration.installing)await new Promise(resolve=>{
     const w=registration.installing
     w.addEventListener('statechange',()=>{if(['installed','activated','redundant'].includes(w.state))resolve()})
     setTimeout(resolve,12000)
    })
   }
   if(registration?.waiting||!registration)sessionStorage.setItem('edras-refresh',data.version)
   useUpdate()
  }else if(manual)notify('Up to date · '+version)
 }catch{if(manual)notify('Cannot reach the live release. Your current sheet is still available.')}
 finally{checkActive=false}
}
function bind(){
 $('help').innerHTML=ico('CircleHelp');$('find').innerHTML=ico('Search');$('close').innerHTML=ico('X')
 for(const [key,n]of [['export','Download'],['refresh','RotateCw'],['install','Smartphone']])$(key).insertAdjacentHTML('afterbegin',ico(n))
 $('help').onclick=$('install').onclick=about
 $('close').onclick=()=>modal.close()
 modal.onclose=()=>{if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});if(waiting){waiting=false;useUpdate()}}
 $('find').onclick=()=>{
  show('Search Edras',search('query','Search spells, people and places')+'<div id="hits"></div>')
  $('query').oninput=()=>results($('query'),$('hits'))
 }
 $('export').onclick=exportSheet
 $('refresh').onclick=()=>check(true)
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]')
  if(a&&a.hash==='#main'){e.preventDefault();main.focus();return}
  if(a&&modal.open)modal.close()
  if(a&&a.hash===location.hash){e.preventDefault();jump()}
  const s=e.target.closest('[data-sort]')
  if(s){
   const col=+s.dataset.sort
   const dir=s.parentNode.getAttribute('aria-sort')==='ascending'?-1:1
   main.querySelectorAll('th').forEach(c=>c.removeAttribute('aria-sort'))
   s.parentNode.setAttribute('aria-sort',dir===1?'ascending':'descending')
   const val=r=>col===7?r[7].split('d').map(Number).reduce((a,b)=>a*(b+1)/2):parseInt(r[col],10)
   $('values').innerHTML=tableRows([...rules.progress].sort((a,b)=>dir*(val(a)-val(b))))
  }
 })
 history.scrollRestoration='manual'
 window.addEventListener('hashchange',()=>jump())
 window.addEventListener('pagehide',remember)
 window.addEventListener('online',()=>check())
 window.addEventListener('pageshow',e=>{if(e.persisted)check()})
 document.addEventListener('visibilitychange',()=>document.hidden?remember():check())
}
async function init(){
 try{
  const files=await Promise.all(['character','world','class-reference'].map(async name=>{
   const r=await fetch('./'+name+'.json?v='+version);if(!r.ok)throw Error();return r.json()
  }))
  if(files.some(x=>x.version!==version))throw Error()
  ;[sheet,world,rules]=files
  pc=sheet.character
  bind();buildIndex();jump(true)
 }catch(err){
  console.error(err)
  main.innerHTML=empty('TriangleAlert','Unable to open the sheet','Check your connection and reopen Edras.')+'<button id="retry">Try again</button>'
  $('retry').onclick=()=>location.reload()
  return
 }
 if('serviceWorker'in navigator){
  try{
   let controlled=!!navigator.serviceWorker.controller,reloading=false
   navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(!controlled){controlled=true;return}
    if(!reloading){reloading=true;remember();location.reload()}
   })
   registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  }catch{notify('Offline access unavailable in this browser.')}
 }
 check()
}
init()
