// Evaluate the first BTC purchase and the profile benefit independently.
export function eligibility({age, purchase, miner, used}) {
  if (age === 'expired') return ['expired','expired','late']
  const bought = purchase === 'yes'
  const ai = miner === 'ai'
  const uncertain = age === 'unknown'
  const power = bought ? 'closed' : ai ? 'ai' : uncertain ? 'check' : 'possible'
  const vip = used === 'yes' ? 'used' : uncertain || used === 'unknown' ? 'check' : 'possible'
  const next = age === 'new' ? 'register' : uncertain ? 'verify' :
    bought ? (vip === 'used' ? 'done' : 'after') : ai ? 'aiInfo' : 'enter'
  return [power,vip,next]
}

export function guidance([power,vip]) {
  const available = status => status === 'possible' || status === 'check'
  return {vip:available(vip) ? 'activate' : null, power:available(power) ? 'checkout' : null}
}

export function ask(name,{age,purchase}) {
  if (name === 'age') return true
  if (age === 'expired') return false
  if (name === 'miner') return purchase !== 'yes'
  return age !== 'new'
}

function mount(form) {
  const result = form.querySelector('[role=status]')
  const fields = [...form.querySelectorAll('select')]
  function refresh() {
    const answers = {}
    let ready = true
    for (const field of fields) {
      const show = ready && ask(field.name,answers)
      field.closest('label').hidden = !show
      field.disabled = !show
      if (!show) continue
      answers[field.name] = field.value
      ready = Boolean(field.value)
    }
    result.hidden = !ready
    if (!ready) return
    const values = eligibility(answers)
    const message = key => form.querySelector('template[data-key="'+key+'"]').content.textContent
    const steps = guidance(values)
    result.querySelectorAll('[data-step]').forEach(node => {
      const key = steps[node.dataset.step]
      node.hidden = !key
      node.textContent = key ? message(key) : ''
    })
    result.querySelectorAll('[data-answer]').forEach((node,i) => {
      node.dataset.state = values[i]
      node.textContent = message(values[i])
    })
  }
  let started=false, completed=false
  for (const [i, field] of fields.entries()) field.addEventListener('change', () => {
    fields.slice(i+1).forEach(f => f.value = '')
    refresh()
    if (!started && field.value) {
      started=true
      globalThis.hfTrack?.('eligibility_start')
    }
    if (!completed && !result.hidden) {
      completed=true
      globalThis.hfTrack?.('eligibility_complete')
    }
  })
  form.addEventListener('reset', () => {
    started=completed=false
    queueMicrotask(refresh)
  })
  refresh()
  form.hidden = false
}
if (typeof document !== 'undefined') document.querySelectorAll('#bonus-check form').forEach(mount)
