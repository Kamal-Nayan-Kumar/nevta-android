import React,{useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
function B(props) { return <button type="button" data-slot="button" {...props} /> }
import {BookOpen,Mic,Search,ChevronRight,Volume2,VolumeX,ArrowLeft,Gift,MapPin,X,ArrowRight,CalendarDays,Square} from 'lucide-react'
const dates={'2024':'10 जनवरी 2024','2025':'15 जून 2025'}
const eventName=y=>(y==='2024'?'दादी':'दादा')+' की पुण्यतिथि'
const village=r=>r.village||'गाँव दर्ज नहीं'
const label=r=>r.name+'। '+village(r)+'। '+eventName(r.year)+'। '+dates[r.year]+'। क्रमांक '+r.no
const detail=r=>label(r)+'। '+(r.cash?r.cash+' रुपये नकद':'नकद राशि दर्ज नहीं है')+'। '+(r.gifts?r.gifts.replace(/kg/g,'किलो'):'सामान दर्ज नहीं है')
const limit=4
const digits=s=>s.replace(/[०-९]/g,c=>'०१२३४५६७८९'.indexOf(c))
const choices=[['1','एक','पहला','पहली','पहले'],['2','दो','दूसरा','दूसरी','दूसरे','दुसरा'],['3','तीन','तीसरा','तीसरी','तीसरे'],['4','चार','चौथा','चौथी','चौथे']]
const aliasId='nevta.local.aliases.v2'
function loadAliases(){
 try{const v=JSON.parse(localStorage.getItem(aliasId)||'[]');return Array.isArray(v)?v.filter(a=>a?.key&&a?.id&&a?.label):[]}catch{return []}
}
const aliasKey=t=>neotaSearch.parse(t).words.join('')||neotaSearch.normalize(t).trim()
function App(){
 const [q,Q]=useState(''),[list,L]=useState(null),[row,R]=useState(null),[page,P]=useState(0),[busy,A]=useState(false),[sound,S]=useState(true),[msg,M]=useState(''),[year,Y]=useState('')
 const [mode,Mode]=useState('match'),[extra,Extra]=useState([]),[picker,Picker]=useState(''),[saved,Save]=useState(loadAliases),[nick,Nick]=useState(''),[heard,Heard]=useState('')
 const area=year?rows.filter(r=>r.year===year):rows
 function storeAliases(a){
   try{localStorage.setItem(aliasId,JSON.stringify(a));Save(a);Nick('');M('बदलाव इस फ़ोन में सहेजा गया।');setProblem('')}
   catch{M('इस फ़ोन में नाम सेव नहीं हो पाया।')}
 }
 function remember(){
   const label=nick.trim(),key=aliasKey(label)
   if(key.length<2||/\d/.test(key)||neotaSearch.parse(label).years.length)return M('कृपया कोई अलग छोटा नाम लिखें।')
   storeAliases([...saved.filter(a=>a.id!==row.id||a.key!==key),{label,key,id:row.id}])
 }
 function browse(by){
   stop();Picker(picker===by?'':by);M('');window.scrollTo(0,0)
 }
 const indexKey=(r,by)=>by==='गाँव'?village(r).trim():r.name.trim()[0]
 const index=picker?[...new Set(area.map(r=>indexKey(r,picker)))].sort((a,b)=>a.localeCompare(b,'hi')):[]
 const filters=<div className="filters">{['गाँव','अक्षर'].map(k=><B key={k} aria-expanded={picker===k} onClick={()=>browse(k)}>{k==='गाँव'?<MapPin/>:'अ'} {k} से खोजें</B>)}</div>


 const rec=useRef(),input=useRef(),native=window.Native
 const shown=list?.slice(page*limit,page*limit+limit)||[]
 const stop=()=>native?native.stop():window.speechSynthesis?.cancel()
 window.voiceUnavailable=()=>M('हिंदी आवाज़ उपलब्ध नहीं है। फ़ोन की आवाज़ सेटिंग जाँचें।')
 function say(t,force=false){
   stop()
   if(!force&&!sound)return
   if(native)return native.speak(t)
   if(!window.speechSynthesis)return window.voiceUnavailable()
   let u=new SpeechSynthesisUtterance(t);u.lang='hi-IN';u.rate=.93
   u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))window.voiceUnavailable()}
   speechSynthesis.speak(u)
 }
 function options(a,p=0){
   if(!a.length)return 'गाँव का नाम बोलिए, या नाम का पहला अक्षर चुनिए।'
   return (a.length===1?'क्या ये सही हैं? ':a.length+' विकल्प हैं। ')+a.slice(p*limit,p*limit+limit).map((r,i)=>'विकल्प '+(i+1)+'। '+label(r)).join('। ')+'। नंबर या गाँव बताइए।'+(a.length>(p+1)*limit?' या अगला बोलिए।':'')
 }
 function clear(){stop();Mode('match');Extra([]);Picker('');Heard('');Nick('');Q('');L(null);R(null);P(0);M('');Y('');window.scrollTo(0,0)}
 function open(r){Nick('');Picker('');M('');R(r);say(detail(r));window.scrollTo(0,0)}
 function display(a,t,auto=false,kind='match',others=[],alt='',at=0){
    Picker('');Mode(kind);Extra(others);Heard(alt);setProblem('')
    Q(t);L(a);R(null);P(at);M('');window.scrollTo(0,0)
    if(a.length===1&&auto)open(a[0]);else say((kind==='suggest'?'ये मिलते-जुलते नाम हैं। पहले सही एंट्री चुनें। ':'')+options(a,at))
 }
 function find(t,voice=false,alts=[]){
   t=digits(t.trim()); if(!t)return input.current?.focus()
   if(voice&&/^(नई खोज|फिर से खोजो|वापस|होम)$/.test(t))return clear()
   if(voice&&row&&/^(दोबारा|फिर से|सुनाओ)/.test(t))return say(detail(row),true)
   if(voice&&list?.length&&!row&&!picker){
     if(extra.length&&/^(और|बाकी|और नाम|और दिखाओ|मिलते जुलते नाम)$/.test(t))
       return display([...list,...extra],q,false,'suggest',[],'',Math.floor(list.length/limit))
     const n=choices.findIndex(s=>s.includes(t.replace(/(विकल्प|नंबर|नम्बर|वाला|वाली|वाले|दिखाओ|बताओ|है|का)/g,'').trim()))
     if(n>=0&&shown[n])return open(shown[n])
     if(n>=0||/^[0-9]{1,2}$/.test(t)){M('दिख रहे विकल्पों में से नंबर चुनें।');say(options(list,page));return}
     if(list.length===1&&/^(हाँ|हां|सही|हाँ सही है|हां सही है)$/.test(t))return open(list[0])
     if(/^(अगल|आगे)/.test(t)&&list.length>(page+1)*limit)return turn(page+1)
     if(/^पिछल/.test(t)&&page)return turn(page-1)
     const f=neotaSearch.parse(t)
     const key=f.words.join('')
     const sub=list.filter(r=>(!f.years.length||f.years.includes(r.year))&&
       (key?neotaSearch.tokens(r.village).join('')===key:f.years.length))
     if(sub.length)return display(sub,q+' · '+t,mode==='match'&&alts.length===0,mode)
     if(key&&list.length>1&&!alts.length&&/(गाँव|गांव|वाले|वाला|वाली|gaon|wala|village)/i.test(t)){
       const altVillages=lookup(list.filter(r=>r.village).map(r=>({...r,name:r.village,village:''})),[t])
       if(altVillages.best.length){
         const narrowed=list.filter(r=>altVillages.best.some(v=>v.id===r.id))
         const independent=lookup(area,[t],saved)
         if(narrowed.length&&narrowed.length<list.length&&!independent.best.some(r=>neotaSearch.exact(r,t)))
           return display(narrowed,q+' · '+t,false,'suggest',independent.best.filter(r=>!narrowed.includes(r)))
       }
     }
     if(f.years.length&&!key)return display([],q+' · '+t,false,'browse')
   }
   const x=lookup(area,[t,...alts],saved)
   display(x.best,t,x.auto,x.mode,x.more,x.heard!==t?x.heard:'')
 }
 function turn(p){P(p);M('');say(options(list,p));window.scrollTo(0,0)}
 const [problem,setProblem]=useState(''),[stage,setStage]=useState('')
 window.micReady=()=>setStage('अब बोलिए…')
 window.micProcessing=()=>setStage('खोज रहे हैं…')
 window.failed=(reason='empty')=>{
   A(false);setProblem(reason)
   M(({permission:'माइक की अनुमति दें। सेटिंग्स में अनुमतियाँ → माइक्रोफ़ोन चुनें।',
   service:'फ़ोन की आवाज़ पहचान सेवा नहीं चल पाई। दूसरा माइक आज़माएँ या कीबोर्ड का माइक दबाएँ।',
   network:'इंटरनेट जाँचें या फ़ोन में हिंदी की ऑफ़लाइन आवाज़ पहचान डाउनलोड करें।',
   language:'फ़ोन की आवाज़ पहचान सेटिंग में हिंदी (भारत) जोड़ें।',
   busy:'माइक चालू करें और दूसरी ऐप में रिकॉर्डिंग बंद करके फिर कोशिश करें।',
   timeout:'जवाब नहीं मिला। दूसरा माइक आज़माएँ।',cancel:'',empty:'आवाज़ साफ़ नहीं मिली। माइक दबाकर फिर बोलें।'})[reason]??'फिर कोशिश करें।')
 }
 window.heard=t=>{
   A(false);const a=[...new Set((Array.isArray(t)?t:[t]).filter(v=>typeof v==='string'&&v.trim()).map(v=>digits(v.trim())))].slice(0,5)
   if(a.length)find(a[0],true,a.slice(1));else window.failed()
 }
 window.goBack=()=>{if(picker){Picker('');return}if(row){stop();R(null);M('')}else if(list)clear();else native?.closeApp()}
 function listen(){
   stop();M('')
   if(busy){native?.cancelMic?.();rec.current?.abort();A(false);return}
   input.current?.blur();setProblem('');setStage(native?'माइक चालू हो रहा है…':'सुन रहे हैं…')
   A(true)
   try{
    if(native)return native.listen()
    const Engine=window.SpeechRecognition||window.webkitSpeechRecognition
    if(!Engine){A(false);M('यहाँ माइक उपलब्ध नहीं है। कीबोर्ड का माइक इस्तेमाल करें।');return}
    const a=rec.current=new Engine();a.lang='hi-IN'
    a.maxAlternatives=5; a.onresult=e=>window.heard(Array.from(e.results[0],v=>v.transcript))
    a.onerror=e=>window.failed(({'not-allowed':'permission',network:'network',aborted:'cancel'})[e.error])
    a.onend=()=>A(false);a.start()
   }catch{window.failed()}
 }
 const home=!list
 const mic=<B type="button" className={'mic '+(busy?'live':'')} onClick={listen} aria-label={busy?'रोकें':'बोलकर खोजें'}>{busy?<Square/>:<Mic/>}</B>
 return <main>
 <header><B className="brand" onClick={clear}>{home?<BookOpen/>:<ArrowLeft/>}नेवता{demoBuild ? ' · डेमो' : ''}</B>
 <B className="audio" aria-label="आवाज़" aria-pressed={sound} onClick={()=>{stop();S(!sound);M('')}}>{sound?<Volume2/>:<VolumeX/>}{sound?'आवाज़ चालू':'आवाज़ बंद'}</B></header>
 {home&&!picker&&<section className="hero">
 <h1>किसका नेवता देखना है?</h1>
 <p>{busy?stage:'माइक दबाकर नाम या गाँव बोलें'}</p>
 <div className="stage">{[false,true].map((rev,i)=><React.Fragment key={i}><div className="wave">{[5,10,17,8,23,35,17,28,11].map((h,j)=><i key={j} style={{height:h}}/>)}</div>{!rev&&mic}</React.Fragment>)}</div>
 <div className="example">“आरव सिंह का नेवता कितना है?”</div></section>}
 <form onSubmit={e=>{e.preventDefault();input.current.blur();find(q)}}><div className="field"><Search/><input aria-label="नाम या गाँव" ref={input} value={q} enterKeyHint="search" placeholder={year?year+' में खोजें':'नाम या गाँव लिखें'} onChange={e=>Q(e.target.value)}/>{q&&<B aria-label="हटाएँ" type="button" onClick={()=>{Q('');input.current.focus()}}><X/></B>}<B type="submit" className="submit" aria-label="खोजें"><ArrowRight/></B></div>{(!home||picker)&&mic}</form>
 <div role="status">{msg||(!home&&busy?stage:'')}</div>
 {msg&&problem&&native&&<div>{problem==='permission'?<B className="back" onClick={()=>native.micSettings()}>सेटिंग्स खोलें</B>:<B className="back" onClick={()=>{stop();M('');setStage('सुन रहे हैं…');A(true);native.alternative()}}>दूसरा माइक आज़माएँ</B>}</div>}
 {picker?<><h2>{picker==='गाँव'?'गाँव चुनें':'नाम का पहला अक्षर चुनें'}</h2>
 <B className="back" onClick={()=>Picker('')}><ArrowLeft/> वापस</B>
 <div className="index">{index.map(k=><B key={k} onClick={()=>display(area.filter(r=>indexKey(r,picker)===k),k,false,'index')}>{k}</B>)}</div></>:home?<><h2>नेवता की सूचियाँ</h2><div className="panel">{Object.keys(dates).reverse().map(y=>{
 let a=rows.filter(r=>r.year===y)
 return <B className="date" key={y} onClick={()=>{Y(y);Mode('index');Extra([]);L(a);P(0);Q('');M('');stop()}}><span className="icon"><CalendarDays/></span><strong>{eventName(y)}<small>{dates[y]}</small></strong><small>{a.length} नाम</small><ChevronRight/></B>})}</div>{filters}</>:
 row?<><B className="back" onClick={()=>{stop();R(null);M('')}}><ArrowLeft/> सूची देखें</B>
 <article><small>{eventName(row.year)}<br/>{dates[row.year]} · क्रमांक {row.no}</small><h1>{row.name}</h1><p><MapPin/>{village(row)}</p>
 <div className="money">{row.cash?'₹'+row.cash:'रकम दर्ज नहीं है'}</div>
 <p><Gift/>{row.gifts||'सामान दर्ज नहीं है'}</p></article>
 <B className="read" onClick={()=>say(detail(row),true)}><Volume2/>फिर से सुनें</B>
 <details key={row.id}><summary>घर का नाम जोड़ें या हटाएँ</summary>
 <p>यह नाम सिर्फ़ इस फ़ोन पर इसी एंट्री के लिए रहेगा।</p>
 {saved.filter(a=>a.id===row.id).map(a=><div key={a.key}>{a.label} <B className="back" onClick={()=>storeAliases(saved.filter(b=>b!==a))}>हटाएँ</B></div>)}
 <div className="field"><input aria-label="घर का नाम" value={nick} onChange={e=>Nick(e.target.value)} maxLength={45} placeholder="घर का नाम लिखें"/><B onClick={remember}>सेव करें</B></div>
 </details></>:
 <><h2>{year?eventName(year)+' · '+dates[year]+' · ':''}{list.length?mode==='suggest'?'मिलते-जुलते विकल्प':list.length===1?'क्या ये सही हैं?':list.length+' एंट्रियाँ मिलीं':'गाँव या अक्षर से खोजें'}</h2>
 {heard&&<p>ऐसा भी सुनाई दिया — {heard}</p>}
 <p>{list.length?'नाम चुनें या माइक दबाकर नंबर बोलें।':'सही पहचान के लिए गाँव बोलें या नीचे से चुनें।'}</p>
 {!list.length&&<>{filters}<B className="back" onClick={()=>display(area,'',false,'index')}>पूरी सूची देखें</B>
 {year&&<B className="back" onClick={()=>{Y('');let x=lookup(rows,[q],saved);display(x.best,q,false,x.mode,x.more)}}>दोनों साल में खोजें</B>}</>}
 {shown.map((r,i)=><B className="option" key={r.id} onClick={()=>open(r)}><span className="num">{i+1}</span><span>{r.name}<small>{village(r)} · क्र. {r.no}<br/>{eventName(r.year)} · {r.year}</small></span><ChevronRight/></B>)}
 {list.length>limit&&<nav><B disabled={!page} onClick={()=>turn(page-1)}>पिछला</B>{page+1} / {Math.ceil(list.length/limit)}<B disabled={list.length<=(page+1)*limit} onClick={()=>turn(page+1)}>अगला</B></nav>}
 {!!extra.length&&<B className="others" onClick={()=>display([...list,...extra],q,false,'suggest',[],'',Math.floor(list.length/limit))}>और मिलते-जुलते नाम ({extra.length})</B>}
 {!!list.length&&filters}
 {!!list.length&&<B className="back"  onClick={()=>say(options(list,page),true)}><Volume2/> विकल्प सुनें</B>}</>}
 {!home&&<B className="back" onClick={clear}><Search/>नई खोज</B>}
 </main>
}
createRoot(document.getElementById('app')).render(<App/>)
