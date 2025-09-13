import React from "react";

export default function ModelCard({ model, onRun }) {
  return (
    <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8, marginBottom: 12 }}>
      <h3>{model.name}</h3>
      <p>{model.metadata || "No description"}</p>
      <p>Price: {model.price} TST</p>
      <button onClick={() => onRun(model)}>Run</button>
    </div>
  );
}
