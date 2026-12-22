const projectClosingCopy = Object.freeze({
  Webseite: 'Deine Website-Idee ist bei mir.',
  Automatisierung: 'Zeit, ein paar Abläufe einfacher zu machen.',
  'KI-Agenten': 'Deine KI-Idee ist bei mir.',
  'Social-Media- & KI-Tools': 'Zeit für ein Werkzeug, das dir Arbeit abnimmt.',
  'Noch nicht sicher': 'Kein Problem – finden wir gemeinsam heraus.',
})

export function firstNameFromContactName(name) {
  if (typeof name !== 'string') return ''
  return name.trim().split(/\s+/u)[0] || ''
}

export function contactSuccessContent({ name, projectType }) {
  const firstName = firstNameFromContactName(name)
  const thankYou = firstName ? `Danke, ${firstName}.` : 'Danke!'
  return {
    acknowledgement: `${thankYou} Deine Anfrage für ${projectType} ist bei mir angekommen. Ich schaue mir dein Projekt an und melde mich persönlich bei dir.`,
    closing: projectClosingCopy[projectType] ?? projectClosingCopy['Noch nicht sicher'],
  }
}
