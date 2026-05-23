import React, { useState, useEffect } from 'react';

export default function AdminManagement({ user, onClose }) {
    const [users, setUsers] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [view, setView] = useState('users'); // 'users', 'data', or 'tasks'
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchData();
    }, [view]);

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
                if (view === 'users') setUsers(data);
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

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user and all their data?')) return;

        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
                method: 'DELETE',
                headers: { 'Authorization': token }
            });
            if (response.ok) {
                setUsers(users.filter(u => u._id !== userId));
                alert('User deleted successfully');
            } else {
                const data = await response.json();
                alert(data.message || 'Failed to delete user');
            }
        } catch (err) {
            alert('Error deleting user');
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-100 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden animate-fade-in-up">
                {/* Header */}
                <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Admin Control Panel</h2>
                        <p className="text-sm text-slate-500 mt-1">Manage users and monitor data submissions</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-600"
                    >
                        ✕
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex px-8 border-b border-slate-100 gap-8 bg-white">
                    <button
                        onClick={() => setView('users')}
                        className={`py-4 font-semibold text-sm transition-all border-b-2 ${view === 'users' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                    >
                        Users
                    </button>
                    <button
                        onClick={() => setView('tasks')}
                        className={`py-4 font-semibold text-sm transition-all border-b-2 ${view === 'tasks' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                    >
                        Tasks
                    </button>
                    <button
                        onClick={() => setView('data')}
                        className={`py-4 font-semibold text-sm transition-all border-b-2 ${view === 'data' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                    >
                        Submissions
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    {loading ? (
                        <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>
                    ) : error ? (
                        <div className="bg-red-50 text-red-500 p-4 rounded-xl text-center">{error}</div>
                    ) : view === 'users' ? (
                        <div className="grid gap-4">
                            <div className="grid grid-cols-1 md:grid-cols-4 px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider gap-4">
                                <div>Name / Username</div>
                                <div>Email</div>
                                <div>Role</div>
                                <div className="text-right">Actions</div>
                            </div>
                            {users.map(u => (
                                <div key={u._id} className="grid grid-cols-1 md:grid-cols-4 items-start md:items-center bg-slate-50 p-4 rounded-xl border border-slate-100 hover:border-blue-200 transition-all group gap-4">
                                    <div>
                                        <div className="font-bold text-slate-800">{u.name}</div>
                                        <div className="text-xs text-slate-500">@{u.username}</div>
                                    </div>
                                    <div className="text-sm text-slate-600">{u.email}</div>
                                    <div>
                                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${u.role === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                                            {u.role}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        {u._id !== user.id && (
                                            <button
                                                onClick={() => handleDeleteUser(u._id)}
                                                className="text-red-400 hover:text-red-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 rounded-lg"
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : view === 'tasks' ? (
                        <div className="grid gap-4">
                            <div className="grid grid-cols-3 px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <div>Title / User</div>
                                <div>Description</div>
                                <div className="text-right">Created</div>
                            </div>
                            {tasks.map(t => (
                                <div key={t._id} className="grid grid-cols-1 md:grid-cols-3 items-start md:items-center bg-slate-50 p-4 rounded-xl border border-slate-100 gap-4">
                                    <div>
                                        <div className="font-bold text-slate-800">{t.title}</div>
                                        <div className="text-xs text-slate-500">by {t.user?.name || 'Unknown'}</div>
                                    </div>
                                    <div className="text-sm text-slate-600">{t.description || 'No description'}</div>
                                    <div className="text-right text-xs text-slate-400">
                                        {new Date(t.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                            ))}
                            {tasks.length === 0 && <div className="text-center py-12 text-slate-400">No tasks created.</div>}
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            <div className="grid grid-cols-3 px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <div>User</div>
                                <div>Submission Date</div>
                                <div className="text-right">Data Fields</div>
                            </div>
                            {submissions.map(s => (
                                <div key={s._id} className="grid grid-cols-1 md:grid-cols-3 items-start md:items-center bg-slate-50 p-4 rounded-xl border border-slate-100 gap-4">
                                    <div>
                                        <div className="font-bold text-slate-800">{s.userId?.name || 'Unknown'}</div>
                                        <div className="text-xs text-slate-500">{s.userId?.email || 'N/A'}</div>
                                    </div>
                                    <div className="text-sm text-slate-500">
                                        {new Date(s.submittedAt).toLocaleString()}
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs font-mono bg-white p-2 rounded border border-slate-200 text-slate-600 inline-block max-w-xs truncate">
                                            {JSON.stringify(s.formData)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {submissions.length === 0 && (
                                <div className="text-center py-12 text-slate-400">No submissions found.</div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
