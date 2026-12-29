
'use strict';
const Split = (() => {
  const {Catalogue, Algebra, Diagrams} = typeof module === 'undefined' ? SmallGroups : require('./small-groups');
  const entries = [...Catalogue.entries,
    ...[3,4,5,6].map(n=>({key:'D'+n,type:'D_'+n,size:2*n})),
    {key:'Dic6',type:'Dic_6',size:12},{key:'Q8',type:'Q_8',size:8}
  ].sort((a,b)=>a.size-b.size);
  const cache=new Map();
  let side='right';
  function setSide(next){
    if(next===side)return;
    side=next;
    cache.clear();
  }
  const len=h=>h.members.length;
  const inside=(a,b)=>a.members.every(x=>b.members.includes(x));
  const proper=(g,h)=>len(h)>1&&h.index>1;
  function group(key){
    if(!cache.has(key)){
      const g=(key==='Q8'?Algebra.dicyclic(4):key==='Dic6'?Algebra.dicyclic(6):
        /^D[3456]$/.test(key)?Algebra.dihedral(+key[1]):Catalogue.create(key)).withAction(side);
      const d=Diagrams.forGroup(g);
      g.d=d;
      g.wordAt=x=>d.word(x,g.defaultNotation);
      g.nameOf=h=>d.name(h,{notation:g.defaultNotation});
      g.normals=g.subgroups.filter(h=>h.normal&&proper(g,h));
      cache.set(key,g);
    }
    return cache.get(key);
  }
  // The only simple entries here are the prime cyclic groups and A5.
  const choices=entries.filter(e=>e.key!=='A5'&&e.size>1&&
    (e.family!=='Cyclic'||entries.some(f=>f.size>1&&f.size<e.size&&e.size%f.size===0)));
  const autImage=(g,h,images)=>g.find(h.members.map(x=>images[x]));
  function kernelClasses(g){
    if(g.classes)return g.classes;
    const seen=new Set(), result=[];
    const elementary=['C2x3','C2x4','C2x5','C3x3'].includes(g.key);
    // Some large automorphism groups are stored as paged bases.
    const autos=elementary?null:Array.isArray(g.automorphisms)?g.automorphisms:
      g.automorphisms.slice(0,g.automorphisms.length);
    for(const n of g.normals){
      if(seen.has(n))continue;
      const orbit=new Set([n]);
      if(elementary){
        for(const k of g.normals)if(len(n)===len(k))orbit.add(k);
      }else if(g.normals.length>1){
        for(const {images} of autos)orbit.add(autImage(g,n,images));
      }
      orbit.forEach(k=>seen.add(k));
      result.push({g,n,q:g.quotient(n),orbit:[...orbit]});
    }
    return g.classes=result;
  }
  // Assign concrete names to the quotient by transporting a generating set
  // through an isomorphism. A fixed choice keeps labels stable as H changes.
  function identify(q){
    const e=entries.find(e=>e.type===q.type);
    if(!e)throw Error('Missing quotient '+q.type);
    const base=group(e.key);
    const orders=q.table.map((_,x)=>{
      let a=x,m=1;while(a){a=q.table[a][x];m++}return m;
    });
    function extend(target){
      if(target.length<base.gens.length){
        for(let x=1;x<orders.length;x++){
          if(orders[x]!==base.order(base.gens[target.length])||target.includes(x))continue;
          const done=extend([...target,x]);if(done)return done;
        }
        return;
      }
      const images=[0], queue=[0];
      for(const x of queue)for(const [i,b] of base.gens.entries()){
        const y=base.mul(x,b),v=q.table[images[x]][target[i]];
        if(images[y]===undefined){images[y]=v;queue.push(y)}
        else if(images[y]!==v)return;
      }
      if(new Set(images).size===orders.length)return images;
    }
    const images=extend([]);
    if(!images)throw Error('No isomorphism for '+q.type);
    q.base=base;
    q.cosetAt=images;
    q.label=i=>base.wordAt(images.indexOf(i));
    q.project=k=>base.find(k.members.map(x=>images.indexOf(q.of[x])));
  }
  const byKernel=new WeakMap();
  function sequence(g,n,hId){
    if(!byKernel.has(n)){
      const q=g.quotient(n);
      if(!q)throw Error('Kernel must be normal');
      identify(q);
      const comps=g.complements.filter(([k])=>k===n).map(([,h])=>h);
      byKernel.set(n,{q,comps});
    }
    const {q,comps}=byKernel.get(n);
    const normals=comps.filter(h=>h.normal);
    const h=comps.find(x=>x.id===hId)||normals[0]||comps[0];
    const lower=g.subgroups.filter(k=>inside(k,n)), upper=g.subgroups.filter(k=>inside(n,k));
    const isAbelian=n.members.every(x=>n.members.every(y=>g.mul(x,y)===g.mul(y,x)));
    const central=inside(n,g.center);
    const traits={Abelian:isAbelian,Central:central,Stem:central&&inside(n,g.derived),
      Simple:upper.length===2};
    const reps=comps.filter(k=>k.id===k.rep);
    const section=h&&q.sets.map(s=>s.find(x=>h.members.includes(x)));
    // Alpha is the projection nh -> n for an internal direct product.
    const retract=h?.normal?g.elements.map(x=>g.mul(x,g.inverse(section[q.of[x]]))):null;
    const beta=k=>g.find(k.members.filter(x=>h.members.includes(x)));
    const alpha=k=>g.find(k.members.map(x=>retract[x]));
    return {g,n,q,h,comps,normals,reps,section,retract,lower,upper,traits,beta,alpha};
  }
  // For the equivalence lab the endpoint groups are C2 and V4. The
  // injection is determined by its image, but six quotient markings remain.
  function extensions(key){
    const g=group(key),maps=[];
    for(const n of g.normals.filter(n=>len(n)===2&&g.quotient(n).type==='V_4')){
      const q=g.quotient(n);
      for(const i of [1,2,3])for(const j of [1,2,3])if(i!==j){
        const cosets=[q.sets[0],q.sets[i],q.sets[j],q.sets[6-i-j]];
        const pi=g.elements.map(x=>cosets.findIndex(c=>c.includes(x)));
        maps.push({n,cosets,pi});
      }
    }
    const classes=[];
    for(const a of maps){
      const match=classes.find(c=>g.automorphisms.some(({images})=>
        g.elements.every(x=>c[0].pi[images[x]]===a.pi[x])));
      if(match)match.push(a);else classes.push([a]);
    }
    return {g,classes,maps};
  }
  return {group,setSide,entries,choices,sequence,extensions,inside,len,kernelClasses,Diagrams};
})();
if(typeof module!=='undefined')module.exports=Split;

