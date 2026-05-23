import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard({ user, onLogout }) {
    const [usersList, setUsersList] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [view, setView] = useState('users'); // 'users', 'data', or 'tasks'
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showCreate, setShowCreate] = useState(false);
    const [formData, setFormData] = useState({ name: '', username: '', email: '', password: '' });

    const navigate = useNavigate();

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }
        fetchData();
    }, [view, user, navigate]);

    const fetchData = async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('token');
        let endpoint = '/api/admin/users';
        if (view === 'data') endpoint = '/api/admin/submissions';
        if (view === 'tasks') endpoint = '/api/admin/tasks';

        try {
            const response = await fetch(`http://localhost:5000${endpoint}`, {
                headers: { 'Authorization': token }
            });
            const data = await response.json();
            if (response.ok) {
                if (view === 'users') setUsersList(data);
                else if (view === 'data') setSubmissions(data);
                else if (view === 'tasks') setTasks(data);
            } else {
                setError(data.message || 'Failed to fetch data');
            }
        } catch (err) {
            setError('Error connecting to server');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/admin/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': token },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (res.ok) {
                setUsersList([...usersList, data.user]);
                setShowCreate(false);
                setFormData({ name: '', username: '', email: '', password: '' });
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert('Failed to create User');
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user and all their data?')) return;

        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
                method: 'DELETE',
                headers: { 'Authorization': token }
            });
            if (response.ok) {
                setUsersList(usersList.filter(u => u._id !== userId));
            } else {
                const data = await response.json();
                alert(data.message || 'Failed to delete user');
            }
        } catch (err) {
            alert('Error deleting user');
        }
    };

    return (
        <div className="flex flex-col lg:flex-row bg-[#F0EDE5] min-h-screen text-[#003836] font-sans tracking-wide">
            {/* Sidebar */}
            <aside className="w-full lg:w-64 bg-[#004643] border-b border-[#F0EDE5]/20 lg:border-b-0 lg:border-r flex flex-col text-[#F0EDE5]">
                <div className="h-16 flex items-center px-6 border-b border-[#F0EDE5]/20 bg-[#003836]/40">
                    <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-purple-500 to-indigo-600 flex items-center justify-center mr-3 shadow-lg shadow-purple-500/20">
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                    </div>
                    <span className="text-lg font-bold tracking-tight">Admin Dashboard</span>
                </div>

                <div className="flex-1 py-6 px-4 space-y-1">
                    <button onClick={() => setView('users')} className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${view === 'users' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
                        <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                        Manage Users
                    </button>
                    <button onClick={() => setView('tasks')} className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${view === 'tasks' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
                        <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                        User Tasks
                    </button>
                    <button onClick={() => setView('data')} className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${view === 'data' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
                        <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                        User Submissions
                    </button>
                </div>

                <div className="p-4 border-t border-[#F0EDE5]/20 pb-6 bg-[#004643]">
                    <div className="flex items-center space-x-3 mb-4 px-2">
                        <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-sm font-bold border border-slate-700">
                            {user?.name?.[0]?.toUpperCase()}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-semibold truncate text-slate-200">{user?.name}</p>
                            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button onClick={onLogout} className="w-full py-2 px-4 rounded-lg bg-slate-800/50 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors flex items-center justify-center border border-slate-700">
                        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        Logout Return
                    </button>
                </div>
            </aside>

            {/* Main Details */}
            <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
                <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-4 sm:px-8 py-4 border-b border-[#004643]/20 bg-[#F0EDE5]/80 backdrop-blur-md sticky top-0 shadow-sm z-10">
                    <div>
                        <h1 className="text-xl font-bold font-sans tracking-tight text-slate-800">Workspace Management</h1>
                        <p className="text-xs text-slate-500 font-medium">{view === 'users' ? 'Manage your users directory' : view === 'tasks' ? 'Monitor tasks generated by your users' : 'Monitor data form submissions completed by your users'}</p>
                    </div>
                    {view === 'users' && (
                        <button
                            onClick={() => setShowCreate(true)}
                            className="px-4 py-2 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-semibold rounded-lg shadow-lg shadow-purple-500/20 transition-all active:scale-95 flex items-center"
                        >
                            <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                            Create User
                        </button>
                    )}
                </header>

                <div className="flex-1 overflow-auto p-4 sm:p-8 bg-slate-50/50">
                    {/* View Controller */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                        {loading ? (
                            <div className="p-10 text-center text-slate-500 font-medium">Loading workspace data...</div>
                        ) : error ? (
                            <div className="p-10 text-center text-red-500 bg-red-50">{error}</div>
                        ) : view === 'users' ? (
                            <>
                                {usersList.length === 0 ? (
                                    <div className="p-16 text-center">
                                        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 border border-slate-200">
                                            <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-700">No users under your jurisdiction</h3>
                                        <p className="text-sm text-slate-500 mt-1">Create accounts for standard users.</p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full text-left border-collapse">
                                            <thead>
                                                <tr className="bg-slate-100/50 text-xs uppercase tracking-wider text-slate-500 font-bold border-b border-slate-200">
                                                    <th className="px-6 py-4">User Details</th>
                                                    <th className="px-6 py-4">Username</th>
                                                    <th className="px-6 py-4 text-right">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-200">
                                                {usersList.map(u => (
                                                    <tr key={u._id} className="hover:bg-slate-50/50 transition-colors group">
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center">
                                                                <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm font-bold mr-3 border border-indigo-100">
                                                                    {u.name?.[0]?.toUpperCase()}
                                                                </div>
                                                                <div>
                                                                    <div className="font-bold text-slate-800">{u.name}</div>
                                                                    <div className="text-xs text-slate-500">{u.email}</div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-sm font-medium text-slate-600">@{u.username}</td>
                                                        <td className="px-6 py-4 text-right">
                                                            <button
                                                                onClick={() => handleDeleteUser(u._id)}
                                                                className="px-3 py-1.5 text-xs font-semibold rounded border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                                                            >
                                                                Terminate
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </>
                        ) : view === 'tasks' ? (
                            <>
                                {tasks.length === 0 ? (
                                    <div className="p-16 text-center text-slate-500 font-medium">No tasks recorded by your users yet.</div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="min-overflow-x-auto">
                                            <table className="min-w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="bg-slate-100/50 text-xs uppercase tracking-wider text-slate-500 font-bold border-b border-slate-200">
                                                        <th className="px-6 py-4">Task Info</th>
                                                        <th className="px-6 py-4">Description</th>
                                                        <th className="px-6 py-4 text-right">Date</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-200">
                                                    {tasks.map(t => (
                                                        <tr key={t._id} className="hover:bg-slate-50/50 transition-colors">
                                                            <td className="px-6 py-4">
                                                                <div className="font-bold text-slate-800">{t.title}</div>
                                                                <div className="text-xs text-slate-500 font-medium mt-0.5">Assigned to: {t.user?.name || 'Unknown'}</div>
                                                            </td>
                                                            <td className="px-6 py-4 text-sm text-slate-600 max-w-sm truncate">{t.description || 'No description provided'}</td>
                                                            <td className="px-6 py-4 text-right text-xs text-slate-500 font-medium">{new Date(t.createdAt).toLocaleDateString()}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </table>
                                    </div>
                                )}
                            </>
                        ) : (
                            <>
                                {submissions.length === 0 ? (
                                    <div className="p-16 text-center text-slate-500 font-medium">No system form submissions from your users yet.</div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full text-left border-collapse">
                                            <thead>
                                                <tr className="bg-slate-100/50 text-xs uppercase tracking-wider text-slate-500 font-bold border-b border-slate-200">
                                                    <th className="px-6 py-4">User</th>
                                                    <th className="px-6 py-4">Timestamp</th>
                                                    <th className="px-6 py-4 text-right">Data Payload</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-200">
                                                {submissions.map(s => (
                                                    <tr key={s._id} className="hover:bg-slate-50/50 transition-colors">
                                                        <td className="px-6 py-4">
                                                            <div className="font-bold text-slate-800">{s.userId?.name || 'Unknown'}</div>
                                                            <div className="text-xs text-slate-500 font-medium mt-0.5">{s.userId?.email || 'N/A'}</div>
                                                        </td>
                                                        <td className="px-6 py-4 text-sm font-medium text-slate-600">{new Date(s.submittedAt).toLocaleString()}</td>
                                                        <td className="px-6 py-4 text-right text-xs">
                                                            <div className="inline-block max-w-xs truncate bg-slate-100 px-2 py-1.5 rounded-md font-mono text-slate-600 border border-slate-200">
                                                                {JSON.stringify(s.formData)}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </main>

            {/* Create User Modal */}
            {showCreate && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-100 p-4 animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden relative">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
                            <h3 className="text-lg font-bold text-slate-800">Assign New User</h3>
                            <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-slate-600 transition-colors">✕</button>
                        </div>
                        <form onSubmit={handleCreateUser} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Full Name</label>
                                <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-colors" placeholder="Enter full name" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Username</label>
                                <input required type="text" value={formData.username} onChange={e => setFormData({ ...formData, username: e.target.value })} className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-colors" placeholder="Enter username" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Email</label>
                                <input required type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-colors" placeholder="user@org.com" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Password</label>
                                <input required type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-colors" placeholder="••••••••" />
                            </div>

                            <div className="pt-4 flex justify-end space-x-3">
                                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="px-4 py-2 text-sm font-bold text-white bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-lg shadow-lg shadow-purple-500/20 transition-colors">
                                    Create Account
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}
