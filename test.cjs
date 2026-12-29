
const assert=require('node:assert/strict');
const summary=require('./catalog-index.cjs'),index=require('./catalog-index');
const {entries,choices,group,sequence,len,inside,extensions,kernelClasses}=require('./model');
assert.deepEqual(choices.map(e=>e.key),entries.filter(e=>group(e.key).normals.length).map(e=>e.key));
assert.equal(Object.values(index).filter(row=>row.semidirect>=3).length,21);
let kernels=0,sections=0,retractions=0;
for(const {key} of choices){
  const g=group(key);
  assert.deepEqual(summary(g),index[key],key);
  const all=kernelClasses(g).flatMap(c=>c.orbit);
  assert.equal(all.length,g.normals.length);
  assert.ok(g.normals.every(k=>all.includes(k)));
  for(const n of g.normals){
    kernels++;
    const s=sequence(g,n);
    const {q}=s;
    const names=q.sets.map((_,i)=>q.label(i));
    assert.equal(new Set(names).size,n.index);
    assert.equal(s.upper.length,q.base.subgroups.length);
    for(const k of s.upper)assert.equal(len(q.project(k))*len(n),len(k));
    assert.deepEqual(new Set(s.reps.flatMap(h=>h.conjugates)),new Set(s.comps.map(h=>h.id)));
    for(const h of s.comps){
      sections++;
      const {section,retract,beta,alpha}=sequence(g,n,h.id);
      for(let i=0;i<q.sets.length;i++){
        assert.equal(q.of[section[i]],i);
        for(let j=0;j<q.sets.length;j++)
          assert.equal(g.mul(section[i],section[j]),section[q.table[i][j]]);
      }
      for(const k of s.upper)assert.equal(len(k),len(beta(k))*len(n));
      if(h.normal){
        retractions++;
        for(const x of n.members)assert.equal(retract[x],x);
        for(const x of g.elements)for(const y of g.elements)
          assert.equal(retract[g.mul(x,y)],g.mul(retract[x],retract[y]));
        for(const k of g.subgroups.filter(k=>inside(h,k)))assert.equal(len(k),len(alpha(k))*len(h));
      }else assert.equal(retract,null);
    }
  }
}
const d=group('D6'),fig=sequence(d,d.byId.thirds),other=sequence(d,d.byId.sides);
assert.deepEqual(fig.section,[0,3,6,9]);
assert.deepEqual([fig.reps.length,fig.comps.length,fig.normals.length],[1,3,0]);
assert.deepEqual([other.reps.length,other.comps.length,other.normals.length],[2,4,1]);
assert.equal(d.decompositionOrbits().length,4);
for(const [key,n] of Object.entries({D4:3,Q8:1,C4xC2:3,C2x3:1})){
  const {maps,classes,g}=extensions(key);
  assert.equal(classes.length,n);
  for(const {pi} of maps)for(const x of g.elements)for(const y of g.elements)
    assert.equal(pi[g.mul(x,y)],pi[x]^pi[y]);
}
console.log({groups:choices.length,kernels,sections,retractions});

