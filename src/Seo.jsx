import { useEffect } from 'react'

const SITE_NAME = 'Pisairtel'
const SITE_URL = 'https://pisairtel.com'
const DEFAULT_DESC = 'Pisairtel is a technology company building AI-powered, innovative software solutions including Pisairtel-ERP, Pisairtel-SMS, and Pisairtel-CMS for businesses, schools, and churches.'

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export default function Seo({ title, description, path, image, type }) {
  useEffect(() => {
    const fullTitle = title ? `${title} — ${SITE_NAME}` : `${SITE_NAME} — Technology Company Building AI-Powered Solutions`
    const desc = description || DEFAULT_DESC
    const url = path ? `${SITE_URL}${path}` : SITE_URL
    const img = image || `${SITE_URL}/og-image.png`

    document.title = fullTitle
    setMeta('name', 'description', desc)
    setLink('canonical', url)

    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', desc)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:type', type || 'website')
    setMeta('property', 'og:site_name', SITE_NAME)
    setMeta('property', 'og:image', img)

    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', desc)
    setMeta('name', 'twitter:image', img)
  }, [title, description, path, image, type])

  return null
}
