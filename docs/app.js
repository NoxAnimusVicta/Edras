'use strict'
const version='1.0.10', $=id=>document.getElementById(id), main=$('main'), modal=$('modal')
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
function group(g){
 return row(g.id,g.name,g.info,g.id==='independent'?'':g.nation,P(g.desc)+g.people.map(p=>row(p.id,p.name,p.role,'',P(p.info)+P(p.detail)+(p.bio?P(p.bio):''))).join(''),'Users')
}
function nation(n){
 return row(n.id,n.name,n.info.split(' · ')[0],n.places.length+' places',P(n.info)+P(n.desc)+H('Settlements')+n.places.map(p=>row(p.id,p.name,p.kind,'',P(p.info)+(p.desc?P(p.desc):'')+(p.wards||[]).map(w=>row(w.id,w.name,w.site,'',P(w.desc))).join(''))).join('')+H('Dungeons')+n.dungeons.map(x=>row(x.id,x.name,x.kind,'Rank '+x.rank,P('Entrance · '+x.info))).join(''),'MapPin')
}
function worldView(view='people'){
 let head=title('World','Edras')+chooser('world',[['people','People'],['places','Places'],['ongoing','Ongoing']],view)
 if(view==='ongoing')return head+empty('ScrollText','No active commitments','No contracts, promises or System quests have been recorded.')
 const ppl=view==='people'
 return head+hint(ppl?'Public register · Grouped by affiliation. Nox has no personal contacts recorded yet.':'Public atlas · 12 nations, 249 settlements and 120 Dungeons. Visits have yet to be recorded.')+search('filter',ppl?'Find a person or guild':'Find a settlement, district or Dungeon')+'<div id="results" hidden></div><div id="directory">'+(ppl?world.groups.map(group):world.nations.map(nation)).join('')+'</div>'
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
 link('world/places','Explore the atlas','Globe'),'BookOpen')+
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
 const push=(name,context,path)=>searchIndex.push([name,context,path])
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
 for(const g of world.groups){
  push(g.name,'People · '+g.nation,'world/people/'+g.id)
  for(const p of g.people)push(p.name,g.name+' · '+p.role,'world/people/'+p.id)
 }
 for(const n of world.nations){
  push(n.name,'Nation','world/places/'+n.id)
  for(const x of [...n.places,...n.dungeons]){
   push(x.name,n.name+' · '+x.kind,'world/places/'+x.id)
   for(const w of x.wards||[])push(w.site,w.name+' · '+x.name,'world/places/'+w.id)
  }
 }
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
 const rows=searchIndex.filter(([a,b,c])=>c.startsWith(scope)&&norm(a+' '+b).includes(q))
 rows.sort((a,b)=>Number(norm(b[0]).includes(q))-Number(norm(a[0]).includes(q)))
 output.innerHTML=rows.length?rows.map(([a,b,c])=>'<a class="result" href="#'+c+'"><strong>'+esc(a)+'</strong><small>'+esc(b)+'</small></a>').join(''):hint('No matches found.')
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
 here=route()
 let [tab,view,id]=here.split('/')
 if(tab==='main')tab='character'
 let current=tab==='reference'?'abilities':tab
 if(!Object.hasOwn(tabs,current))current='character'
 document.title=label(current)+' · Nox · Edras'
 $('tabs').innerHTML=Object.entries(tabs).map(([key,s])=>'<a href="#'+key+'" '+(current===key?'aria-current="page"':'')+'>'+ico(s)+label(key)+'</a>').join('')
 main.innerHTML=tab==='character'?character():'<section class="narrow">'+render(tab,view)+'</section>'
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
