import React, { useState, useEffect, useRef } from "react";

type IconProps = { size?: number; color?: string; style?: React.CSSProperties };
const mkIcon = (glyph: string) => ({ size = 14, color = "currentColor", style }: IconProps) => (
  <span style={{ fontSize: size, lineHeight: 1, color, display: "inline-flex", ...style }}>{glyph}</span>
);
const Search = mkIcon("🔎");
const ArrowLeft = mkIcon("←");
const CheckCircle = mkIcon("✅");
const Calendar = mkIcon("📅");
const Mail = mkIcon("✉");
const Phone = mkIcon("📞");
const MessageSquare = mkIcon("💬");
const AlertCircle = mkIcon("⚠");
const X = mkIcon("✕");
const BookOpen = mkIcon("📖");
const ChevronRight = mkIcon("›");
const Clock = mkIcon("🕒");
const Wifi = mkIcon("📶");
const User = mkIcon("👤");
const Zap = mkIcon("⚡");
const Shield = mkIcon("🛡");

const C = {
  bg: "#05050e", card: "#0b0b1a", surf: "#111128", brd: "#1a1a35",
  acc: "#f0a030", accD: "rgba(240,160,48,0.12)",
  pur: "#7c6ff7", grn: "#10b981", red: "#ef4444",
  txt: "#e8e8f8", sub: "#8888b5", muted: "#46467a",
};

const CATS = ["All","Technology","Finance","Health","Legal","Marketing","Design"];

const mkSlots = (id: string) => ({
  "2026-05-10": [
    {id:`${id}a1`,t:"09:00 AM",booked:false},{id:`${id}a2`,t:"10:30 AM",booked:true},
    {id:`${id}a3`,t:"12:00 PM",booked:false},{id:`${id}a4`,t:"02:00 PM",booked:false},
    {id:`${id}a5`,t:"03:30 PM",booked:false},{id:`${id}a6`,t:"05:00 PM",booked:false},
  ],
  "2026-05-11": [
    {id:`${id}b1`,t:"09:00 AM",booked:false},{id:`${id}b2`,t:"10:30 AM",booked:false},
    {id:`${id}b3`,t:"01:00 PM",booked:true},{id:`${id}b4`,t:"03:00 PM",booked:false},
    {id:`${id}b5`,t:"04:30 PM",booked:false},
  ],
  "2026-05-12": [
    {id:`${id}c1`,t:"08:00 AM",booked:false},{id:`${id}c2`,t:"11:00 AM",booked:false},
    {id:`${id}c3`,t:"02:00 PM",booked:false},{id:`${id}c4`,t:"04:00 PM",booked:false},
  ],
});

interface Slot { id:string; t:string; booked:boolean; }
interface Expert {
  id:string; name:string; cat:string; spec:string; exp:number;
  rating:number; rev:number; price:number; ico:string; clr:string;
  bio:string; tags:string[]; slots:Record<string,Slot[]>;
}
interface Booking {
  id:string; expertId:string; expertName:string; expertIco:string;
  expertClr:string; expertSpec:string; name:string; email:string;
  phone:string; notes:string; date:string; time:string;
  status:"pending"|"confirmed"|"completed";
}

const EXPERTS_RAW:Expert[] = [
  {id:"1",name:"Dr. Sarah Chen",cat:"Technology",spec:"AI & Machine Learning",exp:12,rating:4.9,rev:234,price:150,ico:"👩‍💻",clr:"#8b5cf6",bio:"Former Google AI researcher with 12+ years in machine learning. Expert in LLM fine-tuning, neural architecture design, and production AI deployment at scale for Fortune 500 companies.",tags:["AI/ML","Python","LLMs","TensorFlow"],slots:mkSlots("1")},
  {id:"2",name:"Marcus Rodriguez",cat:"Finance",spec:"Investment Strategy",exp:18,rating:4.8,rev:189,price:200,ico:"💼",clr:"#f59e0b",bio:"Ex-Goldman Sachs VP managing multi-billion dollar portfolios for 18 years. Specializes in equity analysis, risk management, and alternative investments including private equity.",tags:["Equities","Portfolio","Risk Mgmt","PE"],slots:mkSlots("2")},
  {id:"3",name:"Dr. Priya Patel",cat:"Health",spec:"Mental Wellness & CBT",exp:10,rating:4.9,rev:312,price:120,ico:"🧠",clr:"#10b981",bio:"Licensed clinical psychologist specializing in cognitive behavioral therapy, mindfulness-based interventions, and executive burnout recovery. Over 2,000 sessions delivered.",tags:["CBT","Mindfulness","Burnout","Anxiety"],slots:mkSlots("3")},
  {id:"4",name:"James Whitfield",cat:"Legal",spec:"Corporate & IP Law",exp:22,rating:4.7,rev:156,price:300,ico:"⚖️",clr:"#3b82f6",bio:"Senior partner at a prestigious NYC firm specializing in M&A transactions, corporate governance, and high-stakes intellectual property disputes for tech startups and enterprises.",tags:["M&A","IP Law","Contracts","Compliance"],slots:mkSlots("4")},
  {id:"5",name:"Aisha Johnson",cat:"Marketing",spec:"Growth & Performance",exp:8,rating:4.8,rev:278,price:100,ico:"📈",clr:"#ec4899",bio:"Growth strategist who scaled 3 unicorn startups from seed to Series C. Expert in viral growth loops, retention mechanics, paid acquisition, and product-led growth.",tags:["SEO","Paid Ads","Retention","Analytics"],slots:mkSlots("5")},
  {id:"6",name:"Luca Martini",cat:"Design",spec:"Product & UX Design",exp:9,rating:4.6,rev:198,price:130,ico:"🎨",clr:"#f97316",bio:"Former design lead at Apple and Figma. Built design systems adopted by millions of users. Specializes in consumer app UX, fintech interfaces, and accessibility-first design.",tags:["UX/UI","Design Systems","Figma","Research"],slots:mkSlots("6")},
];

const fmtD = (d:string) => new Date(d+"T00:00:00").toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});
const vEmail = (e:string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const vPhone = (p:string) => /^[\d\s\-\+\(\)]{10,}$/.test(p);

const Spinner = () => (
  <div style={{display:"flex",justifyContent:"center",padding:"56px 0"}}>
    <div style={{width:36,height:36,border:`3px solid ${C.brd}`,borderTop:`3px solid ${C.acc}`,borderRadius:"50%",animation:"spin .7s linear infinite"}}/>
  </div>
);

const StarRow = ({r}:{r:number}) => (
  <span style={{color:C.acc,fontSize:12}}>
    {[1,2,3,4,5].map(i=><span key={i} style={{opacity:i<=Math.round(r)?1:.25}}>★</span>)}
  </span>
);

const Tag = ({label}:{label:string; key?: React.Key}) => (
  <span style={{background:C.accD,color:C.acc,border:"1px solid rgba(240,160,48,.2)",borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:600}}>{label}</span>
);

const StatusBadge = ({s}:{s:string}) => {
  const m:Record<string,{bg:string;c:string}> = {
    pending:{bg:"rgba(245,158,11,.13)",c:"#f59e0b"},
    confirmed:{bg:"rgba(16,185,129,.13)",c:"#10b981"},
    completed:{bg:"rgba(139,92,246,.13)",c:"#8b5cf6"},
  };
  const cfg=m[s]||m.pending;
  return <span style={{background:cfg.bg,color:cfg.c,borderRadius:20,padding:"4px 12px",fontSize:11,fontWeight:700,textTransform:"capitalize"}}>{s}</span>;
};

const ErrMsg = ({msg}:{msg?:string}) =>
  msg?<div style={{display:"flex",alignItems:"center",gap:4,fontSize:11,color:C.red,marginTop:5}}><AlertCircle size={11}/>{msg}</div>:null;

/* ─ EXPERT CARD ─ */
const ExpertCard = ({e,onClick}:{e:Expert;onClick:()=>void}) => {
  const [hov,setHov]=useState(false);
  const avail=Object.values(e.slots).flat().filter(s=>!s.booked).length;
  return (
    <div onClick={onClick} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{background:C.card,border:`1px solid ${hov?e.clr+"55":C.brd}`,borderRadius:18,padding:16,marginBottom:12,cursor:"pointer",transition:"all .25s",position:"relative",overflow:"hidden",transform:hov?"translateY(-1px)":"none",boxShadow:hov?`0 8px 32px ${e.clr}18`:"none"}}>
      <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,${e.clr},transparent)`}}/>
      <div style={{display:"flex",gap:14,alignItems:"flex-start"}}>
        <div style={{width:56,height:56,background:`${e.clr}1a`,borderRadius:16,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,flexShrink:0,border:`1px solid ${e.clr}30`}}>{e.ico}</div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
            <div>
              <div style={{fontWeight:800,fontSize:15,color:C.txt,marginBottom:2}}>{e.name}</div>
              <div style={{fontSize:12,color:e.clr,fontWeight:600}}>{e.spec}</div>
            </div>
            <ChevronRight size={18} color={C.muted}/>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6,marginTop:8}}>
            <StarRow r={e.rating}/>
            <span style={{fontSize:13,fontWeight:700,color:C.txt}}>{e.rating}</span>
            <span style={{fontSize:11,color:C.muted}}>({e.rev})</span>
          </div>
          <div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap",alignItems:"center"}}>
            <span style={{background:C.surf,color:C.sub,borderRadius:8,padding:"2px 8px",fontSize:11}}>{e.exp} yrs</span>
            <span style={{background:C.surf,color:C.sub,borderRadius:8,padding:"2px 8px",fontSize:11}}>{e.cat}</span>
            <span style={{background:`${e.clr}18`,color:e.clr,borderRadius:8,padding:"2px 8px",fontSize:11,fontWeight:700,marginLeft:"auto"}}>${e.price}/hr</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:4,marginTop:8}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:avail>0?C.grn:C.red,animation:avail>0?"pulse 1.5s infinite":"none"}}/>
            <span style={{fontSize:11,color:avail>0?C.grn:C.red,fontWeight:600}}>{avail>0?`${avail} slots open`:"Fully booked"}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─ LISTING SCREEN ─ */
const ListingScreen = ({experts,onSelect,onMine}:{experts:Expert[];onSelect:(e:Expert)=>void;onMine:()=>void}) => {
  const [q,setQ]=useState("");
  const [cat,setCat]=useState("All");
  const [page,setPage]=useState(1);
  const [loading,setLoading]=useState(true);
  const PER=3;
  useEffect(()=>{const t=setTimeout(()=>setLoading(false),900);return()=>clearTimeout(t);},[]);
  useEffect(()=>{setPage(1);},[q,cat]);
  const filtered=experts.filter(e=>cat==="All"||e.cat===cat).filter(e=>!q||e.name.toLowerCase().includes(q.toLowerCase())||e.spec.toLowerCase().includes(q.toLowerCase()));
  const pages=Math.ceil(filtered.length/PER);
  const shown=filtered.slice((page-1)*PER,page*PER);
  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%",background:C.bg}}>
      <div style={{padding:"14px 16px 0",background:C.bg}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
          <div>
            <div style={{fontSize:10,color:C.acc,fontWeight:700,letterSpacing:3,textTransform:"uppercase",marginBottom:3}}>ExpertConnect</div>
            <div style={{fontSize:22,fontWeight:900,color:C.txt,lineHeight:1.1}}>Find Your</div>
            <div style={{fontSize:22,fontWeight:900,background:`linear-gradient(135deg,${C.acc},${C.pur})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Expert</div>
          </div>
          <button onClick={onMine} style={{background:C.surf,border:`1px solid ${C.brd}`,borderRadius:12,padding:"9px 13px",color:C.sub,fontSize:12,fontWeight:600,display:"flex",alignItems:"center",gap:6,cursor:"pointer"}}>
            <BookOpen size={13}/>Sessions
          </button>
        </div>
        <div style={{position:"relative",marginBottom:10}}>
          <Search size={15} color={C.muted} style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)"}}/>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name or specialty..."
            style={{width:"100%",background:C.surf,border:`1px solid ${C.brd}`,borderRadius:12,padding:"11px 36px 11px 36px",color:C.txt,fontSize:13,fontFamily:"inherit"}}/>
          {q&&<button onClick={()=>setQ("")} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:C.muted,cursor:"pointer",lineHeight:1}}><X size={14}/></button>}
        </div>
        <div className="nh" style={{display:"flex",gap:7,overflowX:"auto",paddingBottom:12}}>
          {CATS.map(c=>(
            <button key={c} onClick={()=>setCat(c)}
              style={{flexShrink:0,background:cat===c?C.acc:C.surf,color:cat===c?"#000":C.sub,border:`1px solid ${cat===c?C.acc:C.brd}`,borderRadius:20,padding:"6px 13px",fontSize:12,fontWeight:cat===c?700:500,transition:"all .2s",cursor:"pointer"}}>{c}
            </button>
          ))}
        </div>
      </div>
      <div className="nh" style={{flex:1,overflowY:"auto",padding:"0 16px 16px"}}>
        {loading?<Spinner/>:<>
          <div style={{fontSize:11,color:C.muted,marginBottom:10,fontWeight:700}}>{filtered.length} EXPERT{filtered.length!==1?"S":""} FOUND</div>
          {shown.length===0?(
            <div style={{textAlign:"center",padding:"56px 0",color:C.muted}}>
              <div style={{fontSize:42,marginBottom:12}}>🔍</div>
              <div style={{fontSize:16,fontWeight:700,color:C.sub,marginBottom:8}}>No results</div>
              <div style={{fontSize:13}}>Try different keywords</div>
            </div>
          ):shown.map((e,i)=>(
            <div key={e.id} className="fade-up" style={{animationDelay:`${i*0.07}s`}}>
              <ExpertCard e={e} onClick={()=>onSelect(e)}/>
            </div>
          ))}
          {pages>1&&(
            <div style={{display:"flex",justifyContent:"center",gap:8,marginTop:4}}>
              {Array.from({length:pages},(_,i)=>(
                <button key={i} onClick={()=>setPage(i+1)}
                  style={{width:34,height:34,borderRadius:10,background:page===i+1?C.acc:C.surf,color:page===i+1?"#000":C.sub,border:`1px solid ${page===i+1?C.acc:C.brd}`,fontWeight:700,fontSize:13,cursor:"pointer"}}>{i+1}
                </button>
              ))}
            </div>
          )}
        </>}
      </div>
    </div>
  );
};

/* ─ DETAIL SCREEN ─ */
const DetailScreen = ({expert,onBack,onBook}:{expert:Expert;onBack:()=>void;onBook:(s:{id:string;time:string;date:string})=>void}) => {
  const dates=Object.keys(expert.slots);
  const [activeDate,setActiveDate]=useState(dates[0]);
  const [selSlot,setSelSlot]=useState<{id:string;time:string;date:string}|null>(null);
  useEffect(()=>{setSelSlot(null);},[activeDate]);
  return (
    <div className="slide-in" style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <div style={{background:`linear-gradient(160deg,${expert.clr}28 0%,${expert.clr}08 60%,${C.bg} 100%)`,padding:"14px 16px 18px",borderBottom:`1px solid ${C.brd}`}}>
        <button onClick={onBack} style={{background:"rgba(255,255,255,.06)",border:`1px solid ${C.brd}`,borderRadius:10,padding:"7px 12px",color:C.sub,display:"flex",alignItems:"center",gap:5,fontSize:12,cursor:"pointer",marginBottom:14}}>
          <ArrowLeft size={13}/>Back
        </button>
        <div style={{display:"flex",gap:14,alignItems:"center",marginBottom:14}}>
          <div style={{width:74,height:74,background:`${expert.clr}22`,borderRadius:22,display:"flex",alignItems:"center",justifyContent:"center",fontSize:38,flexShrink:0,border:`2px solid ${expert.clr}40`}}>{expert.ico}</div>
          <div style={{flex:1}}>
            <div style={{fontSize:19,fontWeight:900,color:C.txt,marginBottom:3}}>{expert.name}</div>
            <div style={{fontSize:12,color:expert.clr,fontWeight:700,marginBottom:7}}>{expert.spec}</div>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <StarRow r={expert.rating}/>
              <span style={{fontSize:13,fontWeight:800,color:C.txt}}>{expert.rating}</span>
              <span style={{fontSize:11,color:C.muted}}>({expert.rev} reviews)</span>
            </div>
          </div>
        </div>
        <div style={{display:"flex",gap:8}}>
          {[{ico:"⏱",l:"Experience",v:`${expert.exp} yrs`},{ico:"💰",l:"Rate",v:`$${expert.price}/hr`},{ico:"✅",l:"Sessions",v:`${expert.rev}+`}].map(s=>(
            <div key={s.l} style={{flex:1,background:"rgba(0,0,0,.35)",borderRadius:12,padding:"10px 6px",textAlign:"center",border:`1px solid ${C.brd}`}}>
              <div style={{fontSize:16,marginBottom:2}}>{s.ico}</div>
              <div style={{fontSize:14,fontWeight:800,color:expert.clr}}>{s.v}</div>
              <div style={{fontSize:10,color:C.muted,marginTop:1}}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="nh" style={{flex:1,overflowY:"auto",padding:16,background:C.bg}}>
        <div style={{marginBottom:18}}>
          <div style={{fontSize:10,fontWeight:700,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:8}}>About</div>
          <div style={{fontSize:13,color:C.sub,lineHeight:1.7}}>{expert.bio}</div>
        </div>
        <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:20}}>{expert.tags.map(t=><Tag key={t} label={t}/>)}</div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div style={{fontSize:10,fontWeight:700,color:C.muted,letterSpacing:2,textTransform:"uppercase"}}>Available Slots</div>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.grn,animation:"pulse 1.4s infinite"}}/>
            <span style={{fontSize:10,color:C.grn,fontWeight:700}}>LIVE UPDATES</span>
          </div>
        </div>
        <div style={{display:"flex",gap:7,marginBottom:12}}>
          {dates.map(d=>(
            <button key={d} onClick={()=>setActiveDate(d)}
              style={{flex:1,background:activeDate===d?expert.clr:C.surf,color:activeDate===d?"#000":C.sub,border:`1px solid ${activeDate===d?expert.clr:C.brd}`,borderRadius:11,padding:"9px 4px",fontSize:10,fontWeight:activeDate===d?800:500,cursor:"pointer",transition:"all .2s"}}>{fmtD(d)}
            </button>
          ))}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:20}}>
          {expert.slots[activeDate].map(slot=>{
            const isSel=selSlot?.id===slot.id;
            return (
              <button key={slot.id} disabled={slot.booked}
                onClick={()=>!slot.booked&&setSelSlot(isSel?null:{id:slot.id,time:slot.t,date:activeDate})}
                style={{background:slot.booked?"rgba(239,68,68,.08)":isSel?expert.clr:C.surf,color:slot.booked?C.red:isSel?"#000":C.sub,border:`1px solid ${slot.booked?"rgba(239,68,68,.25)":isSel?expert.clr:C.brd}`,borderRadius:11,padding:"10px 4px",fontSize:11,fontWeight:isSel?800:600,textDecoration:slot.booked?"line-through":"none",opacity:slot.booked ? 0.55 : 1,transition:"all .2s",cursor:slot.booked?"not-allowed":"pointer",transform:isSel?"scale(1.03)":"none"}}>{slot.t}
              </button>
            );
          })}
        </div>
        <button disabled={!selSlot} onClick={()=>selSlot&&onBook(selSlot)}
          style={{width:"100%",background:selSlot?`linear-gradient(135deg,${expert.clr},${expert.clr}cc)`:"transparent",color:selSlot?"#000":C.muted,border:`1px solid ${selSlot?expert.clr:C.brd}`,borderRadius:14,padding:"14px 0",fontSize:15,fontWeight:800,transition:"all .25s",cursor:selSlot?"pointer":"not-allowed",marginBottom:24}}>
          {selSlot?`Book ${selSlot.time} on ${fmtD(selSlot.date)} →`:"Select a time slot above"}
        </button>
      </div>
    </div>
  );
};

/* ─ BOOKING SCREEN ─ */
const BookingScreen = ({expert,slot,onBack,onDone,onSubmit}:{expert:Expert;slot:{id:string;time:string;date:string};onBack:()=>void;onDone:()=>void;onSubmit:(b:Booking)=>void}) => {
  const [form,setForm]=useState({name:"",email:"",phone:"",notes:""});
  const [errs,setErrs]=useState<Record<string,string>>({});
  const [loading,setLoading]=useState(false);
  const [success,setSuccess]=useState(false);
  const validate=()=>{
    const e:Record<string,string>={};
    if(!form.name.trim())e.name="Full name is required";
    if(!vEmail(form.email))e.email="Please enter a valid email address";
    if(!vPhone(form.phone))e.phone="Please enter a valid phone number";
    setErrs(e); return Object.keys(e).length===0;
  };
  const submit=()=>{
    if(!validate())return;
    setLoading(true);
    setTimeout(()=>{
      setLoading(false);setSuccess(true);
      onSubmit({id:Date.now().toString(),expertId:expert.id,expertName:expert.name,expertIco:expert.ico,expertClr:expert.clr,expertSpec:expert.spec,...form,date:slot.date,time:slot.time,status:"pending"});
    },1800);
  };
  const Field = ({icon:Icon,label,field,type="text",placeholder,multiline=false}:{icon:any;label:string;field:keyof typeof form;type?:string;placeholder:string;multiline?:boolean}) => (
    <div style={{marginBottom:14}}>
      <label style={{fontSize:10,color:C.muted,fontWeight:700,display:"block",marginBottom:6,letterSpacing:1.5,textTransform:"uppercase"}}>{label}</label>
      <div style={{position:"relative"}}>
        <Icon size={15} color={C.muted} style={{position:"absolute",left:13,top:multiline?14:"50%",transform:multiline?"none":"translateY(-50%)"}}/>
        {multiline?(
          <textarea value={form[field]} onChange={e=>setForm(f=>({...f,[field]:e.target.value}))} placeholder={placeholder} rows={3}
            style={{width:"100%",background:C.surf,border:`1px solid ${errs[field]?C.red:C.brd}`,borderRadius:12,padding:"12px 12px 12px 38px",color:C.txt,fontSize:13,resize:"none",fontFamily:"inherit",transition:"border-color .2s"}}/>
        ):(
          <input type={type} value={form[field]} onChange={e=>setForm(f=>({...f,[field]:e.target.value}))} placeholder={placeholder}
            style={{width:"100%",background:C.surf,border:`1px solid ${errs[field]?C.red:C.brd}`,borderRadius:12,padding:"12px 12px 12px 38px",color:C.txt,fontSize:13,fontFamily:"inherit",transition:"border-color .2s"}}/>
        )}
      </div>
      <ErrMsg msg={errs[field]}/>
    </div>
  );
  if(success) return (
    <div className="pop-in" style={{display:"flex",flexDirection:"column",height:"100%",background:C.bg,alignItems:"center",justifyContent:"center",padding:"28px 24px"}}>
      <div style={{width:88,height:88,background:"rgba(16,185,129,.12)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:22,border:"2px solid rgba(16,185,129,.3)"}}>
        <CheckCircle size={44} color={C.grn}/>
      </div>
      <div style={{fontSize:24,fontWeight:900,color:C.txt,marginBottom:8,textAlign:"center"}}>Session Booked! 🎉</div>
      <div style={{fontSize:13,color:C.sub,textAlign:"center",lineHeight:1.7,marginBottom:22}}>
        Your session with <span style={{color:expert.clr,fontWeight:700}}>{expert.name}</span> is scheduled for{" "}
        <span style={{color:C.acc,fontWeight:700}}>{slot.time}</span> on <span style={{color:C.acc,fontWeight:700}}>{fmtD(slot.date)}</span>.
      </div>
      <div style={{background:C.card,border:`1px solid ${C.brd}`,borderRadius:16,padding:16,width:"100%",marginBottom:20}}>
        {[{l:"Expert",v:expert.name},{l:"Date",v:fmtD(slot.date)},{l:"Time",v:slot.time},{l:"Rate",v:`$${expert.price}/hr`}].map((r,i,arr)=>(
          <div key={r.l} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 0",borderBottom:i<arr.length-1?`1px solid ${C.brd}`:"none"}}>
            <span style={{fontSize:12,color:C.muted}}>{r.l}</span>
            <span style={{fontSize:13,color:C.txt,fontWeight:700}}>{r.v}</span>
          </div>
        ))}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:8}}>
          <span style={{fontSize:12,color:C.muted}}>Status</span>
          <StatusBadge s="pending"/>
        </div>
      </div>
      <button onClick={onDone} style={{width:"100%",background:`linear-gradient(135deg,${C.acc},${C.pur})`,color:"#fff",border:"none",borderRadius:14,padding:"14px 0",fontSize:14,fontWeight:800,cursor:"pointer"}}>← Back to Experts</button>
    </div>
  );
  return (
    <div className="slide-in" style={{display:"flex",flexDirection:"column",height:"100%",background:C.bg}}>
      <div style={{padding:"14px 16px 14px",borderBottom:`1px solid ${C.brd}`,background:C.card,flexShrink:0}}>
        <button onClick={onBack} style={{background:"rgba(255,255,255,.06)",border:`1px solid ${C.brd}`,borderRadius:10,padding:"7px 12px",color:C.sub,display:"flex",alignItems:"center",gap:5,fontSize:12,cursor:"pointer",marginBottom:12}}>
          <ArrowLeft size={13}/>Back
        </button>
        <div style={{fontSize:19,fontWeight:900,color:C.txt,marginBottom:10}}>Book Session</div>
        <div style={{background:`${expert.clr}12`,border:`1px solid ${expert.clr}30`,borderRadius:12,padding:"12px 14px",display:"flex",gap:12,alignItems:"center"}}>
          <span style={{fontSize:28}}>{expert.ico}</span>
          <div style={{flex:1}}>
            <div style={{fontSize:14,fontWeight:800,color:C.txt}}>{expert.name}</div>
            <div style={{fontSize:11,color:expert.clr,fontWeight:600,marginTop:2}}>{fmtD(slot.date)} · {slot.time}</div>
          </div>
          <div style={{fontSize:17,fontWeight:900,color:expert.clr}}>${expert.price}</div>
        </div>
      </div>
      <div className="nh" style={{flex:1,overflowY:"auto",padding:16}}>
        <Field icon={User} label="Full Name" field="name" placeholder="Your full name"/>
        <Field icon={Mail} label="Email Address" field="email" type="email" placeholder="your@email.com"/>
        <Field icon={Phone} label="Phone Number" field="phone" type="tel" placeholder="+1 234 567 8900"/>
        <Field icon={MessageSquare} label="Notes (Optional)" field="notes" placeholder="What would you like to discuss?" multiline/>
        <div style={{display:"flex",alignItems:"center",gap:8,background:C.accD,border:"1px solid rgba(240,160,48,.15)",borderRadius:10,padding:"10px 12px",marginBottom:16}}>
          <Shield size={14} color={C.acc}/>
          <span style={{fontSize:11,color:C.sub}}>Your data is encrypted and protected. 100% secure booking.</span>
        </div>
        <button onClick={submit} disabled={loading}
          style={{width:"100%",background:loading?C.surf:`linear-gradient(135deg,${expert.clr},${expert.clr}bb)`,color:loading?C.muted:"#000",border:`1px solid ${loading?C.brd:expert.clr}`,borderRadius:14,padding:"14px 0",fontSize:15,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",gap:8,transition:"all .2s",cursor:loading?"not-allowed":"pointer",marginBottom:24}}>
          {loading?(<><div style={{width:18,height:18,border:`2px solid ${C.muted}`,borderTop:`2px solid ${C.acc}`,borderRadius:"50%",animation:"spin .7s linear infinite"}}/>Processing...</>):`Confirm Booking · $${expert.price}`}
        </button>
      </div>
    </div>
  );
};

/* ─ MY BOOKINGS ─ */
const MyBookingsScreen = ({bookings,onBack}:{bookings:Booking[];onBack:()=>void}) => {
  const [email,setEmail]=useState("");
  const [searched,setSearched]=useState(false);
  const found=searched?bookings.filter(b=>b.email.toLowerCase()===email.toLowerCase()):[];
  return (
    <div className="slide-in" style={{display:"flex",flexDirection:"column",height:"100%",background:C.bg}}>
      <div style={{padding:"14px 16px",borderBottom:`1px solid ${C.brd}`,background:C.card,flexShrink:0}}>
        <div style={{fontSize:20,fontWeight:900,color:C.txt,marginBottom:4}}>My Sessions</div>
        <div style={{fontSize:12,color:C.muted,marginBottom:14}}>Enter your email to view your bookings</div>
        <div style={{display:"flex",gap:8}}>
          <div style={{flex:1,position:"relative"}}>
            <Mail size={15} color={C.muted} style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)"}}/>
            <input value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==="Enter"&&setSearched(true)} placeholder="your@email.com"
              style={{width:"100%",background:C.surf,border:`1px solid ${C.brd}`,borderRadius:12,padding:"11px 12px 11px 36px",color:C.txt,fontSize:13,fontFamily:"inherit"}}/>
          </div>
          <button onClick={()=>setSearched(true)} style={{background:C.acc,color:"#000",border:"none",borderRadius:12,padding:"0 16px",fontWeight:800,fontSize:13,cursor:"pointer"}}>Search</button>
        </div>
      </div>
      <div className="nh" style={{flex:1,overflowY:"auto",padding:16}}>
        {!searched?(
          <div style={{textAlign:"center",padding:"64px 0",color:C.muted}}>
            <div style={{fontSize:52,marginBottom:16}}>📋</div>
            <div style={{fontSize:16,fontWeight:700,color:C.sub}}>Search Your Bookings</div>
            <div style={{fontSize:12,marginTop:8}}>Enter your email address above</div>
          </div>
        ):found.length===0?(
          <div style={{textAlign:"center",padding:"64px 0",color:C.muted}}>
            <div style={{fontSize:52,marginBottom:16}}>🔍</div>
            <div style={{fontSize:16,fontWeight:700,color:C.sub}}>No bookings found</div>
            <div style={{fontSize:12,marginTop:8}}>No sessions for <span style={{color:C.acc}}>{email}</span></div>
          </div>
        ):(
          <>
            <div style={{fontSize:11,color:C.muted,fontWeight:700,marginBottom:12}}>{found.length} BOOKING{found.length!==1?"S":""} FOUND</div>
            {found.map((b,i)=>(
              <div key={b.id} className="fade-up" style={{animationDelay:`${i*0.07}s`,background:C.card,border:`1px solid ${C.brd}`,borderRadius:16,padding:16,marginBottom:12}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                  <div style={{display:"flex",gap:10,alignItems:"center"}}>
                    <div style={{width:42,height:42,background:`${b.expertClr}18`,borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>{b.expertIco}</div>
                    <div>
                      <div style={{fontSize:14,fontWeight:800,color:C.txt}}>{b.expertName}</div>
                      <div style={{fontSize:11,color:b.expertClr,fontWeight:600,marginTop:2}}>{b.expertSpec}</div>
                    </div>
                  </div>
                  <StatusBadge s={b.status}/>
                </div>
                <div style={{display:"flex",gap:14}}>
                  <span style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.sub}}><Calendar size={12} color={C.muted}/>{fmtD(b.date)}</span>
                  <span style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.sub}}><Clock size={12} color={C.muted}/>{b.time}</span>
                </div>
                {b.notes&&<div style={{marginTop:10,background:C.surf,borderRadius:10,padding:"8px 12px",fontSize:12,color:C.muted,fontStyle:"italic"}}>"{b.notes}"</div>}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};

/* ─ TOAST ─ */
const Toast = ({msg,onClose}:{msg:string;onClose:()=>void}) => (
  <div className="slide-in" style={{position:"absolute",top:8,left:12,right:12,background:"#12122a",border:"1px solid rgba(239,68,68,.4)",borderRadius:13,padding:"10px 14px",display:"flex",alignItems:"center",gap:10,zIndex:200,boxShadow:"0 12px 40px rgba(0,0,0,.8)"}}>
    <div style={{width:8,height:8,borderRadius:"50%",background:C.red,flexShrink:0,animation:"pulse 1s infinite"}}/>
    <span style={{flex:1,fontSize:12,color:C.txt,fontWeight:500}}>{msg}</span>
    <button onClick={onClose} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:18,lineHeight:1}}>×</button>
  </div>
);

/* ─ BOTTOM NAV ─ */
const BottomNav = ({active,onHome,onMine}:{active:string;onHome:()=>void;onMine:()=>void}) => (
  <div style={{display:"flex",background:C.card,borderTop:`1px solid ${C.brd}`,padding:"10px 0 14px",flexShrink:0}}>
    {([{icon:"🏠",label:"Experts",action:onHome,key:"home"},{icon:"📋",label:"My Sessions",action:onMine,key:"mine"}] as const).map(({icon,label,action,key})=>(
      <button key={key} onClick={action}
        style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4,background:"none",border:"none",color:active===key?C.acc:C.muted,padding:"4px 0",transition:"color .2s",cursor:"pointer"}}>
        <span style={{fontSize:20}}>{icon}</span>
        <span style={{fontSize:10,fontWeight:600}}>{label}</span>
        {active===key&&<div style={{width:4,height:4,borderRadius:"50%",background:C.acc,marginTop:-2}}/>}
      </button>
    ))}
  </div>
);

/* ─ GLOBAL CSS ─ */
const GlobalCSS = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    body{background:#000;margin:0;}
    .app{font-family:'Outfit',sans-serif;-webkit-font-smoothing:antialiased;}
    .nh::-webkit-scrollbar{display:none;}.nh{-ms-overflow-style:none;scrollbar-width:none;}
    @keyframes spin{to{transform:rotate(360deg)}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
    @keyframes fade-up{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
    @keyframes slide-in{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:translateX(0)}}
    @keyframes pop-in{0%{transform:scale(.88);opacity:0}100%{transform:scale(1);opacity:1}}
    .fade-up{animation:fade-up .4s ease both;}
    .slide-in{animation:slide-in .3s ease both;}
    .pop-in{animation:pop-in .4s cubic-bezier(.34,1.56,.64,1) both;}
    input:focus,textarea:focus{border-color:rgba(240,160,48,.6)!important;}
    input,textarea{color-scheme:dark;}
    button{font-family:'Outfit',sans-serif;}
    input::placeholder,textarea::placeholder{color:#46467a;}
  `}</style>
);

/* ─ MAIN APP ─ */
export default function App() {
  const [experts,setExperts]=useState<Expert[]>(()=>EXPERTS_RAW.map(e=>({...e})));
  const [screen,setScreen]=useState<"list"|"detail"|"book"|"mine">("list");
  const [expert,setExpert]=useState<Expert|null>(null);
  const [slot,setSlot]=useState<{id:string;time:string;date:string}|null>(null);
  const [bookings,setBookings]=useState<Booking[]>([]);
  const [toast,setToast]=useState<string|null>(null);
  const toastRef=useRef<ReturnType<typeof setTimeout>|null>(null);

  // Socket.io simulation - real-time slot updates every 9s
  useEffect(()=>{
    const interval=setInterval(()=>{
      setExperts(prev=>{
        const copy=prev.map(e=>({...e,slots:{...e.slots}}));
        const idx=Math.floor(Math.random()*copy.length);
        const e=copy[idx];
        const dates=Object.keys(e.slots);
        const date=dates[Math.floor(Math.random()*dates.length)];
        const avail=e.slots[date].filter(s=>!s.booked);
        if(!avail.length)return prev;
        const slt=avail[Math.floor(Math.random()*avail.length)];
        e.slots[date]=e.slots[date].map(s=>s.id===slt.id?{...s,booked:true}:s);
        if(toastRef.current)clearTimeout(toastRef.current);
        setToast(`🔴 ${e.name}'s ${slt.t} slot on ${fmtD(date)} was just booked!`);
        toastRef.current=setTimeout(()=>setToast(null),4500);
        return copy;
      });
    },9000);
    return()=>{clearInterval(interval);if(toastRef.current)clearTimeout(toastRef.current);};
  },[]);

  const liveExpert=expert?experts.find(e=>e.id===expert.id)||expert:null;
  const handleBook=(booking:Booking)=>{
    setBookings(prev=>[...prev,booking]);
    setExperts(prev=>prev.map(e=>e.id===booking.expertId?{
      ...e,slots:{...e.slots,[booking.date]:e.slots[booking.date].map(s=>s.t===booking.time?{...s,booked:true}:s)}
    }:e));
  };

  return (
    <>
      <GlobalCSS/>
      <div style={{minHeight:"100vh",background:"#000",display:"flex",justifyContent:"center",alignItems:"flex-start",padding:"16px 8px"}}>
        <div className="app" style={{width:"100%",maxWidth:400,height:"calc(100dvh - 32px)",minHeight:700,background:C.bg,borderRadius:36,overflow:"hidden",position:"relative",display:"flex",flexDirection:"column",boxShadow:"0 48px 140px rgba(0,0,0,.95),0 0 0 1px rgba(255,255,255,.07)"}}>
          {/* Status Bar */}
          <div style={{background:C.card,padding:"10px 20px",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:`1px solid ${C.brd}`,flexShrink:0}}>
            <span style={{fontSize:13,fontWeight:800,color:C.txt}}>9:41</span>
            <div style={{display:"flex",gap:6,alignItems:"center"}}>
              <Zap size={12} color={C.acc}/>
              <Wifi size={13} color={C.sub}/>
              <div style={{width:26,height:13,border:`1.5px solid ${C.sub}`,borderRadius:3,position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",left:2,top:2,bottom:2,width:"72%",background:C.grn,borderRadius:1}}/>
              </div>
            </div>
          </div>
          {/* Toast */}
          {toast&&<Toast msg={toast} onClose={()=>setToast(null)}/>}
          {/* Screens */}
          <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
            {screen==="list"&&<ListingScreen experts={experts} onSelect={e=>{setExpert(e);setScreen("detail");}} onMine={()=>setScreen("mine")}/>}
            {screen==="detail"&&liveExpert&&<DetailScreen expert={liveExpert} onBack={()=>setScreen("list")} onBook={s=>{setSlot(s);setScreen("book");}}/>}
            {screen==="book"&&liveExpert&&slot&&<BookingScreen expert={liveExpert} slot={slot} onBack={()=>setScreen("detail")} onDone={()=>setScreen("list")} onSubmit={b=>{handleBook(b);}}/>}
            {screen==="mine"&&<MyBookingsScreen bookings={bookings} onBack={()=>setScreen("list")}/>}
          </div>
          {/* Bottom Nav */}
          {(screen==="list"||screen==="mine")&&<BottomNav active={screen==="list"?"home":"mine"} onHome={()=>setScreen("list")} onMine={()=>setScreen("mine")}/>}
        </div>
      </div>
    </>
  );
}
