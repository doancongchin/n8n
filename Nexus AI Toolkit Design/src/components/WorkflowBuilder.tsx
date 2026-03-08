import React, { useState, useCallback, useRef } from "react";
import ReactFlow, { 
  Background, 
  Controls, 
  useNodesState, 
  useEdgesState, 
  addEdge, 
  Node, 
  BackgroundVariant,
  ReactFlowProvider,
  OnConnect,
  Panel
} from "reactflow";
import "reactflow/dist/style.css";
import { X, MessageSquare, Cpu, Save, Send, Loader2, Play, CheckCircle, Sparkles } from "lucide-react";

import Sidebar from "./Sidebar";
import StartNode from "./StartNode";
import LLMNode from "./LLMNode";
import RespondNode from "./RespondNode";

// Định nghĩa Interface để tránh lỗi Property 'userPrompt'
interface LLMNodeData {
  model?: string;
  systemPrompt?: string;
  userPrompt?: string;
}

const nodeTypes = { start: StartNode, llm: LLMNode, respond: RespondNode };

function WorkflowContent() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([
    { id: "start", type: "start", position: { x: 150, y: 250 }, data: {}, deletable: false },
    { id: "end", type: "respond", position: { x: 850, y: 250 }, data: {}, deletable: false },
  ]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [userPrompt, setUserPrompt] = useState("");
  
  const [aiResponse, setAiResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const activeNode = nodes.find(n => n.id === selectedNodeId);

  // 🔥 HÀM XỬ LÝ CHẠY WORKFLOW & FIX LỖI HIỂN THỊ
  const handleRunWorkflow = async () => {
    // Ưu tiên lấy Prompt từ Modal nếu đang mở, nếu không lấy từ Node LLM đầu tiên
    const currentMessage = userPrompt || (nodes.find(n => n.type === 'llm')?.data as LLMNodeData)?.userPrompt;
    
    if (!currentMessage) return;
    
    setIsLoading(true);
    setAiResponse(""); 

    try {
      const response = await fetch("http://localhost:4000/ask-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: currentMessage,
          systemPrompt: systemPrompt 
        }),
      });

      const data = await response.json();

      // 🛠️ LOGIC BÓC TÁCH DỮ LIỆU THỰC TẾ (Bỏ qua mã code {{...}})
      let finalContent = "";
      if (data && data.output) {
        finalContent = data.output;
      } else if (data && data.text) {
        finalContent = data.text;
      } else if (typeof data === 'string') {
        finalContent = data;
      } else {
        finalContent = JSON.stringify(data);
      }

      // Kiểm tra xem n8n có đang trả về "text thô" của Expression không
      if (finalContent.includes("{{") && finalContent.includes("$json")) {
        setAiResponse("⚠️ Cảnh báo: n8n Respond Node chưa bật chế độ Expression (Màu tím).");
      } else {
        setAiResponse(finalContent);
        // Xóa input sau khi gửi thành công theo yêu cầu
        setUserPrompt(""); 
      }

    } catch (error) {
      console.error("Lỗi:", error);
      setAiResponse("Lỗi: Không thể kết nối tới Backend (Port 4000).");
    } finally {
      setIsLoading(false);
    }
  };

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    const type = event.dataTransfer.getData("application/reactflow");
    if (!type || !reactFlowInstance) return;

    const position = reactFlowInstance.screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const newNode = {
      id: `node_${Date.now()}`,
      type,
      position,
      data: { model: "gpt-4.1-mini", systemPrompt: "", userPrompt: "" } as LLMNodeData,
    };
    setNodes((nds) => nds.concat(newNode));
  }, [reactFlowInstance, setNodes]);

  const onConnect: OnConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.type === "llm") {
      setSelectedNodeId(node.id);
      const nodeData = node.data as LLMNodeData;
      setSystemPrompt(nodeData?.systemPrompt || "");
      setUserPrompt(nodeData?.userPrompt || "");
      setAiResponse(""); 
    }
  }, []);

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', background: '#0b0e14', overflow: 'hidden' }}>
      <Sidebar />
      <div ref={reactFlowWrapper} style={{ flex: 1, position: 'relative', height: '100%' }}>
        
        {/* Thanh công cụ Run Workflow */}
        <Panel position="top-right" style={{ marginRight: selectedNodeId ? '420px' : '20px', transition: 'margin 0.3s' }}>
           <button 
             onClick={handleRunWorkflow}
             disabled={isLoading}
             className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-900/20 transition-all active:scale-95 disabled:opacity-50"
           >
             {isLoading ? <Loader2 className="animate-spin" size={18}/> : <Play size={18} fill="currentColor"/>}
             Run Workflow
           </button>
        </Panel>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onInit={setReactFlowInstance}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onNodeClick={onNodeClick}
          onPaneClick={() => setSelectedNodeId(null)}
          nodeTypes={nodeTypes}
          fitView
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#1e293b" />
          <Controls />
        </ReactFlow>

        {/* Modal Drawer */}
        {activeNode && (
          <div style={{ position: 'absolute', top: '16px', right: '16px', bottom: '16px', width: '400px', backgroundColor: 'white', borderRadius: '24px', zIndex: 1000, display: 'flex', flexDirection: 'column', boxShadow: '-10px 0 30px rgba(0,0,0,0.5)', color: '#1e293b' }}>
            <div className="p-5 border-b flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Cpu className="text-blue-600" size={20} />
                <span className="font-bold">LLM Configuration</span>
              </div>
              <button onClick={() => setSelectedNodeId(null)} className="text-slate-400 p-1 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">System Prompt</label>
                <textarea className="w-full h-24 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm outline-none focus:border-blue-500 transition-all" value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} placeholder="Persona của AI..." />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">User Prompt</label>
                <textarea className="w-full h-32 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm outline-none focus:border-blue-500 transition-all" value={userPrompt} onChange={(e) => setUserPrompt(e.target.value)} placeholder="Câu hỏi dành cho AI..." />
              </div>

              <button 
                onClick={handleRunWorkflow}
                disabled={isLoading}
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 active:scale-95 transition-all"
              >
                {isLoading ? <Loader2 className="animate-spin" size={18}/> : <Send size={18} />}
                Send to AI
              </button>

              {/* KHU VỰC HIỂN THỊ AI RESPONSE */}
              {aiResponse && (
                <div className="mt-4 p-5 bg-indigo-50 border border-indigo-100 rounded-2xl animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles size={14} className="text-indigo-500" />
                    <label className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">AI Insights</label>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {aiResponse}
                  </p>
                </div>
              )}
            </div>

            <div className="p-6 border-t bg-slate-50 rounded-b-[24px]">
              <button 
                onClick={() => {
                   setNodes((nds) => nds.map((n) => n.id === selectedNodeId ? { ...n, data: { ...n.data, systemPrompt, userPrompt } } : n));
                   setSelectedNodeId(null);
                }}
                className="w-full bg-slate-800 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-slate-900 active:scale-95 transition-all"
              >
                <Save size={18} className="inline mr-2" /> Save Configuration
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function WorkflowBuilder() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <ReactFlowProvider>
        <WorkflowContent />
      </ReactFlowProvider>
    </div>
  );
}