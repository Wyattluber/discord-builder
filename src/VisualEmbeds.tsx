import type { ReactNode, RefObject } from "react";
import { ArrowDown, ArrowUp, ChevronRight, GripVertical, LayoutPanelTop, MousePointerClick, Plus, SlidersHorizontal, Trash2 } from "lucide-react";
import { LIMITS, hexOf, makeEmbed, makeEmbedField, makeActionRow } from "./constants";
import { useBuilderIntegrations } from "./context";
import { ColorField } from "./ColorField";
import { ImageField, MarkdownField, SwitchRow, TextField, type UploadImageFn } from "./fields";
import { movePropsIn, reorderList, useDragReorder } from "./reorder";
import type { EmojiTextareaHandle } from "./EmojiTextarea";
import type { EmbedNode, MessageModel, TemplateVariable } from "./types";
import type { useVisualHistory } from "./VisualEditor";

type Part = "content" | "author" | "title" | "description" | "name" | "value" | "image" | "thumbnail" | "footer";
export type EmbedSelection = { id?: string; embed?: string; field?: string; part?: Part };

const names: Record<Part, string> = {
  content: "Message text", author: "Author", title: "Title", description: "Description",
  name: "Field name", value: "Field value", image: "Image", thumbnail: "Thumbnail", footer: "Footer",
};

function textAt(model: MessageModel, { embed, field, part }: EmbedSelection) {
  const e = model.embeds?.find(item => item.id === embed);
  const f = e?.fields.find(item => item.id === field);
  switch (part) {
    case "content": return { value: model.content ?? "", max: LIMITS.contentChars };
    case "title": return e && { value: e.title, max: LIMITS.embedTitleChars };
    case "description": return e && { value: e.description, max: LIMITS.embedDescriptionChars };
    case "author": return e && { value: e.author.name, max: LIMITS.embedAuthorNameChars };
    case "footer": return e && { value: e.footer.text, max: LIMITS.embedFooterChars };
    case "name": return f && { value: f.name, max: LIMITS.embedFieldNameChars };
    case "value": return f && { value: f.value, max: LIMITS.embedFieldValueChars };
  }
}

// Embeds share the visual editor's history, palette, inspector, mobile sheet,
// test mode and button rows. Their fixed layout only needs its own body.
export function useVisualEmbeds({ model, compact, variables, onUpload, inline, selection, history, pick }: {
  model: MessageModel;
  compact: boolean;
  variables?: TemplateVariable[];
  onUpload?: UploadImageFn;
  inline: RefObject<EmojiTextareaHandle>;
  selection: EmbedSelection;
  history: ReturnType<typeof useVisualHistory>;
  pick: (next: EmbedSelection, inspect?: boolean, focus?: boolean) => void;
}) {
  const dragFor = useDragReorder();
  const { allowDropdowns } = useBuilderIntegrations();
  if (model.format !== "embeds") return null;
  const list = model.embeds ?? [];
  const selected = list.find(e => e.id === selection.embed);
  const field = selected?.fields.find(f => f.id === selection.field);
  const part = selection.part;
  const text = textAt(model, selection);
  const label = (e: EmbedNode) => "Embed " + (list.indexOf(e) + 1);
  const title = part === "content" ? names.content : selected && (field ? "Field " + (selected.fields.indexOf(field) + 1) : label(selected));
  const set = (embeds: EmbedNode[], gesture?: symbol) => history.commit({ ...model, embeds }, gesture);
  const patch = (e: EmbedNode, changes: Partial<EmbedNode>, gesture?: symbol) =>
    set(list.map(item => item === e ? { ...e, ...changes } : item), gesture);
  const move = selected && (field
    ? movePropsIn(selected.fields, field.id, fields => patch(selected, { fields }))
    : movePropsIn(list, selected.id, set));

  function write(where: EmbedSelection & { part: Part }, update: (v: string) => void, placeholder = names[where.part]) {
    const current = textAt(model, where)!;
    const active = where.embed === selection.embed && where.field === selection.field && where.part === part;
    return <div className={"dbx-embed-line dbx-" + where.part} data-editing={active}
      onFocus={() => { if (!active) pick(where); }}>
      <MarkdownField inline label={names[where.part]} variables={variables} value={current.value}
        inputRef={active ? inline : undefined} onChange={update} placeholder={placeholder} max={current.max}/>
    </div>;
  }

  function sortable<T extends { id: string }>(zone: string, items: T[], id: string, change: (next: T[]) => void, choose: () => void) {
    const drag = dragFor(zone, id, (from, to, pos) => change(reorderList(items, from, to, pos)));
    return {
      area: { "data-insert": drag.overPos ?? undefined, onDragOver: drag.onDragOver, onDrop: drag.onDrop },
      handle: !compact && <button type="button" className="dbx-grip" title={zone === "embeds" ? "Move embed" : "Move field"}
        draggable onClick={choose} onDragStart={event => drag.onDragStart(event, event.currentTarget.parentElement)}
        onDragEnd={drag.onDragEnd}><GripVertical size={14}/></button>,
    };
  }

  function card(e: EmbedNode, mark: ReactNode) {
    const id = e.id;
    const choose = () => pick({ embed: id }, true);
    const drag = sortable("embeds", list, id, set, choose);
    const at = (part: Part) => ({ embed: id, part });
    const author = !!(e.author.name || e.author.iconUrl || e.author.url || (selected === e && part === "author"));
    const footer = !!(e.footer.text || e.footer.iconUrl || (selected === e && part === "footer"));
    const image = (kind: "image" | "thumbnail", url: string) =>
      <button type="button" className={"dbx-picture dbx-" + kind} title={names[kind]} onClick={() => pick(at(kind), true)}>
        <img src={url} alt={names[kind]} />
      </button>;
    return <div key={id} className="dbx-block dbx-container dbx-embed" {...drag.area}
      style={{ borderLeft: "4px solid " + (hexOf(e.color) ?? "#1e1f22") }}
      data-selected={selected === e && !field}
      onClick={event => { if (!(event.target as Element).closest("button, [role=textbox], .dbx-embed-line, .dbx-field")) choose(); }}>
      {drag.handle}
      <button type="button" className="dbx-handle" onClick={choose}><SlidersHorizontal size={13}/>{label(e)}</button>
      <div className="dbx-embed-main">
        <div className="min-w-0 flex-1 space-y-2">
          {author && <div className="dbx-byline">
            {e.author.iconUrl && <img src={e.author.iconUrl} alt=""/>}
            {write(at("author"), name => patch(e, { author: { ...e.author, name } }))}
          </div>}
          {write(at("title"), title => patch(e, { title }))}
          {write(at("description"), description => patch(e, { description }))}
        </div>
        {e.thumbnailUrl && image("thumbnail", e.thumbnailUrl)}
      </div>
      {!!e.fields.length && <div className="dbx-fields">
        {e.fields.map(f => {
          const slot = { embed: id, field: f.id };
          const chooseField = () => pick(slot, true);
          const d = sortable(id, e.fields, f.id, fields => patch(e, { fields }), chooseField);
          const edit = (values: Partial<typeof f>) => patch(e, { fields: e.fields.map(item => item === f ? { ...f, ...values } : item) });
          return <div key={f.id} {...d.area} className="dbx-block dbx-field" data-inline={f.inline} data-selected={field === f}>
            {d.handle}
            {write({ ...slot, part: "name" }, name => edit({ name }))}
            {write({ ...slot, part: "value" }, value => edit({ value }))}
          </div>;
        })}
      </div>}
      {e.imageUrl && image("image", e.imageUrl)}
      {(footer || e.timestamp) && <div className="dbx-byline">
        {e.footer.iconUrl && <img src={e.footer.iconUrl} alt=""/>}
        {footer && write(at("footer"), text => patch(e, { footer: { ...e.footer, text } }))}
        {e.timestamp && <button type="button" onClick={choose}>{footer && "· "}Timestamp</button>}
      </div>}
      {mark}
      <div className="dbx-add-in flex flex-wrap gap-1.5">
        {!author && <button type="button" onClick={() => pick(at("author"), false, true)}>+ Author</button>}
        {e.fields.length < LIMITS.embedFields && <button type="button" onClick={() => {
          const next = makeEmbedField();
          patch(e, { fields: [...e.fields, next] });
          pick({ embed: id, field: next.id, part: "name" }, false, true);
        }}>+ Field</button>}
        {!e.thumbnailUrl && <button type="button" onClick={() => pick(at("thumbnail"), true)}>+ Thumbnail</button>}
        {!e.imageUrl && <button type="button" onClick={() => pick(at("image"), true)}>+ Image</button>}
        {!footer && <button type="button" onClick={() => pick(at("footer"), false, true)}>+ Footer</button>}
      </div>
    </div>;
  }

  function inspector(variableButton: ReactNode) {
    const e = selected;
    return <div key={(field?.id ?? e?.id ?? "content") + ":" + (part ?? "")} className="dbx-inspector">
      <div className="dbx-path">
        {e && field ? <button type="button" onClick={() => pick({ embed: e.id }, true)}>{label(e)}</button> : "Message"}
        <ChevronRight size={13}/>{field ? "Field" : part ? names[part] : "Embed"}
      </div>
      <div className="dbx-heading"><strong>{title}</strong>
        {move && <>
          <button type="button" className="dbx-icon" title="Move up" disabled={!move.canUp} onClick={move.up}><ArrowUp size={16}/></button>
          <button type="button" className="dbx-icon" title="Move down" disabled={!move.canDown} onClick={move.down}><ArrowDown size={16}/></button>
        </>}
      </div>
      {text && <p className="text-xs text-muted-foreground">{text.value.length} / {text.max} characters</p>}
      {variableButton}
      {e && (field ? <>
        <SwitchRow label="Inline (side by side)" checked={field.inline} onChange={inline =>
          patch(e, { fields: e.fields.map(f => f === field ? { ...f, inline } : f) })}/>
        <button type="button" className="dbx-remove" onClick={() => {
          patch(e, { fields: e.fields.filter(f => f !== field) });
          pick({ embed: e.id });
        }}><Trash2 size={14}/> Remove field</button>
      </> : <>
        {part === "author" && <>
          <TextField label="Author link" value={e.author.url} onChange={url => patch(e, { author: { ...e.author, url } })}/>
          <ImageField label="Author icon" value={e.author.iconUrl} onUpload={onUpload}
            onChange={iconUrl => patch(e, { author: { ...e.author, iconUrl } })}/>
        </>}
        {part === "footer" && <ImageField label="Footer icon" value={e.footer.iconUrl} onUpload={onUpload}
          onChange={iconUrl => patch(e, { footer: { ...e.footer, iconUrl } })}/>}
        {part === "image" && <ImageField label="Image" value={e.imageUrl} onUpload={onUpload} onChange={imageUrl => patch(e, { imageUrl })}/>}
        {part === "thumbnail" && <ImageField label="Thumbnail" value={e.thumbnailUrl} onUpload={onUpload} onChange={thumbnailUrl => patch(e, { thumbnailUrl })}/>}
        <ColorField label="Color" value={e.color} onChange={(color, gesture) => patch(e, { color }, gesture)}/>
        <TextField label="Title link" value={e.url} onChange={url => patch(e, { url })} placeholder="https://"/>
        <SwitchRow label="Timestamp" checked={e.timestamp} onChange={timestamp => patch(e, { timestamp, timestampValue: undefined })}/>
        <button type="button" className="dbx-remove" onClick={() => {
          set(list.filter(item => item !== e));
          pick({});
        }}><Trash2 size={14}/> Remove embed</button>
      </>)}
    </div>;
  }

  return {
    text, title, inspector,
    canvas: (mark: ReactNode) => <>
      {write({ part: "content" }, content => history.commit({ ...model, content }), "Write a message…")}
      {list.map((e, i) => card(e, i === list.length - 1 ? mark : null))}
      {!list.length && mark}
    </>,
    addBar: (addRow: () => void) => <div className="dbx-add"><div className="flex flex-wrap">
      {list.length < LIMITS.embeds && <button type="button" onClick={() => {
        const e = makeEmbed();
        set([...list, e]);
        pick({ embed: e.id, part: "title" }, false, true);
      }}><LayoutPanelTop size={14}/> Embed</button>}
      {model.components.length < LIMITS.actionRows && <button type="button" onClick={addRow}><MousePointerClick size={14}/> Action row</button>}
      {allowDropdowns && model.components.length < LIMITS.actionRows && <button type="button" onClick={() => {
        const row = makeActionRow();
        row.buttons = [];
        row.select = { custom_id: "", options: [{ label: "", value: "" }] };
        history.commit({ ...model, components: [...model.components, row] });
        pick({ id: row.id }, true);
      }}><Plus size={14}/> Dropdown</button>}
    </div></div>,
  };
}
