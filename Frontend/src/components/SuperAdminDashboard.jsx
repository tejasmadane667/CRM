import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SuperAdminDashboard({ user, onLogout }) {
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showCreate, setShowCreate] = useState(false);
    const [formData, setFormData] = useState({ name: '', username: '', email: '', password: '' });
    const navigate = useNavigate();

    useEffect(() => {
        if (!user || user.role !== 'superadmin') {
            navigate('/');
            return;
        }
        fetchAdmins();
    }, [user, navigate]);

    const fetchAdmins = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/superadmin/admins', {
                headers: { 'Authorization': token }
            });
            const data = await res.json();
            if (res.ok) setAdmins(data);
            else setError(data.message);
        } catch (err) {
            setError('Error connecting to Server');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateAdmin = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/superadmin/admins', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': token },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (res.ok) {
                setAdmins([...admins, data.admin]);
                setShowCreate(false);
                setFormData({ name: '', username: '', email: '', password: '' });
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert('Failed to create Admin');
        }
    };

    const toggleStatus = async (id, currentStatus) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/superadmin/admins/${id}/toggle`, {
                method: 'PUT',
                headers: { 'Authorization': token }
            });
            if (res.ok) {
                setAdmins(admins.map(a => a._id === id ? { ...a, isActive: !currentStatus } : a));
            }
        } catch (err) {
            alert('Failed to toggle status');
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex text-slate-100 font-sans">
            {/* Sidebar Navigation */}
            <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col">
                <div className="h-16 flex items-center px-6 border-b border-slate-700 bg-slate-800/50">
                    <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-blue-500 to-purple-600 flex items-center justify-center mr-3 shadow-lg shadow-blue-500/20">
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <span className="text-lg font-bold tracking-tight">Super Admin</span>
                </div>

                <div className="flex-1 py-6 px-4 space-y-2">
                    <div className="px-3 py-2 bg-blue-500/10 text-blue-400 rounded-lg font-medium flex items-center cursor-pointer border border-blue-500/20">
                        <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                        Admin Management
                    </div>
                </div>

                <div className="p-4 border-t border-slate-700 pb-6">
                    <div className="flex items-center space-x-3 mb-4 px-2">
                        <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold border border-slate-600">
                            {user?.name?.[0]?.toUpperCase() || 'S'}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-semibold truncate">{user?.name}</p>
                            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button onClick={onLogout} className="w-full py-2 px-4 rounded-lg bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors flex items-center justify-center border border-slate-600">
                        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        Logout Return
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <header className="h-16 flex items-center justify-between px-8 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm z-10 sticky top-0">
                    <div>
                        <h1 className="text-xl font-bold">Admin Directory</h1>
                        <p className="text-xs text-slate-400">Manage organizational workspace administrators</p>
                    </div>
                    <button
                        onClick={() => setShowCreate(true)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg shadow-lg shadow-blue-500/20 transition-all active:scale-95 flex items-center"
                    >
                        <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                        Create Admin
                    </button>
                </header>

                <div className="flex-1 overflow-auto p-8">
                    {/* Dashboard Overview Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 backdrop-blur-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
                            </div>
                            <h3 className="text-slate-400 text-sm font-medium mb-1 relative z-10">Total Admins</h3>
                            <p className="text-3xl font-bold text-white relative z-10">{admins.length}</p>
                        </div>
                        <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 backdrop-blur-sm relative overflow-hidden">
                            <h3 className="text-slate-400 text-sm font-medium mb-1 relative z-10">Active</h3>
                            <p className="text-3xl font-bold text-emerald-400 relative z-10">{admins.filter(a => a.isActive).length}</p>
                        </div>
                        <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 backdrop-blur-sm relative overflow-hidden">
                            <h3 className="text-slate-400 text-sm font-medium mb-1 relative z-10">Deactivated</h3>
                            <p className="text-3xl font-bold text-rose-400 relative z-10">{admins.filter(a => !a.isActive).length}</p>
                        </div>
                    </div>

                    {/* Admin List Table */}
                    <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl overflow-hidden shadow-black/50">
                        {loading ? (
                            <div className="p-10 text-center text-slate-400">Loading directory...</div>
                        ) : error ? (
                            <div className="p-10 text-center text-red-400">{error}</div>
                        ) : admins.length === 0 ? (
                            <div className="p-16 text-center">
                                <div className="w-16 h-16 rounded-full bg-slate-700/50 flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                </div>
                                <h3 className="text-lg font-medium text-slate-300">No admins yet</h3>
                                <p className="text-sm text-slate-500 mt-1">Create your first organization administrator.</p>
                            </div>
                        ) : (
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-900/50 text-xs uppercase tracking-wider text-slate-400 font-semibold border-b border-slate-700">
                                        <th className="px-6 py-4">Administrator</th>
                                        <th className="px-6 py-4">Username</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-700/50">
                                    {admins.map(admin => (
                                        <tr key={admin._id} className="hover:bg-slate-700/20 transition-colors group">
                                            <td className="px-6 py-3.5">
                                                <div className="flex items-center">
                                                    <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center text-xs font-bold mr-3 border border-blue-500/20">
                                                        {admin.name?.[0]?.toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-slate-200">{admin.name}</div>
                                                        <div className="text-xs text-slate-500">{admin.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3.5 text-slate-300">@{admin.username}</td>
                                            <td className="px-6 py-3.5">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${admin.isActive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${admin.isActive ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
                                                    {admin.isActive ? 'Active' : 'Deactivated'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5 text-right space-x-2">
                                                <button
                                                    onClick={async () => {
                                                        const newPass = prompt("Enter new password for " + admin.username + ":");
                                                        if (!newPass) return;
                                                        try {
                                                            const token = localStorage.getItem('token');
                                                            const r = await fetch(`http://localhost:5000/api/superadmin/admins/${admin._id}/reset-password`, {
                                                                method: 'PUT',
                                                                headers: { 'Content-Type': 'application/json', 'Authorization': token },
                                                                body: JSON.stringify({ newPassword: newPass })
                                                            });
                                                            if (r.ok) alert('Password reset successfully!');
                                                            else { const d = await r.json(); alert(d.message); }
                                                        } catch (e) { alert('Error resetting password'); }
                                                    }}
                                                    className="px-3 py-1.5 text-xs font-medium rounded border border-blue-500/20 text-blue-400 hover:bg-blue-500/10 transition-colors mr-2"
                                                >
                                                    Reset
                                                </button>
                                                <button
                                                    onClick={() => toggleStatus(admin._id, admin.isActive)}
                                                    className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors ${admin.isActive ? 'border-rose-500/20 text-rose-400 hover:bg-rose-500/10' : 'border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10'}`}
                                                >
                                                    {admin.isActive ? 'Suspend' : 'Activate'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </main>

            {/* Create Admin Modal */}
            {showCreate && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-100 p-4 animate-fade-in">
                    <div className="bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 w-full max-w-md overflow-hidden relative">
                        <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
                            <h3 className="text-lg font-semibold">Create Administrator</h3>
                            <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-white transition-colors">✕</button>
                        </div>
                        <form onSubmit={handleCreateAdmin} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                                <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors" placeholder="Enter full name" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Username</label>
                                <input required type="text" value={formData.username} onChange={e => setFormData({ ...formData, username: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors" placeholder="Enter username" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                                <input required type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors" placeholder="admin@org.com" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                                <input required type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors" placeholder="••••••••" />
                            </div>

                            <div className="pt-4 flex justify-end space-x-3">
                                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-lg shadow-blue-500/20 transition-colors">
                                    Create Admin
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}
