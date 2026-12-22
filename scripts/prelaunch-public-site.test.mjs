import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const read = (path) => readFile(resolve(process.cwd(), path), 'utf8')

test('the contact form keeps only name, email and message mandatory', async () => {
  const homepage = await read('src/main.jsx')

  assert.match(homepage, /name="name" required aria-required="true"[^>]*autoComplete="name"/)
  assert.match(homepage, /name="email" type="email" required aria-required="true"[^>]*autoComplete="email"/)
  assert.match(homepage, /name="message" required aria-required="true"[^>]*maxLength="5000"/)
  assert.match(homepage, /name="company"[^>]*autoComplete="organization"/)
  assert.match(homepage, /name="phone" type="tel"[^>]*autoComplete="tel"/)
  assert.doesNotMatch(homepage, /name="company"[^>]*required/)
  assert.doesNotMatch(homepage, /name="phone"[^>]*required/)
})

test('the selected service survives the form steps and is sent without the privacy checkbox', async () => {
  const homepage = await read('src/main.jsx')

  assert.match(homepage, /const \[projectType, setProjectType\] = useState\('Webseite'\)/)
  assert.match(homepage, /checked=\{projectType === choice\}/)
  assert.match(homepage, /const \{ privacy: _privacy, \.\.\.fields \} = Object\.fromEntries\(formData\.entries\(\)\)/)
  assert.match(homepage, /validateContactPayload\(\{ \.\.\.fields, projectType, turnstileToken \}/)
  assert.match(homepage, /body: JSON\.stringify\(validation\.value\)/)
})

test('the contact success state replaces the form only after a confirmed API response', async () => {
  const [homepage, styles] = await Promise.all([read('src/main.jsx'), read('src/styles.css')])

  assert.match(homepage, /if \(!response\.ok \|\| result\.success !== true\) throw new Error/)
  assert.match(homepage, /setSuccessSubmission\(\{ name: validation\.value\.name, projectType: validation\.value\.projectType \}\)/)
  assert.match(homepage, /successSubmission && successContent \? \(/)
  assert.match(homepage, /ref=\{successHeadingRef\} tabIndex="-1"/)
  assert.match(homepage, /aria-live="polite"/)
  assert.match(homepage, /href=\{asset\('#referenzen'\)\}/)
  assert.match(styles, /\.project-success-timeline \{ display: grid; grid-template-columns: repeat\(3, minmax\(0,1fr\)\)/)
  assert.match(styles, /@media \(max-width: 680px\)[\s\S]*?\.project-success-timeline \{ grid-template-columns: 1fr;/)
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.project-start-success, \.project-success-check \{ animation: none;/)
})

test('all public React footers link to imprint and privacy pages', async () => {
  const [homepage, blog, legal] = await Promise.all([
    read('src/main.jsx'), read('src/blog.jsx'), read('src/legal.jsx'),
  ])

  for (const source of [homepage, blog, legal]) {
    assert.match(source, /impressum/)
    assert.match(source, /datenschutz/)
  }
})

test('new-window links use opener protection', async () => {
  const sources = await Promise.all([read('src/main.jsx'), read('src/blog.jsx'), read('src/legal.jsx'), read('src/components/footer-social-links.jsx')])
  for (const source of sources) {
    for (const tag of source.match(/<a[^>]+target="_blank"[^>]*>/g) || []) {
      assert.match(tag, /rel="noopener noreferrer"/)
    }
  }
})

test('the shared footer links to SideTwo Instagram with accessible external-link attributes', async () => {
  const footerSocialLinks = await read('src/components/footer-social-links.jsx')

  assert.match(footerSocialLinks, /https:\/\/www\.instagram\.com\/sidetwo\.de\//)
  assert.match(footerSocialLinks, /label: 'SideTwo auf Instagram'/)
  assert.match(footerSocialLinks, /target="_blank" rel="noopener noreferrer"/)
})

test('the hero links to the verified Google business profile without rating claims', async () => {
  const homepage = await read('src/main.jsx')

  assert.match(homepage, /https:\/\/www\.google\.com\/maps\/place\/\/+@49\.6515694/)
  assert.match(homepage, /className="google-rating" href=\{googleProfileUrl\} target="_blank" rel="noopener noreferrer" aria-label="sideTwo auf Google ansehen"/)
  assert.match(homepage, /5\.0/)
  assert.match(homepage, /Zufriedene Kunden/)
  assert.match(homepage, /assets\/people\/google-review-avatars\.webp/)
  assert.doesNotMatch(homepage, /Sterneanzahl|Bewertungspunktzahl|Review-Anzahl/)
})

test('keeps local image delivery optimized without changing Directus card URLs or proportions', async () => {
  const homepage = await read('src/main.jsx')
  const blog = await read('src/blog.jsx')

  assert.match(homepage, /hero-bilal-landscape\.webp[^>]*width="1672" height="941" fetchPriority="high" decoding="async"/)
  assert.match(homepage, /process-motifs\.webp/)
  assert.match(homepage, /google-review-avatars\.webp/)
  assert.match(homepage, /postImageUrl\(post, \{ width: 900, height: 634 \}\)[^>]*loading="lazy" decoding="async"/)
  assert.doesNotMatch(homepage, /postImageSrcSet\(post, \[480, 720, 960\]/)
  assert.match(blog, /postImageUrl\(post, \{ width: 900, height: 650 \}\)[^>]*loading="lazy" decoding="async"/)
  assert.doesNotMatch(blog, /postImageSrcSet\(featured, \[640, 960, 1200, 1600\]/)
})

test('the workflow reel uses base-aware local assets and follows the services section', async () => {
  const [homepage, reel, styles] = await Promise.all([
    read('src/main.jsx'), read('src/components/workflow-reel.jsx'), read('src/styles.css'),
  ])

  assert.match(homepage, /<ServiceShowcase\s*\/\><WorkflowFilm\s*\/\><CaseStudiesPlaceholder\s*\/>/)
  assert.match(homepage, /className="workflow-film" id="im-alltag"/)
  assert.match(reel, /const asset = \(path\) => `\$\{import\.meta\.env\.BASE_URL\}\$\{path\}`/)
  assert.match(reel, /assets\/workflow-reel\/\$\{s\.file\}\.webp/)
  assert.doesNotMatch(reel, /\/new-homepage\//)
  assert.match(reel, /IntersectionObserver/)
  assert.match(reel, /prefers-reduced-motion: reduce/)
  assert.match(styles, /\.workflow-reel-frame \{[^}]*aspect-ratio: 16 \/ 9/)
  assert.match(styles, /\[data-layout="port"\] \.rk-canvas \{ width: 720px; height: 900px/)
})

test('Bilal has a complete founder profile and uses the shared Instagram URL', async () => {
  const homepage = await read('src/main.jsx')

  assert.match(homepage, /Ich bringe technisches Verständnis und einen praxisnahen Blick aus der Automobilbranche mit\. Bei sideTwo baue ich einfache Lösungen, die im Alltag funktionieren\./)
  assert.match(homepage, /Kfz-Hintergrund: Ausbildung im Kfz-Bereich/)
  assert.match(homepage, /Weiterbildung: IHK-Qualifikation/)
  assert.match(homepage, /sideTwo: Webseiten, Automatisierung und KI-Werkzeuge aus Bürstadt/)
  assert.match(homepage, /profileHref: instagramProfile\?\.href/)
  assert.doesNotMatch(homepage, /Profil und Lebenslauf folgen|Quick Facts werden ergänzt|Fokus und Spezialisierung folgen|Profil wird ergänzt/)
})

test('all public entry pages reference the SideTwo S² favicon', async () => {
  const pages = await Promise.all([read('index.html'), read('blog.html'), read('impressum/index.html'), read('datenschutz/index.html')])

  for (const page of pages) {
    assert.match(page, /favicon\.svg/)
    assert.match(page, /favicon\.ico/)
  }
})

test('prerendered insights remain visible when the client-side refresh is unavailable', async () => {
  const blog = await read('src/blog.jsx')

  assert.match(blog, /if \(!initialPosts\.length\) \{[\s\S]*setPosts\(\[\]\)[\s\S]*setLoadError/)
})

test('the executable public source contains no client-side storage or secrets and gates Turnstile behind configuration', async () => {
  const source = await Promise.all([
    read('src/main.jsx'), read('src/blog.jsx'), read('src/lib/directus-client.js'),
  ]).then((files) => files.join('\n'))

  assert.doesNotMatch(source, /(?:localStorage|sessionStorage|indexedDB|document\.cookie|navigator\.sendBeacon)/)
  assert.doesNotMatch(source, /TURNSTILE_SECRET(?:_KEY)?\s*=/i)
  assert.match(source, /VITE_CONTACT_API_URL/)
  assert.match(source, /VITE_TURNSTILE_SITE_KEY/)
  assert.match(source, /Boolean\(contactApiUrl && turnstileSiteKey\)/)
  assert.match(source, /theme: 'light'/)
  assert.match(source, /'response-field': false/)
})

test('local environment files are ignored while the safe example remains trackable', async () => {
  const gitignore = await read('.gitignore')
  assert.match(gitignore, /^\.env$/m)
  assert.match(gitignore, /^\.env\.\*$/m)
  assert.match(gitignore, /^!\.env\.example$/m)
})

test('the production build is configured through explicit site and base variables', async () => {
  const [viteConfig, example, prerender] = await Promise.all([read('vite.config.js'), read('.env.example'), read('scripts/prerender-insights.mjs')])
  assert.match(viteConfig, /getSiteConfig/)
  assert.match(example, /VITE_SITE_URL=/)
  assert.match(example, /VITE_BASE_PATH=/)
  assert.match(prerender, /getSiteConfig/)
  assert.match(prerender, /dist', 'robots\.txt/)
})

test('the legacy blog redirect keeps its base-aware target but emits an absolute canonical URL', async () => {
  const prerender = await read('scripts/prerender-insights.mjs')

  assert.match(prerender, /new URL\(`\$\{base\}insights\/`, `\$\{siteUrl\}\/`\)\.toString\(\)/)
  assert.match(prerender, /http-equiv="refresh" content="0; url=\$\{base\}insights\/"/)
  assert.match(prerender, /rel="canonical" href="\$\{insightsCanonical\}"/)
})

test('homepage insight cards open through the resilient insights overview route', async () => {
  const homepage = await read('src/main.jsx')

  assert.match(homepage, /const insightOverviewUrl = \(slug\) => `\$\{asset\('insights\/'\)\}#\$\{encodeURIComponent\(slug\)\}`/)
  assert.match(homepage, /href=\{insightOverviewUrl\(post\.slug\)\}/)
})

test('all public logo links return to the homepage without a top fragment', async () => {
  const [homepage, blog, legal, prerenderedBlog, prerenderedLegal] = await Promise.all([
    read('src/main.jsx'), read('src/blog.jsx'), read('src/legal.jsx'), read('scripts/insight-prerender-utils.mjs'), read('scripts/prerender-legal-pages.mjs'),
  ])

  for (const source of [homepage, blog, legal, prerenderedBlog, prerenderedLegal]) {
    assert.doesNotMatch(source, /nav-logo[\s\S]*?#top/)
  }
})

test('the amber scroll orbit belongs to the contact section, not services', async () => {
  const [homepage, styles] = await Promise.all([read('src/main.jsx'), read('src/styles.css')])

  assert.doesNotMatch(homepage, /service-scroll-orbit|serviceLineRef|service-line-dash/)
  assert.match(homepage, /className="contact-scroll-orbit"/)
  assert.match(styles, /\.contact-scroll-orbit path[\s\S]*?stroke-dashoffset: var\(--contact-line-dash/)
})

test('homepage deep links scroll to a rendered section after React mounts', async () => {
  const homepage = await read('src/main.jsx')

  assert.match(homepage, /const encodedId = window\.location\.hash\.slice\(1\)/)
  assert.match(homepage, /document\.documentElement\.style\.scrollBehavior = 'auto'/)
  assert.match(homepage, /target\.scrollIntoView\(\{ block: 'start' \}\)/)
})
