import { useState, useCallback } from "react";

export default function SearchInput({ onSearch }) {
  const [value, setValue] = useState("");
  const [timer, setTimer] = useState(null);

  const handleChange = (e) => {
    const val = e.target.value;
    setValue(val);
    if (timer) clearTimeout(timer);
    setTimer(
      setTimeout(() => {
        onSearch(val);
      }, 400)
    );
  };

  return (
    <input
      type="text"
      placeholder="Search music or podcasts..."
      value={value}
      onChange={handleChange}
      style={{ width: "100%", padding: 8, fontSize: 16 }}
    />
  );
}
