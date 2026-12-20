// A template only stores a source key and presentation. The host supplies
// live actions (including their IDs), or content, each time it renders.
export type Layout = "auto" | "buttons" | "overflow" | "select";
export type Appearance = { label?: string; emoji?: string; style?: number };
export interface Placement {
  source: string;
  layout?: Layout;
  visible?: number;
  overrides?: Record<string, Appearance>;
}
export type SlotNode = Placement & { type: "slot"; id: string; pin?: import("./pins").Pin };
export type Action = {
  key?: string;
  custom_id: string;
  label: string;
  style: number;
  emoji?: { id?: string; name: string; animated?: boolean };
  disabled?: boolean;
  value?: string;
  description?: string;
};
export interface DynamicSource {
  key: string;
  label: string;
  /** Required sources without a placement retain the legacy trailing position. */
  required?: boolean;
  actions?: Action[];
  /** A trusted list of Discord blocks, not read from the template. */
  content?: Component[];
  select?: { custom_id: string; placeholder: string };
  defaultLayout?: Exclude<Layout, "auto">;
  overflow?: boolean;
  customize?: boolean;
}
type Component = Record<string, any>;
const layouts: Layout[] = ["auto", "buttons", "overflow", "select"];
const clean = (s: unknown, length: number) => typeof s === "string" ? s.trim().slice(0, length) : "";
const keyOk = (key: string) => /^[\w.:-]{1,100}$/.test(key) && !["__proto__", "constructor", "prototype"].includes(key);

export function placement(raw: Component): Placement {
  const result: Placement = {
    source: typeof raw.source === "string" && keyOk(raw.source) ? raw.source : "",
    layout: layouts.includes(raw.layout) ? raw.layout : "auto",
    visible: Number.isInteger(raw.visible) ? Math.min(4, Math.max(0, raw.visible)) : 3,
  };
  if (raw.overrides && typeof raw.overrides === "object") {
    const overrides: Record<string, Appearance> = {};
    for (const [k, item] of Object.entries(raw.overrides).slice(0, 40)) {
      if (!keyOk(k) || !item || typeof item !== "object") continue;
      const v = item as Appearance;
      overrides[k] = {
        label: clean(v.label, 80) || undefined, emoji: clean(v.emoji, 100) || undefined,
        style: [1,2,3,4].includes(v.style ?? 0) ? v.style : undefined,
      };
    }
    result.overrides = overrides;
  }
  return result;
}

function emoji(raw: string) {
  const match = raw.match(/^<(a?):(\w+):(\d+)>$/);
  return match ? { name: match[2], id: match[3], animated: !!match[1] } : { name: raw };
}

function button(a: Action): Component {
  const out: Component = { type: 2, custom_id: a.custom_id, label: a.label.slice(0, 80), style: a.style };
  if (a.emoji) out.emoji = a.emoji;
  if (a.disabled) out.disabled = true;
  return out;
}

function row(components: Component[]) { return { type: 1, components }; }

export function sourceBlocks(source: DynamicSource, raw: Placement, inside = false): Component[] {
  if (source.content) return source.content.flatMap(c => inside && c.type === 17 ? c.components : [c]);
  const slot = placement(raw);
  const items = (source.actions ?? []).map(action => {
    const v = source.customize && action.key && Object.hasOwn(slot.overrides ?? {}, action.key)
      ? slot.overrides?.[action.key] : undefined;
    return v ? { ...action, style: v.style ?? action.style, label: v.label || action.label,
      emoji: v.emoji ? emoji(v.emoji) : action.emoji } : action;
  });
  const result: Component[] = [];
  if (!items.length) return result;
  const layout = slot.layout === "auto" ? source.defaultLayout ?? "buttons" : slot.layout;
  const select = source.select;
  const canSelect = select && items.every(i => i.value && !i.disabled);
  function menus(rest: Action[]) {
    if (!select) return;
    for (let i = 0; i < rest.length; i += 25) {
      const id = select.custom_id + (i ? ":" + i / 25 : "");
      if (id.length > 100) throw new Error("Select identifier too long");
      result.push(row([{ type: 3, custom_id: id, placeholder: select.placeholder.slice(0, 150), min_values: 1, max_values: 1,
        options: rest.slice(i, i + 25).map(a => ({
          label: a.label.slice(0, 100), value: a.value,
          ...(a.emoji && { emoji: a.emoji }), ...(a.description && { description: a.description.slice(0, 100) }),
        })) }]));
    }
  }
  if (canSelect && (layout === "select" || (slot.layout === "auto" && layout === "buttons" && items.length > 25))) menus(items);
  else if (layout === "overflow" && source.overflow && items.length > slot.visible!) {
    const shown = items.slice(0, slot.visible).map(button);
    const rest = items.slice(slot.visible);
    if (rest.length > 8 && canSelect) {
      if (shown.length) result.push(row(shown));
      menus(rest);
    } else {
      for (let i = 0; i < rest.length; i += 8) {
        const components = rest.slice(i, i + 8).map(a => ({
          ...button(a), type: 26, style: a.style === 4 ? 2 : 1,
          ...(a.description && { description: a.description.slice(0, 100) }),
        }));
        result.push(row([...(i ? [] : shown), { type: 25, groups: [{ components }] }]));
      }
    }
  } else {
    for (let i = 0; i < items.length; i += 5) result.push(row(items.slice(i, i + 5).map(button)));
  }
  return result;
}

/** Count actual components, including children, accessories and overflow entries. */
export function countRendered(list: Component[]): number {
  return list.reduce((sum, c) => sum + 1
    + (Array.isArray(c.components) ? countRendered(c.components) : 0)
    + (c.type === 24 ? (c.items ?? []).reduce((n: number, item: Component) => n + countRendered(item.components ?? []), 0) : 0)
    + (c.accessory ? countRendered([c.accessory]) : 0)
    + (c.type === 25 ? (c.groups ?? []).reduce((n: number, g: Component) => n + (g.components?.length ?? 0), 0) : 0), 0);
}

/** Resolve each registered source once, even after paste or malformed input.
 * A missing, optional or foreign placement never grants an action. */
export function resolveSlots(list: Component[], sources: DynamicSource[], checkLimit = true): Component[] {
  const available = new Map(sources.map(s => [s.key, s]));
  const walk = (nodes: Component[], inside = false): Component[] => nodes.flatMap((c): Component[] => {
    if (c.type === "dbx.slot") {
      const source = available.get(c.source);
      if (!source) return [];
      available.delete(source.key);
      return sourceBlocks(source, placement(c), inside);
    }
    if (c.type !== 17) {
      if (!c.dbx_pin) return [c];
      const {dbx_pin, ...clean} = c;
      return [clean];
    }
    const children = walk(c.components ?? [], true);
    return children.length ? [{ ...c, components: children }] : [];
  });
  const result = walk(list);
  for (const source of available.values()) {
    if (source.required) result.push(...sourceBlocks(source, { source: source.key }));
  }
  if (checkLimit && countRendered(result) > 40) throw new Error("Too many message components (max 40). Use a dropdown or remove blocks.");
  return result;
}
