import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Activity, DollarSign, Database, Clock } from 'lucide-react';
import { format, subMonths } from 'date-fns';

const AnalyticsDashboard = () => {
    const [metrics, setMetrics] = useState({
        totalPatients: 0,
        totalRevenue: 0,
        pendingRevenue: 0,
        activeTreatments: 0,
    });

    const [revenueData, setRevenueData] = useState([]);

    // Use live query for real-time DB observing
    const patientsCount = useLiveQuery(() => db.patients.count()) || 0;
    const treatments = useLiveQuery(() => db.treatments.toArray()) || [];
    const visits = useLiveQuery(() => db.visits.toArray()) || [];

    useEffect(() => {
        if (treatments.length || visits.length) {
            const active = treatments.filter(t => t.remainingAmount > 0).length;
            const totalPending = treatments.reduce((sum, t) => sum + t.remainingAmount, 0);
            const totalRev = visits.reduce((sum, v) => sum + v.amountSubmitted, 0);

            setMetrics({
                totalPatients: patientsCount,
                totalRevenue: totalRev,
                pendingRevenue: totalPending,
                activeTreatments: active,
            });

            // Simple derived view for Revenue Data
            const revMap = {};
            visits.forEach(v => {
                const month = format(new Date(v.visitDate), 'MMM yyyy');
                revMap[month] = (revMap[month] || 0) + v.amountSubmitted;
            });

            // Provide some default dummy months if empty for visual fidelity
            const formattedData = Object.keys(revMap).map(m => ({
                name: m,
                revenue: revMap[m]
            }));

            // If no data, populate empty
            if (formattedData.length === 0) {
                setRevenueData([
                    { name: format(subMonths(new Date(), 2), 'MMM yyyy'), revenue: 0 },
                    { name: format(subMonths(new Date(), 1), 'MMM yyyy'), revenue: 0 },
                    { name: format(new Date(), 'MMM yyyy'), revenue: 0 }
                ]);
            } else {
                setRevenueData(formattedData.reverse());
            }
        }
    }, [patientsCount, treatments, visits]);

    const pieData = [
        { name: 'Collected', value: metrics.totalRevenue },
        { name: 'Pending', value: metrics.pendingRevenue },
    ];
    const COLORS = ['#2E4036', '#CC5833'];

    return (
        <div className="w-full flex-col flex h-full animate-pop-in">

            <div className="mb-10">
                <h2 className="font-serif italic text-4xl text-carbon mb-2">Financial telemetry</h2>
                <p className="font-sans text-sm text-carbon/50 uppercase tracking-widest">Real-time Clinical Aggregation</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                {[
                    { label: 'Total Patients', value: metrics.totalPatients, icon: Database },
                    { label: 'Collected Revenue', value: `$${metrics.totalRevenue.toLocaleString()}`, prefix: '', icon: DollarSign, isMoss: true },
                    { label: 'Pending Collections', value: `$${metrics.pendingRevenue.toLocaleString()}`, icon: Clock, isClay: true },
                    { label: 'Active Protocols', value: metrics.activeTreatments, icon: Activity },
                ].map((kpi, i) => {
                    const Icon = kpi.icon;
                    return (
                        <div key={i} className={`p-6 rounded-[2rem] border shadow-sm flex flex-col justify-between 
                ${kpi.isMoss ? 'bg-moss border-moss text-enamel' :
                                kpi.isClay ? 'bg-enamel border-clay/50 text-carbon relative overflow-hidden' :
                                    'bg-white border-carbon/5 text-carbon'}`}
                        >
                            {kpi.isClay && <div className="absolute top-0 right-0 w-20 h-20 bg-clay/10 rounded-full blur-xl -translate-y-1/2 translate-x-1/2"></div>}
                            <div className="flex justify-between items-start mb-6">
                                <span className={`font-sans text-xs uppercase tracking-widest ${kpi.isMoss ? 'text-enamel/60' : 'text-carbon/50'}`}>{kpi.label}</span>
                                <Icon className={`w-5 h-5 ${kpi.isMoss ? 'text-enamel/40' : kpi.isClay ? 'text-clay/50' : 'text-carbon/20'}`} />
                            </div>
                            <div className="font-mono text-3xl font-light">{kpi.value}</div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-auto md:h-[400px]">

                {/* Revenue Chart */}
                <div className="md:col-span-2 bg-white rounded-[2rem] p-6 border border-carbon/5 shadow-sm flex flex-col min-h-[300px] md:min-h-0">
                    <h3 className="font-outfit text-lg mb-6">Revenue Trajectory</h3>
                    <div className="flex-1 w-full h-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={revenueData}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2E6F95" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#2E6F95" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontFamily: 'Plus Jakarta Sans', fill: '#1A1A1A', opacity: 0.5 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: '#1A1A1A', opacity: 0.5 }} tickFormatter={(val) => `$${val}`} />
                                <Tooltip
                                    cursor={{ stroke: '#2E6F95', strokeWidth: 1, strokeDasharray: '4 4' }}
                                    contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', fontFamily: 'JetBrains Mono', fontSize: '12px' }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#2E6F95" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Pending vs Collected */}
                <div className="bg-white rounded-[2rem] p-6 border border-carbon/5 shadow-sm flex flex-col min-h-[300px] md:min-h-0">
                    <h3 className="font-outfit text-lg mb-2">Capital Distribution</h3>
                    <div className="flex-1 w-full h-full min-h-0 flex items-center justify-center relative">
                        {metrics.totalRevenue === 0 && metrics.pendingRevenue === 0 ? (
                            <div className="font-mono text-xs text-carbon/40">Insufficient Data</div>
                        ) : (
                            <ResponsiveContainer width="100%" height="80%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ borderRadius: '0.5rem', fontFamily: 'JetBrains Mono', fontSize: '12px' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        )}

                        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-6 font-mono text-xs uppercase tracking-widest text-carbon/60">
                            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-moss"></div>Collected</div>
                            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-clay"></div>Pending</div>
                        </div>
                    </div>
                </div>

            </div>

        </div>
    );
};

export default AnalyticsDashboard;
