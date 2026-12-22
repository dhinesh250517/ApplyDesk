export const categories = ['Software','Hardware','Testing','Embedded','VLSI','Cyber Security','Data','AI / ML','Other'] as const
export const workTypes = ['Internship','Full Time','Part Time','Contract','Apprenticeship'] as const
export const results = ['Pending','Mail received','Mailed','Assessment','Interview','Offer','Selected','Rejected','Withdrawn','Closed'] as const
export const priorities = ['Auto','High','Medium','Low'] as const
export const blankJob = {
  company:'', jobId:'', title:'', category:'', work:'', status:'Applied', outcome:'Pending',
  date:'', url:'', careerUrl:'', linkLabel:'', otherLink:'', priority:'Auto', notes:'', remind:'', checked:'', paused:false, changed:''
}
export const defaults = {name:'there',emailDays:7,siteDays:14,repeat:7,mailApp:'Gmail'}
export type JobData = typeof blankJob
export type RecordMeta = { id:number, revision:number }
export type Job = JobData & RecordMeta
export type Prefs = typeof defaults & RecordMeta
export type Data = {jobs:Job[],prefs:Prefs}
export function todayIST(now = Date.now()){return new Date(now+19800000).toISOString().slice(0,10)}
export function dayDiff(a:string,b:string){return Math.round((Date.parse(a)-Date.parse(b))/86400000)}
export function plus(a:string,n:number){return new Date(Date.parse(a)+n*86400000).toISOString().slice(0,10)}
export function dateText(d:string,full=false){
  return new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:full?'long':'short',year:'numeric',weekday:full?'long':undefined,timeZone:'UTC'})
}
export function cleanName(c:string) {
  const custom:Record<string,string> = {'jpmorgan':'JPMorgan','citi careers':'Citi Careers','salesforce':'Salesforce','global logic':'Global Logic','pwc':'PwC','lexsi.ai':'Lexsi.ai','hackerrank':'HackerRank','codechef':'CodeChef','coindcx':'CoinDCX','genpact':'Genpact','slonix':'Slonix','amber':'Amber','lseg':'LSEG','hsbc':'HSBC','dxc':'DXC','l&t':'L&T','ibm':'IBM','juspay':'Juspay','hp':'HP','hcl':'HCL','hpe':'HPE','s&p global':'S&P Global','p&g':'P&G','dhl':'DHL','ez':'EZ','jio':'Jio','ey':'EY','yal':'YAL','edveon':'Edveon'}
  if (custom[c.toLowerCase()]) return custom[c.toLowerCase()]
  if(c===c.toUpperCase()||c===c.toLowerCase()) return c.toLowerCase().replace(/\b[a-z]/g,t=>t.toUpperCase())
  return c
}
export function absoluteLink(s:string) {
  if(!s.trim())return ''
  const val=s.trim()
  try{
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(val)?val:'https://'+val)
    if(!['https:','http:'].includes(url.protocol)||!url.hostname.includes('.')||url.username||url.password)return ''
    return url.href
  }catch{return ''}
}
export function careerLink(j:JobData){
 if(j.careerUrl)return j.careerUrl
 if(!j.url)return ''
 const host=new URL(j.url).hostname
 return /^(surveys\.|forms\.|docs\.google\.|unstop\.|www\.hackerrank\.)/.test(host)||host.endsWith('.notion.site')?'':j.url
}
export function careerSearch(j:JobData){
 return 'https://www.google.com/search?q='+encodeURIComponent(j.company.trim()+' careers')
}
export function mailLink(c:string,prefs:Prefs){
  const q=encodeURIComponent('"'+c.replace(/["\n]/g,' ').trim()+'"')
  return prefs.mailApp==='Outlook'?'https://outlook.live.com/mail/0/search?q='+q:'https://mail.google.com/mail/u/0/#search/'+q
}
export function closed(job:JobData){return ['Selected','Rejected','Withdrawn','Closed'].includes(job.outcome)}
export function active(job:JobData){return !job.paused&&!closed(job)}
export function level(job:JobData,date:string,prefs:Prefs) {
  if(job.priority!=='Auto') return job.priority
  if(closed(job))return 'Low'
  const age=dayDiff(date,job.changed||job.date)
  if(job.outcome==='Mail received'||['Interview','Assessment','Offer'].includes(job.outcome)||age>=prefs.siteDays||job.remind&&job.remind<=date)return 'High'
  return age>=prefs.emailDays?'Medium':'Low'
}
export const weight:Record<string,number>={High:3,Medium:2,Low:1}
export function reminder(job:JobData,date:string,prefs:Prefs) {
  const start=job.changed||job.date
  const saved=job.status==='Not Applied'
  const email= !saved && (job.outcome!=='Pending'||dayDiff(date,start)<prefs.siteDays)
  const action=saved?'apply':email?'mail':'site'
  const first=plus(start,saved||job.outcome!=='Pending' ? 0 : prefs.emailDays)
  let due=first
  if(job.checked){
    due=plus(job.checked,prefs.repeat)
    const portalDate=plus(start,prefs.siteDays)
    if(!saved&&job.outcome==='Pending'&&job.url&&job.checked<portalDate&&due>portalDate)due=portalDate
  }
  if(job.remind)due=job.remind
  return {due:active(job)?due:'',action,ready:active(job)&&date>=due}
}
export function dueJobs(jobs:Job[],date:string,p:Prefs){
  return jobs.filter(j=>reminder(j,date,p).ready).sort((a,b)=>
    weight[level(b,date,p)]-weight[level(a,date,p)]||
    Number(!!b.remind)-Number(!!a.remind)||
    Number(b.priority==='High')-Number(a.priority==='High')||
    Number(b.outcome!=='Pending')-Number(a.outcome!=='Pending')||
    Number(a.status==='Not Applied')-Number(b.status==='Not Applied')||
    reminder(a,date,p).due.localeCompare(reminder(b,date,p).due)||a.id-b.id)
}
export function newest(a:Job,b:Job){return b.date.localeCompare(a.date)||b.id-a.id}
export function exportJobs(jobs:Job[],date:string,prefs:Prefs){
  const lines=[['Company Name','Job ID','Job Title','Job Type','Work Type','Status','Final Status','Applied Date','Link','Priority','Next reminder','Last checked','Notes','Additional link','Link label','Priority mode','Reminders paused','Last status change','Career site'],
    ...jobs.map(j=>[j.company,j.jobId,j.title,j.category,j.work,j.status,j.outcome,j.date,j.url,level(j,date,prefs),reminder(j,date,prefs).due,j.checked,j.notes,j.otherLink,j.linkLabel,j.priority,j.paused?'Yes':'No',j.changed,j.careerUrl||''])]
  const csv=lines.map(row=>row.map(s=>'"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replace(/"/g,'""')+'"').join(',')).join('\r\n')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
  a.download='Applications-'+date+'.csv'
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}

// Match visible application fields only. Tracking URLs and private notes are excluded.
const normalizeSearch = (v:string) => v.normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ')
export function match(job:Job,query:string) {
 const words=normalizeSearch(query)
 if(!words) return true
 const fields=[job.company,job.title,job.jobId].map(normalizeSearch)
 if(words.startsWith('#') && words.length>1) return fields[2].includes(words.slice(1).trim())
 return fields.some(text=>text.includes(words))
}
