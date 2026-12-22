import { useState } from "react";
import { Link, Route, Routes, useNavigate } from "react-router-dom";
import { ArrowRight, Award, BookOpen, CircleHelp, Crown, Gamepad2, LogIn, ShieldCheck, Sparkles, Users } from "lucide-react";
import { demoLeaderboard } from "./data/demo.js";

function Home() {
  const [code, setCode] = useState("");
  const navigate = useNavigate();
  return <main className="page-shell">
    <header className="topbar"><Link className="brand" to="/">ASCEND<span>QUIZ</span></Link><nav><a href="#cara-bermain">Cara Bermain</a><Link to="/leaderboard">Papan Peringkat</Link><Link className="admin-link" to="/admin">Masuk Admin</Link></nav></header>
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow"><Sparkles size={15}/> A STEP CLOSER TO EXCELLENCE</span><h1>Siap tunjukkan<br/><em>kemampuanmu?</em></h1><p>Ikuti kuis ASCEND, jawab setiap tantangan, kumpulkan poin, dan buktikan kemampuan terbaikmu.</p>
      <form className="join-form" onSubmit={e => { e.preventDefault(); navigate("/join?code=" + encodeURIComponent(code)); }}><input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="Masukkan kode permainan" maxLength={8} aria-label="Kode permainan" required/><button type="submit">Gabung Kuis <ArrowRight size={17}/></button></form>
      <small>Belum punya kode? Minta kode kepada host acara.</small></div>
      <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="quiz-card"><span>ASCEND CHALLENGE</span><Gamepad2 size={54}/><strong>READY?</strong><small>15 PERTANYAAN · 1 MISI</small></div><div className="floating-score"><Crown size={18}/> TOP PLAYER</div><div className="floating-star">✦</div></div>
    </section>
    <section className="feature-strip"><div><Users/><strong>Kompetisi individu</strong><span>Bersaing dengan peserta lain</span></div><div><CircleHelp/><strong>15 pertanyaan</strong><span>Uji wawasan dan ketepatan</span></div><div><Award/><strong>Skor real-time</strong><span>Pantau posisi di leaderboard</span></div></section>
    <section id="cara-bermain" className="how-section"><span className="eyebrow">MULAI DALAM 3 LANGKAH</span><h2>Cara bermain</h2><div className="steps"><article><b>01</b><h3>Masukkan kode</h3><p>Gunakan kode permainan dari host untuk bergabung.</p></article><article><b>02</b><h3>Jawab tantangan</h3><p>Pilih jawaban sebelum waktu setiap soal habis.</p></article><article><b>03</b><h3>Raih peringkat</h3><p>Dapatkan poin dari jawaban benar dan kecepatan.</p></article></div></section>
    <footer>© 2026 ASCEND QUIZ · A Step Closer to Excellence and New Direction.</footer>
  </main>;
}

function Join() {
  const [name, setName] = useState("");
  const [code, setCode] = useState(new URLSearchParams(location.search).get("code") || "");
  const [notice, setNotice] = useState("");
  return <main className="center-page"><Link className="brand" to="/">ASCEND<span>QUIZ</span></Link><section className="panel"><span className="eyebrow">PESERTA</span><h1>Gabung permainan</h1><p>Isi nama dan kode permainan dari host.</p><form onSubmit={e => { e.preventDefault(); sessionStorage.setItem("ascend-player", JSON.stringify({ name, code })); setNotice("Data peserta tersimpan di perangkat. Menunggu host membuka permainan."); }}><label>Nama peserta</label><input value={name} onChange={e => setName(e.target.value)} placeholder="Nama lengkap" required/><label>Kode permainan</label><input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="Contoh: ASCEND26" maxLength={8} required/><button className="full-button">Gabung sekarang <ArrowRight size={17}/></button></form>{notice && <p className="notice">{notice}</p>}</section></main>;
}

function Leaderboard() {
  return <main className="center-page"><Link className="brand" to="/">ASCEND<span>QUIZ</span></Link><section className="panel wide"><span className="eyebrow"><Crown size={15}/> LIVE RANKING</span><h1>Papan peringkat</h1><p>Peringkat sementara contoh tampilan.</p><div className="ranking">{demoLeaderboard.map((p, i) => <div className="rank-row" key={p.name}><b className="rank-number">{i + 1}</b><span className="rank-avatar">{p.name[0]}</span><strong>{p.name}</strong><span>{p.correct} benar</span><b className="rank-score">{p.score.toLocaleString("id-ID")} poin</b></div>)}</div><Link className="text-link" to="/">Kembali ke beranda</Link></section></main>;
}

function Admin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return <main className="center-page"><Link className="brand" to="/">ASCEND<span>QUIZ</span></Link><section className="panel"><span className="eyebrow"><ShieldCheck size={15}/> AREA ADMIN</span><h1>Masuk host</h1><p>Gunakan akun admin untuk mengelola permainan.</p><form onSubmit={e => { e.preventDefault(); alert("Hubungkan Supabase Auth untuk mengaktifkan login admin."); }}><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@ascend.id" required/><label>Kata sandi</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Masukkan kata sandi" required/><button className="full-button"><LogIn size={17}/> Masuk</button></form><Link className="text-link" to="/">Kembali ke beranda</Link></section></main>;
}

function Dashboard() {
  return <main className="page-shell"><header className="topbar"><Link className="brand" to="/">ASCEND<span>QUIZ</span></Link><span className="eyebrow">DASHBOARD HOST</span></header><section className="dashboard-head"><span className="eyebrow">PANEL KONTROL</span><h1>Selamat datang, Host!</h1><p>Kelola sesi kuis ASCEND dari satu tempat.</p></section><div className="stats-grid"><article><Users/><span>Peserta terdaftar</span><strong>0</strong></article><article><BookOpen/><span>Total pertanyaan</span><strong>15</strong></article><article><Award/><span>Durasi acara</span><strong>25 menit</strong></article></div><section className="panel"><h2>Kontrol permainan</h2><p>Fitur kontrol sesi dan manajemen soal akan tersedia setelah integrasi Supabase.</p><div className="dashboard-actions"><button onClick={() => alert("Buat sesi permainan melalui Supabase terlebih dahulu.")}>Buat sesi baru</button><Link className="outline-button" to="/leaderboard">Lihat leaderboard</Link></div></section></main>;
}

export default function App() {
  return <Routes><Route path="/" element={<Home/>}/><Route path="/join" element={<Join/>}/><Route path="/leaderboard" element={<Leaderboard/>}/><Route path="/admin" element={<Admin/>}/><Route path="/host" element={<Dashboard/>}/><Route path="*" element={<Home/>}/></Routes>;
}