import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, dbService } from '../db';
import { MessageSquare, Phone, Calendar as CalendarIcon, Send, Save, Trash2, PlusCircle, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

const Outreach = () => {
    const [recallText, setRecallText] = useState("Hello [Name], this is a reminder from Nura Dental OS regarding your clinical appointment.");
    const [templateName, setTemplateName] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    const patientsWithBalance = useLiveQuery(() =>
        db.patients.filter(p => p.totalOutstanding > 0).toArray()
    ) || [];

    const templates = useLiveQuery(() => dbService.getTemplates()) || [];

    useEffect(() => {
        dbService.seedTemplates();
    }, []);

    const injectVariables = (text, patient) => {
        return text
            .replace(/\[Name\]/g, patient.name)
            .replace(/\[Balance\]/g, patient.totalOutstanding.toLocaleString())
            .replace(/\[Phone\]/g, patient.phone)
            .replace(/\[LastVisit\]/g, patient.lastVisitDate ? format(new Date(patient.lastVisitDate), 'MMM dd, yyyy') : 'N/A');
    };

    const handleWhatsapp = (patient) => {
        const customText = injectVariables(recallText, patient);
        const encoded = encodeURIComponent(customText);
        const cleanPhone = patient.phone.replace(/[^0-9]/g, '');
        window.open(`https://wa.me/${cleanPhone}?text=${encoded}`, '_blank');
    };

    const handleSaveTemplate = async (e) => {
        e.preventDefault();
        if (!templateName) return;
        setIsSaving(true);
        await dbService.addTemplate(templateName, recallText);
        setTemplateName('');
        setIsSaving(false);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
    };

    const handleDeleteTemplate = async (id) => {
        if (confirm("Are you sure you want to delete this template?")) {
            await dbService.deleteTemplate(id);
        }
    };

    const selectTemplate = (content) => {
        setRecallText(content);
    };

    const variables = [
        { key: '[Name]', desc: 'Patient Name' },
        { key: '[Balance]', desc: 'Outstanding Sum' },
        { key: '[Phone]', desc: 'Contact Number' },
        { key: '[LastVisit]', desc: 'Last Encounter Date' },
    ];

    return (
        <div className="w-full flex-col flex h-full animate-pop-in">
            <div className="mb-6 md:mb-10">
                <h2 className="font-serif italic text-4xl text-carbon mb-2">Outreach & Collections</h2>
                <p className="font-sans text-sm text-carbon/50 uppercase tracking-widest">Global Communication Gateway</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 h-full min-h-0">

                {/* Template Engine */}
                <div className="flex flex-col gap-6">
                    <div className="bg-white rounded-[2rem] p-8 border border-carbon/5 shadow-sm flex flex-col h-fit">
                        <h3 className="font-outfit text-xl mb-4 text-sterile flex items-center gap-3">
                            <MessageSquare className="w-5 h-5" /> Communication Template
                        </h3>

                        <div className="flex flex-wrap gap-2 mb-6">
                            {variables.map(v => (
                                <button
                                    key={v.key}
                                    onClick={() => setRecallText(prev => prev + ' ' + v.key)}
                                    className="px-2 py-1 bg-carbon/5 hover:bg-carbon/10 rounded-lg text-[10px] font-mono text-carbon/60 transition-colors"
                                    title={v.desc}
                                >
                                    {v.key}
                                </button>
                            ))}
                        </div>

                        <textarea
                            className="w-full h-48 bg-enamel border border-carbon/10 rounded-2xl p-4 font-mono text-sm leading-relaxed focus:outline-none focus:border-sterile resize-none mb-6"
                            value={recallText}
                            onChange={(e) => setRecallText(e.target.value)}
                        ></textarea>

                        <form onSubmit={handleSaveTemplate} className="space-y-4 pt-4 border-t border-carbon/5">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Template Name..."
                                    className="flex-1 bg-enamel border border-carbon/10 rounded-xl px-3 py-2 font-sans text-xs focus:outline-none focus:border-sterile"
                                    value={templateName}
                                    onChange={(e) => setTemplateName(e.target.value)}
                                />
                                <button
                                    type="submit"
                                    disabled={isSaving || !templateName}
                                    className={`p-2 rounded-xl transition-all ${saveSuccess ? 'bg-moss text-enamel' : 'bg-sterile text-white hover:bg-carbon'}`}
                                >
                                    {saveSuccess ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="bg-white rounded-[2rem] p-6 border border-carbon/5 shadow-sm overflow-hidden flex-1 h-fit">
                        <h3 className="font-outfit text-sm font-medium mb-4 text-carbon/40 flex items-center gap-2">
                            <PlusCircle className="w-4 h-4" /> Library
                        </h3>
                        <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                            {templates.map(t => (
                                <div key={t.id} className="group flex items-center justify-between p-3 bg-enamel/50 rounded-xl hover:bg-enamel transition-colors border border-transparent hover:border-carbon/5">
                                    <button
                                        onClick={() => selectTemplate(t.content)}
                                        className="flex-1 text-left"
                                    >
                                        <div className="font-sans text-xs font-semibold text-carbon">{t.name}</div>
                                        <div className="font-sans text-[10px] text-carbon/40 line-clamp-1">{t.content}</div>
                                    </button>
                                    <button
                                        onClick={() => handleDeleteTemplate(t.id)}
                                        className="p-1.5 opacity-0 group-hover:opacity-100 text-carbon/20 hover:text-clay transition-all"
                                    >
                                        <Trash2 className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                            {templates.length === 0 && (
                                <div className="text-center py-4 font-serif italic text-xs text-carbon/30">No saved templates.</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Collections List */}
                <div className="lg:col-span-2 bg-white rounded-[2rem] p-2 border border-carbon/5 shadow-sm overflow-hidden flex flex-col h-full">
                    <div className="p-6 border-b border-carbon/5 flex items-center justify-between">
                        <h3 className="font-outfit text-xl text-carbon">Active Clinical Balances</h3>
                        <span className="font-mono text-xs bg-clay/10 text-clay px-3 py-1 rounded-full uppercase tracking-widest">
                            {patientsWithBalance.length} Accounts
                        </span>
                    </div>

                    <div className="overflow-y-auto p-4 space-y-3 flex-1 h-full">
                        {patientsWithBalance.map(p => (
                            <div key={p.id} className="flex items-center justify-between p-5 bg-enamel/50 rounded-[1.5rem] border border-carbon/5 group transition-all hover:bg-enamel hover:shadow-sm">
                                <div className="flex items-center gap-5">
                                    <div className="w-12 h-12 rounded-full bg-sterile/10 flex items-center justify-center text-sterile">
                                        <Phone className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-sans font-semibold text-carbon text-base">{p.name}</h4>
                                        <span className="font-mono text-xs text-carbon/40">{p.phone}</span>
                                    </div>
                                </div>

                                <div className="flex flex-col md:flex-row items-end md:items-center gap-8">
                                    <div className="text-right">
                                        <span className="font-mono text-xl text-clay block font-semibold">${p.totalOutstanding.toLocaleString()}</span>
                                        <span className="font-sans text-[10px] uppercase text-carbon/40 tracking-widest">Outstanding Balance</span>
                                    </div>

                                    <button
                                        onClick={() => handleWhatsapp(p)}
                                        className="bg-moss text-white px-8 py-3 rounded-full font-mono text-xs uppercase tracking-widest hover:bg-carbon transition-all shadow-lg shadow-moss/10 w-full md:w-auto text-center"
                                    >
                                        Initiate Contact
                                    </button>
                                </div>
                            </div>
                        ))}

                        {patientsWithBalance.length === 0 && (
                            <div className="w-full h-full flex flex-col items-center justify-center text-carbon/30 py-20">
                                <CalendarIcon className="w-16 h-16 mb-6 opacity-50" />
                                <span className="font-serif italic text-xl">All ledgers are equilibrated.</span>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Outreach;
