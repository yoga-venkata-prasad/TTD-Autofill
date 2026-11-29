const installed=location.protocol==='chrome-extension:';
const state=installed?JSON.parse(localStorage.getItem('sedFamilies')||'null'):null;
const family=state?.groups[state.index];
const sampleNames=['Sample Pilgrim A','Sample Pilgrim B','Sample Pilgrim C','Sample Pilgrim D','Sample Pilgrim E','Sample Pilgrim F'];
const selected=family?family.people.filter(p=>p.enabled):sampleNames.map((name,i)=>({name,age:String(25+i),gender:i%2?'Female':'Male',idType:'Passport',idNumber:'DEMO000'+i}));
const contact=family?.general||{email:'practice@example.invalid',mobile:'0000000000',city:'Tirupati',state:'Andhra Pradesh',country:'India',pin:'517501'};
const drafts=Array.from({length:6},()=>({}));
for(let n=1;n<=6;n++)$('count').add(new Option(String(n),String(n)));
$('count').value=String(family?Math.max(1,selected.length):3);
$('date').valueAsDate=new Date();
renderFields($('shared'),general,{},()=>{});
if(family)$('run').textContent='Autofill saved pilgrims';
function rows(){
 $('rows').replaceChildren();
 for(let i=0;i<Number($('count').value);i++){
 const row=document.createElement('article');row.innerHTML='<h2>Pilgrim '+(i+1)+'</h2><div class="grid"></div>';
 renderFields(row.lastElementChild,pilgrim,drafts[i],()=>{});
 row.querySelectorAll('input,select').forEach(el=>el.required=true);
 $('rows').append(row);
 }
 $('total').textContent='Total ₹'+(300*Number($('count').value)).toLocaleString('en-IN');
}
$('count').onchange=rows;rows();
$('run').onclick=async()=>{
 const n=Number($('count').value), messages=[];
 $('run').disabled=true;
 try{for(let i=0;i<Math.min(n,selected.length);i++){
 const person=Object.fromEntries(Object.keys(pilgrim).map(k=>[k,selected[i][k]||'']));
 messages.push('Pilgrim '+(i+1)+': '+await fillPilgrim({...person,...(i===0?contact:{})},i,n));
 }}finally{$('run').disabled=false;}
 $('result').textContent=messages.join(' ');
};
$('booking').onsubmit=e=>{e.preventDefault();const n=Number($('count').value);
 $('summary').textContent=[$('date').value+' · '+$('slot').value,...drafts.slice(0,n).map((p,i)=>(i+1)+'. '+p.name+' · '+p.age+' years'),$('total').textContent,'Practice complete. No reservation or payment was made.'].join('\n');
 $('booking').hidden=true;$('review').hidden=false;window.scrollTo(0,0);};
$('back').onclick=()=>{$('review').hidden=true;$('booking').hidden=false;};
