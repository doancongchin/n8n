import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Sinh webhookId unique cho mỗi workflow
function generateUniqueWebhookId() {
  return `chat-${crypto.randomBytes(6).toString('hex')}`;
}

const buildN8nWorkflow = (reactFlowNodes) => {
  const webhookId = generateUniqueWebhookId(); // Unique mỗi lần

  const nodes = [];
  const connections = {};
  const llmNode = reactFlowNodes.find(n => n.type === 'llm');

  if (llmNode) {
    nodes.push(
      {
        parameters: { 
          options: {},
          public: true,
          mode: "hosted"
        },
        type: "@n8n/n8n-nodes-langchain.chatTrigger",
        typeVersion: 1.4,
        id: "chat-trigger-id",
        name: "When chat message received",
        position: [0, 0],
        webhookId: webhookId  // Unique cho node này
      },
      {
        parameters: { 
          promptType: "define", 
          text: llmNode.data?.systemPrompt && llmNode.data.systemPrompt.trim() !== ''
            ? `${llmNode.data.systemPrompt.trim()}\n\n{{ $json.chatInput }}`
            : `Bạn là một trợ lý AI thông minh, hữu ích và trung thực.\n\n{{ $json.chatInput }}`
        },
        type: "@n8n/n8n-nodes-langchain.chainLlm",
        typeVersion: 1.9,
        id: "llm-chain-id",
        name: "Basic LLM Chain",
        position: [250, 0]
      },
      {
        parameters: { 
          model: "llama3:latest",
          options: {} 
        },
        type: "@n8n/n8n-nodes-langchain.lmChatOllama",
        typeVersion: 1,
        id: "ollama-id",
        name: "Ollama Chat Model",
        position: [250, 200],
        credentials: { 
          ollamaApi: { id: "uiPpnc7mhxzKc64g" } 
        }
      }
    );

    connections["When chat message received"] = { main: [[{ node: "Basic LLM Chain", type: "main", index: 0 }]] };
    connections["Ollama Chat Model"] = { ai_languageModel: [[{ node: "Basic LLM Chain", type: "ai_languageModel", index: 0 }]] };
  }

  return {
    name: `NexusAI_Chat_WF_${Date.now()}`,
    nodes,
    connections,
    settings: { executionOrder: "v1" }
  };
};

app.post("/create-and-run", async (req, res) => {
  const { nodes, message } = req.body;

  if (!message) return res.status(400).json({ error: "Thiếu message" });

  try {
    console.log("Nhận message từ frontend:", message);

    // Luôn tạo workflow mới
    console.log("Tạo workflow mới");
    const workflowBody = buildN8nWorkflow(nodes);
    console.log("Body gửi lên n8n:", JSON.stringify(workflowBody, null, 2));

    const createRes = await fetch("http://localhost:5678/api/v1/workflows", {
      method: "POST",
      headers: { 
        "X-N8N-API-KEY": process.env.N8N_API_KEY, 
        "Content-Type": "application/json" 
      },
      body: JSON.stringify(workflowBody),
    });

    if (!createRes.ok) {
      const errText = await createRes.text();
      console.error("Lỗi tạo workflow:", createRes.status, errText);
      throw new Error(`Tạo workflow thất bại: ${createRes.status} - ${errText}`);
    }

    const wf = await createRes.json();
    console.log(`Workflow mới tạo thành công: ${wf.name} (ID: ${wf.id})`);

    // Activate workflow mới
    await fetch(`http://localhost:5678/api/v1/workflows/${wf.id}/activate`, {
      method: "POST",
      headers: { "X-N8N-API-KEY": process.env.N8N_API_KEY }
    });
    console.log("Activated workflow mới");

    // Delay để n8n sync webhook production
    await new Promise(r => setTimeout(r, 8000));

    // Lấy webhookId từ node Chat Trigger trong workflow vừa tạo
    const chatNode = wf.nodes.find(n => n.type.includes("chatTrigger"));
    const actualWebhookId = chatNode?.webhookId || "chat-to-ai"; // fallback nếu không lấy được
    const webhookUrl = `http://localhost:5678/webhook/${actualWebhookId}/chat`;
    console.log(`Gửi đến webhook của workflow mới: ${webhookUrl}`);

    const aiRes = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatInput: message })
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      console.error(`Webhook lỗi: ${aiRes.status} - ${errText}`);
      throw new Error(`Gọi webhook thất bại: ${aiRes.status} - ${errText}`);
    }

    const finalData = await aiRes.json();
    console.log("Raw response từ n8n:", JSON.stringify(finalData, null, 2));

    let aiOutput = String(finalData[0]?.output || finalData.output || finalData.text || finalData.message || "Không có output từ AI");

    res.json({ 
      output: aiOutput,
      workflowId: wf.id 
    });

  } catch (error) {
    console.error("Lỗi trong /create-and-run:", error.message);
    res.status(500).json({ error: error.message || "Lỗi server" });
  }
});

app.listen(4000, () => console.log("🚀 Backend Nexus AI chạy tại http://localhost:4000"));