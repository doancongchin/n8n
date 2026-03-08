import { Handle, Position, NodeProps } from "reactflow";
import { Bot } from "lucide-react";

// Định nghĩa cấu trúc dữ liệu cho Node
interface LLMNodeData {
  model?: string;
  systemPrompt?: string;
  userPrompt?: string;
  label?: string;
}

export default function LLMNode({ data, selected }: NodeProps<LLMNodeData>) {
  return (
    <div className={`px-4 py-3 bg-white border-2 rounded-xl shadow-lg min-w-[180px] transition-all ${
      selected ? 'border-blue-500 ring-4 ring-blue-100' : 'border-slate-200'
    }`}>
      <div className="flex items-center gap-2 mb-2">
        <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600">
          <Bot size={18} />
        </div>
        <strong className="text-slate-700 text-sm">LLM</strong>
      </div>
      
      <div className="bg-slate-50 border border-slate-100 rounded-lg p-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center text-[8px] text-white">G</div>
          {/* Bây giờ TypeScript đã hiểu 'model' tồn tại trong 'data' */}
          <span className="text-[10px] font-medium text-slate-500">{data.model || "gpt-4.1-mini"}</span>
        </div>
      </div>

      <Handle type="target" position={Position.Left} className="w-3 h-3 !bg-slate-400 border-2 border-white" />
      <Handle type="source" position={Position.Right} className="w-3 h-3 !bg-blue-500 border-2 border-white" />
    </div>
  );
}