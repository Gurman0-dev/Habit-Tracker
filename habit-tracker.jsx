import { useState, useEffect, useRef } from "react";

const COLORS = ["#E8C547","#5B8FF9","#61D9B0","#F76E6E","#B87FFF","#FF9A3C","#4DD9E8","#FF6BAE"];
const todayStr = () => new Date().toISOString().split("T")[0];
const getDaysInMonth = (y,m) => new Date(y,m+1,0).getDate();
const getFirstDay = (y,m) => new Date(y,m,1).getDay();

function load() {
  try { const r = localStorage.getItem("hf3"); return r ? JSON.parse(r) : {habits:[],completions:{}}; }
  catch { return {habits:[],completions:{}}; }
}
function save(d) { try { localStorage.setItem("hf3",JSON.stringify(d)); } catch {} }

function ArcRing({pct,color,size=100,sw=8}) {
  const r=(size-sw*2)/2, cx=size/2, cy=size/2, circ=2*Math.PI*r;
  const dash=circ*Math.min(pct/100,1);
  return (
    <svg width={size} height={size} style={{display:"block"}}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={sw}/>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={sw}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{transition:"stroke-dasharray 0.7s cubic-bezier(.4,0,.2,1)"}}/>
      <text x={cx} y={cy+5} textAnchor="middle" fill="#fff" fontSize={size*.22} fontWeight="700" fontFamily="'Syne',sans-serif">{pct}%</text>
    </svg>
  );
}

function WeekBars({habit,completions}) {
  const bars = Array.from({length:7},(_,i)=>{
    const d=new Date(); d.setDate(d.getDate()-(6-i));
    const key=d.toISOString().split("T")[0];
    return {label:d.toLocaleDateString("en",{weekday:"short"}).slice(0,1), done:!!(completions[key]?.[habit.id])};
  });
  return (
    <div style={{display:"flex",gap:6,alignItems:"flex-end",height:52}}>
      {bars.map((b,i)=>(
        <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
          <div style={{width:"100%",borderRadius:4,height:b.done?38:6,background:b.done?habit.color:"rgba(255,255,255,0.05)",transition:"height 0.5s cubic-bezier(.4,0,.2,1)",minHeight:6}}/>
          <span style={{fontSize:9,color:"rgba(255,255,255,0.2)",fontFamily:"'Syne',sans-serif"}}>{b.label}</span>
        </div>
      ))}
    </div>
  );
}

function Heatmap({habit,completions}) {
  const now=new Date(), y=now.getFullYear(), m=now.getMonth();
  const days=getDaysInMonth(y,m), fd=getFirstDay(y,m);
  const cells=[...Array(fd).fill(null),...Array.from({length:days},(_,i)=>{
    const d=i+1, key=`${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    return {d,done:!!(completions[key]?.[habit.id])};
  })];
  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3}}>
        {["S","M","T","W","T","F","S"].map((l,i)=>(
          <div key={i} style={{textAlign:"center",fontSize:9,color:"rgba(255,255,255,0.18)",paddingBottom:2,fontFamily:"'Syne',sans-serif"}}>{l}</div>
        ))}
        {cells.map((c,i)=>c===null?<div key={i}/>:(
          <div key={i} style={{aspectRatio:"1",borderRadius:3,background:c.done?habit.color:"rgba(255,255,255,0.04)",transition:"background 0.3s",display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,color:c.done?"rgba(0,0,0,0.6)":"rgba(255,255,255,0.15)"}}>{c.d}</div>
        ))}
      </div>
    </div>
  );
}

function getStreaks(id,completions) {
  let cur=0,best=0,tmp=0;
  const d=new Date();
  for(let i=0;i<365;i++){const k=d.toISOString().split("T")[0];if(completions[k]?.[id]){cur++;d.setDate(d.getDate()-1);}else break;}
  const d2=new Date();
  for(let i=0;i<365;i++){const k=d2.toISOString().split("T")[0];if(completions[k]?.[id]){tmp++;best=Math.max(best,tmp);}else tmp=0;d2.setDate(d2.getDate()-1);}
  return {cur,best};
}

const HR = ()=><div style={{height:1,background:"rgba(255,255,255,0.05)",margin:"14px 0"}}/>;
const Cap = ({c})=><div style={{fontSize:10,letterSpacing:2,color:"rgba(255,255,255,0.22)",textTransform:"uppercase",fontFamily:"'Syne',sans-serif",marginBottom:10}}>{c}</div>;
const ChevUp = ()=><svg width={12} height={12} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><polyline points="2,8 6,4 10,8"/></svg>;
const ChevDown = ()=><svg width={12} height={12} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><polyline points="2,4 6,8 10,4"/></svg>;
const Check = ()=><svg width={11} height={11} viewBox="0 0 11 11" fill="none"><polyline points="1.5,5.5 4.5,8.5 9.5,2.5" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const Plus = ()=><svg width={13} height={13} viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="6.5" y1="1.5" x2="6.5" y2="11.5"/><line x1="1.5" y1="6.5" x2="11.5" y2="6.5"/></svg>;
const X = ()=><svg width={11} height={11} viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><line x1="1.5" y1="1.5" x2="9.5" y2="9.5"/><line x1="9.5" y1="1.5" x2="1.5" y2="9.5"/></svg>;

export default function App() {
  const [data,setData]=useState(load);
  const [tab,setTab]=useState("today");
  const [adding,setAdding]=useState(false);
  const [name,setName]=useState("");
  const [color,setColor]=useState(COLORS[0]);
  const [expanded,setExpanded]=useState(null);
  const inputRef=useRef();

  useEffect(()=>{save(data);},[data]);
  useEffect(()=>{if(adding)setTimeout(()=>inputRef.current?.focus(),60);},[adding]);

  const today=todayStr();
  const done=data.completions[today]||{};
  const compN=data.habits.filter(h=>done[h.id]).length;
  const totalN=data.habits.length;
  const pct=totalN===0?0:Math.round(compN/totalN*100);

  const toggle=id=>setData(p=>{const day={...(p.completions[today]||{})};day[id]=!day[id];return{...p,completions:{...p.completions,[today]:day}};});
  const addH=()=>{if(!name.trim())return;setData(p=>({...p,habits:[...p.habits,{id:Date.now().toString(),name:name.trim(),color}]}));setName("");setAdding(false);};
  const delH=id=>{setData(p=>({...p,habits:p.habits.filter(h=>h.id!==id)}));if(expanded===id)setExpanded(null);};

  const card={background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,padding:18,marginBottom:10};

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        body{background:#080810;}
        input::placeholder{color:rgba(255,255,255,0.18);}
        input:focus{outline:none;}
        button{transition:opacity 0.15s,transform 0.1s;}
        button:active{transform:scale(0.96);}
        ::-webkit-scrollbar{width:3px;}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);border-radius:2px;}
      `}</style>

      <div style={{minHeight:"100vh",background:"#080810",color:"#fff",fontFamily:"'Syne',sans-serif",paddingBottom:80}}>
        <div style={{padding:"28px 20px 0",maxWidth:480,margin:"0 auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24}}>
            <div>
              <div style={{fontSize:20,fontWeight:800,letterSpacing:-0.5}}>HabitFlow</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.28)",marginTop:3,letterSpacing:0.3}}>
                {new Date().toLocaleDateString("en",{weekday:"long",month:"long",day:"numeric"})}
              </div>
            </div>
            <div style={{textAlign:"right"}}>
              <span style={{fontSize:30,fontWeight:800,lineHeight:1}}>{compN}</span>
              <span style={{fontSize:16,color:"rgba(255,255,255,0.25)"}}>/{totalN}</span>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.28)",marginTop:2}}>completed</div>
            </div>
          </div>
          <div style={{height:3,background:"rgba(255,255,255,0.05)",borderRadius:2,marginBottom:22,overflow:"hidden"}}>
            <div style={{height:"100%",width:`${pct}%`,background:"linear-gradient(90deg,#5B8FF9,#61D9B0)",borderRadius:2,transition:"width 0.7s cubic-bezier(.4,0,.2,1)"}}/>
          </div>
          <div style={{display:"flex",gap:6,marginBottom:18}}>
            {["today","stats"].map(t=>(
              <button key={t} onClick={()=>setTab(t)} style={{
                padding:"7px 18px",borderRadius:20,border:"none",cursor:"pointer",
                fontSize:12,fontWeight:700,fontFamily:"'Syne',sans-serif",letterSpacing:0.5,textTransform:"capitalize",
                background:tab===t?"#fff":"rgba(255,255,255,0.05)",
                color:tab===t?"#080810":"rgba(255,255,255,0.35)"
              }}>{t==="today"?"Today":"Stats"}</button>
            ))}
          </div>
        </div>

        <div style={{maxWidth:480,margin:"0 auto",padding:"0 20px"}}>
          {tab==="today"&&(
            <>
              {totalN===0&&!adding&&(
                <div style={{...card,textAlign:"center",padding:"38px 20px"}}>
                  <div style={{width:36,height:36,borderRadius:10,background:"rgba(255,255,255,0.05)",margin:"0 auto 12px",display:"flex",alignItems:"center",justifyContent:"center",color:"rgba(255,255,255,0.2)"}}>
                    <Plus/>
                  </div>
                  <div style={{fontSize:14,fontWeight:700,color:"rgba(255,255,255,0.4)"}}>No habits yet</div>
                  <div style={{fontSize:12,color:"rgba(255,255,255,0.18)",marginTop:4}}>Add your first one below</div>
                </div>
              )}
              {data.habits.map(h=>{
                const isDone=!!done[h.id];
                const {cur}=getStreaks(h.id,data.completions);
                const isOpen=expanded===h.id;
                return (
                  <div key={h.id} style={{...card,borderColor:isDone?h.color+"28":"rgba(255,255,255,0.07)",transition:"border-color 0.3s"}}>
                    <div style={{display:"flex",alignItems:"center",gap:12}}>
                      <button onClick={()=>toggle(h.id)} style={{width:24,height:24,borderRadius:7,border:`1.5px solid ${isDone?h.color:"rgba(255,255,255,0.15)"}`,background:isDone?h.color:"transparent",cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>{isDone&&<Check/>}</button>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:14,fontWeight:600,color:isDone?"rgba(255,255,255,0.25)":"#fff",textDecoration:isDone?"line-through":"none",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",transition:"all 0.2s"}}>{h.name}</div>
                        {cur>0&&<div style={{fontSize:11,color:h.color,marginTop:1,fontWeight:600}}>{cur} day streak</div>}
                      </div>
                      <div style={{width:7,height:7,borderRadius:"50%",background:h.color,flexShrink:0}}/>
                      <button onClick={()=>setExpanded(isOpen?null:h.id)} style={{background:"none",border:"none",cursor:"pointer",color:"rgba(255,255,255,0.2)",padding:"2px 3px"}}>{isOpen?<ChevUp/>:<ChevDown/>}</button>
                      <button onClick={()=>delH(h.id)} style={{background:"none",border:"none",cursor:"pointer",color:"rgba(255,255,255,0.12)",padding:"2px 3px"}}
                        onMouseEnter={e=>e.currentTarget.style.color="#F76E6E"}
                        onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.12)"}><X/></button>
                    </div>
                    {isOpen&&(
                      <div style={{marginTop:14}}>
                        <HR/><Cap c="Last 7 Days"/><WeekBars habit={h} completions={data.completions}/>
                        <HR/><Cap c="This Month"/><Heatmap habit={h} completions={data.completions}/>
                      </div>
                    )}
                  </div>
                );
              })}
              {adding?(
                <div style={card}>
                  <input ref={inputRef} value={name} onChange={e=>setName(e.target.value)}
                    onKeyDown={e=>{if(e.key==="Enter")addH();if(e.key==="Escape")setAdding(false);}}
                    placeholder="Name your habit..."
                    style={{width:"100%",background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.09)",borderRadius:10,padding:"10px 14px",color:"#fff",fontSize:14,fontFamily:"'Syne',sans-serif",marginBottom:14}}/>
                  <Cap c="Pick a color"/>
                  <div style={{display:"flex",gap:7,marginBottom:16,flexWrap:"wrap"}}>
                    {COLORS.map(c=>(<button key={c} onClick={()=>setColor(c)} style={{width:22,height:22,borderRadius:"50%",background:c,border:`2px solid ${color===c?"#fff":"transparent"}`,cursor:"pointer",transition:"border 0.15s"}}/>))}
                  </div>
                  <div style={{display:"flex",gap:8}}>
                    <button onClick={addH} style={{flex:1,padding:"10px",borderRadius:10,border:"none",background:color,color:"#000",fontWeight:700,cursor:"pointer",fontSize:13,fontFamily:"'Syne',sans-serif"}}>Add Habit</button>
                    <button onClick={()=>setAdding(false)} style={{padding:"10px 16px",borderRadius:10,border:"none",background:"rgba(255,255,255,0.05)",color:"rgba(255,255,255,0.35)",cursor:"pointer",fontSize:13,fontFamily:"'Syne',sans-serif"}}>Cancel</button>
                  </div>
                </div>
              ):(
                <button onClick={()=>setAdding(true)} style={{width:"100%",padding:"13px",borderRadius:16,border:"1px dashed rgba(255,255,255,0.1)",background:"none",color:"rgba(255,255,255,0.22)",cursor:"pointer",fontSize:13,fontFamily:"'Syne',sans-serif",fontWeight:600,letterSpacing:0.5,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.2)";e.currentTarget.style.color="rgba(255,255,255,0.45)";}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.1)";e.currentTarget.style.color="rgba(255,255,255,0.22)";}}>
                  <Plus/> New Habit
                </button>
              )}
            </>
          )}
          {tab==="stats"&&(
            <>
              {totalN===0?(
                <div style={{...card,textAlign:"center",padding:"38px"}}>
                  <div style={{fontSize:13,color:"rgba(255,255,255,0.25)"}}>Add habits to see your stats</div>
                </div>
              ):(
                <>
                  <div style={card}>
                    <Cap c="Overall Today"/>
                    <div style={{display:"flex",justifyContent:"center",marginBottom:14}}><ArcRing pct={pct} color="#5B8FF9" size={108}/></div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center"}}>
                      {data.habits.map(h=>(<div key={h.id} style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"rgba(255,255,255,0.4)"}}><div style={{width:7,height:7,borderRadius:"50%",background:done[h.id]?h.color:"rgba(255,255,255,0.1)"}}/>{h.name}</div>))}
                    </div>
                  </div>
                  <div style={card}>
                    <Cap c="Streaks"/>
                    {data.habits.map(h=>{
                      const {cur,best}=getStreaks(h.id,data.completions);
                      return (
                        <div key={h.id} style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
                          <div style={{width:3,height:34,borderRadius:2,background:h.color,flexShrink:0}}/>
                          <div style={{flex:1}}>
                            <div style={{fontSize:13,fontWeight:600}}>{h.name}</div>
                            <div style={{fontSize:11,color:"rgba(255,255,255,0.25)"}}>Best: {best} days</div>
                          </div>
                          <div style={{textAlign:"right"}}>
                            <div style={{fontSize:22,fontWeight:800,color:h.color,lineHeight:1}}>{cur}</div>
                            <div style={{fontSize:10,color:"rgba(255,255,255,0.22)"}}>current</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {data.habits.map(h=>(
                    <div key={h.id} style={card}>
                      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
                        <div style={{width:8,height:8,borderRadius:"50%",background:h.color}}/>
                        <span style={{fontSize:14,fontWeight:700}}>{h.name}</span>
                      </div>
                      <Cap c="Weekly"/><WeekBars habit={h} completions={data.completions}/>
                      <HR/><Cap c="Monthly"/><Heatmap habit={h} completions={data.completions}/>
                    </div>
                  ))}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}