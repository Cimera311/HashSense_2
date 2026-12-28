// Referral attribution and activation of an existing offer are distinct.
// https://docs.gomining.com/en/product/promos/referral-program
export function eligibility({age, purchase, referral, ad, used}) {
  if (age === 'new') return ['possible', 'possible', 'register']
  if (age === 'expired') return ['closed', 'expired', 'late']
  const bought = purchase === 'yes'
  const linked = referral === 'linked'
  const uncertain = age !== 'recent' || referral === 'unknown' || (!linked && ad !== 'no')
  const power = bought ? 'closed' : uncertain ? 'check' : 'possible'
  const vip = used === 'yes' ? 'used' :
    (used !== 'no' || uncertain || (bought && !linked)) ? 'check' : 'possible'
  const next = bought ? (used === 'yes' ? 'done' : 'profile') :
    linked ? 'linked' : uncertain ? 'verify' : 'enter'
  return [power, vip, next]
}

function mount(form) {
  const result = form.querySelector('[role=status]')
  const fields = [...form.querySelectorAll('select')]
  function refresh() {
    const answers = {}
    let ready = true
    for (const field of fields) {
      const show = ready && (field.name === 'age' ||
        (['recent','unknown'].includes(answers.age) &&
         (field.name !== 'ad' || (answers.purchase === 'no' && answers.referral === 'none'))))
      field.closest('label').hidden = !show
      field.disabled = !show
      if (!show) continue
      answers[field.name] = field.value
      ready = Boolean(field.value)
    }
    result.hidden = !ready
    if (!ready) return
    const values = eligibility(answers)
    result.querySelectorAll('[data-answer]').forEach((node,i) => {
      node.dataset.state = values[i]
      node.textContent = form.querySelector('template[data-key="'+values[i]+'"]').content.textContent
    })
  }
  for (const [i, field] of fields.entries()) field.addEventListener('change', () => {
    fields.slice(i+1).forEach(f => f.value = '')
    refresh()
  })
  form.addEventListener('reset', () => queueMicrotask(refresh))
  refresh()
  form.hidden = false
}
if (typeof document !== 'undefined') document.querySelectorAll('#bonus-check form').forEach(mount)
