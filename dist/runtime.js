import {
  applyTemplatePins,
  resolveSlots
} from "./chunk-ZTG2V3KV.js";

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
export {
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
};
