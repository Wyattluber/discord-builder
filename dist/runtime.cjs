"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/runtime.ts
var runtime_exports = {};
__export(runtime_exports, {
  COMPONENTS_V2_FLAG: () => COMPONENTS_V2_FLAG,
  PERCENT_PLACEHOLDERS: () => PERCENT_PLACEHOLDERS,
  collectMediaAttachments: () => collectMediaAttachments,
  editComponentsMessage: () => editComponentsMessage,
  editPreparedMessage: () => editPreparedMessage,
  mentionsInTemplate: () => mentionsInTemplate,
  preparePayload: () => preparePayload,
  preparedOrNull: () => preparedOrNull,
  sendComponentsMessage: () => sendComponentsMessage,
  sendPreparedMessage: () => sendPreparedMessage,
  substituteVars: () => substituteVars,
  variablePattern: () => variablePattern
});
module.exports = __toCommonJS(runtime_exports);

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

// src/runtime.ts
var PERCENT_PLACEHOLDERS = { open: "%", close: "%" };
var COMPONENTS_V2_FLAG = 1 << 15;
var escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function variablePattern(syntax = PERCENT_PLACEHOLDERS, flags = "") {
  return new RegExp(`${escapeRe(syntax.open)}(\\w+)${escapeRe(syntax.close)}`, flags);
}
function substituteVars(value, vars, syntax = PERCENT_PLACEHOLDERS) {
  if (typeof value === "string") {
    return value.replace(variablePattern(syntax, "g"), (match, key) => vars[key] !== void 0 ? String(vars[key]) : match);
  }
  if (Array.isArray(value)) return value.map((v) => substituteVars(v, vars, syntax));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, substituteVars(v, vars, syntax)]));
  }
  return value;
}
function collectMediaAttachments(payload, media) {
  const files = [];
  if (!media?.match || !media?.load) return files;
  const seen = /* @__PURE__ */ new Map();
  const walk = (value, urlIsLink = false) => {
    if (Array.isArray(value)) {
      value.forEach((v) => walk(v, urlIsLink));
      return;
    }
    if (!value || typeof value !== "object") return;
    for (const [key, val] of Object.entries(value)) {
      if ((key === "url" && !urlIsLink || key === "icon_url") && typeof val === "string") {
        const match = val.match(media.match);
        if (!match) continue;
        const id = match[1];
        if (!seen.has(id)) {
          const asset = media.load(id);
          if (!asset) continue;
          const filename = `${id}-${String(asset.name ?? "file").replace(/[^\w.-]/g, "_")}`;
          files.push({ name: filename, data: asset.data });
          seen.set(id, filename);
        }
        value[key] = `attachment://${seen.get(id)}`;
      } else {
        walk(val, key === "embeds" || key === "author");
      }
    }
  };
  walk(payload);
  return files;
}
var unresolvedUrl = (url, syntax) => typeof url !== "string" || url.trim() === "" || variablePattern(syntax).test(url);
function stripUnresolvedMedia(value, syntax = PERCENT_PLACEHOLDERS) {
  if (Array.isArray(value)) {
    value.forEach((v) => stripUnresolvedMedia(v, syntax));
    return;
  }
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value.components)) {
    value.components = value.components.flatMap((child) => {
      if (child?.type === 9 && child.accessory?.type === 11 && unresolvedUrl(child.accessory.media?.url, syntax)) {
        return child.components ?? [];
      }
      if (child?.type === 12 && Array.isArray(child.items)) {
        child.items = child.items.filter((item) => !unresolvedUrl(item?.media?.url, syntax));
        if (child.items.length === 0) return [];
      }
      return [child];
    });
  }
  for (const v of Object.values(value)) stripUnresolvedMedia(v, syntax);
}
function stripUnresolvedLinks(value, syntax = PERCENT_PLACEHOLDERS) {
  if (Array.isArray(value)) {
    value.forEach((v) => stripUnresolvedLinks(v, syntax));
    return;
  }
  if (!value || typeof value !== "object") return;
  const deadLink = (b) => b?.type === 2 && b.style === 5 && unresolvedUrl(b.url, syntax);
  if (Array.isArray(value.components)) {
    value.components = value.components.flatMap((child) => {
      if (child?.type === 9 && deadLink(child.accessory)) return child.components ?? [];
      if (child?.type === 1 && Array.isArray(child.components)) {
        child.components = child.components.filter((b) => !deadLink(b));
        if (child.components.length === 0) return [];
      }
      return [child];
    });
  }
  for (const v of Object.values(value)) stripUnresolvedLinks(v, syntax);
}
function stripEmptyText(value) {
  if (Array.isArray(value)) {
    value.forEach(stripEmptyText);
    return;
  }
  if (!value || typeof value !== "object") return;
  if (value.type === 24 && Array.isArray(value.items)) {
    value.items.forEach(stripEmptyText);
    value.items = value.items.filter((item) => item?.components?.length && String(item.label ?? "").trim());
    for (const item of value.items) {
      item.label = String(item.label).slice(0, 100);
      if (String(item.description ?? "").trim()) item.description = String(item.description).slice(0, 100);
      else delete item.description;
    }
  }
  if (Array.isArray(value.components)) {
    value.components.forEach(stripEmptyText);
    value.components = value.components.filter((child) => {
      if (child?.type === 24) return child.items?.length > 0;
      if (child?.type === 10) return String(child.content ?? "").trim().length > 0;
      if ((child?.type === 17 || child?.type === 9) && Array.isArray(child.components)) {
        return child.components.length > 0;
      }
      return true;
    });
  }
}
var blank = (text) => typeof text !== "string" || text.trim() === "";
function cleanEmbeds(embeds, syntax = PERCENT_PLACEHOLDERS) {
  const dropUrl = (obj, key) => {
    if (obj && key in obj && unresolvedUrl(obj[key], syntax)) delete obj[key];
  };
  return embeds.filter((embed) => {
    if (!embed || typeof embed !== "object") return false;
    if (Array.isArray(embed.fields)) {
      embed.fields = embed.fields.filter((f) => !blank(f?.name) && !blank(f?.value));
      if (embed.fields.length === 0) delete embed.fields;
    }
    for (const key of ["image", "thumbnail"]) {
      if (embed[key] && unresolvedUrl(embed[key].url, syntax)) delete embed[key];
    }
    dropUrl(embed, "url");
    if (embed.author) {
      dropUrl(embed.author, "url");
      dropUrl(embed.author, "icon_url");
      if (blank(embed.author.name)) delete embed.author;
    }
    if (embed.footer) {
      dropUrl(embed.footer, "icon_url");
      if (blank(embed.footer.text)) delete embed.footer;
    }
    if ("title" in embed && blank(embed.title)) delete embed.title;
    if ("description" in embed && blank(embed.description)) delete embed.description;
    if (embed.timestamp === "now") embed.timestamp = (/* @__PURE__ */ new Date()).toISOString();
    else if ("timestamp" in embed && (typeof embed.timestamp !== "string" || Number.isNaN(Date.parse(embed.timestamp)))) delete embed.timestamp;
    return ["title", "description", "fields", "image", "thumbnail", "author", "footer"].some((key) => key in embed);
  });
}
function hasSlots(nodes) {
  return nodes.some((n) => n?.type === "dbx.slot" || n?.dbx_pin || n?.type === 24 && Array.isArray(n.items) && hasSlots(n.items) || Array.isArray(n?.components) && hasSlots(n.components));
}
function restBody(components, files, allowedMentions, edit = false) {
  if (hasSlots(components)) throw new Error("Unresolved dynamic block");
  const body = {
    flags: COMPONENTS_V2_FLAG,
    components,
    allowed_mentions: allowedMentions ?? { parse: [] }
  };
  if (edit) {
    body.content = null;
    body.embeds = [];
  }
  if (files.length > 0) {
    body.attachments = files.map((f, i) => ({ id: i, filename: f.name }));
  }
  return body;
}
async function sendComponentsMessage(client, channelId, components, options = {}) {
  const files = options.files ?? [];
  return client.rest.post(`/channels/${channelId}/messages`, {
    body: restBody(components, files, options.allowedMentions),
    files
  });
}
async function editComponentsMessage(client, channelId, messageId, components, options = {}) {
  const files = options.files ?? [];
  return client.rest.patch(`/channels/${channelId}/messages/${messageId}`, {
    body: restBody(components, files, options.allowedMentions, true),
    files
  });
}
function preparedBody(prepared, files, allowedMentions, edit) {
  if (prepared.componentsV2) return restBody(prepared.components, files, allowedMentions, edit);
  const body = {
    embeds: prepared.embeds,
    components: prepared.components,
    allowed_mentions: allowedMentions ?? { parse: [] }
  };
  if (prepared.content !== void 0 || edit) body.content = prepared.content ?? "";
  if (files.length > 0) {
    body.attachments = files.map((f, i) => ({ id: i, filename: f.name }));
  }
  return body;
}
async function sendPreparedMessage(client, channelId, prepared, options = {}) {
  const files = options.files ?? prepared.files ?? [];
  return client.rest.post(`/channels/${channelId}/messages`, {
    body: preparedBody(prepared, files, options.allowedMentions ?? prepared.allowedMentions, false),
    files
  });
}
async function editPreparedMessage(client, channelId, messageId, prepared, options = {}) {
  const files = options.files ?? prepared.files ?? [];
  return client.rest.patch(`/channels/${channelId}/messages/${messageId}`, {
    body: preparedBody(prepared, files, options.allowedMentions ?? prepared.allowedMentions, true),
    files
  });
}
function mentionsInTemplate(rawPayload) {
  const text = typeof rawPayload === "string" ? rawPayload : JSON.stringify(rawPayload ?? {});
  const parse = /@(everyone|here)\b/.test(text) ? ["everyone"] : [];
  const roles = [...new Set([...text.matchAll(/<@&(\d+)>/g)].map((m) => m[1]))];
  const users = [...new Set([...text.matchAll(/<@!?(\d+)>/g)].map((m) => m[1]))];
  return { parse, roles, users };
}
function preparePayload(rawPayload, vars, { syntax = PERCENT_PLACEHOLDERS, media = null, sources, deferSlots, trustedTemplate } = {}) {
  const template = typeof rawPayload === "string" ? JSON.parse(rawPayload) : rawPayload;
  const trusted = typeof trustedTemplate === "string" ? JSON.parse(trustedTemplate) : trustedTemplate;
  const merged = trustedTemplate !== void 0 && Array.isArray(template?.components) ? { ...template, components: applyTemplatePins(template.components, trusted?.components) } : template;
  const payload = substituteVars(merged, vars, syntax);
  const classic = Array.isArray(payload?.embeds);
  if (classic) payload.embeds = cleanEmbeds(payload.embeds, syntax);
  stripUnresolvedMedia(payload, syntax);
  stripUnresolvedLinks(payload, syntax);
  if (!classic && !deferSlots && Array.isArray(payload?.components) && (sources || hasSlots(payload.components))) {
    payload.components = resolveSlots(payload.components, sources ?? []);
  }
  stripEmptyText(payload);
  const files = collectMediaAttachments(payload, media);
  return {
    components: payload?.components ?? [],
    embeds: classic ? payload.embeds : [],
    content: classic && !blank(payload.content) ? payload.content : void 0,
    componentsV2: !classic,
    files,
    allowedMentions: payload?.allowed_mentions ?? mentionsInTemplate(merged)
  };
}
function preparedOrNull(rawPayload, vars, options = {}) {
  if (!rawPayload) return null;
  try {
    const prepared = preparePayload(rawPayload, vars, options);
    const empty = prepared.components.length === 0 && prepared.embeds.length === 0 && prepared.content === void 0;
    return empty ? null : prepared;
  } catch (err) {
    console.error(`[Builder] Invalid ${options.label} payload, using default:`, err.message);
    return null;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  COMPONENTS_V2_FLAG,
  PERCENT_PLACEHOLDERS,
  collectMediaAttachments,
  editComponentsMessage,
  editPreparedMessage,
  mentionsInTemplate,
  preparePayload,
  preparedOrNull,
  sendComponentsMessage,
  sendPreparedMessage,
  substituteVars,
  variablePattern
});
