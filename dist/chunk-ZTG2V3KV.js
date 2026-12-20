// src/dynamic.ts
var layouts = ["auto", "buttons", "overflow", "select"];
var clean = (s, length) => typeof s === "string" ? s.trim().slice(0, length) : "";
var keyOk = (key) => /^[\w.:-]{1,100}$/.test(key) && !["__proto__", "constructor", "prototype"].includes(key);
function placement(raw) {
  const result = {
    source: typeof raw.source === "string" && keyOk(raw.source) ? raw.source : "",
    layout: layouts.includes(raw.layout) ? raw.layout : "auto",
    visible: Number.isInteger(raw.visible) ? Math.min(4, Math.max(0, raw.visible)) : 3
  };
  if (raw.overrides && typeof raw.overrides === "object") {
    const overrides = {};
    for (const [k, item] of Object.entries(raw.overrides).slice(0, 40)) {
      if (!keyOk(k) || !item || typeof item !== "object") continue;
      const v = item;
      overrides[k] = {
        label: clean(v.label, 80) || void 0,
        emoji: clean(v.emoji, 100) || void 0,
        style: [1, 2, 3, 4].includes(v.style ?? 0) ? v.style : void 0
      };
    }
    result.overrides = overrides;
  }
  return result;
}
function emoji(raw) {
  const match = raw.match(/^<(a?):(\w+):(\d+)>$/);
  return match ? { name: match[2], id: match[3], animated: !!match[1] } : { name: raw };
}
function button(a) {
  const out = { type: 2, custom_id: a.custom_id, label: a.label.slice(0, 80), style: a.style };
  if (a.emoji) out.emoji = a.emoji;
  if (a.disabled) out.disabled = true;
  return out;
}
function row(components) {
  return { type: 1, components };
}
function sourceBlocks(source, raw, inside = false) {
  if (source.content) return source.content.flatMap((c) => inside && c.type === 17 ? c.components : [c]);
  const slot = placement(raw);
  const items = (source.actions ?? []).map((action) => {
    const v = source.customize && action.key && Object.hasOwn(slot.overrides ?? {}, action.key) ? slot.overrides?.[action.key] : void 0;
    return v ? {
      ...action,
      style: v.style ?? action.style,
      label: v.label || action.label,
      emoji: v.emoji ? emoji(v.emoji) : action.emoji
    } : action;
  });
  const result = [];
  if (!items.length) return result;
  const layout = slot.layout === "auto" ? source.defaultLayout ?? "buttons" : slot.layout;
  const select = source.select;
  const canSelect = select && items.every((i) => i.value && !i.disabled);
  function menus(rest) {
    if (!select) return;
    for (let i = 0; i < rest.length; i += 25) {
      const id = select.custom_id + (i ? ":" + i / 25 : "");
      if (id.length > 100) throw new Error("Select identifier too long");
      result.push(row([{
        type: 3,
        custom_id: id,
        placeholder: select.placeholder.slice(0, 150),
        min_values: 1,
        max_values: 1,
        options: rest.slice(i, i + 25).map((a) => ({
          label: a.label.slice(0, 100),
          value: a.value,
          ...a.emoji && { emoji: a.emoji },
          ...a.description && { description: a.description.slice(0, 100) }
        }))
      }]));
    }
  }
  if (canSelect && (layout === "select" || slot.layout === "auto" && layout === "buttons" && items.length > 25)) menus(items);
  else if (layout === "overflow" && source.overflow && items.length > slot.visible) {
    const shown = items.slice(0, slot.visible).map(button);
    const rest = items.slice(slot.visible);
    if (rest.length > 8 && canSelect) {
      if (shown.length) result.push(row(shown));
      menus(rest);
    } else {
      for (let i = 0; i < rest.length; i += 8) {
        const components = rest.slice(i, i + 8).map((a) => ({
          ...button(a),
          type: 26,
          style: a.style === 4 ? 2 : 1,
          ...a.description && { description: a.description.slice(0, 100) }
        }));
        result.push(row([...i ? [] : shown, { type: 25, groups: [{ components }] }]));
      }
    }
  } else {
    for (let i = 0; i < items.length; i += 5) result.push(row(items.slice(i, i + 5).map(button)));
  }
  return result;
}
function countRendered(list) {
  return list.reduce((sum, c) => sum + 1 + (Array.isArray(c.components) ? countRendered(c.components) : 0) + (c.type === 24 ? (c.items ?? []).reduce((n, item) => n + countRendered(item.components ?? []), 0) : 0) + (c.accessory ? countRendered([c.accessory]) : 0) + (c.type === 25 ? (c.groups ?? []).reduce((n, g) => n + (g.components?.length ?? 0), 0) : 0), 0);
}
function resolveSlots(list, sources, checkLimit = true) {
  const available = new Map(sources.map((s) => [s.key, s]));
  const walk = (nodes, inside = false) => nodes.flatMap((c) => {
    if (c.type === "dbx.slot") {
      const source = available.get(c.source);
      if (!source) return [];
      available.delete(source.key);
      return sourceBlocks(source, placement(c), inside);
    }
    if (c.type !== 17) {
      if (!c.dbx_pin) return [c];
      const { dbx_pin, ...clean2 } = c;
      return [clean2];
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

// src/pins.ts
var position = (n) => n.dbx_pin === "top" || n.dbx_pin === "bottom" ? n.dbx_pin : void 0;
var supported = (n) => n.type === 10 || n.type === "dbx.slot";
function applyTemplatePins(components, trusted = []) {
  const sources = /* @__PURE__ */ new Set();
  const collect = (items) => items.filter((n) => {
    if (!supported(n) || !position(n)) return false;
    if (n.type === "dbx.slot") sources.add(n.source);
    return true;
  });
  const outer = collect(trusted);
  const boxes = trusted.filter((c) => c.type === 17).map((box) => ({ box, pins: collect(box.components ?? []) }));
  function insert(nodes, pins) {
    const middle = nodes.filter((n) => !(supported(n) && position(n)) && !(n.type === "dbx.slot" && sources.has(n.source)));
    return [...pins.filter((n) => position(n) === "top"), ...middle, ...pins.filter((n) => position(n) === "bottom")];
  }
  let index = 0;
  const body = components.map((c) => c.type === 17 ? { ...c, components: insert(c.components ?? [], boxes[index++]?.pins ?? []) } : c);
  for (const { box, pins } of boxes.slice(index)) {
    if (pins.length) body.push({ ...box, components: insert([], pins) });
  }
  return insert(body, outer);
}
var pinOf = (n) => n.type === "slot" || n.type === "text" ? n.pin : void 0;
var pinRank = (node) => pinOf(node) === "top" ? -1 : pinOf(node) === "bottom" ? 1 : 0;
function order(nodes) {
  return [...nodes].sort((a, b) => pinRank(a) - pinRank(b));
}
function orderPins(next, previous) {
  const components = next.components.map((n) => n.type === "container" ? { ...n, children: order(n.children) } : n);
  for (const box of previous?.components ?? []) {
    if (box.type !== "container" || components.some((n) => n.id === box.id)) continue;
    const children = box.children.filter(pinOf);
    if (children.length) components.splice(previous.components.indexOf(box), 0, { ...box, children });
  }
  return { ...next, components: order(components) };
}

export {
  placement,
  sourceBlocks,
  countRendered,
  resolveSlots,
  applyTemplatePins,
  pinOf,
  pinRank,
  orderPins
};
