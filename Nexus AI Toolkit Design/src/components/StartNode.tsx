import { Handle, Position } from "reactflow";

export default function StartNode() {
  return (
    <div style={{
      padding: 10,
      background: "#d1d5db",
      borderRadius: 8,
      border: "1px solid #4caf50"
    }}>
      <strong>Start</strong>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}