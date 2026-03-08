import React, { useState } from 'react';
import { Mic, MessageSquare, Workflow, FileText, Zap } from 'lucide-react';
import RTITPanel from './components/RTITPanel';
import WorkflowBuilder from './components/WorkflowBuilder';

type TabType = 'rtit' | 'chatbot' | 'workflow' | 'document';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('rtit');

  const tabs = [
    { id: 'rtit' as TabType, label: 'Interview Translation', icon: Mic },
    { id: 'chatbot' as TabType, label: 'AI Chatbot', icon: MessageSquare },
    { id: 'workflow' as TabType, label: 'Workflow Automation', icon: Workflow },
    { id: 'document' as TabType, label: 'Document Analyzer', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:w-72 lg:flex lg:flex-col bg-slate-900 border-r border-slate-800">
        <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-800">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-slate-100">Nexus AI Toolkit</h1>
            <p className="text-xs text-slate-400">Professional AI Suite</p>
          </div>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/20'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-slate-800">
          <div className="px-4 py-3 bg-slate-800/50 rounded-lg">
            <p className="text-xs text-slate-400 mb-1">System Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-slate-300">All Services Online</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between px-4 py-4 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-sm">Nexus AI Toolkit</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="lg:ml-72 min-h-screen pb-20 lg:pb-0">
        <div className="p-4 lg:p-8">
          {activeTab === 'rtit' && <RTITPanel />}
          {activeTab === 'workflow' && <WorkflowBuilder />}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 px-2 py-2">
        <div className="flex items-center justify-around">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                  isActive
                    ? 'text-blue-400'
                    : 'text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs truncate max-w-[60px]">{tab.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
