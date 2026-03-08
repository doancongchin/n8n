const API_BASE = "http://localhost:4000";

export async function triggerWebhook(data: any) {
  const res = await fetch(`${API_BASE}/ask-ai`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error("Webhook failed");
  }

  return res.json();
}

export async function getWorkflows() {
  const res = await fetch(`${API_BASE}/workflows`);

  if (!res.ok) {
    throw new Error("Failed to fetch workflows");
  }

  return res.json();
}

export async function testConnection() {
  try {
    const res = await fetch(`${API_BASE}/workflows`);
    return res.ok;
  } catch {
    return false;
  }
}