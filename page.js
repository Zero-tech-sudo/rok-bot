'use client';
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Users, Bot, Shield, Download, 
  Database, Circle, LogOut, X, Apple, Monitor, CheckCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FarmoriaApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [dbConnected, setDbConnected] = useState(false);
  const [rssValue, setRssValue] = useState(850000000);

  // Live RSS Counter Animation
  useEffect(() => {
    const interval = setInterval(() => {
      setRssValue(prev => prev + Math.floor(Math.random() * 5000) + 1000);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Check Authentication Status
  useEffect(() => {
    fetch('/api/check-auth')
      .then(res => res.json())
      .then(data => {
        if (data.authenticated) {
          setIsAuthenticated(true);
          checkDbStatus();
        }
      });
  }, []);

  const checkDbStatus = async () => {
    const res = await fetch('/api/db-status');
    const data = await res.json();
    setDbConnected(data.connected);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0B0E14] text-white">
        {/* Navigation */}
        <nav className="max-w-7xl mx-auto px-8 py-6 flex justify-between items-center">
          <div className="text-2xl font-bold tracking-tighter text-emerald-500">FARMORIA</div>
          <button 
            onClick={() => setShowAuthModal(true)}
            className="bg-emerald-600 hover:bg-emerald-500 px-6 py-2 rounded-full transition"
          >
            Sign In
          </button>
        </nav>

        {/* Hero Section */}
        <main className="max-w-7xl mx-auto px-8 pt-20 grid lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <h1 className="text-6xl font-extrabold tracking-tight leading-[1.1]">
              Farm Resources.<br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-b from-emerald-400 to-emerald-600">On Autopilot.</span>
            </h1>
            <p className="text-lg text-gray-400 max-w-lg leading-relaxed">
              The ultimate fleet management tool for Rise of Kingdoms. Automate your farming and growth with our managed cloud bot network.
            </p>
            <div className="flex gap-4">
              <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-xl font-bold transition-all hover:scale-105 shadow-xl shadow-emerald-900/30">
                Start Free Trial
              </button>
              <div className="flex gap-2">
                <button className="border border-gray-700 p-4 rounded-xl hover:border-emerald-500 transition"><Monitor size={20}/></button>
                <button className="border border-gray-700 p-4 rounded-xl hover:border-emerald-500 transition"><Apple size={20}/></button>
              </div>
            </div>
          </motion.div>

          {/* Glassmorphism Preview */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-2xl p-6 shadow-2xl relative"
          >
            <div className="flex justify-between items-center mb-8">
               <div className="flex gap-4">
                  <div className="bg-gray-800/50 p-3 rounded-xl border border-white/5">
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Yield / HR</p>
                    <p className="text-xl font-bold text-white">2.4M</p>
                  </div>
               </div>
            </div>
            <div className="space-y-3">
               <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" style={{boxShadow: '0 0 10px #10B981'}}></div>
                    <span className="text-sm font-semibold">King_Slayer_01</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-400">FARMING</span>
               </div>
            </div>
          </motion.div>
        </main>

        {/* Auth Modal */}
        <AnimatePresence>
          {showAuthModal && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <div className="bg-gray-900 border border-white/10 p-8 rounded-3xl w-full max-w-md relative">
                <button onClick={() => setShowAuthModal(false)} className="absolute top-4 right-4 text-gray-500"><X /></button>
                <h2 className="text-2xl font-bold mb-6 text-center">Governor {authMode === 'login' ? 'Login' : 'Signup'}</h2>
                <div className="space-y-4">
                  <input type="text" placeholder="Username" className="w-full p-4 rounded-xl bg-gray-800 border border-gray-700 outline-none focus:border-emerald-500" />
                  <input type="password" placeholder="Password" className="w-full p-4 rounded-xl bg-gray-800 border border-gray-700 outline-none focus:border-emerald-500" />
                  <button 
                    onClick={() => setIsAuthenticated(true)} 
                    className="w-full bg-emerald-600 p-4 rounded-xl font-bold hover:bg-emerald-500 transition"
                  >
                    {authMode === 'login' ? 'Access Dashboard' : 'Create Account'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0D1117] text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0B0E14] border-r border-white/5 flex flex-col">
        <div className="p-8 text-2xl font-bold tracking-tighter text-emerald-500">FARMORIA</div>
        <nav className="flex-1 px-4 space-y-2">
          <SidebarItem icon={<LayoutDashboard size={18}/>} label="Dashboard" active />
          <SidebarItem icon={<Users size={18}/>} label="Governors" />
          <SidebarItem icon={<Bot size={18}/>} label="Bot Workers" />
          <SidebarItem icon={<Shield size={18}/>} label="Security" />
          <SidebarItem icon={<Download size={18}/>} label="Downloads" />
        </nav>
        <button className="p-8 text-gray-500 hover:text-white flex items-center gap-2 transition">
          <LogOut size={18}/> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="p-6 border-b border-white/5 flex justify-between items-center">
          <h1 className="text-xl font-semibold">Account Overview</h1>
          <div className="flex items-center gap-6">
            <div className={`flex items-center gap-2 text-sm ${dbConnected ? 'text-emerald-500' : 'text-red-500'}`}>
              <Database size={14} /> DB: {dbConnected ? 'Online' : 'Offline'}
            </div>
            <div className="flex items-center gap-2 text-sm text-emerald-500">
              <Circle size={8} fill="currentColor" className="animate-pulse" /> 14 Workers Online
            </div>
          </div>
        </header>

        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <StatWidget label="Total Power" value="142.5M" subValue="+2.4M today" />
            <StatWidget label="Active Sessions" value="12 / 15" progress={80} />
            <StatWidget label="RSS Gathered (24h)" value={`${(rssValue / 1000000).toFixed(1)}M`} color="text-emerald-500" />
            <StatWidget label="Watchdog Alerts" value="0" color="text-red-500" />
          </div>

          {/* Management Table */}
          <div className="bg-gray-800/40 rounded-2xl border border-white/5 overflow-hidden">
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h2 className="font-semibold">Governor Management</h2>
              <button className="bg-emerald-600 px-4 py-2 rounded-lg text-sm font-bold">Add Account</button>
            </div>
            <table className="w-full text-left">
              <thead className="bg-white/5 text-gray-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-4">Governor</th>
                  <th className="p-4">Server</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-white/5">
                  <td className="p-4 font-medium">King_Slayer_01</td>
                  <td className="p-4 text-gray-400 text-sm">Kingdom 2405</td>
                  <td className="p-4"><span className="bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded text-[10px] font-bold">FARMING</span></td>
                  <td className="p-4"><button className="text-red-400 text-sm hover:underline">Stop</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active = false }) {
  return (
    <a className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${active ? 'bg-emerald-500/10 text-emerald-500' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}>
      {icon} <span className="text-sm font-medium">{label}</span>
    </a>
  );
}

function StatWidget({ label, value, subValue, progress, color = "text-white" }) {
  return (
    <div className="bg-gray-800/40 p-6 rounded-2xl border border-white/5">
      <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      {subValue && <p className="text-xs text-emerald-500 mt-1">{subValue}</p>}
      {progress && <div className="w-full bg-gray-700 h-1.5 mt-3 rounded-full overflow-hidden"><div className="bg-emerald-500 h-full" style={{width: `${progress}%`}}></div></div>}
    </div>
  );
}