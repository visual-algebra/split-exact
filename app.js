
'use strict';
const {group,choices,sequence,extensions,inside,len,Diagrams}=Split;
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const m=Diagrams.math, plain=Diagrams.plain;
const main=$('main'),dialog=$('dialog');
const tabs={home:'Home',explore:'Explore',examples:'Examples',products:'Products',extensions:'Extensions',equivalence:'Equivalence'};
const examples=[
  ['D6','thirds','Three copies of the quotient','Right-split','Drop the Klein four group onto any of its three conjugate complements.'],
  ['C6xC2','h4','Two backwards maps','Left-split ⇒ right-split','See the kernel again as a quotient, then follow the right splitting.','left'],
  ['D6','sides','One kernel, two kinds of complements','Direct and semidirect','Compare the central half-turn with any of three reflections.','both','center'],
  ['C4rtC4','h13','A quaternion quotient','Non-split','The three central subgroups of order two give quotients Q₈, D₄, and C₄ × C₂.'],
  ['D4','center','Two copies, neither a complement','Non-split','Both Klein four subgroups contain the kernel.'],
  ['Q8','center','A missing Klein four group','Non-split','The quotient has no isomorphic subgroup in the middle group.'],
  ['A4','h1','Four sections, one class','Right-split','Each complement fixes a different vertex of a tetrahedron.'],
  ['SL23','h1','The quaternion kernel','Right-split','See how the quotient acts on the three cyclic subgroups of order four in the kernel.'],
  ['SL23','center','The binary tetrahedral cover','Stem','A second look at the same middle group, with a different kernel.'],
  ['2I','center','The binary icosahedral cover','Simple quotient','A central involution lies under the simple quotient of order 60.'],
  ['S4','h12','A point stabilizer as a complement','Right-split','Choose which of the four points the complement fixes.'],
  ['D12','h19','A square inside a dodecagon','Right-split','Find the three copies of the symmetry group of a square that complement the rotations of order three.'],
  ['C3rtD4','h1','Two classes of complements','Right-split','Keep the dicyclic kernel fixed and compare the two classes of involutions outside it.'],
  ['D4xC2','h1','A square and a central involution','Direct product','Compare the normal complement with the nonnormal ones.','left'],
  ['D3xC3','h5','Two factors of different orders','Direct product','Retract onto the triangle group, then swap the factors.','both'],
  ['A4xC2','h1','Retract onto the tetrahedral group','Direct product','Which subgroup does the retraction send to the identity?','left'],
  ['C12xC2','h6','Cyclic factors of orders six and four','Direct product','Find a cyclic complement even though the factor orders share a divisor.','both'],
  ['A4xC3','h12','A complement of order nine','Right-split','Which elements of the complement fix every element of the Klein four-group?'],
  ['C8dotC4','rot','A cyclic quotient without a section','Non-split','Test the subgroups of order four against the cyclic kernel of order eight.']
];
const expanded=new Set();
const disclosure=key=>`data-list="${key}" ${expanded.has(key)?'open':''}`;
main.addEventListener('toggle',e=>{
  const list=e.target.dataset.list;
  if(list)expanded[e.target.open?'add':'delete'](list);
},true);
const initial={A4xC3:'h12',D6:'thirds',C6xC2:'h4',D4:'center',Q8:'center',C4rtC4:'h13'};
let rtl=false,page='explore',S,mode,types=true,normal=false,classes=false,one=true,quiz=false,run=0;
let productKey='D6',grouping='aut',dual=false,paired=false;
let limit=12,latticeWidth=100;
let shadowRight=true,shadowLeft=true,extensionClasses=false;
let fixed='nq',gKey='D6',nType='C_2',qType='V_4',equiv='D4',pair=[0,2];
const btn=(id,text,style='',props='')=>`<button data-act="${id}" class="${style}" ${props}>${text}</button>`;
const pick=(key,items,selected,name,disabled=false)=>`<label class="choice"><span>${name}</span><span class="picker"><span>${(items.find(([id])=>id===selected)||items[0]||['','—'])[1]}</span><select aria-label="${name.replace(/<[^>]+>/g,'')}" data-key="${key}" ${disabled?'disabled':''}>${items.map(([id,label])=>`<option value="${id}" ${id===selected?'selected':''}>${plain(label.replace(/<sub>(\d+)<\/sub>/g,'_$1').replace(/<sup>(\d+)<\/sup>/g,'^$1').replace(/<[^>]+>/g,''))}</option>`).join('')}</select></span></label>`;
const toggle=(key,title,checked)=>`<label class="switch"><input type="checkbox" data-key="${key}" ${checked?'checked':''}><span></span>${title}</label>`;
const seg=(key,options,value)=>`<div class="seg">${options.map(([k,text,reason])=>btn(key+':'+k,text,'',`aria-pressed="${k===value}" ${reason?`disabled title="${reason}"`:''}`)).join('')}</div>`;
const groups=()=>choices.map(e=>[e.key,`${m(e.type)} <small> · Order ${e.size}</small>`]);
const count=(n,s)=>n+' '+s+(n===1?'':'s');
const status=s=>s.normals.length?'Left-split ⇒ right-split':s.h?'Right-split only':'Non-split';
const kernel=(key,id)=>{const g=group(key);return g.normals.find(k=>k.id===(id||initial[key]))||g.normals[0]};
function href(g,n,h,mode){return '#explore/'+[g.key,n.id,h?.id||'-',mode||''].join('/')}
function route(){
  limit=12;
  const [p,key,id,h,view]=location.hash.slice(1).split('/');
  page=Object.hasOwn(tabs,p)?p:'home';
  if(page==='explore'){
    const g=group(choices.some(e=>e.key===key)?key:'D6');
    S=sequence(g,kernel(g.key,id),h);
    mode=view==='exact'||(view==='both'||view==='left')&&S.retract?view:S.h?'right':'exact';
    if(S.h&&S.h.rep!==S.h.id)one=false;
    quiz=false;
  }
  if(page==='extensions'&&choices.some(e=>e.key===key)){
    fixed='g';gKey=key;
  }
  if(page==='products'&&choices.some(e=>e.key===key)){
    productKey=key;grouping='aut';paired=false;
  }
  dialog.close();render();window.scrollTo(0,0);
}
const navIcons={
  home:'M3 10 12 2l9 8v11h-6v-8H9v8H3z',
  explore:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 7l-3 7-7 3 3-7z',
  examples:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  products:'M3 5L21 19V5L3 19',
  extensions:'M2 12h20m-5-5 5 5-5 5M2 12a3 3 0 1 1 3-3',
  equivalence:'M3 8h18l-5-5m5 13H3l5 5'
};
function drawNav(){
  $('nav').innerHTML=Object.entries(tabs).map(([k,v])=>`<a href="${k==='explore'&&S?href(S.g,S.n,S.h,mode):'#'+k}" ${page===k?'aria-current="page"':''}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${navIcons[k]}"/></svg>${v}</a>`).join('');
}
function render(){
  ++run;drawNav();
  document.title=tabs[page]+' · Split Exact Sequences';
  main.innerHTML=({home:homeView,explore:exploreView,examples:exampleView,products:productView,extensions:extensionView,equivalence:equivalenceView})[page]();
  if(page==='explore'){
    history.replaceState(null,'',href(S.g,S.n,S.h,mode));
    wireLattice();
    const animateButton=$('[data-act=animate]');
    if(animateButton){
      const controls=animateButton.parentElement;
      AnimationExport.bind(controls,exportSplitting);
      animateButton.after(controls.lastElementChild);
    }
  }
}
function update(n,h,v){
  S=sequence(S.g,n,h?.id);
  mode=v&&(['left','both'].includes(v)?S.retract:v==='exact'||S.h)?v:S.h?'right':'exact';
  if(S.h&&S.h.rep!==S.h.id)one=false;
  quiz=false;render();
}
const lab=(g,k)=>m(g.nameOf(k))+' <span class="soft">'+m('≅ '+k.type)+'</span>';
function arrow(sym,back){
  const end=sym==='π'?106:72;
  const symName={π:'projection',ι:'inclusion',β:'section',α:'retraction'};
  return `<button class="mini-arrow map-${sym}" data-map="${back||sym}" aria-label="Inspect ${symName[sym]}${back?' and '+symName[back]:''}">
    <span>${sym}</span><svg viewBox="0 0 ${end+6} 42"><path d="M8 13H${end}m-8 -4 8 4-8 4 ${sym==='π'?'M91 9l8 4-8 4' :'M8 13a4 4 0 1 1 0 -8'}"/>
    ${back?`<path class="back" d="M${end} 21Q${(end+6)/2} 36 7 21M11 28l-4 -7 8 -2"/>`:''}</svg>${back?`<b>${back}</b>`:''}</button>`;
}
function inline(s,v){
  const {g,n,q}=s;
  const endArrow='<svg class="end-arrow" viewBox="0 0 64 16" aria-label="to"><path d="M1 8H61m-10 -5 10 5-10 5"/></svg>';
  return `<div class="inline math">${m('1')}${endArrow}${m(n.type)}${arrow('ι',v==='left'||v==='both'?'α':'')}${m(g.type)}${arrow('π',v==='right'||v==='both'?'β':'')}${m(q.type)}${endArrow}${m('1')}</div>`;
}
const factorName=t=>/[×⋊∘≀]/.test(t)?'('+t+')':t;
const result=(s)=>m(s.g.type+' ≅ '+factorName(s.n.type)+(s.h.normal?' × ':' ⋊ ')+factorName(s.h.type));
function exploreView(){
  const {g,n,h,q,comps,reps,normals,traits}=S;
  const visible=one?reps:comps;
  const shown=quiz?'exact':mode;
  const left=normals.length?'':'There is no normal complement',right=h?'':'There is no complement';
  const hint=quiz?'Pick a subgroup in the middle lattice. Can it serve as a complement?':'Click a normal subgroup to change the kernel. Hover over a subgroup to trace the maps.';
  return `<section class="sheet choices">
    ${pick('g',groups(),g.key,'Group '+m('G'))}
    ${pick('n',g.normals.map(k=>[k.id,lab(g,k)]),n.id,'Kernel '+m('N'))}
    ${quiz?'':pick('h',visible.length?visible.map(k=>[k.id,lab(g,k)]):[['','No complement']],h?.id||'','Complement '+m('H'),!h)}
    ${!quiz&&h?`<div class="conj">${toggle('one','One per conjugacy class',one)}<small>${count(comps.length,'complement')} · ${reps.length} ${reps.length===1?'class':'classes'}</small></div>`:''}
    </section>
    <section class="sheet workspace">
    <div class="toolbar">
      ${quiz?'<strong>Find a complement</strong>':seg('mode',[['exact','Exact sequence'],['right','Right splitting',right],['left','Left splitting',left],['both','Both',left]],mode)}
      <div class="row">
        <label class="width-control">Lattice width <input type="range" min="80" max="130" step="5" value="${latticeWidth}" aria-label="Lattice width"><output>${latticeWidth}%</output></label>
        ${quiz?btn('quiz','End exercise','primary'):shown==='exact'?btn(h?'quiz':'why',h?'Find a complement':'Why doesn’t it split?','primary'):btn('animate','<span class="play"></span> Animate '+(shown==='both'?'both':'splitting'),'primary')}
        ${btn('expand','<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 8V3h5m4 0h5v5M3 12v5h5m4 0h5v-5"/></svg>','square','title="Expand diagram" aria-label="Expand diagram"')}
      </div>
    </div>
    ${inline(S,shown)}
    <div class="scroll">${Figures.graph(S,{types,mode:shown,classes,normal,quiz,width:latticeWidth})}</div>
    <div id="hint" aria-live="polite">${hint}</div>
    <div class="legend">
      <div class="row keys"><span class="n">Kernel ${m('N')}</span><span class="q">Quotient ${m('Q')}</span>
      ${['right','both'].includes(shown)?`<span class="h">Complement ${m('H')}</span>`:''}
      ${['left','both'].includes(shown)?`<span class="${shown==='both'?'a':'h'}">Quotient ${m('G/H')}</span>`:''}</div>
      <div class="row opts">${seg('labels',[['type','Types'],['gens','Generators']],types?'type':'gens')}${toggle('normal','Normal subgroups',normal)}${toggle('classes','Conjugacy classes',classes)}</div>
    </div></section>
    ${quiz?'':`<section class="summary">
    <div class="sheet detail"><div class="row"><h2>${h?result(S):'No complement'}</h2><span class="badge ${!h?'amber':''}">${status(S)}</span></div>
    <p>${explain()}</p>
    <div class="row links">${btn('maps','Inspect maps','link')}${h?btn('action','Show action','link')+btn('all','Complements','link'):btn('why','Test candidates','link')}${btn('quiz','Find a complement','link')}${h?.normal?btn('swap','Swap factors','link'):''}</div></div>
    <div class="sheet detail"><div class="row split"><h3>Extension properties</h3>${btn('venn','Venn diagram','link')}</div>
    <div class="traits">${Object.entries(traits).map(([k,v])=>btn('trait:'+k,(v?'✓ ':'− ')+k,v?'yes':'no')).join('')}</div>
    <p>${kernelIdentity(S)}</p>
    <p>${m('N ≅ '+n.type)} &nbsp;·&nbsp; ${m('Q ≅ '+q.type)} &nbsp;·&nbsp; ${count(normals.length,'normal complement')}</p></div></section>`}`;
}
function explain(){
  const {g,n,h,q,normals}=S;
  if(!h)return g.subgroups.some(k=>k.type===q.type)?`Every copy of ${m(q.type)} intersects ${m('N')} nontrivially.`:`There is no subgroup of ${m(g.type)} isomorphic to ${m(q.type)}.`;
  if(!h.normal&&normals.length)return `This complement is nonnormal. The same sequence also splits on the left using ${m(g.nameOf(normals[0]))}.`;
  if(mode==='exact')return `The image of ι is the kernel of π. The interval above ${m('N')} represents ${m('G/N')}.`;
  if(mode==='both')return `The two maps satisfy π ∘ β = id<sub>Q</sub> and α ∘ ι = id<sub>N</sub>. Here ${m('H')} is both the image of β and the kernel of α.`;
  if(mode==='left')return `The kernel of α is ${m(g.nameOf(h))}. The purple interval above it gives ${m('G/H ≅ N')}, and α ∘ ι = id<sub>N</sub>.`;
  return `The section β embeds ${m(q.type)} as ${m(g.nameOf(h))}. Projecting back gives π ∘ β = id<sub>Q</sub>.`;
}
function title(name,body){return `<div class="intro"><h1>${name}</h1><p>${body}</p></div>`}
function sequenceLabel({g,n,q}){
  return sequenceFormula(n.type,g.type,q.type);
}
function sequenceFormula(n,g,q){
  const onto='<svg class="onto" viewBox="0 0 34 14" role="img" aria-label="onto"><path d="M1 7H32M24 2l8 5-8 5M18 2l8 5-8 5"/></svg>';
  return m(n+' ↪ '+g+' ↠ '+q).replace('↠',onto);
}
function kernelIdentity({g,n}){
  return `<span class="math kernel-identity">Im(ι) = Ker(π) = ${Diagrams.typeset(g.nameOf(n))}</span>`;
}
function card(s,heading,note='',opts={}){
  const {g,n,h}=s;
  return `<article class="sheet card"><h3>${heading}</h3><div class="sub">${opts.product||opts.kernelName?kernelIdentity(s):sequenceLabel(s)}${h&&opts.product?'<br>'+m('H = '+g.nameOf(h)):''}</div>
    ${opts.kernelName?splitBadges(s):''}
    ${Figures.graph(s,{mini:true,...opts,mode:opts.product?'right':opts.kernelName?opts.mode:thumbnailMode(s,opts.mode)})}
    <p>${note}</p><a href="${href(g,n,h,opts.mode)}">Explore sequence →</a></article>`;
}
function preset([key,id,label,tag,note,view,complement]){
  const g=group(key),s=sequence(g,g.byId[id],complement);
  const mode=view||(s.h?'right':'exact');
  return {s,mode,label,tag,note,url:href(g,s.n,s.h,mode)};
}
function exampleView(){
  return title('Examples','Choose an exact sequence to explore its kernel, quotient and possible splittings.')+
    `<section class="grid">${examples.map(preset).map(({s,label,tag,note,mode})=>
      card(s,label,`<strong>${tag}</strong> · ${note}`,{mode})).join('')}</section>`;
}
function productHighlights(){
  const featured=['D12','D4xC2','C3rtD4','S4xC2'];
  const candidates=choices.filter(e=>GalleryIndex[e.key].semidirect>=3);
  const rest=candidates.filter(e=>!featured.includes(e.key));
  const link=({key,type,size})=>`<a href="#products/${key}" ${page==='products'&&key===productKey?'aria-current="page"':''}>
    <span>${m(type)}<small>Order ${size}</small></span><span class="badge">${GalleryIndex[key].semidirect} ways →</span></a>`;
  return `<section class="sheet highlights"><h2>One group, many semidirect products</h2>
    <p>Choose a group to compare its decompositions. Counts exclude direct products. Two decompositions count as one if an automorphism sends both factors of one to the corresponding factors of the other.</p>
    <div class="products-list">${featured.map(k=>link(candidates.find(e=>e.key===k))).join('')}</div>
    <details ${disclosure("groups")}><summary>More groups with at least three decompositions (${rest.length})</summary>
      <div class="products-list">${rest.map(link).join('')}</div></details></section>`;
}
function productNote(g,n,h){
  if(h.normal)return 'Direct product';
  // The kernel of H → Aut(N) is the centralizer of N in H.
  const fixed=g.find(h.members.filter(x=>n.gens.every(y=>g.mul(x,y)===g.mul(y,x))));
  const action=len(fixed)===1?'Faithful action':'Kernel of the action '+m(g.nameOf(fixed)+' ≅ '+fixed.type);
  return action+' · '+count(h.conjugates.length,'conjugate complement');
}
function productView(){
  const g=group(productKey);
  let options;
  if(grouping==='aut')options=g.decompositionOrbits();
  else options=g.productClasses.filter(([[n,h]])=>
    !h.normal||len(n)>len(h)||len(n)===len(h)&&n.id<h.id);
  const rows=options.slice(0,limit).map(o=>o[0]);
  const direct=options.filter(([[,h]])=>h.normal).length;
  const reversed=rows.flatMap(([n,h],i)=>h.normal?[[h,n,i+1]]:[]);
  const grid=list=>`<section class="grid ${rows.length===4?'four':''}">${list.map(([n,h,original],i)=>{
    const s=sequence(g,n,h.id);
    const note=original?'Factors reversed from #'+original:productNote(g,n,h);
    return card(s,'<span class="product-number">'+(original?'#'+original+'′':'#'+(i+1))+'</span> '+result(s),note,{product:true,dual});
  }).join('')||'<p>No nontrivial product decomposition exists.</p>'}</section>`;
  return title('Product gallery','Blue traces the normal factor. Red traces a complement and the quotient above the kernel. Select a card to inspect the backwards maps.')+
    `<div class="sheet toolbar">${pick('product',groups(),g.key,'Group '+m('G'))}${seg('grouping',[['aut','Up to automorphism'],['class','Up to conjugacy']],grouping)}${direct?toggle('dual','Both quotients',dual)+toggle('paired','Dual views',paired):''}</div>
    <div class="row note">${count(options.length,'decomposition')} · ${options.length-direct} semidirect · ${direct} direct
      ${reversed.length?`<a href="#duals" data-act="duals" ${paired?'':'hidden'}>See ${count(reversed.length,'reversed view')} ↓</a>`:''}</div>
    ${grid(rows)}${options.length>limit?btn('more','Show more ('+(options.length-limit)+' remaining)'):''}
    ${reversed.length?`<section id="duals" ${paired?'':'hidden'}>
      <h2>Direct products with factors reversed</h2>
      <p>Each primed number matches the original card above. The two factors exchange roles as kernel and complement.</p>
      ${grid(reversed)}</section>`:''}`+productHighlights();
}
const unique=xs=>[...new Set(xs)];
function splitBadges(s){
  return '<div class="split-badges">'+(!s.h?'<span class="badge amber">Non-split</span>':
    (s.retract?'<span class="badge">Left-split</span>':'')+
    '<span class="badge section-badge">Right-split'+(s.retract?'':' only')+'</span>')+'</div>';
}
function extensionView(){
  history.replaceState(null,'',fixed==='g'?'#extensions/'+gKey:'#extensions');
  const all=choices.flatMap(({key})=>GalleryIndex[key].kernels.map(
    ([id,kernel,quotient,size])=>({key,id,kernel,quotient,size})));
  const typesFor=list=>unique(list).map(t=>[t,m(t)]);
  let selectors='',rows=all;
  if(fixed==='nq'){
    selectors+=pick('nType',typesFor(all.map(r=>r.kernel)),nType,'Kernel '+m('N'));
    rows=rows.filter(r=>r.kernel===nType);
  }else{
    selectors+=pick('gKey',groups(),gKey,'Middle group '+m('G'));
    rows=rows.filter(r=>r.key===gKey);
  }
  if(fixed!=='g'){
    const opts=typesFor(rows.map(r=>r.quotient));
    if(!opts.some(([k])=>k===qType))qType=opts[0][0];
    selectors+=pick('qType',opts,qType,'Quotient '+m('Q'));
    rows=rows.filter(r=>r.quotient===qType);
  }
  if(fixed==='nq'&&nType==='C_2'&&qType==='V_4'){
    const order=['Q8','D4','C2x3','C4xC2'];
    rows=rows.map(r=>r.key==='C2x3'?{...r,id:'h13'}:r)
      .sort((a,b)=>order.indexOf(a.key)-order.indexOf(b.key));
  }
  return title('Extensions','Each card represents one orbit of normal subgroups under automorphisms of the middle group. Different choices of maps are explored separately in Equivalence.')+
   `<div class="sheet toolbar">${seg('fixed',[['nq','Fix N and Q'],['g','Fix G'],['gq','Fix G and Q']],fixed)}<div class="sequence-key" title="Kernel N, middle group G, quotient Q">${sequenceFormula('N','G','Q')}</div>${selectors}</div>
    <div class="toolbar sheet shadow-controls">
      <strong>Show shadows</strong>
      ${toggle('shadowRight','Right splitting · '+m('H ≅ Q'),shadowRight)}
      ${toggle('shadowLeft','Left splitting · '+m('G/H ≅ N'),shadowLeft)}
      ${toggle('extensionClasses','Conjugacy classes',extensionClasses)}
    </div>
    <p class="note">${count(rows.length,'kernel orbit')} · A right splitting gives a copy of ${m('Q')} inside ${m('G')}. A left splitting gives a copy of ${m('N')} as a quotient of ${m('G')}.</p>
    <section class="grid extension-grid ${rows.length===4?'four':''}">${rows.map(({key,id,size})=>{
      const g=group(key),s=sequence(g,g.byId[id]);
      const right=shadowRight&&s.h,left=shadowLeft&&s.retract;
      const mode=left?(right?'both':'left'):right?'right':'exact';
      const note=[count(size,'kernel'),right?m('H = '+g.nameOf(s.h)):left?m('G/H ≅ '+s.n.type):''].filter(Boolean).join(' · ');
      return card(s,sequenceLabel(s),note,{kernelName:true,classes:extensionClasses,mode});
    }).join('')}</section>`;
}
function equivalenceView(){
  const keys=['D4','Q8','C4xC2','C2x3'],{g,maps,classes}=extensions(equiv);
  const [a,b]=pair.map(i=>maps[i]);
  const witness=g.automorphisms.find(({images})=>g.elements.every(x=>b.pi[images[x]]===a.pi[x]));
  const name=i=>['e','h','v','hv'][i];
  const ix=o=>classes.findIndex(c=>c.includes(o))+1;
  function table(o,i){
    const labels=maps.map((k,j)=>[String(j),'Map '+(j+1)+' · Class '+ix(k)]);
    return `<article class="sheet detail">${pick('map'+i,labels,String(pair[i]),i?'Projection π′':'Projection π')}
      <div class="cosets">${o.cosets.map((xs,j)=>`<div><b>${m(name(j))}</b>${xs.map(x=>`<span class="coset c${Math.min(...xs)}">${m(g.wordAt(x))}</span>`).join('')}</div>`).join('')}</div>
      <div class="mapline">${g.gens.map(x=>`${m(g.wordAt(x))} ↦ ${m(name(o.pi[x]))}`).join(' &nbsp;·&nbsp; ')}</div></article>`;
  }
  return title('Equivalence',`Fix ${m('N=C_2')} and ${m('Q=V_4')}. Compare two short exact sequences with the same middle group. Can an automorphism σ of ${m('G')} make π′ ∘ σ = π while taking one inclusion to the other?`)+
   `<section class="sheet toolbar">${pick('equiv',keys.map(k=>[k,m(group(k).type)]),equiv,'Middle group '+m('G'))}${inline({g,n:a.n,q:{type:'V_4'}},'exact').replaceAll('data-map=','disabled data-static=')}<strong>${count(maps.length,'map')} · ${classes.length} ${classes.length===1?'class':'classes'}</strong></section>
   <div class="twins">${table(a,0)}${table(b,1)}</div>
   <section class="sheet detail"><h2>${witness?'Equivalent':'Inequivalent'}</h2>
   <p>${witness?'One automorphism that works sends '+g.gens.map(x=>m(g.wordAt(x)+' ↦ '+g.wordAt(witness.images[x]))).join(', ')+'.':equiv==='C4xC2'?'The unique nonidentity coset consisting of involutions has different images. An automorphism preserves element orders.':'No automorphism works. The coset containing the elements of order four must keep its image in the quotient.'}</p>
   ${equiv==='D4'?'<p>Every automorphism takes '+m('r')+' to '+m('r')+' or '+m('r^3')+'. The three classes are distinguished by π('+m('r')+').</p>':''}
   <div class="classlist">${classes.map((c,i)=>`<div>Class ${i+1} ${c.map(o=>btn('compare:'+maps.indexOf(o),String(maps.indexOf(o)+1),o===b?'primary':'')).join('')}</div>`).join('')}</div><small>Choose a numbered map to replace π′. Each column above is the full preimage of its header.</small></section>`;
}


function show(title,html){
  $('dialog h2').textContent=title;$('#body').innerHTML=html;
  dialog.style.margin='auto';dialog.style.inset='0';
  if(!dialog.open)dialog.showModal();
}
function table(headers,rows){
  return `<div class="table"><table><thead><tr>${headers.map(s=>`<th>${s}</th>`).join('')}</tr></thead><tbody>${rows.map(cells=>`<tr>${cells.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function maps(){
  const {g,n,q,h,section,retract}=S;
  const word=x=>m(g.wordAt(x)),list=v=>v.map(word).join(', ');
  const text=quiz?'':section?` The section β picks one element in each coset, forming ${m(g.nameOf(h))}.`:'';
  show('The maps',`<p>The inclusion ι sends each element of ${m(g.nameOf(n))} to itself. The projection π sends a whole coset to one element of ${m(q.type)}.${text}</p>`+
    table(['Coset in G','Image under π',...(section&&!quiz?['Image under β']:[])],q.sets.map((v,i)=>[list(v),m(q.label(i)),...(section&&!quiz?[word(section[i])]:[])]))+
    (retract&&!quiz?`<h3>Retraction α</h3><p>Write ${m('g = nh')} with ${m('n ∈ N')} and ${m('h ∈ H')}. Then α sends ${m('g')} to ${m('n')}.</p>`+table(['Elements of G','Image under α'],n.members.map(x=>[list(g.elements.filter(y=>retract[y]===x)),word(x)])):''));
}
function action(){
  const {g,n,q,section}=S;
  const act=(t,x)=>g.conjugate(rtl?t:g.inverse(t),x);
  const trivial=n.gens.every(x=>section.every(t=>act(t,x)===x));
  show('Action on the kernel',`<p>Each row shows how ${m('β(q)')} acts on the generators of ${m('N')}. Read down a generator’s column to see where each element of the complement sends it.</p>`+
    table(['q','β(q)',...n.gens.map(x=>m('x = '+g.wordAt(x)))],section.map((t,i)=>[m(q.label(i)),m(g.wordAt(t)),...n.gens.map(x=>m(g.wordAt(act(t,x))))]))+
    `<p>${trivial?'Every element of the complement fixes each generator of the kernel. This is a direct product.':'The action is nontrivial. This complement is not normal.'}</p><a href="https://visual-algebra.github.io/semidirect-product/" target="_blank" rel="noopener">Explore semidirect products ↗</a>`);
}
function why(){
  const {g,n}=S;
  const candidates=g.subgroups.filter(k=>len(k)===n.index);
  show('Why doesn’t it split?',`<p>${explain()} A complement would need order ${n.index}, trivial intersection with ${m('N')} and product ${m('G')} with ${m('N')}.</p>`+
    (candidates.length?table(['Candidate K','Type','N ∩ K','|NK|'],candidates.map(k=>{
      const t=g.find(k.members.filter(x=>n.members.includes(x)));
      return [m(g.nameOf(k)),m(k.type),m(g.nameOf(t)),len(n)*len(k)/len(t)];
    })):`<p>There are no subgroups of order ${n.index}.</p>`));
}
function exercise(k){
  const {g,n}=S;
  const t=g.find(k.members.filter(x=>n.members.includes(x)));
  const prod=g.generated([...n.gens,...k.gens]);
  const ok=len(t)===1&&prod.id==='G';
  $('#hint').innerHTML=`<strong>${ok?'Correct!':'Try again.'}</strong> ${m('K = '+g.nameOf(k))} &nbsp; ${m('N ∩ K = '+g.nameOf(t))} &nbsp; ${m('NK = '+g.nameOf(prod))} &nbsp; ${k.normal?'Normal':'Nonnormal'} ${ok?btn('use:'+k.id,'Use this complement','link'):''}`;
  $$('.tested').forEach(el=>el.classList.remove('tested'));
  $(`[data-site="G:${k.id}"]`).classList.add('tested');
}
function wireLattice(){
  const {g,n,h,q,alpha,beta}=S;
  const tip=$('#hint'),original=tip.innerHTML;
  const reveal=mode!=='exact'&&!quiz;
  function clear(){
    $$('.linked').forEach(t=>t.classList.remove('linked'));
    if(!quiz&&!$('.moving'))tip.innerHTML=original;
  }
  for(const el of $$('.node')){
    const [part,id]=el.dataset.site.split(':');
    const k=g.byId[id];
    function trace(){
      if(quiz||$('.moving'))return;
      clear();
      function link(p,a){$(`[data-site="${p}:${a.id}"]`)?.classList.add('linked')}
      link(part,k);link('G',k);
      const text=[];
      if(inside(k,n)){
        link('N',k);
        if(S.retract&&['left','both'].includes(mode)){
          const v=g.generated([...k.gens,...h.gens]);link('G',v);
          text.push('α⁻¹('+m(g.nameOf(k))+') = '+m(g.nameOf(v)));
        }
      }
      if(inside(n,k)||part==='Q'||reveal&&h&&inside(k,h)&&mode!=='left'){
        const pre=inside(n,k)?k:g.generated([...n.gens,...k.gens]);
        link('Q',pre);link('G',pre);
        text.push(m('K ≅ '+q.imageType(pre))+' in '+m('Q')+' &nbsp; π⁻¹('+m('K')+') = '+m(g.nameOf(pre)));
        if(reveal&&mode!=='left'){
          const v=beta(pre);link('G',v);
          text.push('β('+m('K')+') = '+m(g.nameOf(v)));
        }
      }
      if(S.retract&&['left','both'].includes(mode)&&inside(h,k)){
        const v=alpha(k);link('N',v);link('G',v);text.push('α('+m(g.nameOf(k))+') = '+m(g.nameOf(v)));
      }
      tip.innerHTML=[part==='G'?lab(g,k):'',...text].filter(Boolean).join(' &nbsp;·&nbsp; ')||lab(g,k);
    }
    el.onpointerenter=el.onfocus=trace;
    el.onpointerleave=el.onblur=clear;
    el.onclick=()=>{
      if(part!=='G'){trace();return}
      if(quiz){exercise(k);return}
      if(S.comps.includes(k)&&!k.normal){update(n,k,'right');return}
      if(k.normal&&g.normals.includes(k)){update(k);return}
      tip.innerHTML=m(g.nameOf(k))+' '+(k.normal?'is a trivial choice. Select a proper nontrivial kernel.':'is not normal and cannot be the kernel.');
    };
  }
}
// Playback and downloads use the same timeline. Only live playback
// shortens the stages for a reduced-motion preference.
function splittingTimeline(svg,hint){
  const {g,h,n,upper,beta,alpha,q}=S;
  const layer=svg.querySelector('.motion');
  const stages=[];
  if(mode!=='right')stages.push({part:'G',from:g.subgroups.filter(k=>inside(h,k)),to:alpha,target:'N',
    message:'The quotient above '+m(g.nameOf(h))+' maps onto '+m(n.type)+' by α.'});
  if(mode!=='left')stages.push(
    {part:'G',from:upper,to:k=>k,target:'Q',message:'Project the interval above '+m(g.nameOf(n))+' onto '+m(q.type)+' by π.'},
    {part:'Q',from:upper,to:beta,target:'G',message:'The section β places a copy of the quotient at '+m(g.nameOf(h))+'.'});
  const pos=el=>{const {e,f}=el.transform.baseVal.getItem(0).matrix;return [e,f]};
  function prepare({part,from,to,message,target}){
    const points=new Map();
    hint.innerHTML=message;
    layer.replaceChildren();
    for(const k of from){
      const src=svg.querySelector(`[data-site="${part}:${k.id}"]`),dest=svg.querySelector(`[data-site="${target}:${to(k).id}"]`);
      const copy=(part==='G'?dest:src).cloneNode(true);
      copy.removeAttribute('tabindex');copy.removeAttribute('data-site');copy.classList.remove('linked');
      copy.querySelector('text,circle').setAttribute('fill',Figures.color.h);
      copy.querySelector('rect').setAttribute('fill','#f7efff');
      layer.append(copy);
      points.set(k.id,{a:pos(src),b:pos(dest),copy});
    }
    const edges=[];
    for(const k of from)for(const t of k.over)if(points.has(t)){
      const line=document.createElementNS(layer.namespaceURI,'line');
      line.setAttribute('stroke',Figures.color.h);line.setAttribute('stroke-width',3);
      layer.prepend(line);edges.push([line,points.get(k.id),points.get(t)]);
    }
    return z=>{
      for(const p of points.values()){
        p.xy=p.a.map((x,i)=>x+(p.b[i]-x)*z);
        p.copy.setAttribute('transform',`translate(${p.xy})`);
      }
      for(const [line,a,b] of edges)[...a.xy,...b.xy].forEach((x,i)=>line.setAttribute(['x1','y1','x2','y2'][i],x));
    };
  }
  let index=-1,paint;
  return {duration:stages.length*1800,draw(progress,reduce=false){
    const time=progress*stages.length;
    const next=Math.min(Math.floor(time),stages.length-1);
    if(index!==next){index=next;paint=prepare(stages[index])}
    paint(reduce?1:(1-Math.cos(Math.PI*Math.min(1,(time-index)*1.23)))/2);
  }};
}
function exportSplitting(){
  // Render at a fixed width independent of scrolling, zoom and screen size.
  const box=document.createElement('div');
  box.style.cssText='position:fixed;left:-10000px;top:0;width:1200px;pointer-events:none';
  box.inert=true;
  const svg=$('.workspace .lattice').cloneNode(true),hint=document.createElement('div');
  svg.querySelector('.motion').replaceChildren();
  svg.querySelectorAll('.linked,.tested').forEach(el=>el.classList.remove('linked','tested'));
  hint.style.cssText='font:22px/1.6 system-ui;text-align:center;padding:8px';
  box.append(svg,hint);document.body.append(box);
  const timeline=splittingTimeline(svg,hint);
  const name={left:'Left splitting',right:'Right splitting',both:'Both splittings'}[mode];
  return {name:name+' · '+plain(S.n.type+' ↪ '+S.g.type+' ↠ '+S.q.type),duration:timeline.duration,
    frame(t){timeline.draw(t);return AnimationExport.snapshot([svg],[hint])},
    restore(){box.remove()}};
}
function animate(){
  const id=++run,layer=$('.motion'),btn=$('[data-act=animate]'),hint=$('#hint');
  const original=hint.innerHTML,timeline=splittingTimeline(layer.ownerSVGElement,hint);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration=timeline.duration*(reduce?700/1800:1);
  btn.textContent='Stop';btn.dataset.act='stop';
  layer.classList.add('moving');
  const start=performance.now();
  function frame(now){
    if(id!==run)return;
    const progress=Math.min(1,(now-start)/duration);
    timeline.draw(progress,reduce);
    if(progress<1)return requestAnimationFrame(frame);
    layer.replaceChildren();layer.classList.remove('moving');
    hint.innerHTML=original;
    btn.dataset.act='animate';btn.innerHTML='<span class="play"></span> Replay';
  }
  requestAnimationFrame(frame);
}
document.addEventListener('input',e=>{
  if(!e.target.matches('.width-control input'))return;
  latticeWidth=+e.target.value;
  $('.width-control output').textContent=latticeWidth+'%';
  if($('.moving')){
    ++run;
    const btn=$('[data-act=stop]');
    btn.dataset.act='animate';btn.innerHTML='<span class="play"></span> Replay';
    $('#hint').textContent='Hover over a subgroup to trace the maps.';
  }
  $('.scroll').innerHTML=Figures.graph(S,{types,mode:quiz?'exact':mode,classes,normal,quiz,width:latticeWidth});
  wireLattice();
});
document.addEventListener('change',e=>{
  const {value,checked,dataset:{key}}=e.target;
  switch(key){
    case 'g':location.hash='explore/'+value;return;
    case 'n':update(S.g.byId[value]);return;
    case 'h':update(S.n,S.g.byId[value],mode==='exact'?'right':mode);return;
    case 'one':one=checked;if(one&&S.h){update(S.n,S.g.byId[S.h.rep],mode);return}break;
    case 'normal':normal=checked;break;
    case 'classes':classes=checked;break;
    case 'extensionClasses':extensionClasses=checked;break;
    case 'shadowRight':shadowRight=checked;break;
    case 'shadowLeft':shadowLeft=checked;break;
    case 'product':limit=12;productKey=value;history.replaceState(null,'','#products/'+value);break;
    case 'dual':dual=checked;break;
    case 'paired':
      paired=checked;
      for(const el of $$('#duals,[data-act=duals]'))el.hidden=!paired;
      return;
    case 'nType':nType=value;break;
    case 'gKey':gKey=value;break;
    case 'qType':qType=value;break;
    case 'equiv':equiv=value;pair=[0,2];break;
    case 'map0':case 'map1':pair[Number(key.at(-1))]=Number(value);break;
    default:return;
  }
  render();
});
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-act],[data-map]');
  if(e.target.matches('.width-control output')){const slider=$('.width-control input');slider.value=100;slider.dispatchEvent(new Event('input',{bubbles:true}));return}
  if(!button){
    const highlight=e.target.closest('.products-list a');
    if(highlight&&highlight.hash===location.hash&&!e.metaKey&&!e.ctrlKey){
      e.preventDefault();route();return;
    }
    const card=e.target.closest('article.card');
    if(card&&!e.target.closest('a'))card.querySelector('a').click();
    return;
  }
  if(button.dataset.map){maps();return}
  const [act,v]=button.dataset.act.split(':');
  switch(act){
    case 'mode':
      mode=v;
      if(['both','left'].includes(v)&&!S.h.normal)S=sequence(S.g,S.n,S.normals[0].id);
      break;
    case 'labels':types=v==='type';break;
    case 'more':limit+=12;break;
    case 'duals':e.preventDefault();$('#duals').scrollIntoView({block:'start'});return;
    case 'grouping':limit=12;grouping=v;break;
    case 'fixed':fixed=v;break;
    case 'compare':pair[1]=+v;break;
    case 'quiz':quiz=!quiz;break;
    case 'use':update(S.n,S.g.byId[v],'right');return;
    case 'swap':update(S.h,S.n,'both');return;
    case 'animate':animate();return;
    case 'stop':break;
    case 'maps':maps();return;
    case 'action':action();return;
    case 'all':{
      const {g,reps,comps}=S;
      show('All complements','<p>Each row is a conjugacy class. Select a subgroup to see its section.</p>'+table(['Complements','Normal?'],reps.map(r=>[comps.filter(k=>k.rep===r.id).map(k=>btn('choose:'+k.id,m(g.nameOf(k)),S.h===k?'primary':'')).join(' '),r.normal?'Yes':'No'])));return;
    }
    case 'choose':dialog.close();update(S.n,S.g.byId[v],'right');return;
    case 'why':why();return;
    case 'expand':{
      const wide=document.body.classList.toggle('wide');
      button.title=wide?'Restore diagram':'Expand diagram';
      button.setAttribute('aria-label',button.title);
      if(wide)$('.scroll').scrollLeft=($('.scroll').scrollWidth-$('.scroll').clientWidth)/2;
      return;
    }
    case 'convention':
      show('Order of permutations',`<p>Where does 1 go under ${m('(12)(23)')}?</p>
        <p><strong>Left-to-right</strong> (Visual Algebra default)<br>Apply ${m('(12)')} first, then ${m('(23)')}. Follow 1 → 2 → 3.</p>
        <p><strong>Right-to-left</strong><br>Apply ${m('(23)')} first, then ${m('(12)')}. Follow 1 → 1 → 2.</p>
        <p>In either convention, ${m('π ∘ β')} means apply β first, then π.</p>
        ${seg('side',[['right','Left-to-right'],['left','Right-to-left']],rtl?'left':'right')}`);
      return;
    case 'side':
      rtl=v==='left';Split.setSide(v);
      if(S)S=sequence(group(S.g.key),group(S.g.key).byId[S.n.id],S.h?.id);
      $('.convention').textContent=rtl?'Right-to-left':'Left-to-right';
      dialog.close();break;
    case 'close':dialog.close();return;
    case 'venn':show('Extension types',venn()+'<p>The green dot marks the selected sequence. '+status(S)+'.</p><p>For split extensions, the central ones are exactly those that are both abelian and left-split. A nontrivial stem extension never splits.</p>');return;
    case 'trait':{
      const definitions={Abelian:'The kernel is abelian.',Central:'Every element of the kernel commutes with every element of the middle group.',Stem:'The kernel lies in both the center and the commutator subgroup.',Simple:'In Visual Algebra, a simple extension has a simple quotient.'};
      show(v+' extension',`<p>${definitions[v]}</p><p>${S.traits[v]?'Yes':'No'} for this sequence. ${m('N ≅ '+S.n.type)}, ${m('Q ≅ '+S.q.type)}.</p><p>Center ${m('Z(G) = '+S.g.nameOf(S.g.center))} &nbsp;·&nbsp; Commutator ${m('G′ = '+S.g.nameOf(S.g.derived))}</p>`);return;
    }
    case 'help':show('How to use',`<h3>Build a short exact sequence</h3><p>Choose a middle group and a proper nontrivial normal subgroup. Click a normal subgroup in the middle lattice to change the kernel. Each outer lattice is aligned with its corresponding interval. Click the width percentage to restore the book layout.</p><h3>Look for a splitting</h3><p>Choose a complement or click a nonnormal complement. Turn off “One per conjugacy class” to see every choice. A normal complement gives a left splitting. Selecting Left splitting or Both automatically uses a normal complement.</p><h3>Follow the maps</h3><p>Hover over a subgroup to follow it across the diagram. Click a map or Inspect maps for its values. Select Find a complement to test a candidate yourself.</p><h3>Save an animation</h3><p>Choose Export beside Animate to save the full splitting as a looping GIF or, when supported, an MP4 video. Both includes the retraction, projection and section.</p><h3>Compare extensions</h3><p>The product gallery compares pairs of factors. The extensions gallery compares kernels up to automorphism. Equivalence keeps the endpoint groups fixed and compares individual maps.</p>`);return;
    default:return;
  }
  render();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')document.body.classList.remove('wide');
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('g[role=button]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
$('.bar').onpointerdown=e=>{
  if(e.target.closest('button'))return;
  const b=dialog.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  $('.bar').setPointerCapture(e.pointerId);
  $('.bar').onpointermove=ev=>{
    dialog.style.margin=0;
    dialog.style.inset=`${Math.max(0,Math.min(innerHeight-b.height,ev.clientY-y))}px auto auto ${Math.max(0,Math.min(innerWidth-b.width,ev.clientX-x))}px`;
  };
  $('.bar').onlostpointercapture=()=>$('.bar').onpointermove=null;
};
window.addEventListener('hashchange',()=>{document.body.classList.remove('wide');route()});
route();



// The dot locates the selected sequence, and the labels
// open the same definitions as the property buttons.
function venn(){
  const {traits:t,h,normals}=S;
  const [x,y]=!h?t.Stem?[174,139]:t.Central?[109,130]:t.Abelian?[56,123]:[25,113]:
    t.Central?[455,129]:t.Abelian?[385,124]:normals.length?[523,124]:[455,185];
  return `<svg class="venn" viewBox="0 0 610 221" aria-label="Extension types. The dot marks this sequence.">
    <defs><clipPath id="part"><ellipse cx="417" cy="108" rx="81" ry="61"/></clipPath></defs>
    <g stroke="#36515a" stroke-width="1.5" fill="white">
      <ellipse cx="148" cy="111" rx="145" ry="104"/>
      <ellipse cx="455" cy="111" rx="150" ry="104"/>
      <g fill="#ffebec" stroke="#db303c"><ellipse cx="158" cy="120" rx="118" ry="81"/><ellipse cx="417" cy="108" rx="81" ry="61"/></g>
      <g fill="#e3f0ff" stroke="#2874ca"><ellipse cx="183" cy="129" rx="87" ry="56"/><ellipse cx="195" cy="139" rx="58" ry="32"/>
      <ellipse cx="493" cy="108" rx="81" ry="61" clip-path="url(#part)"/></g>
      <ellipse cx="493" cy="108" rx="81" ry="61" fill="none"/>
    </g>
    <g fill="#193e43"><text x="148" y="30">Non-split</text><text x="455" y="30">Split</text><text x="527" y="103">Left-split</text></g>
    <g fill="#b62532" data-act="trait:Abelian"><text x="158" y="62">Abelian</text><text x="383" y="103">Abelian</text></g>
    <g fill="#095be7" data-act="trait:Central"><text x="185" y="95">Central</text><text x="455" y="103">Central</text></g>
    <text x="214" y="144" fill="#095be7" data-act="trait:Stem">Stem</text>
    <circle cx="${x}" cy="${y}" r="8" fill="#037367" stroke="white" stroke-width="2"/>
  </svg>`;
}


// A retraction also gives a section. Show both shadows in example
// thumbnails while keeping the selected map when opening the sequence.
function thumbnailMode(s,mode){return s.retract?'both':mode}
function starter({s,mode,label,url}){
  const {g,n,h,q}=s;
  const repeats=h && (g.type===n.type+(h.normal?' × ':' ⋊ ')+h.type ||
    (h.normal && g.type===h.type+' × '+n.type));
  let caption=label;
  if(h && !repeats) caption=result(s);
  if(!h){
    if(g.key==='D4') caption='Both copies of '+m('V_4')+' contain the kernel.';
    else if(g.key==='C8dotC4') caption='Both copies of '+m('C_4')+' meet the kernel nontrivially.';
    else caption='No subgroup is isomorphic to '+m(q.type)+'.';
  }
  return `<a class="starter" href="${url}">${Figures.graph(s,{mini:true,thumbnail:true,mode:thumbnailMode(s,mode)})}<span>${sequenceLabel(s)}<small${h && !repeats?' class="formula"':''}>${caption}</small></span>›</a>`;
}
function homeView(){
  const topics=[
    ['Right splitting','A section maps the quotient back into the group as a complement of the kernel.',['right']],
    ['Left splitting','A retraction maps the group back onto the kernel. Its own kernel is a normal complement.',['left','both']],
    ['Non-split sequences','The kernel has no complement. Can you see why the sequence fails to split?',['exact']]
  ];
  const all=examples.map(preset);
  const panels=topics.map(([heading,description,modes])=>{
    const starters=all.filter(x=>modes.includes(x.mode));
    const {s,mode,url,tag}=starters[0];
    return `<section class="sheet topic">
      <a class="feature" href="${url}"><h2>${heading}</h2>
      <p>${description}</p>
      ${Figures.graph(s,{preview:true,mode})}
      <div>${sequenceLabel(s)} <small>${tag} →</small></div></a>
      <h3>Starter examples</h3>
      ${starters.slice(0,2).map(starter).join('')}
      <details ${disclosure(modes[0])}><summary>More <small>(${starters.length-2})</small></summary>
        ${starters.slice(2).map(starter).join('')}</details>
    </section>`;
  }).join('');
  return title('Split Exact Sequences','Choose a lattice to explore the sequence, or <a href="#examples">browse all examples →</a>')+
    `<div class="grid topics">${panels}</div>
    ${productHighlights()}
    <section class="sheet paths"><h2>Explore on your own</h2>
    ${[['explore','Choose a group and a normal subgroup.'],['products','Find direct and semidirect products.'],['extensions','Fix two groups and vary the third.'],['equivalence','Compare maps with fixed endpoints.']].map(([key,note])=>
      `<a href="#${key}">${tabs[key]} →<p>${note}</p></a>`).join('')}
    </section>`;
}
