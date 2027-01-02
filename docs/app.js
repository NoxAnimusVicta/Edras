'use strict'
const version='1.1.7', $=id=>document.getElementById(id), main=$('main'), modal=$('modal')
const ico=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>'
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sign=n=>n<0?'−'+Math.abs(n):'+'+n
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
const tabs={character:'UserRound',abilities:'Swords',inventory:'Backpack',world:'Globe',assets:'Landmark',journal:'BookOpen'}
const label=s=>s[0].toUpperCase()+s.slice(1)
const route=()=>location.hash.slice(1)||'character'
const P=s=>'<p>'+esc(s)+'</p>'
const H=s=>'<h2>'+esc(headingCase(s))+'</h2>'
const hint=s=>'<p class="note">'+esc(s)+'</p>'
const line=(s,v)=>'<div class="line"><span>'+esc(headingCase(s))+'</span><b>'+esc(v)+'</b></div>'
const title=(s,tag='',action='')=>'<div class="title"><div><div class="eyebrow">'+esc(tag)+'</div><h1>'+esc(s)+'</h1></div>'+action+'</div>'
const link=(url,name,i='ChevronRight')=>'<a class="link" href="#'+url+'">'+ico(i)+esc(name)+'</a>'
const row=(id,name,info,extra,body,i='')=>'<details id="'+id+'"><summary>'+(i?ico(i):'')+'<div><strong>'+esc(headingCase(name))+'</strong>'+(info?'<small>'+esc(info)+'</small>':'')+'</div>'+(extra?'<span class="tail">'+esc(extra)+'</span>':'')+ico('ChevronRight').replace('<svg','<svg class="chev"')+'</summary><div class="detail">'+body+'</div></details>'
const empty=(icon,name,body)=>'<div class="empty">'+ico(icon)+'<strong>'+esc(headingCase(name))+'</strong>'+esc(body)+'</div>'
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
 return '<section class="hero"><button class="art" id="art" aria-label="View full portrait of Nox" aria-haspopup="dialog"><img src="'+esc(pc.portrait)+'" alt="Nox on a sunlit forest path" fetchpriority="high">'+ico('Maximize2')+'</button><div class="copy"><div class="eyebrow">'+pc.race+'　·　Level '+pc.level+'</div><h1>'+esc(pc.name)+'</h1><div class="classline">'+pc.cls+'<span class="rank">'+pc.rank+'</span></div><div class="levels">'+meter('Heart','Hit Points',pc.hp,pc.maxHp)+meter('Star','Experience',pc.xp,pc.nextXP)+'</div></div></section>'+
 '<div class="stats">'+stat('Shield','Armour Class',pc.ac)+stat('Footprints','Speed',pc.speed+' ft')+stat('Zap','Initiative',sign(pc.initiative))+stat('Dices','Proficiency',sign(pc.pb))+'</div>'+
 '<div class="cols"><section>'+H('Ability Scores')+'<table aria-label="Abilities and saving throws"><thead><tr><th>Ability</th><th>Score</th><th>Mod</th><th>Save</th></tr></thead><tbody>'+rows+'</tbody></table><p class="note legend"><span class="prof">Proficient</span></p>'+
 row('skills','Skills',pc.skills.join(' · '),'',skills,'ScrollText')+
 row('proficiency','Training & Languages',pc.languages.join(' · '),'',line('Weapons','Simple weapons, tendrils')+line('Armour','Light and medium')+line('Tool',pc.tool)+line('Languages',pc.languages.join(' · '))+line('Background',pc.background.name),'BookOpen')+
 row('background',pc.background.name,'Background · '+pc.background.feature,'',line('Skills',pc.background.skills.join(' · '))+line('Languages',pc.background.languages.join(' · '))+P(pc.background.description),'BookOpen')+
 '</section><section>'+H('Gluttony')+line('Tendrils',pc.tendrils+' · '+pc.reach+' ft reach')+line('Feeding Reflex',pc.reflexes+' per turn')+line('Adaptations',pc.level===1?'Record only':rules.progress[pc.level-1][5]+' spaces')+line('Spell Attack',sign(pc.spellAttack))+line('Spell Save DC',pc.dc)+slotLine()+link('abilities','View Actions & Spells','Sparkles')+H('Condition')+line('Current State',pc.conditions.join(', ')||'Healthy')+line('Temporary HP',pc.temp)+line('Hit Dice',pc.hd+' / 1d8')+line('Passive Perception',pc.passive)+line('Concentration',pc.concentration||'None')+'</section></div>'
}
function slotLine(){return '<div class="line"><span>Level 1 Slots</span><b>'+[0,1].map(i=>'<i class="'+(pc.slots[0]>i?'on':'')+'"></i>').join('')+' '+pc.slots[0]+' / 2</b></div>'}
const digestionPath=()=> 'reference/features/book-'+rules.features.findIndex(x=>x.name.endsWith('· Digestion'))
function spell(s){return row('spell-'+slug(s.name),s.name,s.access+' · '+s.time+' · '+s.range,s.summary,
 '<div class="info">'+line('School',s.school)+line('Casting Time',s.time)+line('Range',s.range)+line('Components',s.components)+line('Target',s.target)+line('Duration',s.duration)+'</div>'+P(s.description)+(s.scaling?P(s.scaling):'')+(s.name==='Drink the Blow'?link(digestionPath(),'Level 2 · Digestion','BookOpenText'):''),'Sparkles')}
function abilities(view='actions'){
 const tops=title('Abilities','Sin of Gluttony',link('reference','Class Book','BookOpenText'))+'<div class="info">'+slotLine()+line('Concentration',pc.concentration||'None')+line('Adaptations',pc.level===1?'Record only':rules.progress[pc.level-1][5]+' spaces')+line('Spell Attack',sign(pc.spellAttack))+line('Save DC',pc.dc)+'</div>'
 return tops+chooser('abilities',[['actions','Actions'],['features','Features'],['spells','Spells']],view)+
 (view==='spells'?H('Cantrips')+pc.spells.filter(s=>!s.level).map(spell).join('')+H('Level 1 Spells')+pc.spells.filter(s=>s.level).map(spell).join(''):
 view==='features'?H('Class, Race & Background')+pc.features.map(([n,s,d])=>row('feature-'+slug(n),n,s,'',P(d))).join(''):
 H('Attacks & actions')+hint('Four tendrils · One independent Reflex on your turn')+pc.actions.map(([n,t,b,d,r,e])=>row('action-'+slug(n),n,t+' · '+r,b+' · '+d,P(e),'Swords')).join('')+H('Reactions')+pc.spells.filter(s=>s.time==='Reaction').map(spell).join('')+link('abilities/spells','All Nine Spells','WandSparkles'))
}
function inventory(view='carried'){
 const g=pc.coins
 return title('Inventory','Personal belongings','<div class="coin">'+ico('Coins')+g.gp+' gp</div>')+chooser('inventory',[['carried','On You'],['storage','Storage']],view)+
 (view==='storage'?empty('Backpack','No stored belongings','Nox has no recorded storage locations.'):H('Clothing')+pc.items.map(o=>row(o.id,o.name,'Worn','× '+o.quantity,P('Worn at character creation. Ordinary clothing provides no armour bonus.'),'Shirt')).join('')+H('Equipment')+line('Armour','Unarmoured · AC 10')+line('Carried weapons','None')+line('Attunement','0 / 3')+line('Purse',g.gp+' gp · '+g.sp+' sp · '+g.cp+' cp'))
}
const paragraphs=s=>s.split('\n\n').map(P).join('')
function encounter(x){
 const art=x.art?'<img loading="lazy" style="max-width:100%;height:auto" src="'+esc(x.art)+'" alt="'+esc(x.alt||x.name)+'">':''
 return row(x.id,x.name,x.firstSeen,'',art+paragraphs(x.desc))
}
let atlasCleanup
const gateIcon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path fill-rule="evenodd" d="M3 21V10a9 9 0 1 1 18 0v11h-6V10a3 3 0 1 0-6 0v11H3Zm2-7h3v-1H5zm11 0h3v-1h-3zM11 3v3h2V3zm-5 4 2 2 1-1-2-2zm12 0-2 2-1-1 2-2z"/></svg>'
function atlasView(){
 const a=world.atlas
 return '<div class="atlasTools"><label for="mapSheet" class="srMap">Chart</label><select id="mapSheet">'+a.maps.map(m=>'<option value="'+m.key+'">'+esc(m.title)+'</option>').join('')+'</select><div class="atlasFind">'+search('atlasQuery','Find a place, trade, Dungeon or boss')+'<div id="atlasList" hidden></div></div></div>'+
 '<div class="gateTools"><button type="button" id="gateToggle" aria-pressed="true" aria-controls="gateLayer">'+gateIcon+'Dungeons</button><button type="button" id="gateDirectory" aria-haspopup="dialog"></button></div>'+
 '<div class="atlasFrame" id="viewportMap" tabindex="0" role="group" aria-label="Map of Edras. Use the arrow keys to pan, plus and minus to zoom."><img draggable="false" id="chart"><i id="atlasPin" hidden></i><div id="gateLayer"></div><span id="atlasWait" role="status">Loading chart…</span></div>'+
 '<div class="atlasControls"><button id="fitMap">Whole chart</button><span id="atlasZoom"></span><button id="lessMap" aria-label="Zoom out">−</button><button id="moreMap" aria-label="Zoom in">+</button><button id="bigMap" aria-label="Expand map">'+ico('Maximize2')+'</button></div>'+
 '<div id="atlasReadout" aria-live="polite"></div><section id="publicRecords"></section>'+
 '<details id="atlasGuide"><summary><div><strong>How the System Maps Edras</strong><small>'+esc(a.date)+' · Shared survey</small></div>'+ico('ChevronRight')+'</summary><div class="detail">'+a.guide.map(P).join('')+'</div></details>'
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
 // Four rural survey diamonds on The Crown Road. All other markers use the
 // Register's approach settlement until a more precise survey is available.
 const rural={
  'dungeon-3':[480,398,1491,918],
  'dungeon-5':[501,392,1585,891],
  'dungeon-6':[466,405,1429,949],
  'dungeon-8':[408,503,1169,1388]
 }
 const layer=$('gateLayer'),toggle=$('gateToggle'),directory=$('gateDirectory')
 const towns=new Map(a.stops.map(t=>[t.id,t]))
 const sites=new Map()
 for(const n of a.countries)for(const dungeon of n.dungeons){
  const town=towns.get(dungeon.place),survey=rural[dungeon.id]
  if(!town)continue
  const mark=survey?{...town,x:survey[0],y:survey[1],u:survey[2],v:survey[3]}:town
  sites.set(dungeon.id,{dungeon,town,mark})
 }
 let activeSite,available=[],markers=[],markerWidth=0
 const target=()=>activeSite?.mark||selected
 function listSites(group){
  const sorted=group.slice().sort((a,b)=>a.town.name.localeCompare(b.town.name)||a.dungeon.name.localeCompare(b.dungeon.name))
  const same=group.every(s=>s.town===group[0].town)
  show((same?group[0].town.name+' · ':'')+'Dungeons ('+group.length+')',
   '<div id="gateChoices">'+sorted.map(({dungeon:b,town})=>
    '<button type="button" data-site="'+esc(b.id)+'"><strong>'+esc(b.name)+'</strong><small>'+esc(town.name)+' · '+esc(b.kind)+' · Rank '+esc(b.rank)+'</small></button>').join('')+'</div>')
  $('gateChoices').onclick=e=>{
   const b=e.target.closest('[data-site]')
   if(b){modal.close();visitSite(b.dataset.site)}
  }
 }
 function visitSite(rid,floor=0,chartOnly=false){
  const site=sites.get(rid)
  if(!site)return
  if(main.classList.contains('atlasExpanded'))expand()
  layer.hidden=false;toggle.setAttribute('aria-pressed','true')
  if(chartOnly&&activeSite===site)focusPin()
  else locate(site.town,site)
  if(chartOnly){box.scrollIntoView({block:'center'});return}
  const el=$('here-'+rid+(floor?'-floor-'+floor:''))
  if(!el)return
  for(let p=el;p&&p!==info;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true
  requestAnimationFrame(()=>{
   el.querySelector('summary')?.focus({preventScroll:true})
   el.scrollIntoView({block:'start'})
  })
 }
 function buildMarkers(){
  // Cluster in chart pixels before clipping. Dragging must not reshuffle a group.
  const groups=[]
  for(const site of available){
   const [u,v]=point(site.mark)
   let group={left:u*w,top:v*h,sites:[site]}
   for(let i=0;i<groups.length;){
    const g=groups[i]
    if(Math.hypot(group.left-g.left,group.top-g.top)>=38){i++;continue}
    const ratio=g.sites.length/(g.sites.length+group.sites.length)
    group.left+=(g.left-group.left)*ratio;group.top+=(g.top-group.top)*ratio
    group.sites.push(...g.sites);groups.splice(i,1);i=0
   }
   groups.push(group)
  }
  markerWidth=w
  markers=groups
  layer.replaceChildren(...markers.map(g=>{
   const b=document.createElement('button'),count=g.sites.length,first=g.sites[0]
   b.type='button';b.className='gateMark'
   b.dataset.sites=g.sites.map(s=>s.dungeon.id).join(' ')
   const label=count===1?first.dungeon.name+' · '+first.town.name:count+' Dungeons · '+[...new Set(g.sites.map(s=>s.town.name))].join(', ')
   b.setAttribute('aria-label',label);b.title=label
   b.innerHTML=count===1?gateIcon:'<span>'+count+'</span>'
   b.onclick=()=>count===1?visitSite(first.dungeon.id):listSites(g.sites)
   g.button=b
   return b
  }))
 }
 function paintMarkers(W,H){
  if(layer.hidden)return
  if(w!==markerWidth)buildMarkers()
  for(const g of markers){
   const left=x+g.left,top=y+g.top
   const b=g.button
   b.hidden=left<0||top<0||left>W||top>H
   if(b.hidden)continue
   b.style.transform='translate('+(left-19)+'px,'+(top-29)+'px)'
   b.classList.toggle('chosen',!!activeSite&&g.sites.includes(activeSite))
  }
 }
 toggle.onclick=()=>{
  layer.hidden=!layer.hidden
  toggle.setAttribute('aria-pressed',String(!layer.hidden))
  paint()
 }
 directory.onclick=()=>listSites(available)
 function paint(){
  if(!map||!box.clientWidth)return
  let W=box.clientWidth,H=box.clientHeight
  fit=Math.min(W/map.w,H/map.h);w=map.w*fit*zoom;h=map.h*fit*zoom
  const limit=(v,l,p)=>l<=p?.5:Math.min(1-p/(2*l),Math.max(p/(2*l),v))
  cx=limit(cx,w,W);cy=limit(cy,h,H)
  x=W/2-cx*w;y=H/2-cy*h
  img.style.width=w+'px';img.style.height=h+'px';img.style.transform='translate('+x+'px,'+y+'px)'
  const p=point(target())
  paintMarkers(W,H)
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
const observations=items=>(items||[]).slice().reverse().map(e=>P(e.date+' · '+e.sense+' · '+e.text)+(e.prior?'<details><summary>Earlier account</summary><div class="detail">'+Object.entries(e.prior).map(([key,v])=>line(key,v)).join('')+'</div></details>':'')).join('')
  const field=(label,text)=>text?'<h3>'+esc(headingCase(label))+'</h3>'+paragraphs(text):''
const shortDate=s=>s?.replace(/:00$/,'')
  const population=(heading,f,k)=>'<section class="population"><h4>'+esc(headingCase(heading))+'</h4>'+f[k].split(', ').map(populationLabel).map((name,i)=>combatLink(f[k+'Blocks'][i],name.replace(/^\d+ /,''),name,f[k+'CR'][i],false,f[k+'Views'][i])).join('')+'</section>'
  const bossSummary=b=>b.life+' · '+b.name+' · CR '+b.cr+(b.until?' · '+(b.admission?'Reset':'Passage open')+' until '+shortDate(b.until):'')
  function bossCard(b,final,detail=true,record){
   const mode=b.until?'vacant':'held'
   const body=final?(b.until?'Reset ends '+shortDate(b.until)+'. The return to the hall is active.':'Entrance '+b.admission.toLowerCase()+'. No reset in progress.')
    :(b.until?'Passage and return open until '+shortDate(b.until)+'.':'Passage closed. Return inactive.')
   const badge='<span class="life '+mode+'">'+esc(b.life)+'</span>'
   const heading='<div class="bossHeading">'+badge+'<strong>'+esc(b.name)+'</strong></div>'
   const kind=b.name.toLowerCase().includes(b.form.toLowerCase())?'':b.form+' · '
   return '<section class="office"><div class="eyebrow">'+(final?'Dungeon Boss':'Floor Boss')+' · '+esc(b.grade)+' Rank · CR '+esc(b.cr)+'</div>'+heading+hint(kind+'Elevated '+shortDate(b.raised))+P(body)+
    combatLink(record.bossIdentity===b.name?record.bossBlock:null,b.name,'Combat Stat Block',b.cr,true,record.guardianView)+
    (record.surveyBlock?combatLink(record.surveyBlock,record.guard,'Archive · '+record.guard,combat.profiles[record.surveyBlock].cr,true,record.archiveView):'')+
    (b.until?hint((b.life==='Dead'?'Killed ':'Surrendered ')+shortDate(b.ended)):b.previous?hint((final?'Previous Dungeon Boss':'Previous Floor Boss')+' · '+b.previous+' · '+b.previousLife+' · '+shortDate(b.ended)):'')+
    (detail&&b.result==='No encounter recorded since elevation.'?hint(b.result):detail?'<div class="fight"><strong>Last Encounter · '+esc(shortDate(b.when))+'</strong>'+P(b.who+' — '+b.result.replace(/\bguardian\b/gi,final?'Dungeon Boss':'Floor Boss'))+(b.who!==b.name?hint('No recorded encounter with '+b.name+' since elevation.'):'')+'</div>':'')+'</section>'
  }
  const dungeon=(d,local=false)=>{
   const prefix=(local?'here-':'public-')+d.id
   const floor=(f,i)=>row(prefix+'-floor-'+(i+1),f.name,bossSummary(f.office),'',
    bossCard(f.office,i+1===d.floors,true,f)+observations(f.reports)+
    (f.guard!==f.office.name||f.office.until?hint('Earlier Survey · '+f.guard+' · '+(f.guard===f.office.name?f.office.life:f.office.previous===f.guard?f.office.previousLife:'Former boss')):'')+
    (f.desc?P(f.desc):'')+field('Boss Lineage',f.lineage.join(' → '))+population('Recorded Encounters',f,'regular')+population('Elites',f,'elite')+field('Earlier Accounts',f.sighting)+line('Reported Materials',f.finds)+(f.unusual?line('Other finds from past surveys',f.unusual):''))

   let body=''
   if(d.bands){
    for(let i=0;i<d.records.length;i+=10){
     const part=d.records.slice(i,i+10)
     body+=row(prefix+'-span-'+i,'Floors '+(i+1)+'–'+(i+part.length),'','',P(d.bands[i/10])+part.map((f,j)=>floor(f,i+j)).join(''))
    }
   }else body=d.records.map(floor).join('')
   return row(prefix,d.name,[d.info,d.kind,'Rank '+d.rank,d.floors+' floors',bossSummary(d.records.at(-1).office)].join(' · '),'',
    (local?jump(d.id,'Show on map',rural[d.id]?'Surveyed approach':'Associated settlement · '+d.info):'')+
    hint('System Register · '+shortDate(a.registerAt))+bossCard(d.records.at(-1).office,true,false,d.records.at(-1))+field('Entrance',d.entrance)+field('Entrance Hall',d.hall)+observations(d.reports)+
    field(d.kind==='Trial'?'Trial objective':d.kind==='Breach'?'Breach':'Route',d.desc)+
    field('Route',d.routeNote)+field('Lighting',d.lighting)+field('Inhabitants',d.builders)+field('Survey Notes',d.survey)+field('Previous Expedition',d.history)+
    line('Dungeon Boss Chamber','Floor '+d.floors)+hint('The Dungeon Boss is the final Floor Boss. Its death closes admission for seven days. An open crossing and its return expire together. Times follow the calendar at the entrance.')+
    '<details><summary>Abandoned Gear and Remains</summary><div class="detail">'+P(d.exposure)+'</div></details>'+(local?'':jump(d.id,'Show on map',d.info))+
    '<h3>Floor Records</h3>'+hint('Expeditions commonly last several days or weeks. Plan for water, provisions and a defensible camp. Each cleared chamber has its own deadline. A deeper return mark can still take you to the hall after earlier crossings close.\n\nRank describes the full route. Compare individual threats by depth and CR. Tap an entry for its full combat block. Encounters and finds reflect earlier visits. Conditions can change between descents.')+body)
  }
  const country=(n,i)=>{
   return row('public-'+n.id,n.name,n.info,'',
    jump(n.capital,'Locate '+n.info.split(' · ')[0],'Capital')+summaries(notes.filter(e=>e.regions.includes(i+1)).slice(0,8))+
    n.parts.map(([label,s])=>'<h3>'+esc(headingCase(label))+'</h3>'+P(s)).join('')+
    H('Dungeons')+n.dungeons.map(b=>jump(b.id,b.name,b.kind+' · '+b.rank+' · '+b.floors+' floors · '+bossSummary(b.records.at(-1).office))).join('')+
    '<button data-region="'+(i+1)+'">Open regional map</button>')
  }
  const order=a.countries.map((n,i)=>i).sort((i,j)=>(j+1===ci)-(i+1===ci))
  profiles.innerHTML='<div class="eyebrow">Public Register · '+esc(a.date)+'</div>'+
    (notes.length?row('dispatches','Recent reports',notes[0].date,'',summaries(notes.slice(0,30))):'')+
    H('The Twelve Nations')+order.map(i=>country(a.countries[i],i)).join('')
  profiles.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.dataset.combat)return
   if(b.dataset.record)return openRecord(b.dataset.record)
   if(sites.has(b.dataset.pin))return visitSite(b.dataset.pin,0,true)
   if(b.dataset.pin)locate(a.stops.find(t=>t.id===b.dataset.pin))
   if(b.dataset.region){selected=null;activeSite=null;loadChart(a.maps[Number(b.dataset.region)+4].key)}
   box.scrollIntoView({block:'center'})
  }
  if(selected){
   const t=selected,n=a.countries[ci-1],ds=n.dungeons.filter(d=>d.place===t.id)
   const wrap=document.createElement('div');wrap.className='townEntry'
   wrap.innerHTML=observations(t.reports)+paragraphs(t.desc)+P(t.access)+(t.residents?line('Estimated residents',t.residents.toLocaleString('en-US')):'')+
    '<dl><dt>Market area</dt><dd>'+esc(t.district)+'</dd><dt>Local trade</dt><dd>'+esc(t.supply)+'</dd><dt>In demand</dt><dd>'+esc(t.need)+'</dd></dl>'+
    summaries(notes.filter(e=>e.stops.includes(t.id)))+
    (t.near?jump(t.near,'Nearby market',a.stops.find(s=>s.id===t.near).name):'')+
    (t.wards?row('wards','City wards','Ravenport','',paragraphs(t.extra)+t.wards.map(w=>P(w.name+' · '+w.desc)).join('')):'')+
    (ds.length?row('local-dungeons','Dungeons',ds.length+' recorded','',ds.map(b=>dungeon(b,true)).join('')):'')+
    '<button id="profileNav">'+esc(n.name)+' · Public Register</button>'
   if(activeSite){
    const local=wrap.querySelector('#local-dungeons')
    local.open=true
    wrap.prepend(local)
   }
   info.append(wrap)
   wrap.onclick=e=>{const b=e.target.closest('button');if(b?.dataset.record)return openRecord(b.dataset.record);if(sites.has(b?.dataset.pin))return visitSite(b.dataset.pin,0,true);if(b?.dataset.pin){locate(a.stops.find(s=>s.id===b.dataset.pin));box.scrollIntoView({block:'center'})}}
   $('profileNav').onclick=()=>openRecord(n.id)
  }
 }
 function openRecord(rid){
  const targetFloor=/^(dungeon-\d+)-floor-(\d+)$/.exec(rid||'')
  if(targetFloor&&sites.get(targetFloor[1])?.dungeon.records[Number(targetFloor[2])-1])return visitSite(targetFloor[1],Number(targetFloor[2]))
  if(sites.has(rid))return visitSite(rid)
  const el=$('public-'+rid)
  if(!el)return
  for(let p=el;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true
  requestAnimationFrame(()=>el.scrollIntoView({block:'start'}))
 }

 function readout(){
  if(!selected){
   info.innerHTML=hint(map.note+' Tap a gate for its Dungeon or a number for a group. Markers use the associated settlement where the entrance hasn’t been charted. Hide Dungeons to select towns underneath.')
   register();return
  }
  const t=selected,r=a.maps.find(m=>m.region===t.region)
  const known=world.encounters.places.find(p=>p.id===t.id||p.mapId===t.id)
  info.innerHTML='<div class="atlasPlace"><div><div class="eyebrow">'+esc(activeSite?activeSite.dungeon.kind+' · Rank '+activeSite.dungeon.rank:t.kind)+' · '+esc(r.title)+'</div><h2>'+esc(activeSite?.dungeon.name||t.name)+'</h2><p>'+esc(activeSite?(rural[activeSite.dungeon.id]?'Surveyed approach · ':'Associated settlement · ')+t.name:t.trade)+'</p></div><button id="dismissPin" aria-label="Clear selection">×</button></div><div class="atlasLinks"><button id="centrePin">Centre</button><button id="regionPin">'+(map.region?'World chart':'Regional chart')+'</button>'+(known?'<a href="#world/places/'+esc(known.id)+'">Visit notes</a>':'')+'</div>'
  register()
  $('centrePin').onclick=focusPin
  $('regionPin').onclick=()=>loadChart(map.region?'nations':r.key)
  $('dismissPin').onclick=()=>{selected=null;activeSite=null;paint();readout()}
 }
 function focusPin(){
  const p=point(target())
  if(!p)return
  cx=p[0];cy=p[1]
  const scale=activeSite?(map.region?3600:map.key==='rosamund'?3200:6000):map.region?1560:map.key==='rosamund'?2100:4400
  zoom=Math.max(1,Math.min(24,scale/(map.w*Math.min(box.clientWidth/map.w,box.clientHeight/map.h))))
  paint()
 }
 function loadChart(k){
  map=key(k)||a.maps[0];pick.value=map.key;touch.clear()
  if(!point(target())){selected=null;activeSite=null}
  available=[...sites.values()].filter(s=>point(s.mark))
  markerWidth=0
  directory.textContent='List ('+available.length+')'
  directory.setAttribute('aria-label','List '+available.length+' Dungeons on this chart')
  items=a.stops.filter(t=>point(t));coords=items.map(point)
  $('atlasWait').hidden=false;$('atlasWait').textContent='Loading chart…'
  img.alt=map.title+' · '+map.note
  img.onload=()=>{$('atlasWait').hidden=true}
  img.onerror=()=>{$('atlasWait').textContent='Chart unavailable. Reopen the app online to refresh the maps.'}
  img.src='./maps/'+map.key+'.webp'
  if(img.complete&&img.naturalWidth)$('atlasWait').hidden=true
  zoom=1;cx=cy=.5;paint();focusPin();readout()
 }
 function locate(t,site){
  activeSite=site
  selected=t;query.value='';list.hidden=true;query.blur()
  if(!point(target()))loadChart(a.maps.find(m=>m.region===t.region).key)
  else{focusPin();readout()}
 }
 function change(z,ax=box.clientWidth/2,ay=box.clientHeight/2,dx=0,dy=0){
  const u=(ax-x)/w,v=(ay-y)/h
  zoom=Math.max(1,Math.min(24,z))
  cx=u-(ax+dx-box.clientWidth/2)/(map.w*fit*zoom)
  cy=v-(ay+dy-box.clientHeight/2)/(map.h*fit*zoom)
  paint()
 }
 const searchSites=a.countries.flatMap(n=>n.dungeons).map(d=>({d,label:norm(d.name+' '+(d.alias||'')+' '+d.boss),terms:d.records.map(r=>norm([r.name,r.regular,r.elite,r.guard,r.office.name,r.office.form,r.office.previous].join(' '))) }))
 const searchableStops=new Map(a.stops.map(t=>[t.id,norm(t.name+' '+t.trade+' '+t.need+' '+t.district+' '+t.desc)]))
 query.oninput=()=>{
  const q=norm(query.value)
  list.hidden=!q
  if(!q)return
  const matches=searchSites.filter(s=>s.label.includes(q)||s.terms.some(t=>t.includes(q))).map(s=>s.d)
  const found=a.stops.filter(t=>searchableStops.get(t.id).includes(q)).sort((a,b)=>Number(norm(b.landmark||'').startsWith(q))-Number(norm(a.landmark||'').startsWith(q))||Number(norm(b.name).startsWith(q))-Number(norm(a.name).startsWith(q))||a.name.localeCompare(b.name))
  list.replaceChildren()
  for(const d of matches.slice(0,24)){
   const b=document.createElement('button')
   b.innerHTML=esc(d.name)+'<small>'+esc(d.info+' · '+d.kind+' · '+d.rank)+'</small>'
   b.onclick=()=>{const j=d.records.findIndex(r=>norm([r.name,r.regular,r.elite,r.guard,r.office.name,r.office.form,r.office.previous].join(' ')).includes(q));visitSite(d.id,j+1)}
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
  ;(e.target.closest('.gateMark')||box).setPointerCapture(e.pointerId);touch.set(e.pointerId,loc(e))
  dirty=touch.size>1;drag=gesture()
 }
 box.onpointermove=e=>{
  if(!touch.has(e.pointerId))return
  touch.set(e.pointerId,loc(e));const g=gesture(),dx=g[0]-drag[0],dy=g[1]-drag[1]
  if(!dirty&&Math.hypot(dx,dy)<4)return
  if(!box.hasPointerCapture(e.pointerId))box.setPointerCapture(e.pointerId)
  dirty=true;change(zoom*g[2]/drag[2],drag[0],drag[1],dx,dy);drag=g
 }
 box.onpointerup=box.onpointercancel=box.onlostpointercapture=e=>{
  if(e.type==='lostpointercapture'&&e.target!==box)return
  if(!touch.delete(e.pointerId))return
  if(touch.size){dirty=true;drag=gesture();return}
  if(dirty||e.type!=='pointerup'||e.target.closest('.gateMark'))return
  const [u,v]=loc(e)
  let near,dist=20
  coords.forEach(([tx,ty],i)=>{const d=Math.hypot(tx*w+x-u,ty*h+y-v);if(d<dist){dist=d;near=items[i]}})
  if(near)locate(near)
  else change(zoom*1.8,u,v)
 }
 box.onwheel=e=>{e.preventDefault();change(zoom*Math.exp(-e.deltaY*.002),...loc(e))}
 layer.addEventListener('click',e=>{
  if(dirty&&e.detail){e.preventDefault();e.stopPropagation()}
 },true)
 const observer=new ResizeObserver(paint);observer.observe(box)
 atlasCleanup=()=>{observer.disconnect();document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);main.classList.remove('atlasExpanded');document.body.classList.remove('mapOpen')}
 loadChart(key(id)?id:'nations')
 if(id&&!selected&&!key(id))openRecord(id)
}

function worldView(view='atlas'){
 const head=title('World',view==='atlas'?'System Map · '+world.atlas.date:'Nox’s record')+chooser('world',[['atlas','Map'],['people','People'],['places','Places'],['ongoing','Ongoing']],view)
 if(view==='atlas')return head+atlasView()
 if(view==='ongoing')return head+empty('ScrollText','No active commitments','No contracts, promises or System quests have been recorded.')
 const people=view==='people'
 const entries=world.encounters[view].map(encounter)
 if(!entries.length)return head+empty(people?'Users':'MapPin',people?'No contacts yet':'No visits yet',people?'People Nox meets during play appear here.':'Places Nox visits during play appear here.')
 const label=people?'Find someone Nox has met':'Find a place Nox has visited'
 return head+search('filter',label)+'<div id="results" hidden></div><div id="directory">'+entries.join('')+'</div>'
}
let formCalculator
function buildFormCalculator(){
 const box=document.createElement('div'), root=box.attachShadow({mode:'open'})
 root.innerHTML="<style>\n*{box-sizing:border-box}:host{display:block;margin:0;background:radial-gradient(ellipse at top,#2f1847,#100b18 82%);color:#f6eefa;font:16px/1.45 system-ui;border-radius:12px}main{max-width:555px;margin:auto;padding:7px 12px}header{display:flex;align-items:center;gap:16px}svg{width:46px;flex:none}h1{font:clamp(23px,5.6vw,34px)/1.14 Georgia;margin:4px 0}small,#mode{color:#edc380;letter-spacing:.14em;text-transform:uppercase;font:600 11px system-ui}section{padding:18px 0;border-bottom:1px solid #604371}#total{font:44px Georgia;margin-top:6px}#precise,#note,p{color:#d5c7e3;font-size:14px;overflow-wrap:anywhere}progress{width:100%;display:block;accent-color:#bd87ee;height:13px;margin:12px 0}label{display:block;color:#ddc5ef;font-size:14px}div.row{display:flex;gap:10px;align-items:end;flex-wrap:wrap}label,button{flex:1 1 82px}input,button{width:100%;min-width:0;min-height:44px;border:1px solid #855b9d;border-radius:7px;background:#170f23;color:white;padding:9px;font:16px system-ui}input{margin-top:5px}button{cursor:pointer;background:#613382;font-weight:500}button.alt{background:#2e203c}button:disabled{opacity:.46;cursor:default}#err{color:#ffbdad}button:focus-visible,input:focus-visible{outline:2px solid #efc380}\n</style><main><p>Level 7 onwards · Try a recorded form. Set your natural HP first. Enter damage after reductions and temporary HP. This calculation leaves your sheet and spell slots unchanged.</p><section><div class=\"row\"><label>Current HP<input type=\"number\" id=\"current\" min=\"0\" value=\"50\"></label><label>Normal max<input type=\"number\" id=\"original\" min=\"1\" value=\"100\"></label><button id=\"start\" class=\"alt\">Set HP</button></div></section>\n<section aria-live=\"polite\"><div id=\"mode\"></div><div id=\"total\"></div><progress id=\"pool\" max=\"100\"></progress><div id=\"note\"></div><div id=\"precise\"></div><div id=\"ceiling\"></div><div id=\"cost\"></div></section>\n<section><div class=\"row\"><label>Level<input id=\"gl\" type=\"number\" min=\"7\" max=\"20\" value=\"7\"></label><label>CR<input id=\"cr\" type=\"number\" min=\"0\" step=\"any\" value=\"0\"></label><label>Slot<input id=\"slot\" type=\"number\" min=\"4\" max=\"9\" value=\"4\"></label><label>Form max<input type=\"number\" id=\"target\" min=\"1\" value=\"3\"></label></div><div class=\"row\" style=\"margin-top:10px\"><button id=\"shift\">Transform</button><button class=\"alt\" id=\"back\">Revert</button></div></section>\n<section><div class=\"row\"><label>Amount<input type=\"number\" id=\"amount\" min=\"1\" value=\"2\"></label><button id=\"loss\">Damage</button><button id=\"gain\">Heal</button></div></section>\n<p role=\"alert\" id=\"err\"></p><button class=\"alt\" id=\"undo\">Undo last change</button>\n<p>Switch keeps the same slot and health fraction. Revert ends the spell. Use Cast for a fresh slot. Enter fractional CR as a decimal, e.g. 0.5 for ½.</p></main>"
const el=id=>root.getElementById(id)
let state,undo=[]
function whole(id,min=1){
 const n=Number(el(id).value)
 if(!el(id).value.trim()||!Number.isSafeInteger(n)||n<min)throw Error('Enter a whole number of at least '+min+'.')
 return BigInt(n)
}
function fraction(n,d){
 if(n<=0n)return [0n,1n]
 if(n>=d)return [1n,1n]
 let a=n,b=d
 while(b)[a,b]=[b,a%b]
 return [n/a,d/a]
}
function hp(max){return (state.n*max+state.d-1n)/state.d}
function shown(){return state.small??hp(state.max)}
function revert(){
 const {home}=state
 ;[state.n,state.d]=fraction(hp(home),home)
 state.max=home;state.body=false;state.small=null
}
function change(amount){
 const {n,d,max,home}=state
 if(amount>max-shown())amount=max-shown()
 if(state.small!=null){
  state.small+=amount
  ;[state.n,state.d]=fraction(n*home+d*amount,d*home)
  if(state.small<=0n||!state.n)revert()
 }else{
  ;[state.n,state.d]=fraction(n*max+d*amount,d*max)
  if(!state.n)revert()
 }
}
function display(){
 const {home,max,n,d,body}=state
 el('total').textContent=shown()+' / '+max
 el('mode').textContent=body?'Assumed form':'Natural form'
 el('note').textContent=n?'Natural form '+hp(home)+' / '+home+' HP':'Reverted at 0 HP. Resolve death saves on your turns if still dying.'
 el('pool').value=Number(shown())*100/Number(max)
 el('precise').textContent=state.small!=null?'Damage and healing count point for point.':n+' / '+d+' of maximum HP'
 el('back').disabled=!body
 el('shift').disabled=!n
 if(body){
  el('slot').value=String(state.spent.at(-1))
  el('gl').value=String(state.gl)
 }
 el('gl').disabled=el('slot').disabled=body
 ceiling()
 el('shift').textContent=body?'Switch':'Cast'
 el('cost').textContent='Slots spent '+(state.spent.join(', ')||'none')
 el('undo').disabled=!undo.length
 el('loss').disabled=!n
 el('gain').disabled=shown()===max
 el('err').textContent=''
}
function apply(id){
 if(id==='undo'){if(undo.length)state=undo.pop();return display()}
 let old=state&&{...state}
 try{
  if(id==='start'){
   let max=whole('original'),cur=whole('current',0)
   if(cur>max)throw Error('Current HP exceeds maximum HP.')
   let [n,d]=fraction(cur,max)
   state={max,home:max,n,d,body:false,spent:[]}
  }else if(id==='shift'&&state.n){
   const target=whole('target'),slot=whole('slot',4)
   if(slot>9n)throw Error('Choose a slot from 4 to 9.')
   const gl=whole('gl',7),cr=Number(el('cr').value)
   if(gl>20n||slot>(gl+1n)/2n)throw Error('This slot is unavailable at that Gluttony level.')
   if(!el('cr').value.trim()||!Number.isFinite(cr)||cr<0)throw Error('Enter a CR of 0 or higher.')
   if(cr>ceiling())throw Error('This CR exceeds the limit for this casting.')
   if(target>=1000n&&slot!==9n)throw Error('A form with 1,000 or more HP requires a 9th-level casting.')
   state.gl=gl
   state.small=null
   if(target<state.home){
    const {n,d}=state
    state.small=(2n*n*target+d-1n)/(2n*d)||1n
   }
   if(!state.body){
    state.spent=[...state.spent,slot]
    if(state.small==null)[state.n,state.d]=fraction(hp(target),target)
   }
   state.max=target;state.body=true
  }
  else if(id==='back')revert()
  else if(id==='gain'||id==='loss')change(whole('amount')*(id==='gain'?1n:-1n))
  if(old)undo.push(old)
  display()
 }catch(e){el('err').textContent=e.message}
}
function ceiling(){
 const l=+el('gl').value,s=+el('slot').value
 const cap=l===20&&s===9?Infinity:Math.min(l,2*s)
 el('ceiling').textContent=l<7||l>20||s<4||s>9||s>Math.ceil(l/2)?'Check level and slot':cap===Infinity?'No CR ceiling':'Maximum CR '+cap
 return cap
}
el('gl').oninput=el('slot').oninput=ceiling
for(const b of root.querySelectorAll('button'))b.onclick=()=>apply(b.id)
apply('start')

return box
}
function ref(view='levels'){
 const head=link('abilities','Abilities','ArrowLeft')+title('Gluttony','Class Reference · SSS','<button id="emblem" aria-label="View the Gluttony emblem" aria-haspopup="dialog"><img src="./icons/edras-192.png" alt=""></button>')+hint('Full progression and options. Nox’s current choices are on the Abilities tab.')+chooser('reference',[['levels','Levels'],['features','Features'],['appetites','Appetites'],['spells','Spells']],view)
 const blocks=(list,id)=>list.map((x,i)=>row(id+'-'+i,x.name,'','',x.html)).join('')
 const swaps=row('preparations','Preparing Adaptations','Rest choices, swaps and instant manifestation','',rules.preparation)
 if(view==='features')return head+swaps+blocks(rules.features,'book')
 if(view==='appetites')return head+rules.paths.map((x,i)=>H(x.name)+blocks(x.features,'path'+i)+row('grants-'+i,'Appetite Spells','Always prepared once granted','',rules.grants.map(y=>line('Level '+y[0],y[2+i]+' · slot '+y[1])).join(''))).join('')
 if(view==='spells')return head+H('Spell List')+P('Stars mark original spells exclusive to Gluttony. A feature that explicitly steals or reproduces one can cross ranks, subject to its own limits.')+rules.list.map(x=>row('list-'+x[0],+x[0]?'Level '+x[0]:'Cantrips','Fixed · '+x[2],'',P(x[1]))).join('')+row('record-spells','Spells from your record','Additional preparations','',rules.recordSpells)+H('Original Spells')+blocks(rules.originals,'original')
 return head+swaps+hint('Adaptations are prepared spaces. Retracting a power keeps its space occupied.')+'<div class="progressGrid"><table class="table" aria-label="Class progression"><thead><tr>'+['Level','Jaws','Reflex','Adaptations','Reach','Bite'].map((x,i)=>'<th><button data-sort="'+[0,3,4,5,6,7][i]+'">'+x+'</button></th>').join('')+'</tr></thead><tbody id="values">'+tableRows(rules.progress)+'</tbody></table></div>'+H('Level details & spell slots')+rules.progress.map((v,i)=>row('level-'+v[0],'Level '+v[0],v[2],'',line('Proficiency',v[1])+line('Adaptation spaces',v[5])+line('Rest',+v[0]===1?'Record only':+v[0]<7?'Long':'Short or Long')+line('On Your turn',+v[0]<13?'No swaps':+v[0]<15?'Action · one':+v[0]<18?'Bonus Action · one':'Bonus Action · up to three')+line('Cantrips',v[8])+line('Prepared spells',v[9])+rules.slots[i].slice(1).map((n,s)=>Number(n)?line('Level '+(s+1)+' slots',n):'').join(''))).join('')
}
function tableRows(rows){return rows.map(r=>'<tr>'+[0,3,4,5,6,7].map(i=>'<td>'+esc(r[i])+'</td>').join('')+'</tr>').join('')}
function journal(){
 const v=pc.vision
 return title('Journal','Campaign record')+H('Before the first session')+
 row(v.id,v.name,'Divine vision · '+v.source,'',P(v.intro)+
 v.scenes.map(([topic,body])=>'<h3>'+esc(topic)+'</h3>'+P(body)).join('')+
 link('world/atlas','System Map','Globe')+link('world/places','Places Visited','MapPin'),'BookOpen')+
 '<button type="button" id="awakening" class="awakening" aria-haspopup="dialog">'+ico('Sparkles')+'<span><small>System Notice</small>You are an adventurer.</span>'+ico('Maximize2')+'</button>'+
 hint('Character Creation · No sessions recorded.')
}
function render(tab,view){
 switch(tab){
 case 'abilities':return abilities(view)
 case 'inventory':return inventory(view)
 case 'reference':return ref(view)
 case 'world':return worldView(view)
 case 'assets':return title('Assets','Holdings')+empty('Landmark','No holdings recorded','Nox has no property, mounts, vehicles or shared stores at character creation.')+link('inventory','Personal Inventory','Backpack')
 case 'journal':return journal()
 default:return character()
 }
}
function buildIndex(){
 const push=(name,context,path,detail='')=>searchIndex.push([headingCase(name),context,path,detail])
 for(const n of world.atlas.countries){
  push(n.name,'Public Register · Nation','world/atlas/'+n.id,n.info)
  for(const b of n.dungeons)b.records.forEach((r,i)=>{
   const path='world/atlas/'+b.id+'-floor-'+(i+1),where=b.name+' · Floor '+(i+1)
   for(const k of ['regular','elite'])r[k].split(', ').forEach((entity,j)=>push(entity.replace(/^\d+ /,''),where+' · CR '+r[k+'CR'][j],path,r.name))
   push(r.office.name,where+' · '+r.office.life+' · CR '+r.office.cr,path,r.name+' '+r.office.form)
   if(r.office.previous)push(r.office.previous,where+' · '+r.office.previousLife,path,r.name)
   if(r.guard!==r.office.name&&r.guard!==r.office.previous)push(r.guard,where+' · Earlier encounter',path,r.name)
  })
  for(const b of n.dungeons)push(b.name,'Dungeon · '+b.info,'world/atlas/'+b.id,b.kind+' '+b.rank+' '+(b.alias||'')+' '+b.boss+' '+b.records.map(r=>[r.name,r.regular,r.elite,r.guard,r.office.name,r.office.form,r.office.previous].join(' ')).join(' '))
 }
 for(const m of world.atlas.maps)push(m.title,'System Map · Chart','world/atlas/'+m.key)
 for(const p of world.atlas.stops)push(p.name,'System Map · '+world.atlas.maps[p.region+4].title+' · '+p.kind,'world/atlas/'+p.id,p.trade+' '+p.need+' '+p.district)
 for(const [kind,items] of Object.entries(world.encounters))for(const x of items)push(x.name,'Nox · '+x.firstSeen,'world/'+kind+'/'+x.id,x.desc)
 for(const key of Object.keys(tabs))push(label(key),'Companion',key)
 push(pc.background.name,'Background · '+pc.background.feature,'character/training/background')
 for(const skill of pc.skills)push(skill,'Skill · '+(pc.background.skills.includes(skill)?pc.background.name:'Gluttony'),'character/training/skills')
 push('Languages',pc.languages.join(' · '),'character/training/proficiency')
 push('First Awakening','System Notice · You are an adventurer','journal/origin/awakening')
 push(pc.vision.name,'Journal · '+pc.vision.source+' · Crossing from Earth','journal/origin/'+pc.vision.id)
 for(const [v] of pc.actions)push(v,'Actions','abilities/actions/action-'+slug(v))
 for(const [v] of pc.features)push(v,'Features','abilities/features/feature-'+slug(v))
 for(const s of pc.spells)push(s.name,s.access+' · '+s.school,'abilities/spells/spell-'+slug(s.name))
 for(const item of pc.items)push(item.name,'Worn clothing','inventory/carried/'+item.id)
 rules.originals.forEach((x,i)=>push(x.name,'Gluttony · Full reference','reference/spells/original-'+i))
 push('Damage Resistance','Digestion · Gluttony level 2',digestionPath())
 push('Preparing Adaptations','Gluttony · Full reference','reference/levels/preparations',rules.preparation)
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
 if(tab==='reference'&&view==='spells'){
  const host=document.getElementById('original-13')
  if(host){
   host.querySelector('.detail').insertAdjacentHTML('beforeend',"<details id=\"form-calculator\"><summary style=\"cursor:pointer;line-height:1.5;padding:12px 0;font-weight:bold\">Assume the Consumed · HP calculator</summary><div id=\"form-mount\"></div></details>")
   formCalculator??=buildFormCalculator()
   document.getElementById('form-mount').append(formCalculator)
  }
 }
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
  show('System Notice','<div class="notice"><div class="eyebrow">First Awakening</div><h3>You are an adventurer.</h3>'+line('Class',a.cls)+line('Class rank',a.rank)+line('Level',a.level)+'</div>')
 }
 if(target?.id==='awakening'){target.focus({preventScroll:true});target.click()}
 if($('art'))$('art').onclick=()=>show(pc.name,'<img src="'+esc(pc.portrait)+'" alt="Nox standing barefoot on a forest path, wearing a black T-shirt and tracksuit pants">')
 if($('emblem'))$('emblem').onclick=()=>show('Sin of Gluttony','<img src="./art/crest.webp" alt="Crowned maw in violet on a black banner">')
}
let combat
function headingCase(value){
 const small=/^(?:a|an|and|as|at|by|for|from|in|into|of|on|or|the|to|with|beneath|under)$/i
 return String(value).replace(/[\p{L}]+(?:[’'][\p{L}]+)*/gu,(word,i,s)=>{
  if(i&&small.test(word)&&!/[·(/]\s*$/.test(s.slice(0,i)))return word
  return word[0].toUpperCase()+word.slice(1)
 })
}
function appearance(button){
 const view=combat.appearances[button.dataset.view]
 if(!view||view.block!==button.dataset.combat||view.identity&&headingCase(view.identity)!==button.dataset.name)return hint('Appearance unavailable for this record.')
 return '<section class="appearance"><h3>Appearance</h3>'+P(view.description)+(view.variant?hint(view.variant):'')+(view.equipment?P(view.equipment):'')+(view.origin?hint('Evolved from '+headingCase(view.origin)):'')+
  (view.stages?'<details><summary>Evolution</summary>'+view.stages.map(([n,text])=>'<p><b>'+esc(n)+'</b><br>'+esc(text)+'</p>').join('')+'</details>':'')+'</section>'
}
function populationLabel(value){
 const x=value.replace(/helmsmens/gi,'helmsmen')
 if(!x.startsWith('1 ')||/boss$|Erinyes$|Swarm of Insects$/i.test(x))return x
 return /harpies$/i.test(x)?x.slice(0,-3)+'y':x.replace(/s$/,'')
}
function combatLink(id,name,caption,cr,boss=false,view=''){
 name=headingCase(name);caption=headingCase(caption);if(!boss&&caption.startsWith('1 '))caption=name+' × 1'
 const z=combat.profiles[id]
 if(!z||z.cr!==cr)return hint('Combat record needs updating.')
 return '<button type="button" class="line combat-link" data-view="'+esc(view)+'" data-combat="'+esc(id)+'" data-name="'+esc(name)+'"'+(boss?' data-chamber="true"':'')+' aria-label="'+esc(name)+' · CR '+esc(cr)+' · Combat Stat Block"><span>'+esc(caption)+'</span><b>CR '+esc(cr)+'</b></button>'
}
function combatBody(z,boss){
 const head='<div class="eyebrow">CR '+esc(z.cr)+' · '+z.xp.toLocaleString('en-US')+' XP'+(z.pb?' · Proficiency '+sign(z.pb):'')+'</div>'
 const chamber=boss?hint('Bound to the boss chamber.'):''
 if(z.ref)return head+chamber+P(z.ref+' · SRD 5.1 · p. '+z.page)+'<div id="plate" aria-live="polite">Loading combat record…</div>'+hint('This work includes material taken from the System Reference Document 5.1 (“SRD 5.1”) by Wizards of the Coast LLC and available at https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at https://creativecommons.org/licenses/by/4.0/legalcode. Monster entries excerpted and arranged for mobile display.')
 const scores='<div class="combat-scores">'+['STR','DEX','CON','INT','WIS','CHA'].map((a,i)=>'<div><b>'+a+'</b><strong>'+z.scores[i]+' ('+sign(z.mods[i])+')</strong><small>Save '+sign(z.saves[i])+'</small></div>').join('')+'</div>'
 const facts=[['Armour Class',z.ac],['Hit Points',z.hp+' ('+z.hd+')'],['Speed',z.speed],['Skills',z.skills],['Senses',z.senses],['Damage Resistances',z.res],['Damage Immunities',z.imm],['Condition Immunities',z.cond],['Languages',z.lang]]
 const field=([k,v])=>v&&v!=='—'?'<p><b>'+k+'</b> '+esc(v)+'</p>':''
 const sections=[['Traits',z.traits],['Actions',z.actions],['Bonus Actions',z.bonus],['Reactions',z.react],['Legendary Actions',z.legend]]
 return head+P(z.type)+chamber+facts.slice(0,3).map(field).join('')+scores+facts.slice(3).map(field).join('')+
 sections.map(([title,items])=>items.length?'<h3>'+title+'</h3>'+items.map(t=>'<p>'+esc(t).replace(/^([^.]+\.) /,(_,lead)=>'<strong>'+(/^[0-9]/.test(lead)?lead:headingCase(lead.split(' (')[0])+lead.slice(lead.split(' (')[0].length))+'</strong> ')+'</p>').join(''):'').join('')+
 hint(z.manual|| (z.successor?'Provisional Edras profile · Elevated native elite':'Edras playtest profile · Provisional CR'))
}
async function openCombat(button){
 const z=combat.profiles[button.dataset.combat]
 show(button.dataset.name,'<article class="combat-sheet">'+appearance(button)+combatBody(z,!!button.dataset.chamber)+'</article>')
 if(!z.ref)return
 const plate=$('plate')
 async function loadPlate(){
  try{
   const r=await fetch('./'+z.file+'?v='+version)
   if(!r.ok)throw Error()
   const parts=(await r.json())[z.ref]
   const imgs=await Promise.all(parts.map(async(src,i)=>{
    const img=new Image()
    img.alt=z.ref+' combat stat block · SRD 5.1 · part '+(i+1)
    img.src='data:image/png;base64,'+src
    await img.decode()
    return img
   }))
   plate.replaceChildren(...imgs)
  }catch{
   plate.innerHTML='<button type="button">Retry loading the stat block</button>'
   plate.firstChild.onclick=loadPlate
  }
 }
 await loadPlate()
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
 show('Edras Companion','<h3>Install on iPhone</h3>'+P('Open this page in Safari. Tap Share, then Add to Home Screen. Turn on Open as Web App if offered and tap Add. Open the installed app online once to download its offline files.')+P('Refresh App checks for a new release. Your sheet follows the published campaign record.')+H('Current release')+line('App',version)+line('Sheet',sheet.version)+line('Through',sheet.throughEvent)+line('Rules','2014 fifth edition')+line('Class','Gluttony · Playtest 10')+'<a href="./LUCIDE-LICENSE.txt" class="link">Lucide icon credits</a>')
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
 document.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-combat]')
  if(btn)openCombat(btn)
 })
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
  const files=await Promise.all(['character','world','class-reference','blocks'].map(async name=>{
   const r=await fetch('./'+name+'.json?v='+version);if(!r.ok)throw Error();return r.json()
  }))
  if(files.some(x=>x.version!==version))throw Error()
  ;[sheet,world,rules,combat]=files
  pc=sheet.character
  // Format a display copy. Preserve Council identities and recorded prose in the source.
  for(const c of world.atlas.countries)for(const d of c.dungeons)for(const f of d.records){
   for(const k of ['name','guard','bossIdentity'])if(f[k])f[k]=headingCase(f[k])
   for(const k of ['form','name','previous','who'])if(f.office[k])f.office[k]=headingCase(f.office[k])
   f.lineage=f.lineage.map(headingCase)
   for(const k of ['regular','elite'])f[k]=f[k].split(', ').map(headingCase).join(', ')
  }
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
