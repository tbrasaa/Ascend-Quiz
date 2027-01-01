import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Route, Routes, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Award, CheckCircle2, Clock3, Crown, GraduationCap, LogOut, Medal, Maximize2, Minimize2, ShieldCheck, Sparkles, TrendingDown, TrendingUp, Minus, Trophy, Users, Zap } from "lucide-react";
import { addQuizQuestion, advanceParticipantQuestion, clearParticipantCredential, createQuizSession, deleteQuizQuestion, finishQuizSession, getCurrentQuestion, getHostQuestions, getHostSession, getParticipantCredential, getQuizLeaderboard, getAdminSessions, joinQuiz, signInAdmin, signOutAdmin, startQuizSession, submitQuizAnswer, updateDraftSessionTitle, updateQuizQuestion, updateSessionQuestionLimit } from "./lib/quizApi.js";

function Brand({light=false}) {
  return <Link className={`brand ${light ? "brand-light" : ""}`} to="/">
    <img src="/images/ascend-logo.webp" alt="ASCEND" />
    <span><strong>ASCEND</strong><small>QUIZ</small></span>
  </Link>;
}

function Home() {
  const [code,setCode]=useState("");
  const nav=useNavigate();
  return <main className="home-page">
    <header className="site-header page-shell"><Brand/><div className="header-right"><span className="header-tag"><span className="live-dot"/> COMPETITION PLATFORM</span><Link className="admin-link" to="/admin"><ShieldCheck size={15}/> Admin</Link></div></header>
    <section className="hero page-shell">
      <div className="hero-copy">
        <span className="eyebrow"><Sparkles size={14}/> A STEP CLOSER TO EXCELLENCE</span>
        <h1>Rise with purpose.<br/><em>Reach your future.</em></h1>
        <p className="hero-description">Setiap langkah adalah bagian dari perjalanan. Tunjukkan pengetahuan, keteguhan, dan keberanianmu untuk terus berkembang bersama ASCEND.</p>
        <form className="join-form" onSubmit={e=>{e.preventDefault();nav("/join?code="+encodeURIComponent(code.trim().toUpperCase()));}}>
          <label htmlFor="game-code">PUNYA KODE PERMAINAN?</label>
          <div className="join-input-row"><input id="game-code" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} maxLength={8} placeholder="Masukkan kode" required/><button type="submit">Gabung sekarang <ArrowRight size={17}/></button></div>
        </form>
        <div className="hero-note"><ShieldCheck size={15}/> Tidak perlu membuat akun. Cukup masukkan nama, kelas, dan kode.</div>
      </div>
      <div className="hero-visual" aria-label="Ilustrasi kompetisi ASCEND">
        <div className="visual-glow"/><div className="visual-ring ring-one"/><div className="visual-ring ring-two"/>
        <div className="hero-emblem"><img src="/images/ascend-logo.webp" alt="Logo ASCEND"/><span>RISE • REACH • ASCEND</span></div>
        <div className="float-card float-top"><Zap size={17}/><span><b>Think faster</b><small>Every second counts</small></span></div>
        <div className="float-card float-bottom"><Trophy size={19}/><span><b>Your moment to shine</b><small>Climb the leaderboard</small></span></div>
        <span className="visual-spark spark-a">✳</span><span className="visual-spark spark-b">✦</span>
      </div>
    </section>
    <section className="feature-band page-shell">
      <article><span className="feature-icon"><Clock3/></span><div><b>Beat the clock</b><small>Jawab dengan cepat dan tepat.</small></div></article>
      <article><span className="feature-icon"><Award/></span><div><b>Earn your points</b><small>Kecepatan dan ketepatan berarti.</small></div></article>
      <article><span className="feature-icon"><Trophy/></span><div><b>Reach the top</b><small>Buktikan dirimu di leaderboard.</small></div></article>
    </section>
    <section className="how-section page-shell"><span className="eyebrow">YOUR JOURNEY STARTS HERE</span><h2>The journey to <em>excellence.</em></h2><div className="how-grid"><article><b>01</b><h3>Join the arena</h3><p>Masukkan kode permainan dan identitas peserta.</p></article><article><b>02</b><h3>Play with purpose</h3><p>Jawab setiap pertanyaan sebelum waktu habis.</p></article><article><b>03</b><h3>Claim your place</h3><p>Pantau skor dan raih posisi terbaikmu.</p></article></div></section>
    <footer className="site-footer"><Brand light/><span>A STEP CLOSER TO EXCELLENCE AND NEW DIRECTION</span><small>© {new Date().getFullYear()} ASCEND QUIZ</small></footer>
  </main>;
}

function Join() {
  const [params]=useSearchParams();const nav=useNavigate();
  const [code,setCode]=useState(params.get("code")||"");const [name,setName]=useState("");const [klass,setKlass]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);
  async function go(e){e.preventDefault();setBusy(true);setError("");try{const normalizedCode=code.trim().toUpperCase();const history=JSON.parse(localStorage.getItem("ascend-participant-history")||"[]");const previous=history.find(item=>item.code===normalizedCode&&item.displayName.trim().toLowerCase()===name.trim().toLowerCase()&&item.className.trim().toLowerCase()===klass.trim().toLowerCase());if(previous){nav("/my-games?code="+encodeURIComponent(normalizedCode));return;}await joinQuiz(code,name,klass);nav("/play");}catch(x){setError(x.message);}finally{setBusy(false);}}
  return <main className="auth-page"><div className="auth-orb orb-left"/><div className="auth-orb orb-right"/><Brand/><section className="panel auth-panel"><span className="eyebrow"><GraduationCap size={15}/> PARTICIPANT REGISTRATION</span><h1>Ready to <em>ascend?</em></h1><p className="panel-intro">Lengkapi identitasmu untuk bergabung ke dalam permainan.</p><form onSubmit={go}>
    <label>Nama lengkap</label><input value={name} onChange={e=>setName(e.target.value)} minLength={2} maxLength={40} placeholder="Nama yang akan tampil di leaderboard" required/>
    <label>Kelas</label><input value={klass} onChange={e=>setKlass(e.target.value)} placeholder="Contoh: XI-2" maxLength={40} required/>
    <label>Kode permainan</label><input className="code-input" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} maxLength={8} placeholder="ABC123" required/>
    <button className="full-button" disabled={busy}>{busy?"Menghubungkan...":"Masuk ke permainan"} <ArrowRight size={17}/></button>
  </form>{error&&<p className="notice">{error}</p>}<p className="privacy-note"><ShieldCheck size={14}/> Data ini digunakan untuk identitas peserta dan leaderboard.</p></section><Link className="back-link" to="/">← Kembali ke halaman utama</Link></main>;
}

function Play() {
  const nav=useNavigate();const credential=getParticipantCredential();
  const [q,setQ]=useState(null);const [choice,setChoice]=useState(null);const [sent,setSent]=useState(false);const [error,setError]=useState("");const [now,setNow]=useState(Date.now());
  useEffect(()=>{if(!credential){nav("/");return;}let alive=true;const load=async()=>{try{const d=await getCurrentQuestion();if(!alive)return;setQ(d);if(d.status==="finished")nav("/results");}catch(e){if(alive)setError(e.message);}};load();const id=setInterval(load,2000);return()=>{alive=false;clearInterval(id);};},[nav]);
  useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),250);return()=>clearInterval(id);},[]);
  useEffect(()=>{setChoice(null);setSent(Boolean(q?.has_answered));setError("");},[q?.position]);
  const remaining=useMemo(()=>{if(!q?.question_started_at||!q?.duration_seconds)return null;return Math.max(0,Math.ceil(q.duration_seconds-(now-Date.parse(q.question_started_at))/1000));},[q,now]);
  async function send(){if(choice===null)return;try{await submitQuizAnswer(choice);setSent(true);const latest=await getCurrentQuestion();setQ(latest);}catch(e){setError(e.message);}}
  async function next(){try{await advanceParticipantQuestion();setChoice(null);setSent(false);setError("");const latest=await getCurrentQuestion();setQ(latest);}catch(e){setError(e.message);}}
  if(!credential)return null;
  return <main className="game-page"><header className="game-header"><Brand/><div className="participant-chip"><span className="avatar">{credential.displayName.slice(0,1).toUpperCase()}</span><span><b>{credential.displayName}</b><small>{credential.className}</small></span></div></header>
    <section className="game-content">{!q?<div className="panel game-panel"><div className="loader-mark"><span/></div><h1>Menyiapkan arena...</h1><p>Mohon tunggu sebentar.</p></div>:q.status==="waiting"?<div className="panel waiting-panel"><div className="waiting-art"><div className="waiting-ring"/><img src="/images/ascend-logo.webp" alt="ASCEND"/></div><span className="eyebrow">YOU ARE IN</span><h1>Kamu sudah bergabung!</h1><p>Yeay, identitasmu sudah tercatat. Tetap di halaman ini, admin akan segera memulai permainan.</p><div className="waiting-status"><span className="live-dot"/> MENUNGGU ADMIN MEMULAI</div><small className="muted">Kode permainan: <b>{credential.code}</b></small></div>:q.status==="finished"?<div className="panel game-panel"><Trophy className="large-icon"/><h1>Permainan selesai!</h1><p>Mengambil hasil akhir...</p></div>:<div className="quiz-layout">
      <div className="quiz-meta"><span>QUESTION <b>{q.position}</b> <i>/ {q.total_questions}</i></span><span className={remaining!==null&&remaining<=5?"timer urgent":"timer"}><Clock3 size={17}/>{remaining===null?"--":`00:${String(remaining).padStart(2,"0")}`}</span></div>
      <div className="progress-track"><span style={{width:`${(q.position/q.total_questions)*100}%`}}/></div>
      <section className="panel question-panel"><span className="eyebrow">PILIH JAWABAN TERBAIKMU</span><h1>{q.prompt}</h1><div className="answer-grid">{q.options.map((o,i)=><button type="button" key={i} className={`answer-option ${choice===i?"selected":""}`} disabled={sent||remaining===0} onClick={()=>setChoice(i)}><span className="option-letter">{String.fromCharCode(65+i)}</span><span>{o}</span>{choice===i&&<CheckCircle2 size={19}/>}</button>)}</div><button className="full-button submit-answer" disabled={choice===null||sent||remaining===0} onClick={send}>{sent?"Jawaban terkirim":"Submit Jawaban"} <ArrowRight size={17}/></button>{sent&&<p className="success-note"><CheckCircle2 size={15}/> Jawabanmu sudah diterima. Lanjutkan saat siap.</p>}{remaining===0&&!sent&&<p className="notice">Waktu menjawab telah habis. Kamu bisa lanjut ke soal berikutnya.</p>}{(sent||remaining===0)&&<button type="button" className="full-button submit-answer" onClick={next}>Lanjut ke soal berikutnya <ArrowRight size={17}/></button>}{error&&<p className="notice">{error}</p>}</section>
    </div>}</section><footer className="game-footer">ASCEND QUIZ <span>•</span> PLAY WITH EXCELLENCE</footer></main>;
}

function ParticipantHistory() {
  const [params]=useSearchParams();
  const selectedCode=params.get("code")?.trim().toUpperCase();
  const allHistory=JSON.parse(localStorage.getItem("ascend-participant-history")||"[]");
  const history=selectedCode?allHistory.filter(item=>item.code===selectedCode):allHistory;
  return <main className="results-page"><header className="game-header"><Brand/><Link className="secondary-button" to="/">Beranda</Link></header><section className="results-content participant-history-content"><div className="results-heading"><span className="eyebrow">YOUR ASCEND JOURNEY</span><h1>Riwayat <em>permainan.</em></h1><p>Daftar sesi ASCEND QUIZ yang pernah kamu ikuti di perangkat ini.</p></div><section className="panel leaderboard-panel"><div className="leaderboard-title"><div><span className="eyebrow">YOUR RECORDS</span><h2>Riwayat permainan</h2></div><span className="participant-count">{history.length} sesi</span></div>{history.length===0?<div className="history-empty"><strong>Belum ada riwayat permainan.</strong><span>Sesi yang kamu ikuti akan tercatat di sini.</span></div>:<div className="participant-history-list">{history.map((item,index)=><article className="history-item" key={`${item.code}-${item.joinedAt}-${index}`}><div className="history-main"><span className="history-date">{new Date(item.joinedAt).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"})}</span><h3>{item.title}</h3><span className="history-code">KODE: {item.code}</span><small>{item.displayName} · {item.className}</small></div><span className="history-status status-finished">Diikuti</span></article>)}</div>}<Link className="full-button participant-home-button" to="/">Kembali ke halaman utama <ArrowRight size={17}/></Link></section></section><footer className="game-footer">ASCEND QUIZ <span>•</span> YOUR JOURNEY, YOUR PROGRESS</footer></main>;
}

function Results() {
  const c=getParticipantCredential();const nav=useNavigate();const [rows,setRows]=useState([]);const [error,setError]=useState("");
  useEffect(()=>{if(!c)return;let alive=true;const load=async()=>{try{const d=await getQuizLeaderboard(c.code);if(alive)setRows(d||[]);}catch(e){if(alive)setError(e.message);}};load();const id=setInterval(load,3000);return()=>{alive=false;clearInterval(id);};},[]);
  const mine=rows.find(x=>x.display_name===c?.displayName&&x.class_name===c?.className);
  return <main className="results-page"><header className="game-header"><Brand/><span className="header-tag">FINAL RESULTS</span></header><section className="results-content"><div className="results-heading"><span className="eyebrow"><Trophy size={15}/> THE FINAL STANDINGS</span><h1>You've made it<br/><em>to the finish.</em></h1><p>Inilah hasil akhir perjuangan seluruh peserta ASCEND QUIZ.</p></div>{mine&&<div className="my-result"><span>YOUR RESULT</span><b>#{mine.rank}</b><strong>{mine.score.toLocaleString("id-ID")} <small>POINTS</small></strong><p>{mine.display_name} · {mine.class_name}</p></div>}
    <div className="podium">{[1,0,2].map((index)=>{const x=rows[index];if(!x)return <div className={`podium-place place-${index+1} empty`} key={index}><span>—</span><small>Menunggu hasil</small></div>;return <div className={`podium-place place-${index+1}`} key={index}><div className="podium-avatar">{index===0?<Crown/>:index===1?<Medal/>:<Award/>}</div><b>{x.display_name}</b><small>{x.class_name}</small><strong>{x.score.toLocaleString("id-ID")} pts</strong><div className="podium-step"><span>{index+1}</span></div></div>;})}</div>
    <section className="panel leaderboard-panel"><div className="leaderboard-title"><div><span className="eyebrow">CONGRATULATIONS</span><h2>Leaderboard</h2></div><span className="participant-count"><Users size={15}/> {rows.length} peserta</span></div><div className="leaderboard-list">{rows.map(x=><div className={`leader-row ${x.display_name===c?.displayName&&x.class_name===c?.className?"my-row":""}`} key={x.rank}><b className="leader-rank">{String(x.rank).padStart(2,"0")}</b><span className="leader-avatar">{x.display_name.slice(0,1).toUpperCase()}</span><span className="leader-name"><b>{x.display_name}</b><small>{x.class_name}</small></span><strong>{x.score.toLocaleString("id-ID")} <small>pts</small></strong></div>)}</div>{error&&<p className="notice">{error}</p>}<button className="full-button" onClick={()=>nav("/my-games")}>Lihat riwayat permainan <ArrowRight size={17}/></button></section></section><footer className="game-footer">ASCEND QUIZ <span>•</span> A STEP CLOSER TO EXCELLENCE</footer></main>;
}

function Admin() {
  const nav=useNavigate();const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);
  async function go(e){e.preventDefault();setBusy(true);setError("");try{await signInAdmin(email,password);nav("/host");}catch(x){setError(x.message);}finally{setBusy(false);}}
  return <main className="auth-page"><Brand/><section className="panel auth-panel"><span className="eyebrow"><ShieldCheck size={15}/> SECURE ADMIN ACCESS</span><h1>Welcome, <em>Admin.</em></h1><p className="panel-intro">Masuk untuk mengelola sesi kompetisi ASCEND.</p><form onSubmit={go}><label>Email admin</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@email.com" required/><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Masukkan password" required/><button className="full-button" disabled={busy}>{busy?"Memverifikasi...":"Masuk dashboard"} <ArrowRight size={17}/></button></form>{error&&<p className="notice">{error}</p>}</section><Link className="back-link" to="/">← Kembali ke halaman utama</Link></main>;
}

function Host() {
  const [session,setSession]=useState(null);
  const [view,setView]=useState("create");
  const [history,setHistory]=useState([]);
  const [historyBusy,setHistoryBusy]=useState(false);
  const [historyError,setHistoryError]=useState("");
  const [title,setTitle]=useState("ASCEND QUIZ");
  const [prompt,setPrompt]=useState("");
  const [opts,setOpts]=useState(["",""]);
  const [correct,setCorrect]=useState("0");
  const [duration,setDuration]=useState("20");
  const [basePoints,setBasePoints]=useState("500");
  const [questionLimit,setQuestionLimit]=useState("15");
  const [leaderboard,setLeaderboard]=useState([]);
  const previousRanks=useRef({});
  const [rankChanges,setRankChanges]=useState({});
  const [leaderboardExpanded,setLeaderboardExpanded]=useState(false);
  const [questions,setQuestions]=useState([]);
  const [editingId,setEditingId]=useState(null);
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);

  useEffect(()=>{if(view!=="detail"||!session)return;let alive=true;const load=async()=>{try{const rows=await getQuizLeaderboard(session.session_code);if(!alive)return;const next=rows||[];const changes={};next.forEach(row=>{const key=`${row.display_name}::${row.class_name}`;const oldRank=previousRanks.current[key];if(oldRank!==undefined&&oldRank!==row.rank)changes[key]=oldRank-row.rank;});previousRanks.current=Object.fromEntries(next.map(row=>[`${row.display_name}::${row.class_name}`,row.rank]));setRankChanges(changes);setLeaderboard(next);}catch(e){if(alive)setMessage(e.message);}};load();const id=setInterval(load,2500);return()=>{alive=false;clearInterval(id);};},[view,session?.session_code]);

  async function loadHistory(){
    setHistoryBusy(true);setHistoryError("");
    try{setHistory(await getAdminSessions());}catch(e){setHistoryError(e.message);}
    finally{setHistoryBusy(false);}
  }
  async function openSession(item){
    setBusy(true);setMessage("");
    try{
      const full=await getHostSession(item.id);
      const draft=full.status==="waiting";
      const qs=await getHostQuestions(item.id);
      setSession({session_id:full.id,session_code:full.code,title:full.title,status:full.status,current_question:full.current_question});
      setTitle(full.title);setQuestions(qs||[]);setQuestionLimit(String(full.question_limit||15));setEditingId(null);setPrompt("");setOpts(["",""]);setCorrect("0");setDuration("20");setBasePoints("500");
      setView(draft?"editor":"detail");
    }catch(e){setMessage(e.message);}
    finally{setBusy(false);}
  }
  async function create(){
    setBusy(true);setMessage("");
    try{
      const created=await createQuizSession(title);
      setSession({session_id:created.session_id,session_code:created.session_code,title,status:"waiting",current_question:0});
      setQuestions([]);setQuestionLimit("15");setEditingId(null);setView("editor");setMessage("Draft sesi berhasil dibuat. Kamu bisa mengeditnya sebelum dimulai.");
    }catch(e){setMessage(e.message);}
    finally{setBusy(false);}
  }
  function resetQuestionForm(){
    setEditingId(null);setPrompt("");setOpts(["",""]);setCorrect("0");setDuration("20");setBasePoints("500");
  }
  function editQuestion(q){
    setEditingId(q.id);setPrompt(q.prompt);setOpts([...q.options]);setCorrect(String(q.correct_option));setDuration(String(q.duration_seconds||20));setBasePoints(String(q.base_points||500));setMessage("");
    window.scrollTo({top:0,behavior:"smooth"});
  }
  async function saveQuestion(e){
    e.preventDefault();setBusy(true);setMessage("");
    try{
      const payload={prompt:prompt.trim(),options:opts.map(x=>x.trim()),correctOption:Number(correct),durationSeconds:Number(duration),basePoints:Number(basePoints)};
      if(editingId){
        await updateQuizQuestion(session.session_id,editingId,payload);
        setMessage("Perubahan pertanyaan berhasil disimpan.");
      }else{
        await addQuizQuestion(session.session_id,{...payload,position:questions.length+1});
        setMessage("Pertanyaan berhasil ditambahkan.");
      }
      setQuestions(await getHostQuestions(session.session_id));resetQuestionForm();
    }catch(e){setMessage(e.message);}
    finally{setBusy(false);}
  }
  async function removeQuestion(id){
    if(!window.confirm("Hapus pertanyaan ini?"))return;
    setBusy(true);setMessage("");
    try{await deleteQuizQuestion(session.session_id,id);setQuestions(await getHostQuestions(session.session_id));if(editingId===id)resetQuestionForm();setMessage("Pertanyaan berhasil dihapus.");}
    catch(e){setMessage(e.message);}
    finally{setBusy(false);}
  }
  async function saveQuestionLimit(){
    setBusy(true);setMessage("");
    try{await updateSessionQuestionLimit(session.session_id,Number(questionLimit));setMessage("Target jumlah soal berhasil disimpan.");}
    catch(e){setMessage(e.message);}
    finally{setBusy(false);}
  }
  async function saveTitle(){
    setBusy(true);setMessage("");
    try{await updateDraftSessionTitle(session.session_id,title);setSession(old=>({...old,title}));setMessage("Nama sesi berhasil diperbarui.");}
    catch(e){setMessage(e.message);}
    finally{setBusy(false);}
  }
  async function runAction(fn){
    setBusy(true);setMessage("");
    try{await fn(session.session_id);if(fn===startQuizSession){setSession(old=>({...old,status:"active",current_question:1}));setView("detail");}else if(fn===finishQuizSession){setSession(old=>({...old,status:"finished"}));}setMessage("Perintah berhasil dijalankan.");}
    catch(e){setMessage(e.message);}
    finally{setBusy(false);}
  }

  return <main className="host-page page-shell">
    <header className="topbar"><Brand/><div className="admin-nav">
      <button className={view==="create"?"admin-nav-button active":"admin-nav-button"} onClick={()=>{setSession(null);setView("create");}}>Buat sesi</button>
      <button className={view==="history"?"admin-nav-button active":"admin-nav-button"} onClick={()=>{setView("history");loadHistory();}}>Riwayat sesi</button>
      <button className="logout-button" onClick={async()=>{await signOutAdmin();location.href="/admin";}}><LogOut size={16}/> Keluar</button>
    </div></header>
    <section className="dashboard-head"><span className="eyebrow"><ShieldCheck size={15}/> ADMIN CONTROL CENTER</span><h1>Dashboard <em>Admin.</em></h1><p>Kelola sesi dan pastikan kompetisi berjalan lancar.</p></section>

    {view==="history"?<section className="panel session-history">
      <div className="section-heading"><div><span className="eyebrow">SESSION ARCHIVE</span><h2>Riwayat sesi quiz</h2><p>Pilih draft untuk melanjutkan pengeditan, atau buka sesi yang sudah dimulai.</p></div><button className="secondary-button history-refresh" onClick={loadHistory} disabled={historyBusy}>{historyBusy?"Memuat...":"↻ Refresh"}</button></div>
      {historyBusy?<p className="history-empty">Memuat riwayat sesi...</p>:historyError?<p className="notice">{historyError}</p>:history.length===0?<div className="history-empty"><strong>Belum ada riwayat sesi.</strong><span>Sesi yang kamu buat akan muncul di sini.</span><button className="full-button" onClick={()=>setView("create")}>Buat sesi pertama</button></div>:<div className="history-list">{history.map(item=><article className="history-item" key={item.id} role="button" tabIndex={0} onClick={()=>openSession(item)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openSession(item);}}}>
        <div className="history-main"><span className="history-date">{new Date(item.created_at).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"})}</span><h3>{item.title}</h3><span className="history-code">KODE: {item.code}</span></div>
        <div className="history-meta"><span className={`history-status status-${item.status}`}>{item.status==="finished"?"Selesai":item.status==="active"?"Berlangsung":"Draft · Belum dimulai"}</span><small>{item.current_question} soal berjalan/terakhir</small></div>
      </article>)}</div>}
    </section>:view==="create"&&!session?<section className="panel host-create"><span className="eyebrow">NEW COMPETITION</span><h2>Buat sesi permainan</h2><p>Sesi akan tersimpan sebagai draft dan bisa diedit sebelum kompetisi dimulai.</p><label>Judul sesi</label><input value={title} onChange={e=>setTitle(e.target.value)} maxLength={80}/><button className="full-button" onClick={create} disabled={busy}>Buat draft sesi <ArrowRight size={17}/></button></section>:session&&view==="editor"?<>
      <section className="session-banner"><div><span className="eyebrow">DRAFT SESSION · GAME PIN</span><h2>{session.session_code}</h2><p>Kamu masih bisa mengubah judul dan pertanyaan selama sesi belum dimulai.</p></div><div className="session-stat"><Users size={21}/><b>{questions.length}/{questionLimit}</b><small>PERTANYAAN</small></div></section>
      <section className="panel question-builder" style={{marginBottom:24}}>
        <span className="eyebrow">SESSION SETTINGS</span><h2>Edit nama sesi</h2><label>Judul sesi</label><div className="join-input-row"><input value={title} onChange={e=>setTitle(e.target.value)} maxLength={80}/><button type="button" onClick={saveTitle} disabled={busy||!title.trim()}>Simpan nama</button></div><label>Jumlah soal yang ingin dibuat</label><div className="join-input-row"><input type="number" min="1" max="100" value={questionLimit} onChange={e=>setQuestionLimit(e.target.value)} /><button type="button" onClick={saveQuestionLimit} disabled={busy||!questionLimit||Number(questionLimit)<1||Number(questionLimit)>100||questions.length>Number(questionLimit)}>Simpan jumlah</button></div><small className="history-detail-note">Tentukan sendiri jumlah soal, misalnya 5, 10, 20, atau maksimal 100 soal. Jumlah ini bisa diubah selama sesi masih draft dan tidak boleh lebih sedikit dari soal yang sudah dibuat.</small>
      </section>
      <div className="host-grid">
        <section className="panel question-builder"><div className="section-heading"><div><span className="eyebrow">QUESTION BUILDER</span><h2>{editingId?"Edit pertanyaan":"Tambah pertanyaan"}</h2></div><span className="question-counter">{questions.length}/{questionLimit}</span></div>
          {questions.map(q=><div className="history-item" key={q.id}><div className="history-main"><span className="history-date">PERTANYAAN {q.position}</span><h3>{q.prompt}</h3><span className="history-code">{q.options.length} opsi · Jawaban benar: {String.fromCharCode(65+q.correct_option)}</span></div><div className="history-meta"><button type="button" className="secondary-button" onClick={()=>editQuestion(q)}>Edit</button><button type="button" className="danger-button" onClick={()=>removeQuestion(q.id)} disabled={busy}>Hapus</button></div></div>)}
          {questions.length===0&&<p className="history-empty">Belum ada pertanyaan. Tambahkan pertanyaan pertamamu.</p>}
          {questions.length<Number(questionLimit)||editingId?<form onSubmit={saveQuestion} style={{marginTop:24}}><label>{editingId?"Pertanyaan":"Pertanyaan baru"}</label><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} maxLength={1000} rows={3} required placeholder="Tulis pertanyaan di sini..."/>
            {opts.map((v,i)=><div key={i} className="option-field"><label>Opsi {String.fromCharCode(65+i)}</label><input value={v} onChange={e=>setOpts(old=>old.map((x,j)=>i===j?e.target.value:x))} placeholder={`Tulis opsi ${String.fromCharCode(65+i)}`} required/></div>)}
            {opts.length<6&&<button type="button" className="add-option-button" onClick={()=>setOpts(old=>[...old,""])}>+ Tambah opsi</button>}
            {opts.length>2&&<button type="button" className="add-option-button" onClick={()=>{setOpts(old=>old.slice(0,-1));setCorrect(old=>String(Math.min(Number(old),opts.length-2)));}}>− Hapus opsi terakhir</button>}
            <label>Durasi menjawab (detik)</label><input type="number" min="5" max="180" value={duration} onChange={e=>setDuration(e.target.value)} required/>
            <label>Nilai dasar (poin)</label><input type="number" min="1" max="1000" value={basePoints} onChange={e=>setBasePoints(e.target.value)} required/>
            <small className="history-detail-note">Jawaban benar mendapat nilai dasar + bonus kecepatan hingga 50% dari nilai dasar. Jawaban salah mendapat 0.</small>
            <label>Jawaban yang benar</label><select value={correct} onChange={e=>setCorrect(e.target.value)}>{opts.map((_,i)=><option value={i} key={i}>Opsi {String.fromCharCode(65+i)}</option>)}</select>
            <button className="full-button" disabled={busy}>{editingId?"Simpan perubahan":"Simpan pertanyaan"} <CheckCircle2 size={17}/></button>
            {editingId&&<button type="button" className="secondary-button" onClick={resetQuestionForm}>Batal edit</button>}
          </form>:<p className="notice">Target {questionLimit} soal sudah tercapai. Ubah target jumlah soal jika ingin menambahkan lagi.</p>}
        </section>
        <section className="panel host-controls"><span className="eyebrow">READY CHECK</span><h2>Mulai kompetisi</h2><p>Pastikan jumlah soal sudah sesuai target. Setelah dimulai, draft tidak bisa diedit lagi.</p><div className="control-progress"><span style={{width:`${Math.min(100,(questions.length/Math.max(1,Number(questionLimit)))*100)}%`}}/></div><div className="control-progress-label"><span>Soal tersimpan</span><b>{questions.length} / {questionLimit}</b></div><button className="full-button" disabled={busy||questions.length!==Number(questionLimit)} onClick={()=>runAction(startQuizSession)}>Mulai kompetisi <Zap size={17}/></button>{questions.length!==Number(questionLimit)&&<small className="history-detail-note">Tambahkan {Math.max(0,Number(questionLimit)-questions.length)} soal lagi untuk memulai.</small>}</section>
      </div>
    </>:session&&view==="detail"?<section className="panel session-history"><button className="secondary-button history-back" onClick={()=>{setView("history");loadHistory();}}>← Kembali ke riwayat</button><span className="eyebrow">SESSION DETAILS</span><h2>{session.title}</h2><div className="session-detail-grid"><div><span>Kode permainan</span><strong>{session.session_code}</strong></div><div><span>Status sesi</span><strong>{session.status==="finished"?"Selesai":"Berlangsung"}</strong></div><div><span>Pertanyaan aktif/terakhir</span><strong>{session.current_question}</strong></div><div><span>Total pertanyaan</span><strong>{questions.length}</strong></div></div><div className="history-list">{questions.map(q=><div className="history-item" key={q.id}><div className="history-main"><span className="history-date">PERTANYAAN {q.position} · {q.duration_seconds} DETIK · {q.base_points||500} POIN</span><h3>{q.prompt}</h3></div></div>)}</div><section className={`panel leaderboard-panel admin-live-board ${leaderboardExpanded?"leaderboard-expanded":""}`} style={{marginTop:24}}><div className="leaderboard-title"><div><span className="eyebrow">LIVE STANDINGS · UPDATE OTOMATIS</span><h2>Leaderboard</h2><p className="rank-legend"><TrendingUp size={14}/> Naik <TrendingDown size={14}/> Turun <Minus size={14}/> Tetap</p></div><div className="leaderboard-actions"><span className="participant-count"><Users size={15}/> {leaderboard.length} peserta</span><button type="button" className="secondary-button leaderboard-expand-button" onClick={()=>setLeaderboardExpanded(value=>!value)}>{leaderboardExpanded?<Minimize2 size={16}/>:<Maximize2 size={16}/>} {leaderboardExpanded?"Tampilan normal":"Perbesar leaderboard"}</button></div></div><div className="leaderboard-list">{leaderboard.map(row=>{const key=`${row.display_name}::${row.class_name}`;const movement=rankChanges[key]||0;return <div className="leader-row" key={key}><b className="leader-rank">{String(row.rank).padStart(2,"0")}</b><span className="leader-avatar">{row.display_name.slice(0,1).toUpperCase()}</span><span className="leader-name"><b>{row.display_name}</b><small>{row.class_name}</small></span><span className={`rank-movement ${movement>0?"rank-up":movement<0?"rank-down":"rank-stable"}`}>{movement>0?<TrendingUp size={15}/>:movement<0?<TrendingDown size={15}/>:<Minus size={15}/>} {movement===0?"Tetap":`${movement>0?"+":""}${movement}`}</span><strong>{row.score.toLocaleString("id-ID")} <small>pts</small></strong></div>;})}{leaderboard.length===0&&<p className="history-empty">Peserta dan skor akan muncul di sini.</p>}</div></section>{session.status==="active"&&<div className="host-controls" style={{marginTop:24}}><h2>Kontrol permainan</h2><p>Peserta berpindah soal masing-masing. Admin tidak perlu mengatur soal berikutnya.</p><button className="danger-button" disabled={busy} onClick={()=>runAction(finishQuizSession)}>Akhiri sesi sekarang</button></div>}</section>:null}
    {message&&<p className="notice host-message">{message}</p>}<footer className="host-footer">ASCEND QUIZ · ADMIN DASHBOARD</footer>
  </main>;
}

export default function App(){return <Routes><Route path="/" element={<Home/>}/><Route path="/join" element={<Join/>}/><Route path="/play" element={<Play/>}/><Route path="/results" element={<Results/>}/><Route path="/my-games" element={<ParticipantHistory/>}/><Route path="/admin" element={<Admin/>}/><Route path="/host" element={<Host/>}/><Route path="*" element={<Home/>}/></Routes>;}
