import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const result = await build({
 stdin:{contents:"export * from './lib/portable';export * from './lib/tracker';", resolveDir:process.cwd()},
 bundle:true, platform:'node', format:'esm', write:false
})
const kit=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
const base=kit.initial()
assert.equal(base.jobs.length,147)
assert.equal(base.jobs.filter(j=>j.status==='Applied').length,145)
assert.equal(base.jobs.filter(j=>j.status==='Not Applied').length,2)
assert.equal(base.jobs.flatMap(j=>[j.url,j.otherLink,j.careerUrl]).filter(Boolean).length,150)
const find=q=>base.jobs.filter(j=>kit.match(j,q)).map(j=>j.id)
assert.deepEqual(find('200041085'),[5])
assert.deepEqual(find('#200041085'),[5])
assert.deepEqual(find('  PhILips '),[145,146])
assert.deepEqual(find('associate  system ENGINEER'),[3])
assert.deepEqual(find('power bi'),[145])
assert.deepEqual(find('utm_source'),[])
assert.deepEqual(find('NO_SUCH_JOB_1039'),[])
assert.equal(find(' ').length,147)
for (const row of base.jobs) {
 for (const term of [row.company,row.jobId,row.title].filter(Boolean)) assert(find(term).includes(row.id))
}
const job={...kit.blankJob,company:'Trial',title:'Engineer',jobId:'123',url:'https://example.org/',date:'2025-01-01'}
const added=kit.apply(base,{action:'create',job})
const item=added.jobs.at(-1)
assert.equal(added.jobs.length,148)
assert.equal(item.id,148)
const edited=kit.apply(added,{action:'edit',id:item.id,revision:item.revision,job:{...item,outcome:'Interview'}})
assert.equal(edited.jobs.at(-1).outcome,'Interview')
assert.throws(()=>kit.apply(edited,{action:'delete',id:148,revision:1}),kit.Conflict)
const deleted=kit.apply(edited,{action:'delete',id:148,revision:2})
assert.deepEqual(deleted.jobs,base.jobs)
assert.deepEqual(kit.parseBackup(kit.encodeBackup(base)),{jobs:base.jobs,prefs:base.prefs})
const html=readFileSync('../index.html','utf8')
assert(!html.includes('/api/tracker')&&!/<script[^>]+src=/.test(html))
assert.equal((html.match(/<\/script>/gi)||[]).length,1)
assert(html.includes('200041085'))
console.log('Verified 147 entries, 150 links, job searches and add/edit/delete.')
