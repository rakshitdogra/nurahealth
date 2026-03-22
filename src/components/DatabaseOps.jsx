import React, { useState } from 'react';
import { db } from '../db';
import { Shield, Download, Upload, AlertTriangle, CheckCircle2 } from 'lucide-react';

const DatabaseOps = () => {
    const [status, setStatus] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const handleExport = async () => {
        setIsProcessing(true);
        setStatus('Generating Clinical Snapshot...');
        try {
            const patients = await db.patients.toArray();
            const treatments = await db.treatments.toArray();
            const visits = await db.visits.toArray();
            const recalls = await db.recalls.toArray();
            const users = await db.users.toArray();

            const data = {
                version: 1,
                timestamp: new Date().toISOString(),
                payload: { patients, treatments, visits, recalls, users }
            };

            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `nura_clinical_backup_${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            setStatus('Export Complete. Data successfully serialized.');
        } catch (err) {
            setStatus('Export Failed: ' + err.message);
        }
        setIsProcessing(false);
    };

    const handleImport = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsProcessing(true);
        setStatus('Initializing Atomic Restore...');
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const data = JSON.parse(event.target.result);
                if (!data.payload) throw new Error("Invalid Clinical Payload");

                // Clear and Restore
                await db.transaction('rw', db.patients, db.treatments, db.visits, db.recalls, db.users, async () => {
                    await db.patients.clear();
                    await db.treatments.clear();
                    await db.visits.clear();
                    await db.recalls.clear();
                    await db.users.clear();

                    await db.patients.bulkAdd(data.payload.patients || []);
                    await db.treatments.bulkAdd(data.payload.treatments || []);
                    await db.visits.bulkAdd(data.payload.visits || []);
                    await db.recalls.bulkAdd(data.payload.recalls || []);
                    await db.users.bulkAdd(data.payload.users || []);
                });

                setStatus('Restore Successful. Page will reload to synchronize state.');
                setTimeout(() => window.location.reload(), 2000);
            } catch (err) {
                setStatus('Restore Blocked: ' + err.message);
            }
            setIsProcessing(false);
        };
        reader.readAsText(file);
    };

    return (
        <div className="w-full h-full flex flex-col animate-pop-in">
            <div className="mb-10">
                <h2 className="font-serif italic text-4xl text-carbon mb-2">Database Authority</h2>
                <p className="font-sans text-sm text-carbon/50 uppercase tracking-widest">Clinical Data Governance & Recovery</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Export Card */}
                <div className="bg-white rounded-[2rem] p-8 border border-carbon/5 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="w-12 h-12 bg-moss/10 rounded-2xl flex items-center justify-center text-moss mb-6">
                            <Download className="w-6 h-6" />
                        </div>
                        <h3 className="font-outfit text-xl mb-4 text-carbon">Secure Export</h3>
                        <p className="font-sans text-sm text-carbon/50 leading-relaxed mb-8">
                            Generates a localized JSON snapshot of the entire clinical database, including patient records,
                            financial ledgers, and authentication keys.
                        </p>
                    </div>
                    <button
                        onClick={handleExport}
                        disabled={isProcessing}
                        className="bg-moss text-enamel py-4 rounded-2xl font-mono text-xs uppercase tracking-widest hover:bg-carbon transition-colors flex items-center justify-center gap-3"
                    >
                        {isProcessing ? 'Processing...' : 'Generate Backup'}
                    </button>
                </div>

                {/* Import Card */}
                <div className="bg-white rounded-[2rem] p-8 border border-carbon/5 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="w-12 h-12 bg-clay/10 rounded-2xl flex items-center justify-center text-clay mb-6">
                            <Upload className="w-6 h-6" />
                        </div>
                        <h3 className="font-outfit text-xl mb-4 text-carbon">Atomic Restore</h3>
                        <p className="font-sans text-sm text-carbon/50 leading-relaxed mb-8">
                            <span className="text-clay font-medium block mb-2 flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4" /> CAUTION
                            </span>
                            This operation will overwrite the active local database with the contents of the provided backup file.
                            This action is irreversible.
                        </p>
                    </div>
                    <div className="relative">
                        <input
                            type="file"
                            accept=".json"
                            onChange={handleImport}
                            disabled={isProcessing}
                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                        />
                        <div className="bg-carbon text-enamel py-4 rounded-2xl font-mono text-xs uppercase tracking-widest text-center flex items-center justify-center gap-3">
                            {isProcessing ? 'Restoring...' : 'Initialize Restore'}
                        </div>
                    </div>
                </div>
            </div>

            {status && (
                <div className="mt-8 p-6 bg-white border border-carbon/5 rounded-2xl flex items-center gap-4 animate-pop-in">
                    <CheckCircle2 className="w-5 h-5 text-moss" />
                    <span className="font-sans text-sm text-carbon/60 font-medium">{status}</span>
                </div>
            )}
        </div>
    );
};

export default DatabaseOps;
