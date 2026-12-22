// Rendert die Startseite beim Build als HTML vor, damit Suchmaschinen und Besucher ohne JavaScript Inhalt sehen.
// Ablauf: Vite baut src/main.jsx zusätzlich als SSR-Modul, React rendert <App /> zu HTML, das kommt in dist/index.html.
import { build } from 'vite'
import { readFile, writeFile, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import React from 'react'
import { renderToString } from 'react-dom/server'

const root = process.cwd()
const outDir = resolve(root, '.ssr-tmp')

await build({ logLevel: 'warn', build: { ssr: resolve(root, 'src/main.jsx'), outDir, emptyOutDir: true, rollupOptions: { input: resolve(root, 'src/main.jsx'), output: { entryFileNames: 'main.mjs' } } } })

const { App } = await import(pathToFileURL(resolve(outDir, 'main.mjs')).href)
const html = renderToString(React.createElement(App))
const indexPath = resolve(root, 'dist/index.html')
const index = await readFile(indexPath, 'utf8')
if (!index.includes('<div id="root"></div>')) throw new Error('dist/index.html: leerer Root-Container nicht gefunden')
await writeFile(indexPath, index.replace('<div id="root"></div>', `<div id="root">${html}</div>`))
await rm(outDir, { recursive: true, force: true })
console.log(`Startseite vorgerendert (${Math.round(html.length / 1024)} KB HTML)`)
