const blank=()=>({title:'Family',general:{},people:[{enabled:true}]});
function migrate(){
 const people=Object.keys(localStorage).filter(k=>k.startsWith('pilgrim.')).map(k=>({...JSON.parse(localStorage[k]),enabled:true}));
 const groups=[];
 do{const group=blank();group.general={mobile:localStorage.mobile||people[0]?.mobile||'',email:localStorage.email||people[0]?.email||''};if(people.length)group.people=people.splice(0,6);groups.push(group);}while(people.length);
 return {groups,index:0};
}
let state=JSON.parse(localStorage.getItem('sedFamilies')||'null')||migrate();
const group=()=>state.groups[state.index];
function save(){localStorage.setItem('sedFamilies',JSON.stringify(state));readiness();}
function readiness(){
 const family=group(), issues=[];
 family.people.forEach((p,i)=>{if(p.enabled){const missing=Object.keys(pilgrim).filter(k=>!p[k]?.trim());if(missing.length)issues.push('Pilgrim '+(i+1)+' needs '+missing.map(k=>pilgrim[k]).join(', '));}});
 if(!family.people.some(p=>p.enabled))issues.push('Select at least one pilgrim.');
 $('ready').textContent=issues.join(' · ')||'Selected pilgrims are ready.';
 $('fill').disabled=!family.people.some(p=>p.enabled && Object.keys(pilgrim).some(k=>p[k]?.trim()));
}
function draw(){
 const f=group();
 $('profiles').replaceChildren(...state.groups.map((g,i)=>new Option(g.title||'Family',i)));
 $('profiles').value=state.index;$('title').value=f.title;
 $('general').replaceChildren();renderFields($('general'),general,f.general,save,true);
 $('heading').textContent='Pilgrims ('+f.people.length+' of 6)';
 $('people').replaceChildren();
 f.people.forEach((p,i)=>{
 const card=document.createElement('article');card.innerHTML='<header><label><input type="checkbox"> Pilgrim '+(i+1)+'</label><button>Remove</button></header><div class="grid"></div>';
 const check=card.querySelector('input');check.checked=p.enabled;check.onchange=()=>{p.enabled=check.checked;draw();};
 card.querySelector('button').onclick=()=>{if(confirm('Remove this pilgrim?')){f.people.splice(i,1);draw();}};
 renderFields(card.lastElementChild,pilgrim,p,save,true);$('people').append(card);
 });
 const mode=$('mode').value;
 $('mode').replaceChildren(new Option('All selected pilgrims','all'),...f.people.flatMap((p,i)=>p.enabled?[new Option('Only pilgrim '+(i+1),String(i))]:[]));
 if([...$('mode').options].some(o=>o.value===mode))$('mode').value=mode;
 $('add').disabled=f.people.length>=6;$('status').textContent='';save();
}
$('title').oninput=e=>{group().title=e.target.value;$('profiles').selectedOptions[0].textContent=group().title||'Family';save();};
$('profiles').onchange=e=>{state.index=Number(e.target.value);draw();};
function append(f){state.groups.push(f);state.index=state.groups.length-1;draw();}
$('new').onclick=()=>append(blank());
$('duplicate').onclick=()=>{const f=structuredClone(group());f.title+=' copy';append(f);};
$('delete').onclick=()=>{if(confirm('Delete this family profile?')){state.groups.splice(state.index,1);if(!state.groups.length)state.groups.push(blank());state.index=0;draw();}};
$('add').onclick=()=>{if(group().people.length<6){group().people.push({enabled:true});draw();}};
$('test').onclick=()=>{$('sample').src='practice.html';$('demo').showModal();};
$('close').onclick=()=>$('demo').close();
$('fill').onclick=async()=>{
 try{
 const tabs=await chrome.tabs.query({active:true,currentWindow:true});
 if(!tabs[0]?.url || !/^(https?|file):/.test(tabs[0].url)){$('status').textContent='Open this popup from the toolbar on the tab containing the form.';return;}
 const f=structuredClone(group()), selected=$('mode').value==='all'?f.people.filter(p=>p.enabled && Object.keys(pilgrim).some(k=>p[k]?.trim())):[f.people[Number($('mode').value)]],results=[];
 $('fill').disabled=true;
 for(const [i,p] of selected.entries()){
 const [{result}]=await chrome.scripting.executeScript({target:{tabId:tabs[0].id},func:fillPilgrim,args:[{...(i===0?f.general:{}),...Object.fromEntries(Object.keys(pilgrim).map(k=>[k,p[k]]))},i,selected.length]});
 results.push('Pilgrim '+(i+1)+': '+result);if(result?.startsWith('Visible pilgrim rows exhausted'))break;
 }
 $('status').textContent=results.join(' ');
 }catch(e){$('status').textContent=e.message;}finally{readiness();}
};
window.addEventListener('storage',e=>{if(e.key==='sedFamilies' && e.newValue){state=JSON.parse(e.newValue);draw();}});
draw();
