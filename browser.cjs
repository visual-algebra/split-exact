
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1360,height:890},reducedMotion:'reduce'});
  p.setDefaultTimeout(4000);
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const file=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href;
  const go=async hash=>{await p.goto(file+'#'+hash);await p.waitForTimeout(110)};
  const click=id=>p.locator('[data-act="'+id+'"]').first().click();
  const select=(key,val)=>p.selectOption('[data-key="'+key+'"]',val);
  await p.goto(file);
  const redEdges='line[stroke="#ff0000"]';
  assert.equal(await p.locator('.feature[href*="C4rtC4/h13"]').count(),1);
  assert.equal(await p.locator('.starter[href*="D4xC2"] small').textContent(),'A square and a central involution');
  assert.equal(await p.locator('.starter[href*="D6/thirds"] .formula').count(),1);
  assert.equal(await p.locator('.starter[href*="C6xC2/h4"] '+redEdges).count(),2);
  assert.equal(await p.locator(".feature svg.lattice").count(),3);
  assert.equal(await p.locator(".starter:visible svg:has(circle)").count(),6);
  assert.equal(await p.locator(".topic details").count(),3);
  for(const panel of await p.locator(".topic").all()){
    await panel.locator("summary").click();
    assert.equal(await panel.locator(".starter:visible svg:has(circle)").count(),2+Number((await panel.locator("summary small").innerText()).slice(1,-1)));
  }
  const starterLinks=await p.locator('.starter').evaluateAll(list=>list.map(a=>a.hash));
  assert.equal(new Set(starterLinks).size,30);
  await p.locator('.topic summary').first().click();
  assert.equal(await p.locator(".topic details[open]").count(),2);
  await go('home');
  assert.equal(await p.locator('.topic details[open]').count(),2);
  for(let i=0;i<2;i++)await p.locator('.topic details[open] summary').first().click();
  for(const part of ["N","G","Q"])assert.equal(await p.locator(".feature svg:has([data-site^="+part+"])").count(),3);
  assert.equal(await p.locator('.feature [tabindex],.feature [data-map=""]').count(),0);
  for(let i=0;i<6;i++){
    await p.locator(".starter:visible").nth(i).click();
    await p.waitForSelector(".workspace");
    await p.getByRole("link",{name:"Home",exact:true}).click();
  }
  await p.locator('.highlights summary').click();
  assert.equal(await p.locator('.products-list a:visible').count(),21);
  await p.locator('a[href="#products/S4xC2"]').click();
  await p.waitForSelector('.card');
  assert.equal(await p.locator('.card:visible').count(),8);
  assert.equal(await p.locator('.card:visible p',{hasNotText:'Direct product'}).count(),7);
  await click('grouping:class');
  await p.locator('a[href="#products/S4xC2"]').click();
  await p.waitForSelector('[data-act="grouping:aut"][aria-pressed=true]');
  await p.locator('a[href="#products/C3rtD4"]').click();
  await p.waitForURL(file+'#products/C3rtD4');
  await p.waitForFunction(()=>document.querySelector("[data-key=product]").value==="C3rtD4");
  await p.waitForSelector('[data-act="grouping:aut"][aria-pressed=true]');
  assert.equal(await p.locator('.card:visible').count(),6);
  await go('products/A4xC3');
  assert.equal(await p.locator('.card:visible').count(),4);
  assert.equal(await p.locator('.card:visible p',{hasText:'Faithful action'}).count(),2);
  assert.equal(await p.locator('.card:visible p',{hasText:'Kernel of the action'}).count(),1);
  await go('explore/C2x5/rot');
  assert.ok(await p.locator('.node circle').count()>0);
  await click('animate');await p.locator('.moving').waitFor({state:'detached'});
  await go('explore');
  assert.equal(await p.locator('[data-key=g] option').count(),124);
  assert.equal(await p.locator('[data-site^="G:"]').count(),16);
  const positions=()=>p.evaluate(()=>[...document.querySelectorAll('[data-site^="G:"]')].map(e=>{
    const point=e.transform.baseVal.getItem(0).matrix;
    return [point.e,point.f];
  }));
  const width=points=>Math.max(...points.map(p=>p[0]))-Math.min(...points.map(p=>p[0]));
  const before=await positions();
  await p.locator('[type=range]').press('Home');
  const after=await positions();
  assert.ok(width(after)<width(before));
  assert.deepEqual(before.map(p=>p[1]),after.map(p=>p[1]));
  await p.locator('.width-control output').click();
  assert.equal(width(await positions()),width(before));
  await click('convention');await click('side:left');
  await click('convention');await click('side:right');
  assert.equal(await p.locator('[data-key=h] option').count(),1);
  await p.locator('[data-key=one]+span').click();
  assert.equal(await p.locator('[data-key=h] option').count(),3);
  await select('h','v2');await click('labels:gens');await click('maps');
  assert.match(await p.locator('#maps-panel .split-identities').textContent(),/π ∘ β = idQ/);
  assert.equal(await p.locator('.fiber').count(),4);
  assert.equal(await p.locator('.fiber .representative').count(),4);
  assert.equal(await p.locator('.kernel-fiber .fiber-set button').count(),3);
  assert.equal(await p.locator('.fiber-domain').count(),1);
  await p.locator('[data-key=domain]+span').click();
  assert.equal(await p.locator('.fiber-domain').count(),0);
  await p.locator('[data-key=domain]+span').click();
  assert.equal(await p.locator('.fiber-domain .vertex').count(),12);
  await p.locator('.fiber-domain [data-v="2"]').hover();
  assert.equal(await p.locator('.fiber-set [data-element="2"].traced').count(),1);
  assert.equal(await p.locator('.graph-arrows text').allTextContents().then(v=>v.join('')),'πβ');
  await p.locator('.fiber-label').nth(1).hover();
  assert.equal(await p.locator('.fiber-domain .representative.traced').count(),1);
  await p.locator('[data-element="1"]').hover();
  assert.equal(await p.locator('.fiber-domain .same-fiber').count(),3);
  assert.equal(await p.locator('.fiber-domain [data-v="1"].traced').count(),1);
  assert.match(await p.locator('.fiber-value').innerText(),/π.*h.*β/s);
  assert.equal(await p.locator('dialog[open]').count(),0);
  assert.match(await p.locator('#maps-panel').innerText(),/coset/);
  await click('maps');
  assert.equal(await p.locator('#maps-panel').isVisible(),false);
  await p.locator('.lattice [data-map="π"]').click();
  assert.equal(await p.locator('[data-act=maps]').innerText(),'Hide maps');
  await click('maps');
  await click('animate');await p.locator('.moving').waitFor({state:'detached'});
  await click('labels:type');
  await select('n','sides');await p.locator('[data-key=one]+span').click();
  assert.equal(await p.locator('[data-key=h] option').count(),2);
  await select('h','r3f');await click('mode:both');
  assert.equal(await p.locator('[data-key=h]').inputValue(),'center');
  assert.equal(await p.locator('.workspace > .split-identities > span').count(),2);
  await click('maps');await click('fibers:alpha');
  assert.match(await p.locator('#maps-panel .split-identities').textContent(),/α ∘ ι = idN/);
  assert.equal(await p.locator('.alpha-fibers .fiber').count(),6);
  assert.equal(await p.locator('.kernel-fiber .fiber-set button').count(),2);
  await click('maps');
  await click('animate');await p.locator('.moving').waitFor({state:'detached'});
  await click('swap');assert.equal(await p.locator('[data-key=n]').inputValue(),'center');
  await click('quiz');await p.locator('[data-site="G:sides"]').click();
  await click('use:sides');
  for(const name of ['venn','action','all','trait:Abelian']){await click(name);await click('close')}
  await go('explore/D4/center');await click('why');await click('close');
  await go('explore/S4xC2/h27/h36/right');
  const roles=await p.locator('.workspace line[data-role]').evaluateAll(lines=>lines.map(l=>l.dataset.role));
  assert.ok(roles.lastIndexOf('off')<roles.indexOf('n')&&roles.lastIndexOf('n')<roles.indexOf('h'));
  await p.click('#va-open');await p.selectOption('#va-format','APA');
  assert.match(await p.innerText('#va-apa'),/Split Exact Sequences/);await p.click('#va-close');
  await go('products/D6');
  const originalPositions=()=>p.locator('main > .grid .card').evaluateAll(cards=>cards.map(c=>[c.offsetLeft,c.offsetTop,c.offsetWidth]));
  const original=await originalPositions();
  assert.equal(await p.locator('.card:visible').count(),4);
  await p.locator('[data-key=paired]+span').click();
  assert.equal(await p.locator('.card:visible').count(),5);
  assert.deepEqual(await originalPositions(),original);
  await click('duals');assert.ok(await p.isVisible('#duals .card'));
  await click('grouping:class');
  await select('product','D4xC2');
  await click('more');assert.ok(await p.locator('.card:visible').count()>12);
  await go('extensions');assert.equal(await p.locator('.card:visible').count(),4);
  assert.equal(await p.locator('.split-badges .amber').count(),3);
  await click('fixed:g');
  const shadowCount=role=>p.locator('.extension-grid .card:has(line[data-role='+role+'])').count();
  assert.equal(await shadowCount('h'),4);
  for(const [role,ink] of [['h','#ff0000'],['a','#0000ff']]){
    assert.deepEqual(await p.locator('.extension-grid line[data-role='+role+']').evaluateAll(lines=>[...new Set(lines.map(l=>l.getAttribute('stroke')))]),[ink]);
  }
  assert.equal(await shadowCount('a'),2);
  const toggleShadow=key=>p.locator('[data-key='+key+']+span').click();
  await toggleShadow('extensionClasses');
  assert.equal(await p.locator('.extension-grid .card').first().locator('rect[stroke-dasharray]').count(),10);
  await toggleShadow('shadowRight');
  assert.equal(await shadowCount('h'),0);
  assert.equal(await shadowCount('a'),2);
  await toggleShadow('shadowLeft');
  assert.equal(await shadowCount('a'),0);
  await toggleShadow('shadowRight');
  assert.equal(await shadowCount('h'),4);
  await toggleShadow('shadowLeft');
  await select('gKey','C4xC2x3');
  assert.equal(await p.locator('.card:visible').count(),10);
  await click('fixed:gq');
  await go('equivalence');await click('compare:1');
  assert.equal(await p.locator('.detail h2').textContent(),'Equivalent');
  for(const key of ['D4','Q8','C4xC2','C2x3']){
    await select('equiv',key);
    assert.equal(await p.locator('.equiv-square .fiber-label').count(),8);
    assert.equal(await p.locator('.equiv-set>span').count(),16);
  }
  assert.equal(await p.locator('[data-key=map0] option').count(),42);
  await go('examples');
  assert.equal(await p.locator('.card:has(a[href*="C6xC2/h4"]) '+redEdges).count(),2);
  const gallery=await p.locator('.card a').evaluateAll(list=>list.map(a=>a.hash));
  assert.deepEqual(gallery.sort(),starterLinks.sort());
  await go('explore/D6/thirds');
  const toggleGraph=()=>p.locator('.switch:has([data-key=cayley])').click();
  await toggleGraph();
  const lit=()=>p.locator('.cayley .emphasis[data-v]').count();
  assert.equal(await p.locator('.cayley [data-v]').count(),12);
  await p.locator('[data-factor=kernel]').hover();
  assert.equal(await lit(),3);
  assert.equal(await p.locator('[data-site="G:thirds"].linked').count(),1);
  await p.locator('[data-factor=shared]').click();
  await p.mouse.move(0,0);
  assert.equal(await lit(),1);
  await p.locator('[data-site="Q:G"]').hover();
  assert.equal(await lit(),4);
  await p.mouse.move(0,0);
  assert.equal(await lit(),1);
  await p.locator('[data-member=complement]').first().hover();
  assert.equal(await lit(),4);
  await go('explore/C6xC2/h4/h5/right');
  await click('maps');
  assert.ok(await p.locator('.fiber').evaluateAll(nodes=>nodes.length===3&&nodes.every(node=>{
    const label=node.querySelector('.fiber-label').getBoundingClientRect(),box=node.getBoundingClientRect();
    const grid=getComputedStyle(node.querySelector('.fiber-set'));
    return (label.bottom<box.top||label.top>box.bottom)&&grid.gridTemplateColumns.split(' ').length===2&&grid.gridTemplateRows.split(' ').length===2;
  })));
  await click('maps');
  await go('explore/C9xC3/h4');
  assert.equal(await p.locator('[data-factor=complement]').count(),0);
  await go('explore/C9xC3/rot');
  await p.locator('[data-factor=complement]').hover();
  assert.equal(await lit(),3);
  await toggleGraph();
  const count=await p.evaluate(()=>{
    let count=0;
    for(const {key} of Split.choices){
      const g=Split.group(key);
      const graph=cayleyPanel(Split.sequence(g,g.normals[0]));
      if(graph.includes('NaN')||graph.split('data-v=').length!==g.size+1)throw Error(key+' Cayley graph');
      for(const n of g.normals)for(const types of [true,false]){
        const s=Split.sequence(g,n);
        const svg=Figures.graph(s,{types,mode:s.retract?'both':'right',classes:true});
        if(/NaN|undefined|Infinity|textLength="-/.test(svg))throw Error(key+' '+n.id);
        const inclusion=svg.match(/data-map="ι"[^>]*>\s*<path d="M([^,]+),([^ ]+) L([^,]+),([^"]+)"/);
        if(!inclusion || inclusion[2]!==inclusion[4] || +inclusion[3]<=+inclusion[1])
          throw Error('Expected a horizontal inclusion for '+key+' '+n.id);
        count++;
      }
    }
    return count;
  });
  for(const width of [375,840,1320]){
    await p.setViewportSize({width,height:820});
    for(const page of ['home','explore','explore/C3rtD4','examples','extensions','products/S4xC2','equivalence']){
      await go(page);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' '+page);
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Passed',count,'lattice renders, controls, animations, galleries and responsive widths.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

