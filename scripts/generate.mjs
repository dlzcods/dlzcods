import {execFileSync} from 'node:child_process';
import {writeFileSync,mkdirSync,existsSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const write=writeFileSync;
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const portfolio='https://abdiel.works/';
const github='https://github.com/dlzcods/';
const link=(href,title)=>'<a href="'+escape(href)+'">'+escape(title)+'</a>';
const project=(slug)=>[portfolio+'projects/'+slug+'/','Case study'];
const essay='https://ejurnal.umri.ac.id/index.php/SEIS/article/view/11478';
const legal='https://acsit.org/index.php/jiite/article/view/113';
const items=[
 ['On-premise AI agents','Raised completed chats from 19 to 60 in a 60-request load test on one GPU.',[project('on-premise-rag')]],
 ['LLM essay scoring','Scored 150 essays five times per model to compare consistency and review needs.',[[github+'llm-awe-reliability-fairness','Code'],[essay,'Paper']]],
 ['Indonesian legal RAG','Query reformulation moved relevant results higher across 750 articles (MRR 0.90 → 0.93).',[[legal,'Paper'],project('legal-rag')]],
 ['Retinal image classification','90.64% accuracy on 844 test images. Glaucoma recall was lower at 80.33%.',[[github+'eye-disease-classification','Code'],project('eye-image-classification')]]
];
const query=`{user(login:"dlzcods"){
  repositories(first:100,privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false){totalCount nodes{primaryLanguage{name}}}
  contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}
}}`;
const profile=JSON.parse(execFileSync('gh',['api','graphql','-f','query='+query])).data.user;
const {totalCount,nodes}=profile.repositories;
if(nodes.length!==totalCount) throw Error('Paginate before publishing.');
const {totalContributions,weeks}=profile.contributionsCollection.contributionCalendar;
const weekly=weeks.map(w=>w.contributionDays.reduce((sum,d)=>sum+d.contributionCount,0));
const counts=new Map();
for(const {primaryLanguage:l} of nodes)if(l)counts.set(l.name,(counts.get(l.name)||0)+1);
const top=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,3);
top.push(['Other / unclassified',totalCount-top.reduce((n,[,v])=>n+v,0)]);
let posts=existsSync('data/posts.json')?JSON.parse(readFileSync('data/posts.json')):[{title:'How Grad-CAM helped me explain Alzheimer’s predictions',url:'https://dev.to/dlzcods/how-grad-cam-helped-me-explain-alzheimers-predictions-14n3'}];
try{
 const response=await fetch('https://dev.to/api/articles?username=dlzcods&per_page=3',{signal:AbortSignal.timeout(5500)});
 if(!response.ok)throw Error(response.status);
 const articles=(await response.json()).filter(p=>/^https:\/\/dev\.to\/dlzcods\/[a-z0-9-]+$/.test(p.url)).slice(0,2).map(({title,url})=>({title,url}));
 if(articles.length>=2){posts=articles;write('data/posts.json',JSON.stringify(posts))}
}catch{console.warn('DEV unavailable. Keeping last known published writing.')}

mkdirSync('assets/ember',{recursive:true});

const black='#1c1918',cream='#fff6e8',lime='#ffba70',violet='#a83521',pink='#f3d4a4';
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const g=(x,y,body,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle})">${body}</g>`;
const rect=(x,y,w,h,c,r=0,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}" opacity="${o}"/>`;
const path=(d,c,stroke='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const txt=(x,y,s,v,c=cream,weight=700,mono=false)=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="${weight}" letter-spacing="${mono?1:s>=30?-s*.053:-.35}" font-family="${mono?'Courier New,monospace':'Arial,Helvetica,sans-serif'}" fill="${c}">${escape(v)}</text>`;
const cap=(x,y,v,c=cream,s=13)=>txt(x,y,s,v,c,700,true);
const arrow=(x,y,c)=>g(x,y,path('M-7 7L7 -7M-6 -7H7V6','none',c,2.5));
let html='';
function tile(name,w,h,bg,alt,content,url,width=100,mobile=null){
 const svg=(W,H,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img"><title>${escape(alt)}</title>
 <style>.spin{animation:spin 30s linear infinite}.float{animation:drift 5s ease-in-out infinite}@keyframes spin{to{transform:rotate(360deg)}}@keyframes drift{50%{transform:translateY(-7px)}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
 <defs><clipPath id="edge">${rect(7,7,W-14,H-14,black,/^(link-|email$|portfolio$|linkedin$)/.test(name)?(H>115?36:H/2):22)}</clipPath><radialGradient id="halo"><stop stop-color="#fe865a" stop-opacity=".5"/><stop offset="1" stop-color="#cd5b29" stop-opacity="0"/></radialGradient></defs>
 <g clip-path="url(#edge)">${rect(0,0,W,H,bg)}${body}</g></svg>`;
 write('assets/ember/'+name+'.svg',svg(w,h,content));
 if(mobile)write('assets/ember/'+name+'-sm.svg',svg(...mobile));
 let tag=`<img src="./assets/ember/${name}.svg" width="${width}%" alt="${escape(alt)}">`;
 if(mobile)tag=`<picture><source media="(max-width: 600px)" srcset="./assets/ember/${name}-sm.svg">${tag}</picture>`;
 html+=url?`<a href="${escape(url)}">${tag}</a>`:tag;
}
const rings=(x,y,c,n=5)=>g(x,y,many(n,i=>'<circle r="'+(63+i*17)+'" fill="none" stroke="'+c+'" opacity=".18"/>'));
const star=(x,y,r,c)=>g(x,y,'<g class="spin">'+many(12,i=>g(0,0,rect(-r*.09,-r,r*.18,r,c,r*.08),i*30))+'</g>');
const art=dot(0,0,220,'url(#halo)')+rings(0,0,cream,7)+
 '<g class="float">'+many(3,i=>g(0,48-i*48,
 path('M-117 0L0 -61L117 0V14L0 76L-117 14Z',black,black,4)+
 path('M-117 0L0 -61L117 0L0 61Z',[violet,pink,lime][i],black,4)+
 many(7,j=>dot(-80+j*10,28+j*5.3,2.3,cream))+
 (i===2?g(0,0,'<g transform="scale(1 .53)">'+star(0,0,43,black)+'</g>'):'')))+'</g>'+
 star(-116,-106,22,pink)+dot(126,98,13,lime)+dot(116,-79,9,cream);
const hero=cap(42,50,'ABDIEL.WORKS  /  GITHUB',lime)+
 txt(39,122,51,'I lead people and build AI.')+txt(39,187,50,'Both need clear direction.',lime)+
 txt(42,242,20,'Delivering AI projects for clients in France and Australia.',cream,400)+
 txt(42,271,20,'Researching LLM evaluation and legal search.',cream,400);
tile('hero',920,322,black,'I lead people and build AI. Both need clear direction. Projects in France and Australia. Research in LLM evaluation and legal search.',
 hero+g(760,156,'<g transform="scale(.89)">'+art+'</g>'),portfolio,100,
 [480,304,cap(25,39,'ABDIEL.WORKS',lime,15)+g(391,83,'<g transform="scale(.45)">'+art+'</g>')+
 txt(23,87,37,'I lead people')+txt(23,125,37,'and build AI.')+txt(23,179,35,'Both need clear direction.',lime)+
 txt(24,214,19,'AI projects for clients in France and Australia.',cream,400)+txt(24,245,19,'Research in LLM evaluation and legal search.',cream,400)]);
const projects=[
 ['On-premise AI agents','19 → 60','Chats completed in a 60-request','load test on a single GPU.',violet,cream,lime],
 ['LLM essay scoring','150 essays','Two models graded each essay five','times to test scoring consistency.',lime,black,violet],
 ['Indonesian legal RAG','0.90 → 0.93','Mean reciprocal rank after rewriting','queries across 750 legal articles.',pink,black,black],
 ['Retinal image analysis','90.64%','Accuracy on 844 test images.','Glaucoma recall was 80.33%.',black,cream,pink],
];
function chart(i,c,fg){
 if(i===0)return [19,60].map((n,k)=>cap(0,14+k*30,k?'AFTER':'BEFORE',fg)+many(60,j=>rect(78+j*5.15,k*30,3.8,18,c,1.8,j<n?1:.22))).join('');
 if(i===1)return many(5,j=>g(j*79,0,rect(0,0,67,46,black,10,.09)+many(3,k=>rect(11,10+k*9,[43,34,23][k],4,k===2?c:shadow,2))+dot(54,34,7,c)));
 if(i===2)return many(3,k=>g(k*136,0,rect(0,0,116,48,black,12,.1)+cap(13,29,['ASK','REWRITE','RETRIEVE'][k],black,14)+(k<2?g(126,24,path('M-5 0H5M1 -4L5 0L1 4','none',black,2)):'')));
 return [90.64,80.33].map((n,k)=>cap(0,14+k*28,k?'RECALL':'ACCURACY',fg)+rect(96,k*28,288,14,cream,7,.2)+rect(96,k*28,288*n/100,14,k?pink:lime,7)).join('');
}
const shadow='#985b24';
for(let row=0;row<2;row++){
 for(let i=row*2;i<row*2+2;i++){
  const [title,num,a,b,bg,fg,accent]=projects[i];
  const body=rings(440,0,fg,4)+cap(35,47,'0'+(i+1)+' / '+['AI DELIVERY','LLM EVALUATION','RETRIEVAL','COMPUTER VISION'][i],fg)+arrow(410,41,fg)+
  txt(33,96,30,title,fg)+txt(30,168,65,num,fg)+star(399,142,23,accent)+
  txt(34,205,19,a,fg,500)+txt(34,231,19,b,fg,500)+g(35,258,chart(i,accent,fg));
  const sub=[['of 60 concurrent','chats completed'],['graded five times','by two models'],['MRR across 750','legal articles'],['accuracy across','844 test images']][i];
  tile('project-'+i,460,337,bg,title+'. '+items[i][1],body,items[i][2][0][0],50,
   [260,238,rings(260,0,fg,3)+txt(20,45,21,['On-premise AI','Essay scoring','Legal RAG','Retinal images'][i],fg)+
   txt(18,95,37,num,fg)+txt(20,127,21,sub[0],fg,500)+txt(20,152,21,sub[1],fg,500)+
   g(21,180,'<g transform="scale(.56)">'+chart(i,accent,fg)+'</g>')]);
 }
 for(let i=row*2;i<row*2+2;i++){
  const links=items[i][2];
  for(const [n,[url,title]] of links.entries()){
   const w=460/links.length;
   tile('out-'+i+n,w,64,'#2d2826',projects[i][0]+' · '+title,
    txt(26,40,19,title,cream)+arrow(w-36,32,lime),url,50/links.length,
    [w,86,txt(21,52,links.length===1?34:32,title,cream)+arrow(w-29,43,lime)]);
  }
 }
}
tile('archive',920,74,cream,'Explore all seven case studies',txt(34,46,23,'Explore all seven case studies',black)+arrow(874,37,black),portfolio+'projects/',100,[480,65,txt(20,40,20,'Explore all seven case studies',black)+arrow(445,33,black)]);
// Brand paths from Simple Icons 13.21.0 (https://simpleicons.org/).
const icons=JSON.parse(readFileSync('data/icons.json','utf8'));
const muted='#c1bec6',orange='#ff965e';
const icon=(name,x,y,size,color)=>g(x,y,'<g transform="scale('+size/24+')">'+path(icons[name],color)+'</g>');
const center=(x,y,size,label,color=cream)=>'<g text-anchor="middle">'+txt(x,y,size,label,color)+'</g>';
function activity(w){
 const small=w<600,base=small?197:143,start=small?26:329;
 const step=(w-start-27)/weekly.length, peak=Math.max(...weekly,1);
 return cap(30,44,'GITHUB ACTIVITY',lime,16)+txt(27,107,64,totalContributions)+
 txt(30,small?134:141,18,'Contributions in the past year',muted,400)+many(weekly.length,i=>{
 const h=Math.max(3,weekly[i]/peak*(small?49:103));
 return rect(start+i*step,base-h,step*.7,h,weekly[i]===peak?lime:cream,2,.92)});
}
tile('contributions',920,178,black,totalContributions+' contributions in the past year',activity(920),github,100,[480,223,activity(480)]);
const groups=[
 ['ML & RESEARCH',['python','Python','#7cc2ff'],['pytorch','PyTorch','#ff694d'],['jupyter','Jupyter',orange],['huggingface','Hugging Face','#ffd356']],
 ['BUILD & SERVE',['typescript','TypeScript','#69afff'],['react','React','#61dafb'],['gr','Gradio',orange],['sg','SGLang',lime]],
 ['DEV TOOLS',['claude','Claude Code','#ef906d'],['openai','Codex',cream],['github','GitHub',cream],['vscode','VS Code','#27a7f2']]
];
function stack(sm){
 const w=sm?480:920, h=sm?499:363;
 return rings(w-10,h-13,orange,4)+dot(w-10,h-13,sm?29:60,orange)+txt(29,58,36,'Tech stack')+
 groups.map(([label,...tools],r)=>{
 const y=sm?117+r*138:112+r*91;
 return cap(30,sm?y-24:y+12,label,orange,16)+tools.map(([id,name,color],j)=>{
 const x=sm?70+112*j:291+146*j;
 const mark=id==='vscode'?path('M-16 -8L-12 -11L16 9L6 16L-16 -5Z','#0879be')+
  path('M-16 8L-12 11L16 -9L6 -16L-16 5Z',color)+path('M6 -16L16 -11V11L6 16Z','#55b9f4'):
  id==='sg'?center(0,10,26,'SG',color):id==='gr'?path('M-16 -5L0 -14L16 -5L0 4Z M-16 5L0 -4L16 5L0 14Z','none',color,3):icon(id,-16,-16,32,color);
 return g(x,y+(sm?15:0),rect(-25,-25,50,50,'#262630',13)+mark+center(0,46,sm?16:17,name));
 }).join('')}).join('');
}
tile('stack',920,363,black,'Tech stack: '+groups.flatMap(a=>a.slice(1).map(t=>t[1])).join(', '),stack(false),null,100,[480,499,stack(true)]);
function section(id,title,color){
 const draw=()=>star(44,45,15,color)+txt(75,56,33,title);
 tile(id,920,90,black,title,draw(),null,100,[480,90,draw()]);
}
section('writing','Writing & research',pink);
function entry(id,label,lines,excerpt,url,color,alt){
 const draw=sm=>cap(27,44,label,color,sm?16:14)+dot(sm?301:421,39,17,'#2a292c')+arrow(sm?301:421,39,cream)+
 (sm?lines[1]:lines[0]).map((s,i)=>txt(26,88+30*i,sm?25:24,s)).join('')+
 (sm?'':excerpt.map((s,i)=>txt(27,161+23*i,17,s,muted,400)).join(''))+
 dot(sm?333:453,sm?192:211,sm?29:49,color);
 tile('read-'+id,460,218,black,alt,draw(false),url,50,[340,199,draw(true)]);
}
posts.slice(0,2).forEach(({title,url},i)=>{
 const gen=url.includes('gen-z-privilege'),cam=url.includes('grad-cam');
 if(gen||cam)entry(i,gen?'DEV · 25 NOV 2025':'DEV · 27 AUG 2025',gen?
 [['The Gen Z privilege and the','blind spot in the AI era'],['The Gen Z privilege','and the blind spot','in the AI era']]:
 [['How Grad-CAM helped me','explain Alzheimer’s predictions'],['How Grad-CAM','helped me explain','Alzheimer’s predictions']],
 gen?['What showing a classmate ChatGPT','taught me about access to AI.']:['A heatmap shows which parts of a scan','influenced the model’s prediction.'],url,pink,title);
 else entry(i,'DEV · ARTICLE',[wrap(title,30),wrap(title,20)],[],url,pink,title);
});
function wrap(title,n){
 const words=title.split(' '),out=[''];
 for(const word of words){if((out.at(-1)+' '+word).length>n)out.push(word);else out[out.length-1]=(out.at(-1)+' '+word).trim()}
 if(out.length>3)out[2]=out[2].slice(0,n-2)+'…';
 return out.slice(0,3);
}
entry('essay','SEIS · PAPER',[['Does an LLM give the same','essay the same score twice?'],['Does an LLM give','the same essay the','same score twice?']],['Two models scored 150 essays five times','each. How consistent were they?'],items[1][2][1][0],lime,'Paper: LLM essay scoring reliability and fairness');
entry('legal','JIITE · PAPER',[['Does rewriting a question','improve legal search?'],['Does rewriting a','question improve','legal search?']],['Testing query reformulation across','750 Indonesian legal articles.'],items[2][2][0][0],lime,'Paper: Query reformulation for Indonesian legal RAG');
section('connect','Connect','#ddb578');
const links=[
 ['site','Portfolio','abdiel.works',portfolio],
 ['linkedin','LinkedIn','Muhammad Abdiel Al Hafiz','https://www.linkedin.com/in/muhammad-abdiel-al-hafiz/'],
 ['mail','Email','hafd324@gmail.com','mailto:hafd324@gmail.com'],
 ['youtube','YouTube','@hfz.abdiel','https://www.youtube.com/@hfz.abdiel'],
 ['instagram','Instagram','@hfz.abdiel','https://www.instagram.com/hfz.abdiel/'],
 ['devdotto','DEV.to','dlzcods','https://dev.to/dlzcods']
];
const marks={};
for(const [id,name,handle,url] of links){
 const mark=id==='site'?'<circle r="13" fill="none" stroke="'+black+'" stroke-width="2"/><ellipse rx="6" ry="13" fill="none" stroke="'+black+'" stroke-width="2"/>'+path('M-13 0H13',black,black,2):
 id==='mail'?path('M-13 -9H13V9H-13Z M-13 -9L0 1L13 -9','none',black,2):icon(id,-13,-13,26,black);
 marks[id]=mark;
  tile('link-'+id,306,94,black,name+' · '+handle,
   dot(49,47,23,cream)+g(49,47,mark)+txt(83,44,22,name)+cap(83,65,handle,'#cfbfb1',id==='linkedin'?12:14),url,33.33,
   [220,154,dot(110,43,24,cream)+g(110,43,mark)+center(110,98,26,name)+
    '<g text-anchor="middle">'+(id==='linkedin'?txt(110,119,18,'Muhammad Abdiel','#dccaba',400)+txt(110,139,18,'Al Hafiz','#dccaba',400):txt(110,126,handle.length>15?17:20,handle,'#dccaba',400))+'</g>']);
}
html+='</div>\n\n<details>\n<summary>More GitHub stats</summary>\n\n<div align="center">';
const colors=[lime,pink,orange,'#997eff'];
let offset=0;
const strip=top.map(([,v],i)=>{const w=401*v/totalCount;offset+=w;return rect(30+offset-w,87,w-3,15,colors[i],5)}).join('');
const labels=top.map(([k,n],i)=>dot(39,128+i*28,6,colors[i])+txt(58,134+i*28,18,k)+txt(393,134+i*28,18,n)).join('');
tile('languages',460,253,black,'Primary languages excluding forks: '+top.map(p=>p.join(' ')).join(', '),
 cap(30,40,'PRIMARY LANGUAGE',lime,16)+txt(30,70,20,totalCount+' public repos · no forks')+strip+labels,github+'?tab=repositories',50,
 [300,260,txt(20,45,24,'Repo languages')+txt(20,76,19,totalCount+' repos · no forks',muted,400)+top.map(([k,n],i)=>dot(26,112+i*37,6,colors[i])+txt(42,119+i*37,20,k.replace('Other / unclassified','Other / unknown'))+txt(254,119+i*37,20,n)).join('')]);
const active=weekly.filter(n=>n>0).length,peak=Math.max(...weekly);
tile('weeks',460,253,black,active+' active weeks, '+peak+' peak contributions per week',cap(30,40,'PAST YEAR',pink,16)+txt(29,110,58,active)+txt(126,105,22,'active weeks')+txt(29,195,58,peak)+txt(142,190,21,'in the busiest week'),github,50,
 [300,260,txt(20,45,24,'Past year')+txt(20,103,45,active,pink)+txt(20,130,21,'active weeks')+txt(20,188,45,peak,pink)+txt(20,216,20,'contributions at peak')+txt(20,238,19,'in a single week',muted,400)]);
html+='</div>\n</details>\n\n<div align="center">';
{
 const stamp=rect(0,0,144,180,violet)+
  many(12,i=>dot(6+i*12,0,3.5,cream)+dot(6+i*12,180,3.5,cream))+
  many(15,i=>dot(0,6+i*12,3.5,cream)+dot(144,6+i*12,3.5,cream))+
  rect(10,10,124,134,pink)+rect(13,13,118,128,lime)+
  dot(85,58,28,cream)+path('M13 85L44 62L58 73L94 48L131 76V141H13Z','#e16a38')+
  path('M13 98Q42 100 65 82T131 87V141H13Z',violet)+
  path('M13 116Q43 97 78 110T131 99V141H13Z',black)+
  path('M74 92Q102 95 75 102T78 116Q109 126 76 141H45Q93 127 66 118T71 101Q94 96 74 92Z',pink)+
  path('M25 43Q31 41 35 46Q38 39 44 39M47 30Q51 29 54 33Q57 28 61 28','none',black,1.8)+
  cap(16,164,'PURWOKERTO',cream,13)+cap(108,164,'ID',cream,13);
 const cancellation=g(-32,107,'<g opacity=".68">'+many(4,i=>g(0,i*9,path('M-72 0Q-55 -8 -38 0T-4 0T30 0T64 0','none',black,2)))+'</g>',-9);
 const art=stamp+cancellation;
 const label=(x,y)=>g(x,y,path('M0 -15H25V2H0Z M0 -15L12.5 -5L25 -15','none',violet,2)+cap(38,0,'LET’S TALK',violet,17));
 tile('close',920,261,cream,'Building AI is one thing. Making it work is another.',
  label(45,59)+txt(42,133,50,'Building AI is one thing.',black)+txt(42,190,50,'Making it work is another.',violet)+
  g(731,32,art,7),links[2][3],100,
  [480,215,label(26,55)+g(382,16,'<g transform="scale(.49)">'+art+'</g>',7)+
  txt(24,135,34,'Building AI is one thing.',black)+txt(24,176,34,'Making it work is another.',violet)]);
}
for(const [id,name,url] of [['email','Discuss a project',links[2][3]],['portfolio','View portfolio',portfolio],['linkedin','LinkedIn',links[1][3]]]){
 const c=id==='email'?black:cream;
  const symbol=marks[{email:'mail',portfolio:'site',linkedin:'linkedin'}[id]].replaceAll(black,c);
  const label={email:'Email me',portfolio:'Portfolio',linkedin:'LinkedIn'}[id];
  tile(id,306,82,id==='email'?lime:black,label,
   g(44,41,symbol)+txt(71,49,23,label,c)+dot(261,41,18,id==='email'?black:lime)+arrow(261,41,id==='email'?lime:black),url,33.33,
   [220,93,g(41,47,symbol)+txt(67,56,27,label,c)]);
}
write('README.md','<div align="center">'+html+'</div>\n');
