import fs from 'node:fs'

export const promoPath = lang => (lang==='en'?'':lang.toLowerCase()+'/')+'gomining-promocode.html'
export function promoLocale(lang) {
  if(lang==='en'||lang==='de') return null
  const d=JSON.parse(fs.readFileSync(new URL('./promos/'+lang+'.json',import.meta.url),'utf8'))
  for(const [key,value] of Object.entries(d)){
    if(!value?.trim() || /[<>&"]/.test(value))throw Error('Invalid promo text '+lang+' '+key)
  }
  const code='ICjK3'
  const profile="Your account → Referred by → Your friend's code"
  const payment='Enter promo code → '+code+' → Apply → Verified'
  const summary=d.title+' '+code+' · HashFarm — '+d.extra+' '+d.month+' '+d.deadline
  const checkout=d.pay+' '+payment
  const activate=profile+' — '+d.save
  const answers=[
    d.defines+' '+summary, code+' — '+d.extra,activate+' '+d.deadline,
    checkout+' · Platinum+ — '+activate,d.yes+'. '+d.extra+' '+d.deadline,
    d.after+' '+activate+' '+d.deadline,d.direct+' '+d.twice,
    d.combine,d.price,d.fail,d.ai+' '+d.aiVip,d.extra+' 500 TH → 525 TH · 1 000 TH → 1 025 TH',
    d.when,d.same+' '+d.extra+' '+d.month,d.free+' '+d.disclosure,d.twice+' '+checkout+' · '+activate
  ]
  const questions=answers.map((a,i)=>[d['q'+(i+1)],a])
  if(questions.some(([q,a])=>!q || !a || a.includes('undefined'))) throw Error('Incomplete FAQ '+lang)
  const fmt=new Intl.DateTimeFormat(lang,{dateStyle:'long',timeZone:'UTC'})
  const values={...d,checkout,activate,aiInfo:d.aiVip,summary,pageTitle:d.title+' '+code,
    description:d.title+' '+code+' — '+d.extra+' '+d.month, power:'+5% TH',powerUnit:'TH',
    earn:'Simple Earn ×'+new Intl.NumberFormat(lang).format(1.2),tier:'Launchpad · 6',conversion:'GoMining Card · '+d.rate+' · BTC / GOMINING 1% · USDT / USDC 0%',
    notice:d.disclosure+' '+d.reviewed, date:fmt.format(new Date('2026-12-28')),
    firstStep:'<bdi>'+profile+'</bdi> — '+d.save,
    buyStep:d.pay+' <bdi>'+payment+'</bdi> · '+d.extra,
    rules:d.after+' '+d.deadline
  }
  return {questions,values,translate:(_de,_en,key)=>{
    if(!values[key])throw Error('Missing promo string '+lang+' '+key)
    return values[key]
  }}
}
