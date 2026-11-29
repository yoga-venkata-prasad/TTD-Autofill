// Chrome serializes this function into the active tab's isolated world.
async function fillPilgrim(profile,index,count) {
  const clean = value => String(value || '').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ').trim();
  const keys = {
    name: /^(?:(?:enter|full|pilgrim|devotee|applicant|passenger) )*(?:name|name of (?:the )?pilgrim)(?: as (?:on|per) (?:photo |aadhaar )?id(?: proof)?)?$/,
    age: /^(?:enter |pilgrim )?age(?: in years| years)?$/,
    gender: /^(?:select |pilgrim )?(?:gender|sex)$/,
    idType: /^(?:select )?(?:(?:photo |identity )?id(?:entification)?(?: proof)?|identity proof|proof) type$|^(?:select )?(?:photo id proof|id proof|photo id)$/,
    idNumber: /^(?:enter )?(?:(?:photo )?id(?: proof)?|proof|identity proof|aadha?r(?: card)?|passport|pan(?: card)?) (?:number|no)$/,
    city:/^(?:enter )?city$/, state:/^(?:select )?state$/, country:/^(?:select )?country$/, pin:/^(?:pin|pin code|pincode|postal code)$/,
    mobile: /^(?:enter |contact )?(?:phone|mobile)(?: number| no)?$/,
    email: /^(?:enter )?e ?mail(?: address| id)?$/
  };
  function identify(el) {
    const labels = [...el.labels || []].map(label => {
      const copy = label.cloneNode(true);
      copy.querySelectorAll('input,select,textarea').forEach(child => child.remove());
      return copy.textContent;
    });
    const aria = (el.getAttribute('aria-labelledby') || '').split(/\s+/).map(id => document.getElementById(id)?.textContent).join(' ');
    const hints = [aria, el.getAttribute('aria-label'), ...labels, el.placeholder, el.name, el.id].map(clean);
    if (hints.some(h => /otp|captcha|password|cardholder|payment|billing|one time|username|login/.test(h))) return;
    for (const hint of hints) {
      const key = Object.keys(keys).find(k => keys[k].test(hint.replace(/\s*\d+$/, '').replace(/^pilgrims? \d+ /,'')));
      if (key) return key;
    }
  }
  const fields = () => [...document.querySelectorAll('input,select')].filter(el =>
    !el.matches(':disabled,[readonly]') && !el.closest('[inert],[aria-hidden="true"]') &&
    el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}) && el.getBoundingClientRect().width > 0 &&
    (el.tagName === 'SELECT' || ['text','number','tel','email','radio'].includes(el.type)))
    .map(el => ({el,key:identify(el)})).filter(x => x.key);
  let scope = document;
  const initial=fields();
  const names=initial.filter(x=>x.key==='name');
  if(index>=names.length)return 'Visible pilgrim rows exhausted. '+(count-index)+' saved pilgrim(s) left to fill.';
  const first=names[index].el, next=names[index+1]?.el;
  if(names.length>1){
    let container=first.parentElement;
    while(container.parentElement && names.filter(x=>container.parentElement.contains(x.el)).length===1)container=container.parentElement;
    const hasDetails=names.filter(x=>container.contains(x.el)).length===1 && initial.some(x=>['age','gender','idNumber','idType'].includes(x.key)&&container.contains(x.el));
    scope=hasDetails?container:{contains:el=>el===first || Boolean(first.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING) && (!next || Boolean(next.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_PRECEDING))};
  }
  if (!initial.some(x => scope.contains(x.el) && ['age','gender','idType','idNumber'].includes(x.key))) return 'No recognised pilgrim form found. Open the pilgrim details step or enter details manually.';
  const existingName = names.find(x => scope.contains(x.el))?.el.value.trim();
  if (existingName && existingName.toLocaleLowerCase() !== profile.name.trim().toLocaleLowerCase()) {
    return 'This row already has a different name. Select the matching saved pilgrim or a blank row.';
  }
  const canonical = value => clean(value).replace(/\baadhar\b/g,'aadhaar').replace(/licence/g,'license').replace(/ card$/,'');
  const written = [];
  const missing = [];
  for (const key of ['name','age','gender','idType','idNumber','mobile','email','city','state','country','pin']) {
    const value = profile[key];
    if (!value) continue;
    const group = fields().filter(x => x.key === key && (scope.contains(x.el) || (index === 0 && ['mobile','email','city','state','country','pin'].includes(key)))).map(x => x.el);
    const radios = group.length && group.every(el => el.type === 'radio');
    let el = group[0];
    if (radios) {
      if (group.some(el => el.checked)) continue;
      const matches = group.filter(el => [el.value,...[...el.labels].map(l => l.textContent)].some(v => canonical(v) === canonical(value)));
      if (matches.length !== 1) { missing.push(key); continue; }
      el = matches[0]; el.click();
      if (el.checked) written.push(key); else missing.push(key);
      continue;
    }
    if (group.length !== 1 || !el.isConnected) { missing.push(key); continue; }
    let next = value;
    if (el.tagName === 'SELECT') {
      if (el.value && !/^(select|choose|please select)\b/i.test(el.selectedOptions[0]?.textContent.trim())) continue;
      const options = [...el.options].filter(o => !o.disabled && [o.value,o.text].some(v => canonical(v) === canonical(value)));
      if (options.length !== 1) { missing.push(key); continue; }
      next = options[0].value;
    } else if (el.value) continue;
    if (el.maxLength >= 0 && next.length > el.maxLength) { missing.push(key); continue; }
    const old = el.value;
    const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto,'value').set;
    setter.call(el,next);
    if (el.value !== next || !el.validity.valid) { setter.call(el,old); missing.push(key); continue; }
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
    await new Promise(resolve => setTimeout(resolve,40));
    if (el.isConnected && el.value === next) written.push(key); else missing.push(key);
  }
  const title = {name:'name',age:'age',gender:'gender',idType:'ID type',idNumber:'ID number',mobile:'mobile',email:'email'};
  return 'Filled ' + written.length + (written.length === 1 ? ' field.' : ' fields.') +
    (missing.length ? ' Check manually: ' + missing.map(k => (title[k] || k)).join(', ') + '.' : '') + ' Review all details before continuing.';
}
