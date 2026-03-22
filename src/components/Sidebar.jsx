import React from 'react';
import {
    LayoutDashboard,
    Users,
    Clock,
    Database,
    Activity,
    Home,
    MessageSquare,
    UserCog,
    LogOut
} from 'lucide-react';
import clsx from 'clsx';

const Sidebar = ({ currentModule, setCurrentModule, user, onLogout }) => {
    const navItems = [
        { id: 'home', label: 'Home', icon: Home },
        { id: 'analytics', label: 'Data Insights', icon: LayoutDashboard },
        { id: 'patients', label: 'Clinical Ledger', icon: Users },
        { id: 'recall', label: 'Recall Grid', icon: Clock },
        { id: 'outreach', label: 'Outreach', icon: MessageSquare },
        ...(user?.role === 'admin' ? [{ id: 'users', label: 'Personnel', icon: UserCog }] : []),
        { id: 'database', label: 'Settings', icon: Database },
    ];

    return (
        <div className="w-full md:w-72 h-auto md:h-full bg-enamel border-t md:border-t-0 md:border-r border-carbon/10 flex flex-row md:flex-col justify-between items-center md:items-stretch py-3 px-2 md:py-10 md:px-6 md:rounded-l-[2rem] fixed md:relative bottom-0 left-0 right-0 z-50">

            <div className="hidden md:block">
                <div className="flex items-center gap-3 mb-12 pl-2">
                    <div className="w-8 h-8 bg-moss rounded-lg flex items-center justify-center text-enamel">
                        <Activity className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="font-outfit font-semibold text-lg leading-none tracking-tight">Nura Dental</h1>
                        <span className="font-mono text-[10px] text-carbon/40 uppercase tracking-widest leading-none">OS v1.0</span>
                    </div>
                </div>
            </div>

            <nav className="flex flex-row md:flex-col gap-1 md:gap-2 w-full justify-around md:justify-start overflow-x-auto md:overflow-x-visible no-scrollbar">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentModule === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setCurrentModule(item.id)}
                            className={clsx(
                                "flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-4 p-2 md:px-4 md:py-3 rounded-2xl md:rounded-full transition-all duration-300 md:w-full font-sans text-[10px] md:text-sm font-medium flex-1 md:flex-none min-w-[64px] md:min-w-0 border border-transparent",
                                isActive
                                    ? "text-moss md:bg-moss md:text-enamel shadow-none md:shadow-lg md:shadow-moss/20"
                                    : "text-carbon/50 hover:bg-carbon/5 hover:text-carbon"
                            )}
                        >
                            <Icon className={clsx("w-5 h-5 flex-shrink-0", isActive ? "text-moss md:text-enamel" : "text-carbon/50")} />
                            <span className="truncate hidden md:inline">{item.label}</span>
                        </button>
                    );
                })}
            </nav>

            <div className="hidden md:flex flex-col gap-6 mt-auto">
                <div className="pl-4 py-4 border-t border-carbon/5 flex flex-col gap-1">
                    <span className="font-mono text-[9px] text-carbon/30 uppercase tracking-[0.2em]">Secure Session</span>
                    <div className="flex items-center justify-between group">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-moss animate-pulse"></div>
                            <span className="font-sans text-xs text-carbon font-medium uppercase tracking-wider">{user?.username}</span>
                        </div>
                        <button
                            onClick={onLogout}
                            className="p-2 text-carbon/20 hover:text-clay transition-colors"
                            title="Terminate Session"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default Sidebar;
