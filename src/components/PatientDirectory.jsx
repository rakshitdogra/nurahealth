import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, dbService } from '../db';
import { Plus, Search, ChevronRight, AlertCircle } from 'lucide-react';
import PatientProfile from './PatientProfile';

const PatientDirectory = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    const [selectedPatientId, setSelectedPatientId] = useState(null);

    const [formData, setFormData] = useState({
        name: '', age: '', gender: 'Other', phone: '', address: ''
    });

    const patients = useLiveQuery(() =>
        db.patients
            .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.phone.includes(searchTerm))
            .reverse()
            .sortBy('updatedAt')
    ) || [];

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        try {
            await dbService.addPatient({
                ...formData,
                age: Number(formData.age),
            });
            setIsAdding(false);
            setFormData({ name: '', age: '', gender: 'Other', phone: '', address: '' });
        } catch (err) {
            alert("Error adding patient. Ensure phone doesn't conflict.");
        }
    };

    if (selectedPatientId) {
        return <PatientProfile patientId={selectedPatientId} onBack={() => setSelectedPatientId(null)} />;
    }

    return (
        <div className="w-full flex-col flex h-full animate-pop-in">

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 md:mb-10 gap-4">
                <div>
                    <h2 className="font-serif italic text-4xl text-carbon mb-2">Patient Directory</h2>
                    <p className="font-sans text-sm text-carbon/50">Total Records: {patients.length}</p>
                </div>

                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="flex items-center gap-2 bg-moss text-enamel px-6 py-3 rounded-full font-mono text-xs uppercase tracking-widest hover:bg-carbon transition-colors shadow-lg shadow-moss/20 w-full md:w-auto justify-center md:justify-start"
                >
                    <Plus className="w-4 h-4" />
                    <span>New Patient</span>
                </button>
            </div>

            {isAdding && (
                <div className="mb-10 bg-white p-6 rounded-3xl border border-carbon/5 shadow-sm animate-pop-in">
                    <h3 className="font-outfit text-xl mb-4 text-sterile">Initialize Record</h3>
                    <form onSubmit={handleAddSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <input required type="text" placeholder="Full Name" className="border-b border-carbon/20 py-2 bg-transparent focus:outline-none focus:border-moss font-sans text-sm" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                        <input required type="number" placeholder="Age" className="border-b border-carbon/20 py-2 bg-transparent focus:outline-none focus:border-moss font-sans text-sm" value={formData.age} onChange={e => setFormData({ ...formData, age: e.target.value })} />
                        <select className="border-b border-carbon/20 py-2 bg-transparent focus:outline-none focus:border-moss font-sans text-sm" value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })}>
                            <option>Male</option><option>Female</option><option>Other</option>
                        </select>
                        <input required type="tel" placeholder="Phone (Unique)" className="border-b border-carbon/20 py-2 bg-transparent focus:outline-none focus:border-moss font-sans text-sm" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                        <input required type="text" placeholder="Address" className="md:col-span-2 border-b border-carbon/20 py-2 bg-transparent focus:outline-none focus:border-moss font-sans text-sm" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
                        <div className="md:col-span-3 flex justify-end">
                            <button type="submit" className="bg-sterile text-white px-8 py-2 rounded-full font-mono text-xs uppercase tracking-wide">Save Record</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="flex-1 bg-white rounded-3xl border border-carbon/5 shadow-sm overflow-hidden flex flex-col">
                <div className="p-4 border-b border-carbon/5 bg-carbon/5 flex items-center gap-3">
                    <Search className="w-5 h-5 text-carbon/40" />
                    <input
                        type="text"
                        placeholder="Search by name or phone..."
                        className="bg-transparent border-none focus:outline-none font-sans w-full text-sm"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex-1 overflow-y-auto p-2">
                    {patients.map(p => (
                        <div
                            key={p.id}
                            onClick={() => setSelectedPatientId(p.id)}
                            className="flex items-center justify-between p-4 hover:bg-enamel rounded-2xl cursor-pointer group transition-colors mb-1"
                        >
                            <div>
                                <h4 className="font-outfit text-lg font-medium text-carbon group-hover:text-sterile transition-colors">{p.name}</h4>
                                <div className="flex gap-4 font-sans text-xs text-carbon/50 mt-1">
                                    <span>{p.phone}</span>
                                    <span>•</span>
                                    <span>{p.age} yrs</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-6">
                                {p.totalOutstanding > 0 && (
                                    <div className="flex items-center gap-2 text-clay">
                                        <AlertCircle className="w-4 h-4" />
                                        <span className="font-mono text-sm">${p.totalOutstanding.toLocaleString()}</span>
                                    </div>
                                )}
                                <div className="w-10 h-10 rounded-full bg-carbon/5 flex items-center justify-center group-hover:bg-moss group-hover:text-white transition-colors">
                                    <ChevronRight className="w-5 h-5" />
                                </div>
                            </div>
                        </div>
                    ))}

                    {patients.length === 0 && (
                        <div className="h-full flex items-center justify-center font-serif text-carbon/40 italic text-xl">
                            No matching records found.
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
};

export default PatientDirectory;
