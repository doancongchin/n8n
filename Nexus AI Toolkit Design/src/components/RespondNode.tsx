import { Handle, Position } from "reactflow";
import { LogOut } from "lucide-react";

export default function RespondNode() {
  return (
    <div className="px-4 py-3 bg-white border-2 border-slate-200 rounded-xl shadow-sm min-w-[150px]">
      <div className="flex items-center gap-2 mb-1">
        <div className="p-1.5 bg-pink-100 rounded-lg text-pink-600">
          <LogOut size={16} />
        </div>
        <strong className="text-slate-700 text-sm">End</strong>
      </div>
      <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
        Respond to Webhook
      </div>
      <Handle type="target" position={Position.Left} className="w-2 h-2 !bg-slate-400" />
    </div>
  );
}