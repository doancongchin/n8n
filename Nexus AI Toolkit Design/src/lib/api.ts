const API_BASE = "http://localhost:4000";

export async function sendMessage(message: string) {
  const res = await fetch(`${API_BASE}/ask-ai`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message }),
  });

  if (!res.ok) throw new Error("AI failed");

  return res.json();
}