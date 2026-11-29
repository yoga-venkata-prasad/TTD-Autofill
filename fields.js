const general={email:'Email ID',mobile:'Mobile',city:'City',state:'State',country:'Country',pin:'PIN code'};
const pilgrim={name:'Full name',age:'Age',gender:'Gender',idType:'Photo ID proof',idNumber:'Photo ID number'};
const choices={gender:['Male','Female','Other','Transgender'],idType:['Aadhaar','Passport','Voter ID','Driving Licence','PAN Card','Other']};
const $=id=>document.getElementById(id);
function renderFields(parent,labels,data,onChange,copy=false){
  for(const [key,title] of Object.entries(labels)){
    const label=document.createElement('label');
    label.textContent=title;
    const input=document.createElement(choices[key]?'select':'input');
    if(choices[key]){
      const options=new Set(['',...choices[key],data[key]||'']);
      for(const value of options)input.add(new Option(value||'Select',value));
    }
    input.name=key;input.value=data[key]||'';input.placeholder=title;
    input.oninput=()=>{data[key]=input.value;onChange();};
    label.append(input);parent.append(label);
    if(copy){const btn=document.createElement('button');btn.className='copy';btn.textContent='Copy';btn.setAttribute('aria-label','Copy '+title);
      btn.onclick=async()=>{try{await navigator.clipboard.writeText(input.value);$('status').textContent=title+' copied.';}catch{input.focus();input.select?.();$('status').textContent='Copy the selected value using your keyboard.';}};label.append(btn);}
  }
}
