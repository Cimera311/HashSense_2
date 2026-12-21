(() => {
 const select=document.querySelector('#hf-language')
 if(select)select.onchange=()=>location.assign(select.value)
 const status=document.querySelector('#hf-result')
 const de=document.documentElement.lang==='de'
 for(const button of document.querySelectorAll('[data-remove]')){
  button.onclick=()=>{
   const key=button.dataset.remove
   if(key==='hfDemo3'&&!confirm(de?'Gespeicherte Farm in diesem Browser löschen?':'Delete the saved farm in this browser?'))return
   try{
    if(key==='cookie_consent'){
     localStorage.setItem(key,'rejected')
     for(const pair of document.cookie.split(';')){
      const name=pair.trim().split('=')[0]
      if(/^_ga(?:_|$)/.test(name))for(const domain of ['', '; Domain=hashfarm.me'])
        document.cookie=name+'=; Max-Age=0; Path=/'+domain
     }
     status.textContent=de?'Google Analytics ist für künftige Aufrufe deaktiviert.':'Google Analytics disabled for future visits.'
    }else{
     localStorage.removeItem(key)
     status.textContent=de?'Eintrag in diesem Browser entfernt.':'Entry removed from this browser.'
    }
   }catch{status.textContent=de?'Bitte prüfe deine Browser-Einstellungen.':'Please check your browser settings.'}
  }
 }
})()
