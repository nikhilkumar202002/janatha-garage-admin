const BLOCKED_TAGS = ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'link', 'meta', 'base']
const URL_ATTRS = ['href', 'src', 'xlink:href', 'action', 'formaction']
const SAFE_URL = /^(https?:|mailto:|tel:|\/|#|data:image\/(png|jpe?g|gif|webp);base64,)/i

/**
 * Defensive sanitiser for HTML coming back from the API before it is rendered
 * with dangerouslySetInnerHTML. The Laravel backend should sanitise too.
 */
export function sanitizeHtml(html = '') {
  if (!html) return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll(BLOCKED_TAGS.join(',')).forEach((node) => node.remove())
  doc.body.querySelectorAll('*').forEach((node) => {
    for (const attr of [...node.attributes]) {
      const name = attr.name.toLowerCase()
      if (name.startsWith('on')) node.removeAttribute(attr.name)
      else if (URL_ATTRS.includes(name) && !SAFE_URL.test(attr.value.trim())) node.removeAttribute(attr.name)
    }
    if (node.tagName === 'A' && node.getAttribute('target') === '_blank') {
      node.setAttribute('rel', 'noopener noreferrer nofollow')
    }
  })
  return doc.body.innerHTML
}
