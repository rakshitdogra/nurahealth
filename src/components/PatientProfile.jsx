import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, dbService } from '../db';
import { format, isPast, isToday } from 'date-fns';
import { ArrowLeft, User, Calendar, Plus, Activity, FileText, CheckCircle2, Circle, Clock } from 'lucide-react';

const PatientProfile = ({ patientId, onBack }) => {
    const patient = useLiveQuery(() => db.patients.get(patientId));
    const treatments = useLiveQuery(() => db.treatments.where({ patientId }).reverse().sortBy('createdAt')) || [];
    const recalls = useLiveQuery(() => db.recalls.where({ patientId }).reverse().sortBy('recallDate')) || [];

    const [isAddingTreatment, setIsAddingTreatment] = useState(false);
    const [newTreatmentName, setNewTreatmentName] = useState('');
    const [newTreatmentAmount, setNewTreatmentAmount] = useState('');

    const [activeTreatmentId, setActiveTreatmentId] = useState(null);
    const [visitAmount, setVisitAmount] = useState('');
    const [visitNotes, setVisitNotes] = useState('');

    if (!patient) return <div className="p-10 font-sans text-2xl font-light animate-pulse">Loading Clinical Record...</div>;

    const handleAddTreatment = async (e) => {
        e.preventDefault();
        await dbService.addTreatment({
            patientId,
            treatmentName: newTreatmentName,
            totalAmount: Number(newTreatmentAmount)
        });
        setIsAddingTreatment(false);
        setNewTreatmentName('');
        setNewTreatmentAmount('');
    };

    const handleAddVisit = async (e, tId) => {
        e.preventDefault();
        try {
            await dbService.addVisit({
                treatmentId: tId,
                amountSubmitted: Number(visitAmount),
                notes: visitNotes
            });
            setActiveTreatmentId(null);
            setVisitAmount('');
        } catch (err) {
            alert(err.message);
        }
    };

    const toggleRecallStatus = async (recallId, currentStatus) => {
        const newStatus = currentStatus === 'Pending' ? 'Done' : 'Pending';
        await dbService.updateRecallStatus(recallId, newStatus);
    };

    return (
        <div className="w-full flex-col flex h-full animate-pop-in">

            {/* Header */}
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-6 md:mb-8">
                <button onClick={onBack} className="p-3 rounded-full bg-carbon/5 hover:bg-carbon/10 transition-colors text-carbon/60 hover:text-carbon self-start">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h2 className="font-serif italic text-3xl md:text-4xl text-carbon mb-1">{patient.name}</h2>
                    <div className="flex flex-col md:flex-row gap-2 md:gap-4 font-mono text-xs text-carbon/50 uppercase tracking-widest">
                        <span>ID: {patient.id.slice(0, 8)}</span>
                        <span className="hidden md:inline">•</span>
                        <span>{patient.phone}</span>
                    </div>
                </div>
            </div>

            {/* Financial KPI */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8 md:mb-10">
                <div className="bg-moss rounded-3xl p-6 md:p-8 shadow-lg shadow-moss/20 text-enamel flex items-center justify-between">
                    <div>
                        <span className="font-sans text-xs md:text-sm opacity-80 mb-2 block">Outstanding Balance</span>
                        <span className="font-mono text-4xl md:text-5xl">${patient.totalOutstanding.toLocaleString()}</span>
                    </div>
                    <Activity className="w-12 h-12 md:w-16 md:h-16 opacity-20" />
                </div>
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-carbon/5 flex items-center justify-between">
                    <div>
                        <span className="font-sans text-xs md:text-sm text-carbon/50 mb-2 block">Last Encounter</span>
                        <span className="font-outfit text-2xl md:text-4xl text-carbon">
                            {patient.lastVisitDate ? format(new Date(patient.lastVisitDate), 'MMM dd, yyyy') : 'No Visits'}
                        </span>
                    </div>
                    <Calendar className="w-10 h-10 md:w-12 md:h-12 text-carbon/10" />
                </div>
            </div>

            {/* Recalls Section */}
            {recalls.length > 0 && (
                <div className="mb-10">
                    <h3 className="font-outfit text-2xl text-carbon mb-6">Recall Schedule</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {recalls.map(r => {
                            const date = new Date(r.recallDate);
                            const overdue = isPast(date) && !isToday(date) && r.status === 'Pending';
                            return (
                                <div key={r.id} className={`p-5 rounded-2xl border flex items-center justify-between ${overdue ? 'bg-clay/5 border-clay/20' : 'bg-white border-carbon/5 shadow-sm'}`}>
                                    <div className="flex items-center gap-4">
                                        <div className={`p-2 rounded-full ${r.status === 'Done' ? 'bg-moss/10 text-moss' : overdue ? 'bg-clay/10 text-clay' : 'bg-carbon/5 text-carbon/40'}`}>
                                            <Clock className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <span className="font-mono text-sm block">{format(date, 'MMM dd, yyyy')}</span>
                                            <span className={`font-sans text-[10px] uppercase tracking-wider ${overdue ? 'text-clay font-medium' : 'text-carbon/40'}`}>
                                                {overdue ? 'Overdue' : r.reason}
                                            </span>
                                        </div>
                                    </div>
                                    <button onClick={() => toggleRecallStatus(r.id, r.status)} className={`p-2 rounded-full transition-colors ${r.status === 'Done' ? 'text-moss bg-moss/20' : 'text-carbon/20 bg-white/50 hover:text-clay'}`}>
                                        {r.status === 'Done' ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Treatments Section */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
                <h3 className="font-outfit text-2xl text-carbon">Clinical Ledger</h3>
                <button
                    onClick={() => setIsAddingTreatment(!isAddingTreatment)}
                    className="bg-sterile text-white px-6 py-2 rounded-full font-mono text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-sterile/90 w-full md:w-auto justify-center"
                >
                    <Plus className="w-4 h-4" /> Add Protocol
                </button>
            </div>

            {isAddingTreatment && (
                <form onSubmit={handleAddTreatment} className="mb-8 bg-white p-6 rounded-3xl border border-carbon/5 shadow-sm animate-pop-in grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                    <div>
                        <label className="block font-sans text-xs text-carbon/50 mb-2">Protocol Name</label>
                        <input required type="text" className="w-full border-b border-carbon/20 py-2 bg-transparent focus:outline-none focus:border-moss" value={newTreatmentName} onChange={e => setNewTreatmentName(e.target.value)} />
                    </div>
                    <div>
                        <label className="block font-sans text-xs justify-end text-carbon/50 mb-2">Total Ledger Value ($)</label>
                        <input required type="number" min="0" className="w-full border-b border-carbon/20 py-2 bg-transparent focus:outline-none focus:border-moss" value={newTreatmentAmount} onChange={e => setNewTreatmentAmount(e.target.value)} />
                    </div>
                    <button type="submit" className="bg-moss text-white px-8 py-3 rounded-full font-mono text-xs uppercase tracking-wide h-[42px] flex items-center justify-center">Initiate Protocol</button>
                </form>
            )}

            <div className="flex-1 overflow-y-auto space-y-6">
                {treatments.map(t => (
                    <TreatmentCard
                        key={t.id}
                        treatment={t}
                        activeTreatmentId={activeTreatmentId}
                        onToggleVisit={() => setActiveTreatmentId(activeTreatmentId === t.id ? null : t.id)}
                        visitAmount={visitAmount}
                        setVisitAmount={setVisitAmount}
                        visitNotes={visitNotes}
                        setVisitNotes={setVisitNotes}
                        handleAddVisit={(e) => handleAddVisit(e, t.id)}
                    />
                ))}
                {treatments.length === 0 && (
                    <div className="w-full h-32 flex items-center justify-center bg-white/50 border border-carbon/5 rounded-3xl font-serif italic text-carbon/40">
                        No active protocols found.
                    </div>
                )}
            </div>

        </div>
    );
};

// Sub-component for individual treatment blocks
const TreatmentCard = ({ treatment, activeTreatmentId, onToggleVisit, visitAmount, setVisitAmount, visitNotes, setVisitNotes, handleAddVisit }) => {
    const visits = useLiveQuery(() => db.visits.where({ treatmentId: treatment.id }).reverse().sortBy('visitDate'), [treatment.id]) || [];

    return (
        <div className="bg-white rounded-[2rem] border border-carbon/5 shadow-sm p-6 overflow-hidden">
            <div className="flex items-start justify-between">
                <div>
                    <h4 className="font-outfit text-xl font-medium mb-1">{treatment.treatmentName}</h4>
                    <span className={`font-mono text-xs px-2 py-0.5 rounded-full ${treatment.remainingAmount === 0 ? 'bg-moss/10 text-moss' : 'bg-clay/10 text-clay'}`}>
                        {treatment.remainingAmount === 0 ? 'Completed' : 'Ongoing'}
                    </span>
                </div>

                <div className="text-right">
                    <div className="font-mono text-2xl">${treatment.remainingAmount.toLocaleString()}</div>
                    <span className="font-sans text-xs text-carbon/50 uppercase">Remaining of ${treatment.totalAmount.toLocaleString()}</span>
                </div>
            </div>

            <div className="mt-6">
                <h5 className="font-sans text-xs uppercase text-carbon/40 tracking-wider mb-4 border-b border-carbon/5 pb-2">Visit History & Ledger</h5>
                {visits.map(v => (
                    <div key={v.id} className="flex justify-between py-3 border-b border-carbon/5 items-center last:border-0">
                        <div className="flex items-center gap-3">
                            <FileText className="w-4 h-4 text-carbon/20" />
                            <div>
                                <span className="font-mono text-sm block">{format(new Date(v.visitDate), 'MMM dd, yyyy')}</span>
                                {v.notes && <span className="font-sans text-xs text-carbon/50 block">{v.notes}</span>}
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="font-mono text-sm text-moss block">+${v.amountSubmitted.toLocaleString()}</span>
                            <span className="font-sans text-[10px] text-carbon/40 uppercase">Bal: ${v.remainingAfterVisit.toLocaleString()}</span>
                        </div>
                    </div>
                ))}
            </div>

            {treatment.remainingAmount > 0 && (
                <div className="mt-4 pt-4 border-t border-carbon/5">
                    {activeTreatmentId !== treatment.id ? (
                        <button onClick={onToggleVisit} className="text-sterile font-sans text-sm font-medium hover:underline">
                            + Log Visit & Payment
                        </button>
                    ) : (
                        <form onSubmit={handleAddVisit} className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pop-in bg-enamel p-4 rounded-xl">
                            <input required type="number" min="0" max={treatment.remainingAmount} placeholder="Amount Paid ($)" className="border-b border-carbon/20 py-2 bg-transparent focus:outline-none focus:border-sterile font-sans text-sm" value={visitAmount} onChange={e => setVisitAmount(e.target.value)} />
                            <input type="text" placeholder="Clinical Notes (Optional)" className="border-b border-carbon/20 py-2 bg-transparent focus:outline-none focus:border-sterile font-sans text-sm" value={visitNotes} onChange={e => setVisitNotes(e.target.value)} />
                            <div className="flex justify-end items-center gap-3">
                                <button type="button" onClick={onToggleVisit} className="text-carbon/50 text-sm hover:text-carbon font-sans">Cancel</button>
                                <button type="submit" className="bg-sterile text-white px-6 py-2 rounded-full font-mono text-xs uppercase tracking-wide">Save</button>
                            </div>
                        </form>
                    )}
                </div>
            )}
        </div>
    );
};

export default PatientProfile;
