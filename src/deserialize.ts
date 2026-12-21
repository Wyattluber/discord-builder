// Raw Discord API JSON → model. Used to load an existing message back into the
// builder for editing. Tolerant: unknown component types are skipped.

import { uid } from "./constants";
import {
  BUTTON_STYLE_VALUES,
  type ButtonNode,
  type ButtonStyleName,
  type CollapsibleChild,
  type ContainerChild,
  type EmbedNode,
  type MessageModel,
  type RootNode,
  type SectionAccessory,
} from "./types";

import { placement } from "./dynamic";

type Raw = Record<string, any>;

const STYLE_BY_VALUE: Record<number, ButtonStyleName> = Object.fromEntries(
  Object.entries(BUTTON_STYLE_VALUES).map(([k, v]) => [v, k as ButtonStyleName]),
) as Record<number, ButtonStyleName>;

function emojiToString(e?: Raw): string | undefined {
  if (!e) return undefined;
  if (e.id) return `<${e.animated ? "a" : ""}:${e.name}:${e.id}>`;
  return e.name;
}

function buttonFromApi(c: Raw): ButtonNode {
  const style = STYLE_BY_VALUE[c.style] ?? "secondary";
  const b: ButtonNode = { id: uid("btn"), style };
  if (c.label) b.label = c.label;
  const emoji = emojiToString(c.emoji);
  if (emoji) b.emoji = emoji;
  if (style === "link") b.url = c.url ?? "https://";
  else b.customId = c.custom_id ?? "";
  if (c.disabled) b.disabled = true;
  return b;
}

function accessoryFromApi(a: Raw): SectionAccessory {
  if (a?.type === 2) return { kind: "button", button: buttonFromApi(a) };
  return {
    kind: "thumbnail",
    url: a?.media?.url ?? "",
    description: a?.description,
    spoiler: !!a?.spoiler,
  };
}

function childFromApi(c: Raw): ContainerChild | null {
  const pin = c?.dbx_pin === "top" || c?.dbx_pin === "bottom" ? { pin: c.dbx_pin } : {};
  switch (c?.type) {
    case 24:
      return {
        type: "collapsible", id: uid("fold"),
        items: (Array.isArray(c.items) ? c.items : []).map((item: Raw) => ({
          id: uid("item"), label: str(item.label), description: str(item.description), expanded: item.expanded === true,
          children: (Array.isArray(item.components) ? item.components : [])
            .filter((child: Raw) => [1, 9, 10, 12, 13, 14].includes(child?.type))
            .map(childFromApi) as CollapsibleChild[],
        })),
      };
    case "dbx.slot":
      return { type: "slot", id: uid("slot"), ...pin, ...placement(c) };
    case 10:
      return { type: "text", id: uid("txt"), ...pin, content: c.content ?? "" };
    case 14:
      return { type: "separator", id: uid("sep"), divider: c.divider !== false, spacing: c.spacing === 2 ? "large" : "small" };
    case 9:
      return {
        type: "section",
        id: uid("sec"),
        texts: (c.components ?? []).filter((x: Raw) => x.type === 10).map((x: Raw) => x.content ?? ""),
        accessory: accessoryFromApi(c.accessory),
      };
    case 12:
      return {
        type: "media_gallery",
        id: uid("gal"),
        items: (c.items ?? []).map((it: Raw) => ({
          id: uid("img"),
          url: it?.media?.url ?? "",
          description: it?.description,
          spoiler: !!it?.spoiler,
        })),
      };
    case 13:
      return { type: "file", id: uid("file"), url: c.file?.url ?? "attachment://", spoiler: !!c.spoiler };
    case 1:
      if (c.components?.[0]?.type === 3 && Array.isArray(c.components[0].options)) {
        const { custom_id, placeholder, options, disabled, min_values, max_values } = c.components[0];
        return { type: "action_row", id: uid("row"), buttons: [],
          select: { custom_id: str(custom_id), placeholder, disabled, min_values, max_values,
            options: options.map((o: Raw) => ({ ...o, label: str(o?.label), value: str(o?.value) })) } };
      }
      return {
        type: "action_row",
        id: uid("row"),
        buttons: (c.components ?? []).filter((x: Raw) => x.type === 2).map(buttonFromApi),
      };
    default:
      return null;
  }
}

function rootFromApi(c: Raw): RootNode | null {
  if (c?.type === 17) {
    return {
      type: "container",
      id: uid("ctr"),
      accentColor: typeof c.accent_color === "number" ? c.accent_color : null,
      spoiler: !!c.spoiler,
      children: (c.components ?? []).map(childFromApi).filter(Boolean) as ContainerChild[],
    };
  }
  return childFromApi(c);
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

function embedFromApi(e: Raw): EmbedNode {
  return {
    id: uid("emb"),
    color: typeof e?.color === "number" ? e.color : null,
    author: { name: str(e?.author?.name), url: str(e?.author?.url), iconUrl: str(e?.author?.icon_url) },
    title: str(e?.title),
    url: str(e?.url),
    description: str(e?.description),
    fields: (Array.isArray(e?.fields) ? e.fields : []).map((f: Raw) => ({
      id: uid("fld"),
      name: str(f?.name),
      value: str(f?.value),
      inline: !!f?.inline,
    })),
    imageUrl: str(e?.image?.url),
    thumbnailUrl: str(e?.thumbnail?.url),
    footer: { text: str(e?.footer?.text), iconUrl: str(e?.footer?.icon_url) },
    // "now" as stored, or the ISO time of a message fetched from Discord
    timestamp: !!e?.timestamp,
    ...(typeof e?.timestamp === "string" && !Number.isNaN(Date.parse(e.timestamp)) ? { timestampValue: e.timestamp } : {}),
  };
}

/**
 * Accepts either a `{ components: [...] }` payload or a bare components array.
 * A payload with an `embeds` array is a classic message and reads back in
 * embed format. Returns an empty model on malformed input rather than throwing.
 */
export function deserialize(input: unknown): MessageModel {
  if (input && !Array.isArray(input) && Array.isArray((input as Raw).embeds)) {
    const raw = input as Raw;
    return {
      format: "embeds",
      content: str(raw.content),
      embeds: (raw.embeds as Raw[]).map(embedFromApi),
      components: (Array.isArray(raw.components) ? raw.components : [])
        .map(rootFromApi)
        .filter((n: RootNode | null) => n?.type === "action_row") as RootNode[],
    };
  }
  let arr: Raw[] = [];
  if (Array.isArray(input)) arr = input as Raw[];
  else if (input && Array.isArray((input as Raw).components)) arr = (input as Raw).components;
  const components = arr.map(rootFromApi).filter(Boolean) as RootNode[];
  return { components };
}
