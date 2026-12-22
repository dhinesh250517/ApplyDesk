import {useRef,useState} from 'react'
import {Download,FileCheck2,Upload} from 'lucide-react'
import {downloadBackup,parseBackup,type Snapshot} from '../lib/portable'
import {type Data} from '../lib/tracker'

export function Backups({data,onRestore,close,error,busy}:{data:Snapshot,onRestore:(d:Data,s:number)=>void,close:()=>void,error:string,busy:boolean}){
 const input=useRef<HTMLInputElement>(null)
 const [incoming,setIncoming]=useState<{data:Data,serial:number,name:string}>()
 const [message,warn]=useState('')
 const [confirmed,confirm]=useState(false)
 const [busyReading,reading]=useState(false)
 const [saved,setSaved]=useState(false)
 const count=data.jobs.length
 async function select(file:File){
  setIncoming(undefined);confirm(false);warn('');reading(true)
  try{
   if(file.size>25*1024*1024)throw new Error()
   const backup=parseBackup(await file.text())
   setIncoming({data:backup,serial:data.serial,name:file.name})
  }catch{warn('Select a valid ApplyDesk JSON backup under 25 MB. Your current entries are unchanged.')}
  finally{reading(false)}
 }
 return <div className="backups">
  <div className="backupBody">
   <h3>This browser holds {count} {count===1?'entry':'entries'}</h3>
   <p className="hint">Your tracker stays in this browser. Save a private backup before clearing site data or moving to another device.</p>
   <div className="fileButtons">
    <button className="btn secondary" disabled={busy} onClick={()=>{downloadBackup(data);setSaved(true)}}><Download/>Save backup</button>
    <button className="btn secondary" disabled={busy||busyReading} onClick={()=>input.current?.click()}><Upload/>{busyReading?'Reading…':'Choose backup'}</button>
   </div>
   <input type="file" hidden ref={input} accept=".json,application/json" onChange={e=>{const file=e.target.files?.[0];if(file)select(file);e.target.value=''}}/>
   {saved&&<p className="hint">Check your downloads for the JSON file.</p>}
   {incoming&&<div className="fileInfo"><h3><FileCheck2 size={20}/>{incoming.data.jobs.length} {incoming.data.jobs.length===1?'entry':'entries'} ready</h3><p>{incoming.name}</p>
    {count>0&&<label className="tick"><input type="checkbox" checked={confirmed} onChange={e=>confirm(e.target.checked)}/>Replace my current {count} {count===1?'entry':'entries'} and settings with this backup.</label>}
   </div>}
   <p className="hint">Backups include your links and notes. Keep them off GitHub and only import your own files.</p>
   {(error||message)&&<div role="alert" className="error">{message||error}</div>}
  </div>
  <div className="formBar">
   <button disabled={busy} className="btn secondary" onClick={close}>Close</button>
   <button disabled={busy||!incoming||!!count&&!confirmed} className="btn primary" onClick={()=>incoming&&onRestore(incoming.data,incoming.serial)}>{busy?'Importing…':'Import backup'}</button>
  </div>
 </div>
}
