import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

/* ==========================================================
   Health check
   ========================================================== */
app.get("/", (req, res) => {
  res.send("Nexus AI Backend is running 🚀");
});

/* ==========================================================
   Get workflows (Sử dụng API Key từ .env)
   ========================================================== */
app.get("/workflows", async (req, res) => {
  try {
    const response = await fetch("http://localhost:5678/api/v1/workflows", {
      headers: {
        "X-N8N-API-KEY": process.env.N8N_API_KEY,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ error: "n8n error", details: errorText });
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("Workflow fetch error:", error);
    res.status(500).json({ error: "Failed to fetch workflows" });
  }
});

/* ==========================================================
   Ask AI → Forward to n8n & Bóc tách kết quả thực tế
   Đã tối ưu để xử lý triệt để lỗi hiển thị biến số
   ========================================================== */
app.post("/ask-ai", async (req, res) => {
  try {
    const response = await fetch("http://localhost:5678/webhook/ai-dev", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();
    console.log("Dữ liệu nhận từ n8n:", data); // Giúp bạn debug trong terminal

    // 🛠️ LOGIC BÓC TÁCH: Vì bạn để {{ { "output": $json.text } }}
    // n8n sẽ trả về object có dạng { "output": "Nội dung AI..." }
    
    let finalContent = "";

    if (data && data.output) {
      finalContent = data.output;
    } else if (Array.isArray(data) && data[0]?.output) {
      finalContent = data[0].output;
    } else if (data && data.text) {
      finalContent = data.text;
    } else {
      finalContent = typeof data === 'object' ? JSON.stringify(data) : data;
    }

    // Trả về cho React UI
    res.json({ output: finalContent });

  } catch (error) {
    console.error("AI call error:", error);
    res.status(500).json({ error: "Lỗi kết nối tới n8n!" });
  }
});

app.listen(4000, () => {
  console.log("Backend running at http://localhost:4000");
});

/* ==========================================================
   Dynamic Workflow Creation
   ========================================================== */
app.post("/create-and-ask", async (req, res) => {
  try {
    const workflowData = {
      name: `Chat_Session_${Date.now()}`,
      nodes: [], 
      connections: [], 
      active: true
    };

    const createRes = await fetch("http://localhost:5678/api/v1/workflows", {
      method: "POST",
      headers: {
        "X-N8N-API-KEY": process.env.N8N_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(workflowData),
    });

    if (createRes.ok) {
       const aiRes = await fetch(`http://localhost:5678/webhook/ai-dev`, {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify(req.body),
       });
       const data = await aiRes.json();
       res.json(data);
    } else {
       res.status(500).json({ error: "Failed to create workflow" });
    }
  } catch (error) {
    res.status(500).json({ error: "System Error" });
  }
});

app.listen(4000, () => {
  console.log("Backend running at http://localhost:4000");
});