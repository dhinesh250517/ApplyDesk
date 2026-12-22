import {cleanName} from '@/lib/tracker'
export function Logo({name}:{name:string}){
 const c=name.toLowerCase().trim()
 const text=cleanName(name)
 let art:React.ReactNode
 if(c==='infosys')art=<span style={{fontFamily:'Georgia,serif',fontSize:12,letterSpacing:'-.8px',color:'#027cbb'}}>Infosys</span>
 else if(c==='amazon')art=<svg viewBox="0 0 38 38"><text x="10" y="25" fontSize="32" fontFamily="Arial" fontWeight="800" fill="#18242d">a</text><path d="M4 26q14 12 28 1" stroke="#ff9800" fill="none" strokeWidth="2.4" strokeLinecap="round"/><path d="m28 25 7-1-2 7-1-4Z" fill="#ff9800"/></svg>
 else if(c==='lseg')art=<svg viewBox="0 0 40 40"><g fill="#003869"><path d="M7 8h11v11H7zM22 8h11v11H22zM7 22h11v11H7zM22 22h11v11H22z"/><path d="M2 19v2h36v-2z"/></g><path fill="white" d="M19 3h2v34h-2zM2 19h36v2H2z"/><path d="M10 10h5v5h-5zM25 10h5v5h-5zM10 25h5v5h-5zM25 25h5v5h-5z" fill="#4187ae"/></svg>
 else if(c==='philips')art=<svg viewBox="0 0 40 40"><path d="M7 6Q20 1 33 6v14q0 13-13 17Q7 33 7 20Z" fill="#1073bb"/><text x="20" y="13" textAnchor="middle" fontFamily="Arial" fontSize="5.5" fontWeight="900" fill="white">PHILIPS</text><circle cx="20" cy="23" r="9" fill="none" stroke="white"/><path d="M11 22c6-5 12 5 18 0M11 24c6-5 12 5 18 0M12 26c6-5 12 5 16 0" stroke="white" strokeWidth="1" fill="none"/><path d="m16 15 1 2 2 1-2 1-1 2-1-2-2-1 2-1Zm8 10 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z" fill="white"/></svg>
 else if(c==='virtusa')art=<svg viewBox="0 0 40 40"><path d="M3 7h10l9 20-4 8z" fill="#1745a7"/><path fill="#00acc8" d="M25 7h12L21 35l-5-7z"/></svg>
 else if(c==='deloitte')art=<span style={{font:'900 28px Arial',letterSpacing:-2,color:'#151717'}}>D<span style={{color:'#8ec340'}}>.</span></span>
 else if(c.startsWith('honeywell'))art=<span style={{font:'900 29px Georgia',color:'#e62224',WebkitTextStroke:'1px'}}>H</span>
 else if(c==='cisco')art=<svg viewBox="0 0 40 40"><g stroke="#009fd6" strokeWidth="2.6" strokeLinecap="round">{[5,10,16,10,5,10,16,10,5].map((h,i)=><path key={i} d={'M'+(4+i*4)+' '+(14-h/2)+'v'+h}/>)}</g><text x="20" y="33" textAnchor="middle" fontFamily="Arial" fontWeight="800" fontSize="11" fill="#00749f">CISCO</text></svg>
 else if(c==='microsoft')art=<svg viewBox="0 0 40 40">{['#f25022','#7fba00','#00a4ef','#ffb900'].map((color,i)=><rect x={i%2?21:5} y={i>1?21:5} width="14" height="14" fill={color} key={i}/>)}</svg>
 else if(c==='accenture')art=<span style={{font:'900 36px Arial',color:'#a100ff'}}>&gt;</span>
 else if(c==='lumilens')art=<svg viewBox="0 0 40 40"><defs><linearGradient id="lumilens"><stop stopColor="#7757e5"/><stop offset="1" stopColor="#1cc4cd"/></linearGradient></defs><path d="M5 23 16 6l7 12 8-3 5 16H12Z" fill="url(#lumilens)"/><circle cx="17" cy="22" r="5" fill="white"/></svg>
 else if(c==='wipro')art=<svg viewBox="0 0 40 40">{Array.from({length:18},(_,i)=><circle key={i} cx="20" cy="5" r="2.1" transform={'rotate('+20*i+' 20 20)'} fill={'hsl('+i*20+',70%,48%)'}/>) }<text x="20" y="23" textAnchor="middle" fontWeight="700" fontSize="9" fill="#402562">wipro</text></svg>
 else if(c==='ibm'||c==='hcl'||c==='l&t'||c==='hp'||c==='cactus')art=<b style={{fontSize:c.length>3?10:16,color:c==='cactus'?'#318157':'#106ab0',fontStyle:c==='hcl'?'italic':'normal'}}>{c.toUpperCase()}</b>
 else if(c==='salesforce')art=<svg viewBox="0 0 40 40"><path fill="#00a1e0" d="M9 16C6 7 18 4 22 11 27 5 34 10 33 16 43 22 34 35 26 31 22 37 15 35 13 32 3 35-1 20 9 16Z"/><text x="20" y="23" textAnchor="middle" fontSize="6" fill="white">salesforce</text></svg>
 if(art)return <span className="logo" aria-hidden="true">{art}</span>
 const hue=[222,262,147,327,183,24,206,282][Array.from(c).reduce((a,b)=>a+b.charCodeAt(0),0)%8]
 return <span aria-hidden="true" className="logo initials" style={{background:'hsl('+hue+', 80%, 96%)',color:'hsl('+hue+', 60%, 38%)'}}>{text.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()}</span>
}
