const fs=require('node:fs');
const read=name=>fs.readFileSync(name,'utf8');
let html=read('index.html');
const css=read('style.css').replace(/url\("(fonts\/[^"]+)"\)/g,
  (_,f)=>'url("data:font/woff2;base64,'+fs.readFileSync(f).toString('base64')+'")');
html=html.replace('<link href="style.css" rel="stylesheet">',()=>'<style>'+css+'</style>');
const scripts=[];
html=html.replace(/<script defer src="([^"]+)"><\/script>/g,(_,name)=>{
  scripts.push(read(name));return '';
});
html=html.replace('</body>',()=>'<script>\n'+scripts.join('\n;\n')+'\n</script></body>');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/Split Exact Sequences.html',html);
