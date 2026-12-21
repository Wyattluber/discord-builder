// The standalone Components V2 message builder (SCNX-style inline cards).
//
// Controlled component:  <DiscordMessageBuilder value={model} onChange={setModel} />
// Optional `variables` enables %var% insertion + preview substitution.
//
// Each block is an expandable card whose body IS its editor. Containers nest
// their children visually. Reorder within a list by dragging the ⠿ handle.
// A host that offers classic embeds (`formats`) gets the embed editor
// (EmbedEditor.tsx) in the same frame, with a switch when it offers both.

import { useMemo, useRef, useState } from "react";
import { orderPins, pinOf } from "./pins";
import { remaining, SlotSettings, slotsOf } from "./Slots";
import { countRendered, resolveSlots, type DynamicSource, type SlotNode } from "./dynamic";
import { serialize } from "./serialize";
import { LockKeyhole, Percent } from "lucide-react";
import { BlockBody, ContainerProps } from "./BlockBody";
import { SegmentToggle, type UploadFileFn, type UploadImageFn } from "./fields";
import { BuilderContext, PaletteContext, SyntaxContext, type BuilderIntegrations, type PaletteApi } from "./context";
import { PERCENT_PLACEHOLDERS, type PlaceholderSyntax } from "./syntax";
import { VariablePalette } from "./VariablePalette";
import { BlockCard, type DragProps, type MoveProps } from "./BlockCard";
import { AddComponentBar, AddComponentCards, BLOCK_ICONS } from "./AddComponent";
import { VisualEditor, useVisualHistory } from "./VisualEditor";
import { DiscordPreview } from "./DiscordPreview";
import { MentionNamesContext, useMentionNames } from "./mentions";
import { EmbedEditor } from "./EmbedEditor";
import { reorderList, useDragReorder, type DropPos } from "./reorder";
import { useIsCompact, useVisibleHeight } from "./useCompact";
import {
  BLOCK_LABELS,
  type BlockKind,
  CHILD_BLOCK_KINDS,
  LIMITS,
  ROOT_BLOCK_KINDS,
  emptyEmbedMessage,
  hexOf,
  makeButton,
  makeText,
  makeBlock,
  makeChildBlock,
  messageFormat,
  startingMessage,
} from "./constants";
import { applyVariableSamples, mergeVariables } from "./presets";
import { countComponents, countEmbedChars, isEmptyEmbed, validate } from "./serialize";
import type { ContainerChild, ContainerNode, MessageFormat, MessageModel, RootNode, TemplateVariable } from "./types";

const ROOT_ZONE = "root";

// Embed first: the familiar kind, the one most people start from
const FORMAT_OPTIONS: { value: MessageFormat; label: string }[] = [
  { value: "embeds", label: "Embeds" },
  { value: "components", label: "Components" },
];

function blankMessage(format: MessageFormat): MessageModel {
  return format === "embeds" ? emptyEmbedMessage() : startingMessage();
}

/** Nothing written yet: what a host's starter message looks like before the first edit. */
function isBlankMessage(model: MessageModel): boolean {
  if (messageFormat(model) === "embeds") {
    return !(model.content ?? "").trim() && model.components.length === 0 && (model.embeds ?? []).every(isEmptyEmbed);
  }
  const blankNode = (n: RootNode): boolean =>
    n.type === "text" ? !n.content.trim() : n.type === "container" ? n.children.every(blankNode) : false;
  return model.components.every(blankNode);
}

function summarize(node: RootNode): string {
  switch (node.type) {
    case "container":
      return `${node.children.length} block${node.children.length !== 1 ? "s" : ""}`;
    case "collapsible":
      return node.items.map(item => item.label).join(" · ").slice(0, 60);
    case "slot":
      return node.source;
    case "text":
      return node.content.split("\n")[0]?.slice(0, 40) || "(empty)";
    case "section":
      return node.texts[0]?.slice(0, 40) || "(empty)";
    case "separator":
      return node.divider ? "divider" : "spacing";
    case "action_row":
      if (node.select) return node.select.placeholder || "Dropdown";
      return `${node.buttons.length} button${node.buttons.length !== 1 ? "s" : ""}`;
    case "media_gallery":
      return `${node.items.length} image${node.items.length !== 1 ? "s" : ""}`;
    case "file":
      return node.url.replace(/^attachment:\/\//, "") || "file";
  }
}

export interface DiscordMessageBuilderProps {
  /** Edit both message formats directly in their preview. */
  editor?: "classic" | "visual";
  sources?: DynamicSource[];
  /** Optional, host-controlled scratch copy for comparing the server editing experience. */
  templateView?: { server: boolean; switchTo: (server: boolean) => void; allowPins?: boolean; footerToken?: string };
  value: MessageModel;
  onChange: (model: MessageModel) => void;
  /** What the editor offers: Components V2 blocks, classic embeds, or both
   *  with a switch. Defaults to components only. A stored message in a
   *  format left out here still opens, in its own format. */
  formats?: MessageFormat[] | ["text"];
  variables?: TemplateVariable[];
  /** How a variable is written in a text; defaults to %name%. */
  syntax?: PlaceholderSyntax;
  /** Real values for variable samples (bot name, guild name, …), fetched
   *  from the live instance by the host app. Keys are variable names. */
  sampleOverrides?: Record<string, string>;
  /** Enables the upload button on image fields; resolves to a public URL. */
  onUploadImage?: UploadImageFn;
  /** Enables the upload button on file blocks; resolves to a marker URL. */
  onUploadFile?: UploadFileFn;
  /** Bot identity shown in the preview header. */
  botName?: string;
  botAvatar?: string;
  /** Rendered under the message: what the bot appends on the free plan. */
  watermark?: string | null;
  /** Use the last container for hosts that append the footer there. */
  watermarkPosition?: "end" | "last-container";
  /** Optional channel list, user search and server emojis for the pickers. */
  integrations?: BuilderIntegrations;
  className?: string;
}

const DEFAULT_FORMATS: MessageFormat[] = ["components"];

export function DiscordMessageBuilder({ value: incoming, onChange, editor = "classic", sources = [], templateView, formats = DEFAULT_FORMATS, variables, syntax = PERCENT_PLACEHOLDERS, sampleOverrides, onUploadImage, onUploadFile, botName, botAvatar, watermark, watermarkPosition, integrations, className = "" }: DiscordMessageBuilderProps) {
  const textOnly = formats[0] === "text";
  const offered: MessageFormat[] = formats[0] === "text" ? ["embeds"] : formats.length > 0 ? formats as MessageFormat[] : DEFAULT_FORMATS;
  // A blank starter in a format the host does not offer (a fallback built
  // with startingMessage on an embeds-only page) opens as an empty message in
  // the first format it does; anything with content opens as it is. Keyed on
  // the joined list, so an inline `formats` array does not mint new ids.
  const stored = useMemo(
    () => {
      if (textOnly && (messageFormat(incoming) !== "embeds" || incoming.embeds?.length) && isBlankMessage(incoming)) return { format: "embeds" as const, content: "", embeds: [], components: [] };
      return offered.includes(messageFormat(incoming)) || !isBlankMessage(incoming) ? incoming : blankMessage(offered[0]);
    },
    [incoming, offered.join(), textOnly],
  );
  const format = messageFormat(stored);
  const visual = editor === "visual" || textOnly;
  // Give automatic actions the same editing surface as explicit placements.
  // Stable IDs keep selection intact even when the host refreshes the list.
  const automatic: SlotNode[] = visual && format === "components" ? remaining(stored, sources).filter(s => s.required).map(s => ({
    type: "slot", id: "automatic:" + s.key, source: s.key, layout: "auto", visible: 3,
  })) : [];
  const value = automatic.length ? { ...stored, components: [...stored.components, ...automatic] } : stored;
  // The other format's message while this editor is open, so switching back
  // and forth loses nothing; only the active one reaches onChange.
  const stash = useRef<Partial<Record<MessageFormat, MessageModel>>>({});
  const switchable = FORMAT_OPTIONS.filter((o) => offered.includes(o.value) || o.value === format || stash.current[o.value]);
  const switchFormat = (next: MessageFormat) => {
    if (next === format) return;
    stash.current[format] = stored;
    setPaletteOpen(false);
    const previous = stash.current[next];
    if (previous) return onChange(previous);
    // Seed each format once from the draft. Rich blocks stay in their tab.
    const starter = blankMessage(next);
    if (next === "components" && stored.content) {
      starter.components = [makeText(stored.content)];
    } else if (next === "embeds") {
      const first = stored.components[0];
      if (first?.type === "text") starter.content = first.content;
    }
    onChange(starter);
  };

  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const dragFor = useDragReorder();
  // Single-column layout: editor and preview share the width as tabs.
  const compact = useIsCompact();
  const [pane, setPane] = useState<"editor" | "preview">("editor");

  // Variable palette: open next to the preview; a click there copies.
  const [paletteOpen, setPaletteOpen] = useState(false);
  const paletteApi = useMemo<PaletteApi>(() => ({ open: () => setPaletteOpen(true) }), []);

  // The preview column scrolls on its own, no taller than what its scroll
  // container shows, so a long message no longer drags it along unevenly.
  const previewRef = useRef<HTMLDivElement>(null);
  const previewMax = useVisibleHeight(previewRef, !compact);

  // Exactly what the host offered, deduped, with live values from
  // sampleOverrides replacing the placeholder samples. The builder adds no
  // variables of its own: without `variables` there is nothing to insert and
  // every variable affordance stays hidden.
  const allVariables = useMemo(
    () => applyVariableSamples(
      mergeVariables(variables).map((v) => ({ ...v, group: v.group ?? "This message" })),
      sampleOverrides,
    ),
    [variables, sampleOverrides],
  );
  // Mentions by name, in the preview and in the text boxes
  const previewMentions = useMentionNames({
    model: value,
    channels: integrations?.mentionChannels ?? integrations?.channels,
    roles: integrations?.roles,
    resolveUsers: integrations?.resolveUsers,
  });

  const admin = !!templateView && !templateView.server;
  const history = useVisualHistory(stored, onChange, visual, admin, automatic);
  const set = (components: RootNode[]) => visual ? history.commit({ ...value, components }) : onChange(orderPins({ components }, admin ? undefined : value));
  const toggle = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // ── tree mutations ─────────────────────────────────────────────
  function updateNode(id: string, next: RootNode) {
    set(
      value.components.map((node) => {
        if (node.id === id) return next;
        if (node.type === "container") return { ...node, children: node.children.map((c) => (c.id === id ? (next as ContainerChild) : c)) };
        return node;
      }),
    );
  }

  function deleteNode(id: string) {
    set(
      value.components
        .filter((n) => n.id !== id)
        .map((n) => (n.type === "container" ? { ...n, children: n.children.filter((c) => c.id !== id) } : n)),
    );
  }

  // A platform template may end in a dedicated footer and divider. Leave
  // those together when adding a block. The template author can still move them.
  function append<T extends RootNode>(list: T[], block: T): T[] {
    const token = visual && templateView?.footerToken;
    const last = list.at(-1);
    if (!token || last?.type !== "text" || last.content.trim().replace(/^-#\s+/, "") !== token) return [...list, block];
    const index = list.length - (list.at(-2)?.type === "separator" ? 2 : 1);
    return [...list.slice(0, index), block, ...list.slice(index)];
  }

  function addRoot(kind: BlockKind) {
    const block = makeBlock(kind);
    if (block.type === "action_row" && integrations?.actionEditor === null) block.buttons = [makeButton("link")];
    if (block.type === "slot") block.source = remaining(value, sources)[0]?.key ?? "";
    set(append(stored.components, block));
    return block;
  }

  function addChild(containerId: string, kind: BlockKind) {
    const child = makeChildBlock(kind as Exclude<BlockKind, "container">);
    if (child.type === "slot") child.source = remaining(value, sources)[0]?.key ?? "";
    set(value.components.map((n) => (n.id === containerId && n.type === "container" ? { ...n, children: append(n.children, child) } : n)));
    return child;
  }

  // ── drag reordering (within a single zone, applied once on drop) ──
  function reorder(zone: string, fromId: string, toId: string, pos: DropPos) {
    if (zone === ROOT_ZONE) set(reorderList(value.components, fromId, toId, pos));
    else set(value.components.map((n) => (n.id === zone && n.type === "container" ? { ...n, children: reorderList(n.children, fromId, toId, pos) } : n)));
  }

  // ── arrow reordering (the touch-friendly path, same zones as dragging) ──
  function siblingsOf(zone: string): { id: string }[] {
    if (zone === ROOT_ZONE) return value.components;
    const container = value.components.find((n) => n.id === zone && n.type === "container");
    return container?.type === "container" ? container.children : [];
  }

  function moveNode(zone: string, id: string, dir: -1 | 1) {
    const shift = <T extends { id: string }>(list: T[]): T[] => {
      const from = list.findIndex((x) => x.id === id);
      const to = from + dir;
      if (from < 0 || to < 0 || to >= list.length) return list;
      const copy = [...list];
      [copy[from], copy[to]] = [copy[to], copy[from]];
      return copy;
    };
    if (zone === ROOT_ZONE) set(shift(value.components));
    else set(value.components.map((n) => (n.id === zone && n.type === "container" ? { ...n, children: shift(n.children) } : n)));
  }

  function movePropsFor(zone: string, id: string): MoveProps {
    const list = siblingsOf(zone);
    const i = list.findIndex((x) => x.id === id);
    return {
      canUp: i > 0,
      canDown: i >= 0 && i < list.length - 1,
      up: () => moveNode(zone, id, -1),
      down: () => moveNode(zone, id, 1),
    };
  }

  function dragPropsFor(zone: string, id: string): DragProps {
    return dragFor(zone, id, (fromId, toId, pos) => reorder(zone, fromId, toId, pos));
  }

  // ── render one block (recurses for containers) ─────────────────
  function renderBlock(node: RootNode, zone: string) {
    if (!admin && pinOf(node) && (node.type === "text" || node.type === "slot")) {
      return <div className="flex items-center gap-2 p-3 text-sm text-muted-foreground" key={node.id}>
        <LockKeyhole size={14} aria-label="Locked"/>
        {node.type === "text" ? node.content : sources.find(s => s.key === node.source)?.label}
      </div>;
    }
    const isCollapsed = collapsed.has(node.id);
    const Icon = BLOCK_ICONS[node.type];

    if (node.type === "container") {
      const container = node as ContainerNode;
      const accent = hexOf(container.accentColor);
      return (
        <BlockCard
          key={node.id}
          icon={Icon}
          title={BLOCK_LABELS.container}
          summary={summarize(node)}
          accentDot={accent}
          accentBorder={accent}
          collapsed={isCollapsed}
          onToggle={() => toggle(node.id)}
          onDelete={() => deleteNode(node.id)}
          drag={dragPropsFor(zone, node.id)}
          move={movePropsFor(zone, node.id)}
          compact={compact}
        >
          <div className="space-y-3">
            <ContainerProps node={container} onChange={(n) => updateNode(node.id, n)} />
            <div className="divide-y divide-border/40 rounded-md border border-border/50">
              {container.children.length === 0 ? (
                <p className="px-3 py-2 text-xs text-muted-foreground">Empty container. Add a block below.</p>
              ) : (
                container.children.map((child) => renderBlock(child, container.id))
              )}
              <div className="px-3 py-2">
                <AddComponentBar kinds={CHILD_BLOCK_KINDS} onAdd={(k) => addChild(container.id, k)} />
              </div>
            </div>
          </div>
        </BlockCard>
      );
    }

    return (
      <BlockCard
        key={node.id}
        icon={Icon}
        title={BLOCK_LABELS[node.type]}
        summary={summarize(node)}
        collapsed={isCollapsed}
        onToggle={() => toggle(node.id)}
        onDelete={() => deleteNode(node.id)}
        drag={dragPropsFor(zone, node.id)}
        move={movePropsFor(zone, node.id)}
        compact={compact}
      >
        {node.type === "slot" ? <SlotSettings node={node} allowed={sources.filter(s => node.source === s.key || remaining(value, sources).includes(s))}
          change={n => updateNode(node.id, n)} /> :
          <BlockBody node={node} onChange={(n) => updateNode(node.id, n)} variables={allVariables} onUpload={onUploadImage} onUploadFile={onUploadFile} />}
      </BlockCard>
    );
  }

  const issues = validate(stored);
  const slots = slotsOf(value);
  const total = format === "components" && (sources.length || slots.length)
    ? countRendered(resolveSlots(serialize(value).components as Record<string, unknown>[], sources, false))
    : countComponents(value.components);
  if (total > LIMITS.totalComponents && countComponents(stored.components) <= LIMITS.totalComponents)
    issues.push({level:"error",path:"Message",message:"Too many components. Use a dropdown or remove blocks."});
  if (slots.some((n, i) => slots.findIndex(other => other.source === n.source) !== i || !sources.some(s => s.key === n.source)))
    issues.push({level:"warning",path:"Message",message:"Missing or duplicate dynamic blocks will be skipped."});
  const errors = issues.filter((i) => i.level === "error");
  const warnings = issues.filter((i) => i.level === "warning");
  // What the header counts: components against 40, or embed text against 6000
  const usage = format === "embeds"
    ? { used: countEmbedChars(value.embeds ?? []), max: LIMITS.embedTotalChars, unit: "characters" }
    : { used: total, max: LIMITS.totalComponents, unit: "components" };

  // Below `lg` both panes claim the full width, so only one is shown at a time.
  const showEditor = !compact || pane === "editor";
  const showPreview = !compact || pane === "preview";

  return (
    <BuilderContext.Provider value={integrations ?? {}}>
    <SyntaxContext.Provider value={syntax}>
    <PaletteContext.Provider value={paletteApi}>
    <MentionNamesContext.Provider value={previewMentions}>
    <div className={className}>
      {visual ? (
        <VisualEditor key={format} textOnly={textOnly}
          preview={{ model: stored, sources, variables: allVariables, syntax, mentions: previewMentions, botName, botAvatar, watermark, watermarkPosition }}
          automatic={automatic} history={history} compact={compact} issues={issues} usage={usage}
          onUpload={onUploadImage} onUploadFile={onUploadFile}
          updateNode={updateNode} deleteNode={deleteNode} addRoot={addRoot} addChild={addChild}
          moveFor={movePropsFor}
          formatSwitch={switchable.length > 1 && <SegmentToggle options={switchable} value={format} onChange={switchFormat} />}
          templateView={format === "components" ? templateView : undefined} paletteOpen={paletteOpen} closePalette={() => setPaletteOpen(false)}
          openPalette={() => setPaletteOpen(true)}
        />
      ) : <>
      {compact && (
        <div className="mb-3 flex rounded-lg border border-border/60 bg-card p-1 text-sm">
          {(["editor", "preview"] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setPane(id)}
              aria-pressed={pane === id}
              className={`flex-1 rounded-md py-2 font-medium capitalize transition-colors ${
                pane === id ? "bg-dbx-accent-600 text-white" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {id}
              {/* Errors live in the preview pane – surface them on the tab so
                  they are not hidden behind a switch. */}
              {id === "preview" && errors.length > 0 && (
                <span className={`ml-1.5 rounded px-1.5 py-0.5 text-[11px] ${pane === id ? "bg-white/20" : "bg-red-500/15 text-red-400"}`}>
                  {errors.length}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
      {/* grid-cols-1 (= minmax(0,1fr)) and not the implicit auto column: an
          auto track is at least as wide as its min-content, which on a phone
          pushes the whole editor past the dialog edge. */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
      <div className={showEditor ? "space-y-3" : "hidden"}>
        {compact && paletteOpen && (
          <VariablePalette variables={allVariables} onClose={() => setPaletteOpen(false)} />
        )}
        {switchable.length > 1 && (
          <div className="w-fit">
            <SegmentToggle options={switchable} value={format} onChange={switchFormat} />
          </div>
        )}
        {format === "embeds" ? (
          <EmbedEditor model={value} onChange={onChange} variables={allVariables} onUploadImage={onUploadImage} compact={compact} />
        ) : (
          <>
            {/* One panel, blocks as rows. Rows are the list; the panel is the frame. */}
            <div className="divide-y divide-border/40 overflow-hidden rounded-lg border border-border/60 bg-card">
              {value.components.map((node) => renderBlock(node, ROOT_ZONE))}
              {value.components.length === 0 && (
                <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                  No blocks yet. Add one below.
                </p>
              )}
            </div>
            <AddComponentCards kinds={ROOT_BLOCK_KINDS} onAdd={addRoot} />
          </>
        )}
      </div>

      <div
        ref={previewRef}
        style={previewMax ? { maxHeight: previewMax } : undefined}
        className={`space-y-2 lg:sticky lg:top-4 lg:self-start lg:overflow-y-auto lg:overscroll-contain ${showPreview ? "" : "hidden"}`}
      >
        {!compact && paletteOpen && (
          <VariablePalette variables={allVariables} onClose={() => setPaletteOpen(false)} />
        )}
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Preview</span>
          <span className="flex items-center gap-3 text-xs text-muted-foreground">
            {!paletteOpen && allVariables.length > 0 && (
              // On a phone the list sits above the blocks, so the press
              // goes there instead of opening it out of sight
              <button
                type="button"
                onClick={() => { setPaletteOpen(true); if (compact) setPane("editor"); }}
                className="flex items-center gap-1 text-dbx-accent-300 hover:text-dbx-accent-200"
              >
                <Percent className="h-3 w-3" /> Variables
              </button>
            )}
            <span className={usage.used > usage.max ? "text-red-400" : ""}>
              {usage.used} / {usage.max} {usage.unit}
            </span>
          </span>
        </div>
        <DiscordPreview model={value} sources={sources} variables={allVariables} syntax={syntax} mentions={previewMentions} botName={botName} botAvatar={botAvatar} watermark={watermark} watermarkPosition={watermarkPosition} />
        <p className="text-[11px] leading-snug text-muted-foreground/70">
          Discord may show the message slightly differently on some devices.
        </p>
        {(errors.length > 0 || warnings.length > 0) && (
          <div className="space-y-1 rounded-lg border border-border/50 bg-card p-2 text-xs">
            {errors.map((e, i) => (
              <div key={`e${i}`} className="text-red-400">● {e.path}: {e.message}</div>
            ))}
            {warnings.map((w, i) => (
              <div key={`w${i}`} className="text-amber-400">● {w.path}: {w.message}</div>
            ))}
          </div>
        )}
      </div>
      </div>
      </>}
    </div>
    </MentionNamesContext.Provider>
    </PaletteContext.Provider>
    </SyntaxContext.Provider>
    </BuilderContext.Provider>
  );
}
