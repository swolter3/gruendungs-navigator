/* Structured controls use field IDs, never model-generated question wording. */
(function(root) {
  'use strict';
  const yesNo = [['ja','Ja'],['nein','Nein'],['unbekannt','Weiß ich nicht']];
  const definitions = {
    v1:{choices:[['alg1','Arbeitslosengeld (ALG I)'],['grundsicherung','Bürgergeld'],['keine','Keine Leistung'],['unbekannt','Weiß ich nicht']]},
    v3:{choices:yesNo},v4:{choices:yesNo},v5:{choices:yesNo},v6:{choices:yesNo},v7:{choices:yesNo},v8:{choices:yesNo},v9:{choices:yesNo},
    v11:{choices:[['handwerk','Handwerk'],['freiberuf','Freier Beruf'],['gewerbe','Gewerbe'],['unbekannt','Weiß ich nicht']]},
    v2:{type:'number',label:'Verbleibende Tage Arbeitslosengeld'},
    v12:{type:'date',label:'Geplanter Gründungstag'}
  };
  const drafts = new Map();
  function mount(log, state, submit) {
    const host = document.getElementById('answer-options');
    if(!host) return;
    host.replaceChildren();
    log.querySelectorAll('#active-answer-question').forEach(e=>e.removeAttribute('id'));
    if(state.fertig || !definitions[state.gefragtes_feld]) return;
    const cards=log.querySelectorAll('.msg--bot.msg--dyn');
    const card=cards[cards.length-1]; if(!card)return;
    const field=state.gefragtes_feld, def=definitions[field];
    const box=document.createElement('div');box.className='answer-controls';box.setAttribute('role','group');box.setAttribute('aria-label','Antwort auswählen');
    const primary=document.createElement('div');primary.className='answer-primary';
    const secondary=document.createElement('div');secondary.className='answer-secondary';
    box.append(primary,secondary);
    function button(label, value) {
      const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.answerField=field;
      b.addEventListener('click',()=>submit(field,value,label));(value==='unbekannt'?secondary:primary).append(b);return b;
    }
    if(def.choices) def.choices.forEach(([v,label])=>button(label,v));
    else {
      const form=document.createElement('div');form.className='answer-value';
      const label=document.createElement('label');label.textContent=def.label;label.className='visually-hidden';label.htmlFor='answer-value';
      const input=document.createElement('input');input.type=def.type;input.id='answer-value';input.required=true;input.setAttribute('aria-label',def.label);
      if(def.type==='number'){input.min='0';input.max='2000';input.step='1';input.inputMode='numeric';input.placeholder='Tage';}
      input.value = drafts.get(field) || '';
      input.addEventListener('input',()=>drafts.set(field,input.value));
      const ok=document.createElement('button');ok.type='button';ok.textContent='Übernehmen';
      form.append(label,input,ok);primary.append(form);
      const accept=()=>{if(!input.reportValidity())return;const v=def.type==='number'?Number(input.value):input.value;
        const text=def.type==='number'?v+' Tage':v.split('-').reverse().join('.');submit(field,v,text);};
      ok.addEventListener('click',accept);
      input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();accept();}});
      button('Weiß ich nicht','unbekannt');
    }
    const question=card.querySelector(':scope > .msg__bubble');
    question.id='active-answer-question';
    box.setAttribute('aria-describedby',question.id);
    host.append(box);
  }
  root.GN_ANSWERS={mount,definitions,reset:()=>drafts.clear()};
  if(typeof module!=='undefined')module.exports={definitions};
})(typeof window!=='undefined'?window:globalThis);
