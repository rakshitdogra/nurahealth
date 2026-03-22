import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, dbService } from '../db';
import { UserPlus, Shield, User as UserIcon, Trash2 } from 'lucide-react';

const UserManagement = () => {
    const users = useLiveQuery(() => db.users.toArray()) || [];
    const [newUsername, setNewUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newRole, setNewRole] = useState('user');

    const handleAddUser = async (e) => {
        e.preventDefault();
        await dbService.addUser({
            username: newUsername,
            password: newPassword,
            role: newRole
        });
        setNewUsername('');
        setNewPassword('');
    };

    const handleDeleteUser = async (id) => {
        if (users.find(u => u.id === id)?.username === 'admin') {
            return alert("Cannot delete the primary root administrator.");
        }
        await db.users.delete(id);
    };

    return (
        <div className="w-full h-full flex flex-col animate-pop-in">
            <div className="mb-10">
                <h2 className="font-serif italic text-4xl text-carbon mb-2">User Administration</h2>
                <p className="font-sans text-sm text-carbon/50 uppercase tracking-widest">Clinic Personnel & Access Control</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Add User Form */}
                <div className="bg-white rounded-[2rem] p-8 border border-carbon/5 shadow-sm h-fit">
                    <h3 className="font-outfit text-xl mb-6 text-sterile flex items-center gap-3">
                        <UserPlus className="w-5 h-5" /> Provision Account
                    </h3>
                    <form onSubmit={handleAddUser} className="space-y-6">
                        <div>
                            <label className="block font-sans text-[10px] uppercase text-carbon/40 tracking-widest mb-2">Identity</label>
                            <input
                                required
                                type="text"
                                className="w-full bg-enamel/50 border border-carbon/5 rounded-2xl py-4 px-4 font-sans text-sm focus:outline-none focus:border-sterile"
                                value={newUsername}
                                onChange={e => setNewUsername(e.target.value)}
                                placeholder="Username"
                            />
                        </div>
                        <div>
                            <label className="block font-sans text-[10px] uppercase text-carbon/40 tracking-widest mb-2">Access Key</label>
                            <input
                                required
                                type="password"
                                className="w-full bg-enamel/50 border border-carbon/5 rounded-2xl py-4 px-4 font-sans text-sm focus:outline-none focus:border-sterile"
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                placeholder="••••••••"
                            />
                        </div>
                        <div>
                            <label className="block font-sans text-[10px] uppercase text-carbon/40 tracking-widest mb-2">Permissions</label>
                            <select
                                className="w-full bg-enamel/50 border border-carbon/5 rounded-2xl py-4 px-4 font-sans text-sm focus:outline-none focus:border-sterile appearance-none"
                                value={newRole}
                                onChange={e => setNewRole(e.target.value)}
                            >
                                <option value="user">Standard Practitioner</option>
                                <option value="admin">Clinic Administrator</option>
                            </select>
                        </div>
                        <button type="submit" className="w-full bg-carbon text-enamel py-4 rounded-2xl font-mono text-xs uppercase tracking-widest hover:bg-moss transition-colors">
                            Authorize User
                        </button>
                    </form>
                </div>

                {/* Users List */}
                <div className="lg:col-span-2 bg-white rounded-[2rem] p-2 border border-carbon/5 shadow-sm">
                    <div className="p-6 border-b border-carbon/5 flex items-center justify-between">
                        <h3 className="font-outfit text-xl text-carbon">Active Personnel</h3>
                        <span className="font-mono text-xs bg-moss/10 text-moss px-3 py-1 rounded-full uppercase tracking-widest">
                            {users.length} Authorized
                        </span>
                    </div>
                    <div className="p-4 space-y-2">
                        {users.map(u => (
                            <div key={u.id} className="flex items-center justify-between p-5 bg-enamel/50 rounded-[1.5rem] border border-carbon/5">
                                <div className="flex items-center gap-5">
                                    <div className="w-12 h-12 rounded-full bg-moss/10 flex items-center justify-center text-moss">
                                        <UserIcon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-sans font-semibold text-carbon">{u.username}</h4>
                                        <div className="flex items-center gap-2">
                                            <Shield className="w-3 h-3 text-carbon/30" />
                                            <span className="font-mono text-[10px] text-carbon/40 uppercase tracking-widest">{u.role}</span>
                                        </div>
                                    </div>
                                </div>
                                {u.username !== 'admin' && (
                                    <button
                                        onClick={() => handleDeleteUser(u.id)}
                                        className="p-3 rounded-full hover:bg-clay/10 text-carbon/20 hover:text-clay transition-colors"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserManagement;
