import React, { useState, useCallback, useRef, useEffect } from "react";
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
import { X, Loader2, Send } from "lucide-react";

import Sidebar from "./Sidebar";
import StartNode from "./StartNode";
import LLMNode from "./LLMNode";
import RespondNode from "./RespondNode";

// TypewriterText (giữ nguyên)
const TypewriterText = ({ text }: { text: string }) => {
  const [displayedText, setDisplayedText] = useState("");
  useEffect(() => {
    setDisplayedText("");
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayedText((prev) => prev + text.charAt(i));
        i++;
      } else clearInterval(interval);
    }, 15);
    return () => clearInterval(interval);
  }, [text]);
  return <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{displayedText}</p>;
};

const nodeTypes = { start: StartNode, llm: LLMNode, respond: RespondNode };

const initialNodes: Node[] = [
  { id: "node_start", type: "start", position: { x: 50, y: 150 }, data: { label: "Input" } },
  { id: "node_llm", type: "llm", position: { x: 300, y: 120 }, data: { model: "llama3", systemPrompt: "", userPrompt: "" } },
  { id: "node_end", type: "respond", position: { x: 600, y: 150 }, data: { label: "Output" } },
];

const initialEdges = [
  { id: "e1-2", source: "node_start", target: "node_llm", animated: true },
  { id: "e2-3", source: "node_llm", target: "node_end", animated: true },
];

function WorkflowContent() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [userPrompt, setUserPrompt] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const activeNode = nodes.find(n => n.id === selectedNodeId);

  const handleRunWorkflow = async () => {
    if (!userPrompt.trim() || nodes.length === 0) return;
    setIsLoading(true);
    setAiResponse("");

    try {
      const response = await fetch("http://localhost:4000/create-and-run", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ nodes, message: userPrompt }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Backend error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      
      // Dùng trực tiếp output (đã đúng UTF-8 từ backend)
      const output = data.output || "Không nhận được phản hồi từ AI";
      console.log("Raw output từ backend (frontend):", output); // Log để kiểm tra

      setAiResponse(output);
    } catch (error) {
      console.error("Lỗi khi gọi API:", error);
      setAiResponse("Lỗi kết nối hoặc xử lý phản hồi từ AI. Vui lòng kiểm tra console.");
    } finally {
      setIsLoading(false);
    }
  };

  const onConnect: OnConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.type === "llm") {
      setSelectedNodeId(node.id);
      setSystemPrompt(node.data?.systemPrompt || "");
      setUserPrompt(node.data?.userPrompt || "");
    }
  }, []);

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', background: '#0b0e14', overflow: 'hidden' }}>
      <Sidebar />
      <div ref={reactFlowWrapper} style={{ flex: 1, position: 'relative', height: '100%' }}>
        <Panel position="top-right" style={{ marginRight: selectedNodeId ? '420px' : '20px', transition: 'margin 0.3s' }}>
          <button 
            onClick={handleRunWorkflow} 
            disabled={isLoading || !userPrompt.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isLoading ? <Loader2 className="animate-spin" size={18}/> : <Send size={18} />}
            Send to AI
          </button>
        </Panel>

        <ReactFlow
          nodes={nodes} 
          edges={edges} 
          onNodesChange={onNodesChange} 
          onEdgesChange={onEdgesChange}
          onConnect={onConnect} 
          onInit={setReactFlowInstance} 
          onNodeClick={onNodeClick}
          onPaneClick={() => setSelectedNodeId(null)} 
          nodeTypes={nodeTypes} 
          fitView
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#1e293b" />
          <Controls />
        </ReactFlow>

        {activeNode && (
          <div style={{ 
            position: 'absolute', 
            top: '16px', 
            right: '16px', 
            bottom: '16px', 
            width: '400px', 
            backgroundColor: '#1e293b', 
            borderRadius: '24px', 
            zIndex: 1000, 
            display: 'flex', 
            flexDirection: 'column', 
            boxShadow: '-10px 0 30px rgba(0,0,0,0.6)',
            border: '1px solid #334155'
          }}>
            <div className="p-5 border-b border-slate-700 flex justify-between items-center text-slate-100 font-bold">
              <span>Node Configuration</span>
              <button onClick={() => setSelectedNodeId(null)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <textarea 
                className="w-full h-24 bg-slate-900 border border-slate-700 rounded-2xl p-4 text-sm outline-none text-slate-100 placeholder:text-slate-500 resize-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 shadow-inner transition-all"
                value={systemPrompt} 
                onChange={(e) => setSystemPrompt(e.target.value)} 
                placeholder="System Persona (ví dụ: Bạn là nhà văn lãng mạn, lập trình viên Python...)" 
              />

              <textarea 
                className="w-full h-32 bg-slate-900 border border-slate-700 rounded-2xl p-4 text-sm outline-none text-slate-100 placeholder:text-slate-500 resize-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 shadow-inner transition-all"
                value={userPrompt} 
                onChange={(e) => setUserPrompt(e.target.value)} 
                placeholder="Nhập câu hỏi hoặc nội dung bạn muốn AI trả lời..." 
              />

              <button 
                onClick={handleRunWorkflow} 
                disabled={isLoading || !userPrompt.trim()}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isLoading ? <Loader2 className="animate-spin" size={18}/> : <Send size={18} />}
                Send to AI
              </button>

              {aiResponse && (
                <div className="mt-4 p-5 bg-indigo-950/50 border border-indigo-800/50 rounded-2xl text-slate-200">
                  <TypewriterText text={aiResponse} />
                </div>
              )}
            </div>
            <div className="p-6 border-t border-slate-700 bg-slate-800/50 rounded-b-[24px]">
              <button 
                onClick={() => {
                  setNodes(nds => nds.map(n => 
                    n.id === selectedNodeId 
                      ? { ...n, data: { ...n.data, systemPrompt, userPrompt } } 
                      : n
                  ));
                  setSelectedNodeId(null);
                }} 
                className="w-full bg-slate-700 hover:bg-slate-600 text-white py-4 rounded-2xl font-bold transition-all"
              >
                Save Settings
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
      <ReactFlowProvider><WorkflowContent /></ReactFlowProvider>
    </div>
  );
}