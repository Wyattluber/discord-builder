// The editor body shown inside each expanded block card. Container-level props
// (accent / spoiler) live in ContainerProps; its children are rendered by the
// orchestrator so they can nest visually.

import { useState } from "react";
import { AddComponentBar } from "./AddComponent";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "./ui";
import { DiscordActionEditor } from "./ButtonActions";
import { ColorField } from "./ColorField";
import { BLOCK_LABELS, BUTTON_STYLE_OPTIONS, ITEM_BLOCK_KINDS, LIMITS, makeBlock, makeButton, makeCollapsibleItem, uid } from "./constants";
import { useBuilderIntegrations } from "./context";
import { FieldLabel, FileField, ImageField, MarkdownField, SegmentToggle, SwitchRow, TextField, type UploadFileFn, type UploadImageFn } from "./fields";
import type {
  ActionRowNode,
  ButtonNode,
  ButtonStyleName,
  CollapsibleChild,
  CollapsibleItem,
  CollapsibleNode,
  ContainerNode,
  FileNode,
  MediaGalleryNode,
  RootNode,
  SectionNode,
  SeparatorNode,
  TemplateVariable,
  TextNode,
} from "./types";

// ── button editor ────────────────────────────────────────────────
export function ButtonEditor({ button, onChange, variables }: { button: ButtonNode; onChange: (b: ButtonNode) => void; variables?: TemplateVariable[] }) {
  const set = (patch: Partial<ButtonNode>) => onChange({ ...button, ...patch });
  const { savedActions, actionEditor } = useBuilderIntegrations();
  // The click behaviour is the host's vocabulary; ours is only the default,
  // and null means the host answers no clicks
  const ActionEditor = actionEditor === null ? null : (actionEditor ?? DiscordActionEditor);
  const listId = `saved-actions-${button.id}`;
  const applySaved = (customId: string) => {
    const s = (savedActions ?? []).find((x) => x.customId === customId);
    if (s) set({ customId: s.customId, action: s.action });
  };
  const matchesSaved = (savedActions ?? []).some((s) => s.customId === (button.customId ?? "").trim());
  return (
    <div className="space-y-2 rounded-md border border-border/60 bg-muted/20 p-2">
      <div className="space-y-1">
        <FieldLabel>Style</FieldLabel>
        <SegmentToggle
          options={BUTTON_STYLE_OPTIONS}
          value={button.style}
          onChange={(style: ButtonStyleName) => {
            if (style === "link") set({ style, url: button.url ?? "https://", customId: undefined, action: undefined });
            else set({ style, customId: button.customId ?? "", url: undefined });
          }}
        />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <TextField label="Label" value={button.label ?? ""} onChange={(v) => set({ label: v })} placeholder="Click me" max={LIMITS.buttonLabelChars} />
        <TextField label="Emoji" value={button.emoji ?? ""} onChange={(v) => set({ emoji: v || undefined })} placeholder="🎉" />
      </div>
      {button.style === "link" ? (
        <TextField label="URL" value={button.url ?? ""} onChange={(v) => set({ url: v })} placeholder="https://example.com" />
      ) : (
        <div className="space-y-1">
          {savedActions && savedActions.length > 0 && (
            <div className="flex items-center gap-2">
              <select
                value=""
                onChange={(e) => { if (e.target.value) applySaved(e.target.value); }}
                className="h-8 flex-1 rounded-md border border-border/60 bg-background px-2 text-xs"
                title="Use a saved button action"
              >
                <option value="">Use a saved action…</option>
                {savedActions.map((s) => (
                  <option key={s.customId} value={s.customId}>{s.label || s.customId}</option>
                ))}
              </select>
            </div>
          )}
          <FieldLabel>Custom ID (identifies the button for the bot)</FieldLabel>
          <input
            list={listId}
            value={button.customId ?? ""}
            onChange={(e) => set({ customId: e.target.value })}
            placeholder="my_button_id"
            className="h-8 w-full rounded-md border border-border/60 bg-background px-2 text-xs"
          />
          <datalist id={listId}>
            {(savedActions ?? []).map((s) => (
              <option key={s.customId} value={s.customId}>{s.label || s.customId}</option>
            ))}
          </datalist>
          {matchesSaved && (
            <button
              type="button"
              onClick={() => applySaved((button.customId ?? "").trim())}
              className="text-[11px] text-dbx-accent-400 hover:underline"
            >
              A saved action uses this ID. Load it
            </button>
          )}
        </div>
      )}
      {button.style !== "link" && ActionEditor && (
        <ActionEditor
          action={button.action}
          onChange={(action) => set({ action })}
          variables={variables}
        />
      )}
      <SwitchRow label="Disabled" checked={!!button.disabled} onChange={(v) => set({ disabled: v })} />
    </div>
  );
}

// ── container props (children rendered by the orchestrator) ──────
export function ContainerProps({ node, onChange }: { node: ContainerNode; onChange: (n: ContainerNode, gesture?: symbol) => void }) {
  return (
    <div className="space-y-2">
      <ColorField label="Accent color" value={node.accentColor} onChange={(accentColor, gesture) => onChange({ ...node, accentColor }, gesture)} />
      <SwitchRow label="Spoiler (blur until clicked)" checked={!!node.spoiler} onChange={(v) => onChange({ ...node, spoiler: v })} />
    </div>
  );
}

// ── per-type bodies ──────────────────────────────────────────────
function TextBody({ node, onChange, variables, folded }: { folded?: boolean; node: TextNode; onChange: (n: TextNode) => void; variables?: TemplateVariable[] }) {
  return <MarkdownField value={node.content} onChange={(content) => onChange({ ...node, content })} variables={variables} rows={5} placeholder={folded ? "Content shown when expanded…" : "## Heading\nBody text with **bold**…"} />;
}

function SeparatorBody({ node, onChange }: { node: SeparatorNode; onChange: (n: SeparatorNode) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
      <SwitchRow label="Divider line" checked={node.divider} onChange={(v) => onChange({ ...node, divider: v })} />
      <div className="flex items-center gap-2">
        <FieldLabel>Spacing</FieldLabel>
        <SegmentToggle
          options={[{ value: "small", label: "Small" }, { value: "large", label: "Large" }]}
          value={node.spacing}
          onChange={(spacing) => onChange({ ...node, spacing })}
        />
      </div>
    </div>
  );
}

function SectionBody({ node, onChange, variables, onUpload, inline }: { inline?: boolean; node: SectionNode; onChange: (n: SectionNode) => void; variables?: TemplateVariable[]; onUpload?: UploadImageFn }) {
  const setText = (i: number, v: string) => onChange({ ...node, texts: node.texts.map((t, k) => (k === i ? v : t)) });
  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {node.texts.map((t, i) => (
          <div key={i} className="flex items-start gap-1">
            <div className="min-w-0 flex-1">
              {inline ? <span className="text-xs">Text line {i + 1}</span> : <MarkdownField label={`Text line ${i + 1}`} value={t} onChange={(v) => setText(i, v)} variables={variables} rows={2} />}
            </div>
            {node.texts.length > 1 && (
              <Button variant="ghost" size="icon" className={inline ? "h-6 w-6" : "mt-5"} onClick={() => onChange({ ...node, texts: node.texts.filter((_, k) => k !== i) })}>
                <Trash2 className="h-4 w-4 text-red-400" />
              </Button>
            )}
          </div>
        ))}
        {node.texts.length < LIMITS.sectionTexts && (
          <Button variant="outline" size="sm" onClick={() => onChange({ ...node, texts: [...node.texts, ""] })}>
            <Plus className="mr-1 h-3 w-3" /> Add line
          </Button>
        )}
      </div>

      <div className="space-y-1">
        <FieldLabel>Accessory</FieldLabel>
        <SegmentToggle
          options={[{ value: "button", label: "Button" }, { value: "thumbnail", label: "Thumbnail" }]}
          value={node.accessory.kind}
          onChange={(kind) =>
            onChange({ ...node, accessory: kind === "button" ? { kind: "button", button: makeButton("secondary") } : { kind: "thumbnail", url: "https://" } })
          }
        />
      </div>

      {node.accessory.kind === "button" ? (
        <ButtonEditor button={node.accessory.button} variables={variables} onChange={(button) => onChange({ ...node, accessory: { kind: "button", button } })} />
      ) : (
        (() => {
          const thumb = node.accessory;
          return (
            <div className="space-y-2">
              <ImageField label="Thumbnail image" value={thumb.url} onUpload={onUpload} onChange={(url) => onChange({ ...node, accessory: { ...thumb, url } })} />
              <TextField label="Description (alt text)" value={thumb.description ?? ""} onChange={(description) => onChange({ ...node, accessory: { ...thumb, description } })} />
            </div>
          );
        })()
      )}
    </div>
  );
}

function ActionRowBody({ node, onChange, variables }: { node: ActionRowNode; onChange: (n: ActionRowNode) => void; variables?: TemplateVariable[] }) {
  if (node.select) {
    const menu = node.select;
    const set = (patch: Partial<typeof menu>) => onChange({ ...node, select: { ...menu, ...patch } });
    return <div className="space-y-3">
      <TextField label="Dropdown ID" value={menu.custom_id} max={100} onChange={custom_id => set({ custom_id })}/>
      <TextField label="Placeholder" value={menu.placeholder ?? ""} max={150} onChange={placeholder => set({ placeholder })}/>
      <SwitchRow label="Disabled" checked={!!menu.disabled} onChange={disabled => set({ disabled })}/>
      {menu.options.map((o, i) => {
        const edit = (values: Partial<typeof o>) => set({ options: menu.options.map(item => item === o ? { ...o, ...values } : item) });
        return <div key={i} className="space-y-2 border-t border-border pt-3">
          <TextField label={"Option " + (i + 1)} value={o.label} max={100} onChange={label => edit({ label })}/>
          <TextField label="Value" value={o.value} max={100} onChange={value => edit({ value })}/>
          <TextField label="Description" value={o.description ?? ""} max={100} onChange={description => edit({ description: description || undefined })}/>
          {menu.options.length > 1 && <button type="button" className="dbx-remove"
            onClick={() => set({ options: menu.options.filter(item => item !== o) })}>Remove option</button>}
        </div>;
      })}
      {menu.options.length < 25 && <button type="button" className="dbx-link"
        onClick={() => set({ options: [...menu.options, { label: "", value: "" }] })}>+ Option</button>}
    </div>;
  }
  return (
    <div className="space-y-3">
      {node.buttons.map((b, i) => (
        <div key={b.id} className="space-y-1">
          <div className="flex items-center justify-between">
            <FieldLabel>Button {i + 1}</FieldLabel>
            {node.buttons.length > 1 && (
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onChange({ ...node, buttons: node.buttons.filter((_, k) => k !== i) })}>
                <Trash2 className="h-3.5 w-3.5 text-red-400" />
              </Button>
            )}
          </div>
          <ButtonEditor button={b} variables={variables} onChange={(nb) => onChange({ ...node, buttons: node.buttons.map((x, k) => (k === i ? nb : x)) })} />
        </div>
      ))}
      {node.buttons.length < LIMITS.actionRowButtons && (
        <Button variant="outline" size="sm" onClick={() => onChange({ ...node, buttons: [...node.buttons, makeButton("primary")] })}>
          <Plus className="mr-1 h-3 w-3" /> Add button
        </Button>
      )}
    </div>
  );
}

function MediaGalleryBody({ node, onChange, onUpload }: { node: MediaGalleryNode; onChange: (n: MediaGalleryNode) => void; onUpload?: UploadImageFn }) {
  const setItem = (i: number, patch: Partial<MediaGalleryNode["items"][number]>) =>
    onChange({ ...node, items: node.items.map((it, k) => (k === i ? { ...it, ...patch } : it)) });
  return (
    <div className="space-y-3">
      {node.items.map((it, i) => (
        <div key={it.id} className="space-y-2 rounded-md border border-border/60 bg-muted/20 p-2">
          <div className="flex items-center justify-between">
            <FieldLabel>Image {i + 1}</FieldLabel>
            {node.items.length > 1 && (
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onChange({ ...node, items: node.items.filter((_, k) => k !== i) })}>
                <Trash2 className="h-3.5 w-3.5 text-red-400" />
              </Button>
            )}
          </div>
          <ImageField label="Image" value={it.url} onUpload={onUpload} onChange={(url) => setItem(i, { url })} />
          <TextField label="Description (optional)" value={it.description ?? ""} onChange={(description) => setItem(i, { description })} max={1024} />
          <SwitchRow label="Spoiler" checked={!!it.spoiler} onChange={(spoiler) => setItem(i, { spoiler })} />
        </div>
      ))}
      {node.items.length < LIMITS.galleryItems && (
        <Button variant="outline" size="sm" onClick={() => onChange({ ...node, items: [...node.items, { id: uid("img"), url: "https://" }] })}>
          <Plus className="mr-1 h-3 w-3" /> Add image
        </Button>
      )}
    </div>
  );
}

function FileBody({ node, onChange, onUploadFile }: { node: FileNode; onChange: (n: FileNode) => void; onUploadFile?: UploadFileFn }) {
  return (
    <div className="space-y-2">
      <FileField label="File" value={node.url} onUpload={onUploadFile} onChange={(url) => onChange({ ...node, url })} />
      <p className="text-[11px] text-muted-foreground">
        {onUploadFile
          ? "Upload a file, or paste an attachment:// reference. Uploaded files are attached automatically when sent."
          : "Use a file attached when sending, for example attachment://image.png"}
      </p>
      <SwitchRow label="Spoiler" checked={!!node.spoiler} onChange={(spoiler) => onChange({ ...node, spoiler })} />
    </div>
  );
}

// Body for any non-container block (container handled by the orchestrator).
export function BlockBody({
  node,
  onChange,
  variables,
  onUpload,
  onUploadFile,
  inlineSection,
  folded,
}: {
  folded?: boolean;
  inlineSection?: boolean;
  node: Exclude<RootNode, ContainerNode>;
  onChange: (n: RootNode) => void;
  variables?: TemplateVariable[];
  onUpload?: UploadImageFn;
  onUploadFile?: UploadFileFn;
}) {
  switch (node.type) {
    case "collapsible":
      return <CollapsibleBody node={node} onChange={onChange} variables={variables} onUpload={onUpload} onUploadFile={onUploadFile}/>;
    case "text":
      return <TextBody node={node} onChange={onChange} variables={variables} folded={folded} />;
    case "separator":
      return <SeparatorBody node={node} onChange={onChange} />;
    case "section":
      return <SectionBody inline={inlineSection} node={node} onChange={onChange} variables={variables} onUpload={onUpload} />;
    case "action_row":
      return <ActionRowBody node={node} onChange={onChange} variables={variables} />;
    case "media_gallery":
      return <MediaGalleryBody node={node} onChange={onChange} onUpload={onUpload} />;
    case "file":
      return <FileBody node={node} onChange={onChange} onUploadFile={onUploadFile} />;
  }
}

function shifted<T>(list: T[], index: number, step: number) {
  const copy = [...list];
  const [entry] = copy.splice(index, 1);
  copy.splice(index + step, 0, entry);
  return copy;
}

function ItemTools({ label, index, count, move, remove }: {
  label: string; index: number; count: number; move: (step: number) => void; remove: () => void;
}) {
  return <div className="dbx-item-tools">
    <strong>{label}</strong>
    <button type="button" title={"Move " + label + " up"} disabled={!index} onClick={() => move(-1)}><ArrowUp size={14}/></button>
    <button type="button" title={"Move " + label + " down"} disabled={index === count - 1} onClick={() => move(1)}><ArrowDown size={14}/></button>
    <button type="button" title={"Remove " + label} disabled={count === 1} onClick={remove}><Trash2 size={14}/></button>
  </div>;
}

export function CollapsibleBody({node, onChange, variables, onUpload, onUploadFile, active, onSelect, inline}: {
  node: CollapsibleNode; onChange: (node: CollapsibleNode) => void;
  variables?: TemplateVariable[]; onUpload?: UploadImageFn; onUploadFile?: UploadFileFn;
  active?: string; onSelect?: (id: string) => void; inline?: boolean;
}) {
  const [current, setCurrent] = useState("");
  const [descriptionFor, setDescriptionFor] = useState("");
  const select = onSelect ?? setCurrent;
  const items = node.items;
  const item = items.find(it => it.id === (active ?? current)) ?? items[0];
  const index = items.indexOf(item);
  const replace = (next: CollapsibleItem[]) => onChange({ ...node, items: next });
  const patch = (update: Partial<CollapsibleItem>) => replace(items.map(it => it === item ? { ...it, ...update } : it));
  function add() {
    const next = makeCollapsibleItem();
    replace([...items, next]);
    select(next.id);
  }
  return <div className="dbx-fold-settings space-y-3">
    <div className="dbx-item-tabs">
      {items.map((it, i) => <button key={it.id} type="button" title={it.label} aria-pressed={it === item}
        onClick={() => select(it.id)}>{i+1}</button>)}
      {items.length < LIMITS.collapsibleItems && <button type="button" onClick={add}><Plus size={14}/> Add item</button>}
    </div>
    {item && <div key={item.id} className="space-y-3">
      <ItemTools label={"Item " + (index + 1)} index={index} count={items.length}
        move={step => { replace(shifted(items, index, step)); select(item.id); }}
        remove={() => { const rest = items.filter(it => it !== item); replace(rest); select(rest[Math.min(index, rest.length - 1)].id); }}/>
      <TextField label="Title" placeholder="More details" value={item.label} max={LIMITS.collapsibleLabelChars} onChange={label => patch({label})}/>
      {item.description || descriptionFor === item.id ? (
        <div className="space-y-1">
          <TextField label="Description" placeholder="Short summary" value={item.description} max={LIMITS.collapsibleLabelChars}
            onChange={description => { setDescriptionFor(item.id); patch({description}); }}/>
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="text-xs text-muted-foreground">Visible even when collapsed.</span>
            <button type="button" className="dbx-link" onClick={() => {
              setDescriptionFor("");
              if (item.description) patch({description:""});
            }}>Remove description</button>
          </div>
        </div>
      ) : (
        <button type="button" className="dbx-link" onClick={() => setDescriptionFor(item.id)}>
          <Plus size={14}/> Add description
        </button>
      )}
      <SwitchRow label="Expanded by default" checked={item.expanded} onChange={expanded => patch({expanded})}/>
      <FieldLabel>Only visible when expanded</FieldLabel>
      {item.children.map((child, i) => <div key={child.id} className="space-y-2 border-t border-border pt-2">
        <ItemTools label={BLOCK_LABELS[child.type]} index={i} count={item.children.length}
          move={step => patch({children:shifted(item.children, i, step)})}
          remove={() => patch({children:item.children.filter(c => c !== child)})}/>
        {inline && child.type === "text"
          ? <p className="text-xs text-muted-foreground">Edit this text in the message.</p>
          : <BlockBody folded node={child} variables={variables} onUpload={onUpload} onUploadFile={onUploadFile}
            onChange={next => patch({children:item.children.map(c => c === child ? next as CollapsibleChild : c)})}/>}
      </div>)}
      <div className="dbx-add-in"><AddComponentBar kinds={ITEM_BLOCK_KINDS} onAdd={kind =>
        patch({children:[...item.children, makeBlock(kind) as CollapsibleChild]})}/></div>
    </div>}
  </div>;
}
