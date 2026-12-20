import { createContext, useContext, useState } from "react";
import { ChevronDown, Ellipsis, Layers, LockKeyhole } from "lucide-react";
import { sourceBlocks, type Appearance, type DynamicSource, type Layout, type SlotNode } from "./dynamic";
import type { MessageModel } from "./types";
import { SegmentToggle, TextField } from "./fields";

export const Sources = createContext<DynamicSource[]>([]);

export function slotsOf(model: MessageModel) {
  return model.components.flatMap(n => n.type === "container" ? n.children : [n]).filter((n): n is SlotNode => n.type === "slot");
}

export function remaining(model: MessageModel, sources: DynamicSource[]) {
  const used = new Set(slotsOf(model).map(n => n.source));
  return sources.filter(s => !used.has(s.key));
}

export function SlotSettings({ node, change, allowed }: { node: SlotNode; change: (next: SlotNode) => void; allowed: DynamicSource[] }) {
  const source = allowed.find(s => s.key === node.source);
  const [active, setActive] = useState("");
  const item = source?.actions?.find(a => a.key === active) ?? source?.actions?.[0];
  const key = item?.key;
  const appearance = key ? node.overrides?.[key] : undefined;
  const set = (patch: Appearance) => {
    if (key) change({ ...node, overrides: { ...node.overrides, [key]: { ...appearance, ...patch } } });
  };
  const layouts: { value: Layout; label: string }[] = [{value: "auto", label: "Auto"}, {value: "buttons", label: "Buttons"}];
  if (source?.overflow) layouts.push({value: "overflow", label: "Buttons + ⋯"});
  if (source?.select) layouts.push({value: "select", label: "Dropdown"});
  return <div className="dbx-slot-controls space-y-3">
    <label>Source
      <select value={node.source} onChange={e => change({type: "slot", id: node.id, source: e.target.value, layout: "auto", visible: 3})}>
        {!source && <option value={node.source} disabled>Unavailable here</option>}
        {allowed.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
      </select>
    </label>
    {source && <>
      {source.required && <p className="text-xs text-muted-foreground">Removing the block restores its default position below the message.</p>}
      {source.actions && (source.overflow || source.select) && <>
        <SegmentToggle options={layouts} value={node.layout ?? "auto"} onChange={layout => change({ ...node, layout })}/>
        {node.layout === "overflow" && <>
          <label>Visible buttons
            <SegmentToggle options={[0,1,2,3,4].map(n => ({value: String(n), label: String(n)}))}
              value={String(node.visible ?? 3)} onChange={v => change({ ...node, visible: Number(v) })}/>
          </label>
          <p className="text-xs text-muted-foreground">Up to eight more actions fit in ⋯. {source.select ? "Larger lists use a dropdown." : "Longer lists use more rows."}</p>
        </>}
      </>}
      {source.customize && key && item && <>
        <label>Button
          <select value={key} onChange={e => setActive(e.target.value)}>
            {source.actions?.map(a => <option key={a.key} value={a.key}>{a.label}</option>)}
          </select>
        </label>
        <TextField label="Label" value={appearance?.label ?? ""} placeholder={item.label} max={80} onChange={label => set({label})}/>
        <TextField label="Emoji" value={appearance?.emoji ?? ""} placeholder={item.emoji?.name ?? "Default"} max={100} onChange={emoji => set({emoji})}/>
        <SegmentToggle options={["Default","Blue","Grey","Green","Red"].map((label,i) => ({value:String(i),label}))}
          value={String(appearance?.style ?? 0)} onChange={v => set({style:Number(v) || undefined})}/>
      </>}
      <p className="flex items-center gap-1 text-xs text-muted-foreground"><LockKeyhole size={12}/> Actions are managed by the project.</p>
    </>}
  </div>;
}

const colors = ["", "#5865f2", "#4e5058", "#248046", "#da373c"];
export function SourceView({ node, source, editing }: { node: SlotNode; source?: DynamicSource; editing?: boolean }) {
  const sources = useContext(Sources);
  const current = source ?? sources.find(s => s.key === node.source);
  if (!current) return editing ? <span className="text-amber-300">Unavailable here · {node.source}</span> : null;
  const blocks = sourceBlocks(current, node, true);
  return <div className="dbx-source">
    {editing && <div className="dbx-source-name"><Layers size={12}/> {current.label}</div>}
    {!blocks.length && editing && <span className="text-xs text-muted-foreground">No entries available</span>}
    {blocks.map((row, i) => row.type === 10 ? <div key={i} className="whitespace-pre-wrap">{row.content}</div> :
      <div key={i} className="dbx-source-row">
        {row.components?.map((b: any, j: number) => b.type === 3 || b.type === 25
          ? <details key={j} className={b.type === 3 ? "dbx-dropdown" : undefined}>
            <summary aria-label={b.placeholder || "More actions"} className={b.type === 3 ? "dbx-source-select" : undefined}>
              {b.type === 3 ? <>{b.placeholder}<ChevronDown size={16}/></> : <Ellipsis size={16}/>}
            </summary>
            <div className="dbx-options">{(b.options ?? b.groups[0].components).map((a: any, k: number) =>
              <div key={k}>{a.emoji?.name} {a.label}{a.description && <small>{a.description}</small>}</div>)}</div>
          </details>
          : <span key={j} style={{ backgroundColor: colors[b.style], opacity: b.disabled ? .5 : 1 }}>
              {b.emoji?.id && /^\d+$/.test(b.emoji.id) ? <img alt="" width={16} src={"https://cdn.discordapp.com/emojis/" + b.emoji.id + ".webp"}/> : b.emoji?.name} {b.label}
            </span>)}
      </div>)}
  </div>;
}
