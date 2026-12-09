async function start(){const response=await fetch("data/schools.json?v=1.7.4");if(!response.ok)throw Error("School data unavailable");const schools=await response.json();
const media=await fetch('data/media.json?v=1.7.4').then(r=>r.ok?r.json():{}).catch(()=>({}));

const metrics=[['distance','Close to Home','car'],['academics','Becoming a Vet','paw'],['softball','Softball Program','ball'],['development','Room to Grow','growth'],['campus','Campus Life','school'],['cost','College Cost','cost']];
const names=[...metrics.map(m=>m[0]),'profiles'];
const datasets=Object.fromEntries(await Promise.all(names.map(async n=>[n,await fetch('data/'+n+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}))])));
function supported(r){return r&&['high','moderate'].includes(r.confidence)}
function validScore(r){return supported(r)&&Number.isInteger(r.score)&&r.score>=1&&r.score<=5}
function money(n){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n)}
function costBand(n){return '
function duration(n){return Math.floor(n/60)+' hr '+(n%60)+' min'}
const symbols={car:'<path d="m5 11 2-5h10l2 5M3 11h18v7H3zM6 18v2m12-2v2M6 14h2m8 0h2"/>',paw:'<ellipse cx="7" cy="7" rx="2" ry="3"/><ellipse cx="12" cy="5" rx="2" ry="3"/><ellipse cx="17" cy="7" rx="2" ry="3"/><path d="M4 14c0-5 16-5 16 0 0 7-5 3-8 3s-8 4-8-3Z"/>',ball:'<circle cx="12" cy="12" r="9"/><path d="M6 5c5 4 5 10 0 14M18 5c-5 4-5 10 0 14"/>',growth:'<path d="m3 18 7-7 4 4 7-10m-6 0h6v6"/>',school:'<path d="m3 10 9-7 9 7M5 9v12h14V9M10 21v-7h4v7M12 7v3"/>',cost:'<circle cx="12" cy="12" r="9"/><path d="M12 5v14m4-11c-5-3-9 2-4 4s1 7-4 4"/>',home:'<path d="m3 11 9-8 9 8M5 10v11h14V10m-9 11v-7h4v7"/>',fit:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',notes:'<path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h5"/>'};
function ico(n){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+symbols[n]+'</svg>'}
function scorecard(s){return '<section id="fit-section" class="snapshot"><h3>Quick Fit Snapshot</h3>'+metrics.map(([k,label,icon])=>{const r=datasets[k][s.id];const rated=validScore(r);const cost=k==='cost'&&supported(r)&&Number.isFinite(r.annualCost)&&r.annualCost>=0;let detail=supported(r)?r.summary:'';if(k==='distance'&&supported(r)&&Number.isInteger(r.minutes))detail=duration(r.minutes)+' from home'+(Number.isFinite(r.miles)?' · '+r.miles+' miles':'');if(k==='cost'&&cost)detail=(Number.isFinite(r.estimatedNetCost)&&r.estimatedNetCost!==r.annualCost?money(r.estimatedNetCost)+'/year estimated with applicable aid scenario · '+money(r.annualCost)+'/year before aid':money(r.annualCost)+'/year before aid')+(r.academicYear?' · '+r.academicYear:'')+(detail?' · '+detail:'');return '<details class="fit-row" '+(k==='cost'?'id="cost-section"':'')+'><summary>'+ico(icon)+'<span class="fit-label">'+esc(label)+(cost?' <span class="dollars">'+costBand(Number.isFinite(r.estimatedNetCost)?r.estimatedNetCost:r.annualCost)+'</span>':'')+'<small>'+esc(rated?(detail||''):'Not Rated')+'</small></span><b class="fit-score">'+(rated?r.score+'/5':'—')+'</b><span class="fit-bar" aria-label="'+(rated?r.score+' out of 5':'Not rated')+'">'+Array.from({length:5},(_,i)=>'<i class="'+(rated&&i<r.score?'filled':'')+'"></i>').join('')+'</span></summary><p>'+esc(supported(r)?(detail||'Details Unavailable'):'Insufficient verified information.')+'</p></details>'}).join('')+'</section>'}
const key='college2030-family-v2';
const $=id=>document.getElementById(id);
const blank=()=>({votes:{},stars:{},reasons:{},notes:{},lastSchool:null,division:'All divisions',filter:'All schools',requests:[]});
const uid=()=>crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
const ids=new Set(schools.map(s=>s.id));
let family={schema:2,active:null,reviewers:[]},legacy=null,persistent=true;
try{const stored=localStorage.getItem(key);if(stored)family=JSON.parse(stored);else legacy=JSON.parse(localStorage.getItem('college2030-v1')||'null')}catch(e){persistent=false}
let state=blank(),index=0,view='cards',photoSeq=0;
let selectedPhotoTab='campus';
function reviewer(){return family.reviewers.find(p=>p.id===family.active)}
function save(){try{localStorage.setItem(key,JSON.stringify(family))}catch(e){persistent=false}}
function migrate(old){const next=blank();for(const k of ['votes','stars','reasons','notes'])for(const [id,v] of Object.entries(old?.[k]||{})){const stable=ids.has(id)?id:/^\d+$/.test(id)&&Number(id)<62?'school-'+String(Number(id)+1).padStart(3,'0'):null;if(stable&&ids.has(stable))next[k][stable]=v}return next}
function activate(p){family.active=p.id;state=p.state;index=0;view='cards';$('division').value=state.division||'All divisions';$('filter').value=state.filter||'All schools';$('school-search').value=state.search||'';$('research-filter').value=state.researchFilter||'All research';const pos=list().findIndex(s=>s.id===state.lastSchool);if(pos>=0)index=pos;save();render()}
function addReviewer(name){const p={id:uid(),name,state:legacy?migrate(legacy):blank()};legacy=null;family.reviewers.push(p);activate(p)}
function shareText(text,output){if(navigator.share)return navigator.share({text}).catch(e=>{if(e.name!=='AbortError'){output.hidden=false;output.value=text;output.select()}});if(navigator.clipboard)return navigator.clipboard.writeText(text).then(()=>{output.hidden=false;output.value=text;output.select()}).catch(()=>{output.hidden=false;output.value=text;output.select()});output.hidden=false;output.value=text;output.select()}
function downloadBackup(){const u=URL.createObjectURL(new Blob([JSON.stringify({format:'college-match-reviewer',schema:2,reviewer:reviewer()},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='college-match-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function cleanState(x){const out=blank();for(const k of ['votes','stars','reasons','notes'])for(const [id,v] of Object.entries(x?.[k]||{})){if(!/^school-[0-9]+$/.test(id))continue;if(k==='votes'&&['Pass','Maybe','Interested'].includes(v))out[k][id]=v;if(k==='stars'&&typeof v==='boolean')out[k][id]=v;if(k==='reasons'&&Array.isArray(v))out[k][id]=v.filter(z=>typeof z==='string').slice(0,30).map(z=>z.slice(0,100));if(k==='notes'&&typeof v==='string')out[k][id]=v.slice(0,2000)}if(typeof x?.lastSchool==='string'&&ids.has(x.lastSchool))out.lastSchool=x.lastSchool;out.division=['All divisions','Power 4','Mid-major','Division II','JUCO'].includes(x?.division)?x.division:'All divisions';out.filter=['All schools','Unreviewed','Interested','Maybe','Pass','Favorites'].includes(x?.filter)?x.filter:'All schools';if(Array.isArray(x?.requests))out.requests=x.requests.filter(q=>typeof q?.name==='string'&&typeof q?.location==='string').slice(0,100).map(q=>({name:q.name.slice(0,120),location:q.location.slice(0,120)}));return out}
function settings(first=false){showHeader(null);view='settings';photoSeq++;$('app').innerHTML='<div class="card inner family-panel"><h2>'+ (first?'Find Your College':'Your Space')+'</h2><p>'+ (first?'What should we call you?':'Your name and progress stay on this device.')+'</p><form id="name-form"><label for="reviewer-name">'+(first?'First Name or Nickname':'Add Another Reviewer')+'</label><input id="reviewer-name" maxlength="40" required autocomplete="off" placeholder="First Name or Nickname"><button class="primary" type="submit">'+(first?'Let’s get started':'Add Reviewer')+'</button></form><p id="storage-message" class="muted" role="status"></p>'+ (first?'':'<h3>Switch Reviewer</h3><div id="reviewer-list"></div><button id="rename" class="small">Change My Name</button><h3>Your Progress</h3><button id="backup" class="primary">Back Up My Progress</button>')+'<label class="restore-label" for="restore">Restore or Import a Backup</label><input id="restore" type="file" accept=".json,application/json"><p class="muted">A backup includes private votes and notes. Keep it somewhere safe. No accounts or automatic syncing.</p>'+(first?'':'<button id="settings-back" class="small">Back to Schools</button>')+'</div>';
$('name-form').onsubmit=e=>{e.preventDefault();const name=$('reviewer-name').value.trim();if(name)addReviewer(name)};
$('restore').onchange=async()=>{try{const f=$('restore').files[0];if(!f||f.size>2000000)throw Error();const b=JSON.parse(await f.text());if(b.format!=='college-match-reviewer'||b.schema!==2||typeof b.reviewer?.name!=='string'||!b.reviewer.name.trim()||!b.reviewer.state)throw Error();const p={id:uid(),name:b.reviewer.name.trim().slice(0,40),state:cleanState(b.reviewer.state)};family.reviewers.push(p);activate(p)}catch(e){$('storage-message').textContent='Could not restore that backup. Choose a College Match backup file.'}};
if(!first){for(const p of family.reviewers){const b=document.createElement('button');b.className='small';b.textContent=p.name+(p.id===family.active?' (current)':'');b.onclick=()=>activate(p);$('reviewer-list').append(b)}$('rename').onclick=()=>{const n=prompt('What should we call you?',reviewer().name);if(n?.trim()){reviewer().name=n.trim().slice(0,40);save();settings()}};$('backup').onclick=downloadBackup;$('settings-back').onclick=()=>{view='cards';render()}}
}
function requestSchool(){showHeader(null);if(!reviewer())return settings(true);view='request';photoSeq++;$('app').innerHTML='<div class="card inner family-panel"><h2>Explore Another School</h2><p>Found a college you like? Send a request to the person helping you with your list.</p><form id="request-form"><label for="request-name">School Name</label><input id="request-name" required maxlength="120" placeholder="University name"><label for="request-location">City or State (Optional)</label><input id="request-location" maxlength="120" placeholder="City, state"><button class="primary" type="submit">Share School Request</button></form><p id="request-message" role="status" class="muted"></p><textarea id="request-output" rows="5" readonly hidden></textarea><h3>Saved Requests</h3><div id="request-history"></div><button id="request-back" class="small">Back to Schools</button></div>';
const history=()=>{const root=$('request-history');root.replaceChildren();for(const q of state.requests||[]){const b=document.createElement('button');b.className='small';b.textContent=q.name+(q.location?' · '+q.location:'');b.onclick=()=>send(q);root.append(b)}};const send=q=>shareText('College Match — New School Request\nPlease add '+q.name+(q.location?' in '+q.location:'')+' to the college explorer and research its softball program, veterinary pathway, campus, cost and driving distance.',$('request-output'));
$('request-form').onsubmit=e=>{e.preventDefault();const q={name:$('request-name').value.trim(),location:$('request-location').value.trim()};if(!q.name)return;const norm=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'');if(schools.some(s=>norm(s.name)===norm(q.name))){$('request-message').textContent='That school is already in the explorer.';return}state.requests=state.requests||[];if(!state.requests.some(x=>norm(x.name)===norm(q.name)&&norm(x.location)===norm(q.location))){state.requests.push(q);save();history()}$('request-message').textContent='Request saved. Choose Messages to send it, or copy the text.';send(q)};$('request-back').onclick=()=>{view='cards';render()};history()}
const academic={'A+':'University with a veterinary college (campus may differ).','A':'Animal science, agriculture or dedicated pre-vet pathway to investigate.','B':'Science-based pre-vet route; confirm prerequisite advising.','C':'Start with transferable science courses; plan a four-year transfer.'};function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function list(){return schools.map((s,i)=>({...s,i})).filter(s=>($('division').value==='All divisions'||s.div===$('division').value)&&(!($('school-search').value.trim())||(s.name+' '+s.loc).toLowerCase().includes($('school-search').value.trim().toLowerCase()))&&($('research-filter').value==='All research'||($('research-filter').value==='Fully rated'?metrics.every(([k])=>validScore(datasets[k][s.id])):!metrics.every(([k])=>validScore(datasets[k][s.id]))))&&($('filter').value==='All schools'||($('filter').value==='Unreviewed'?!state.votes[s.id]:$('filter').value==='Favorites'?state.stars[s.id]:state.votes[s.id]===$('filter').value)))}function status(){let n=Object.keys(state.votes).length;$('status').textContent=`${n} of ${schools.length} reviewed · ${Object.values(state.stars).filter(Boolean).length} favorites${persistent?'':' · storage unavailable; export before closing'}`;$('bar').style.width=n/schools.length*100+'%'}function link(q){return 'https://www.google.com/search?tbm=isch&q='+encodeURIComponent(q)}function paintVotes(id){const root=$('quick-votes');root.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',String(state.votes[id]===b.dataset.v)));$('star').setAttribute('aria-pressed',String(!!state.stars[id]));$('star').textContent=state.stars[id]?'★':'☆';root.dataset.school=id}
function showHeader(s){const title=$('frozen-school-name'),logo=$('school-logo'),meta=$('frozen-school-meta');title.textContent=s?s.name:'Find Your College';meta.textContent=s?s.loc+' · '+s.div:'Softball + pre-vet';logo.textContent=s?s.name.replace(/\b(University|College|of|at|the)\b/gi,'').trim().split(/\s+/).slice(0,3).map(w=>w[0]).join('').toUpperCase():'CM';$('quick-votes').hidden=!s;document.body.classList.toggle('reviewing',!!s)}
function render(){if(!reviewer())return settings(true);showHeader(null);$('reviewer-button').textContent=reviewer().name;status();let arr=list();$('filter-count').textContent=arr.length+' schools';if(view==='results'){results();return}if(!arr.length){$('app').innerHTML='<div class="card inner"><h2>No Matching Schools</h2><p>Change the filters or view your picks.</p></div>';return}index=Math.max(0,Math.min(index,arr.length-1));let s=arr[index],i=s.id;showHeader(s);paintVotes(s.id);state.lastSchool=s.id;state.division=$('division').value;state.filter=$('filter').value;save();let near=s.drive<=2?'Easy occasional trips home':s.drive<=4?'Weekend visits are manageable':'More independence away from home';let pros=[near,s.acad==='A+'?'Veterinary college connection':s.acad==='A'?'Animal-focused academics':s.acad==='C'?'Time to build college credits':'Flexible science degree options',s.div==='JUCO'?'Potential two-year development and transfer route':s.div==='Division II'?'Potential to develop in a smaller athletic setting':s.div==='Power 4'?'Big-conference competition':'Division I experience'];let cons=[s.drive>4?'Longer trips home':'Playing time is not guaranteed',s.div==='JUCO'?'Transfer credits and next roster spot need planning':s.div==='Power 4'?'Competitive recruitment and roster spots':s.acad==='B'?'Verify pre-vet prerequisites and advising':'Balance demanding science labs with softball'];const profile=datasets.profiles[s.id];const verifiedProfile=supported(profile);pros=verifiedProfile&&Array.isArray(profile.pros)?profile.pros:s.pros||pros;cons=verifiedProfile&&Array.isArray(profile.cons)?profile.cons:s.cons||cons;let mins=s.driveMinutes;let driveLabel=(Math.floor(mins/60)?Math.floor(mins/60)+" hr ":"")+(mins%60?mins%60+" min":"");let q=s.name+' '+s.loc; $('app').innerHTML=`<article class="card"><div class="media-tabs" role="group" aria-label="School photos"><button id="campus-tab" aria-pressed="true">Campus</button><button id="field-tab" aria-pressed="false">Softball Facilities</button></div><div class="photo" id="photo"></div><p class="photo-caption" id="photo-caption" hidden></p><div class="inner">${scorecard(s)}${verifiedProfile&&profile.summary?`<section id="overview-section"><h3>About the School</h3><p>${esc(profile.summary)}</p></section>`:""}${verifiedProfile&&Array.isArray(profile.pros)&&profile.pros.length?`<h3>What You Might Like</h3><ul>${profile.pros.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul>`:""}${verifiedProfile&&Array.isArray(profile.cons)&&profile.cons.length?`<h3>Things to Consider</h3><ul>${profile.cons.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul>`:""}<h3>What Stands Out?</h3><div class="reasons">${['Veterinary Program','Softball','Campus','Distance From Home','Big School Experience','Small School Atmosphere','Location','Chance to Develop'].map(r=>`<button class="small ${((state.reasons[i]||[]).includes(r))?'selected':''}" data-reason="${esc(r)}" aria-pressed="${(state.reasons[i]||[]).includes(r)}">${esc(r)}</button>`).join('')}</div><section id="notes-section"><h3>My Notes</h3><textarea id="school-notes" rows="3" maxlength="2000" placeholder="Anything you want to remember?">${esc(state.notes?.[s.id]||"")}</textarea></section><div class="vote-dock"><div class="nav"><button id="prev" class="small">‹ Prev</button><span class="muted">${index+1} / ${arr.length}</span><button id="next" class="small">Next ›</button></div></div></div></article>`;$('school-notes').oninput=()=>{state.notes=state.notes||{};state.notes[s.id]=$('school-notes').value;save()};document.querySelectorAll('[data-reason]').forEach(b=>b.onclick=()=>{let r=b.dataset.reason;let a=state.reasons[i]||[];state.reasons[i]=a.includes(r)?a.filter(x=>x!==r):[...a,r];save();b.classList.toggle('selected',state.reasons[i].includes(r));b.setAttribute('aria-pressed',state.reasons[i].includes(r))});$('next').disabled=index===arr.length-1;$('prev').disabled=index===0;$('prev').onclick=()=>{index--;render();window.scrollTo(0,0)};$('next').onclick=()=>{if(index<arr.length-1)index++;render();window.scrollTo(0,0)};loadPhoto(s)}function loadPhoto(s) {
  const record = media[s.id] || {};
  const logo = $('school-logo');
  if (record.logo?.url) {
    const image = new Image();
    image.alt = '';
    image.onload = () => {
      const votes = $('quick-votes');
      if (logo.isConnected && votes.dataset.school === s.id && !votes.hidden) {
        logo.replaceChildren(image);
      }
    };
    image.src = record.logo.url;
  }

  const photo = $('photo');
  const caption = $('photo-caption');
  const campus = $('campus-tab');
  const field = $('field-tab');
  const viewer = $('photo-viewer');
  let touchStart;

  function show(type) {
    selectedPhotoTab = type;
    const token = ++photoSeq;
    const item = record[type] || {};
    const label = type === 'campus' ? 'Campus' : 'Softball Facilities';
    campus.setAttribute('aria-pressed', type === 'campus');
    field.setAttribute('aria-pressed', type === 'field');
    caption.hidden = true;
    caption.textContent = '';

    const placeholder = document.createElement('div');
    placeholder.className = 'photo-fallback';
    const heading = document.createElement('strong');
    heading.textContent = label;
    const source = document.createElement('a');
    source.href = item.page || link(item.search || s.name + ' ' + s.loc + ' ' + label + ' photos');
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    source.textContent = item.page ? 'View Photo Source ↗' : 'View ' + label + ' Photos ↗';
    placeholder.append(heading, source);
    photo.replaceChildren(placeholder);

    if (!item.url) return;
    const image = new Image();
    const description = item.alt || s.name + ' ' + label;
    image.alt = description;
    image.onload = () => {
      if (token !== photoSeq || !photo.isConnected) return;
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'photo-open';
      open.setAttribute('aria-label', 'View full photo: ' + description);
      open.setAttribute('aria-haspopup', 'dialog');

      const affordance = document.createElement('span');
      affordance.className = 'photo-open-label';
      affordance.textContent = 'View full photo';
      open.append(image, affordance);
      open.onclick = () => {
        const fullImage = $('photo-viewer-image');
        fullImage.alt = description;
        fullImage.src = image.currentSrc || image.src;
        $('photo-viewer-caption').textContent = description;
        viewer.showModal();
      };

      photo.replaceChildren(open);
      caption.textContent = description;
      caption.hidden = false;

      if (item.page || item.credit || item.license) {
        const info = document.createElement('button');
        info.type = 'button';
        info.className = 'photo-info';
        info.setAttribute('aria-label', 'Photo Credits');
        info.setAttribute('aria-expanded', 'false');
        info.setAttribute('aria-controls', 'photo-credit-panel');
        info.textContent = 'ⓘ';

        const panel = document.createElement('div');
        panel.id = 'photo-credit-panel';
        panel.className = 'photo-credit-panel';
        panel.hidden = true;

        const title = document.createElement('strong');
        title.textContent = 'Photo Credits';
        panel.append(title);
        if (item.credit) {
          const credit = document.createElement('p');
          credit.textContent = item.credit;
          panel.append(credit);
        }

        for (const [url, text] of [[item.page, 'Original Source'], [item.license, 'License']]) {
          if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) continue;
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
          anchor.textContent = text + ' ↗';
          panel.append(anchor);
        }

        info.onclick = () => {
          panel.hidden = !panel.hidden;
          info.setAttribute('aria-expanded', String(!panel.hidden));
        };
        photo.append(panel, info);
      }
    };
    image.src = item.url;
  }

  campus.onclick = () => show('campus');
  field.onclick = () => show('field');
  photo.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  photo.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });
  photo.addEventListener('touchend', event => {
    if (!touchStart || event.touches.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touchStart.clientX;
    const dy = end.clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy)) return;
    if (event.cancelable) event.preventDefault();
    const tab = dx < 0 ? 'field' : 'campus';
    if (tab !== selectedPhotoTab) show(tab);
  });
  show(selectedPhotoTab);
}
function resultText(){return [(reviewer()?.name||'My')+' — college shortlist · Class of 2030',...['Power 4','Mid-major','Division II','JUCO'].map(d=>d+'\n'+schools.map((s,i)=>({s,i})).filter(x=>x.s.div===d&&state.votes[x.s.id]).map(x=>`${state.stars[x.s.id]?'★ ':''}${x.s.name} — ${state.votes[x.s.id]}${(state.reasons[x.s.id]||[]).length?" — "+state.reasons[x.s.id].join(", "):""}`).join('\n'))].join('\n\n')}function results(){photoSeq++;let groups=['Power 4','Mid-major','Division II','JUCO'];$('app').innerHTML=`<div class="card inner"><h2>My Picks</h2><p class="muted">Review your votes or send them to your parent. Aim for five favorites per division eventually.</p><button id="share" class="primary">Share / Copy Results</button><button id="download" class="primary">Save Results File</button><button id="back" class="small">← Back to Schools</button>${groups.map(d=>{let a=schools.map((s,i)=>({...s,i})).filter(s=>s.div===d&&state.votes[s.id]);return '<h3>'+d+' · '+a.filter(s=>state.votes[s.id]==='Interested').length+' interested</h3>'+ (a.length?a.sort((a,b)=>({Interested:0,Maybe:1,Pass:2}[state.votes[a.id]]-({Interested:0,Maybe:1,Pass:2}[state.votes[b.id]]))).map(s=>`<div class="item"><div><b>${state.stars[s.id]?'★ ':''}${esc(s.name)}</b><div class="muted">${state.votes[s.id]}</div></div><button data-edit="${s.i}">Edit</button></div>`).join(''):'<p class="muted">No Votes Yet</p>')}).join('')}<textarea id="output" class="hidden" style="width:100%;height:180px"></textarea></div>`;$('back').onclick=()=>{view='cards';render()};$('share').onclick=async()=>{let text=resultText();try{if(navigator.share){await navigator.share({title:'My college picks',text});return}if(navigator.clipboard){await navigator.clipboard.writeText(text);$('share').textContent='Copied!';return}}catch(e){}$('output').classList.remove('hidden');$('output').value=text;$('output').select()};$('download').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([resultText()],{type:'text/plain'}));a.download='my-college-picks.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{$('division').value='All divisions';$('filter').value='All schools';$('school-search').value='';$('research-filter').value='All research';state.search='';state.researchFilter='All research';index=Number(b.dataset.edit);view='cards';render()})} $('results').onclick=()=>{if(!reviewer())return settings(true);view=view==='results'?'cards':'results';render()};$('quick-votes').onclick=e=>{const b=e.target.closest('button');const id=$('quick-votes').dataset.school;if(!b||!id||!reviewer()||view!=='cards')return;if(b.id==='star')state.stars[id]=!state.stars[id];else if(b.dataset.v){if(state.votes[id]===b.dataset.v)delete state.votes[id];else state.votes[id]=b.dataset.v;}save();paintVotes(id);status();const current=list();if(!current.some(s=>s.id===id)){render();window.scrollTo(0,0)}};
function filtersChanged(){if(!reviewer())return;state.division=$('division').value;state.filter=$('filter').value;state.search=$('school-search').value;state.researchFilter=$('research-filter').value;save();index=0;view='cards';render()}
for(let id of ['division','filter','research-filter'])$(id).onchange=filtersChanged;$('school-search').oninput=filtersChanged;$('clear-filters').onclick=()=>{$('division').value='All divisions';$('filter').value='All schools';$('research-filter').value='All research';$('school-search').value='';filtersChanged()};const menu=$('main-menu'),panel=$('filter-panel');$('filter-toggle').onclick=()=>{panel.hidden=!panel.hidden;$('filter-toggle').setAttribute('aria-expanded',String(!panel.hidden));menu.open=false;if(!panel.hidden)$('school-search').focus({preventScroll:true})};$('close-filters').onclick=()=>{panel.hidden=true;$('filter-toggle').setAttribute('aria-expanded','false')};for(const id of ['results','reviewer-button','add-school'])$(id).addEventListener('click',()=>{menu.open=false;panel.hidden=true;$('filter-toggle').setAttribute('aria-expanded','false');window.scrollTo(0,0)});$('reviewer-button').onclick=()=>settings(!reviewer());$('add-school').onclick=requestSchool;if(reviewer())activate(reviewer());else settings(true);
} start().catch(()=>{document.getElementById("app").textContent="Could not load school data. Open this site through a web server."});
.repeat(n<25000?1:n<35000?2:n<45000?3:n<60000?4:5)}
function duration(n){return Math.floor(n/60)+' hr '+(n%60)+' min'}
const symbols={car:'<path d="m5 11 2-5h10l2 5M3 11h18v7H3zM6 18v2m12-2v2M6 14h2m8 0h2"/>',paw:'<ellipse cx="7" cy="7" rx="2" ry="3"/><ellipse cx="12" cy="5" rx="2" ry="3"/><ellipse cx="17" cy="7" rx="2" ry="3"/><path d="M4 14c0-5 16-5 16 0 0 7-5 3-8 3s-8 4-8-3Z"/>',ball:'<circle cx="12" cy="12" r="9"/><path d="M6 5c5 4 5 10 0 14M18 5c-5 4-5 10 0 14"/>',growth:'<path d="m3 18 7-7 4 4 7-10m-6 0h6v6"/>',school:'<path d="m3 10 9-7 9 7M5 9v12h14V9M10 21v-7h4v7M12 7v3"/>',cost:'<circle cx="12" cy="12" r="9"/><path d="M12 5v14m4-11c-5-3-9 2-4 4s1 7-4 4"/>',home:'<path d="m3 11 9-8 9 8M5 10v11h14V10m-9 11v-7h4v7"/>',fit:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',notes:'<path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h5"/>'};
function ico(n){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+symbols[n]+'</svg>'}
function scorecard(s){return '<section id="fit-section" class="snapshot"><h3>Quick Fit Snapshot</h3>'+metrics.map(([k,label,icon])=>{const r=datasets[k][s.id];const rated=validScore(r);const cost=k==='cost'&&supported(r)&&Number.isFinite(r.annualCost)&&r.annualCost>=0;let detail=supported(r)?r.summary:'';if(k==='distance'&&supported(r)&&Number.isInteger(r.minutes))detail=duration(r.minutes)+' from home'+(Number.isFinite(r.miles)?' · '+r.miles+' miles':'');if(k==='cost'&&cost)detail=money(r.annualCost)+'/year before aid'+(r.academicYear?' · '+r.academicYear:'')+(detail?' · '+detail:'');return '<details class="fit-row" '+(k==='cost'?'id="cost-section"':'')+'><summary>'+ico(icon)+'<span class="fit-label">'+esc(label)+(cost?' <span class="dollars">'+costBand(r.annualCost)+'</span>':'')+'<small>'+esc(rated?(detail||''):'Not Rated')+'</small></span><b class="fit-score">'+(rated?r.score+'/5':'—')+'</b><span class="fit-bar" aria-label="'+(rated?r.score+' out of 5':'Not rated')+'">'+Array.from({length:5},(_,i)=>'<i class="'+(rated&&i<r.score?'filled':'')+'"></i>').join('')+'</span></summary><p>'+esc(supported(r)?(detail||'Details Unavailable'):'Insufficient verified information.')+'</p></details>'}).join('')+'</section>'}
const key='college2030-family-v2';
const $=id=>document.getElementById(id);
const blank=()=>({votes:{},stars:{},reasons:{},notes:{},lastSchool:null,division:'All divisions',filter:'All schools',requests:[]});
const uid=()=>crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
const ids=new Set(schools.map(s=>s.id));
let family={schema:2,active:null,reviewers:[]},legacy=null,persistent=true;
try{const stored=localStorage.getItem(key);if(stored)family=JSON.parse(stored);else legacy=JSON.parse(localStorage.getItem('college2030-v1')||'null')}catch(e){persistent=false}
let state=blank(),index=0,view='cards',photoSeq=0;
let selectedPhotoTab='campus';
function reviewer(){return family.reviewers.find(p=>p.id===family.active)}
function save(){try{localStorage.setItem(key,JSON.stringify(family))}catch(e){persistent=false}}
function migrate(old){const next=blank();for(const k of ['votes','stars','reasons','notes'])for(const [id,v] of Object.entries(old?.[k]||{})){const stable=ids.has(id)?id:/^\d+$/.test(id)&&Number(id)<62?'school-'+String(Number(id)+1).padStart(3,'0'):null;if(stable&&ids.has(stable))next[k][stable]=v}return next}
function activate(p){family.active=p.id;state=p.state;index=0;view='cards';$('division').value=state.division||'All divisions';$('filter').value=state.filter||'All schools';$('school-search').value=state.search||'';$('research-filter').value=state.researchFilter||'All research';const pos=list().findIndex(s=>s.id===state.lastSchool);if(pos>=0)index=pos;save();render()}
function addReviewer(name){const p={id:uid(),name,state:legacy?migrate(legacy):blank()};legacy=null;family.reviewers.push(p);activate(p)}
function shareText(text,output){if(navigator.share)return navigator.share({text}).catch(e=>{if(e.name!=='AbortError'){output.hidden=false;output.value=text;output.select()}});if(navigator.clipboard)return navigator.clipboard.writeText(text).then(()=>{output.hidden=false;output.value=text;output.select()}).catch(()=>{output.hidden=false;output.value=text;output.select()});output.hidden=false;output.value=text;output.select()}
function downloadBackup(){const u=URL.createObjectURL(new Blob([JSON.stringify({format:'college-match-reviewer',schema:2,reviewer:reviewer()},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='college-match-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function cleanState(x){const out=blank();for(const k of ['votes','stars','reasons','notes'])for(const [id,v] of Object.entries(x?.[k]||{})){if(!/^school-[0-9]+$/.test(id))continue;if(k==='votes'&&['Pass','Maybe','Interested'].includes(v))out[k][id]=v;if(k==='stars'&&typeof v==='boolean')out[k][id]=v;if(k==='reasons'&&Array.isArray(v))out[k][id]=v.filter(z=>typeof z==='string').slice(0,30).map(z=>z.slice(0,100));if(k==='notes'&&typeof v==='string')out[k][id]=v.slice(0,2000)}if(typeof x?.lastSchool==='string'&&ids.has(x.lastSchool))out.lastSchool=x.lastSchool;out.division=['All divisions','Power 4','Mid-major','Division II','JUCO'].includes(x?.division)?x.division:'All divisions';out.filter=['All schools','Unreviewed','Interested','Maybe','Pass','Favorites'].includes(x?.filter)?x.filter:'All schools';if(Array.isArray(x?.requests))out.requests=x.requests.filter(q=>typeof q?.name==='string'&&typeof q?.location==='string').slice(0,100).map(q=>({name:q.name.slice(0,120),location:q.location.slice(0,120)}));return out}
function settings(first=false){showHeader(null);view='settings';photoSeq++;$('app').innerHTML='<div class="card inner family-panel"><h2>'+ (first?'Find Your College':'Your Space')+'</h2><p>'+ (first?'What should we call you?':'Your name and progress stay on this device.')+'</p><form id="name-form"><label for="reviewer-name">'+(first?'First Name or Nickname':'Add Another Reviewer')+'</label><input id="reviewer-name" maxlength="40" required autocomplete="off" placeholder="First Name or Nickname"><button class="primary" type="submit">'+(first?'Let’s get started':'Add Reviewer')+'</button></form><p id="storage-message" class="muted" role="status"></p>'+ (first?'':'<h3>Switch Reviewer</h3><div id="reviewer-list"></div><button id="rename" class="small">Change My Name</button><h3>Your Progress</h3><button id="backup" class="primary">Back Up My Progress</button>')+'<label class="restore-label" for="restore">Restore or Import a Backup</label><input id="restore" type="file" accept=".json,application/json"><p class="muted">A backup includes private votes and notes. Keep it somewhere safe. No accounts or automatic syncing.</p>'+(first?'':'<button id="settings-back" class="small">Back to Schools</button>')+'</div>';
$('name-form').onsubmit=e=>{e.preventDefault();const name=$('reviewer-name').value.trim();if(name)addReviewer(name)};
$('restore').onchange=async()=>{try{const f=$('restore').files[0];if(!f||f.size>2000000)throw Error();const b=JSON.parse(await f.text());if(b.format!=='college-match-reviewer'||b.schema!==2||typeof b.reviewer?.name!=='string'||!b.reviewer.name.trim()||!b.reviewer.state)throw Error();const p={id:uid(),name:b.reviewer.name.trim().slice(0,40),state:cleanState(b.reviewer.state)};family.reviewers.push(p);activate(p)}catch(e){$('storage-message').textContent='Could not restore that backup. Choose a College Match backup file.'}};
if(!first){for(const p of family.reviewers){const b=document.createElement('button');b.className='small';b.textContent=p.name+(p.id===family.active?' (current)':'');b.onclick=()=>activate(p);$('reviewer-list').append(b)}$('rename').onclick=()=>{const n=prompt('What should we call you?',reviewer().name);if(n?.trim()){reviewer().name=n.trim().slice(0,40);save();settings()}};$('backup').onclick=downloadBackup;$('settings-back').onclick=()=>{view='cards';render()}}
}
function requestSchool(){showHeader(null);if(!reviewer())return settings(true);view='request';photoSeq++;$('app').innerHTML='<div class="card inner family-panel"><h2>Explore Another School</h2><p>Found a college you like? Send a request to the person helping you with your list.</p><form id="request-form"><label for="request-name">School Name</label><input id="request-name" required maxlength="120" placeholder="University name"><label for="request-location">City or State (Optional)</label><input id="request-location" maxlength="120" placeholder="City, state"><button class="primary" type="submit">Share School Request</button></form><p id="request-message" role="status" class="muted"></p><textarea id="request-output" rows="5" readonly hidden></textarea><h3>Saved Requests</h3><div id="request-history"></div><button id="request-back" class="small">Back to Schools</button></div>';
const history=()=>{const root=$('request-history');root.replaceChildren();for(const q of state.requests||[]){const b=document.createElement('button');b.className='small';b.textContent=q.name+(q.location?' · '+q.location:'');b.onclick=()=>send(q);root.append(b)}};const send=q=>shareText('College Match — New School Request\nPlease add '+q.name+(q.location?' in '+q.location:'')+' to the college explorer and research its softball program, veterinary pathway, campus, cost and driving distance.',$('request-output'));
$('request-form').onsubmit=e=>{e.preventDefault();const q={name:$('request-name').value.trim(),location:$('request-location').value.trim()};if(!q.name)return;const norm=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'');if(schools.some(s=>norm(s.name)===norm(q.name))){$('request-message').textContent='That school is already in the explorer.';return}state.requests=state.requests||[];if(!state.requests.some(x=>norm(x.name)===norm(q.name)&&norm(x.location)===norm(q.location))){state.requests.push(q);save();history()}$('request-message').textContent='Request saved. Choose Messages to send it, or copy the text.';send(q)};$('request-back').onclick=()=>{view='cards';render()};history()}
const academic={'A+':'University with a veterinary college (campus may differ).','A':'Animal science, agriculture or dedicated pre-vet pathway to investigate.','B':'Science-based pre-vet route; confirm prerequisite advising.','C':'Start with transferable science courses; plan a four-year transfer.'};function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function list(){return schools.map((s,i)=>({...s,i})).filter(s=>($('division').value==='All divisions'||s.div===$('division').value)&&(!($('school-search').value.trim())||(s.name+' '+s.loc).toLowerCase().includes($('school-search').value.trim().toLowerCase()))&&($('research-filter').value==='All research'||($('research-filter').value==='Fully rated'?metrics.every(([k])=>validScore(datasets[k][s.id])):!metrics.every(([k])=>validScore(datasets[k][s.id]))))&&($('filter').value==='All schools'||($('filter').value==='Unreviewed'?!state.votes[s.id]:$('filter').value==='Favorites'?state.stars[s.id]:state.votes[s.id]===$('filter').value)))}function status(){let n=Object.keys(state.votes).length;$('status').textContent=`${n} of ${schools.length} reviewed · ${Object.values(state.stars).filter(Boolean).length} favorites${persistent?'':' · storage unavailable; export before closing'}`;$('bar').style.width=n/schools.length*100+'%'}function link(q){return 'https://www.google.com/search?tbm=isch&q='+encodeURIComponent(q)}function paintVotes(id){const root=$('quick-votes');root.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',String(state.votes[id]===b.dataset.v)));$('star').setAttribute('aria-pressed',String(!!state.stars[id]));$('star').textContent=state.stars[id]?'★':'☆';root.dataset.school=id}
function showHeader(s){const title=$('frozen-school-name'),logo=$('school-logo'),meta=$('frozen-school-meta');title.textContent=s?s.name:'Find Your College';meta.textContent=s?s.loc+' · '+s.div:'Softball + pre-vet';logo.textContent=s?s.name.replace(/\b(University|College|of|at|the)\b/gi,'').trim().split(/\s+/).slice(0,3).map(w=>w[0]).join('').toUpperCase():'CM';$('quick-votes').hidden=!s;document.body.classList.toggle('reviewing',!!s)}
function render(){if(!reviewer())return settings(true);showHeader(null);$('reviewer-button').textContent=reviewer().name;status();let arr=list();$('filter-count').textContent=arr.length+' schools';if(view==='results'){results();return}if(!arr.length){$('app').innerHTML='<div class="card inner"><h2>No Matching Schools</h2><p>Change the filters or view your picks.</p></div>';return}index=Math.max(0,Math.min(index,arr.length-1));let s=arr[index],i=s.id;showHeader(s);paintVotes(s.id);state.lastSchool=s.id;state.division=$('division').value;state.filter=$('filter').value;save();let near=s.drive<=2?'Easy occasional trips home':s.drive<=4?'Weekend visits are manageable':'More independence away from home';let pros=[near,s.acad==='A+'?'Veterinary college connection':s.acad==='A'?'Animal-focused academics':s.acad==='C'?'Time to build college credits':'Flexible science degree options',s.div==='JUCO'?'Potential two-year development and transfer route':s.div==='Division II'?'Potential to develop in a smaller athletic setting':s.div==='Power 4'?'Big-conference competition':'Division I experience'];let cons=[s.drive>4?'Longer trips home':'Playing time is not guaranteed',s.div==='JUCO'?'Transfer credits and next roster spot need planning':s.div==='Power 4'?'Competitive recruitment and roster spots':s.acad==='B'?'Verify pre-vet prerequisites and advising':'Balance demanding science labs with softball'];const profile=datasets.profiles[s.id];const verifiedProfile=supported(profile);pros=verifiedProfile&&Array.isArray(profile.pros)?profile.pros:s.pros||pros;cons=verifiedProfile&&Array.isArray(profile.cons)?profile.cons:s.cons||cons;let mins=s.driveMinutes;let driveLabel=(Math.floor(mins/60)?Math.floor(mins/60)+" hr ":"")+(mins%60?mins%60+" min":"");let q=s.name+' '+s.loc; $('app').innerHTML=`<article class="card"><div class="media-tabs" role="group" aria-label="School photos"><button id="campus-tab" aria-pressed="true">Campus</button><button id="field-tab" aria-pressed="false">Softball Facilities</button></div><div class="photo" id="photo"></div><p class="photo-caption" id="photo-caption" hidden></p><div class="inner">${scorecard(s)}${verifiedProfile&&profile.summary?`<section id="overview-section"><h3>About the School</h3><p>${esc(profile.summary)}</p></section>`:""}${verifiedProfile&&Array.isArray(profile.pros)&&profile.pros.length?`<h3>What You Might Like</h3><ul>${profile.pros.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul>`:""}${verifiedProfile&&Array.isArray(profile.cons)&&profile.cons.length?`<h3>Things to Consider</h3><ul>${profile.cons.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul>`:""}<h3>What Stands Out?</h3><div class="reasons">${['Veterinary Program','Softball','Campus','Distance From Home','Big School Experience','Small School Atmosphere','Location','Chance to Develop'].map(r=>`<button class="small ${((state.reasons[i]||[]).includes(r))?'selected':''}" data-reason="${esc(r)}" aria-pressed="${(state.reasons[i]||[]).includes(r)}">${esc(r)}</button>`).join('')}</div><section id="notes-section"><h3>My Notes</h3><textarea id="school-notes" rows="3" maxlength="2000" placeholder="Anything you want to remember?">${esc(state.notes?.[s.id]||"")}</textarea></section><div class="vote-dock"><div class="nav"><button id="prev" class="small">‹ Prev</button><span class="muted">${index+1} / ${arr.length}</span><button id="next" class="small">Next ›</button></div></div></div></article>`;$('school-notes').oninput=()=>{state.notes=state.notes||{};state.notes[s.id]=$('school-notes').value;save()};document.querySelectorAll('[data-reason]').forEach(b=>b.onclick=()=>{let r=b.dataset.reason;let a=state.reasons[i]||[];state.reasons[i]=a.includes(r)?a.filter(x=>x!==r):[...a,r];save();b.classList.toggle('selected',state.reasons[i].includes(r));b.setAttribute('aria-pressed',state.reasons[i].includes(r))});$('next').disabled=index===arr.length-1;$('prev').disabled=index===0;$('prev').onclick=()=>{index--;render();window.scrollTo(0,0)};$('next').onclick=()=>{if(index<arr.length-1)index++;render();window.scrollTo(0,0)};loadPhoto(s)}function loadPhoto(s) {
  const record = media[s.id] || {};
  const logo = $('school-logo');
  if (record.logo?.url) {
    const image = new Image();
    image.alt = '';
    image.onload = () => {
      const votes = $('quick-votes');
      if (logo.isConnected && votes.dataset.school === s.id && !votes.hidden) {
        logo.replaceChildren(image);
      }
    };
    image.src = record.logo.url;
  }

  const photo = $('photo');
  const caption = $('photo-caption');
  const campus = $('campus-tab');
  const field = $('field-tab');
  const viewer = $('photo-viewer');
  let touchStart;

  function show(type) {
    selectedPhotoTab = type;
    const token = ++photoSeq;
    const item = record[type] || {};
    const label = type === 'campus' ? 'Campus' : 'Softball Facilities';
    campus.setAttribute('aria-pressed', type === 'campus');
    field.setAttribute('aria-pressed', type === 'field');
    caption.hidden = true;
    caption.textContent = '';

    const placeholder = document.createElement('div');
    placeholder.className = 'photo-fallback';
    const heading = document.createElement('strong');
    heading.textContent = label;
    const source = document.createElement('a');
    source.href = item.page || link(item.search || s.name + ' ' + s.loc + ' ' + label + ' photos');
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    source.textContent = item.page ? 'View Photo Source ↗' : 'View ' + label + ' Photos ↗';
    placeholder.append(heading, source);
    photo.replaceChildren(placeholder);

    if (!item.url) return;
    const image = new Image();
    const description = item.alt || s.name + ' ' + label;
    image.alt = description;
    image.onload = () => {
      if (token !== photoSeq || !photo.isConnected) return;
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'photo-open';
      open.setAttribute('aria-label', 'View full photo: ' + description);
      open.setAttribute('aria-haspopup', 'dialog');

      const affordance = document.createElement('span');
      affordance.className = 'photo-open-label';
      affordance.textContent = 'View full photo';
      open.append(image, affordance);
      open.onclick = () => {
        const fullImage = $('photo-viewer-image');
        fullImage.alt = description;
        fullImage.src = image.currentSrc || image.src;
        $('photo-viewer-caption').textContent = description;
        viewer.showModal();
      };

      photo.replaceChildren(open);
      caption.textContent = description;
      caption.hidden = false;

      if (item.page || item.credit || item.license) {
        const info = document.createElement('button');
        info.type = 'button';
        info.className = 'photo-info';
        info.setAttribute('aria-label', 'Photo Credits');
        info.setAttribute('aria-expanded', 'false');
        info.setAttribute('aria-controls', 'photo-credit-panel');
        info.textContent = 'ⓘ';

        const panel = document.createElement('div');
        panel.id = 'photo-credit-panel';
        panel.className = 'photo-credit-panel';
        panel.hidden = true;

        const title = document.createElement('strong');
        title.textContent = 'Photo Credits';
        panel.append(title);
        if (item.credit) {
          const credit = document.createElement('p');
          credit.textContent = item.credit;
          panel.append(credit);
        }

        for (const [url, text] of [[item.page, 'Original Source'], [item.license, 'License']]) {
          if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) continue;
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
          anchor.textContent = text + ' ↗';
          panel.append(anchor);
        }

        info.onclick = () => {
          panel.hidden = !panel.hidden;
          info.setAttribute('aria-expanded', String(!panel.hidden));
        };
        photo.append(panel, info);
      }
    };
    image.src = item.url;
  }

  campus.onclick = () => show('campus');
  field.onclick = () => show('field');
  photo.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  photo.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });
  photo.addEventListener('touchend', event => {
    if (!touchStart || event.touches.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touchStart.clientX;
    const dy = end.clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy)) return;
    if (event.cancelable) event.preventDefault();
    const tab = dx < 0 ? 'field' : 'campus';
    if (tab !== selectedPhotoTab) show(tab);
  });
  show(selectedPhotoTab);
}
function resultText(){return [(reviewer()?.name||'My')+' — college shortlist · Class of 2030',...['Power 4','Mid-major','Division II','JUCO'].map(d=>d+'\n'+schools.map((s,i)=>({s,i})).filter(x=>x.s.div===d&&state.votes[x.s.id]).map(x=>`${state.stars[x.s.id]?'★ ':''}${x.s.name} — ${state.votes[x.s.id]}${(state.reasons[x.s.id]||[]).length?" — "+state.reasons[x.s.id].join(", "):""}`).join('\n'))].join('\n\n')}function results(){photoSeq++;let groups=['Power 4','Mid-major','Division II','JUCO'];$('app').innerHTML=`<div class="card inner"><h2>My Picks</h2><p class="muted">Review your votes or send them to your parent. Aim for five favorites per division eventually.</p><button id="share" class="primary">Share / Copy Results</button><button id="download" class="primary">Save Results File</button><button id="back" class="small">← Back to Schools</button>${groups.map(d=>{let a=schools.map((s,i)=>({...s,i})).filter(s=>s.div===d&&state.votes[s.id]);return '<h3>'+d+' · '+a.filter(s=>state.votes[s.id]==='Interested').length+' interested</h3>'+ (a.length?a.sort((a,b)=>({Interested:0,Maybe:1,Pass:2}[state.votes[a.id]]-({Interested:0,Maybe:1,Pass:2}[state.votes[b.id]]))).map(s=>`<div class="item"><div><b>${state.stars[s.id]?'★ ':''}${esc(s.name)}</b><div class="muted">${state.votes[s.id]}</div></div><button data-edit="${s.i}">Edit</button></div>`).join(''):'<p class="muted">No Votes Yet</p>')}).join('')}<textarea id="output" class="hidden" style="width:100%;height:180px"></textarea></div>`;$('back').onclick=()=>{view='cards';render()};$('share').onclick=async()=>{let text=resultText();try{if(navigator.share){await navigator.share({title:'My college picks',text});return}if(navigator.clipboard){await navigator.clipboard.writeText(text);$('share').textContent='Copied!';return}}catch(e){}$('output').classList.remove('hidden');$('output').value=text;$('output').select()};$('download').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([resultText()],{type:'text/plain'}));a.download='my-college-picks.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{$('division').value='All divisions';$('filter').value='All schools';$('school-search').value='';$('research-filter').value='All research';state.search='';state.researchFilter='All research';index=Number(b.dataset.edit);view='cards';render()})} $('results').onclick=()=>{if(!reviewer())return settings(true);view=view==='results'?'cards':'results';render()};$('quick-votes').onclick=e=>{const b=e.target.closest('button');const id=$('quick-votes').dataset.school;if(!b||!id||!reviewer()||view!=='cards')return;if(b.id==='star')state.stars[id]=!state.stars[id];else if(b.dataset.v){if(state.votes[id]===b.dataset.v)delete state.votes[id];else state.votes[id]=b.dataset.v;}save();paintVotes(id);status();const current=list();if(!current.some(s=>s.id===id)){render();window.scrollTo(0,0)}};
function filtersChanged(){if(!reviewer())return;state.division=$('division').value;state.filter=$('filter').value;state.search=$('school-search').value;state.researchFilter=$('research-filter').value;save();index=0;view='cards';render()}
for(let id of ['division','filter','research-filter'])$(id).onchange=filtersChanged;$('school-search').oninput=filtersChanged;$('clear-filters').onclick=()=>{$('division').value='All divisions';$('filter').value='All schools';$('research-filter').value='All research';$('school-search').value='';filtersChanged()};const menu=$('main-menu'),panel=$('filter-panel');$('filter-toggle').onclick=()=>{panel.hidden=!panel.hidden;$('filter-toggle').setAttribute('aria-expanded',String(!panel.hidden));menu.open=false;if(!panel.hidden)$('school-search').focus({preventScroll:true})};$('close-filters').onclick=()=>{panel.hidden=true;$('filter-toggle').setAttribute('aria-expanded','false')};for(const id of ['results','reviewer-button','add-school'])$(id).addEventListener('click',()=>{menu.open=false;panel.hidden=true;$('filter-toggle').setAttribute('aria-expanded','false');window.scrollTo(0,0)});$('reviewer-button').onclick=()=>settings(!reviewer());$('add-school').onclick=requestSchool;if(reviewer())activate(reviewer());else settings(true);
} start().catch(()=>{document.getElementById("app").textContent="Could not load school data. Open this site through a web server."});
