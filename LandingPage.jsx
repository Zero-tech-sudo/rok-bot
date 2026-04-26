import React from 'react';
import { Shield, Zap, Database, Download, Apple, Monitor } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#0B0E14] text-white selection:bg-emerald-500/30">
      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-8 py-10 flex justify-between items-center">
        <div className="text-2xl font-bold tracking-tighter text-emerald-500">FARMORIA</div>
        <div className="hidden md:flex items-center gap-10 text-sm font-medium text-gray-400">
          <a href="#" className="hover:text-emerald-500 transition">Features</a>
          <a href="#" className="hover:text-emerald-500 transition">Fleet</a>
          <a href="#" className="hover:text-emerald-500 transition">Pricing</a>
          <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-full transition shadow-lg shadow-emerald-900/20">
            Sign In
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-8 pt-12 pb-24 grid lg:grid-cols-2 gap-20 items-center">
        <div className="space-y-8">
          <h1 className="text-7xl font-extrabold tracking-tight leading-[1.1]">
            Farm Resources. <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-emerald-400 to-emerald-600">
              On Autopilot.
            </span>
          </h1>
          <p className="text-xl text-gray-400 max-w-lg leading-relaxed">
            The next-generation fleet management tool for Rise of Kingdoms. 
            Deploy, monitor, and scale your resource production with military-grade precision.
          </p>
          
          <div className="flex flex-wrap gap-4 pt-4">
            <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-10 py-5 rounded-2xl font-bold transition-all hover:scale-105 shadow-2xl shadow-emerald-900/40">
              Start Free Trial
            </button>
            <button className="bg-white/5 border border-white/10 hover:border-emerald-500/50 text-white px-10 py-5 rounded-2xl font-bold transition-all">
              View Pricing
            </button>
          </div>
        </div>

        {/* Glassmorphism Dashboard Preview */}
        <div className="relative">
          <div className="absolute -inset-4 bg-emerald-500/10 blur-3xl rounded-full"></div>
          <div className="relative bg-[#111827]/60 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-10">
              <div className="flex gap-6">
                <StatCard label="Active Bots" value="12" color="text-emerald-500" />
                <StatCard label="Yield / HR" value="2.4M" />
              </div>
              <div className="flex items-center gap-2 bg-emerald-500/10 px-4 py-2 rounded-full border border-emerald-500/20">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-xs font-bold text-emerald-400 uppercase">Live</span>
              </div>
            </div>

            {/* Mock Bot List */}
            <div className="space-y-4">
              <BotRow name="King_Slayer_01" status="farming" />
              <BotRow name="FarmBot_04" status="gathering" />
              <BotRow name="Shadow_Gov" status="idle" opacity="opacity-40" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ label, value, color = "text-white" }) => (
  <div className="space-y-1">
    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">{label}</p>
    <p className={`text-2xl font-bold ${color}`}>{value}</p>
  </div>
);

const BotRow = ({ name, status, opacity = "" }) => (
  <div className={`flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 ${opacity}`}>
    <div className="flex items-center gap-3">
      <div className={`w-2 h-2 rounded-full ${status === 'idle' ? 'bg-gray-500' : 'bg-emerald-500'}`}></div>
      <span className="text-sm font-semibold">{name}</span>
    </div>
    <span className={`text-[10px] font-bold uppercase tracking-tighter ${status === 'idle' ? 'text-gray-500' : 'text-emerald-400'}`}>
      {status}
    </span>
  </div>
);

export default LandingPage;