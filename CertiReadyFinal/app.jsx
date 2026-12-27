import React,{useState as state} from 'react'
import {createRoot} from 'react-dom/client'
const domains=['Cloud Concepts','Security and Compliance','Cloud Technology and Services','Billing, Pricing and Support']
async function api(url,data){
 const r=await fetch(url,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
 if(!r.ok)throw Error((await r.json()).detail||'Request failed')
 return r.json()
}
function App(){
 const [hist,H]=state([]),[info,I]=state({objectives:[]}),[tab,T]=state('Overview'),[report,R]=state(null),[quiz,Q]=state([]),[pos,P]=state(0),[answers,A]=state({}),[params,V]=state(''),[error,E]=state(''),[busy,B]=state(false),[coach,C]=state(''),[domain,D]=state(0),[variant,F]=state(0),[mins,M]=state(0),[left,L]=state(null),[online,O]=state(null)
 React.useEffect(()=>{Promise.all([api('/info'),api('/history')]).then(([i,h])=>{I(i);H(h)}).catch(e=>E(e.message));api('/status').then(O)},[])
 React.useEffect(()=>{if(!left||!quiz.length)return;let timer=setTimeout(()=>L(left-1),1000);return ()=>clearTimeout(timer)},[left,quiz])
 async function run(fn){B(true);E('');try{await fn()}catch(e){E(e.message)}finally{B(false)}}
 function go(t,r=null){if(quiz.length&&!confirm('Leave this attempt? Unsaved answers will be lost.'))return;T(t);R(r);Q([]);C('');E('');window.scrollTo(0,0)}
 function start(id=0){run(async()=>{let s='?previous='+id+'&domain='+(id?0:domain)+'&variant='+variant;let q=await api('/quiz'+s);V(s);A({});P(0);L(mins?mins*60:null);Q(q);window.scrollTo(0,0)})}
 function finish(){run(async()=>{let r=await api('/grade'+params,answers);H([r,...hist]);Q([]);T('Results');R(r);C('');window.scrollTo(0,0)})}
 const item=quiz[pos], latest=hist.find(r=>!r.practice), base=report||latest, gaps=(base?.review||[]).filter(x=>!x.ok).sort((a,b)=>base.scores[a.d-1]-base.scores[b.d-1]), trend=hist.filter(x=>!x.practice).slice(0,6).reverse()
 const link=d=>'https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain'+d+'.html'
 const pages=['Overview','Assessment','Study plan','AI studio','Objectives','History','Profile']
 const bars=<section><small>{base?'Domain accuracy':'Exam weights'}</small>{domains.map((d,i)=>{let v=base?base.scores[i]:[24,30,34,12][i];return <div key={d} className="bar">{d}<b>{v==null?'—':Math.round(v)+'%'}</b><progress max="100" value={v||0}/></div>})}</section>
 const history=<section><small>Recent attempts</small>{!hist.length&&<p>Your results will appear here.</p>}{hist.slice(0,tab==='Overview'?3:30).map(r=><button className="choice" key={r.id} onClick={()=>go('Results',r)}><b>#{r.id}　{r.domain?domains[r.domain-1]:r.practice?'Practice':'Diagnostic'}</b>　{r.score}%<div>{r.date||'Imported'} · {r.review.length} questions</div></button>)}</section>
 const plan=<section><small>REVISION PRIORITIES</small><h2>{!base?'Start with a diagnostic':gaps.length?gaps.length+' topics to revisit':'All sampled answers correct'}</h2>
 {gaps.map((x,i)=><details key={i} open={i===0}><summary>{i+1}. {x.topic}</summary><p>{x.note}</p><a href={link(x.d)} target="_blank" rel="noreferrer">Review AWS domain {x.d} ↗</a> · Explain the difference between your choice and the correct answer.</details>)}
 {gaps.length?<><button disabled={busy} className="go" onClick={()=>start(base.id)}>Retry missed topics →</button> <button disabled={busy} onClick={()=>run(async()=>C(await api('/coach/'+base.id,{})))}>AI exercises</button><p style={{whiteSpace:'pre-wrap'}}>{coach}</p></>:<button className="go" onClick={()=>go('Assessment')}>Choose assessment →</button>}</section>
 const [menu,setMenu]=state(false)
 const icons=['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','M8 5H5v16h14V5h-3 M9 3h6v4H9z M8 14l3 3 5-6','M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16 M15 5v16','M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3Z M19 2v6 M16 5h6','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14','M3 11a9 9 0 1 1 2 7 M3 4v7h6 M12 7v6l4 2','M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-2a8 6 0 0 1 16 0v2']
 return <div className="shell"><aside className={menu?'expanded':''}><div className="brand"><svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="12" fill="#68f1cf"/><path d="M9 20l7 7L31 12M19 29l11-11" fill="none" stroke="#112f49" strokeWidth="3" strokeLinecap="round"/></svg>CertiReady AI<button className="toggle" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?'Close':'Menu'}</button></div>
 <nav>{pages.map((t,i)=><React.Fragment key={t}>{[0,3,5].includes(i)&&<div className="group">{i===0?'Workspace':i===3?'Learning':'Personal'}</div>}<button disabled={busy} aria-current={(item?'Assessment':tab==='Results'?'History':tab)===t?'page':undefined} onClick={()=>{setMenu(false);go(t)}}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[i]}/></svg>{t}</button></React.Fragment>)}</nav>
 <div className="status"><b>{info.name||'Local learner'}</b><div><i className={online?'on':''}/>{online===null?'Checking Ollama':online?'Qwen3 available':'AI offline'}</div></div></aside>
 <main><header><b>{item?'Assessment':tab}</b><small>AWS　/　CLF-C02</small></header>
 {busy&&<p>Working…</p>}{error&&<p role="alert">{error}</p>}
 {item?<section><small>{domains[item.d-1]}　/　{pos+1} OF {quiz.length}</small><progress value={Object.keys(answers).length} max={quiz.length}/>
 {left!==null&&<b>{left?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'Time reached · finish at your own pace'}</b>}
 <h2>{item.q}</h2>{item.choices.map((x,k)=><button disabled={busy} key={x} className="choice" aria-pressed={answers[item.i]===x} onClick={()=>A({...answers,[item.i]:x})}>{'ABCD'[k]}　{x}</button>)}
 <footer><button disabled={!pos||busy} onClick={()=>P(pos-1)}>Back</button><button className="go" disabled={!answers[item.i]||busy} onClick={()=>pos+1===quiz.length?finish():P(pos+1)}>{pos+1===quiz.length?'View results':'Next →'}</button></footer></section>
 :report?<><article><small>{report.practice?'PRACTICE ACCURACY':'WEIGHTED DIAGNOSTIC'}　/　#{report.id}</small><h1>{report.score}%</h1><p>{report.review.filter(x=>x.ok).length} of {report.review.length} correct · Sample only, no pass prediction</p><a className="go download" href={'/pdf/'+report.id}>Download PDF ↓</a></article><div className="grid">{bars}{plan}</div>
 <section><h2>Answer review</h2>{report.review.map(x=><details key={x.i}><summary>{x.ok?'✓':'✗'}　{x.q}</summary><p>Your answer — {x.answer}<br/>Correct — {x.key}</p>{x.note}</details>)}</section></>
 :tab==='Overview'?<><article><div className="ring" style={{'--value':(latest?.score||0)+'%'}}><div>{latest?latest.score+'%':'—'}<span>Diagnostic</span></div></div><small>AWS CERTIFIED CLOUD PRACTITIONER</small><h1>{latest?'Continue your preparation':'Find your starting point'}</h1><p>{latest?gaps.length+' missed topics · '+latest.review.length+' questions sampled':'19 objectives across four exam domains'}</p><button className="go" onClick={()=>go(latest?'Study plan':'Assessment')}>{latest?'See study plan':'Start diagnostic'} →</button> <button onClick={()=>go(latest?'Assessment':'AI studio')}>{latest?'New assessment':'AI studio'}</button></article>
 <div className="grid">{bars}<section><small>Diagnostic trend</small>{trend.length?<div className="trend">{trend.map(r=><div key={r.id}><b>{r.score}%</b><div style={{height:"calc(3px + "+r.score+" * var(--unit))"}}/>#{r.id}</div>)}</div>:<p>Take a diagnostic to start tracking your progress.</p>}<p>{trend.length===1?'Complete another diagnostic to compare scores.':'Weighted by exam domain. Practice is tracked separately.'}</p></section></div>{history}</>
 :tab==='Assessment'?<section><small>ASSESSMENT SETUP</small><h2>Choose your focus</h2><label>Exam scope<select value={domain} onChange={e=>D(+e.target.value)}><option value={0}>All domains · weighted diagnostic</option>{domains.map((d,i)=><option key={d} value={i+1}>{d}</option>)}</select></label>
 <label>Question set<select value={variant} onChange={e=>F(+e.target.value)}><option value="0">A · First attempt</option><option value="1">B · Alternate scenarios</option></select></label>
 <label>Practice timer<select value={mins} onChange={e=>M(+e.target.value)}>{[0,5,15,30].map(n=><option key={n} value={n}>{n?n+' minutes · reminder only':'Untimed'}</option>)}</select></label>
 <button disabled={busy} className="go" onClick={()=>start()}>Begin {[19,4,4,8,3][domain]} questions →</button></section>
 :tab==='Study plan'?plan:tab==='History'?history:tab==='AI studio'?<Study/>:tab==='Objectives'?domains.map((d,i)=><section key={d}><small>DOMAIN {i+1}　/　{[24,30,34,12][i]}%</small><h2>{d}</h2>{info.objectives.filter(x=>+x[0][0]===i+1).map(([id,t,a,b])=><details key={id}><summary>{id}　{t}</summary><p>{a} {b}</p><button onClick={()=>{D(i+1);go('Assessment')}}>Practise domain</button></details>)}<a href={link(i+1)} target="_blank" rel="noreferrer">Official AWS objectives ↗</a></section>)
 :<section><h2>{info.name||'Local learner'}</h2><p>Imported attempts stay in the local workspace. Each registered profile starts with its own history. Sessions end when the server stops.</p><form onSubmit={e=>{e.preventDefault();let data=Object.fromEntries(new FormData(e.target));run(async()=>{await api('/account',{...data,action:e.nativeEvent.submitter.value});location.reload()})}}>{info.name?<button value="logout">Sign out</button>:<><input required name="name" placeholder="Username" minLength="2" maxLength="36"/><input type="password" name="password" minLength="8" required placeholder="Password · 8 or more characters"/><button className="go" value="login">Sign in</button> <button value="register">Register</button></>}</form></section>}
 </main></div>
}
createRoot(document.querySelector('#root')).render(<App/>)
function Study(){
 const [help,J]=state(null)
 const [data,D]=state({docs:[],attempts:[]}),[doc,S]=state(''),[topic,T]=state(''),[semantic,M]=state(false),[q,Q]=state(null),[answer,A]=state(''),[result,R]=state(null),[busy,B]=state(''),[error,E]=state('')
 function load(x){D(x);S(x.docs[0]?.[0]||'')}
 React.useEffect(()=>{api('/materials').then(load).catch(e=>E(e.message))},[])
 async function run(msg,fn){B(msg);E('');try{await fn()}catch(e){E(e.message)}finally{B('')}}
 function reset(){J(null);Q(null);R(null);A('')}
 function upload(e){
  const file=e.target.files[0];if(!file)return
  e.target.value=''
  run('Reading material…',async()=>{
   const r=await fetch('/materials?name='+encodeURIComponent(file.name),{method:'POST',body:file})
   const x=await r.json();if(!r.ok)throw Error(x.detail)
   reset();load(x)
  })
 }
 return <section className="study"><small>LOCAL AI　 /　 {data.model}</small><h2>Practise from your notes</h2>
 <fieldset disabled={!!busy}><label>Upload an exam guide or lesson · PDF or TXT, up to 10 MB<input type="file" accept=".pdf,.txt" onChange={upload}/></label>
 {doc&&<><select aria-label="Material" value={doc} onChange={e=>{reset();S(e.target.value)}}>{data.docs.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select>
 <input aria-label="Topic" placeholder="Enter a topic or ask a question" value={topic} onChange={e=>{reset();T(e.target.value)}}/>
 <label><input type="checkbox" checked={semantic} onChange={e=>M(e.target.checked)}/> Semantic search · requires optional setup</label><br/>
 <button className="go" disabled={topic.trim().length<2||topic.length>120} onClick={()=>run('Finding a passage and generating a question…',async()=>{reset();Q(await api('/drill',{doc,topic,semantic}))})}>Generate question →</button> <button disabled={topic.trim().length<2||topic.length>120} onClick={()=>run('Reading your notes…',async()=>{reset();J(await api('/tutor',{doc,topic,semantic}))})}>Ask tutor</button>
 {help&&<><p>{help.answer}</p><details><summary>Source · page {help.page}</summary>{help.source}</details></>}</>}
 {q&&<><h3>{q.question}</h3>{q.choices.map(x=><button key={x} className="choice" disabled={!!result} aria-pressed={x===answer} onClick={()=>run('Checking…',async()=>{R(await api('/check/'+q.id,{answer:x}));A(x);D(await api('/materials'))})}>{x}</button>)}</>}
 {result&&<><h3>{answer===result.correct?'Correct':'Review this answer'} · {result.correct}</h3><p>{result.explanation}</p><blockquote>“{result.evidence}”</blockquote>{result.name} · p. {result.page}<p>AI-generated answer. Check the source before relying on it.</p></>}
 </fieldset>{busy&&<p>{busy}</p>}{error&&<p role="alert">{error}</p>}
 {!!data.attempts.length&&<details><summary>Recent AI practice · separate from diagnostic</summary>{data.attempts.map((x,i)=><div key={i}>{x.ok?'✓':'✗'} {x.topic}</div>)}</details>}</section>
}
