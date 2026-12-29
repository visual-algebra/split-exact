// Exercise the downloaded media in Chrome, including the offline build.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:1280,height:900},acceptDownloads:true});
    const errors=[];
    p.on('pageerror',err=>errors.push(err.message));

    const panel=p.locator('dialog').filter({has:p.locator('[data-type="gif"]')});
    const open=()=>p.locator('.workspace [data-clip]').click();
    for(const [file,type,hash,seconds] of [
      ['index.html','mp4','D6/thirds/v0/right',3.6],
      ['dist/Split Exact Sequences.html','gif','C6xC2/h4/h5/left',1.8],
      ['index.html','gif','D6/sides/center/both',5.4]]){
      await p.goto(pathToFileURL(file).href+'#explore/'+hash);
      if(type==='mp4')await p.click('[data-act=animate]');
      await open();
      const choose=()=>panel.locator('[data-type="'+type+'"]').click();
      await choose();
      await panel.locator('#close').click();
      await panel.waitFor({state:'detached'});
      assert.equal(await p.locator('.workspace [data-clip]').count(),1);
      await open();
      const [download]=await Promise.all([p.waitForEvent('download',{timeout:90000}),choose()]);
      assert.ok(download.suggestedFilename().endsWith('.'+type));
      const bytes=await fs.readFile(await download.path());
      assert.equal(type==='mp4'?bytes.toString('ascii',4,8):bytes.toString('ascii',0,6),type==='mp4'?'ftyp':'GIF89a');
      const result=await panel.locator('a').evaluate(async(a,type)=>{
        const url=a.href;
        const canvas=document.createElement('canvas');canvas.width=160;canvas.height=90;
        const ctx=canvas.getContext('2d',{willReadFrequently:true});
        function pixels(source){
          ctx.drawImage(source,0,0,160,90);
          return ctx.getImageData(0,0,160,90).data;
        }
        let first,last,duration;
        if(type==='mp4'){
          const v=document.createElement('video');
          v.src=url;await new Promise((resolve,reject)=>{v.onloadeddata=resolve;v.onerror=reject});
          v.currentTime=.25;await new Promise(resolve=>v.onseeked=resolve);
          first=pixels(v);duration=v.duration;
          v.currentTime=duration-.3;await new Promise(resolve=>v.onseeked=resolve);
          last=pixels(v);
        }else{
          const decoder=new ImageDecoder({type:'image/gif',data:await (await fetch(url)).arrayBuffer()});
          await decoder.tracks.ready;
          const track=decoder.tracks.selectedTrack;
          for(let i=0;i<track.frameCount;i++){
            const {image}=await decoder.decode({frameIndex:i});
            if(i===0)first=pixels(image);
            if(i===track.frameCount-1)last=pixels(image);
            duration=(image.timestamp+image.duration)/1e6;
            image.close();
          }
          decoder.close();
        }
        return {duration,ink:first.filter((v,i)=>i%4===0&&v<195).length,
          changed:last.filter((v,i)=>Math.abs(v-first[i])>25).length,
          colors:last.filter((v,i)=>i%4===0&&last[i+2]-v>30).length};
      },type);
      console.log(hash,result);assert.ok(Math.abs(result.duration-seconds-2.15)<.25);
      assert.ok(result.ink>80&&result.ink<5000&&result.changed>25&&result.colors>40);
      await panel.locator('#close').click();await panel.waitFor({state:'detached'});
      assert.equal(await p.locator('.workspace [data-clip]').count(),1);

    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
