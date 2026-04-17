import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await client.post('/auth/register', { name, email, password });
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex text-slate-900 bg-white">
      {/* Left Area - Branding */}
      <div className="hidden lg:flex lg:w-[55%] bg-[#0f1623] relative items-center justify-center overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-600 rounded-full filter blur-[180px] opacity-20"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-brand-600 rounded-full filter blur-[160px] opacity-15"></div>
        <div className="absolute top-[40%] left-[20%] w-[300px] h-[300px] bg-emerald-500 rounded-full filter blur-[120px] opacity-10"></div>
        
        <div className="relative z-10 text-white max-w-xl px-16 animate-fade-in">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-brand-600 mb-10 shadow-2xl shadow-purple-500/30">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <h1 className="text-5xl font-extrabold mb-6 tracking-tight leading-[1.15] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] text-white">
            Join the future<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-brand-200 to-emerald-300 filter drop-shadow-md">
              of data analytics.
            </span>
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed max-w-md drop-shadow-sm">Set up your account in seconds and start exploring actionable insights from your business data.</p>
          
          {/* Features */}
          <div className="mt-10 pt-10 border-t border-white/[0.08] space-y-4">
            {[
              { icon: '🔒', text: 'Secure role-based access control' },
              { icon: '📊', text: 'Interactive charts & visualizations' },
              { icon: '📥', text: 'CSV & Excel dataset support' },
            ].map((feature, i) => (
              <div key={i} className="flex items-center text-slate-400 text-sm">
                <span className="mr-3 text-lg">{feature.icon}</span>
                {feature.text}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Right Area - Form */}
      <div className="w-full lg:w-[45%] flex items-center justify-center p-8 sm:p-12 lg:p-20 relative">
        <div className="w-full max-w-[400px] animate-slide-up">
          <div className="mb-10">
            <div className="lg:hidden flex items-center mb-8">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mr-3 shadow-lg shadow-brand-500/20">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <span className="text-lg font-bold">Analyst<span className="text-brand-500">.</span></span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight mb-2">Create an account</h2>
            <p className="text-slate-500 text-sm">Start your free trial. No credit card required.</p>
          </div>
          
          {error && (
            <div className="bg-red-50 text-red-600 p-3.5 rounded-xl mb-6 text-sm flex items-center border border-red-100 animate-scale-in">
              <svg className="w-4 h-4 mr-2.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path></svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
              <input 
                type="text" 
                className="w-full border border-slate-200 rounded-xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all bg-slate-50/50 hover:bg-white" 
                placeholder="Alex Morgan"
                value={name} onChange={(e) => setName(e.target.value)} required 
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email address</label>
              <input 
                type="email" 
                className="w-full border border-slate-200 rounded-xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all bg-slate-50/50 hover:bg-white" 
                placeholder="alex@company.com"
                value={email} onChange={(e) => setEmail(e.target.value)} required 
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
              <input 
                type="password" 
                className="w-full border border-slate-200 rounded-xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all bg-slate-50/50 hover:bg-white" 
                placeholder="Create a strong password"
                value={password} onChange={(e) => setPassword(e.target.value)} required 
              />
            </div>

            {/* Info notice */}
            <div className="flex items-start bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 text-xs text-slate-500">
              <svg className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <span>Your account will start as <strong className="text-slate-700">Viewer</strong>. An Admin will assign your access level after review.</span>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full btn-dark py-3.5 mt-1 flex items-center justify-center disabled:opacity-60"
            >
              {loading ? (
                <><div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>Creating account...</>
              ) : 'Create Account'}
            </button>
          </form>
          
          <p className="mt-8 text-center text-sm text-slate-500">
            Already have an account? <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700 transition-colors">Sign in</Link>
          </p>
        </div>

        {/* Footer Tag */}
        <div className="absolute bottom-6 left-0 right-0 text-center">
          <p className="text-[11px] text-slate-400 font-medium uppercase tracking-widest">
            Created by <span className="text-slate-600 font-bold ml-1">Akhilesh Vyas</span>
          </p>
        </div>
      </div>
    </div>
  );
}
