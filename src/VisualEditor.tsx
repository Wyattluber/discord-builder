import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Box, ChevronDown, ChevronRight, Layers, Monitor, Play, Server, Smartphone, ZoomIn, ZoomOut, ShieldCheck, SlidersHorizontal, GripVertical, LockKeyhole, Percent, Plus, Redo2, Trash2, Undo2 } from "lucide-react";
import { useVisualEmbeds, type EmbedSelection } from "./VisualEmbeds";
import { useBuilderIntegrations } from "./context";
import { orderPins, pinOf, pinRank, type Pin } from "./pins";
import type { SlotNode } from "./dynamic";
import { remaining, SlotSettings, SourceView } from "./Slots";
import { AddComponentBar, AddComponentCards } from "./AddComponent";
import { BlockBody, ButtonEditor, CollapsibleBody, ContainerProps } from "./BlockBody";
import type { MoveProps } from "./BlockCard";
import { BLOCK_LABELS, CHILD_BLOCK_KINDS, ROOT_BLOCK_KINDS, LIMITS, hexOf, makeButton, type BlockKind } from "./constants";
import { Accessory, Child, DiscordPreview, FoldView, PreviewButton } from "./DiscordPreview";
import type { EmojiTextareaHandle } from "./EmojiTextarea";
import { VariablePalette } from "./VariablePalette";
import { MarkdownField, type UploadImageFn, type UploadFileFn } from "./fields";
import { renderInline, type PreviewVars } from "./markdown";
import type { validate } from "./serialize";
import type { ContainerChild, ContainerNode, MessageModel, RootNode } from "./types";

// History belongs to this editing session. A pasted or externally replaced
// message starts fresh, so undo cannot accidentally restore another draft.
export function useVisualHistory(value: MessageModel, change: (m: MessageModel) => void, active: boolean, admin = false, automatic: SlotNode[] = []) {
  const state = useRef({ current: value, past: [] as MessageModel[], future: [] as MessageModel[] });
  const lastGesture = useRef<symbol>();
  const h = state.current;
  const valid = active && h.current === value;
  useEffect(() => {
    // The handlers in this render already point at h. Replacing the ref
    // would leave them unable to commit the first edit after a format switch.
    if (!valid) {
      h.current = value;
      h.past = [];
      h.future = [];
      lastGesture.current = undefined;
    }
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
      // Keep untouched trailing defaults out of stored messages and undo.
      // Moving a block or changing its settings makes its placement explicit.
      if (automatic.length && automatic.every((n, i) => next.components.at(i - automatic.length) === n)) {
        next = { ...next, components: next.components.slice(0, -automatic.length) };
      }
      apply(orderPins(next, admin ? undefined : value), h.past, gesture);
    },
    undo: valid && h.past.length ? () => apply(h.past.pop()!, h.future) : undefined,
    redo: valid && h.future.length ? () => apply(h.future.pop()!, h.past) : undefined,
  };
}

type Props = {
  textOnly: boolean;
  preview: ComponentProps<typeof DiscordPreview>;
  compact: boolean;
  history: ReturnType<typeof useVisualHistory>;
  issues: ReturnType<typeof validate>;
  usage: { used: number; max: number; unit: string };
  onUpload?: UploadImageFn;
  onUploadFile?: UploadFileFn;
  updateNode(id: string, next: RootNode): void;
  deleteNode(id: string): void;
  automatic: SlotNode[];
  addRoot(kind: BlockKind): RootNode;
  addChild(id: string, kind: BlockKind): ContainerChild;
  moveFor(zone: string, id: string): MoveProps;
  formatSwitch: ReactNode;
  templateView?: { server: boolean; switchTo: (server: boolean) => void; allowPins?: boolean; footerToken?: string };
  paletteOpen: boolean;
  closePalette(): void;
  openPalette(): void;
};

const desktopWidth = 768;
const mobileWidth = 390;
const icon = "dbx-icon";
type Selection = EmbedSelection & { item?: string; button?: string; line?: number };
const labels = { ...BLOCK_LABELS, text: "Text" };
const isContainer = (n: RootNode): n is ContainerNode => n.type === "container";

export function VisualEditor({ textOnly, preview, compact: viewportCompact, automatic, history, issues, usage, onUpload, onUploadFile,
  updateNode, deleteNode, addRoot, addChild, moveFor, formatSwitch, templateView, paletteOpen, closePalette, openPalette }: Props) {
  // A phone in desktop mode may have room for both panes. Conversely, a
  // dialog can be narrow even on a desktop. Measure the editor itself.
  const studio = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>();
  const compact = width == null ? viewportCompact : width < 880;
  useEffect(() => {
    if (!studio.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(entry.contentRect.width);
    });
    observer.observe(studio.current);
    return () => observer.disconnect();
  }, []);
  const { actionEditor } = useBuilderIntegrations();
  const { model, variables, watermark } = preview;
  const roots = automatic.length ? [...model.components, ...automatic] : model.components;
  const sources = preview.sources ?? [];
  const free = remaining({ components: roots }, sources);
  const extra: BlockKind[] = free.length ? ["slot"] : [];
  const containers = roots.filter(isContainer);
  const markedContainer = preview.watermarkPosition === "last-container" ? containers.at(-1) : model.components.at(-1);
  const [testing, test] = useState(false);
  const [selectedDevice, selectDevice] = useState<"desktop" | "mobile">();
  const [actualSize, setActualSize] = useState(false);
  const device = selectedDevice ?? ((width == null ? viewportCompact : width < 560) ? "mobile" : "desktop");
  const available = width ?? desktopWidth;
  const previewWidth = device === "mobile" ? Math.min(available, mobileWidth) : desktopWidth;
  const fit = Math.min(1, available / previewWidth);
  function setDevice(next: "desktop" | "mobile") {
    selectDevice(next);
    if (device !== next) setActualSize(false);
  }
  const [selection, select] = useState<Selection>({});
  const [details, setDetails] = useState(false);
  const [over, setOver] = useState("");
  const dragging = useRef<RootNode | null>(null);
  const inline = useRef<EmojiTextareaHandle>(null);
  const focusNew = useRef(false);
  const pendingEdit = useRef<{ text: string; caret: number } | null>(null);
  const parent = containers.find(c => c.children.some(n => n.id === selection.id));
  const selected = (parent?.children ?? roots).find(n => n.id === selection.id);
  const zone = parent?.id ?? "root";
  const move = selected && moveFor(zone, selected.id);
  const source = selected?.type === "slot" ? sources.find(s => s.key === selected.source) : undefined;
  const implicit = selected?.type === "slot" && automatic.includes(selected);
  const back = useRef<HTMLButtonElement>(null);
  const revealBlock = useRef(false);
  const name = (c: ContainerNode) => "Container " + (containers.indexOf(c) + 1);
  const line = selection.line ?? 0;
  const embeds = useVisualEmbeds({
    model, compact, variables, onUpload, inline, selection, history,
    pick(next, inspect = false, focus = false) {
      select(next);
      setDetails(compact && inspect);
      closePalette();
      focusNew.current = focus;
    },
  });
  const hasSelection = !!(selected || embeds?.title);
  const side = compact && (paletteOpen || (details && hasSelection));
  useEffect(() => {
    if (!compact || !hasSelection) setDetails(false);
  }, [compact, hasSelection]);
  useEffect(() => {
    if (side) {
      back.current?.focus({ preventScroll: true });
      // A long inspector can inherit the scroll offset of a long message.
      const nav = back.current?.parentElement;
      const panel = nav?.parentElement;
      if (nav && panel && panel.getBoundingClientRect().top < nav.getBoundingClientRect().top) {
        panel.scrollIntoView({ block: "start" });
      }
    }
  }, [side]);
  const raw = embeds?.text?.value ?? (selected?.type === "text" ? selected.content : selected?.type === "section" ? selected.texts[line] : undefined);

  function pick(n: RootNode, sub: Omit<Selection, "id"> = {}, added = false) {
    focusNew.current = added && (n.type === "text" || n.type === "section");
    select({ id: n.id, ...sub });
    // Structural blocks are usable immediately. Keep the insertion visible.
    const structural = added && (n.type === "container" || n.type === "separator");
    revealBlock.current = structural;
    setDetails(compact && !structural && n.type !== "text" && (n.type !== "section" || !added && sub.line == null));
    closePalette();
  }

  useEffect(() => {
    if (side || testing) return;
    if (revealBlock.current) {
      revealBlock.current = false;
      const block = studio.current?.querySelector<HTMLElement>('.dbx-block[data-selected=true], .dbx-buttons [aria-pressed=true], .dbx-embed-line[data-editing=true]');
      block?.scrollIntoView({ block: "nearest" });
      studio.current?.querySelector<HTMLButtonElement>(".dbx-sheet-toggle")?.focus({ preventScroll: true });
    }
    if (pendingEdit.current) {
      const { text, caret } = pendingEdit.current;
      pendingEdit.current = null;
      inline.current?.edit(text, caret);
    } else if (focusNew.current) {
      focusNew.current = false;
      inline.current?.focus();
    }
  }, [selection, side, testing]);

  function insert(token: string) {
    const field = inline.current;
    if (!field || raw == null) return;
    const { start, end } = field.getSelection();
    const next = raw.slice(0, start) + token + raw.slice(end);
    if (next.length > (embeds?.text?.max ?? 4000)) return;
    setDetails(false);
    // On compact screens the message is hidden behind the inspector.
    // Wait until it is visible to focus and restore the insertion point.
    if (side) pendingEdit.current = { text: next, caret: start + token.length };
    else field.edit(next, start + token.length);
  }

  function relocate(node: RootNode, target: string, before?: string) {
    if (before === node.id || (target !== "root" && (isContainer(node) || !containers.some(c => c.id === target)))) return;
    function put<T extends RootNode>(list: T[], item: T) {
      const index = list.findIndex(n => n.id === before);
      list.splice(index < 0 ? list.length : index, 0, item);
    }
    const components: RootNode[] = roots.filter(n => n.id !== node.id).map(n => {
      if (!isContainer(n)) return n;
      const children = n.children.filter(c => c.id !== node.id);
      if (n.id === target && !isContainer(node)) put(children, node);
      return { ...n, children };
    });
    if (target === "root") put(components, node);
    history.commit({ ...model, components });
    select({ id: node.id });
  }

  // Resolve the gap in the destination list, including its padding and footer.
  // Ignore the moving block when calculating both the marker and insertion.
  function dropZone(target: string, siblings: RootNode[]) {
    function destination(event: React.DragEvent<HTMLElement>) {
      const node = dragging.current;
      if (!node || (isContainer(node) && target !== "root")) return;
      event.stopPropagation();
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      const other = siblings.filter(n => n.id !== node.id);
      const rank = pinRank(node);
      const blocks = Array.from(event.currentTarget.children)
        .filter(el => el.hasAttribute("data-block-id") && el.getAttribute("data-block-id") !== node.id);
      let index = 0;
      for (const sibling of other) {
        // Match orderPins so a drop over locked content lands at the editable edge.
        const neighbor = pinRank(sibling);
        if (neighbor > rank) break;
        if (neighbor === rank) {
          const rect = blocks[index].getBoundingClientRect();
          if (event.clientY < rect.top + rect.height / 2) break;
        }
        index++;
      }
      const before = other[index]?.id;
      const marker = before ? "before:" + before : index ? "after:" + other[index - 1].id : "empty:" + target;
      return { node, before, marker, unchanged: siblings.findIndex(n => n.id === node.id) === index };
    }
    return {
      onDragOver(event: React.DragEvent<HTMLElement>) {
        const dest = destination(event);
        if (dest) setOver(dest.unchanged ? "" : dest.marker);
      },
      onDrop(event: React.DragEvent<HTMLElement>) {
        const dest = destination(event);
        if (!dest) return;
        dragging.current = null;
        setOver("");
        if (!dest.unchanged) relocate(dest.node, target, dest.before);
      },
    };
  }

  function body(n: ContainerChild) {
    return <BlockBody node={n} variables={variables} onUpload={onUpload} onUploadFile={onUploadFile}
      onChange={next => updateNode(n.id, next)} inlineSection/>;
  }
  function inspector(n: RootNode) {
    if (n.type === "container") return <ContainerProps node={n} onChange={(next, gesture) =>
      history.commit({ ...model, components: roots.map(root => root.id === n.id ? next : root) }, gesture)
    } />;
    if (n.type === "collapsible") return <CollapsibleBody node={n} variables={variables} onUpload={onUpload}
      onUploadFile={onUploadFile} active={selection.item} inline={!compact}
      onSelect={item => select({ id:n.id, item })} onChange={next => updateNode(n.id, next)}/>;
    if (n.type === "slot") return <SlotSettings node={n} allowed={sources.filter(s => s.key === n.source || (!source?.required && free.includes(s)))}
      change={next => updateNode(n.id, next)}/>;
    if (n.type === "text") return <p className="text-muted-foreground">Write directly in the message.</p>;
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

  function write(n: Extract<ContainerChild, {type: "text" | "section"}>, index = 0) {
    return <div key={index} onFocus={() => pick(n, { line: index })}
      onClick={() => { if (selected !== n || line !== index) pick(n, { line: index }); }}>
      <MarkdownField inline label={n.type === "text" ? "Edit Text display" : "Edit section line " + (index + 1)}
        value={n.type === "text" ? n.content : n.texts[index]} variables={variables}
        inputRef={n === selected && line === index ? inline : undefined}
        onChange={content => updateNode(n.id, n.type === "text" ? { ...n, content } :
          { ...n, texts: n.texts.map((t, i) => index === i ? content : t) })}
        placeholder="Write a message…"/>
    </div>;
  }

  function content(n: ContainerChild, vars: PreviewVars) {
    if (n.type === "collapsible") return <FoldView node={n} vars={vars}
      active={selected === n ? selection.item ?? n.items[0]?.id : undefined}
      pick={item => pick(n, {item:item.id})}
      text={compact ? undefined : (item, child) =>
        <div onFocus={() => pick(n, {item:item.id})}>
          <MarkdownField inline label="Edit item text" value={child.content} variables={variables} placeholder="Content shown when expanded…"
            onChange={content => updateNode(n.id, { ...n, items:n.items.map(it => it === item
              ? { ...it, children:it.children.map(c => c === child ? { ...child, content } : c) } : it) })}/>
        </div>}/>;
    if (n.type === "text") return write(n);
    if (n.type === "section") return <div className="flex items-start gap-3">
      <div className="min-w-0 flex-1 space-y-2">{n.texts.map((_, i) => write(n, i))}</div>
      <button type="button" aria-label="Section accessory" onClick={() => pick(n)}>
        {n.accessory.kind === "button" ? <PreviewButton b={n.accessory.button} interactive={false}/> :
          <Accessory a={n.accessory} vars={vars}/>}
      </button>
    </div>;
    if (n.type === "action_row" && n.select) return <button type="button" className="w-full text-left" onClick={() => pick(n)}>
      <Child node={n} vars={vars}/>
    </button>;
    if (n.type === "action_row") return <div className="dbx-buttons">
      {n.buttons.map(b => <button key={b.id} type="button" onClick={() => pick(n, { button: b.id })}
        aria-pressed={n === selected && (n.buttons.find(x => x.id === selection.button) ?? n.buttons[0]) === b}>
        <PreviewButton b={b.label || b.emoji ? b : { ...b, label: "Button" }} interactive={false}/>
      </button>)}
      {n.buttons.length < LIMITS.actionRowButtons && <button type="button" title="Add button"
        className="dbx-plus" onClick={() => {
          const b = makeButton(actionEditor === null ? "link" : "primary");
          updateNode(n.id, { ...n, buttons: [...n.buttons, b] });
          pick(n, { button: b.id });
        }}><Plus size={16}/></button>}
    </div>;
    const label = n.type === "slot" ? sources.find(s => s.key === n.source)?.label : undefined;
    return <div role="button" tabIndex={0} aria-label={"Edit " + (label ?? labels[n.type])}
      className="cursor-pointer break-words py-1 text-sm text-[#dbdee1]"
      onClick={() => pick(n)}
      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(n); } }}>
      {n.type === "slot" ? <SourceView node={n} editing/> : <Child node={n} vars={vars}/>}
    </div>;
  }

  function canvas(vars: PreviewVars) {
    const mark = watermark && <div className="dbx-mark">
      <div className="min-w-0 flex-1">{renderInline(watermark.replace(/^-# /, ""), vars, "fn")}</div>
      <LockKeyhole size={13} aria-label="Locked"/>
    </div>;
    function block(n: RootNode): ReactNode {
      const box = isContainer(n);
      const edge = over === "before:" + n.id ? "before" : over === "after:" + n.id ? "after" : undefined;
      const admin = templateView && !templateView.server;
      if (pinOf(n) && !admin && (n.type === "slot" || n.type === "text")) {
        return <div key={n.id} data-block-id={n.id} data-insert={edge} className="dbx-locked flex items-center gap-2 py-1 text-sm text-[#dbdee1]">
          <div className="min-w-0 flex-1"><Child node={n} vars={vars}/></div>
          <LockKeyhole size={13} aria-label="Locked"/>
        </div>;
      }
      const drag = {
        draggable: true,
        onDragStart(e: React.DragEvent<HTMLElement>) {
          e.stopPropagation();
          dragging.current = n;
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("application/x-dbx-block", n.id);
          e.dataTransfer.setDragImage(e.currentTarget.closest(".dbx-block")!, 12, 12);
        },
        onDragEnd() { dragging.current = null; setOver(""); },
      };
      return <div key={n.id} data-block-id={n.id} data-insert={edge} {...(!compact && n.type === "slot" ? drag : {})}
        className={"dbx-block" + (box ? " dbx-box" : "")}
        onClick={box ? e => {
          const hit = e.target as Element;
          if (hit.closest(".dbx-block") === e.currentTarget && !hit.closest("button, a, .dbx-locked")) pick(n);
        } : undefined}
        data-selected={n === selected && n.type !== "action_row"}>
        {pinOf(n) && <LockKeyhole size={13} aria-label="Locked" className="float-right"/>}
        {!compact && <button type="button" title={"Move " + labels[n.type]} {...drag}
          className="dbx-grip" onClick={() => pick(n)}><GripVertical size={14}/></button>}
        {box ? (
          <div className="dbx-container" {...dropZone(n.id, n.children)} data-over={over === "empty:" + n.id}
            style={{ borderLeft: n.accentColor != null ? "4px solid " + hexOf(n.accentColor) : undefined }}>
            <button type="button" className="dbx-handle" onClick={() => pick(n)}><Box size={13}/>{name(n)}</button>
            {n.children.map(block)}
            {n === markedContainer && mark}
            <div className="dbx-add-in">
              <AddComponentBar kinds={[...CHILD_BLOCK_KINDS, ...extra]} onAdd={k => pick(addChild(n.id, k), {}, true)}/>
            </div>
          </div>
        ) : content(n, vars)}
      </div>;
    }
    if (embeds) return <div className="dbx-root">
      {embeds.canvas(mark)}
      <div className="dbx-root" {...dropZone("root", roots)}>{model.components.map(block)}</div>
    </div>;
    return <div className="dbx-root" {...dropZone("root", roots)}>
      {model.components.map(n => block(n))}
      {markedContainer?.type !== "container" && mark}
      {automatic.map(n => block(n))}
      <div className="dbx-outside" data-over={over === "empty:root"}>
        <span className="dbx-handle"><Layers size={13}/> Outside</span>
        <button type="button" onClick={() => pick(addRoot("text"), {}, true)}>
          <Plus size={15}/> Drop here or add text outside
        </button>
      </div>
    </div>;
  }

  function switchMode(server: boolean) {
    if (templateView && templateView.server !== server) {
      select({});
      templateView.switchTo(server);
    }
    closePalette();
    setDetails(false);
    setActualSize(false);
    test(false);
  }

  const variableButton = raw != null && !!variables?.length && <button type="button" onMouseDown={e => e.preventDefault()}
    onClick={paletteOpen ? closePalette : openPalette} className="dbx-link"><Percent size={14}/> Variables</button>;
  const title = embeds?.title ?? (selected?.type === "action_row"
    ? selected.select ? "Dropdown" : (selected.buttons.find(b => b.id === selection.button) ?? selected.buttons[0])?.label || "Button"
    : source?.label ?? (selected && labels[selected.type]));
  return <div className="dbx-studio" ref={studio} data-compact={compact}>
    <div className="dbx-tools">
      {formatSwitch}
      <div className="dbx-modes">
        <button type="button" aria-pressed={!testing && !templateView?.server} onClick={() => switchMode(false)}>
          {templateView ? <><ShieldCheck/> Template</> : <><SlidersHorizontal/> Edit</>}
        </button>
        {templateView && <button type="button" aria-pressed={!testing && templateView.server} onClick={() => switchMode(true)}>
          <Server/> Server
        </button>}
        <button type="button" aria-pressed={testing} onClick={() => { closePalette(); setDetails(false); test(true); }}>
          <Play/> Preview
        </button>
      </div>
      {!testing ? <div className="ml-auto flex items-center gap-1">
        <button type="button" className={icon} title="Undo" disabled={!history.undo} onClick={history.undo}><Undo2 size={16}/></button>
        <button type="button" className={icon} title="Redo" disabled={!history.redo} onClick={history.redo}><Redo2 size={16}/></button>
      </div> : <div className="dbx-modes ml-auto">
        <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>PC</button>
        <button type="button" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>Mobile</button>
      </div>}
    </div>
    {!testing ? <div className="dbx-workspace">
      <div className="min-w-0" hidden={side}>
        <div className="dbx-caption">
          <span>{templateView?.server ? "Server version" : "Message"}</span>
          <span className="font-normal normal-case">{textOnly ? model.content?.length ?? 0 : usage.used} / {textOnly ? LIMITS.contentChars : usage.max} {usage.unit}</span>
        </div>
        <DiscordPreview {...preview} className="dbx-chat" renderBody={canvas}/>
        {textOnly ? null : embeds ? embeds.addBar(() => pick(addRoot("action_row"), {}, true)) :
        <div className="dbx-add"><AddComponentCards kinds={[...ROOT_BLOCK_KINDS, ...extra]} onAdd={k => pick(addRoot(k), {}, true)}/></div>}
      </div>
      <div className="dbx-side" hidden={compact && !side}>
        {compact ? <div className="dbx-settings-nav">
          <button type="button" ref={back} aria-label="Back to message" onClick={() => {
            revealBlock.current = true;
            setDetails(false);
            closePalette();
          }}>
            <ArrowLeft size={18} aria-hidden/> Back to message
          </button>
          <span>Settings</span>
        </div> : <div className="dbx-caption">Settings</div>}
        {paletteOpen && <VariablePalette variables={variables ?? []} onClose={closePalette} onInsert={raw != null ? insert : undefined}/>}
        {embeds?.title ? embeds.inspector(variableButton) : selected && move ? <div key={selected.id} className="dbx-inspector">
          <div className="dbx-path">
            {parent ? <button type="button" onClick={() => pick(parent)}>{name(parent)}</button> : "Message"}
            <ChevronRight size={13}/>{labels[selected.type]}
          </div>
          <div className="dbx-heading">
            <strong>{title}</strong>
            <button type="button" className={icon} title="Move up" disabled={!move.canUp} onClick={move.up}><ArrowUp size={16}/></button>
            <button type="button" className={icon} title="Move down" disabled={!move.canDown} onClick={move.down}><ArrowDown size={16}/></button>
          </div>
          {variableButton}
          {inspector(selected)}
          {selected.type !== "container" && containers.length > 0 && <label className="dbx-position">Position
            <span>
              <select value={zone} onChange={e => relocate(selected, e.target.value)}>
                <option value="root">Outside containers</option>
                {containers.map(c => <option key={c.id} value={c.id}>{name(c)}</option>)}
              </select>
              <ChevronDown size={16}/>
            </span>
          </label>}
          {templateView && !templateView.server && (selected.type === "text" || selected.type === "slot") && (templateView.allowPins || raw?.includes(templateView.footerToken ?? "%branding%")) && <div className="dbx-rights">
            <div><ShieldCheck size={16}/> Server permissions</div>
            {templateView.allowPins && <select aria-label="Server permissions" value={selected.pin ?? ""}
              onChange={e => updateNode(selected.id, { ...selected, pin: e.target.value as Pin || undefined })}>
              <option value="">Editable</option>
              <option value="top">Locked at the top</option>
              <option value="bottom">Locked at the bottom</option>
            </select>}
            {templateView.footerToken && raw?.includes(templateView.footerToken)
              ? "The platform always controls the branding line."
              : selected.pin ? "Servers keep this block at the chosen edge." : "Server managers can edit this block."}
          </div>}
          {!implicit && <button type="button" className={source?.required ? "dbx-link" : "dbx-remove"}
            onClick={() => { deleteNode(selected.id); select({}); setDetails(false); closePalette(); }}>
            {source?.required ? <><Undo2 size={14}/> Reset placement and style</> : <><Trash2 size={14}/> Remove {labels[selected.type]}</>}
          </button>}
        </div> : <div className="dbx-inspector text-muted-foreground">Select a block to edit it. Write directly in the message.</div>}
      </div>
      {compact && hasSelection && !side && <button type="button" className="dbx-sheet-toggle" onClick={() => setDetails(true)}>
        <SlidersHorizontal size={16}/> <span>{selected?.type === "container" ? name(selected) : title} · Settings</span> <ChevronRight size={16}/>
      </button>}
    </div> : <div className="dbx-device" style={{ maxWidth: previewWidth }}>
      {available < desktopWidth && <div className="dbx-device-size">
        <span>{device === "mobile" ? <Smartphone size={14}/> : <Monitor size={14}/>} {Math.round(previewWidth)} px</span>
        {fit < 1 && <button type="button" aria-label={actualSize ? "Fit preview to width" : "View at actual size"}
          title={actualSize ? "Fit preview to width" : "View at actual size"} onClick={() => setActualSize(!actualSize)}>
          {actualSize ? <ZoomOut size={15}/> : <ZoomIn size={15}/>} {actualSize ? 100 : Math.round(fit * 100)}%
        </button>}
      </div>}
      {/* Lay out at desktop width before scaling. Zoom keeps the scroll height
          in sync with late-loading media and collapsible sections. */}
      <div className="dbx-device-scroll" tabIndex={actualSize && fit < 1 ? 0 : undefined}>
        <div className="dbx-test" style={{ width: previewWidth, zoom: actualSize ? 1 : fit }} onClickCapture={e => {
          if (!(e.target as Element).closest(".dbx-fold summary, .dbx-source summary")) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}><DiscordPreview {...preview}/></div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Discord may show the message slightly differently on some devices.</p>
    </div>}
    {issues.map((issue, i) => <p key={i} className={issue.level === "error" ? "text-xs text-red-400" : "text-xs text-amber-400"}>
      {issue.path}: {issue.message}
    </p>)}
  </div>;
}
