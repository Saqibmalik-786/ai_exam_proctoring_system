import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Sparkles,
  ArrowUpRight,
  Camera,
  Lock,
  Bell,
  Database,
  Cpu,
  Smartphone,
  Eye,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white text-slate-800 overflow-x-hidden relative font-sans">
      {/* Soft Pastel Radial Glow Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full bg-gradient-to-tr from-violet-100/70 via-fuchsia-50/60 to-sky-100/60 blur-3xl opacity-80" />
        <div className="absolute top-1/3 -left-24 w-72 h-72 rounded-full bg-indigo-100/50 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-72 h-72 rounded-full bg-purple-100/50 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1000px] h-[340px] rounded-full bg-gradient-to-t from-violet-200/45 via-purple-100/35 to-transparent blur-3xl" />
      </div>

      {/* Navbar */}
      <header className="relative z-20 max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Brand: Short Name AiProctor */}
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-sm shadow-violet-500/30">
            <ShieldAlert className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight text-slate-900">
            Ai<span className="font-normal text-slate-600">Proctor</span>
          </span>
        </div>

        {/* Center Pill Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 border border-slate-200/60 px-2 py-1.5 rounded-full text-sm text-slate-600 backdrop-blur">
          <a href="#features" className="px-3.5 py-1 rounded-full hover:text-slate-900 hover:bg-white transition">
            Features
          </a>
          <a href="#preview" className="px-3.5 py-1 rounded-full hover:text-slate-900 hover:bg-white transition">
            Dashboard
          </a>
          <button
            onClick={() => navigate('/login')}
            className="px-3.5 py-1 rounded-full hover:text-slate-900 hover:bg-white transition cursor-pointer"
          >
            Support
          </button>
        </nav>

        {/* Right Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate('/login')}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition cursor-pointer shadow-xs"
          >
            Live Demo
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
          </button>
          <button
            onClick={() => navigate('/login')}
            className="px-4.5 py-2 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition cursor-pointer shadow-md shadow-violet-600/20"
          >
            Admin Login
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-6xl mx-auto px-6 pt-12 pb-8 text-center">
        {/* Floating Badge: Left Top */}
        <div className="hidden lg:flex items-center gap-2 absolute top-20 left-6 px-3.5 py-1.5 rounded-full bg-violet-50 border border-violet-200/70 text-violet-700 text-xs font-medium shadow-sm">
          <Smartphone className="w-3.5 h-3.5" />
          Mobile Detection
          <span className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[8px] border-b-violet-500 rotate-[135deg] absolute -bottom-2 -right-2" />
        </div>

        {/* Floating Badge: Left Bottom */}
        <div className="hidden lg:flex items-center gap-2 absolute top-64 left-12 px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-200/70 text-sky-700 text-xs font-medium shadow-sm">
          <Cpu className="w-3.5 h-3.5" />
          YOLOv8s Fusion
          <span className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[8px] border-b-sky-500 rotate-[45deg] absolute -top-2 -right-2" />
        </div>

        {/* Floating Badge: Right Top */}
        <div className="hidden lg:flex items-center gap-2 absolute top-24 right-8 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200/70 text-rose-700 text-xs font-medium shadow-sm">
          <AlertTriangle className="w-3.5 h-3.5" />
          Instant Alerts
          <span className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[8px] border-b-rose-500 rotate-[-135deg] absolute -bottom-2 -left-2" />
        </div>

        {/* Floating Badge: Right Bottom */}
        <div className="hidden lg:flex items-center gap-2 absolute top-64 right-14 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200/70 text-amber-700 text-xs font-medium shadow-sm">
          <Camera className="w-3.5 h-3.5" />
          Screenshot Logs
          <span className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[8px] border-b-amber-500 rotate-[-45deg] absolute -top-2 -left-2" />
        </div>

        {/* Top Gradient-Border Pill */}
        <div className="inline-flex p-[1.5px] rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-indigo-400 mb-6 shadow-xs">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-xs font-medium text-slate-700">
            <Sparkles className="w-3.5 h-3.5 text-fuchsia-500" />
            AiProctor • Automated Real-Time Exam Monitoring
          </div>
        </div>

        {/* Main Headline: Full Project Name */}
        <h1 className="text-3xl sm:text-5xl md:text-[50px] font-bold tracking-tight text-slate-800 leading-[1.18] max-w-4xl mx-auto mb-5">
          AI-Based Automated Exam Proctoring and{' '}
          <span className="text-slate-900">Suspicious Activity Detection System</span>
        </h1>

        {/* Subtitle */}
        <p className="text-slate-500 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed mb-9">
          <strong className="text-slate-700">AiProctor</strong> combines a dual-model YOLOv8s computer vision engine with React and Supabase
          to detect unauthorized mobile devices, capture instant visual evidence, and alert examiners in real time.
        </p>

        {/* Circular Icon Features Row */}
        <div id="features" className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 mb-10">
          {[
            { label: 'Phone Detection', icon: Smartphone, color: 'text-sky-500', bg: 'bg-sky-50 border-sky-100' },
            { label: 'Supabase Auth', icon: Lock, color: 'text-amber-500', bg: 'bg-amber-50 border-amber-100' },
            { label: 'Live Alerts', icon: Bell, color: 'text-indigo-500', bg: 'bg-indigo-50 border-indigo-100' },
            { label: 'Evidence Logs', icon: Database, color: 'text-teal-500', bg: 'bg-teal-50 border-teal-100' },
            { label: 'YOLOv8s AI', icon: Cpu, color: 'text-emerald-500', bg: 'bg-emerald-50 border-emerald-100' },
            { label: 'Live Webcam', icon: Eye, color: 'text-violet-500', bg: 'bg-violet-50 border-violet-100' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex flex-col items-center gap-2 group">
                <div
                  className={`w-12 h-12 rounded-full border ${item.bg} flex items-center justify-center shadow-xs transition group-hover:-translate-y-0.5`}
                >
                  <Icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <span className="text-[11px] font-medium text-slate-600">{item.label}</span>
              </div>
            );
          })}
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 mb-3">
          <button
            onClick={() => navigate('/login')}
            className="px-7 py-3 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition cursor-pointer shadow-lg shadow-violet-600/25 hover:scale-[1.02] active:scale-[0.98]"
          >
            Start Proctoring Now
          </button>

          <button
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-semibold transition cursor-pointer shadow-sm"
          >
            <span className="w-6 h-6 rounded-full bg-violet-600 text-white flex items-center justify-center">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
            Try Live Demo
          </button>
        </div>

        <p className="text-xs text-slate-400 mb-14">
          No complex setup. Launch live webcam detection in seconds with AiProctor.
        </p>

        {/* Bottom Dashboard Preview Card */}
        <div
          id="preview"
          className="relative max-w-4xl mx-auto rounded-t-3xl bg-white/95 border border-b-0 border-slate-200/80 shadow-2xl shadow-violet-500/10 p-4 sm:p-5 text-left"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Left Sidebar Preview */}
            <div className="hidden md:flex md:col-span-3 flex-col gap-2 border-r border-slate-100 pr-4">
              <span className="text-[11px] font-medium text-slate-400 px-2 mb-1">AiProctor Modules</span>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-violet-50 text-violet-700 text-xs font-semibold">
                <Camera className="w-3.5 h-3.5" />
                Live Monitor
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-500 text-xs">
                <Smartphone className="w-3.5 h-3.5 text-rose-400" />
                Phone Alerts
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-500 text-xs">
                <Database className="w-3.5 h-3.5 text-sky-400" />
                Evidence Logs
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-500 text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                System Health
              </div>
            </div>

            {/* Center Activity Feed Preview */}
            <div className="md:col-span-6 space-y-3">
              <div className="flex justify-end">
                <div className="bg-violet-100 text-violet-900 text-xs font-medium px-3.5 py-2 rounded-2xl rounded-tr-sm">
                  Live webcam session started
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 text-xs text-slate-600 leading-relaxed">
                AiProctor dual-model YOLOv8s engine active. Monitoring exam feed with 4-frame temporal confirmation and automatic screenshot capture on unauthorized mobile device detection.
              </div>
              <div className="flex justify-end">
                <div className="bg-rose-50 border border-rose-200/70 text-rose-700 text-xs font-semibold px-3.5 py-2 rounded-2xl rounded-tr-sm flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  1 Mobile Phone Detected • Screenshot Saved
                </div>
              </div>
            </div>

            {/* Right Session Panel Preview */}
            <div className="hidden md:flex md:col-span-3 flex-col gap-2.5 border-l border-slate-100 pl-4">
              <div className="w-full py-2 rounded-xl bg-slate-900 text-white text-center text-xs font-semibold">
                Active Session
              </div>
              <div className="text-[11px] font-medium text-slate-400 mt-1">Recent Logs</div>
              <div className="text-[11px] text-slate-600 bg-slate-50 rounded-lg p-2">
                Mobile detected — 92%
              </div>
              <div className="text-[11px] text-slate-500 px-2">
                Evidence uploaded to log
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}