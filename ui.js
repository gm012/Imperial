const $=s=>document.querySelector(s),bar=$('#bar'),menu=$('#menu'),form=$('#brief')
function toggle(on){bar.classList.toggle('open',on);menu.setAttribute('aria-expanded',on);menu.textContent=on?'Close':'Menu'}
menu.onclick=()=>{toggle(!bar.classList.contains('open'));if(bar.classList.contains('open'))$('#nav a').focus()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('open')){toggle(false);menu.focus()}})
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
bar.addEventListener('focusout',()=>setTimeout(()=>{if(!bar.contains(document.activeElement))toggle(false)},0))
window.onresize=()=>{if(innerWidth>900)toggle(false)}
let last=0
function scrollUI(){bar.classList.toggle('solid',scrollY>25);$('#up').classList.toggle('show',scrollY>640);if(Math.abs(scrollY-last)>5){bar.classList.toggle('hide',scrollY>115&&scrollY>last);last=scrollY}}
window.addEventListener('scroll',scrollUI,{passive:true});scrollUI()
$('#up').onclick=()=>document.body.focus({preventScroll:true})
const seeking=location.pathname.endsWith('/candidates.html')||new URLSearchParams(location.search).has('candidate')
if(seeking)document.querySelectorAll('a[href^="contact.html"]').forEach(a=>{const url=new URL(a.href);if(!url.searchParams.has('candidate'))a.href+=url.search?'&candidate':'?candidate'})
const market=$('#region'), field=$('#field')
if(market){
 const us=field.innerHTML,uk='<option value="uk-new-homes-recruitment.html">New homes sales</option>'
 function refresh(){$('.explore').href=field.value+(seeking?'?candidate':'')}
 function change(){field.innerHTML=market.value==='uk'?uk:us;refresh()}
 market.onchange=change;field.onchange=refresh;change()
}
if(form){
 form.hidden=false
 const field=form.elements,update=()=>{$('#question').textContent=field.intent.value==='Hiring'?'Which role are you hiring for, and where? *':'What role and location are you interested in? *';$('#status').textContent=''}
 field.intent.onchange=update
 const params=new URLSearchParams(location.search)
 if(params.has('role'))field.message.value='I’d like to discuss '+params.get('role').slice(0,90)+'. '
 let connected=false
 if(params.has('candidate')){field.intent.value='Candidate';update()}
 if(location.protocol!=='file:' && location.hostname!=='gm012.github.io')fetch('api/status',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(d?.ready===true){connected=true;$('#note').textContent='We use these details to respond to your enquiry. Please send any CV separately by email.';form.querySelector('button').textContent='Send enquiry'}}).catch(()=>{})
 form.onsubmit=async e=>{e.preventDefault();let data=Object.fromEntries(new FormData(form)),status=$('#status')
 if(!data.message.trim()||!data.person.trim()){status.textContent='Please include your name and a short message.';return}
 if(!connected){location.href='mailto:info@imperial-search.com?subject='+encodeURIComponent(data.intent+' enquiry')+'&body='+encodeURIComponent(data.message+'\n\n'+data.person+'\n'+data.email);status.textContent='Send the draft in your email app. If it didn’t open, email info@imperial-search.com directly.';return}
 let button=form.querySelector('button');button.disabled=true;status.textContent='Sending…'
 try{let r=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(18000)});if(!r.ok||!(await r.json()).accepted)throw Error();form.reset();update();status.textContent='Thank you. Your enquiry was accepted for delivery.'}catch{status.textContent='Delivery could not be confirmed. Your details are still here. Please email info@imperial-search.com.'}finally{button.disabled=false}}
}


// Local office time, with independent daylight saving rules.
const clocks=[...document.querySelectorAll('.clock')].map(el=>[el,new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:el.dataset.zone})])
function tick(){
 const now=new Date()
 for(const [el,fmt] of clocks){
 const value=fmt.format(now),[h,m]=value.split(':').map(Number)
 el.querySelector('time').textContent=value+' local'
 el.style.setProperty('--hour',(h*30+m/2)+'deg')
 el.style.setProperty('--minute',(m*6)+'deg')
 }}
if(clocks.length){tick();setInterval(tick,15000)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
document.querySelectorAll('.gallery').forEach(g=>{
 const track=g.querySelector('.reel'),[prev,next]=g.querySelectorAll('button'),progress=g.querySelector('.rail span')
 const paint=()=>{const limit=track.scrollWidth-track.clientWidth;prev.disabled=track.scrollLeft<2;next.disabled=track.scrollLeft>=limit-2;progress.style.width=(track.scrollLeft+track.clientWidth)*100/track.scrollWidth+'%'}
 const shift=sign=>track.scrollBy({left:sign*(track.children[1].offsetLeft-track.children[0].offsetLeft),behavior:reduced.matches?'instant':'smooth'})
 prev.onclick=()=>shift(-1);next.onclick=()=>shift(1)
 track.addEventListener('scroll',paint,{passive:true});new ResizeObserver(paint).observe(track);paint()
 let drag=null,moved=false
 track.addEventListener('dragstart',e=>e.preventDefault())
 track.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'&&e.button===0)drag=[e.clientX,track.scrollLeft]})
 track.addEventListener('pointermove',e=>{if(!drag)return;let dx=e.clientX-drag[0];if(Math.abs(dx)>6&&!moved){moved=true;track.setPointerCapture(e.pointerId);track.classList.add('dragging')}if(moved)track.scrollLeft=drag[1]-dx})
 for(const event of ['pointerup','pointercancel','pointerleave'])track.addEventListener(event,()=>{drag=null;track.classList.remove('dragging')})
 track.addEventListener('click',e=>{if(moved&&e.detail)e.preventDefault();moved=false},true)
})

// Keep the portrait and clocks fixed while the two markers trace their paths.
const pause=document.querySelector('.pause')
if(pause){
 pause.hidden=false
 pause.onclick=()=>{const stopped=pause.closest('.hero').classList.toggle('still')
 pause.title=stopped?'Resume ring animation':'Pause ring animation'
 pause.setAttribute('aria-label',pause.title)}
}
const reading=document.querySelector('.readingbar')
if(reading){
 let queued=false
 function progress(){queued=false;const max=document.documentElement.scrollHeight-innerHeight;reading.style.setProperty('--progress',Math.min(1,Math.max(0,scrollY/Math.max(1,max))))}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(progress)}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);progress()
}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{for(const e of entries){
 if(!e.isIntersecting)continue
 const el=e.target
 observer.unobserve(el)
 if(reduced.matches||el.contains(document.activeElement))continue
 const image=el.matches('img'), title=el.matches('h1,h2')
 const initial=image?{clipPath:'inset(0 0 16% 0 round 28px)',transform:'scale(.965)'}:{opacity:.55,transform:title?'translateY(17px)':'translateY(13px)'}
 const final=image?{clipPath:'inset(0 0 0% 0 round 28px)',transform:'scale(1)'}:{opacity:1,transform:'none'}
 el.animate([initial,final],{duration:image?900:620,easing:'cubic-bezier(.16,1,.3,1)',delay:el.closest('.reel')?Number(el.dataset.sequence||0)*65:0})
 }},{threshold:.06})
 document.querySelectorAll('.reel img').forEach((el,i)=>el.dataset.sequence=i%4)
 document.querySelectorAll('h1,h2,.editorial,.tilepic,.shot,.pad>.row,.pair details,.actions,.find label').forEach(el=>observer.observe(el))
}
document.querySelectorAll('details').forEach(el=>el.addEventListener('toggle',()=>{
 if(el.open&&!reduced.matches)el.querySelector('p')?.animate([{opacity:.25,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:320})
}))


const house=document.querySelector('.elevation')
if(house && 'IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>{
  if(!entries[0].isIntersecting)return
  reveal.disconnect()
  if(reduced.matches)return
  house.querySelectorAll('.drawing path').forEach((stroke,i)=>{
    const n=stroke.getTotalLength()
    if(n)stroke.animate([{strokeDasharray:n+'px',strokeDashoffset:n},{strokeDasharray:n+'px',strokeDashoffset:0}],{duration:1200,delay:i*16,fill:'backwards',easing:'ease-out'})
  })
 },{threshold:.23})
 reveal.observe(house)
}
