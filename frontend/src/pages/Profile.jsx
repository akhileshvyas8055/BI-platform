import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

const ROLE_STYLES = {
  ADMIN: { bg: 'bg-red-100', text: 'text-red-700', label: 'Administrator' },
  ANALYST: { bg: 'bg-purple-100', text: 'text-purple-700', label: 'Analyst' },
  VIEWER: { bg: 'bg-slate-100', text: 'text-slate-600', label: 'Viewer' },
};

export default function Profile() {
  const { user: authUser, login: updateAuth } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Edit states
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState('');
  const [nameSaving, setNameSaving] = useState(false);

  // Password states
  const [changingPassword, setChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });

  const fetchProfile = async () => {
    try {
      const res = await client.get('/profile/me');
      setProfile(res.data);
      setNewName(res.data.name);
    } catch (err) {
      console.error('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleNameSave = async () => {
    if (!newName.trim() || newName.trim().length < 2) return;
    setNameSaving(true);
    try {
      const res = await client.patch('/profile/me', { name: newName.trim() });
      setProfile(prev => ({ ...prev, name: res.data.name }));
      // Update auth context so topbar reflects new name
      const token = localStorage.getItem('token');
      if (token) updateAuth(token, { ...authUser, name: res.data.name });
      setEditingName(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update name');
    } finally {
      setNameSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg({ type: '', text: '' });
    if (newPassword.length < 6) {
      setPwMsg({ type: 'error', text: 'New password must be at least 6 characters' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: 'error', text: 'Passwords do not match' });
      return;
    }
    setPwSaving(true);
    try {
      await client.patch('/profile/me/password', { currentPassword, newPassword });
      setPwMsg({ type: 'success', text: 'Password updated successfully!' });
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      setTimeout(() => { setChangingPassword(false); setPwMsg({ type: '', text: '' }); }, 2000);
    } catch (err) {
      setPwMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password' });
    } finally {
      setPwSaving(false);
    }
  };

  if (loading) return (
    <div className="flex h-full items-center justify-center min-h-[60vh]">
      <div className="animate-spin w-10 h-10 border-[3px] border-brand-500 border-t-transparent rounded-full"></div>
    </div>
  );

  const role = ROLE_STYLES[profile?.role] || ROLE_STYLES.VIEWER;
  const joinDate = new Date(profile?.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="max-w-3xl mx-auto pb-12 animate-fade-in">
      <div className="mb-8">
        <h2 className="page-title">My Profile</h2>
        <p className="page-subtitle">Manage your personal information and security settings.</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Banner */}
        <div className="h-28 bg-gradient-to-r from-brand-600 via-brand-500 to-purple-600 relative">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}></div>
        </div>

        {/* Avatar + Info */}
        <div className="px-8 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end -mt-12 mb-6">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 text-white flex items-center justify-center text-3xl font-extrabold border-4 border-white shadow-xl">
              {profile?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="sm:ml-6 mt-4 sm:mt-0 sm:mb-1 flex-1">
              <div className="flex items-center gap-3">
                {editingName ? (
                  <div className="flex items-center gap-2">
                    <input 
                      className="border border-slate-200 rounded-lg px-3 py-1.5 text-lg font-bold focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                      value={newName} onChange={(e) => setNewName(e.target.value)}
                      autoFocus
                    />
                    <button onClick={handleNameSave} disabled={nameSaving} className="text-xs font-bold text-white bg-brand-600 px-3 py-1.5 rounded-lg hover:bg-brand-700 transition-colors disabled:opacity-50">
                      {nameSaving ? '...' : 'Save'}
                    </button>
                    <button onClick={() => { setEditingName(false); setNewName(profile.name); }} className="text-xs font-medium text-slate-400 px-2 py-1.5 hover:text-slate-600">Cancel</button>
                  </div>
                ) : (
                  <>
                    <h3 className="text-xl font-extrabold text-slate-900">{profile?.name}</h3>
                    <button onClick={() => setEditingName(true)} className="text-slate-400 hover:text-brand-600 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                    </button>
                  </>
                )}
              </div>
              <p className="text-sm text-slate-500 mt-0.5">{profile?.email}</p>
            </div>
            <span className={`${role.bg} ${role.text} px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider mt-3 sm:mt-0 self-start`}>
              {role.label}
            </span>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-50 rounded-xl p-4 text-center border border-slate-100">
              <p className="text-2xl font-extrabold text-slate-800">{profile?.datasetCount || 0}</p>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">Datasets</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 text-center border border-slate-100">
              <p className="text-2xl font-extrabold text-slate-800">{profile?.role}</p>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">Access Level</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 text-center border border-slate-100">
              <p className="text-sm font-bold text-slate-800 mt-1">{joinDate}</p>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">Member Since</p>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-slate-100 pt-6">
            <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center">
              <svg className="w-4 h-4 mr-2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
              Security
            </h4>

            {!changingPassword ? (
              <button 
                onClick={() => setChangingPassword(true)}
                className="flex items-center text-sm font-semibold text-slate-600 hover:text-brand-600 bg-slate-50 hover:bg-brand-50 px-4 py-3 rounded-xl border border-slate-200 hover:border-brand-200 transition-all"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path></svg>
                Change Password
              </button>
            ) : (
              <form onSubmit={handlePasswordChange} className="space-y-4 bg-slate-50 rounded-xl p-5 border border-slate-200 animate-scale-in">
                {pwMsg.text && (
                  <div className={`text-sm p-3 rounded-lg font-medium ${pwMsg.type === 'error' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                    {pwMsg.text}
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Current Password</label>
                  <input type="password" className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 bg-white" placeholder="••••••••" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">New Password</label>
                    <input type="password" className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 bg-white" placeholder="Min 6 chars" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Confirm Password</label>
                    <input type="password" className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 bg-white" placeholder="Repeat password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <button type="submit" disabled={pwSaving} className="btn-dark text-sm py-2.5 px-5 disabled:opacity-50 flex items-center">
                    {pwSaving ? <><div className="animate-spin w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full mr-2"></div>Saving...</> : 'Update Password'}
                  </button>
                  <button type="button" onClick={() => { setChangingPassword(false); setPwMsg({ type: '', text: '' }); }} className="text-sm font-medium text-slate-400 hover:text-slate-600 transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
