import React, { useState } from 'react';
import { dbService } from '../db';
import { KeyRound, User, AlertCircle } from 'lucide-react';

const Login = ({ onLoginSuccess }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Ensure initial users exist
        await dbService.seedUsers();

        const user = await dbService.login(username, password);
        if (user) {
            onLoginSuccess(user);
        } else {
            setError('Invalid credentials. Please verify your ID and access key.');
        }
    };

    return (
        <div className="fixed inset-0 bg-enamel flex items-center justify-center p-6 z-[100]">
            <div className="noise-overlay"></div>

            <div className="w-full max-w-md bg-white rounded-[3rem] p-8 md:p-12 shadow-2xl border border-carbon/5 relative z-10 animate-pop-in">
                <div className="mb-10 text-center">
                    <div className="w-16 h-16 bg-moss rounded-2xl flex items-center justify-center text-enamel mx-auto mb-6 shadow-lg shadow-moss/20">
                        <KeyRound className="w-8 h-8" />
                    </div>
                    <h1 className="font-serif italic text-4xl text-carbon mb-2">Nura Dental</h1>
                    <p className="font-sans text-xs text-carbon/40 uppercase tracking-[0.2em]">Clinical Command Center</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block font-sans text-[10px] uppercase text-carbon/40 tracking-widest mb-2 ml-1">User Identity</label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon/20" />
                            <input
                                required
                                type="text"
                                className="w-full bg-enamel/50 border border-carbon/5 rounded-2xl py-4 pl-12 pr-4 font-sans text-sm focus:outline-none focus:border-sterile transition-colors"
                                placeholder="Enter Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block font-sans text-[10px] uppercase text-carbon/40 tracking-widest mb-2 ml-1">Access Key</label>
                        <div className="relative">
                            <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon/20" />
                            <input
                                required
                                type="password"
                                className="w-full bg-enamel/50 border border-carbon/5 rounded-2xl py-4 pl-12 pr-4 font-sans text-sm focus:outline-none focus:border-sterile transition-colors"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="flex items-center gap-2 text-clay bg-clay/5 p-4 rounded-xl border border-clay/10 animate-shake">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <p className="font-sans text-xs">{error}</p>
                        </div>
                    )}

                    <button
                        type="submit"
                        className="w-full bg-carbon text-enamel py-4 rounded-2xl font-mono text-xs uppercase tracking-widest hover:bg-moss transition-all duration-500 shadow-xl shadow-carbon/10 hover:shadow-moss/20"
                    >
                        Initialize Session
                    </button>

                    <div className="pt-4 text-center">
                        <p className="font-sans text-[10px] text-carbon/30 leading-relaxed italic">
                            Authentication is secured via localized cryptographic hashing. <br />
                            Contact Database Authority for key recovery.
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
