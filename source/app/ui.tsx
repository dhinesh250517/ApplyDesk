'use client'
import {useState,useRef,useEffect,type ReactNode,type FormEvent} from 'react'
import {Bell, CalendarDays, Check, ChevronDown, Clock3, Ellipsis, Flag, Globe, Link2, Mail, Plus, X, Settings2, Trash2, BriefcaseBusiness, Pencil, BellOff, AlarmClock, Building2, FileText, BellRing} from 'lucide-react'
import {blankJob, cleanName, careerLink, careerSearch, absoluteLink, mailLink, level, reminder, dateText, dayDiff, plus, closed, categories, workTypes, results, priorities, type Job,type JobData,type Prefs} from '@/lib/tracker'
import {Logo} from './marks'
export function Select({value,change,options,label,children,cls=''}:{value:string,change:(v:string)=>void,options:readonly (string|[string,string])[],label:string,children?:ReactNode,cls?:string}){
 return <span className={'select '+cls}>{children}<select aria-label={label} value={value} onChange={e=>change(e.currentTarget.value)}>{options.map(item=>{
  const [v,t]=typeof item==='string'?[item,item]:item
  return <option key={v} value={v}>{t}</option>
 })}</select><ChevronDown size={16}/></span>
}
export function Modal({title,onClose,children,wide=false,busy=false}:{title:string,onClose:()=>void,children:ReactNode,wide?:boolean,busy?:boolean}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const dialog=ref.current!;dialog.showModal();document.body.style.overflow='hidden';return()=>{dialog.close();document.body.style.overflow=''}},[])
 return <dialog ref={ref} className={wide?'wide':''} aria-label={title} onCancel={e=>{e.preventDefault();if(!busy)onClose()}} onClick={e=>{if(e.target===ref.current&&!busy)onClose()}}>
  <div className="surface"><div className="modalHead"><h2>{title}</h2><button className="icon" aria-label="Close" disabled={busy} onClick={onClose}><X size={21}/></button></div>{children}</div>
 </dialog>
}
export function Result({job}:{job:JobData}){
 const text=job.status==='Not Applied'?'Not Applied':job.outcome
 return <span className={'result '+text.replace(/ /g,'-')}>{text}</span>
}
export function Priority({job,date,p}:{job:JobData,date:string,p:Prefs}){
 const t=level(job,date,p)
 return <span className={'priority '+t}><Flag size={14} fill="currentColor"/>{t}</span>
}
export function Identity({job,open}:{job:Job,open:()=>void}){
 return <button className="identity" onClick={open} title={job.company+' • '+(job.title||job.jobId||job.category)}><Logo name={job.company}/><span className="desc"><strong>{cleanName(job.company)}</strong><span>{job.title||job.jobId||job.category||'View details'}</span></span></button>
}
export function ActionLink({job,p,date}:{job:Job,p:Prefs,date:string}){
 const {action}=reminder(job,date,p)
 const isMail=action==='mail'
 const target=action==='apply'?job.url:careerLink(job)
 const dest=isMail?mailLink(job.company,p):target||careerSearch(job)
 return <a className="btn secondary actionBtn" href={dest} target="_blank" rel="noopener noreferrer" title={isMail?'Search '+p.mailApp+' for '+job.company:target||'Find careers page'}>{isMail?<Mail/>:<Globe/>}{isMail?'Check email':!target?'Find careers':action==='apply'?'View job':'Career site'}</a>
}
export function ReminderRow({job,date,p,open,more}:{job:Job,date:string,p:Prefs,open:()=>void,more:()=>void}){
 const n=dayDiff(date,job.checked||job.date)
 const age=n===0?'Today':n===1?'1 day ago':n+' days ago'
 const note=job.checked?'Checked '+age.toLowerCase():job.outcome==='Mail received'?'Mail received':job.status==='Not Applied'?'Not applied':job.outcome!=='Pending'?job.outcome:age
 return <div className="reminderRow">
  <Identity job={job} open={open}/>
  <div className="urgency"><Priority job={job} date={date} p={p}/><span className="age">{note}</span></div>
  <ActionLink job={job} p={p} date={date}/>
  <button className="icon more" onClick={more} aria-label={'Follow-up options for '+job.company} title="Mark checked, snooze or edit"><Ellipsis size={20}/></button>
 </div>
}
export function JobForm({job,jobs,date,p,submit,close,busy,onDelete,error}:{job?:Job,jobs:Job[],date:string,p:Prefs,submit:(j:JobData)=>void,close:()=>void,busy:boolean,onDelete:()=>void,error:string}){
 const [f,set]=useState<JobData>(()=>({...blankJob,date,...job}))
 const [expanded,expand]=useState(!!job)
 const [warn,setWarn]=useState('')
 const [accept,setAccept]=useState(false)
 const upd=(v:Partial<JobData>)=>{setWarn('');setAccept(false);set(old=>({...old,...v}))}
 const optLink=absoluteLink(f.url)
 const duplicate=!job&&jobs.find(j=>optLink&&optLink===absoluteLink(j.url)||f.company.trim()&&f.company.trim().toLowerCase()===j.company.toLowerCase()&&((f.jobId.trim()&&f.jobId.trim().toLowerCase()===j.jobId.toLowerCase()&&f.jobId.toLowerCase()!=='nil')||f.title.trim()&&f.title.trim().toLowerCase()===j.title.toLowerCase()))
 function save(e:FormEvent){
  e.preventDefault()
  if(!f.company.trim())return setWarn('Enter the company name.')
  if(f.url.trim()&&!optLink)return setWarn('Enter a valid job link, such as https://careers.example.com.')
  if(f.careerUrl.trim()&&!absoluteLink(f.careerUrl))return setWarn('Enter a valid link for the career site.')
  if(!f.date||f.date>date)return setWarn('Choose today or a date in the past.')
  if(duplicate&&!accept){setAccept(true);return}
  const different=!!job&&(job.status!==f.status||job.outcome!==f.outcome)
  submit({...f,careerUrl:absoluteLink(f.careerUrl),company:f.company.trim(),jobId:f.jobId.trim(),title:f.title.trim(),url:optLink?(/^https?:\/\//i.test(f.url.trim())?f.url.trim():optLink):'',linkLabel:job&&job.url===f.url?job.linkLabel:'',checked:different?'':f.checked,changed:different?date:f.changed,remind:closed(f)||different&&job?.remind===f.remind?'':f.remind})
 }
 const changed=!!job&&(job.status!==f.status||job.outcome!==f.outcome)
 const next=reminder({...f,date:f.date||date,...(changed?{changed:date,checked:'',remind:f.remind===job?.remind?'':f.remind}:{})},date,p)
 return <form onSubmit={save} className="editForm">
  <div className="fields">
   <label>Company name<input placeholder="e.g. Microsoft" required maxLength={150} value={f.company} autoFocus={!job} onChange={e=>upd({company:e.target.value})}/></label>
   <label>Job title<input placeholder="e.g. Software Engineer" maxLength={250} value={f.title} onChange={e=>upd({title:e.target.value})}/></label>
   <label className="full"><span className="labelLine">Job link{optLink&&<a href={optLink} target="_blank" rel="noreferrer">Open link</a>}</span><span className="withIcon"><Link2 size={17}/><input type="text" aria-label="Job link" inputMode="url" placeholder="Paste the job or careers URL" maxLength={4096} value={f.url} onChange={e=>upd({url:e.target.value})}/></span></label>
   <label>{f.status==='Applied'?'Applied date':'Saved date'}<input type="date" required min="1900-01-01" max={date} value={f.date} onChange={e=>upd({date:e.target.value})}/></label>
   <label>Priority<Select label="Priority" options={priorities} value={f.priority} change={v=>upd({priority:v})}/></label>
   <label>Status<Select label="Status" options={['Applied','Not Applied']} value={f.status} change={v=>upd({status:v,outcome:'Pending',date:v==='Applied'?date:f.date})}/></label>
   {f.status==='Applied'&&<label>Final status<Select label="Final status" options={results} value={f.outcome} change={v=>upd({outcome:v})}/></label>}
   {job&&<div className="quickLinks full"><a href={mailLink(f.company,p)} rel="noreferrer" target="_blank"><Mail/>Search {p.mailApp}</a>{job.otherLink&&<a href={job.otherLink} target="_blank" rel="noreferrer"><Globe/>Additional link</a>}</div>}
   <button className="expand full" type="button" onClick={()=>expand(!expanded)} aria-expanded={expanded}><span>More details & reminders</span><ChevronDown className={expanded?'up':''} size={18}/></button>
   {expanded&&<>
    <label>Job ID<input maxLength={128} value={f.jobId} placeholder="Optional" onChange={e=>upd({jobId:e.target.value})}/></label>
    <label>Job type<Select label="Job type" value={f.category} change={v=>upd({category:v})} options={[['','Not specified'],...categories]}/></label>
    <label>Work type<Select label="Work type" value={f.work} change={v=>upd({work:v})} options={[['','Not specified'],...workTypes]}/></label>
    {!closed(f)&&<label>Custom reminder<input type="date" min="1900-01-01" max="9998-12-31" value={f.remind} disabled={f.paused} onChange={e=>upd({remind:e.target.value})}/></label>}
    <label className="full"><span className="labelLine">Career site{absoluteLink(f.careerUrl)&&<a href={absoluteLink(f.careerUrl)} target="_blank" rel="noreferrer">Open site</a>}</span><input inputMode="url" aria-label="Career site" placeholder="Optional link to the candidate portal" maxLength={4096} value={f.careerUrl} onChange={e=>upd({careerUrl:e.target.value})}/></label>
    <label className="full">Notes<textarea rows={2} maxLength={5000} value={f.notes} placeholder="Interview details, recruiter or next steps" onChange={e=>upd({notes:e.target.value})}/></label>
    {!closed(f)?<div className="full extra"><label className="tick"><input type="checkbox" checked={f.paused} onChange={e=>upd({paused:e.target.checked})}/>Pause reminders</label>{next.due&&f.date&&<span>{next.ready?'Follow-up due':'Next reminder on '+dateText(next.due)}</span>}</div>:<span className="full hint">Reminders stop for this status.</span>}
   </>}
   {duplicate&&<div className="warn full">Possible duplicate of {cleanName(duplicate.company)} from {dateText(duplicate.date)}. {accept?'Choose “Add anyway” to keep both.':''}</div>}
   {(warn||error)&&<div role="alert" className="error full">{warn||error}</div>}
  </div>
  <div className="formBar">{job&&<button type="button" className="icon danger" disabled={busy} title="Delete application" aria-label="Delete application" onClick={onDelete}><Trash2 size={19}/></button>}<button className="btn secondary" disabled={busy} type="button" onClick={close}>Cancel</button><button className="btn primary" type="submit" disabled={busy}>{!job&&!busy&&<Plus/>}{busy?'Saving…':job?'Save changes':accept?'Add anyway':'Add application'}</button></div>
 </form>
}
export function SettingsForm({backups,p,submit,close,busy,error}:{backups:()=>void,p:Prefs,submit:(p:Prefs)=>void,close:()=>void,busy:boolean,error:string}){
 const [form,set]=useState(p)
 const invalid=form.siteDays<=form.emailDays
 return <form className="editForm" onSubmit={e=>{e.preventDefault();if(!invalid)submit({...form,name:form.name.trim()||'there'})}}>
  <div className="fields">
   <button type="button" className="btn secondary full" onClick={backups}>Import or save backup</button>
   <label className="full">Display name<input placeholder="Your name" value={form.name==='there'?'':form.name} maxLength={60} onChange={e=>set({...form,name:e.target.value})}/></label>
   <label className="full">Check email with<Select label="Email provider" options={['Gmail','Outlook']} value={form.mailApp} change={v=>set({...form,mailApp:v})}/></label>
   <p className="hint full">Check email opens a search for the company in your mailbox. ApplyDesk doesn’t read your emails.</p>
   <h3 className="full"><BellRing size={18}/>Follow-up schedule</h3>
   {([['emailDays','Check email after'],['siteDays','Check career site after'],['repeat','Repeat after checking']] as const).map(([key,label])=>
    <label key={key} className="settingLine full">{label}<span><input type="number" min="1" max="365" required value={form[key]||''} onChange={e=>set({...form,[key]:Number(e.target.value)})}/> days</span></label>)}
   {invalid&&<div role="alert" className="warn full">Set the career site reminder later than the email reminder.</div>}
   <p className="hint full">Auto priority goes from Low to Medium at the email reminder and High at the career site reminder. Replies, interviews, assessments and offers get High priority right away. Reminders appear on Home.</p>
   {error&&<div role="alert" className="error full">{error}</div>}
  </div>
  <div className="formBar"><button type="button" className="btn secondary" onClick={close}>Cancel</button><button type="submit" className="btn primary" disabled={busy||invalid}>{busy?'Saving…':'Save settings'}</button></div>
 </form>
}
export function Choices({j,p,date,change,edit,busy,error}:{j:Job,p:Prefs,date:string,change:(v:Partial<JobData>,msg:string)=>void,edit:()=>void,busy:boolean,error:string}){
 const n=dayDiff(date,j.date)
 const checked={...j,checked:date,remind:''}
 const when=reminder(checked,date,p).due
 return <div className="choices">
  <div className="summary"><Logo name={j.company}/><div><strong>{cleanName(j.company)}</strong><p>{j.title||j.jobId}</p></div></div>
  <div className="context">{j.status==='Applied'?'Applied':'Saved'} on {dateText(j.date)} ({n===0?'today':n===1?'1 day ago':n+' days ago'}){j.checked?' • Last checked '+dateText(j.checked):''}</div>
  <div className="choiceLinks"><a className="btn secondary" target="_blank" rel="noreferrer" href={mailLink(j.company,p)}><Mail/>Check email</a>{j.url&&<a className="btn secondary" target="_blank" rel="noreferrer" href={j.url}><Link2/>Job link</a>}{(!careerLink(j)||careerLink(j)!==j.url)&&<a className="btn secondary" target="_blank" rel="noreferrer" href={careerLink(j)||careerSearch(j)}><Globe/>{careerLink(j)?"Career site":"Find careers"}</a>}</div>
  <button className="choice" disabled={busy} onClick={edit}><Pencil/>Edit application or update status</button>
  <button className="choice" disabled={busy} onClick={()=>change({checked:date,remind:''},'Checked. Next reminder on '+dateText(when))}><Check/>Mark checked <small>Next on {dateText(when)}</small></button>
  <button className="choice" disabled={busy} onClick={()=>change({remind:plus(date,1)},'Snoozed until tomorrow')}><Clock3/>Remind me tomorrow</button>
  <button className="choice" disabled={busy} onClick={()=>change({remind:plus(date,7)},'Snoozed for a week')}><AlarmClock/>Remind me in a week</button>
  <button className="choice" disabled={busy} onClick={()=>change({paused:true},'Reminders paused for '+cleanName(j.company))}><BellOff/>Pause reminders for this role</button>
  {error&&<div role="alert" className="error">{error}</div>}
 </div>
}
