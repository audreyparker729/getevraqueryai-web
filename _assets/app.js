const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
$('.menu').onclick = e => e.currentTarget.setAttribute('aria-expanded',$('nav').classList.toggle('open'))
for(const button of all('[data-demo]')) button.onclick=()=>$('#demo').showModal()
for(const button of all('.close')) button.onclick=()=>button.closest('dialog').close()
$('form').onsubmit=e=>{
  e.preventDefault()
  const {person,email,project}=Object.fromEntries(new FormData(e.target))
  $('#draft a').href='mailto:hello@getevraqueryai.com?subject=Demo%20request&body='+encodeURIComponent(person+' ('+email+')\n'+project)
  $('form').hidden=true
  $('#draft').hidden=false
  $('#draft a').focus()
}
$('#edit').onclick=()=>{$('#draft').hidden=true;$('form').hidden=false;$('form input').focus()}
if($('#query')){
 const catalog=[
 ['Docs','Vector search fundamentals','Learn how vector embeddings capture meaning and power semantic search.','Encode each passage and the query with the same model. Rank passages by cosine similarity, then check the top results against real user questions.'],
 ['Guides','Building a vector index','Create and optimize a vector index for fast similarity lookups.','Start with a small exact index as a baseline. Compare approximate neighbors against it before trading recall for faster lookups.'],
 ['API','Vector search endpoint','Run a nearest-neighbor query with a vector and optional metadata filters.','Pass the embedding as a numeric array. Its length must match the dimensions of your indexed records. Limit the response to the nearest five neighbors for a compact list.'],
 ['Docs','Hybrid ranking','Blend keyword matches with semantic similarity.','Use reciprocal rank fusion to combine ranked lists without assuming their scores share a scale.'],
 ['Guides','Chunking long documents','Split source material into searchable passages.','Split at headings first. Include the heading path with each chunk so short passages retain their context.'],
 ['API','Batch ingestion','Add or replace records in an existing index.','Use stable identifiers so a retried batch updates existing records. Retry only failed items.'],
 ['Blog','Measuring retrieval quality','Build a benchmark from real search questions.','Label useful results for each query. Track recall at five to see how often the first screen includes the expected sources.'],
 ['Docs','Metadata filters','Narrow results by category, language or publication date.','Use exact values for category fields. Apply filters before ranking to keep eligible results in the candidate pool.'],
 ['API','List indexes','Retrieve index names and record counts.','Follow the returned cursor until the next page is empty. Keep the same page size across requests.'],
 ['Guides','Autocomplete for product search','Suggest matching titles while a shopper types.','Cancel stale requests and keep the typed text intact when suggestions update.'],
 ['Blog','Inside typo tolerance','How small spelling changes affect keyword ranking.','A small edit budget helps longer terms. Exact matches keep short product codes distinct.'],
 ['API','Delete a record','Remove a document by its unique identifier.','Remove associated chunks as well as the parent document and verify that the source disappears from results.'],
 ['Guides','Search latency profiling','Separate network delay from ranking time.','Measure the time from the first keystroke to paint, then compare it with server timing.'],
 ['Docs','Pagination and sorting','Use stable cursors across ordered results.','Add an identifier as the final sort field to resolve ties between records with equal scores.'],
 ['Blog','Index freshness after sync','Track delays between a source update and searchable content.','Compare source revision timestamps with the first query that returns the updated passage.'],
 ['Blog','Citations in AI answers','Link generated responses to supporting documents.','Retain the original URL and section heading at ingestion time so readers can verify a passage.']
 ].map(([category,title,snippet,body],i)=>({category,title,snippet,body,date:'2026-12-'+(11+(i*7)%16)}))
 const icons={Docs:'M5 3h9l5 5v13H5z M14 3v6h5 M9 13h6m-6 4h4',Guides:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',API:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',Blog:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4'}
 let category='All',panel=-1
 const tabs=all('.console button').slice(0,2)
 const q=$('#query')
 function near(a,b){
   if(a.length<4||Math.abs(a.length-b.length)>1)return false
   if(a.length>b.length)[a,b]=[b,a]
   let i=0
   while(i<a.length&&a[i]===b[i])i++
   return a.slice(i+Number(a.length===b.length))===b.slice(i+1)
 }
 function render(){
  const start=performance.now(),sort=$('select').value
  const terms=q.value.toLowerCase().match(/[a-z0-9]+/g)||[]
  const hits=[]
  for(const item of catalog){
   if(category!=='All'&&item.category!==category)continue
   const title=item.title.toLowerCase(),full=title+' '+item.snippet.toLowerCase()
   const words=full.match(/[a-z0-9]+/g)
   const scores=terms.map(t=>title.includes(t)?3:full.includes(t)?2:words.some(w=>near(t,w))?1:0)
   if(scores.every(Boolean)&&(!q.value.trim()||terms.length))hits.push({...item,score:scores.reduce((a,b)=>a+b,0)})
  }
  hits.sort((a,b)=>sort==='Newest'?b.date.localeCompare(a.date):sort==='Relevance'?b.score-a.score:a.title.localeCompare(b.title))
  const time=performance.now()-start
  $('[role=status]').innerHTML=hits.length+' result'+(hits.length===1?'':'s')+' in <b>ϟ '+(time<0.1?'&lt;0.1':time.toFixed(1))+' ms</b>'
  const highlight=s=>s.replace(/[a-z0-9]+/gi,w=>terms.some(t=>w.toLowerCase().includes(t)||near(t,w.toLowerCase()))?'<mark>'+w+'</mark>':w)
  $('#results').innerHTML=hits.map(({category:c,title,snippet})=>`<button class="row"><svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[c]}"/></svg><span><strong>${highlight(title)}</strong><span>${highlight(snippet)}</span></span><i>›</i></button>`).join('')||'<p>No results. Try a different term or category.</p>'
  all('.row').forEach((el,i)=>el.onclick=()=>{
   const h=hits[i]
   $('#article small').textContent=h.category+' · '+h.date
   $('#article h2').textContent=h.title
   all('#article p').forEach((p,j)=>p.textContent=j?h.body:h.snippet)
   $('#article').showModal()
  })
  all('#facets button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===category))
  tabs.forEach((b,i)=>b.setAttribute('aria-expanded',panel===i))
  $('#inspect').hidden=panel<0
  $('#inspect').textContent=JSON.stringify(panel===0?{total:hits.length,hits}:{query:q.value,category,sort},null,2)
  $('#expand').textContent=panel<0?'⌄':'⌃'
 }
 for(const name of ['All',...Object.keys(icons)]){
  const b=document.createElement('button')
  b.textContent=name;b.onclick=()=>{category=name;render()};$('#facets').append(b)
 }
 tabs.forEach((b,i)=>b.onclick=()=>{panel=panel===i?-1:i;render()})
 $('#expand').onclick=()=>{panel=panel<0?0:-1;render()}
 q.oninput=$('select').onchange=render
 $('#clear').onclick=()=>{q.value='';q.focus();render()}
 all('[data-term]').forEach(b=>b.onclick=()=>{category='All';q.value=b.dataset.term;render();q.focus()})
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!$('dialog[open]')&&e.target!==q){e.preventDefault();q.select();q.focus()}})
 render()
}
if($('.code')){
 const samples=[
 `const response = await fetch(
  "/search?q=vector&category=Docs"
);
const { hits } = await response.json();
console.log(hits);`,
 `import requests

params = {"q": "vector", "category": "Docs"}
response = requests.get(base_url + "/search", params=params)
print(response.json()["hits"])`,
 `curl --get "$BASE_URL/search" \\
  --data-urlencode "q=vector" \\
  --data-urlencode "category=Docs"`]
 const langs=all('.code button:not(#copy)')
 langs.forEach((b,i)=>b.onclick=()=>{
   langs.forEach(el=>el.setAttribute('aria-pressed',el===b))
   $('.code pre').textContent=samples[i]
   $('#copy').textContent='Copy'
 })
 langs[0].click()
 $('#copy').onclick=async e=>{
   const b=e.currentTarget
   try{await navigator.clipboard.writeText($('.code pre').textContent);b.textContent='Copied'}
   catch{window.getSelection().selectAllChildren($('.code pre'));b.textContent='Selected'}
 }
 all('.billing button').forEach((b,i)=>b.onclick=()=>{
   all('.billing button').forEach(el=>el.setAttribute('aria-pressed',el===b))
   all('[data-price]').forEach(el=>{
     el.textContent='$'+el.dataset.price*(i?10:1)
     el.nextSibling.textContent=i?' / year':' / month'
   })
 })
}
