function eventFilter(text) {
  return String(text).replace(/(^|\s)(दादी|दादि|दादा|daadi|dadi|daada|dada)(?:जी|ji)?(?=\s|$|[।?,])/giu,
    (_,space,who)=>space+(/ी|ि|i$/i.test(who)?'2024':'2025'))
    .replace(/पुण्य\s*तिथि|punya\s*tithi|\b(?:par|mein|me)\b|(?:^|\s)पर(?=\s|$)/gi,' ')
}
// Offline lookup. Never combine records, even if names and villages match.
const neotaSearch = (() => {
  const normalize = text => String(text ?? '').toLowerCase().normalize('NFD').replace(/़/g,'').replace(/[०-९]/g,d=>d.charCodeAt(0)-2406);
  const ignored = new Set(normalize(
    'नेग नेगीया नेवता नेवतवा नेवत निउता नेउता नेउतवा न्योते चढ़ा चढ़ाया चढ़ाए चढवले दिया दिए देले रहलन रहले रहली रहलें केतना कतेना काहे इनकर उनकर ओकर इनके उनके उसका इसका देखिये देखिए बताइयो बताये दीजिए दीजिये देना निकाल निकालो निकालिए याद जानते हो करेगा मिलेगा देखना बताना था जी साहब भैया अरे देकर कितना चेक देख बतावा बाबूजी रहे न पैसा लाए लेकर आए लाया गया था बता दीं बतला सुनाओ ' +
    'kar karke kijiye de dijiye dekh dikha batao bataiye neg nyot nevata nevtta diya kitna bataiye bataiyein dijiye batana dikhaiye check please record details paisa kitane kitna diye kaun sa dekho hai sahab bhai chacha babu ji ' +
    'नेवता नेवते नेवटा नियोता न्योता न्यौता नेओता नेउता नेउत नेओत नेवतो नेवतन नेता नौता नेओटा का की के को से में वाला वाले वाली गांव गाँव ग्राम पता शहर निवासी रहने ' +
    'कितना कितनी कितने कौन किस कहाँ कहां क्या कित्ता है हैं था थी थे होगा ने दिया दिए दी दीं हुआ मिला लगाया लिखा आया गए गये और या जी श्री श्रीमान साहेब ' +
    'रुपया रुपए रुपये पैसा पैसे नकद नगद कैश राशि रकम सामान सामग्री उपहार कपड़ा कपड़े कुछ भी सारा पूरा कुल टोटल हिसाब विवरण लिस्ट सूची डिटेल डिटेल्स ' +
    'दिखाओ दिखाइए दिखा दिखाएं बताना बताओ बताइए बताइये बताएं बता बोलो बोल सुनाओ सुनाइए खोजो खोज खोजिए ढूंढो ढूँढो देखो चेक सर्च करो कर दो मुझे हमको जरा ज़रा कृपया मेरा मेरे हमें भाई साल सन वर्ष पुण्य तिथि पुण्यतिथि इनका उनका उन्होंने किसने ' +
    'केतना कतना कइतना केतने बा बाड़न बाटे बाड़े ह हवे दिहले देले रहल रहे रउआ ई इ करऽ बताव बताईं बताई केकर ' +
    'neota nevta newta newata nevata nyota nyauta niyota neuta ka ki ke se ko ne kaun kya kitna kitne kitni hai tha diya diye batao bataye dikhao bata mujhe ji shri gaon gav gaav wala wale wali village year cash gifts amount rupees paisa paise of the for what how much did give is show me find search'
  ).split(/\s+/));
  const aliases = new Map(Object.entries({
    'ujala':'उजाला','nagar':'नगर','adarshpur':'आदर्शपुर',
    'kavya':'काव्या','ishaan':'ईशान','सिंघजी':'सिंह','सिंगजी':'सिंह',
    'aarav':'आरव','arav':'आरव',
    'mehra':'मेहरा','neel':'नील','anika':'अनिका','ruhi':'रूही','sen':'सेन','कु':'कुमार','डॉ':'डॉक्टर','dr':'डॉक्टर','doctor':'डॉक्टर','सिंघ':'सिंह','सिंहजी':'सिंह',
    'सिह':'सिंह','सिंग':'सिंह','sing':'सिंह','singh':'सिंह','kumar':'कुमार','yadav':'यादव',
  }));
  const sounds = {};
  function letters(chars, values) {
    [...chars].forEach((c,i) => { sounds[c] = values.split(' ')[i]; });
  }
  letters('कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह','k kh g gh n ch chh j jh n t th d dh n t th d dh n p ph b bh m y r l v sh sh s h');
  letters('अआइईउऊऋएऐओऔािीुूृेैोौंँॉ','a a i i u u ri e ai o au a i i u u ri e ai o au n n o');
  function key(word) {
    return [...word].map(c => sounds[c] ?? c).join('').replace(/्/g,'')
      .replace(/ee/g,'i').replace(/oo/g,'u').replace(/w/g,'v').replace(/a/g,'').replace(/sh/g,'s');
  }
  function tokens(text) {
    return (normalize(text)
      .match(/[\p{L}\p{M}0-9]+/gu)||[]).filter(w => !ignored.has(w)).map(w => aliases.get(w)||w);
  }
  function parse(text) {
    text = eventFilter(text);
    const words = tokens(normalize(text).replace(/दो हजार चौबीस/g,'2024').replace(/दो हजार पच्चीस/g,'2025'));
    const years = words.filter(w=>/^\d{4}$/.test(w));
    return {years, words: words.filter(w=>!years.includes(w))};
  }
  const cache = new WeakMap();
  function fields(row) {
    if (cache.has(row)) return cache.get(row);
    const names = tokens(row.name), places = tokens(row.village);
    const terms = new Map();
    for (const group of [names,places]) {
      for(let i=0;i<group.length;i++){
        let term = '';
        for (let j=i;j<Math.min(i+4,group.length);j++){
          term+=group[j];
          terms.set(term,key(term));
        }
      }
    }
    const entry = {names,terms};
    cache.set(row,entry);
    return entry;
  }
  function similarity(word,terms,a) {
    if(terms.has(word))return 100
    if(a.length>=2)for(const b of terms.values())if(a===b)return 95
    return 0
  }
  function rank(rows,text) {
    const {words,years}=parse(text);
    if((!words.length && !years.length) || words.length>16 || words.some(w=>w.length>60)) return [];
    const keys=words.map(key);
    const hits=[];
    for(const row of rows){
      if(years.length && !years.includes(String(row.year))) continue;
      const {names,terms}=fields(row);
      let confidence=100, score=0;
      for(let i=0;i<words.length;i++){
        let word=words[i];
        if(i+1<words.length && (!terms.has(word) || !terms.has(words[i+1])) && terms.has(word+words[i+1])) word+=words[++i];
        const s=similarity(word,terms,keys[i]);
        confidence=Math.min(s,confidence);
        if(!s) break;
        score+=s+(names.includes(word)?2:0);
      }
      if(names.join(' ')===words.join(' ')) score+=8;
      if(confidence) hits.push({row,confidence,score});
    }
    return hits.sort((a,b)=>b.confidence-a.confidence || b.score-a.score).map(h=>h.row);
  }
  function exact(row,text) {
    const {words,years}=parse(text);
    if(!words.length || (years.length && !years.includes(String(row.year)))) return false;
    const {names,terms}=fields(row);
    return names.length>0 && names.every(n=>words.includes(n)) && words.every(w=>terms.has(w));
  }
  return {rank,exact,parse,normalize,key,fields,tokens};
})();
function searchRows(rows,query) { return lookup(rows,[query]).best; }
function isExactMatch(row,query) { return neotaSearch.exact(row,query); }

// Expanded retrieval is independent of direct answer eligibility.
const lookup = (() => {
 const {parse,normalize,key,fields,rank,exact}=neotaSearch
 const generic=new Set(['सिंह','यादव','कुमार','कुशवाहा','बाबू','चाचा','देवी','साह','जी'])
 const prepared=new WeakMap()
 const phon=w=>key(w.replace(/x/g,'ks').replace(/ey$/,'i')).replace(/(.)\1+/g,'$1').replace(/ph/g,'f').replace(/chh/g,'ch')
 function grams(s){
   const result=new Set()
   for(let i=0;i<s.length-2;i++)result.add(s.slice(i,i+3))
   return result
 }
 function term(w){
   const p=phon(w)
   return {w,p,g:grams(p)}
 }
 function get(r){
   if(!prepared.has(r)){
     const f=fields(r)
     prepared.set(r,{name:f.names.join(''),literal:normalize(r.name).replace(/[\s.()]/g,''),names:new Set(f.names),terms:Array.from(f.terms.keys(),term)})
   }
   return prepared.get(r)
 }
 // Restricted Damerau-Levenshtein (adjacent swaps), on Latin sound keys.
 function distance(a,b){
   let prev=Array.from({length:b.length+1},(_,i)=>i),older
   for(let i=1;i<=a.length;i++){
     const line=[i]
     for(let j=1;j<=b.length;j++){
       let n=Math.min(line[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1))
       if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])n=Math.min(n,older[j-2]+1)
       line.push(n)
     }
     older=prev;prev=line
   }
   return prev[b.length]
 }
 function compare(a,b){
   if(a.w===b.w)return 100
   if(a.w.length>=3&&b.w.length>=3&&Math.abs(a.w.length-b.w.length)<=1&&distance(a.w,b.w)===1)return 80
   const x=a.p,y=b.p
   if(a.w.length>=2&&b.w.includes(a.w))return b.w.startsWith(a.w)?86:77
   if(!x||!y||x.length<2)return 0
   if(x===y)return 95
   if(y.startsWith(x))return x.length>=3?84:62
   if(x.length>=3&&y.includes(x))return 79
   if(x.length>=3&&y.length>=2&&Math.abs(x.length-y.length)<=2){
     const d=distance(x,y)
     if(d===1)return Math.min(x.length,y.length)>=4?80:67
     if(d===2&&Math.min(x.length,y.length)>=5)return 66
   }
   if(!a.g.size||!b.g.size)return 0
   let common=0
   for(const g of a.g)if(b.g.has(g))common++
   const dice=2*common/(a.g.size+b.g.size)
   return common>=2&&dice>=.42?Math.round(45+dice*30):0
 }
 function lookup(pool,queries,saved=[]){
   const variants=[...new Set(queries.map(s=>s.trim().slice(0,320)).filter(Boolean))].slice(0,5)
   const yearFilter=parse(variants[0]||'').years
   const scope=pool.filter(r=>!yearFilter.length||yearFilter.includes(r.year))
   const scores=new Map(), first=variants[0]||''
   function add(r,score,idx){
     score-=idx*2
     if(!scores.has(r)||scores.get(r).score<score)scores.set(r,{r,score,idx})
   }
   let direct=false,exactEvidence=false
   variants.forEach((raw,idx)=>{
     const {words,years}=parse(raw)
     if(words.length>24||words.some(w=>w.length>64))return
     const group=scope.filter(r=>!years.length||years.includes(r.year))
     const literal=normalize(raw).replace(/[\s.()]/g,'')
     if(literal&&literal.length<=70&&!years.length){
       for(const r of group){
         const name=get(r).literal
         if(name===literal)add(r,151,idx)
         else if(name.startsWith(literal))add(r,99,idx)
         else if(name.includes(literal))add(r,75,idx)
       }
     }
     const aliasKey=words.join('')||normalize(raw).trim()
     const learned=saved.filter(a=>a.key===aliasKey&&a.key)
     for(const r of group)if(learned.some(a=>a.id===r.id))add(r,149,idx)
     if(!words.length){
       if(years.length)for(const r of group)add(r,94,idx)
       return
     }
     const strong=rank(group,raw)
     for(const r of strong){
       const isFull=exact(r,raw)
       add(r,isFull?150:124,idx)
       if(!idx&&isFull)exactEvidence=true
       if(!idx&&isFull&&strong.length===1&&!learned.length&&normalize(raw).includes(normalize(r.name)))direct=true
     }
     const query=words.map(term),joined=words.join(''),memo=new Map()
     const combined=phon(joined)
     const weights=words.map(w=>generic.has(w)?.24:1)
     const total=weights.reduce((s,w)=>s+w,0)
     const distinct=weights.some(w=>w===1)
     for(const r of group){
       const f=get(r)
       if(combined.length>=3&&phon(f.name)===combined)add(r,141,idx)
       let score=0,peak=0,hit=0
       for(let k=0;k<query.length;k++){
         let max=0
         for(const b of f.terms){
           const code=k+'|'+b.w
           if(!memo.has(code))memo.set(code,compare(query[k],b))
           max=Math.max(max,memo.get(code))
           if(max===100)break
         }
         if(max){
           hit+=weights[k];score+=max*weights[k]
           if(!distinct||weights[k]===1)peak=Math.max(peak,max)
         }
       }
       if(f.name&&joined===f.name)add(r,145,idx)
       else if(combined.length>=4&&words.length>1&&f.terms.some(t=>t.p===combined))add(r,127,idx)
       if(f.name.length>=3&&f.names.size>=2&&[...f.names].every(n=>words.includes(n)))add(r,113,idx)
       if(peak>=60&&(hit/total>=.60||peak>=85)){
         add(r,Math.min(119,score/total*.55+peak*.35+hit/total*19),idx)
       }
     }
   })
   const sorted=[...scores.values()].sort((a,b)=>b.score-a.score)
   const top=sorted[0]?.score||0
   const cutoff=top>=120?114:Math.max(46,top-17)
   let best=sorted.filter(x=>x.score>=cutoff).map(x=>x.r)
   const more=sorted.filter(x=>x.score<cutoff).map(x=>x.r)
   if(!best.length&&more.length)best=more.splice(0,4)
   const requested=parse(first).words
   if(requested.length===1&&!generic.has(requested[0])&&best.length){
     const key=phon(requested[0])
     if(key.length>=3){
       for(const r of more.slice())if(phon(get(r).name).includes(key)){
         best.push(r);more.splice(more.indexOf(r),1)
       }
     }
   }
   const mode=!best.length?'browse':!exactEvidence||top<114||sorted[0].idx||variants.length>1?'suggest':'match'
   return {best,more,mode,auto:direct&&best.length===1&&mode==='match',heard:variants[sorted[0]?.idx]||first}
 }
 return lookup
})()
