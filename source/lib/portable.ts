import {z} from 'zod'
import {startingData} from './records'
import {priorities,absoluteLink,todayIST,categories,workTypes,results,type Data} from './tracker'
const validDate=z.string().regex(/^\d{4}-\d\d-\d\d$/).refine(s=>!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s&&s>='1900-01-01'&&s<'9999-01-01')
const optionalDate=validDate.or(z.literal(''))
const url=z.string().trim().max(4096).refine(s=>!s||(/^https?:\/\//i.test(s)&&!!absoluteLink(s)))
const payload=z.object({
 company:z.string().trim().min(1).max(150),title:z.string().trim().max(250),
 jobId:z.string().trim().max(128),category:z.enum(categories).or(z.literal('')),work:z.enum(workTypes).or(z.literal('')),
 status:z.enum(['Applied','Not Applied']),outcome:z.enum(results),date:validDate.refine(s=>s<=todayIST()),
 url,careerUrl:url.default(''),linkLabel:z.string().max(1000),otherLink:url,priority:z.enum(priorities),notes:z.string().max(5000),remind:optionalDate,checked:optionalDate,changed:optionalDate,paused:z.boolean()
}).refine(j=>j.status!=='Not Applied'||j.outcome==='Pending')
const days=z.number().int().min(1).max(365)
const settings=z.object({name:z.string().trim().min(1).max(60),emailDays:days,siteDays:days,repeat:days,mailApp:z.enum(['Gmail','Outlook'])}).refine(p=>p.siteDays>p.emailDays)
const ref=z.object({id:z.number().int().positive(),revision:z.number().int().positive()})
const mutation=z.discriminatedUnion('action',[
 z.object({action:z.literal('create'),job:payload}),
 ref.extend({action:z.literal('edit'),job:payload}),
 ref.extend({action:z.literal('delete')}),
 ref.extend({action:z.literal('settings'),prefs:settings})
])

const format='applydesk-v1'
const archive=z.object({
 format:z.literal(format),
 prefs:settings.and(ref),
 jobs:z.array(payload.and(ref)).max(50000)
}).refine(d=>new Set(d.jobs.map(j=>j.id)).size===d.jobs.length)
export type Snapshot=Data & {serial:number;next:number}
export function initial():Snapshot {
 const jobs=startingData.jobs.map(job=>({...job}))
 return {jobs,prefs:{...startingData.prefs},serial:0,next:Math.max(0,...jobs.map(j=>j.id))+1}
}
export function parseBackup(text:string):Data{
 const result=archive.safeParse(JSON.parse(text.replace(/^\uFEFF/,'')))
 if(!result.success)throw new Error('This file is not a valid ApplyDesk backup.')
 return {prefs:result.data.prefs,jobs:result.data.jobs}
}
export function encodeBackup({jobs,prefs}:Data){
 return JSON.stringify({format,jobs,prefs})
}
export function downloadBackup(data:Data){
 const blob=new Blob([encodeBackup(data)],{type:'application/json'})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob)
 a.download='ApplyDesk-Private-'+todayIST()+'.json'
 document.body.appendChild(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
export class Conflict extends Error {
 constructor(){super('This tracker changed in another tab. Close this window and try again.')}
}
export function apply(old:Snapshot,body:unknown):Snapshot{
 const parsed=mutation.safeParse(body)
 if(!parsed.success)throw new Error('Please check your dates, links and required fields.')
 const action=parsed.data
 const next={...old,serial:old.serial+1}
 if(action.action==='settings'){
  if(old.prefs.revision!==action.revision)throw new Conflict()
  next.prefs={...action.prefs,id:1,revision:old.prefs.revision+1}
 }else if(action.action==='create'){
  next.jobs=[...old.jobs,{...action.job,id:old.next,revision:1}]
  next.next++
 }else{
  const j=old.jobs.find(j=>j.id===action.id)
  if(!j||j.revision!==action.revision)throw new Conflict()
  if(action.action==='delete')next.jobs=old.jobs.filter(row=>row.id!==action.id)
  else next.jobs=old.jobs.map(row=>row.id===action.id?{...action.job,id:row.id,revision:row.revision+1}:row)
 }
 return next
}
// Read and write within one transaction so tabs cannot silently overwrite one another.
const store='tracker'
function openDB(){
 const project=location.pathname.replace(/index\.html$/i,'').replace(/\/$/,'')
 return new Promise<IDBDatabase>((resolve,reject)=>{
  const request=indexedDB.open('applydesk:v1:'+project,1)
  request.onupgradeneeded=()=>request.result.createObjectStore(store)
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
  request.onblocked=()=>reject(new Error('Close other copies of ApplyDesk and try again.'))
 })
}
async function transact(update?:(old:Snapshot)=>Snapshot){
 const db=await openDB()
 try{
  return await new Promise<Snapshot>((resolve,reject)=>{
   // Create the first snapshot and all subsequent writes atomically.
   const tx=db.transaction(store,'readwrite')
   const os=tx.objectStore(store)
   const get=os.get('current')
   let result:Snapshot
   tx.oncomplete=()=>resolve(result)
   tx.onabort=()=>reject(tx.error||new Error('The browser could not save this change.'))
   get.onsuccess=()=>{
    try{
     const old:Snapshot=get.result??initial()
     result=update?update(old):old
     if(update||get.result===undefined)os.put(result,'current')
    }catch(e){reject(e);tx.abort()}
   }
  })
 }finally{db.close()}
}
export const readTracker=()=>transact()
export const writeTracker=(body:unknown)=>transact(old=>apply(old,body))
export const restoreTracker=(data:Data,expected:number)=>transact(old=>{
 if(old.serial!==expected)throw new Conflict()
 const prefs={...data.prefs,id:1,revision:old.prefs.revision+1}
 const jobs=data.jobs.map((job,i)=>({...job,id:old.next+i,revision:1}))
 return {prefs,jobs,next:old.next+jobs.length,serial:old.serial+1}
})
