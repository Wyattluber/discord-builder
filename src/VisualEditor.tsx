import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Check, GripVertical, LockKeyhole, Percent, Plus, Redo2, Trash2, Undo2, X } from "lucide-react";
import { AddComponentBar, AddComponentCards } from "./AddComponent";
import { BlockBody, ButtonEditor, ContainerProps } from "./BlockBody";
import type { DragProps, MoveProps } from "./BlockCard";
import { BLOCK_LABELS, CHILD_BLOCK_KINDS, ROOT_BLOCK_KINDS, LIMITS, hexOf, makeButton, type BlockKind } from "./constants";
import { Child, DiscordPreview, PreviewButton } from "./DiscordPreview";
import { SegmentToggle, type UploadImageFn, type UploadFileFn } from "./fields";
import { renderInline, type PreviewVars } from "./markdown";
import type { validate } from "./serialize";
import type { ContainerChild, ContainerNode, MessageModel, RootNode } from "./types";

// History belongs to this editing session. A pasted or externally replaced
// message starts fresh, so undo cannot accidentally restore another draft.
export function useVisualHistory(value: MessageModel, change: (m: MessageModel) => void, active: boolean) {
  const state = useRef({ current: value, past: [] as MessageModel[], future: [] as MessageModel[] });
  const lastGesture = useRef<symbol>();
  const h = state.current;
  const valid = active && h.current === value;
  useEffect(() => {
    if (!valid) state.current = { current: value, past: [], future: [] };
  }, [value, valid]);
  function apply(next: MessageModel, stack: MessageModel[], gesture?: symbol) {
    // All updates from one drag on the color surface form one undo step.
    if (!gesture || gesture !== lastGesture.current) stack.push(value);
    lastGesture.current = gesture;
    if (stack.length > 80) stack.shift();
    h.current = next;
    change(next);
  }
  return {
    commit(next: MessageModel, gesture?: symbol) {
      if (state.current !== h || h.current !== value) return;
      h.future = [];
      apply(next, h.past, gesture);
    },
    undo: valid && h.past.length ? () => apply(h.past.pop()!, h.future) : undefined,
    redo: valid && h.future.length ? () => apply(h.future.pop()!, h.past) : undefined,
  };
}

type Props = {
  preview: ComponentProps<typeof DiscordPreview>;
  compact: boolean;
  history: ReturnType<typeof useVisualHistory>;
  issues: ReturnType<typeof validate>;
  usage: { used: number; max: number; unit: string };
  onUpload?: UploadImageFn;
  onUploadFile?: UploadFileFn;
  updateNode(id: string, next: RootNode): void;
  deleteNode(id: string): void;
  addRoot(kind: BlockKind): RootNode;
  addChild(id: string, kind: BlockKind): ContainerChild;
  dragFor(zone: string, id: string): DragProps;
  moveFor(zone: string, id: string): MoveProps;
  formatSwitch: ReactNode;
  palette: ReactNode;
  openPalette(): void;
};

const icon = "inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted/50 disabled:opacity-30";
const panel = "rounded-lg border border-border/60 bg-card p-3 text-foreground";
const caption = "text-xs font-semibold uppercase tracking-wide text-muted-foreground";

function Arrows({ move }: { move: MoveProps }) {
  return <>
    <button type="button" className={icon} title="Move up" disabled={!move.canUp} onClick={move.up}><ArrowUp size={16}/></button>
    <button type="button" className={icon} title="Move down" disabled={!move.canDown} onClick={move.down}><ArrowDown size={16}/></button>
  </>;
}

export function VisualEditor({ preview, compact, history, issues, usage, onUpload, onUploadFile,
  updateNode, deleteNode, addRoot, addChild, dragFor, moveFor, formatSwitch, palette, openPalette }: Props) {
  const { model, variables, watermark } = preview;
  const roots = model.components;
  const containers = roots.filter((n): n is ContainerNode => n.type === "container");
  const markedContainer = preview.watermarkPosition === "last-container" ? containers.at(-1) : roots.at(-1);
  const [mode, setMode] = useState<"edit" | "test">("edit");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [selection, select] = useState<{ id?: string; button?: string }>({});
  const parent = containers.find(c => c.children.some(n => n.id === selection.id));
  const selected = (parent?.children ?? roots).find(n => n.id === selection.id);
  const zone = parent?.id ?? "root";
  const move = selected && moveFor(zone, selected.id);
  const settings = useRef<HTMLDivElement>(null);
  const inline = useRef<HTMLDivElement>(null);
  const editing = mode === "edit";
  useEffect(() => {
    if (!editing || !selection.id) return;
    if (inline.current) {
      inline.current.querySelector<HTMLElement>('[role="textbox"]')?.focus({ preventScroll: true });
      inline.current.scrollIntoView({ block: "nearest" });
    } else if (compact) settings.current?.scrollIntoView({ block: "nearest" });
  }, [selection, compact, editing]);

  const paletteVisible = !!palette;
  useEffect(() => {
    if (compact && paletteVisible) settings.current?.scrollIntoView({ block: "start" });
  }, [compact, paletteVisible]);

  function relocate(node: ContainerChild, target: string) {
    if (zone === target || (target !== "root" && !containers.some(c => c.id === target))) return;
    const components = roots.filter(n => n.id !== node.id).map(n => {
      if (n.type !== "container") return n;
      if (n.id === target) return { ...n, children: [...n.children, node] };
      if (n.id === zone) return { ...n, children: n.children.filter(c => c.id !== node.id) };
      return n;
    });
    if (target === "root") components.push(node);
    history.commit({ ...model, components });
  }

  function body(n: ContainerChild) {
    return <BlockBody node={n} variables={variables} onUpload={onUpload} onUploadFile={onUploadFile}
      onChange={next => updateNode(n.id, next)} />;
  }
  function inspector(n: RootNode) {
    if (n.type === "container") return <ContainerProps node={n} onChange={(next, gesture) =>
      history.commit({ ...model, components: roots.map(root => root.id === n.id ? next : root) }, gesture)
    } />;
    if (n.type === "text") return null;
    if (n.type !== "action_row") return body(n);
    const button = n.buttons.find(b => b.id === selection.button) ?? n.buttons[0];
    if (!button) return body(n);
    return <>
      <ButtonEditor key={button.id} button={button} variables={variables}
        onChange={next => updateNode(n.id, { ...n, buttons: n.buttons.map(b => b === button ? next : b) })} />
      {n.buttons.length > 1 && <button className="text-xs text-red-400" type="button"
        onClick={() => updateNode(n.id, { ...n, buttons: n.buttons.filter(b => b !== button) })}>Remove button</button>}
    </>;
  }

  function content(n: ContainerChild, vars: PreviewVars) {
    if (n.type === "text" && n === selected) return <div ref={inline} className={panel}>
      {body(n)}
      <button type="button" className="mt-2 flex items-center gap-1 text-xs text-dbx-accent-300" onClick={() => select({})}>
        <Check size={14}/> Done
      </button>
    </div>;
    if (n.type === "action_row") return <div className="flex flex-wrap gap-2">
      {n.buttons.map(b => <button key={b.id} type="button" onClick={() => select({ id: n.id, button: b.id })}
        className={n === selected && (n.buttons.find(x => x.id === selection.button) ?? n.buttons[0]) === b ? "rounded ring-2 ring-dbx-accent-300" : ""}>
        <PreviewButton b={b.label || b.emoji ? b : { ...b, label: "Button" }} interactive={false}/>
      </button>)}
      {n.buttons.length < LIMITS.actionRowButtons && <button type="button" title="Add button"
        className={icon + " border border-dashed border-white/30"} onClick={() => {
          const b = makeButton();
          updateNode(n.id, { ...n, buttons: [...n.buttons, b] });
          select({ id: n.id, button: b.id });
        }}><Plus size={16}/></button>}
    </div>;
    return <div role="button" tabIndex={0} aria-label={"Edit " + BLOCK_LABELS[n.type]}
      className="min-h-6 cursor-pointer break-words py-1 text-sm text-[#dbdee1]"
      onClick={e => { e.preventDefault(); select({ id: n.id }); }}
      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select({ id: n.id }); } }}>
      <div {...({ inert: "" } as Record<string, string>)} className="pointer-events-none">
        {n.type === "text" && !n.content ? "Write a message…" : <Child node={n} vars={vars}/>}
      </div>
    </div>;
  }

  function canvas(vars: PreviewVars) {
    const mark = watermark && <div className="flex items-center gap-2 border-t border-white/10 pt-2 text-xs text-[#949ba4]">
      <div className="min-w-0 flex-1">{renderInline(watermark.replace(/^-# /, ""), vars, "fn")}</div>
      <LockKeyhole size={13} aria-label="Locked"/>
    </div>;
    function block(n: RootNode, owner = "root"): ReactNode {
      const drag = dragFor(owner, n.id);
      return <div key={n.id} onDragOver={drag.onDragOver} onDrop={drag.onDrop}
        className={"relative min-w-0 rounded " + (n === selected ? "ring-1 ring-dbx-accent-300" : "hover:ring-1 hover:ring-white/20")}
        style={{ opacity: drag.dragging ? .5 : 1, boxShadow: drag.overPos ? "0 " + (drag.overPos === "before" ? -2 : 2) + "px #a78bfa" : undefined }}>
        {!compact && <button type="button" title={"Move " + BLOCK_LABELS[n.type]} draggable
          className="absolute -left-4 top-1 cursor-grab text-white/40 hover:text-white"
          onClick={() => select({ id: n.id })}
          onDragStart={e => drag.onDragStart(e, e.currentTarget.parentElement)} onDragEnd={drag.onDragEnd}><GripVertical size={14}/></button>}
        {n.type === "container" ? (
          <div className="space-y-2 rounded bg-[#2b2d31] py-3 pl-4 pr-3"
            style={{ borderLeft: n.accentColor != null ? "4px solid " + hexOf(n.accentColor) : undefined }}>
            <div className="flex justify-end">
              <button type="button" className="rounded bg-white/10 px-2 py-1 text-xs text-[#dbdee1]"
                onClick={() => select({ id: n.id })}>Container {containers.indexOf(n) + 1}</button>
            </div>
            {n.children.map(c => block(c, n.id))}
            {n === markedContainer && mark}
            <div className="border-t border-white/10 pt-2">
              <AddComponentBar kinds={CHILD_BLOCK_KINDS} onAdd={k => select({ id: addChild(n.id, k).id })}/>
            </div>
          </div>
        ) : content(n, vars)}
      </div>;
    }
    return <div className="space-y-2">
      {roots.map(n => block(n))}
      {!roots.length && <p className="text-sm text-[#949ba4]">Add a block below.</p>}
      {markedContainer?.type !== "container" && mark}
    </div>;
  }

  return <div className="space-y-3">
    <div className="flex flex-wrap items-center gap-2">
      {formatSwitch}
      <SegmentToggle value={mode} onChange={setMode} options={[{ value: "edit", label: "Edit" }, { value: "test", label: "Preview" }]}/>
      {editing ? <div className="ml-auto flex items-center gap-1">
        {!!variables?.length && <button type="button" onClick={openPalette} className="flex items-center gap-1 text-xs text-dbx-accent-300">
          <Percent size={14}/> Variables</button>}
        <button type="button" className={icon} title="Undo" disabled={!history.undo} onClick={history.undo}><Undo2 size={16}/></button>
        <button type="button" className={icon} title="Redo" disabled={!history.redo} onClick={history.redo}><Redo2 size={16}/></button>
      </div> : <SegmentToggle value={device} onChange={setDevice} options={[{ value: "desktop", label: "PC" }, { value: "mobile", label: "Mobile" }]}/>}
    </div>
    {editing ? <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
      <div className="min-w-0 space-y-3">
        <div className="flex items-center justify-between">
          <span className={caption}>Message</span>
          <span className="text-xs text-muted-foreground">{usage.used} / {usage.max} {usage.unit}</span>
        </div>
        <DiscordPreview {...preview} renderBody={canvas}/>
        <AddComponentCards kinds={ROOT_BLOCK_KINDS} onAdd={k => select({ id: addRoot(k).id })}/>
      </div>
      <div ref={settings} className="min-w-0 space-y-3 lg:sticky lg:top-0 lg:self-start">
        {palette}
        {(!compact || selected) && <div className={caption}>Settings</div>}
        {selected && move ? <div key={selected.id} className={panel + " space-y-3"}>
          <div className="flex flex-wrap items-center gap-1">
            {parent && <button type="button" className="text-xs text-dbx-accent-300" onClick={() => select({ id: parent.id })}>
              Container {containers.indexOf(parent) + 1} ›</button>}
            <strong className="mr-auto text-sm">{BLOCK_LABELS[selected.type]}</strong>
            <Arrows move={move}/>
            <button type="button" title="Close settings" className={icon} onClick={() => select({})}><X size={15}/></button>
          </div>
          {inspector(selected)}
          {selected.type !== "container" && containers.length > 0 && <label className="block text-xs">Position
            <select className="mt-1 block w-full rounded-md border border-border bg-card p-2 text-sm" value={zone}
              onChange={e => relocate(selected, e.target.value)}>
              <option value="root">Outside containers</option>
              {containers.map((c, i) => <option key={c.id} value={c.id}>Container {i + 1}</option>)}
            </select>
          </label>}
          <button type="button" className="flex items-center gap-2 pt-2 text-xs text-red-400"
            onClick={() => { deleteNode(selected.id); select({}); }}><Trash2 size={14}/> Remove {BLOCK_LABELS[selected.type]}</button>
        </div> : !compact && <p className={panel + " text-sm text-muted-foreground"}>Select a block to edit it. Click text to write directly in the message.</p>}
      </div>
    </div> : <div className={device === "mobile" ? "mx-auto max-w-[390px]" : "mx-auto max-w-3xl"}>
      <DiscordPreview {...preview}/>
      <p className="mt-2 text-xs text-muted-foreground">Discord may show the message slightly differently on some devices.</p>
    </div>}
    {issues.map((issue, i) => <p key={i} className={issue.level === "error" ? "text-xs text-red-400" : "text-xs text-amber-400"}>
      {issue.path}: {issue.message}
    </p>)}
  </div>;
}
