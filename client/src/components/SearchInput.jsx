import React from "react";

export default function SearchInput({
  value,
  onChange,
  placeholder = "Search..."
}) {
  return (
    <div style={{ marginBottom: "16px" }}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%",
          padding: "10px 14px",
          borderRadius: "8px",
          border: "1px solid #333",
          backgroundColor: "#121212",
          color: "#fff",
          fontSize: "14px",
          outline: "none"
        }}
      />
    </div>
  );
}
