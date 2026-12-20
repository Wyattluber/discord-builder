import type { MessageModel, RootNode } from "./types";

export type Pin = "top" | "bottom";
type Raw = Record<string, any>;
const position = (n: Raw) => n.dbx_pin === "top" || n.dbx_pin === "bottom" ? n.dbx_pin as Pin : undefined;
const supported = (n: Raw) => n.type === 10 || n.type === "dbx.slot";

/** Only the trusted template decides what is fixed. Keep server content in
 * the middle. Container positions correspond by ordinal, including after a
 * paste. If a target is missing, recreate only its shell and fixed children. */
export function applyTemplatePins(components: Raw[], trusted: Raw[] = []): Raw[] {
  const sources = new Set<string>();
  const collect = (items: Raw[]) => items.filter(n => {
    if (!supported(n) || !position(n)) return false;
    if (n.type === "dbx.slot") sources.add(n.source);
    return true;
  });
  const outer = collect(trusted);
  const boxes = trusted.filter(c => c.type === 17).map(box => ({ box, pins: collect(box.components ?? []) }));
  function insert(nodes: Raw[], pins: Raw[]) {
    const middle = nodes.filter(n => !(supported(n) && position(n)) && !(n.type === "dbx.slot" && sources.has(n.source)));
    return [...pins.filter(n => position(n) === "top"), ...middle, ...pins.filter(n => position(n) === "bottom")];
  }
  let index = 0;
  const body = components.map(c => c.type === 17
    ? { ...c, components: insert(c.components ?? [], boxes[index++]?.pins ?? []) } : c);
  for (const {box, pins} of boxes.slice(index)) {
    if (pins.length) body.push({ ...box, components: insert([], pins) });
  }
  return insert(body, outer);
}

export const pinOf = (n: RootNode) => (n.type === "slot" || n.type === "text") ? n.pin : undefined;
export const pinRank = (node: RootNode) => pinOf(node) === "top" ? -1 : pinOf(node) === "bottom" ? 1 : 0;
function order<T extends RootNode>(nodes: T[]) {
  return [...nodes].sort((a,b) => pinRank(a) - pinRank(b));
}

/** The editable model keeps its IDs for inline selection and undo. */
export function orderPins(next: MessageModel, previous?: MessageModel): MessageModel {
  const components = next.components.map(n => n.type === "container" ? { ...n, children: order(n.children) } : n);
  for (const box of previous?.components ?? []) {
    if (box.type !== "container" || components.some(n => n.id === box.id)) continue;
    const children = box.children.filter(pinOf);
    if (children.length) components.splice(previous!.components.indexOf(box), 0, { ...box, children });
  }
  return { ...next, components: order(components) };
}
