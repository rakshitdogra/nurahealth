import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Heart, ShieldCheck, Zap, ArrowRight, Activity, Users } from 'lucide-react';

const Home = ({ user, onStart }) => {
    const containerRef = useRef(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from('.stagger-item', {
                y: 30,
                opacity: 0,
                duration: 1,
                stagger: 0.2,
                ease: 'power3.out'
            });
        }, containerRef);
        return () => ctx.revert();
    }, []);

    return (
        <div ref={containerRef} className="w-full h-full flex flex-col pt-10">
            <div className="max-w-4xl">
                <div className="stagger-item flex items-center gap-3 mb-6">
                    <span className="px-3 py-1 bg-moss/10 text-moss font-mono text-[10px] uppercase tracking-widest rounded-full">System Operational</span>
                    <span className="font-sans text-xs text-carbon/30">Welcome back, <span className="text-carbon font-medium uppercase tracking-wider">{user?.username}</span></span>
                </div>

                <h1 className="stagger-item font-serif italic text-6xl md:text-7xl text-carbon mb-8 leading-[1.1]">
                    Precision Health. <br />
                    <span className="text-sterile">Human Centric.</span>
                </h1>

                <p className="stagger-item font-sans text-lg text-carbon/60 max-w-2xl mb-12 leading-relaxed">
                    Nura Dental OS is a clinical command center designed for the modern practitioner.
                    Manage surgical ledgers, patient biological data, and automated outreach with
                    unrivaled aesthetic precision and data integrity.
                </p>

                <div className="stagger-item grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
                    <div className="bg-white p-6 rounded-3xl border border-carbon/5 shadow-sm">
                        <Heart className="w-6 h-6 text-clay mb-4" />
                        <h3 className="font-outfit text-sm font-medium mb-1">Patient Wellness</h3>
                        <p className="font-sans text-xs text-carbon/40">Biological telemetry tracking and recall systems.</p>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-carbon/5 shadow-sm">
                        <ShieldCheck className="w-6 h-6 text-moss mb-4" />
                        <h3 className="font-outfit text-sm font-medium mb-1">Data Sovereignty</h3>
                        <p className="font-sans text-xs text-carbon/40">Localized IndexedDB architecture for total privacy.</p>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-carbon/5 shadow-sm">
                        <Zap className="w-6 h-6 text-sterile mb-4" />
                        <h3 className="font-outfit text-sm font-medium mb-1">Surgical Ledger</h3>
                        <p className="font-sans text-xs text-carbon/40">Real-time financial reconciliation and revenue tracking.</p>
                    </div>
                </div>

                <div className="stagger-item flex flex-wrap gap-4">
                    <button
                        onClick={() => onStart('analytics')}
                        className="bg-carbon text-enamel px-8 py-4 rounded-2xl font-mono text-xs uppercase tracking-widest flex items-center gap-3 hover:bg-moss transition-all group"
                    >
                        Enter Dashboard
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button
                        onClick={() => onStart('patients')}
                        className="bg-enamel text-carbon border border-carbon/10 px-8 py-4 rounded-2xl font-mono text-xs uppercase tracking-widest hover:bg-carbon/5 transition-all"
                    >
                        Patient Directory
                    </button>
                </div>
            </div>

            <div className="stagger-item mt-auto pt-20 border-t border-carbon/5 flex flex-wrap gap-12 pb-10">
                <div className="flex items-center gap-4">
                    <Activity className="w-8 h-8 text-carbon/10" />
                    <div>
                        <div className="font-mono text-sm text-carbon line-clamp-1">99.8% Efficiency</div>
                        <div className="font-sans text-[10px] text-carbon/40 uppercase tracking-widest">System Metric</div>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <Users className="w-8 h-8 text-carbon/10" />
                    <div>
                        <div className="font-mono text-sm text-carbon line-clamp-1">Local-First DB</div>
                        <div className="font-sans text-[10px] text-carbon/40 uppercase tracking-widest">Network Status</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
