import { useRef, useState } from "react";
import { Check, ChevronDown, Palette, Slash } from "lucide-react";
import { HexColorInput, HexColorPicker } from "react-colorful";
import { ACCENT_PRESETS, hexOf } from "./constants";

type Props = {
  label: string;
  value?: number | null;
  onChange: (value: number | null, gesture?: symbol) => void;
};

export function ColorField({ label, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const gesture = useRef<symbol>();
  const trigger = useRef<HTMLButtonElement>(null);
  const hex = hexOf(value) ?? hexOf(ACCENT_PRESETS[0].value)!;
  const custom = value != null && !ACCENT_PRESETS.some(p => p.value === value);

  function pick(color: string, group?: symbol) {
    // The hex input also accepts shorthand like #abc.
    const raw = color.replace(/^#/, "");
    const full = raw.length === 3 ? raw.replace(/./g, "$&$&") : raw;
    if (!/^[\da-f]{6}$/i.test(full)) return;
    const next = parseInt(full, 16);
    if (next !== value) onChange(next, group);
  }

  return <div className="dbx-colors" role="group" aria-label={label} onKeyDown={e => {
    if (open && e.key === "Escape") {
      e.stopPropagation();
      e.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    }
  }}>
    <div className="dbx-color-label">{label}</div>
    <div className="dbx-swatches">
      <button type="button" className="dbx-swatch" title="None" aria-label="None" aria-pressed={value == null}
        onClick={() => { setOpen(false); onChange(null); }}>
        <span><Slash size={14}/></span>
      </button>
      {ACCENT_PRESETS.map(p => (
        <button key={p.value} type="button" className="dbx-swatch" title={p.name} aria-label={p.name}
          aria-pressed={value === p.value} onClick={() => onChange(p.value)}>
          <span style={{ backgroundColor: hexOf(p.value) }}>{value === p.value && <Check size={15} strokeWidth={3}/>}</span>
        </button>
      ))}
      <button type="button" ref={trigger} title="Custom color" aria-label="Custom color" aria-expanded={open}
        className="dbx-custom" onClick={() => setOpen(!open)}>
        {custom ? <span style={{ backgroundColor: hex }}/> : <Palette size={16}/>}
        {value != null && <code>{hex.toUpperCase()}</code>}
        <ChevronDown size={14}/>
      </button>
    </div>
    {open && <div className="dbx-picker">
      <HexColorPicker color={hex} onChange={next => pick(next, gesture.current)}
        onPointerDownCapture={() => { gesture.current = Symbol(); }}
        onKeyDownCapture={() => { gesture.current = undefined; }}/>
      <label className="dbx-hex">
        <span style={{ backgroundColor: hex }}/> HEX
        <HexColorInput aria-label="Hex color" prefixed color={hex} onChange={next => pick(next)}
          onFocus={e => e.currentTarget.select()} spellCheck={false}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }}/>
      </label>
    </div>}
  </div>;
}
