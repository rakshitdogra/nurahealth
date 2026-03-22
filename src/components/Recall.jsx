import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, dbService } from '../db';
import { ChevronLeft, ChevronRight, Search, Plus, CheckCircle2, Circle, Calendar as CalendarIcon } from 'lucide-react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday } from 'date-fns';

const Recall = () => {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [isScheduling, setIsScheduling] = useState(false);

    const [patientSearch, setPatientSearch] = useState('');
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [recallReason, setRecallReason] = useState('');

    const allPatients = useLiveQuery(() => db.patients.toArray()) || [];
    const allRecalls = useLiveQuery(() => db.recalls.toArray()) || [];

    const daysInMonth = useMemo(() => {
        const start = startOfMonth(currentMonth);
        const end = endOfMonth(currentMonth);
        return eachDayOfInterval({ start, end });
    }, [currentMonth]);

    const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
    const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

    const filteredPatients = useMemo(() => {
        if (!patientSearch) return [];
        return allPatients.filter(p =>
            p.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
            p.phone.includes(patientSearch)
        ).slice(0, 5);
    }, [patientSearch, allPatients]);

    const handleScheduleRecall = async (e) => {
        e.preventDefault();
        if (!selectedPatient) return alert("Please select a patient");

        await dbService.addRecall({
            patientId: selectedPatient.id,
            recallDate: selectedDate.toISOString(),
            reason: recallReason
        });

        setIsScheduling(false);
        setSelectedPatient(null);
        setPatientSearch('');
        setRecallReason('');
    };

    const toggleRecallStatus = async (recallId, currentStatus) => {
        const newStatus = currentStatus === 'Pending' ? 'Done' : 'Pending';
        await dbService.updateRecallStatus(recallId, newStatus);
    };

    const recallsForSelectedDay = useMemo(() => {
        return allRecalls.filter(r => isSameDay(new Date(r.recallDate), selectedDate));
    }, [allRecalls, selectedDate]);

    return (
        <div className="w-full flex-col flex h-full animate-pop-in">
            <div className="mb-6 md:mb-10">
                <h2 className="font-serif italic text-4xl text-carbon mb-2">Recall Schedule</h2>
                <p className="font-sans text-sm text-carbon/50 uppercase tracking-widest">Clinical Appointment Calendar</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 h-full min-h-0 overflow-y-auto lg:overflow-hidden pb-10 lg:pb-0">

                {/* Calendar Grid */}
                <div className="bg-white rounded-[2rem] p-6 md:p-10 border border-carbon/5 shadow-sm h-fit">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="font-outfit text-2xl text-carbon">{format(currentMonth, 'MMMM yyyy')}</h3>
                        <div className="flex gap-4">
                            <button onClick={handlePrevMonth} className="p-3 rounded-full hover:bg-carbon/5 transition-colors border border-carbon/5"><ChevronLeft className="w-5 h-5" /></button>
                            <button onClick={handleNextMonth} className="p-3 rounded-full hover:bg-carbon/5 transition-colors border border-carbon/5"><ChevronRight className="w-5 h-5" /></button>
                        </div>
                    </div>

                    <div className="grid grid-cols-7 gap-2 text-center mb-4">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} className="font-mono text-[10px] text-carbon/40 uppercase tracking-[0.2em]">{day}</div>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 gap-2">
                        {Array.from({ length: startOfMonth(currentMonth).getDay() }).map((_, i) => (
                            <div key={`empty-${i}`} className="p-4" />
                        ))}
                        {daysInMonth.map(day => {
                            const isSelected = isSameDay(day, selectedDate);
                            const isTodaysDate = isToday(day);
                            const hasRecalls = allRecalls.some(r => isSameDay(new Date(r.recallDate), day));

                            return (
                                <button
                                    key={day.toString()}
                                    onClick={() => { setSelectedDate(day); setIsScheduling(true); }}
                                    className={`aspect-square rounded-2xl flex flex-col items-center justify-center relative font-sans text-sm transition-all duration-300
                                        ${isSelected ? 'bg-moss text-enamel shadow-lg shadow-moss/20 scale-105 z-10' : 'hover:bg-carbon/5 text-carbon border border-transparent'}
                                        ${isTodaysDate && !isSelected ? 'border-moss/30 text-moss font-bold' : ''}
                                    `}
                                >
                                    <span>{format(day, 'd')}</span>
                                    {hasRecalls && <div className={`absolute bottom-2 w-1 h-1 rounded-full ${isSelected ? 'bg-enamel' : 'bg-clay'}`}></div>}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Day Details / Form */}
                <div className="flex flex-col gap-6 overflow-y-auto pr-2">
                    {isScheduling ? (
                        <div className="bg-enamel rounded-[2rem] p-8 animate-pop-in">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h3 className="font-serif italic text-3xl text-carbon">New Appointment</h3>
                                    <p className="font-mono text-[10px] text-carbon/40 uppercase tracking-widest mt-1">{format(selectedDate, 'EEEE, MMM dd')}</p>
                                </div>
                                <button onClick={() => setIsScheduling(false)} className="text-carbon/30 hover:text-clay transition-colors">
                                    <Plus className="w-6 h-6 rotate-45" />
                                </button>
                            </div>

                            <form onSubmit={handleScheduleRecall} className="space-y-6">
                                <div className="relative">
                                    <label className="block font-sans text-[10px] uppercase text-carbon/40 tracking-widest mb-2">Patient Search</label>
                                    <input
                                        type="text"
                                        placeholder="Name or Phone..."
                                        className="w-full bg-white border border-carbon/5 rounded-2xl py-4 px-4 font-sans text-sm focus:outline-none focus:border-sterile"
                                        value={patientSearch}
                                        onChange={e => {
                                            setPatientSearch(e.target.value);
                                            setSelectedPatient(null);
                                        }}
                                    />
                                    {filteredPatients.length > 0 && !selectedPatient && (
                                        <div className="absolute top-full left-0 right-0 bg-white border border-carbon/5 shadow-2xl rounded-2xl mt-2 z-50 overflow-hidden">
                                            {filteredPatients.map(p => (
                                                <div
                                                    key={p.id}
                                                    onClick={() => { setSelectedPatient(p); setPatientSearch(p.name); }}
                                                    className="p-4 hover:bg-enamel cursor-pointer font-sans text-sm flex justify-between items-center"
                                                >
                                                    <span className="font-medium">{p.name}</span>
                                                    <span className="font-mono text-xs text-carbon/40">{p.phone}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {selectedPatient && (
                                    <div className="bg-moss text-enamel px-4 py-3 rounded-xl font-mono text-[10px] flex justify-between items-center uppercase tracking-widest">
                                        Active: {selectedPatient.name}
                                    </div>
                                )}

                                <div>
                                    <label className="block font-sans text-[10px] uppercase text-carbon/40 tracking-widest mb-2">Reason for Visit</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g. Scaling, Post-Op Review"
                                        className="w-full bg-white border border-carbon/5 rounded-2xl py-4 px-4 font-sans text-sm focus:outline-none focus:border-sterile"
                                        value={recallReason}
                                        onChange={e => setRecallReason(e.target.value)}
                                    />
                                </div>

                                <button type="submit" className="w-full bg-sterile text-white py-4 rounded-2xl font-mono text-xs uppercase tracking-widest hover:bg-carbon transition-colors shadow-lg shadow-sterile/10">
                                    Finalize Entry
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center bg-white rounded-[2rem] border border-carbon/5 border-dashed p-12 text-center">
                            <CalendarIcon className="w-12 h-12 text-carbon/10 mb-6" />
                            <h3 className="font-serif italic text-2xl text-carbon mb-2">Select a date</h3>
                            <p className="font-sans text-sm text-carbon/40">Select a grid cell to schedule or manage recalls.</p>
                        </div>
                    )}

                    {recallsForSelectedDay.length > 0 && (
                        <div className="space-y-3">
                            <h4 className="font-mono text-[10px] uppercase text-carbon/40 tracking-widest ml-4">Engagements ({recallsForSelectedDay.length})</h4>
                            {recallsForSelectedDay.map(r => {
                                const p = allPatients.find(pat => pat.id === r.patientId);
                                return (
                                    <div key={r.id} className="flex items-center justify-between p-5 bg-white rounded-[1.5rem] border border-carbon/5 shadow-sm">
                                        <div>
                                            <span className="font-sans text-sm font-semibold block text-carbon">{p?.name || 'Unknown User'}</span>
                                            <span className="font-mono text-[10px] text-carbon/40 uppercase tracking-wider">{r.reason}</span>
                                        </div>
                                        <button onClick={() => toggleRecallStatus(r.id, r.status)} className={`p-3 rounded-full transition-all ${r.status === 'Done' ? 'text-moss bg-moss/10' : 'text-carbon/20 bg-enamel hover:text-clay'}`}>
                                            {r.status === 'Done' ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Recall;
