import { Bot, Globe, Terminal, Repeat, GitBranch, Search, Code } from "lucide-react";

export default function Sidebar() {
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  const nodes = [
    { type: 'llm', label: 'LLM', icon: <Bot size={18} />, color: 'bg-blue-50 text-blue-600' },
    { type: 'agent', label: 'Agent', icon: <Terminal size={18} />, color: 'bg-purple-50 text-purple-600' },
    { type: 'browser', label: 'Browser', icon: <Globe size={18} />, color: 'bg-orange-50 text-orange-600' },
    { type: 'connector', label: 'Connector', icon: <GitBranch size={18} />, color: 'bg-emerald-50 text-emerald-600' },
    { type: 'loop', label: 'Loop', icon: <Repeat size={18} />, color: 'bg-indigo-50 text-indigo-600' },
  ];

  return (
    <div className="w-72 bg-white border-r border-slate-200 p-6 flex flex-col h-full shadow-sm">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">W</div>
        <h2 className="font-bold text-slate-800 tracking-tight">Workflow Nodes</h2>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
        <input className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 pr-4 text-xs outline-none focus:ring-1 focus:ring-blue-500" placeholder="Search nodes..." />
      </div>

      <div className="space-y-2 flex-1 overflow-y-auto pr-2">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Core Nodes</p>
        {nodes.map((node) => (
          <div 
            key={node.type}
            draggable 
            onDragStart={(e) => onDragStart(e, node.type)}
            className="group flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl cursor-grab hover:border-blue-400 hover:shadow-md transition-all duration-200"
          >
            <div className={`p-2 rounded-lg transition-colors ${node.color}`}>
              {node.icon}
            </div>
            <span className="text-xs font-semibold text-slate-600">{node.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}