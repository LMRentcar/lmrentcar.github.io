import { useEffect } from 'react'
import { cars } from '../data/cars'
import { company } from '../data/company'

const base = 'https://lmrentcar.pages.dev'

const pages = {
  '/': {
    title: 'LM RENT CAR | Autonoleggio Palma Campania, Napoli',
    description: 'Noleggio auto economiche e di lusso a Palma Campania, Napoli. Scopri la flotta LM RENT CAR e richiedi un preventivo personalizzato.'
  },
  '/flotta': {
    title: 'Auto a noleggio | Flotta LM RENT CAR',
    description: 'Scopri il catalogo delle auto a noleggio LM RENT CAR a Palma Campania. Consulta modelli, fotografie e prezzi disponibili.'
  },
  '/servizi': {
    title: 'Servizi di autonoleggio | LM RENT CAR',
    description: 'Scopri i servizi di autonoleggio LM RENT CAR a Palma Campania e le soluzioni disponibili per le tue esigenze.'
  },
  '/chi-siamo': {
    title: 'Chi siamo | LM RENT CAR',
    description: 'Conosci LM RENT CAR SRLS, attività di autonoleggio a Palma Campania, in provincia di Napoli.'
  },
  '/contatti': {
    title: 'Contatti e preventivi | LM RENT CAR',
    description: 'Contatta LM RENT CAR in Via Ferrari 49, Palma Campania, per informazioni, disponibilità e preventivi di noleggio.'
  },
  '/privacy-policy': {
    title: 'Privacy Policy | LM RENT CAR',
    description: 'Informativa sulla protezione dei dati personali di LM RENT CAR.'
  },
  '/cookie-policy': {
    title: 'Cookie Policy | LM RENT CAR',
    description: 'Informativa sull’utilizzo dei cookie di LM RENT CAR.'
  }
}

function meta(key, value, attribute = 'name') {
  let element = document.head.querySelector(
    `meta[${attribute}="${key}"]`
  )

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', value)
}

function updateSEO() {
  const path = location.pathname.replace(/\/+$/, '') || '/'
  const car = path.startsWith('/auto/')
    ? cars.find(c => '/auto/' + c.id === path)
    : null

  const page = car ? {
    title: `Noleggio ${car.brand} ${car.name} | LM RENT CAR`,
    description: `${car.description} Noleggio auto a Palma Campania, Napoli.`
  } : pages[path]

  const title = page?.title || 'Pagina non trovata | LM RENT CAR'
  const description = page?.description || 'LM RENT CAR - Autonoleggio'
  const url = base + path
  const image = new URL(
    car?.image || '/lm-rent-car-app-512.png',
    base
  ).href

  document.title = title

  meta('description', description)
  meta('robots', page ? 'index, follow' : 'noindex, follow')

  let canonical = document.querySelector('link[rel="canonical"]')

  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.appendChild(canonical)
  }

  canonical.href = url

  meta('og:title', title, 'property')
  meta('og:description', description, 'property')
  meta('og:url', url, 'property')
  meta('og:image', image, 'property')
  meta('og:type', 'website', 'property')
  meta('og:locale', 'it_IT', 'property')
  meta('og:site_name', company.name, 'property')

  meta('twitter:card', 'summary_large_image')
  meta('twitter:title', title)
  meta('twitter:description', description)
  meta('twitter:image', image)

  let schema = document.getElementById('lm-seo-schema')

  if (!schema) {
    schema = document.createElement('script')
    schema.id = 'lm-seo-schema'
    schema.type = 'application/ld+json'
    document.head.appendChild(schema)
  }

  schema.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'AutoRental',
    '@id': base + '/#business',
    name: company.name,
    legalName: company.legalName,
    url: base + '/',
    telephone: company.phone,
    email: company.email,
    vatID: 'IT' + company.vat,
    image: base + '/lm-rent-car-app-512.png',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Via Ferrari 49',
      postalCode: '80036',
      addressLocality: 'Palma Campania',
      addressRegion: 'Campania',
      addressCountry: 'IT'
    }
  })
}

export default function SEO() {
  useEffect(() => {
    updateSEO()

    const observer = new MutationObserver(() => {
      if (location.pathname !== observer.lastPath) {
        observer.lastPath = location.pathname
        updateSEO()
      }
    })

    observer.lastPath = location.pathname

    observer.observe(document.getElementById('root'), {
      childList: true,
      subtree: true
    })

    window.addEventListener('popstate', updateSEO)

    return () => {
      observer.disconnect()
      window.removeEventListener('popstate', updateSEO)
    }
  }, [])

  return null
}
