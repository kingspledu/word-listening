const fs=require('fs'),cp=require('child_process'),vm=require('vm');
const path='myweirdschool0203.html';const original=fs.readFileSync(path,'utf8');
const hashes=cp.execFileSync('git',['log','--format=%H','--',path],{encoding:'utf8'}).trim().split('\n');
const lessons=[],seen=new Set();
for(const hash of hashes){
 const html=cp.execFileSync('git',['show',hash+':'+path],{encoding:'utf8',maxBuffer:5e6});
 let title=html.match(/<h1>(.*?)<\/h1>/s)?.[1]||html.match(/<title>(.*?)<\/title>/s)?.[1];
 title=title.replace(/&amp;/g,'&');
 let book=Number(title.match(/#(\d+)/)?.[1]);if(!book&&/^7&8/.test(title))book=2;
 if(!book)throw Error('Unknown book '+title);
 const raw=html.match(/const tests\s*=\s*(\[[\s\S]*?\]);\s*(?:const toast|\nconst toast)/)?.[1];
 if(!raw)throw Error('Data missing '+hash);
 const tests=JSON.parse(JSON.stringify(vm.runInNewContext(raw)));
 const key=title.toLowerCase();
 // The introductory and Halloween worksheet sets share a title but contain different lessons.
 const intro=hash.startsWith('2873e5d');if(seen.has(key)&&!intro)continue;
 if(!intro)seen.add(key);
 if(book===2&&!title.includes('#'))title='My Weird School #2-'+title;
 if(intro)title+=' — 도입 학습';
 lessons.push({id:'lesson-'+hash.slice(0,7),title,sourceCommit:hash,tests,book});
}
const books=[...new Set(lessons.map(l=>l.book))].sort((a,b)=>a-b).map(number=>({number,title:'My Weird School #'+number,chapters:lessons.filter(l=>l.book===number).sort((a,b)=>{
 const order=l=>l.title.includes('도입 학습')?0:Number(l.title.match(/#\d+-(?:ch\s*)?(\d+)/i)?.[1]||1);
 return order(a)-order(b);
}).map(({book,...l})=>l)}));
const library={schemaVersion:1,books};fs.writeFileSync('listening-library.json',JSON.stringify(library,null,2)+'\n');
const total=lessons.reduce((n,l)=>n+l.tests.reduce((m,t)=>m+t.items.length,0),0);
let html=original.replace(/<title>[\s\S]*?<\/title>/,'<title>My Weird School · TTS Library</title>');
html=html.replace(/<h1>[\s\S]*?<\/h1>/,'<h1>My Weird School<br>TTS Library</h1>');
html=html.replace(/<p class="subtitle">[\s\S]*?<\/p>/,`<p class="subtitle">책 → 챕터 → TEST를 펼친 뒤 한글 뜻을 눌러 영어를 들어 보세요.</p><p class="library-count">${books.length}권 · ${lessons.length}개 학습 세트 · ${total}개 듣기 버튼</p>`);
html=html.replace(/<div class="book-list">[\s\S]*?<\/main>/,'<div class="book-list" id="bookList"></div></main>');
const extra=`
.library-count{color:var(--muted);font-size:.9rem}.chapter-list{display:grid;gap:14px}.chapter-card{border:1px solid var(--line);border-radius:20px;background:#fff;overflow:hidden}.chapter-head{padding:20px;font-weight:800;font-size:1.05rem;line-height:1.5;cursor:pointer}.chapter-content{padding:0 16px 16px}.book-head{display:list-item;list-style-position:inside;line-height:1.4}.book-head::marker{font-size:.8em}summary:focus-visible{outline:3px solid #7458e8;outline-offset:-4px}.unit-head{display:list-item;list-style-position:inside;line-height:1.5}.unit-card[open]>.unit-head{margin-bottom:18px}.word-button{padding:18px 14px;line-height:1.55;overflow-wrap:anywhere}.word-button:last-child{grid-column:1/-1;font-size:1.05rem;font-weight:750}.unit-card{border:1px solid var(--line);box-shadow:none}details:not([open])>summary{margin-bottom:0}.book-content{padding:18px}@media(max-width:520px){.book-content{padding:10px}.chapter-head{padding:16px;font-size:1rem}.chapter-content{padding:0 8px 8px}.unit-card{padding:16px}.book-head{font-size:1.15rem}.word-button{font-size:1rem}}
`;
html=html.replace('</style>',extra+'</style>');
const tts=original.slice(original.indexOf('function showToast'),original.indexOf('</script>')).replace("speechSynthesis?.cancel()","window.speechSynthesis?.cancel()");
const render=`
const library=JSON.parse(document.getElementById('libraryData').textContent);
const toast=document.getElementById('toast');let activeButton=null,toastTimer=null;
function stopSpeaking(){window.speechSynthesis?.cancel();clearActiveButton()}
function fold(className,label){const d=document.createElement('details');d.className=className;const s=document.createElement('summary');s.textContent=label;d.appendChild(s);d.addEventListener('toggle',()=>{if(!d.open)stopSpeaking()});return[d,s]}
function renderLibrary(){const list=document.getElementById('bookList');library.books.forEach(book=>{
 const[b,bs]=fold('book-card',book.title);bs.className='book-head';
 const chapters=document.createElement('div');chapters.className='book-content chapter-list';
 book.chapters.forEach(chapter=>{const[c,cs]=fold('chapter-card',chapter.title);cs.className='chapter-head';c.id=chapter.id;
 const units=document.createElement('div');units.className='chapter-content unit-list';
 chapter.tests.forEach(({test,items})=>{const[u,us]=fold('unit-card','TEST '+test+' · '+items.length+' ITEMS');us.className='unit-head';
 const grid=document.createElement('div');grid.className='number-grid';items.forEach(([english,korean])=>{const button=document.createElement('button');button.className='word-button';button.type='button';button.textContent=korean;button.title=english;button.dataset.speech=english;button.setAttribute('aria-label',korean+': 영어 발음 듣기');button.addEventListener('click',()=>speak(button.dataset.speech,button));grid.appendChild(button)});u.appendChild(grid);units.appendChild(u)});
 c.appendChild(units);chapters.appendChild(c)});b.appendChild(chapters);list.appendChild(b)})}renderLibrary();
`;
html=html.replace(/<script>[\s\S]*?<\/script>/,`<script type="application/json" id="libraryData">${JSON.stringify(library).replace(/</g,'\\u003c')}</script><script>${render}${tts}</script>`);
fs.writeFileSync(path,html.replace(/\r?\n/g,'\r\n'));
console.log(JSON.stringify({books:books.length,lessons:lessons.length,buttons:total}));console.log(books.map(b=>({book:b.number,chapters:b.chapters.map(c=>c.title)})));
