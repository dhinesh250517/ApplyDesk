import {build} from "esbuild"
import {readFileSync,writeFileSync} from "node:fs"
const read = path => readFileSync(path,"utf8")
const inline = (file,mime) => 'data:'+mime+';base64,'+readFileSync('assets/'+file).toString('base64')
const icon=inline('favicon.svg','image/svg+xml')
const plane=inline('flight.svg','image/svg+xml')
const font=inline('inter.woff2','font/woff2')
const css=read('app/globals.css').replaceAll('/inter.woff2',font).replaceAll('/flight.svg',plane)
const {outputFiles}=await build({
  entryPoints:['app/main.tsx'],bundle:true,format:'iife',target:'es2020',jsx:'automatic',
  define:{'process.env.NODE_ENV':'"production"'},minify:true,write:false,legalComments:'none'
})
const js=outputFiles[0].text.replaceAll('/favicon.svg',icon).replaceAll(/<\/script/gi,'<\\/script')
const attribution=['react','react-dom','scheduler','lucide-react','zod'].map(k=>k+'\n'+read('node_modules/'+k+'/LICENSE')).join('\n\n')+'\n\n'+read('assets/Inter-license.txt')
const html=`<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#6944e9">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; object-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; form-action 'none'">
<title>ApplyDesk | Job application tracker</title>
<link rel="icon" href="${icon}">
<style>${css}</style>
</head><body>
<div id="root"><noscript>Please enable JavaScript to open ApplyDesk.</noscript></div>
<script>${js}</script>
<!-- Third-party licenses
${attribution.replaceAll('--','- -')}
-->
</body></html>\n`
writeFileSync('../index.html',html)
console.log('Wrote ../index.html ('+Buffer.byteLength(html)+' bytes)')
