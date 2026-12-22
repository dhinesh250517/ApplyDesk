'use client'
import {useState,useEffect,useCallback,useRef,type ReactNode} from 'react'
import {AlarmClock,Bell,BellRing,BriefcaseBusiness,CalendarDays,Check,ChevronDown,ChevronLeft,ChevronRight,Clock3,Download,Ellipsis,ExternalLink,House,Inbox,Link2,ListFilter,Mail,MailOpen,PanelTop,Plus,Search,Settings,SlidersHorizontal,Table2,X,Trash2,LoaderCircle,Send,CloudOff,FileText,CalendarCheck2} from 'lucide-react'
import {match,blankJob,cleanName,defaults,dateText,todayIST,dueJobs,reminder,level,newest,exportJobs,weight,results,categories,workTypes,type Data,type Job,type JobData,type Prefs} from '@/lib/tracker'
import {Select,Identity,Result,Priority,Modal,JobForm,ReminderRow,Choices,SettingsForm} from './ui'

import {readTracker, writeTracker, restoreTracker, Conflict, type Snapshot} from '@/lib/portable'
import {Backups} from './backup'
import {HardDrive} from 'lucide-react'

type Panel='backup'|'settings'|'new'|'edit'|'delete'|'choices'|'all'|null
const noFilters={q:'',status:'',priority:'',sort:'new',category:'',work:'',date:''}
type Filter=typeof noFilters
const followFilters:[string,string][]=[['','All reminders'],['mail','Check email'],['site','Career site'],['apply','Not applied'],['High','High priority'],['Medium','Medium priority'],['Low','Low priority']]
function followFilter(job:Job,filter:string,date:string,p:Prefs){
 return !filter||filter===level(job,date,p)||filter===reminder(job,date,p).action
}
function Empty({text}:{text:string}){return <div className="empty"><Inbox size={29}/><span>{text}</span></div>}
function Add({onClick}:{onClick:()=>void}){return <button onClick={onClick} className="btn primary add"><Plus size={19} strokeWidth={2.3}/>Add application</button>}
function Dashboard({data,date,hour,due,go,add,edit,options,showAll}:{data:Data,date:string,hour:number,due:Job[],go:(f?:Partial<Filter>)=>void,add:()=>void,edit:(j:Job)=>void,options:(j:Job)=>void,showAll:(mode:string)=>void}){
 const {jobs,prefs:p}=data
 const [mode,filter]=useState('')
 const allApplied=jobs.filter(j=>j.status==='Applied').sort(newest)
 const reminders=due.filter(j=>followFilter(j,mode,date,p))
 const today=allApplied.filter(j=>j.date===date)
 const cards=[
  {label:'Total entries',icon:BriefcaseBusiness,style:'purple',value:jobs.length,filters:{}},
  {label:'Applied today',icon:Send,style:'blue',value:today.length,filters:{status:'Applied',date}},
  {label:'Awaiting reply',icon:Clock3,style:'orange',value:allApplied.filter(j=>j.outcome==='Pending').length,filters:{status:'Pending'}},
  {label:'Mail received',icon:MailOpen,style:'green',value:allApplied.filter(j=>j.outcome==='Mail received').length,filters:{status:'Mail received'}}
 ]
 return <>
  <section className="hero">
   <div className="scape" aria-hidden="true"></div>
   <div className="headline"><h1>{p.name==='there'?'Your job applications':<>Good {hour<12?'morning':hour<17?'afternoon':'evening'}, {p.name.split(/\s+/)[0]}!</>}</h1>
    <p><CalendarDays size={17}/>{dateText(date,true)}</p>
    <div className="heroButtons"><Add onClick={add}/></div>
   </div>
  </section>
  <section className="stats" aria-label="Application overview">{cards.map(c=><button key={c.label} className="card stat" onClick={()=>go(c.filters)}>
    <span className={'tile '+c.style}><c.icon size={23}/></span><span className="statText"><span>{c.label}</span><strong>{c.value}</strong></span>
  </button>)}</section>
  <div className="columns">
   <section className="card follow">
    <div className="sectionHead"><h2><BellRing className="headingIcon" size={21}/>Follow-ups<span className="count">{reminders.length}</span></h2>
     <Select label="Filter reminders" cls="reminderSelect" value={mode} options={followFilters} change={filter}><ListFilter size={16}/></Select>
    </div>
    <div className="rows">{reminders.slice(0,5).map(j=><ReminderRow key={j.id} job={j} date={date} p={p} open={()=>edit(j)} more={()=>options(j)}/>)}{!reminders.length&&<Empty text={mode?'No reminders match this filter.':'You’re all caught up.'}/>}</div>
    {reminders.length>5&&<button className="panelFoot" onClick={()=>showAll(mode)}>View all follow-ups</button>}
   </section>
   <section className="card recent">
    <div className="sectionHead"><h2><Clock3 className="headingIcon" size={21}/>Recent applications</h2><button className="textBtn" onClick={()=>go()}>View all</button></div>
    <div className="rows">{allApplied.slice(0,5).map(j=><div className="recentRow" key={j.id}><Identity job={j} open={()=>edit(j)}/><button className="bare" aria-label={'Update '+j.company+' status'} onClick={()=>edit(j)}><Result job={j}/></button></div>)}{!allApplied.length&&<Empty text="Add your first application to see it here."/>}</div>
    <button className="panelFoot" onClick={()=>go({status:'Not Applied'})}><FileText size={16}/>Not applied yet<span className="smallCount">{jobs.filter(j=>j.status==='Not Applied').length}</span></button>
   </section>
  </div>
 </>
}

function Applications({data,date,add,edit,filters,setFilters}:{data:Data,date:string,add:()=>void,edit:(j:Job)=>void,filters:Filter,setFilters:(f:Filter)=>void}){
 const {jobs,prefs}=data
 const [advanced,toggle]=useState(!!filters.date)
 const [page,jump]=useState(1)
 useEffect(()=>{jump(1)},[filters])
 const f=filters
 const update=(v:Partial<Filter>)=>{setFilters({...f,...v});jump(1)}
 const reset=()=>{setFilters(noFilters);jump(1)}
 const filtered=jobs.filter(j=>match(j,f.q)&&(!f.status||j.status===f.status||(j.status==='Applied'&&j.outcome===f.status))&&(!f.priority||level(j,date,prefs)===f.priority)&&(!f.category||j.category===f.category)&&(!f.work||j.work===f.work)&&(!f.date||j.date===f.date))
 if(f.sort==='new')filtered.sort(newest)
 if(f.sort==='old')filtered.sort((a,b)=>newest(b,a))
 if(f.sort==='name')filtered.sort((a,b)=>a.company.localeCompare(b.company)||newest(a,b))
 if(f.sort==='priority')filtered.sort((a,b)=>weight[level(b,date,prefs)]-weight[level(a,date,prefs)]||newest(a,b))
 const limit=20,pages=Math.max(1,Math.ceil(filtered.length/limit)),current=Math.min(page,pages)
 const start=(current-1)*limit
 const active=Object.keys(f).some(k=>k!=='sort'&&f[k as keyof Filter])
 const changePage=(i:number)=>{jump(i);window.scrollTo(0,0)}
 return <section className="apps">
  <div className="appsTop"><div><h1>Applications</h1><p>{active?filtered.length+' of '+jobs.length+' entries':jobs.length+' entries'}{f.sort==='sheet'?' in sheet order':''}</p></div>
   <div><button className="btn secondary" disabled={!filtered.length} onClick={()=>exportJobs(filtered,date,prefs)} title="Export all matching rows"><Download/>Export CSV</button><Add onClick={add}/></div>
  </div>
  <div className="card records">
   <div className="filterbar">
    <span className="withIcon search"><Search size={18}/><input value={f.q} aria-label="Search applications" placeholder="Company, job title or job ID" type="search" onChange={e=>update({q:e.target.value})}/></span>
    <Select label="Filter status" options={[['','All statuses'],'Applied','Not Applied',...results]} value={f.status} change={status=>update({status})}/>
    <Select label="Filter priority" options={[['','All priorities'],'High','Medium','Low']} value={f.priority} change={priority=>update({priority})}/>
    <Select label="Sort applications" value={f.sort} change={sort=>update({sort})} options={[[ 'new','Newest first'],['old','Oldest first'],['sheet','Sheet order'],['priority','Priority first'],['name','Company A–Z']]}/>
    <button className={'btn secondary filterBtn '+(advanced?'on':'')} aria-expanded={advanced} onClick={()=>toggle(!advanced)}><SlidersHorizontal/>Filters{(f.work||f.category||f.date)&&<span className="filterDot"/>}</button>
   </div>
   {(advanced||active)&&<div className="moreFilters">{advanced&&<>
    <Select label="Job type" value={f.category} options={[['','All job types'],...categories]} change={category=>update({category})}/>
    <Select label="Work type" value={f.work} options={[['','All work types'],...workTypes]} change={work=>update({work})}/>
    <input type="date" value={f.date} aria-label="Filter date" max={date} onChange={e=>update({date:e.target.value})}/>
   </>}{active&&<button className="textBtn" onClick={reset}>Clear filters</button>}</div>}
   <div className="tableWrap"><table><thead><tr>{['Company','Job ID','Job title','Job type','Work type','Status','Final status','Applied date','Priority','Link',''].map(t=><th key={t}>{t}</th>)}</tr></thead>
    <tbody>{filtered.slice(start,start+limit).map(j=><tr key={j.id} onClick={()=>edit(j)}>
     <td className="co"><Identity job={j} open={()=>edit(j)}/></td>
     <td className="jobid" data-label="Job ID">{j.jobId||'—'}</td>
     <td className="role">{j.title||'—'}</td>
     <td className="cat" data-label="Job type">{j.category||'—'}</td>
     <td className="work" data-label="Work type">{j.work||'—'}</td>
     <td className="state" data-label="Status">{j.status}</td>
     <td className="outcome">{j.status==='Not Applied'?<><span className="desktopResult"><Result job={{...j,status:'Applied'}}/></span><span className="mobileResult"><Result job={j}/></span></>:<Result job={j}/>}</td>
     <td className="applied" data-label={j.status==='Applied'?'Applied':'Saved'}>{dateText(j.date)}</td>
     <td className="level"><Priority job={j} date={date} p={prefs}/></td>
     <td className="link">{j.url?<a onClick={e=>e.stopPropagation()} className="icon" title={j.linkLabel||j.url} href={j.url} aria-label={'Open '+j.company+' job link'} rel="noreferrer" target="_blank"><Link2 size={18}/><span>Job link</span></a>:'—'}</td>
     <td className="opts"><button className="icon" aria-label={'Edit '+j.company} onClick={()=>edit(j)}><Ellipsis size={18}/></button></td>
    </tr>)}</tbody>
   </table></div>
   {!filtered.length&&<Empty text={active?'No matching applications. Try another search or clear the filters.':'Add an application to get started.'}/>}
   {filtered.length>0&&<div className="pagination"><span>{start+1}–{Math.min(start+limit,filtered.length)} of {filtered.length}</span><div><button className="icon" aria-label="Previous page" disabled={current<=1} onClick={()=>changePage(current-1)}><ChevronLeft size={18}/></button><span>Page {current} of {pages}</span><button className="icon" aria-label="Next page" disabled={current>=pages} onClick={()=>changePage(current+1)}><ChevronRight size={18}/></button></div></div>}
  </div>
 </section>
}

export default function Page(){
 const [data,setData]=useState<Snapshot|null>(null)
 const [now,clock]=useState(0)
 const [apps,view]=useState(false)
 const [panel,show]=useState<Panel>(null)
 const [selected,select]=useState<Job>()
 const [filters,filter]=useState<Filter>(noFilters)
 const [followSearch,search]=useState('')
 const [followMode,mode]=useState('')
 const [fromList,returnList]=useState(false)
 const [limit,more]=useState(20)
 const [busy,saving]=useState(false)
 const [fail,setFail]=useState('')
 const [error,setError]=useState('')
 const [toast,flash]=useState('')
 const seq=useRef(0),lock=useRef(false)
 const refresh=useCallback(async()=>{
  if(lock.current)return
  const request=++seq.current
  try{
   const res=await readTracker()
   if(seq.current===request){setData(res);setFail('')}
  }catch{if(seq.current===request)setFail('This browser blocked local storage. Allow site data and try again.')}
 },[])
 useEffect(()=>{
  const hash=()=>{view(location.hash==='#applications');show(null);window.scrollTo(0,0)}
  hash();clock(Date.now())
  window.addEventListener('hashchange',hash)
  return()=>window.removeEventListener('hashchange',hash)
 },[])
 useEffect(()=>{
  const tick=()=>{clock(Date.now());if(!document.hidden)refresh()}
  tick()
  const timer=setInterval(tick,60000)
  document.addEventListener('visibilitychange',tick)
  window.addEventListener('focus',tick)
  return()=>{clearInterval(timer);window.removeEventListener('focus',tick);document.removeEventListener('visibilitychange',tick)}
 },[refresh])
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>flash(''),3500);return()=>clearTimeout(t)},[toast])
 const date=todayIST(now)
 const p=data?.prefs||{...defaults,id:1,revision:1}
 const due=dueJobs(data?.jobs||[],date,p)
 const go=(f:Partial<Filter>={})=>{filter({...noFilters,...f});location.hash='applications';view(true);window.scrollTo(0,0)}
 const open=(panel:Panel,j?:Job,back=false)=>{setError('');select(j);show(panel);returnList(back)}
 const all=(m='')=>{search('');mode(m);more(20);open('all')}
 const close=()=>{if(!busy)open(fromList?'all':null)}
 const edit=(j:Job)=>open('edit',j)
 const save=async(body:object,msg:string,restore?:{data:Data,serial:number})=>{
  if(lock.current)return
  lock.current=true;saving(true);setError('');++seq.current
  let conflict=false
  try{
   const result=restore?await restoreTracker(restore.data,restore.serial):await writeTracker(body)
   setData(result);setFail('');open(fromList?'all':null);flash(msg)
   if(restore||apps&&panel==='new'){filter(noFilters);window.scrollTo(0,0)}
  }catch(e){
   conflict=e instanceof Conflict
   setError(e instanceof Error&&!(e instanceof DOMException)?e.message:'Unable to save. Check your browser storage and try again.')
  }
  finally{lock.current=false;saving(false);if(conflict)refresh()}
 }
 const meta={id:selected?.id,revision:selected?.revision}
 const matched=panel==='all'?due.filter(j=>match(j,followSearch)&&followFilter(j,followMode,date,p)):[]
 const initials=p.name==='there'?'AD':p.name.trim().split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase()
 return <>
  <header><div className="wrap top">
   <a className="brand" href="#home"><img src="/favicon.svg" width="36" height="36" alt=""/>ApplyDesk</a>
   <nav aria-label="Main"><a href="#home" aria-current={!apps?'page':undefined}><House/>Home</a><a href="#applications" aria-current={apps?'page':undefined} onClick={()=>filter(noFilters)}><Table2/>Applications</a></nav>
   <div className="tools"><button className="icon alerts" aria-label={'Notifications, '+due.length+' follow-ups due'} title="Notifications" onClick={()=>all()} disabled={!data}><Bell/>{due.length>0&&<i/>}</button>
   <button className="icon" disabled={!data} aria-label="Settings" title="Settings" onClick={()=>open('settings')}><Settings/></button>
   <span className="divider"></span><button className="avatar" title={p.name==='there'?'Profile':p.name} aria-label="Profile and preferences" onClick={()=>open('settings')} disabled={!data}>{initials}</button></div>
  </div></header>
  <main className="wrap">
  {fail&&<div role="alert" className="sync"><CloudOff size={18}/><span>{fail}</span><button className="textBtn" onClick={()=>refresh()}>Retry</button></div>}
  {!data&&!fail&&<div className="loading"><LoaderCircle className="spin" size={22}/>Loading applications…</div>}
  {data&&(apps?<Applications data={data} date={date} add={()=>open('new')} edit={edit} filters={filters} setFilters={filter}/>:<Dashboard data={data} date={date} hour={new Date(now+19800000).getUTCHours()} due={due} go={go} add={()=>open('new')} edit={edit} options={j=>open('choices',j)} showAll={all}/>)}
  {data&&<div className="portableFooter"><span><HardDrive size={16}/>Saved in this browser</span><span>{data.jobs.filter(j=>j.status==='Applied').length} applied · {data.jobs.filter(j=>j.status==='Not Applied').length} not applied</span></div>}
  </main>
  {data&&panel&&<Modal key={panel} title={({backup:'Import or save backup',new:'Add application',edit:'Edit application',settings:'Settings',choices:'Follow-up options',delete:'Delete application?',all:'Follow-ups'})[panel]} wide={panel==='all'} onClose={close} busy={busy}>
   {(panel==='new'||panel==='edit')&&<JobForm job={selected} jobs={data.jobs} date={date} p={p} submit={job=>save({action:selected?'edit':'create',job,...meta},selected?'Changes saved':'Application added')} close={close} busy={busy} error={error} onDelete={()=>open('delete',selected,fromList)}/>}
   {panel==='backup'&&<Backups data={data} busy={busy} error={error} close={close} onRestore={(archive,serial)=>save({},archive.jobs.length+(archive.jobs.length===1?' entry imported':' entries imported'),{data:archive,serial})}/>}
   {panel==='settings'&&<SettingsForm backups={()=>open('backup')} p={p} busy={busy} error={error} close={close} submit={prefs=>save({action:'settings',id:p.id,revision:p.revision,prefs},'Settings saved')}/>}
   {panel==='choices'&&selected&&<Choices j={selected} date={date} p={p} edit={()=>open('edit',selected,fromList)} change={(v,msg)=>save({action:'edit',...meta,job:{...selected,...v}},msg)} busy={busy} error={error}/>}
   {panel==='all'&&<div className="allList">
    <div className="allBar"><span className="withIcon search"><Search size={17}/><input type="search" aria-label="Search reminders" placeholder="Search follow-ups" value={followSearch} onChange={e=>{search(e.target.value);more(20)}}/></span><Select label="Filter follow-ups" value={followMode} options={followFilters} change={v=>{mode(v);more(20)}}/></div>
    <p className="hint">{matched.length} due. Use the three dots to mark a check, snooze a reminder or change a status.</p>
    <div className="rows">{matched.slice(0,limit).map(j=><ReminderRow key={j.id} job={j} date={date} p={p} open={()=>open('edit',j,true)} more={()=>open('choices',j,true)}/>)}{!matched.length&&<Empty text="No follow-ups here."/>}{matched.length>limit&&<button className="panelFoot" onClick={()=>more(limit+20)}>Show more</button>}</div>
   </div>}
   {panel==='delete'&&selected&&<div className="confirm"><p>Remove {selected.title||'this entry'} at <strong>{cleanName(selected.company)}</strong>? This also removes its reminders and can’t be undone.</p>{error&&<p className="error">{error}</p>}<div className="formBar"><button className="btn secondary" disabled={busy} onClick={()=>open('edit',selected,fromList)}>Cancel</button><button className="btn delete" disabled={busy} onClick={()=>save({action:'delete',...meta},'Application deleted')}><Trash2/>Delete</button></div></div>}
   {toast&&panel==='all'&&<div className="localToast" role="status"><Check size={18}/>{toast}</div>}
  </Modal>}
  {toast&&!panel&&<div className="toast" role="status"><Check size={18}/>{toast}</div>}
 </>
}
