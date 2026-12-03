import { useState } from "react";
import { X } from "lucide-react";

/**
 * Chip input: Enter or comma adds, Backspace on an empty
 * input removes the last chip, pasting "a, b, c" adds all.
 */
const ChipsInput = ({
  id,
  values = [],
  onChange,
  placeholder = "Type and press Enter",
  maxItems = 30,
  maxLength = 60,
  lowercase = false,
  chipClassName = "bg-slate-100 text-slate-700 border-slate-200",
  highlightFirst = false,
  ariaLabel,
}) => {
  const [input, setInput] = useState("");

  const normalize = (value) => {
    const clean = String(value || "").trim().replace(/\s+/g, " ").slice(0, maxLength);
    return lowercase ? clean.toLowerCase() : clean;
  };

  const addValues = (raw) => {
    const incoming = String(raw || "")
      .split(",")
      .map(normalize)
      .filter(Boolean);

    if (incoming.length === 0) return;

    const existing = new Set(values.map((value) => value.toLowerCase()));
    const next = [...values];

    incoming.forEach((value) => {
      if (next.length >= maxItems) return;
      if (existing.has(value.toLowerCase())) return;
      existing.add(value.toLowerCase());
      next.push(value);
    });

    if (next.length !== values.length) {
      onChange(next);
    }
  };

  const removeAt = (index) => {
    onChange(values.filter((_, i) => i !== index));
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addValues(input);
      setInput("");
      return;
    }

    if (event.key === "Backspace" && !input && values.length > 0) {
      event.preventDefault();
      removeAt(values.length - 1);
    }
  };

  const handleChange = (event) => {
    const value = event.target.value;

    if (value.includes(",")) {
      const parts = value.split(",");
      const last = parts.pop();
      addValues(parts.join(","));
      setInput(last);
      return;
    }

    setInput(value);
  };

  const handleBlur = () => {
    if (input.trim()) {
      addValues(input);
      setInput("");
    }
  };

  const atLimit = values.length >= maxItems;

  return (
    <div className="flex min-h-[38px] flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 py-1.5 transition focus-within:border-[#0796A8] focus-within:ring-4 focus-within:ring-[#0796A8]/10">
      {values.map((value, index) => (
        <span
          key={`${value}-${index}`}
          className={`inline-flex max-w-full items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
            highlightFirst && index === 0
              ? "border-[#0796A8]/40 bg-[#0796A8]/10 text-[#07697a]"
              : chipClassName
          }`}
        >
          <span className="truncate">{value}</span>
          <button
            type="button"
            onClick={() => removeAt(index)}
            aria-label={`Remove ${value}`}
            className="rounded text-current opacity-60 hover:opacity-100"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        type="text"
        value={input}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        onPaste={(event) => {
          const text = event.clipboardData.getData("text");
          if (text.includes(",") || text.includes("\n")) {
            event.preventDefault();
            addValues(text.replace(/\n/g, ","));
          }
        }}
        disabled={atLimit}
        aria-label={ariaLabel}
        placeholder={atLimit ? `Limit of ${maxItems} reached` : values.length ? "" : placeholder}
        className="min-w-[120px] flex-1 border-0 bg-transparent px-1 py-0.5 text-xs outline-none disabled:cursor-not-allowed"
      />
    </div>
  );
};

export default ChipsInput;
