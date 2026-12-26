import {
  ACCENT_PRESETS,
  BLOCK_DESCRIPTIONS,
  BLOCK_LABELS,
  BUTTON_STYLE_OPTIONS,
  CHILD_BLOCK_KINDS,
  CLICKER_VARIABLES,
  DISCORD_VARIABLES,
  IS_COMPONENTS_V2,
  ITEM_BLOCK_KINDS,
  LIMITS,
  PERCENT_PLACEHOLDERS,
  ROOT_BLOCK_KINDS,
  applyVariableSamples,
  closingVariablePattern,
  countComponents,
  countEmbedChars,
  deserialize,
  emptyEmbedMessage,
  emptyMessage,
  hexOf,
  isEmptyEmbed,
  makeActionRow,
  makeBlock,
  makeButton,
  makeChildBlock,
  makeCollapsibleItem,
  makeContainer,
  makeEmbed,
  makeEmbedField,
  makeText,
  mergeVariables,
  messageFormat,
  partialVariablePattern,
  serialize,
  serializeJson,
  startingMessage,
  substituteVariables,
  uid,
  validate,
  variablePattern,
  wrapVariable
} from "./chunk-LLFNDLLZ.js";
import {
  countRendered,
  orderPins,
  pinOf,
  pinRank,
  placement,
  resolveSlots,
  sourceBlocks
} from "./chunk-ZTG2V3KV.js";

// src/DiscordMessageBuilder.tsx
import { useMemo as useMemo3, useRef as useRef8, useState as useState12 } from "react";

// src/Slots.tsx
import { createContext as createContext3, useContext as useContext3, useState as useState4 } from "react";
import { ChevronDown, Ellipsis, Layers, LockKeyhole } from "lucide-react";

// src/fields.tsx
import { useEffect as useEffect5, useMemo as useMemo2, useRef as useRef4, useState as useState3 } from "react";
import { AtSign, Bold, Hash, Heading, Image as ImageIcon, Italic, List, Loader2 as Loader22, Paperclip, Percent, Smile, Strikethrough, Upload } from "lucide-react";

// src/ui.tsx
import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
var VARIANTS = {
  default: "bg-foreground text-background hover:opacity-90",
  secondary: "bg-muted text-foreground border border-border hover:bg-muted/70",
  outline: "border border-border bg-transparent text-foreground hover:bg-muted/60",
  ghost: "bg-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground",
  destructive: "bg-red-600 text-white hover:bg-red-500"
};
var SIZES = {
  default: "h-9 px-4 py-2 text-sm",
  sm: "h-8 px-3 text-xs",
  lg: "h-10 px-6 text-sm",
  icon: "h-9 w-9"
};
var Button = forwardRef(
  ({ className = "", variant = "default", size = "default", type = "button", ...props }, ref) => /* @__PURE__ */ jsx(
    "button",
    {
      ref,
      type,
      className: `inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`,
      ...props
    }
  )
);
Button.displayName = "Button";
var FIELD_CLS = "w-full rounded-lg border border-border bg-muted text-sm text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-dbx-accent-500 disabled:cursor-not-allowed disabled:opacity-50";
var Input = forwardRef(
  ({ className = "", ...props }, ref) => /* @__PURE__ */ jsx("input", { ref, className: `flex h-9 px-3 py-1 ${FIELD_CLS} ${className}`, ...props })
);
Input.displayName = "Input";
var useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
var Textarea = forwardRef(
  ({ className = "", ...props }, ref) => {
    const inner = useRef(null);
    const setRefs = useCallback((el) => {
      inner.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    }, [ref]);
    const fit = useCallback(() => {
      const el = inner.current;
      if (!el) return;
      const scrolled = [];
      for (let p2 = el.parentElement; p2; p2 = p2.parentElement) if (p2.scrollTop) scrolled.push([p2, p2.scrollTop]);
      const pageY = window.scrollY;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
      for (const [p2, top] of scrolled) p2.scrollTop = top;
      if (window.scrollY !== pageY) window.scrollTo(window.scrollX, pageY);
    }, []);
    useBrowserLayoutEffect(fit, [fit, props.value]);
    useEffect(() => {
      const el = inner.current;
      if (!el) return;
      let width = el.clientWidth;
      const ro = new ResizeObserver(() => {
        if (el.clientWidth === width) return;
        width = el.clientWidth;
        fit();
      });
      ro.observe(el);
      return () => ro.disconnect();
    }, [fit]);
    return /* @__PURE__ */ jsx("textarea", { ref: setRefs, className: `flex min-h-16 resize-none overflow-hidden px-3 py-2 ${FIELD_CLS} ${className}`, ...props });
  }
);
Textarea.displayName = "Textarea";
function Switch({ checked, onCheckedChange, disabled, className = "" }) {
  return /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": checked,
      disabled,
      onClick: () => onCheckedChange(!checked),
      className: `relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${checked ? "bg-emerald-500" : "bg-border"} ${className}`,
      children: /* @__PURE__ */ jsx("span", { className: `inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${checked ? "translate-x-[18px]" : "translate-x-0.5"}` })
    }
  );
}
function Skeleton({ className = "" }) {
  return /* @__PURE__ */ jsx("div", { className: `animate-pulse rounded-md bg-muted ${className}` });
}
function Modal({ open, onOpenChange, title, className = "", children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e2) => {
      if (e2.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);
  if (!open) return null;
  return createPortal(
    /* @__PURE__ */ jsx(
      "div",
      {
        className: "fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:items-center",
        onMouseDown: (e2) => {
          if (e2.target === e2.currentTarget) onOpenChange(false);
        },
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            role: "dialog",
            "aria-modal": "true",
            "aria-label": title,
            className: `relative w-full rounded-xl border border-border bg-card p-4 text-foreground shadow-xl ${className}`,
            children: [
              /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-center justify-between gap-2", children: [
                title && /* @__PURE__ */ jsx("h2", { className: "text-sm font-semibold", children: title }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => onOpenChange(false),
                    "aria-label": "Close",
                    className: "ml-auto rounded p-1 text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                    children: /* @__PURE__ */ jsx(X, { className: "h-4 w-4" })
                  }
                )
              ] }),
              children
            ]
          }
        )
      }
    ),
    document.body
  );
}

// src/EmojiTextarea.tsx
import { forwardRef as forwardRef2, useEffect as useEffect2, useImperativeHandle, useLayoutEffect as useLayoutEffect2, useRef as useRef2 } from "react";
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var useBrowserLayoutEffect2 = typeof window === "undefined" ? useEffect2 : useLayoutEffect2;
var TOKEN = /<(a?):(\w{2,32}):(\d{17,20})>|<(@!?|@&|#)(\d{15,25})>/g;
function splitEmoji(value) {
  const out = [];
  let last = 0;
  for (const m2 of value.matchAll(TOKEN)) {
    const at = m2.index ?? 0;
    if (at > last) out.push({ text: value.slice(last, at) });
    if (m2[3]) out.push({ token: m2[0], kind: "emoji", animated: m2[1] === "a", name: m2[2], id: m2[3] });
    else out.push({ token: m2[0], kind: m2[4] === "#" ? "channel" : m2[4] === "@&" ? "role" : "user", id: m2[5] });
    last = at + m2[0].length;
  }
  if (last < value.length) out.push({ text: value.slice(last) });
  return out;
}
var tokenOf = (n2) => n2.nodeType === 1 ? n2.dataset.token : void 0;
var isTail = (n2) => n2.nodeType === 1 && n2.dataset.tail != null;
function nodeLength(n2) {
  if (n2.nodeType === 3) return (n2.nodeValue ?? "").length;
  const token = tokenOf(n2);
  if (token != null) return token.length;
  if (n2.nodeName === "BR") return isTail(n2) ? 0 : 1;
  let len = 0;
  n2.childNodes.forEach((c2) => {
    len += nodeLength(c2);
  });
  return len;
}
function serialize2(root) {
  let s2 = "";
  const walk = (node) => {
    node.childNodes.forEach((n2) => {
      if (n2.nodeType === 3) s2 += (n2.nodeValue ?? "").replace(/ /g, " ");
      else if (tokenOf(n2) != null) s2 += tokenOf(n2);
      else if (n2.nodeName === "BR") {
        if (!isTail(n2)) s2 += "\n";
      } else if (n2.nodeType === 1) walk(n2);
    });
  };
  walk(root);
  return s2;
}
var SIZE = "height:1.375em;width:auto;vertical-align:-0.3em;margin:0 0.05em";
function emojiNode(seg) {
  const img = document.createElement("img");
  img.src = `https://cdn.discordapp.com/emojis/${seg.id}.${seg.animated ? "gif" : "png"}?size=48`;
  img.alt = `:${seg.name}:`;
  img.title = `:${seg.name}:`;
  img.draggable = false;
  img.dataset.token = seg.token;
  img.style.cssText = `display:inline-block;${SIZE}`;
  img.onerror = () => {
    const chip = document.createElement("span");
    chip.textContent = `:${seg.name}:`;
    chip.title = "Emoji not found: wrong ID, or deleted";
    chip.contentEditable = "false";
    chip.dataset.token = seg.token;
    chip.style.cssText = "padding:0 0.2em;border-radius:0.25em;background:rgba(239,68,68,0.15);color:rgb(248,113,113)";
    img.replaceWith(chip);
  };
  return img;
}
var FALLBACK = { user: "@user", role: "@role", channel: "#channel" };
function mentionNode(seg, names2) {
  const name = seg.kind === "channel" ? names2?.channels?.[seg.id] : seg.kind === "role" ? names2?.roles?.[seg.id] : names2?.users?.[seg.id];
  const chip = document.createElement("span");
  chip.textContent = name ? `${seg.kind === "channel" ? "#" : "@"}${name}` : FALLBACK[seg.kind];
  chip.title = seg.token;
  chip.contentEditable = "false";
  chip.dataset.token = seg.token;
  chip.style.cssText = "padding:0 0.15em;border-radius:0.25em;background:rgba(88,101,242,0.3);color:rgb(201,205,251);font-weight:500";
  return chip;
}
function render(root, value, names2) {
  const frag = document.createDocumentFragment();
  for (const seg of splitEmoji(value)) {
    frag.appendChild("text" in seg ? document.createTextNode(seg.text) : seg.kind === "emoji" ? emojiNode(seg) : mentionNode(seg, names2));
  }
  if (value.endsWith("\n")) {
    const br = document.createElement("br");
    br.dataset.tail = "";
    frag.appendChild(br);
  }
  root.replaceChildren(frag);
}
function isCanonical(root, value) {
  const dom = [];
  const nodes = Array.from(root.childNodes);
  for (let i2 = 0; i2 < nodes.length; i2++) {
    const n2 = nodes[i2];
    if (n2.nodeType === 3) {
      const t2 = n2.nodeValue ?? "";
      if (typeof dom[dom.length - 1] === "string") dom[dom.length - 1] += t2;
      else if (t2) dom.push(t2);
    } else if (tokenOf(n2) != null) dom.push({ token: tokenOf(n2) });
    else if (isTail(n2) && i2 === nodes.length - 1) continue;
    else return false;
  }
  const want = splitEmoji(value);
  if (want.length !== dom.length) return false;
  for (let i2 = 0; i2 < want.length; i2++) {
    const w2 = want[i2], d2 = dom[i2];
    if ("text" in w2 ? w2.text !== d2 : typeof d2 === "string" || d2.token !== w2.token) return false;
  }
  const last = nodes[nodes.length - 1];
  return value.endsWith("\n") === !!(last && isTail(last));
}
function offsetOf(root, node, offset) {
  for (let p2 = node; p2 && p2 !== root; p2 = p2.parentNode) {
    if (p2 !== node && tokenOf(p2) != null && p2.parentNode) {
      node = p2.parentNode;
      offset = Array.prototype.indexOf.call(p2.parentNode.childNodes, p2) + 1;
      break;
    }
  }
  let total = 0;
  let done = false;
  const visit = (cur) => {
    if (done) return;
    if (cur === node) {
      if (cur.nodeType === 3) total += offset;
      else if (tokenOf(cur) != null) total += offset > 0 ? nodeLength(cur) : 0;
      else for (let i2 = 0; i2 < offset && i2 < cur.childNodes.length; i2++) total += nodeLength(cur.childNodes[i2]);
      done = true;
      return;
    }
    if (cur.nodeType === 3 || tokenOf(cur) != null || cur.nodeName === "BR") {
      total += nodeLength(cur);
      return;
    }
    for (const c2 of Array.from(cur.childNodes)) {
      visit(c2);
      if (done) return;
    }
  };
  visit(root);
  return total;
}
function pointAt(root, pos) {
  let rest = pos;
  const nodes = Array.from(root.childNodes);
  for (let i2 = 0; i2 < nodes.length; i2++) {
    const n2 = nodes[i2];
    const len = nodeLength(n2);
    if (n2.nodeType === 3) {
      if (rest <= len) return [n2, rest];
    } else if (rest < len || rest === 0) {
      return [root, i2];
    }
    rest -= len;
  }
  return [root, nodes.length];
}
function readSelection(root) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const r2 = sel.getRangeAt(0);
  if (!root.contains(r2.startContainer) || !root.contains(r2.endContainer)) return null;
  const a2 = offsetOf(root, r2.startContainer, r2.startOffset);
  const b2 = offsetOf(root, r2.endContainer, r2.endOffset);
  return { start: Math.min(a2, b2), end: Math.max(a2, b2) };
}
function writeSelection(root, start, end = start) {
  const sel = window.getSelection();
  if (!sel) return;
  const [sn, so] = pointAt(root, start);
  const [en, eo] = pointAt(root, end);
  const r2 = document.createRange();
  r2.setStart(sn, so);
  r2.setEnd(en, eo);
  sel.removeAllRanges();
  sel.addRange(r2);
}
var EmojiTextarea = forwardRef2(function EmojiTextarea2({ inline, value, onChange, rows = 4, max, placeholder, ariaLabel, onKeyDown, onBlur, onCaret, mentions, className = "" }, ref) {
  const root = useRef2(null);
  const names2 = useRef2(mentions);
  names2.current = mentions;
  const lastSel = useRef2({ start: value.length, end: value.length });
  const pending = useRef2(null);
  const composing = useRef2(false);
  const history = useRef2({ past: [], future: [], typedAt: 0 });
  const valueRef = useRef2(value);
  valueRef.current = value;
  const clip = (v2) => max != null && v2.length > max ? v2.slice(0, max) : v2;
  const focused = () => !!root.current && document.activeElement === root.current;
  function currentSelection() {
    const el = root.current;
    const s2 = el && focused() ? readSelection(el) : null;
    if (s2) lastSel.current = s2;
    return lastSel.current;
  }
  function sync(v2) {
    const el = root.current;
    if (!el || composing.current) return;
    const sel = pending.current ?? (focused() ? readSelection(el) : null);
    const redraw = !isCanonical(el, v2);
    if (redraw) render(el, v2, names2.current);
    if ((redraw || pending.current) && sel && focused()) {
      const s2 = Math.min(sel.start, v2.length), e2 = Math.min(sel.end, v2.length);
      writeSelection(el, s2, e2);
      lastSel.current = { start: s2, end: e2 };
    }
    pending.current = null;
  }
  useBrowserLayoutEffect2(() => {
    sync(value);
  }, [value]);
  useBrowserLayoutEffect2(() => {
    const el = root.current;
    if (!el || composing.current || !/<(?:@|#)/.test(valueRef.current)) return;
    const sel = focused() ? readSelection(el) : null;
    render(el, valueRef.current, mentions);
    if (sel) writeSelection(el, sel.start, sel.end);
  }, [mentions]);
  useEffect2(() => {
    const onSel = () => {
      const el = root.current;
      if (!el || !focused()) return;
      const s2 = readSelection(el);
      if (s2) lastSel.current = s2;
    };
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
  }, []);
  function commit(next, kind, before) {
    next = clip(next);
    if (next === valueRef.current) {
      sync(next);
      return;
    }
    const h2 = history.current;
    const now = Date.now();
    if (kind === "edit" || now - h2.typedAt > 800 || h2.past.length === 0) {
      h2.past.push(before);
      if (h2.past.length > 200) h2.past.shift();
    }
    h2.typedAt = kind === "type" ? now : 0;
    h2.future = [];
    onChange(next);
  }
  function replaceSelection(text) {
    const v2 = valueRef.current;
    const sel = currentSelection();
    const next = clip(v2.slice(0, sel.start) + text + v2.slice(sel.end));
    pending.current = { start: Math.min(sel.start + text.length, next.length), end: Math.min(sel.start + text.length, next.length) };
    commit(next, "edit", { value: v2, sel });
  }
  function step(from) {
    const h2 = history.current;
    const snap = h2[from].pop();
    if (!snap) return;
    (from === "past" ? h2.future : h2.past).push({ value: valueRef.current, sel: currentSelection() });
    h2.typedAt = 0;
    pending.current = snap.sel;
    if (snap.value === valueRef.current) sync(snap.value);
    else onChange(snap.value);
  }
  useImperativeHandle(ref, () => ({
    focus: () => root.current?.focus(),
    getSelection: currentSelection,
    edit(next, start, end = start) {
      const v2 = valueRef.current;
      const before = { value: v2, sel: currentSelection() };
      root.current?.focus();
      next = clip(next);
      pending.current = { start: Math.min(start, next.length), end: Math.min(end, next.length) };
      commit(next, "edit", before);
    }
  }));
  function handleInput() {
    const el = root.current;
    if (!el || composing.current) return;
    const before = { value: valueRef.current, sel: lastSel.current };
    const next = clip(serialize2(el));
    const sel = readSelection(el);
    if (sel) lastSel.current = sel;
    commit(next, "type", before);
    onCaret?.(next, lastSel.current.end);
  }
  function handleKeyDown(e2) {
    onKeyDown?.(e2);
    if (e2.defaultPrevented) return;
    const mod = (e2.ctrlKey || e2.metaKey) && !e2.altKey;
    const key = e2.key.toLowerCase();
    if (mod && key === "z") {
      e2.preventDefault();
      step(e2.shiftKey ? "future" : "past");
      return;
    }
    if (mod && key === "y") {
      e2.preventDefault();
      step("future");
      return;
    }
    if (e2.key === "Enter" && !composing.current) {
      e2.preventDefault();
      replaceSelection("\n");
    }
  }
  const minHeight = inline ? "1.375em" : `calc(${rows} * 1.25rem + 1rem + 2px)`;
  return /* @__PURE__ */ jsxs2("div", { style: { position: "relative" }, children: [
    /* @__PURE__ */ jsx2(
      "div",
      {
        ref: root,
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": ariaLabel,
        contentEditable: true,
        suppressContentEditableWarning: true,
        spellCheck: true,
        className: inline ? "dbx-write" : `w-full overflow-hidden rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none focus:border-dbx-accent-500 ${className}`,
        style: { minHeight, whiteSpace: "pre-wrap", overflowWrap: "anywhere" },
        onInput: handleInput,
        onKeyDown: handleKeyDown,
        onBlur,
        onClick: () => onCaret?.(valueRef.current, currentSelection().end),
        onCompositionStart: () => {
          composing.current = true;
        },
        onCompositionEnd: () => {
          composing.current = false;
          handleInput();
        },
        onPaste: (e2) => {
          e2.preventDefault();
          replaceSelection(e2.clipboardData.getData("text/plain").replace(/\r\n?/g, "\n"));
        },
        onCopy: (e2) => {
          const s2 = currentSelection();
          if (s2.start === s2.end) return;
          e2.preventDefault();
          e2.clipboardData.setData("text/plain", valueRef.current.slice(s2.start, s2.end));
        },
        onCut: (e2) => {
          const s2 = currentSelection();
          if (s2.start === s2.end) return;
          e2.preventDefault();
          e2.clipboardData.setData("text/plain", valueRef.current.slice(s2.start, s2.end));
          replaceSelection("");
        },
        onDrop: (e2) => e2.preventDefault()
      }
    ),
    value === "" && placeholder && /* @__PURE__ */ jsx2(
      "span",
      {
        className: "select-none text-sm text-muted-foreground/60",
        style: { position: "absolute", left: inline ? 0 : "0.75rem", top: inline ? 0 : "0.5rem", pointerEvents: "none", whiteSpace: "pre-wrap" },
        children: placeholder
      }
    )
  ] });
});

// src/context.ts
import { createContext, useContext } from "react";
var BuilderContext = createContext({});
var useBuilderIntegrations = () => useContext(BuilderContext);
var SyntaxContext = createContext(PERCENT_PLACEHOLDERS);
var useSyntax = () => useContext(SyntaxContext);
var PaletteContext = createContext({ open: () => {
} });
var usePalette = () => useContext(PaletteContext);

// src/MediaPicker.tsx
import { useEffect as useEffect3, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Fragment, jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
function fmtSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}
function MediaPicker({
  media,
  open,
  onOpenChange,
  onSelect,
  imagesOnly = true
}) {
  const Dialog = useBuilderIntegrations().modal ?? Modal;
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  useEffect3(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    media.list().then((a2) => {
      if (active) setAssets(imagesOnly ? a2.filter((x2) => (x2.type || "").startsWith("image/")) : a2);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [open, media, imagesOnly]);
  async function remove(id) {
    setBusyId(id);
    try {
      await media.remove(id);
      setAssets((prev) => prev.filter((a2) => a2.id !== id));
    } finally {
      setBusyId(null);
    }
  }
  return /* @__PURE__ */ jsx3(Dialog, { open, onOpenChange, title: "Media library", className: "max-h-[85vh] max-w-3xl overflow-y-auto", children: /* @__PURE__ */ jsx3("div", { className: "space-y-2", children: loading ? /* @__PURE__ */ jsx3("div", { className: "grid grid-cols-3 gap-2 sm:grid-cols-4", children: Array.from({ length: 8 }).map((_2, i2) => /* @__PURE__ */ jsx3(Skeleton, { className: "h-28 w-full" }, i2)) }) : assets.length === 0 ? /* @__PURE__ */ jsx3("p", { className: "py-8 text-center text-sm text-muted-foreground", children: "No uploads yet. Images you upload appear here." }) : /* @__PURE__ */ jsxs3(Fragment, { children: [
    /* @__PURE__ */ jsx3("p", { className: "text-[11px] text-muted-foreground", children: "Click an image to use it. A deleted image stops showing in messages that use it." }),
    /* @__PURE__ */ jsx3("div", { className: "grid grid-cols-3 gap-2 sm:grid-cols-4", children: assets.map((a2) => /* @__PURE__ */ jsxs3("div", { className: "group relative overflow-hidden rounded-md border border-border/60", children: [
      /* @__PURE__ */ jsx3("button", { type: "button", onClick: () => {
        onSelect(a2.url);
        onOpenChange(false);
      }, className: "block w-full", children: /* @__PURE__ */ jsx3("img", { src: a2.url, alt: a2.name ?? "", className: "h-28 w-full object-cover transition-transform group-hover:scale-105" }) }),
      /* @__PURE__ */ jsxs3("div", { className: "flex items-center justify-between gap-1 px-1.5 py-1 text-[10px] text-muted-foreground", children: [
        /* @__PURE__ */ jsx3("span", { className: "truncate", title: a2.name ?? "", children: a2.name || "image" }),
        /* @__PURE__ */ jsx3("span", { className: "shrink-0", children: fmtSize(a2.size) })
      ] }),
      /* @__PURE__ */ jsx3(
        "button",
        {
          type: "button",
          onClick: () => remove(a2.id),
          disabled: busyId === a2.id,
          title: "Delete",
          className: "absolute right-1 top-1 rounded bg-black/60 p-1 opacity-0 transition-opacity hover:bg-black/80 group-hover:opacity-100",
          children: busyId === a2.id ? /* @__PURE__ */ jsx3(Loader2, { className: "h-3.5 w-3.5 animate-spin text-white" }) : /* @__PURE__ */ jsx3(Trash2, { className: "h-3.5 w-3.5 text-red-400" })
        }
      )
    ] }, a2.id)) })
  ] }) }) });
}

// src/mentions.ts
import { createContext as createContext2, useContext as useContext2, useEffect as useEffect4, useMemo, useRef as useRef3, useState as useState2 } from "react";
var USER_MENTION = /<@!?(\d{15,25})>/g;
function mentionedUserIds(model) {
  return [...new Set(Array.from(JSON.stringify(model).matchAll(USER_MENTION), (m2) => m2[1]))];
}
var byId = (list) => Object.fromEntries((list ?? []).map((x2) => [x2.id, x2.name]));
function useMentionNames({ model, channels, roles, resolveUsers }) {
  const [users, setUsers] = useState2({});
  const asked = useRef3(/* @__PURE__ */ new Set());
  const wanted = useMemo(() => mentionedUserIds(model).join(","), [model]);
  useEffect4(() => {
    if (!resolveUsers || !wanted) return;
    let active = true;
    const timer = setTimeout(() => {
      const missing = wanted.split(",").filter((id) => !asked.current.has(id));
      if (missing.length === 0) return;
      missing.forEach((id) => asked.current.add(id));
      resolveUsers(missing).then((found) => {
        if (active && found.length > 0) setUsers((prev) => ({ ...prev, ...Object.fromEntries(found.map((u2) => [u2.id, u2.name])) }));
      }).catch(() => {
      });
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [wanted, resolveUsers]);
  const channelNames = useMemo(() => byId(channels), [channels]);
  const roleNames = useMemo(() => byId(roles), [roles]);
  return useMemo(() => ({ channels: channelNames, roles: roleNames, users }), [channelNames, roleNames, users]);
}
var MentionNamesContext = createContext2(void 0);
var useMentionNamesContext = () => useContext2(MentionNamesContext);

// src/fields.tsx
import { Images } from "lucide-react";
import { Fragment as Fragment2, jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
var emojiSearch = null;
var emojiSearchLoading = null;
function loadEmojiSearch() {
  if (emojiSearch) return Promise.resolve(emojiSearch);
  emojiSearchLoading ??= import("./emoji.js").then((m2) => emojiSearch = m2.searchEmojis);
  return emojiSearchLoading;
}
function FieldLabel({ children }) {
  return /* @__PURE__ */ jsx4("label", { className: "text-[11px] font-semibold uppercase tracking-wide text-muted-foreground", children });
}
function Popover({
  trigger,
  children,
  align = "end"
}) {
  const [open, setOpen] = useState3(false);
  const ref = useRef4(null);
  useEffect5(() => {
    if (!open) return;
    const onDoc = (e2) => {
      if (ref.current && !ref.current.contains(e2.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);
  return /* @__PURE__ */ jsxs4("div", { ref, className: "relative inline-block", children: [
    /* @__PURE__ */ jsx4("span", { onClick: () => setOpen((o2) => !o2), children: trigger }),
    open && /* @__PURE__ */ jsx4(
      "div",
      {
        className: `absolute z-50 mt-1 rounded-md border border-border/60 bg-popover p-2 shadow-lg ${align === "end" ? "right-0" : "left-0"}`,
        children: children(() => setOpen(false))
      }
    )
  ] });
}
function ToolbarButton({ title, onClick, children }) {
  return /* @__PURE__ */ jsx4(
    "button",
    {
      type: "button",
      title,
      onMouseDown: (e2) => e2.preventDefault(),
      onClick,
      className: "flex h-8 w-6 items-center justify-center rounded text-muted-foreground hover:bg-muted/50 hover:text-foreground sm:h-6",
      children
    }
  );
}
function customEmojiUrl(id, animated) {
  return `https://cdn.discordapp.com/emojis/${id}.${animated ? "gif" : "png"}`;
}
function isImageVariable(name) {
  return /avatar|icon|image/i.test(name);
}
function EmojiGrid({ onPick }) {
  const { emojis } = useBuilderIntegrations();
  const server = emojis ?? [];
  const [tab, setTab] = useState3("standard");
  const [q2, setQ] = useState3("");
  const query = q2.trim().toLowerCase();
  const [search, setSearch] = useState3(() => emojiSearch);
  useEffect5(() => {
    if (search) return;
    let active = true;
    loadEmojiSearch().then((fn) => {
      if (active) setSearch(() => fn);
    });
    return () => {
      active = false;
    };
  }, [search]);
  const uni = search ? search(q2) : [];
  const srv = query ? server.filter((e2) => e2.name.toLowerCase().includes(query)) : server;
  const showing = server.length > 0 ? tab : "standard";
  return /* @__PURE__ */ jsxs4("div", { className: "w-[min(18rem,calc(100vw-3rem))]", children: [
    server.length > 0 && /* @__PURE__ */ jsx4("div", { className: "mb-1.5 flex gap-1 rounded-md bg-muted/30 p-0.5 text-xs", children: [["standard", "Standard"], ["server", `Server (${server.length})`]].map(([id, label]) => /* @__PURE__ */ jsx4(
      "button",
      {
        type: "button",
        onClick: () => setTab(id),
        "aria-pressed": showing === id,
        className: `flex-1 rounded px-2 py-1 font-medium transition-colors ${showing === id ? "bg-dbx-accent-600 text-white" : "text-muted-foreground hover:text-foreground"}`,
        children: label
      },
      id
    )) }),
    /* @__PURE__ */ jsx4(
      Input,
      {
        value: q2,
        onChange: (e2) => setQ(e2.target.value),
        placeholder: showing === "server" ? "Search server emoji\u2026" : "Search emoji\u2026",
        className: "mb-1.5 h-7 text-xs"
      }
    ),
    /* @__PURE__ */ jsx4("div", { className: "max-h-52 overflow-y-auto overscroll-contain pr-1", children: showing === "standard" ? !search ? /* @__PURE__ */ jsxs4("p", { className: "flex items-center gap-1.5 px-1 py-2 text-xs text-muted-foreground", children: [
      /* @__PURE__ */ jsx4(Loader22, { className: "h-3 w-3 animate-spin" }),
      " Loading emoji\u2026"
    ] }) : uni.length > 0 ? /* @__PURE__ */ jsx4("div", { className: "grid grid-cols-7 justify-items-center gap-0.5 sm:grid-cols-8", children: uni.map((e2) => /* @__PURE__ */ jsx4("button", { type: "button", title: e2.keywords, onClick: () => onPick(e2.char), className: "flex h-8 w-8 items-center justify-center rounded text-base hover:bg-muted/50 sm:h-7 sm:w-7", children: e2.char }, e2.char)) }) : /* @__PURE__ */ jsx4("p", { className: "px-1 py-2 text-xs text-muted-foreground", children: "No emoji found." }) : srv.length > 0 ? /* @__PURE__ */ jsx4("div", { className: "grid grid-cols-7 justify-items-center gap-0.5 sm:grid-cols-8", children: srv.map((e2) => /* @__PURE__ */ jsx4("button", { type: "button", title: e2.name, onClick: () => onPick(`<${e2.animated ? "a" : ""}:${e2.name}:${e2.id}>`), className: "flex h-8 w-8 items-center justify-center rounded hover:bg-muted/50 sm:h-7 sm:w-7", children: /* @__PURE__ */ jsx4("img", { src: customEmojiUrl(e2.id, e2.animated), alt: e2.name, loading: "lazy", onError: (ev) => {
      ev.currentTarget.style.visibility = "hidden";
    }, className: "h-6 w-6 object-contain" }) }, e2.id)) }) : /* @__PURE__ */ jsx4("p", { className: "px-1 py-2 text-xs text-muted-foreground", children: "No server emoji found." }) })
  ] });
}
function ranked(list, query, limit) {
  const q2 = query.trim().toLowerCase();
  const bare = (name) => name.toLowerCase().replace(/^[^\p{L}\p{N}]+/u, "");
  return list.map((item) => ({ item, score: bare(item.name).startsWith(q2) ? 0 : item.name.toLowerCase().includes(q2) ? 1 : -1 })).filter((r2) => r2.score >= 0).sort((a2, b2) => a2.score - b2.score).slice(0, limit).map((r2) => r2.item);
}
function useNameableChannels() {
  const { channels, mentionChannels } = useBuilderIntegrations();
  return mentionChannels ?? channels ?? [];
}
function useUserSearch(query) {
  const { searchUsers } = useBuilderIntegrations();
  const [results, setResults] = useState3([]);
  const [busy, setBusy] = useState3(false);
  useEffect5(() => {
    const q2 = query?.trim() ?? "";
    if (!searchUsers || q2.length < 1) {
      setResults([]);
      setBusy(false);
      return;
    }
    let active = true;
    setBusy(true);
    const t2 = setTimeout(async () => {
      try {
        const r2 = await searchUsers(q2);
        if (active) setResults(r2);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setBusy(false);
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(t2);
    };
  }, [query, searchUsers]);
  return { results, busy };
}
function ChannelPicker({ onPick }) {
  const channels = useNameableChannels();
  const [q2, setQ] = useState3("");
  const list = ranked(channels, q2, 60);
  return /* @__PURE__ */ jsxs4("div", { className: "w-[min(14rem,calc(100vw-3rem))]", children: [
    /* @__PURE__ */ jsx4(Input, { value: q2, onChange: (e2) => setQ(e2.target.value), placeholder: "Search channels\u2026", className: "mb-1 h-7 text-xs" }),
    /* @__PURE__ */ jsxs4("div", { className: "max-h-48 overflow-auto overscroll-contain", children: [
      list.map((c2) => /* @__PURE__ */ jsxs4("button", { type: "button", onClick: () => onPick(c2.id), className: "block w-full truncate rounded px-1 py-1 text-left text-xs hover:bg-muted/50", children: [
        "# ",
        c2.name
      ] }, c2.id)),
      list.length === 0 && /* @__PURE__ */ jsx4("p", { className: "px-1 py-2 text-xs text-muted-foreground", children: "No channels found." })
    ] })
  ] });
}
var roleColor = (color) => color && color !== "#000000" ? color : void 0;
function MentionPicker({ onPick }) {
  const { roles, searchUsers } = useBuilderIntegrations();
  const [q2, setQ] = useState3("");
  const { results, busy } = useUserSearch(q2);
  const roleHits = ranked(roles ?? [], q2, 30);
  return /* @__PURE__ */ jsxs4("div", { className: "w-[min(15rem,calc(100vw-3rem))]", children: [
    /* @__PURE__ */ jsx4(
      Input,
      {
        value: q2,
        onChange: (e2) => setQ(e2.target.value),
        placeholder: searchUsers ? roles?.length ? "Search members and roles\u2026" : "Search members\u2026" : "Search roles\u2026",
        className: "mb-1 h-7 text-xs"
      }
    ),
    /* @__PURE__ */ jsxs4("div", { className: "max-h-48 overflow-auto overscroll-contain", children: [
      busy && /* @__PURE__ */ jsx4("p", { className: "px-1 py-2 text-xs text-muted-foreground", children: "Searching\u2026" }),
      !busy && results.map((u2) => /* @__PURE__ */ jsxs4("button", { type: "button", onClick: () => onPick(`<@${u2.id}>`), className: "flex w-full items-center gap-2 rounded px-1 py-1 text-left text-xs hover:bg-muted/50", children: [
        u2.avatar ? /* @__PURE__ */ jsx4("img", { src: u2.avatar, alt: "", className: "h-5 w-5 rounded-full" }) : /* @__PURE__ */ jsx4("span", { className: "h-5 w-5 rounded-full bg-muted" }),
        /* @__PURE__ */ jsx4("span", { className: "truncate", children: u2.name })
      ] }, u2.id)),
      roleHits.map((r2) => /* @__PURE__ */ jsxs4("button", { type: "button", onClick: () => onPick(`<@&${r2.id}>`), className: "flex w-full items-center gap-2 rounded px-1 py-1 text-left text-xs hover:bg-muted/50", children: [
        /* @__PURE__ */ jsx4(AtSign, { className: "h-3.5 w-3.5 shrink-0", style: { color: roleColor(r2.color) } }),
        /* @__PURE__ */ jsx4("span", { className: "truncate", children: r2.name })
      ] }, r2.id)),
      !busy && results.length === 0 && roleHits.length === 0 && /* @__PURE__ */ jsx4("p", { className: "px-1 py-2 text-xs text-muted-foreground", children: q2.trim() ? "Nothing found." : "Type a name." })
    ] })
  ] });
}
function MarkdownField({
  label = "Content",
  value,
  onChange,
  variables,
  rows = 4,
  inline = false,
  inputRef,
  max = 4e3,
  placeholder
}) {
  const local = useRef4(null);
  const ref = inputRef ?? local;
  const { roles, searchUsers } = useBuilderIntegrations();
  const channels = useNameableChannels();
  const names2 = useMentionNamesContext();
  const palette = usePalette();
  const syntax = useSyntax();
  const [ac, setAc] = useState3(null);
  const [acIndex, setAcIndex] = useState3(0);
  const { results: userHits } = useUserSearch(ac?.kind === "mention" ? ac.prefix : null);
  const suggestions = useMemo2(() => {
    if (!ac) return [];
    if (ac.kind === "variable") {
      return (variables ?? []).filter((v2) => v2.name.toLowerCase().startsWith(ac.prefix.toLowerCase())).slice(0, 8).map((v2) => ({
        key: v2.name,
        insert: wrapVariable(v2.name, syntax),
        kind: "variable",
        label: wrapVariable(v2.name, syntax),
        group: v2.group ?? "Message",
        detail: v2.description,
        image: isImageVariable(v2.name)
      }));
    }
    if (ac.kind === "channel") {
      return ranked(channels, ac.prefix, 8).map((c2) => ({ key: c2.id, insert: `<#${c2.id}>`, kind: "channel", label: c2.name }));
    }
    return [
      ...userHits.slice(0, 5).map((u2) => ({ key: `u${u2.id}`, insert: `<@${u2.id}>`, kind: "user", label: u2.name, avatar: u2.avatar })),
      ...ranked(roles ?? [], ac.prefix, 6).map((r2) => ({ key: `r${r2.id}`, insert: `<@&${r2.id}>`, kind: "role", label: r2.name, color: r2.color }))
    ];
  }, [ac, variables, syntax, channels, roles, userHits]);
  function refreshAutocomplete(text, caret) {
    const before = text.slice(0, caret);
    if (variables && variables.length > 0) {
      const blanked = before.replace(variablePattern(syntax, "g"), (m4) => " ".repeat(m4.length));
      const m3 = partialVariablePattern(syntax).exec(blanked);
      if (m3 && !closingVariablePattern(syntax).test(text.slice(caret))) {
        setAc({ kind: "variable", prefix: m3[1], start: caret - m3[1].length - syntax.open.length, end: caret });
        setAcIndex(0);
        return;
      }
    }
    const m2 = /(?:^|[\s(*_~>|])([#@])([^\s#@<>`*_~|]{0,32})$/.exec(before);
    const offered = m2 && (m2[1] === "#" ? channels.length > 0 : (roles?.length ?? 0) > 0 || !!searchUsers);
    if (m2 && offered) {
      setAc({ kind: m2[1] === "#" ? "channel" : "mention", prefix: m2[2], start: caret - m2[2].length - 1, end: caret });
      setAcIndex(0);
      return;
    }
    setAc(null);
  }
  function accept(s2) {
    if (!ac) return;
    const text = s2.insert + (s2.kind !== "variable" && value[ac.end] !== " " ? " " : "");
    setAc(null);
    edit(`${value.slice(0, ac.start)}${text}${value.slice(ac.end)}`, ac.start + text.length);
  }
  function onKeyDown(e2) {
    if (!ac || suggestions.length === 0) return;
    if (e2.key === "ArrowDown") {
      e2.preventDefault();
      setAcIndex((i2) => (i2 + 1) % suggestions.length);
    } else if (e2.key === "ArrowUp") {
      e2.preventDefault();
      setAcIndex((i2) => (i2 - 1 + suggestions.length) % suggestions.length);
    } else if (e2.key === "Enter" || e2.key === "Tab") {
      e2.preventDefault();
      accept(suggestions[Math.min(acIndex, suggestions.length - 1)]);
    } else if (e2.key === "Escape") {
      setAc(null);
    }
  }
  function edit(next, start, end = start) {
    if (ref.current) ref.current.edit(next, start, end);
    else onChange(next.slice(0, max));
  }
  function selection() {
    return ref.current?.getSelection() ?? { start: value.length, end: value.length };
  }
  function insert(text) {
    const { start, end } = selection();
    edit(value.slice(0, start) + text + value.slice(end), start + text.length);
  }
  function wrap(token, token2 = token) {
    const { start, end } = selection();
    const sel = value.slice(start, end) || "text";
    edit(value.slice(0, start) + token + sel + token2 + value.slice(end), start + token.length, start + token.length + sel.length);
  }
  function prefixLine(prefix) {
    const { start } = selection();
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    edit(value.slice(0, lineStart) + prefix + value.slice(lineStart), start + prefix.length);
  }
  const active = Math.min(acIndex, Math.max(0, suggestions.length - 1));
  return /* @__PURE__ */ jsxs4("div", { className: "min-w-0 space-y-1", children: [
    !inline && /* @__PURE__ */ jsxs4("div", { className: "flex flex-wrap items-center justify-between gap-x-2 gap-y-1", children: [
      /* @__PURE__ */ jsxs4(FieldLabel, { children: [
        label,
        " ",
        /* @__PURE__ */ jsxs4("span", { className: "ml-1 font-normal normal-case text-muted-foreground/60", children: [
          "\xB7 ",
          value.length,
          "/",
          max
        ] })
      ] }),
      /* @__PURE__ */ jsxs4("div", { className: "flex flex-wrap items-center justify-end gap-0.5", children: [
        variables && variables.length > 0 && // Opens the palette next to the preview
        /* @__PURE__ */ jsx4(ToolbarButton, { title: "Variables", onClick: palette.open, children: /* @__PURE__ */ jsx4(Percent, { className: "h-3.5 w-3.5" }) }),
        /* @__PURE__ */ jsx4(Popover, { trigger: /* @__PURE__ */ jsx4(ToolbarButton, { title: "Insert emoji", onClick: () => {
        }, children: /* @__PURE__ */ jsx4(Smile, { className: "h-3.5 w-3.5" }) }), children: (close) => /* @__PURE__ */ jsx4(EmojiGrid, { onPick: (e2) => {
          insert(e2);
          close();
        } }) }),
        searchUsers || roles?.length ? /* @__PURE__ */ jsx4(Popover, { trigger: /* @__PURE__ */ jsx4(ToolbarButton, { title: "Mention a member or role", onClick: () => {
        }, children: /* @__PURE__ */ jsx4(AtSign, { className: "h-3.5 w-3.5" }) }), children: (close) => /* @__PURE__ */ jsx4(MentionPicker, { onPick: (token) => {
          insert(`${token} `);
          close();
        } }) }) : /* @__PURE__ */ jsx4(ToolbarButton, { title: "Mention", onClick: () => insert("<@USER_ID>"), children: /* @__PURE__ */ jsx4(AtSign, { className: "h-3.5 w-3.5" }) }),
        channels.length > 0 ? /* @__PURE__ */ jsx4(Popover, { trigger: /* @__PURE__ */ jsx4(ToolbarButton, { title: "Mention a channel", onClick: () => {
        }, children: /* @__PURE__ */ jsx4(Hash, { className: "h-3.5 w-3.5" }) }), children: (close) => /* @__PURE__ */ jsx4(ChannelPicker, { onPick: (id) => {
          insert(`<#${id}> `);
          close();
        } }) }) : /* @__PURE__ */ jsx4(ToolbarButton, { title: "Channel", onClick: () => insert("<#CHANNEL_ID>"), children: /* @__PURE__ */ jsx4(Hash, { className: "h-3.5 w-3.5" }) }),
        /* @__PURE__ */ jsx4("span", { className: "mx-0.5 h-4 w-px bg-border/60" }),
        /* @__PURE__ */ jsx4(ToolbarButton, { title: "Bold", onClick: () => wrap("**"), children: /* @__PURE__ */ jsx4(Bold, { className: "h-3.5 w-3.5" }) }),
        /* @__PURE__ */ jsx4(ToolbarButton, { title: "Italic", onClick: () => wrap("*"), children: /* @__PURE__ */ jsx4(Italic, { className: "h-3.5 w-3.5" }) }),
        /* @__PURE__ */ jsx4(ToolbarButton, { title: "Strikethrough", onClick: () => wrap("~~"), children: /* @__PURE__ */ jsx4(Strikethrough, { className: "h-3.5 w-3.5" }) }),
        /* @__PURE__ */ jsx4(ToolbarButton, { title: "Heading", onClick: () => prefixLine("## "), children: /* @__PURE__ */ jsx4(Heading, { className: "h-3.5 w-3.5" }) }),
        /* @__PURE__ */ jsx4(ToolbarButton, { title: "Bullet list", onClick: () => prefixLine("- "), children: /* @__PURE__ */ jsx4(List, { className: "h-3.5 w-3.5" }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxs4("div", { className: "relative", children: [
      /* @__PURE__ */ jsx4(
        EmojiTextarea,
        {
          inline,
          ref,
          rows,
          max,
          value,
          placeholder,
          ariaLabel: label,
          onChange,
          onCaret: refreshAutocomplete,
          onKeyDown,
          onBlur: () => setAc(null),
          mentions: names2
        }
      ),
      ac && suggestions.length > 0 && /* @__PURE__ */ jsxs4("div", { className: "absolute left-0 top-full z-50 mt-1 w-96 max-w-[calc(100vw-3rem)] rounded-md border border-border/60 bg-popover p-1 shadow-lg", children: [
        suggestions.map((s2, i2) => /* @__PURE__ */ jsx4(
          "button",
          {
            type: "button",
            onMouseDown: (e2) => e2.preventDefault(),
            onClick: () => accept(s2),
            className: `flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs ${i2 === active ? "bg-muted/50" : "hover:bg-muted/50"}`,
            children: s2.kind === "variable" ? /* @__PURE__ */ jsxs4(Fragment2, { children: [
              s2.image && /* @__PURE__ */ jsx4(ImageIcon, { className: "h-3 w-3 shrink-0 text-muted-foreground" }),
              /* @__PURE__ */ jsx4("span", { className: "shrink-0 font-mono font-semibold text-amber-300", children: s2.label }),
              /* @__PURE__ */ jsx4("span", { className: "shrink-0 rounded bg-dbx-accent-500/15 px-1 py-px text-[9px] font-bold uppercase tracking-wide text-dbx-accent-300", children: s2.group }),
              s2.detail && /* @__PURE__ */ jsx4("span", { className: "ml-auto min-w-0 truncate text-right text-[10px] text-muted-foreground", children: s2.detail })
            ] }) : /* @__PURE__ */ jsxs4(Fragment2, { children: [
              s2.kind === "channel" && /* @__PURE__ */ jsx4(Hash, { className: "h-3.5 w-3.5 shrink-0 text-muted-foreground" }),
              s2.kind === "role" && /* @__PURE__ */ jsx4(AtSign, { className: "h-3.5 w-3.5 shrink-0", style: { color: roleColor(s2.color) ?? void 0 } }),
              s2.kind === "user" && (s2.avatar ? /* @__PURE__ */ jsx4("img", { src: s2.avatar, alt: "", className: "h-5 w-5 shrink-0 rounded-full" }) : /* @__PURE__ */ jsx4("span", { className: "h-5 w-5 shrink-0 rounded-full bg-muted" })),
              /* @__PURE__ */ jsx4("span", { className: "min-w-0 truncate", children: s2.label }),
              s2.kind === "role" && /* @__PURE__ */ jsx4("span", { className: "ml-auto shrink-0 text-[10px] text-muted-foreground", children: "Role" })
            ] })
          },
          s2.key
        )),
        /* @__PURE__ */ jsx4("p", { className: "border-t border-border/60 px-2 pb-0.5 pt-1 text-[10px] text-muted-foreground", children: "Enter to insert, Esc to close" })
      ] })
    ] })
  ] });
}
function TextField({
  label,
  value,
  onChange,
  placeholder,
  max
}) {
  return /* @__PURE__ */ jsxs4("div", { className: "space-y-1", children: [
    /* @__PURE__ */ jsxs4(FieldLabel, { children: [
      label,
      max != null && /* @__PURE__ */ jsxs4("span", { className: "ml-1 font-normal normal-case text-muted-foreground/60", children: [
        "\xB7 ",
        value.length,
        "/",
        max
      ] })
    ] }),
    /* @__PURE__ */ jsx4(Input, { value, placeholder, onChange: (e2) => onChange(max != null ? e2.target.value.slice(0, max) : e2.target.value) })
  ] });
}
function SwitchRow({ label, checked, onChange }) {
  return /* @__PURE__ */ jsxs4("label", { className: "flex cursor-pointer items-center justify-between gap-2 py-1", children: [
    /* @__PURE__ */ jsx4("span", { className: "min-w-0 text-xs text-muted-foreground", children: label }),
    /* @__PURE__ */ jsx4("span", { className: "shrink-0", children: /* @__PURE__ */ jsx4(Switch, { checked, onCheckedChange: onChange }) })
  ] });
}
function SegmentToggle({
  options,
  value,
  onChange
}) {
  return /* @__PURE__ */ jsx4("div", { className: "flex flex-wrap gap-1 rounded-md border border-border/60 bg-muted/20 p-1", children: options.map((o2) => /* @__PURE__ */ jsx4(
    "button",
    {
      type: "button",
      onClick: () => onChange(o2.value),
      className: `rounded px-2.5 py-1 text-xs font-medium transition-colors ${value === o2.value ? "bg-dbx-accent-600 text-white" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"}`,
      children: o2.label
    },
    o2.value
  )) });
}
function ImageField({
  label,
  value,
  onChange,
  onUpload,
  placeholder
}) {
  const inputRef = useRef4(null);
  const [busy, setBusy] = useState3(false);
  const [error, setError] = useState3(null);
  const [pickerOpen, setPickerOpen] = useState3(false);
  const { media } = useBuilderIntegrations();
  async function handleFile(file) {
    if (!file || !onUpload) return;
    setBusy(true);
    setError(null);
    try {
      const url = await onUpload(file);
      onChange(url);
    } catch (e2) {
      setError(e2 instanceof Error ? e2.message : "Upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }
  const isImg = /^https?:\/\/.+/.test(value);
  return /* @__PURE__ */ jsxs4("div", { className: "space-y-1", children: [
    /* @__PURE__ */ jsx4(FieldLabel, { children: label }),
    /* @__PURE__ */ jsxs4("div", { className: "flex items-start gap-2", children: [
      isImg ? /* @__PURE__ */ jsx4("img", { src: value, alt: "", className: "h-12 w-12 shrink-0 rounded border border-border/60 object-cover" }) : /* @__PURE__ */ jsx4("div", { className: "flex h-12 w-12 shrink-0 items-center justify-center rounded border border-border/60 bg-muted/30 text-muted-foreground", children: /* @__PURE__ */ jsx4(ImageIcon, { className: "h-5 w-5" }) }),
      /* @__PURE__ */ jsxs4("div", { className: "min-w-0 flex-1 space-y-1.5", children: [
        /* @__PURE__ */ jsx4(Input, { value, placeholder: placeholder ?? "https://\u2026/image.png", onChange: (e2) => onChange(e2.target.value) }),
        /* @__PURE__ */ jsxs4("div", { className: "flex flex-wrap gap-1.5", children: [
          onUpload && /* @__PURE__ */ jsxs4(Fragment2, { children: [
            /* @__PURE__ */ jsx4(
              "input",
              {
                ref: inputRef,
                type: "file",
                accept: "image/png,image/jpeg,image/gif,image/webp",
                className: "hidden",
                onChange: (e2) => handleFile(e2.target.files?.[0])
              }
            ),
            /* @__PURE__ */ jsxs4(Button, { type: "button", variant: "outline", size: "sm", disabled: busy, onClick: () => inputRef.current?.click(), children: [
              busy ? /* @__PURE__ */ jsx4(Loader22, { className: "mr-1 h-3 w-3 animate-spin" }) : /* @__PURE__ */ jsx4(Upload, { className: "mr-1 h-3 w-3" }),
              busy ? "Uploading\u2026" : "Upload image"
            ] })
          ] }),
          media && /* @__PURE__ */ jsxs4(Button, { type: "button", variant: "outline", size: "sm", onClick: () => setPickerOpen(true), children: [
            /* @__PURE__ */ jsx4(Images, { className: "mr-1 h-3 w-3" }),
            " Library"
          ] })
        ] }),
        error && /* @__PURE__ */ jsx4("p", { className: "text-[11px] text-red-400", children: error })
      ] })
    ] }),
    media && /* @__PURE__ */ jsx4(MediaPicker, { media, open: pickerOpen, onOpenChange: setPickerOpen, onSelect: onChange })
  ] });
}
function FileField({
  label,
  value,
  onChange,
  onUpload,
  placeholder
}) {
  const inputRef = useRef4(null);
  const [busy, setBusy] = useState3(false);
  const [error, setError] = useState3(null);
  async function handleFile(file) {
    if (!file || !onUpload) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await onUpload(file));
    } catch (e2) {
      setError(e2 instanceof Error ? e2.message : "Upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }
  const fileName = value.replace(/^attachment:\/\//, "").split("/").pop() || "";
  return /* @__PURE__ */ jsxs4("div", { className: "space-y-1", children: [
    /* @__PURE__ */ jsx4(FieldLabel, { children: label }),
    /* @__PURE__ */ jsxs4("div", { className: "flex items-center gap-2 rounded-md border border-border/60 bg-muted/20 px-2 py-1.5", children: [
      /* @__PURE__ */ jsx4(Paperclip, { className: "h-4 w-4 shrink-0 text-muted-foreground" }),
      /* @__PURE__ */ jsx4("span", { className: "min-w-0 flex-1 truncate text-sm", children: fileName || /* @__PURE__ */ jsx4("span", { className: "text-muted-foreground", children: "No file" }) }),
      onUpload && /* @__PURE__ */ jsxs4(Fragment2, { children: [
        /* @__PURE__ */ jsx4("input", { ref: inputRef, type: "file", className: "hidden", onChange: (e2) => handleFile(e2.target.files?.[0]) }),
        /* @__PURE__ */ jsxs4(Button, { type: "button", variant: "outline", size: "sm", disabled: busy, onClick: () => inputRef.current?.click(), children: [
          busy ? /* @__PURE__ */ jsx4(Loader22, { className: "mr-1 h-3 w-3 animate-spin" }) : /* @__PURE__ */ jsx4(Upload, { className: "mr-1 h-3 w-3" }),
          busy ? "Uploading\u2026" : "Upload file"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx4(Input, { value, placeholder: placeholder ?? "attachment://file.png", onChange: (e2) => onChange(e2.target.value) }),
    error && /* @__PURE__ */ jsx4("p", { className: "text-[11px] text-red-400", children: error })
  ] });
}

// src/Slots.tsx
import { Fragment as Fragment3, jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";
var Sources = createContext3([]);
function slotsOf(model) {
  return model.components.flatMap((n2) => n2.type === "container" ? n2.children : [n2]).filter((n2) => n2.type === "slot");
}
function remaining(model, sources) {
  const used = new Set(slotsOf(model).map((n2) => n2.source));
  return sources.filter((s2) => !used.has(s2.key));
}
function SlotSettings({ node, change, allowed }) {
  const source = allowed.find((s2) => s2.key === node.source);
  const [active, setActive] = useState4("");
  const item = source?.actions?.find((a2) => a2.key === active) ?? source?.actions?.[0];
  const key = item?.key;
  const appearance = key ? node.overrides?.[key] : void 0;
  const set = (patch) => {
    if (key) change({ ...node, overrides: { ...node.overrides, [key]: { ...appearance, ...patch } } });
  };
  const layouts = [{ value: "auto", label: "Auto" }, { value: "buttons", label: "Buttons" }];
  if (source?.overflow) layouts.push({ value: "overflow", label: "Buttons + \u22EF" });
  if (source?.select) layouts.push({ value: "select", label: "Dropdown" });
  return /* @__PURE__ */ jsxs5("div", { className: "dbx-slot-controls space-y-3", children: [
    (!source || allowed.length > 1) && /* @__PURE__ */ jsxs5("label", { children: [
      "Source",
      /* @__PURE__ */ jsxs5("select", { value: node.source, onChange: (e2) => change({ type: "slot", id: node.id, source: e2.target.value, layout: "auto", visible: 3 }), children: [
        !source && /* @__PURE__ */ jsx5("option", { value: node.source, disabled: true, children: "Unavailable here" }),
        allowed.map((s2) => /* @__PURE__ */ jsx5("option", { value: s2.key, children: s2.label }, s2.key))
      ] })
    ] }),
    source && /* @__PURE__ */ jsxs5(Fragment3, { children: [
      source.actions && (source.overflow || source.select) && /* @__PURE__ */ jsxs5(Fragment3, { children: [
        /* @__PURE__ */ jsx5(SegmentToggle, { options: layouts, value: node.layout ?? "auto", onChange: (layout) => change({ ...node, layout }) }),
        node.layout === "overflow" && /* @__PURE__ */ jsxs5(Fragment3, { children: [
          /* @__PURE__ */ jsxs5("label", { children: [
            "Visible buttons",
            /* @__PURE__ */ jsx5(
              SegmentToggle,
              {
                options: [0, 1, 2, 3, 4].map((n2) => ({ value: String(n2), label: String(n2) })),
                value: String(node.visible ?? 3),
                onChange: (v2) => change({ ...node, visible: Number(v2) })
              }
            )
          ] }),
          /* @__PURE__ */ jsxs5("p", { className: "text-xs text-muted-foreground", children: [
            "Up to eight more actions fit in \u22EF. ",
            source.select ? "Larger lists use a dropdown." : "Longer lists use more rows."
          ] })
        ] })
      ] }),
      source.customize && key && item && /* @__PURE__ */ jsxs5(Fragment3, { children: [
        /* @__PURE__ */ jsxs5("label", { children: [
          "Button",
          /* @__PURE__ */ jsx5("select", { value: key, onChange: (e2) => setActive(e2.target.value), children: source.actions?.map((a2) => /* @__PURE__ */ jsx5("option", { value: a2.key, children: a2.label }, a2.key)) })
        ] }),
        /* @__PURE__ */ jsx5(TextField, { label: "Label", value: appearance?.label ?? "", placeholder: item.label, max: 80, onChange: (label) => set({ label }) }),
        /* @__PURE__ */ jsx5(TextField, { label: "Emoji", value: appearance?.emoji ?? "", placeholder: item.emoji?.name ?? "Default", max: 100, onChange: (emoji) => set({ emoji }) }),
        /* @__PURE__ */ jsx5(
          SegmentToggle,
          {
            options: ["Default", "Blue", "Grey", "Green", "Red"].map((label, i2) => ({ value: String(i2), label })),
            value: String(appearance?.style ?? 0),
            onChange: (v2) => set({ style: Number(v2) || void 0 })
          }
        )
      ] }),
      /* @__PURE__ */ jsxs5("p", { className: "flex items-center gap-1 text-xs text-muted-foreground", children: [
        /* @__PURE__ */ jsx5(LockKeyhole, { size: 12 }),
        " Actions are managed by the project."
      ] })
    ] })
  ] });
}
var colors = ["", "#5865f2", "#4e5058", "#248046", "#da373c"];
function SourceView({ node, source, editing }) {
  const sources = useContext3(Sources);
  const current = source ?? sources.find((s2) => s2.key === node.source);
  if (!current) return editing ? /* @__PURE__ */ jsxs5("span", { className: "text-amber-300", children: [
    "Unavailable here \xB7 ",
    node.source
  ] }) : null;
  const blocks = sourceBlocks(current, node, true);
  return /* @__PURE__ */ jsxs5("div", { className: "dbx-source", children: [
    editing && /* @__PURE__ */ jsxs5("div", { className: "dbx-source-name", children: [
      /* @__PURE__ */ jsx5(Layers, { size: 12 }),
      " ",
      current.label
    ] }),
    !blocks.length && editing && /* @__PURE__ */ jsx5("span", { className: "text-xs text-muted-foreground", children: "No entries available" }),
    blocks.map((row, i2) => row.type === 10 ? /* @__PURE__ */ jsx5("div", { className: "whitespace-pre-wrap", children: row.content }, i2) : /* @__PURE__ */ jsx5("div", { className: "dbx-source-row", children: row.components?.map((b2, j) => b2.type === 3 || b2.type === 25 ? /* @__PURE__ */ jsxs5("details", { className: b2.type === 3 ? "dbx-dropdown" : void 0, children: [
      /* @__PURE__ */ jsx5("summary", { "aria-label": b2.placeholder || "More actions", className: b2.type === 3 ? "dbx-source-select" : void 0, children: b2.type === 3 ? /* @__PURE__ */ jsxs5(Fragment3, { children: [
        b2.placeholder,
        /* @__PURE__ */ jsx5(ChevronDown, { size: 16 })
      ] }) : /* @__PURE__ */ jsx5(Ellipsis, { size: 16 }) }),
      /* @__PURE__ */ jsx5("div", { className: "dbx-options", children: (b2.options ?? b2.groups[0].components).map((a2, k) => /* @__PURE__ */ jsxs5("div", { children: [
        a2.emoji?.name,
        " ",
        a2.label,
        a2.description && /* @__PURE__ */ jsx5("small", { children: a2.description })
      ] }, k)) })
    ] }, j) : /* @__PURE__ */ jsxs5("span", { style: { backgroundColor: colors[b2.style], opacity: b2.disabled ? 0.5 : 1 }, children: [
      b2.emoji?.id && /^\d+$/.test(b2.emoji.id) ? /* @__PURE__ */ jsx5("img", { alt: "", width: 16, src: "https://cdn.discordapp.com/emojis/" + b2.emoji.id + ".webp" }) : b2.emoji?.name,
      " ",
      b2.label
    ] }, j)) }, i2))
  ] });
}

// src/DiscordMessageBuilder.tsx
import { LockKeyhole as LockKeyhole3, Percent as Percent3 } from "lucide-react";

// src/BlockBody.tsx
import { useState as useState6 } from "react";

// src/AddComponent.tsx
import { ChevronsDownUp, Layers as Layers2, Box, Image as ImageIcon2, LayoutPanelTop, Minus, MousePointerClick, Paperclip as Paperclip2, Plus, Type } from "lucide-react";
import { jsx as jsx6, jsxs as jsxs6 } from "react/jsx-runtime";
var BLOCK_ICONS = {
  collapsible: ChevronsDownUp,
  slot: Layers2,
  container: Box,
  text: Type,
  section: LayoutPanelTop,
  separator: Minus,
  media_gallery: ImageIcon2,
  file: Paperclip2,
  action_row: MousePointerClick
};
function AddPill({ icon: Icon2, label, title, onClick }) {
  return /* @__PURE__ */ jsxs6(
    "button",
    {
      type: "button",
      onClick,
      title,
      className: "flex items-center gap-1.5 rounded-full border border-border/60 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-dbx-accent-500/60 hover:bg-dbx-accent-500/10 hover:text-foreground",
      children: [
        /* @__PURE__ */ jsx6(Icon2, { className: "h-3.5 w-3.5 text-dbx-accent-400" }),
        label
      ]
    }
  );
}
function AddRow({ children }) {
  return /* @__PURE__ */ jsxs6("div", { className: "flex flex-wrap items-center gap-1.5", children: [
    /* @__PURE__ */ jsxs6("span", { className: "mr-1 flex items-center text-xs text-muted-foreground", children: [
      /* @__PURE__ */ jsx6(Plus, { className: "mr-1 h-3.5 w-3.5" }),
      " Add"
    ] }),
    children
  ] });
}
function AddComponentCards({ kinds, onAdd }) {
  return /* @__PURE__ */ jsx6(AddRow, { children: kinds.map((k) => /* @__PURE__ */ jsx6(AddPill, { icon: BLOCK_ICONS[k], label: BLOCK_LABELS[k], title: BLOCK_DESCRIPTIONS[k], onClick: () => onAdd(k) }, k)) });
}
function AddComponentBar({ kinds, onAdd }) {
  return /* @__PURE__ */ jsxs6("div", { className: "flex flex-wrap gap-1.5", children: [
    kinds.map((k) => {
      const Icon2 = BLOCK_ICONS[k];
      return /* @__PURE__ */ jsxs6(
        "button",
        {
          type: "button",
          onClick: () => onAdd(k),
          className: "flex items-center gap-1.5 rounded-md border border-border/60 bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-dbx-accent-500/60 hover:text-foreground",
          children: [
            /* @__PURE__ */ jsx6(Icon2, { className: "h-3.5 w-3.5" }),
            BLOCK_LABELS[k]
          ]
        },
        k
      );
    }),
    /* @__PURE__ */ jsxs6("span", { className: "flex items-center text-[11px] text-muted-foreground/60", children: [
      /* @__PURE__ */ jsx6(Plus, { className: "mr-0.5 h-3 w-3" }),
      " Add inside"
    ] })
  ] });
}

// src/BlockBody.tsx
import { ArrowDown, ArrowUp, Plus as Plus2, Trash2 as Trash22 } from "lucide-react";

// src/ButtonActions.tsx
import { Pencil } from "lucide-react";
import { Fragment as Fragment4, jsx as jsx7, jsxs as jsxs7 } from "react/jsx-runtime";
var BUTTON_ACTION_OPTIONS = [
  { value: "none", label: "Nothing" },
  { value: "reply", label: "Private reply" },
  { value: "send_dm", label: "DM the user" },
  { value: "send_channel", label: "Post in a channel" }
];
function DiscordActionEditor({ action: raw, onChange, variables }) {
  const { channels, editRichMessage } = useBuilderIntegrations();
  const syntax = useSyntax();
  const action = raw ?? { type: "none" };
  const setAction = (patch) => onChange({ ...action, ...patch });
  return /* @__PURE__ */ jsxs7("div", { className: "space-y-2 rounded-md border border-border/60 bg-background/40 p-2", children: [
    /* @__PURE__ */ jsxs7("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsx7(FieldLabel, { children: "On click" }),
      /* @__PURE__ */ jsx7(
        SegmentToggle,
        {
          options: BUTTON_ACTION_OPTIONS,
          value: action.type,
          onChange: (type) => setAction({ type })
        }
      )
    ] }),
    action.type !== "none" && /* @__PURE__ */ jsxs7(Fragment4, { children: [
      action.type === "send_channel" && /* @__PURE__ */ jsxs7("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsx7(FieldLabel, { children: "Channel" }),
        /* @__PURE__ */ jsxs7(
          "select",
          {
            value: action.channelId ?? "",
            onChange: (e2) => setAction({ channelId: e2.target.value || void 0 }),
            className: "h-8 w-full rounded-md border border-border/60 bg-background px-2 text-xs",
            children: [
              /* @__PURE__ */ jsx7("option", { value: "", children: "Choose a channel\u2026" }),
              (channels ?? []).map((c2) => /* @__PURE__ */ jsxs7("option", { value: c2.id, children: [
                "# ",
                c2.name
              ] }, c2.id))
            ]
          }
        )
      ] }),
      editRichMessage && /* @__PURE__ */ jsxs7("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsx7(FieldLabel, { children: "Response type" }),
        /* @__PURE__ */ jsx7(
          SegmentToggle,
          {
            options: [{ value: "text", label: "Text" }, { value: "rich", label: "Rich message" }],
            value: action.rich ? "rich" : "text",
            onChange: (v2) => setAction({ rich: v2 === "rich" })
          }
        )
      ] }),
      action.rich && editRichMessage ? /* @__PURE__ */ jsxs7("div", { className: "flex items-center justify-between gap-2 rounded-md border border-border/60 bg-muted/20 px-2 py-1.5", children: [
        /* @__PURE__ */ jsx7("span", { className: "text-xs text-muted-foreground", children: action.model && action.model.components.length > 0 ? `Rich message \xB7 ${action.model.components.length} block${action.model.components.length === 1 ? "" : "s"}` : "No message yet" }),
        /* @__PURE__ */ jsxs7(
          Button,
          {
            variant: "outline",
            size: "sm",
            onClick: () => editRichMessage(action.model, (model) => setAction({ model })),
            children: [
              /* @__PURE__ */ jsx7(Pencil, { className: "mr-1 h-3 w-3" }),
              " ",
              action.model ? "Edit" : "Create",
              " message"
            ]
          }
        )
      ] }) : /* @__PURE__ */ jsx7(
        MarkdownField,
        {
          label: action.type === "send_dm" ? "DM message" : action.type === "reply" ? "Reply message" : "Message to post",
          value: action.content ?? "",
          onChange: (content) => setAction({ content }),
          variables,
          rows: 3,
          max: 2e3,
          placeholder: `Hey ${wrapVariable("user", syntax)}, thanks for clicking!`
        }
      ),
      action.type === "reply" && /* @__PURE__ */ jsx7(
        SwitchRow,
        {
          label: "Private reply (only the user who clicked sees it)",
          checked: action.ephemeral !== false,
          onChange: (v2) => setAction({ ephemeral: v2 })
        }
      ),
      /* @__PURE__ */ jsx7("p", { className: "text-[11px] text-muted-foreground", children: "Needs a custom ID. The action is saved when the message is sent." })
    ] })
  ] });
}

// src/ColorField.tsx
import { useRef as useRef5, useState as useState5 } from "react";
import { Check, ChevronDown as ChevronDown2, Palette, Slash } from "lucide-react";

// node_modules/react-colorful/dist/index.mjs
import e, { useRef as r, useMemo as t, useEffect as n, useState as o, useCallback as a, useLayoutEffect as l } from "react";
function u() {
  return (u = Object.assign || function(e2) {
    for (var r2 = 1; r2 < arguments.length; r2++) {
      var t2 = arguments[r2];
      for (var n2 in t2) Object.prototype.hasOwnProperty.call(t2, n2) && (e2[n2] = t2[n2]);
    }
    return e2;
  }).apply(this, arguments);
}
function c(e2, r2) {
  if (null == e2) return {};
  var t2, n2, o2 = {}, a2 = Object.keys(e2);
  for (n2 = 0; n2 < a2.length; n2++) r2.indexOf(t2 = a2[n2]) >= 0 || (o2[t2] = e2[t2]);
  return o2;
}
function i(e2) {
  var t2 = r(e2), n2 = r(function(e3) {
    t2.current && t2.current(e3);
  });
  return t2.current = e2, n2.current;
}
var s = function(e2, r2, t2) {
  return void 0 === r2 && (r2 = 0), void 0 === t2 && (t2 = 1), e2 > t2 ? t2 : e2 < r2 ? r2 : e2;
};
var f = function(e2) {
  return "touches" in e2;
};
var v = function(e2) {
  return e2 && e2.ownerDocument.defaultView || self;
};
var d = function(e2, r2, t2) {
  var n2 = e2.getBoundingClientRect(), o2 = f(r2) ? (function(e3, r3) {
    for (var t3 = 0; t3 < e3.length; t3++) if (e3[t3].identifier === r3) return e3[t3];
    return e3[0];
  })(r2.touches, t2) : r2;
  return { left: s((o2.pageX - (n2.left + v(e2).pageXOffset)) / n2.width), top: s((o2.pageY - (n2.top + v(e2).pageYOffset)) / n2.height) };
};
var h = function(e2) {
  !f(e2) && e2.preventDefault();
};
var m = e.memo(function(o2) {
  var a2 = o2.onMove, l2 = o2.onKey, s2 = c(o2, ["onMove", "onKey"]), m2 = r(null), g2 = i(a2), p2 = i(l2), b2 = r(null), _2 = r(false), x2 = t(function() {
    var e2 = function(e3) {
      h(e3), (f(e3) ? e3.touches.length > 0 : e3.buttons > 0) && m2.current ? g2(d(m2.current, e3, b2.current)) : t2(false);
    }, r2 = function() {
      return t2(false);
    };
    function t2(t3) {
      var n2 = _2.current, o3 = v(m2.current), a3 = t3 ? o3.addEventListener : o3.removeEventListener;
      a3(n2 ? "touchmove" : "mousemove", e2), a3(n2 ? "touchend" : "mouseup", r2);
    }
    return [function(e3) {
      var r3 = e3.nativeEvent, n2 = m2.current;
      if (n2 && (h(r3), !(function(e4, r4) {
        return r4 && !f(e4);
      })(r3, _2.current) && n2)) {
        if (f(r3)) {
          _2.current = true;
          var o3 = r3.changedTouches || [];
          o3.length && (b2.current = o3[0].identifier);
        }
        n2.focus(), g2(d(n2, r3, b2.current)), t2(true);
      }
    }, function(e3) {
      var r3 = e3.which || e3.keyCode;
      r3 < 37 || r3 > 40 || (e3.preventDefault(), p2({ left: 39 === r3 ? 0.05 : 37 === r3 ? -0.05 : 0, top: 40 === r3 ? 0.05 : 38 === r3 ? -0.05 : 0 }));
    }, t2];
  }, [p2, g2]), C2 = x2[0], E = x2[1], H = x2[2];
  return n(function() {
    return H;
  }, [H]), e.createElement("div", u({}, s2, { onTouchStart: C2, onMouseDown: C2, className: "react-colorful__interactive", ref: m2, onKeyDown: E, tabIndex: 0, role: "slider" }));
});
var g = function(e2) {
  return e2.filter(Boolean).join(" ");
};
var p = function(r2) {
  var t2 = r2.color, n2 = r2.left, o2 = r2.top, a2 = void 0 === o2 ? 0.5 : o2, l2 = g(["react-colorful__pointer", r2.className]);
  return e.createElement("div", { className: l2, style: { top: 100 * a2 + "%", left: 100 * n2 + "%" } }, e.createElement("div", { className: "react-colorful__pointer-fill", style: { backgroundColor: t2 } }));
};
var b = function(e2, r2, t2) {
  return void 0 === r2 && (r2 = 0), void 0 === t2 && (t2 = Math.pow(10, r2)), Math.round(t2 * e2) / t2;
};
var _ = { grad: 0.9, turn: 360, rad: 360 / (2 * Math.PI) };
var x = function(e2) {
  return L(C(e2));
};
var C = function(e2) {
  return "#" === e2[0] && (e2 = e2.substring(1)), e2.length < 6 ? { r: parseInt(e2[0] + e2[0], 16), g: parseInt(e2[1] + e2[1], 16), b: parseInt(e2[2] + e2[2], 16), a: 4 === e2.length ? b(parseInt(e2[3] + e2[3], 16) / 255, 2) : 1 } : { r: parseInt(e2.substring(0, 2), 16), g: parseInt(e2.substring(2, 4), 16), b: parseInt(e2.substring(4, 6), 16), a: 8 === e2.length ? b(parseInt(e2.substring(6, 8), 16) / 255, 2) : 1 };
};
var w = function(e2) {
  return K(I(e2));
};
var y = function(e2) {
  var r2 = e2.s, t2 = e2.v, n2 = e2.a, o2 = (200 - r2) * t2 / 100;
  return { h: b(e2.h), s: b(o2 > 0 && o2 < 200 ? r2 * t2 / 100 / (o2 <= 100 ? o2 : 200 - o2) * 100 : 0), l: b(o2 / 2), a: b(n2, 2) };
};
var q = function(e2) {
  var r2 = y(e2);
  return "hsl(" + r2.h + ", " + r2.s + "%, " + r2.l + "%)";
};
var I = function(e2) {
  var r2 = e2.h, t2 = e2.s, n2 = e2.v, o2 = e2.a;
  r2 = r2 / 360 * 6, t2 /= 100, n2 /= 100;
  var a2 = Math.floor(r2), l2 = n2 * (1 - t2), u2 = n2 * (1 - (r2 - a2) * t2), c2 = n2 * (1 - (1 - r2 + a2) * t2), i2 = a2 % 6;
  return { r: b(255 * [n2, u2, l2, l2, c2, n2][i2]), g: b(255 * [c2, n2, n2, u2, l2, l2][i2]), b: b(255 * [l2, l2, c2, n2, n2, u2][i2]), a: b(o2, 2) };
};
var D = function(e2) {
  var r2 = e2.toString(16);
  return r2.length < 2 ? "0" + r2 : r2;
};
var K = function(e2) {
  var r2 = e2.r, t2 = e2.g, n2 = e2.b, o2 = e2.a, a2 = o2 < 1 ? D(b(255 * o2)) : "";
  return "#" + D(r2) + D(t2) + D(n2) + a2;
};
var L = function(e2) {
  var r2 = e2.r, t2 = e2.g, n2 = e2.b, o2 = e2.a, a2 = Math.max(r2, t2, n2), l2 = a2 - Math.min(r2, t2, n2), u2 = l2 ? a2 === r2 ? (t2 - n2) / l2 : a2 === t2 ? 2 + (n2 - r2) / l2 : 4 + (r2 - t2) / l2 : 0;
  return { h: b(60 * (u2 < 0 ? u2 + 6 : u2)), s: b(a2 ? l2 / a2 * 100 : 0), v: b(a2 / 255 * 100), a: o2 };
};
var S = e.memo(function(r2) {
  var t2 = r2.hue, n2 = r2.onChange, o2 = g(["react-colorful__hue", r2.className]);
  return e.createElement("div", { className: o2 }, e.createElement(m, { onMove: function(e2) {
    n2({ h: 360 * e2.left });
  }, onKey: function(e2) {
    n2({ h: s(t2 + 360 * e2.left, 0, 360) });
  }, "aria-label": "Hue", "aria-valuenow": b(t2), "aria-valuemax": "360", "aria-valuemin": "0" }, e.createElement(p, { className: "react-colorful__hue-pointer", left: t2 / 360, color: q({ h: t2, s: 100, v: 100, a: 1 }) })));
});
var T = e.memo(function(r2) {
  var t2 = r2.hsva, n2 = r2.onChange, o2 = { backgroundColor: q({ h: t2.h, s: 100, v: 100, a: 1 }) };
  return e.createElement("div", { className: "react-colorful__saturation", style: o2 }, e.createElement(m, { onMove: function(e2) {
    n2({ s: 100 * e2.left, v: 100 - 100 * e2.top });
  }, onKey: function(e2) {
    n2({ s: s(t2.s + 100 * e2.left, 0, 100), v: s(t2.v - 100 * e2.top, 0, 100) });
  }, "aria-label": "Color", "aria-valuetext": "Saturation " + b(t2.s) + "%, Brightness " + b(t2.v) + "%" }, e.createElement(p, { className: "react-colorful__saturation-pointer", top: 1 - t2.v / 100, left: t2.s / 100, color: q(t2) })));
});
var F = function(e2, r2) {
  if (e2 === r2) return true;
  for (var t2 in e2) if (e2[t2] !== r2[t2]) return false;
  return true;
};
var X2 = function(e2, r2) {
  return e2.toLowerCase() === r2.toLowerCase() || F(C(e2), C(r2));
};
function Y(e2, t2, l2) {
  var u2 = i(l2), c2 = o(function() {
    return e2.toHsva(t2);
  }), s2 = c2[0], f2 = c2[1], v2 = r({ color: t2, hsva: s2 });
  n(function() {
    if (!e2.equal(t2, v2.current.color)) {
      var r2 = e2.toHsva(t2);
      v2.current = { hsva: r2, color: t2 }, f2(r2);
    }
  }, [t2, e2]), n(function() {
    var r2;
    F(s2, v2.current.hsva) || e2.equal(r2 = e2.fromHsva(s2), v2.current.color) || (v2.current = { hsva: s2, color: r2 }, u2(r2));
  }, [s2, e2, u2]);
  var d2 = a(function(e3) {
    f2(function(r2) {
      return Object.assign({}, r2, e3);
    });
  }, []);
  return [s2, d2];
}
var R;
var V = "undefined" != typeof window ? l : n;
var $ = function() {
  return R || ("undefined" != typeof __webpack_nonce__ ? __webpack_nonce__ : void 0);
};
var J = /* @__PURE__ */ new Map();
var Q = function(e2) {
  V(function() {
    var r2 = e2.current ? e2.current.ownerDocument : document;
    if (void 0 !== r2 && !J.has(r2)) {
      var t2 = r2.createElement("style");
      t2.innerHTML = `.react-colorful{position:relative;display:flex;flex-direction:column;width:200px;height:200px;-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none;cursor:default}.react-colorful__saturation{position:relative;flex-grow:1;border-color:transparent;border-bottom:12px solid #000;border-radius:8px 8px 0 0;background-image:linear-gradient(0deg,#000,transparent),linear-gradient(90deg,#fff,hsla(0,0%,100%,0))}.react-colorful__alpha-gradient,.react-colorful__pointer-fill{content:"";position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;border-radius:inherit}.react-colorful__alpha-gradient,.react-colorful__saturation{box-shadow:inset 0 0 0 1px rgba(0,0,0,.05)}.react-colorful__alpha,.react-colorful__hue{position:relative;height:24px}.react-colorful__hue{background:linear-gradient(90deg,red 0,#ff0 17%,#0f0 33%,#0ff 50%,#00f 67%,#f0f 83%,red)}.react-colorful__last-control{border-radius:0 0 8px 8px}.react-colorful__interactive{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:inherit;outline:none;touch-action:none}.react-colorful__pointer{position:absolute;z-index:1;box-sizing:border-box;width:28px;height:28px;transform:translate(-50%,-50%);background-color:#fff;border:2px solid #fff;border-radius:50%;box-shadow:0 2px 4px rgba(0,0,0,.2)}.react-colorful__interactive:focus .react-colorful__pointer{transform:translate(-50%,-50%) scale(1.1)}.react-colorful__alpha,.react-colorful__alpha-pointer{background-color:#fff;background-image:url('data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill-opacity=".05"><path d="M8 0h8v8H8zM0 8h8v8H0z"/></svg>')}.react-colorful__saturation-pointer{z-index:3}.react-colorful__hue-pointer{z-index:2}`, J.set(r2, t2);
      var n2 = $();
      n2 && t2.setAttribute("nonce", n2), r2.head.appendChild(t2);
    }
  }, []);
};
var U = function(t2) {
  var n2 = t2.className, o2 = t2.colorModel, a2 = t2.color, l2 = void 0 === a2 ? o2.defaultColor : a2, i2 = t2.onChange, s2 = c(t2, ["className", "colorModel", "color", "onChange"]), f2 = r(null);
  Q(f2);
  var v2 = Y(o2, l2, i2), d2 = v2[0], h2 = v2[1], m2 = g(["react-colorful", n2]);
  return e.createElement("div", u({}, s2, { ref: f2, className: m2 }), e.createElement(T, { hsva: d2, onChange: h2 }), e.createElement(S, { hue: d2.h, onChange: h2, className: "react-colorful__last-control" }));
};
var W = { defaultColor: "000", toHsva: x, fromHsva: function(e2) {
  return w({ h: e2.h, s: e2.s, v: e2.v, a: 1 });
}, equal: X2 };
var Z = function(r2) {
  return e.createElement(U, u({}, r2, { colorModel: W }));
};
var qe = /^#?([0-9A-F]{3,8})$/i;
var ke = function(r2) {
  var t2 = r2.color, l2 = void 0 === t2 ? "" : t2, s2 = r2.onChange, f2 = r2.onBlur, v2 = r2.escape, d2 = r2.validate, h2 = r2.format, m2 = r2.process, g2 = c(r2, ["color", "onChange", "onBlur", "escape", "validate", "format", "process"]), p2 = o(function() {
    return v2(l2);
  }), b2 = p2[0], _2 = p2[1], x2 = i(s2), C2 = i(f2), E = a(function(e2) {
    var r3 = v2(e2.target.value);
    _2(r3), d2(r3) && x2(m2 ? m2(r3) : r3);
  }, [v2, m2, d2, x2]), H = a(function(e2) {
    d2(e2.target.value) || _2(v2(l2)), C2(e2);
  }, [l2, v2, d2, C2]);
  return n(function() {
    _2(v2(l2));
  }, [l2, v2]), e.createElement("input", u({}, g2, { value: h2 ? h2(b2) : b2, spellCheck: "false", onChange: E, onBlur: H }));
};
var Ie = function(e2) {
  return "#" + e2;
};
var Oe = function(r2) {
  var t2 = r2.prefixed, n2 = r2.alpha, o2 = c(r2, ["prefixed", "alpha"]), l2 = a(function(e2) {
    return e2.replace(/([^0-9A-F]+)/gi, "").substring(0, n2 ? 8 : 6);
  }, [n2]), i2 = a(function(e2) {
    return (function(e3, r3) {
      var t3 = qe.exec(e3), n3 = t3 ? t3[1].length : 0;
      return 3 === n3 || 6 === n3 || !!r3 && 4 === n3 || !!r3 && 8 === n3;
    })(e2, n2);
  }, [n2]);
  return e.createElement(ke, u({}, o2, { escape: l2, format: t2 ? Ie : void 0, process: Ie, validate: i2 }));
};

// src/ColorField.tsx
import { jsx as jsx8, jsxs as jsxs8 } from "react/jsx-runtime";
function ColorField({ label, value, onChange }) {
  const [open, setOpen] = useState5(false);
  const gesture = useRef5();
  const trigger = useRef5(null);
  const hex2 = hexOf(value) ?? hexOf(ACCENT_PRESETS[0].value);
  const custom = value != null && !ACCENT_PRESETS.some((p2) => p2.value === value);
  function pick(color, group) {
    const raw = color.replace(/^#/, "");
    const full = raw.length === 3 ? raw.replace(/./g, "$&$&") : raw;
    if (!/^[\da-f]{6}$/i.test(full)) return;
    const next = parseInt(full, 16);
    if (next !== value) onChange(next, group);
  }
  return /* @__PURE__ */ jsxs8("div", { className: "dbx-colors", role: "group", "aria-label": label, onKeyDown: (e2) => {
    if (open && e2.key === "Escape") {
      e2.stopPropagation();
      e2.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    }
  }, children: [
    /* @__PURE__ */ jsx8("div", { className: "dbx-color-label", children: label }),
    /* @__PURE__ */ jsxs8("div", { className: "dbx-swatches", children: [
      /* @__PURE__ */ jsx8(
        "button",
        {
          type: "button",
          className: "dbx-swatch",
          title: "None",
          "aria-label": "None",
          "aria-pressed": value == null,
          onClick: () => {
            setOpen(false);
            onChange(null);
          },
          children: /* @__PURE__ */ jsx8("span", { children: /* @__PURE__ */ jsx8(Slash, { size: 14 }) })
        }
      ),
      ACCENT_PRESETS.map((p2) => /* @__PURE__ */ jsx8(
        "button",
        {
          type: "button",
          className: "dbx-swatch",
          title: p2.name,
          "aria-label": p2.name,
          "aria-pressed": value === p2.value,
          onClick: () => onChange(p2.value),
          children: /* @__PURE__ */ jsx8("span", { style: { backgroundColor: hexOf(p2.value) }, children: value === p2.value && /* @__PURE__ */ jsx8(Check, { size: 15, strokeWidth: 3 }) })
        },
        p2.value
      )),
      /* @__PURE__ */ jsxs8(
        "button",
        {
          type: "button",
          ref: trigger,
          title: "Custom color",
          "aria-label": "Custom color",
          "aria-expanded": open,
          className: "dbx-custom",
          onClick: () => setOpen(!open),
          children: [
            custom ? /* @__PURE__ */ jsx8("span", { style: { backgroundColor: hex2 } }) : /* @__PURE__ */ jsx8(Palette, { size: 16 }),
            value != null && /* @__PURE__ */ jsx8("code", { children: hex2.toUpperCase() }),
            /* @__PURE__ */ jsx8(ChevronDown2, { size: 14 })
          ]
        }
      )
    ] }),
    open && /* @__PURE__ */ jsxs8("div", { className: "dbx-picker", children: [
      /* @__PURE__ */ jsx8(
        Z,
        {
          color: hex2,
          onChange: (next) => pick(next, gesture.current),
          onPointerDownCapture: () => {
            gesture.current = /* @__PURE__ */ Symbol();
          },
          onKeyDownCapture: () => {
            gesture.current = void 0;
          }
        }
      ),
      /* @__PURE__ */ jsxs8("label", { className: "dbx-hex", children: [
        /* @__PURE__ */ jsx8("span", { style: { backgroundColor: hex2 } }),
        " HEX",
        /* @__PURE__ */ jsx8(
          Oe,
          {
            "aria-label": "Hex color",
            prefixed: true,
            color: hex2,
            onChange: (next) => pick(next),
            onFocus: (e2) => e2.currentTarget.select(),
            spellCheck: false,
            onKeyDown: (e2) => {
              if (e2.key === "Enter") {
                e2.preventDefault();
                e2.currentTarget.blur();
              }
            }
          }
        )
      ] })
    ] })
  ] });
}

// src/BlockBody.tsx
import { jsx as jsx9, jsxs as jsxs9 } from "react/jsx-runtime";
function ButtonEditor({ button, onChange, variables }) {
  const set = (patch) => onChange({ ...button, ...patch });
  const { savedActions, actionEditor } = useBuilderIntegrations();
  const ActionEditor = actionEditor === null ? null : actionEditor ?? DiscordActionEditor;
  const listId = `saved-actions-${button.id}`;
  const applySaved = (customId) => {
    const s2 = (savedActions ?? []).find((x2) => x2.customId === customId);
    if (s2) set({ customId: s2.customId, action: s2.action });
  };
  const matchesSaved = (savedActions ?? []).some((s2) => s2.customId === (button.customId ?? "").trim());
  return /* @__PURE__ */ jsxs9("div", { className: "space-y-2 rounded-md border border-border/60 bg-muted/20 p-2", children: [
    /* @__PURE__ */ jsxs9("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsx9(FieldLabel, { children: "Style" }),
      /* @__PURE__ */ jsx9(
        SegmentToggle,
        {
          options: BUTTON_STYLE_OPTIONS,
          value: button.style,
          onChange: (style) => {
            if (style === "link") set({ style, url: button.url ?? "https://", customId: void 0, action: void 0 });
            else set({ style, customId: button.customId ?? "", url: void 0 });
          }
        }
      )
    ] }),
    /* @__PURE__ */ jsxs9("div", { className: "grid grid-cols-[minmax(0,1fr)_auto] gap-2", children: [
      /* @__PURE__ */ jsx9(TextField, { label: "Label", value: button.label ?? "", onChange: (v2) => set({ label: v2 }), placeholder: "Click me", max: LIMITS.buttonLabelChars }),
      /* @__PURE__ */ jsx9(TextField, { label: "Emoji", value: button.emoji ?? "", onChange: (v2) => set({ emoji: v2 || void 0 }), placeholder: "\u{1F389}" })
    ] }),
    button.style === "link" ? /* @__PURE__ */ jsx9(TextField, { label: "URL", value: button.url ?? "", onChange: (v2) => set({ url: v2 }), placeholder: "https://example.com" }) : /* @__PURE__ */ jsxs9("div", { className: "space-y-1", children: [
      savedActions && savedActions.length > 0 && /* @__PURE__ */ jsx9("div", { className: "flex items-center gap-2", children: /* @__PURE__ */ jsxs9(
        "select",
        {
          value: "",
          onChange: (e2) => {
            if (e2.target.value) applySaved(e2.target.value);
          },
          className: "h-8 flex-1 rounded-md border border-border/60 bg-background px-2 text-xs",
          title: "Use a saved button action",
          children: [
            /* @__PURE__ */ jsx9("option", { value: "", children: "Use a saved action\u2026" }),
            savedActions.map((s2) => /* @__PURE__ */ jsx9("option", { value: s2.customId, children: s2.label || s2.customId }, s2.customId))
          ]
        }
      ) }),
      /* @__PURE__ */ jsx9(FieldLabel, { children: "Custom ID (identifies the button for the bot)" }),
      /* @__PURE__ */ jsx9(
        "input",
        {
          list: listId,
          value: button.customId ?? "",
          onChange: (e2) => set({ customId: e2.target.value }),
          placeholder: "my_button_id",
          className: "h-8 w-full rounded-md border border-border/60 bg-background px-2 text-xs"
        }
      ),
      /* @__PURE__ */ jsx9("datalist", { id: listId, children: (savedActions ?? []).map((s2) => /* @__PURE__ */ jsx9("option", { value: s2.customId, children: s2.label || s2.customId }, s2.customId)) }),
      matchesSaved && /* @__PURE__ */ jsx9(
        "button",
        {
          type: "button",
          onClick: () => applySaved((button.customId ?? "").trim()),
          className: "text-[11px] text-dbx-accent-400 hover:underline",
          children: "A saved action uses this ID. Load it"
        }
      )
    ] }),
    button.style !== "link" && ActionEditor && /* @__PURE__ */ jsx9(
      ActionEditor,
      {
        action: button.action,
        onChange: (action) => set({ action }),
        variables
      }
    ),
    /* @__PURE__ */ jsx9(SwitchRow, { label: "Disabled", checked: !!button.disabled, onChange: (v2) => set({ disabled: v2 }) })
  ] });
}
function ContainerProps({ node, onChange }) {
  return /* @__PURE__ */ jsxs9("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsx9(ColorField, { label: "Accent color", value: node.accentColor, onChange: (accentColor, gesture) => onChange({ ...node, accentColor }, gesture) }),
    /* @__PURE__ */ jsx9(SwitchRow, { label: "Spoiler (blur until clicked)", checked: !!node.spoiler, onChange: (v2) => onChange({ ...node, spoiler: v2 }) })
  ] });
}
function TextBody({ node, onChange, variables, folded }) {
  return /* @__PURE__ */ jsx9(MarkdownField, { value: node.content, onChange: (content) => onChange({ ...node, content }), variables, rows: 5, placeholder: folded ? "Content shown when expanded\u2026" : "## Heading\nBody text with **bold**\u2026" });
}
function SeparatorBody({ node, onChange }) {
  return /* @__PURE__ */ jsxs9("div", { className: "flex flex-wrap items-center gap-x-6 gap-y-1", children: [
    /* @__PURE__ */ jsx9(SwitchRow, { label: "Divider line", checked: node.divider, onChange: (v2) => onChange({ ...node, divider: v2 }) }),
    /* @__PURE__ */ jsxs9("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsx9(FieldLabel, { children: "Spacing" }),
      /* @__PURE__ */ jsx9(
        SegmentToggle,
        {
          options: [{ value: "small", label: "Small" }, { value: "large", label: "Large" }],
          value: node.spacing,
          onChange: (spacing) => onChange({ ...node, spacing })
        }
      )
    ] })
  ] });
}
function SectionBody({ node, onChange, variables, onUpload, inline }) {
  const setText = (i2, v2) => onChange({ ...node, texts: node.texts.map((t2, k) => k === i2 ? v2 : t2) });
  return /* @__PURE__ */ jsxs9("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxs9("div", { className: "space-y-2", children: [
      node.texts.map((t2, i2) => /* @__PURE__ */ jsxs9("div", { className: "flex items-start gap-1", children: [
        /* @__PURE__ */ jsx9("div", { className: "min-w-0 flex-1", children: inline ? /* @__PURE__ */ jsxs9("span", { className: "text-xs", children: [
          "Text line ",
          i2 + 1
        ] }) : /* @__PURE__ */ jsx9(MarkdownField, { label: `Text line ${i2 + 1}`, value: t2, onChange: (v2) => setText(i2, v2), variables, rows: 2 }) }),
        node.texts.length > 1 && /* @__PURE__ */ jsx9(Button, { variant: "ghost", size: "icon", className: inline ? "h-6 w-6" : "mt-5", onClick: () => onChange({ ...node, texts: node.texts.filter((_2, k) => k !== i2) }), children: /* @__PURE__ */ jsx9(Trash22, { className: "h-4 w-4 text-red-400" }) })
      ] }, i2)),
      node.texts.length < LIMITS.sectionTexts && /* @__PURE__ */ jsxs9(Button, { variant: "outline", size: "sm", onClick: () => onChange({ ...node, texts: [...node.texts, ""] }), children: [
        /* @__PURE__ */ jsx9(Plus2, { className: "mr-1 h-3 w-3" }),
        " Add line"
      ] })
    ] }),
    /* @__PURE__ */ jsxs9("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsx9(FieldLabel, { children: "Accessory" }),
      /* @__PURE__ */ jsx9(
        SegmentToggle,
        {
          options: [{ value: "button", label: "Button" }, { value: "thumbnail", label: "Thumbnail" }],
          value: node.accessory.kind,
          onChange: (kind) => onChange({ ...node, accessory: kind === "button" ? { kind: "button", button: makeButton("secondary") } : { kind: "thumbnail", url: "https://" } })
        }
      )
    ] }),
    node.accessory.kind === "button" ? /* @__PURE__ */ jsx9(ButtonEditor, { button: node.accessory.button, variables, onChange: (button) => onChange({ ...node, accessory: { kind: "button", button } }) }) : (() => {
      const thumb = node.accessory;
      return /* @__PURE__ */ jsxs9("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsx9(ImageField, { label: "Thumbnail image", value: thumb.url, onUpload, onChange: (url) => onChange({ ...node, accessory: { ...thumb, url } }) }),
        /* @__PURE__ */ jsx9(TextField, { label: "Description (alt text)", value: thumb.description ?? "", onChange: (description) => onChange({ ...node, accessory: { ...thumb, description } }) })
      ] });
    })()
  ] });
}
function ActionRowBody({ node, onChange, variables }) {
  if (node.select) {
    const menu = node.select;
    const set = (patch) => onChange({ ...node, select: { ...menu, ...patch } });
    return /* @__PURE__ */ jsxs9("div", { className: "space-y-3", children: [
      /* @__PURE__ */ jsx9(TextField, { label: "Dropdown ID", value: menu.custom_id, max: 100, onChange: (custom_id) => set({ custom_id }) }),
      /* @__PURE__ */ jsx9(TextField, { label: "Placeholder", value: menu.placeholder ?? "", max: 150, onChange: (placeholder) => set({ placeholder }) }),
      /* @__PURE__ */ jsx9(SwitchRow, { label: "Disabled", checked: !!menu.disabled, onChange: (disabled) => set({ disabled }) }),
      menu.options.map((o2, i2) => {
        const edit = (values) => set({ options: menu.options.map((item) => item === o2 ? { ...o2, ...values } : item) });
        return /* @__PURE__ */ jsxs9("div", { className: "space-y-2 border-t border-border pt-3", children: [
          /* @__PURE__ */ jsx9(TextField, { label: "Option " + (i2 + 1), value: o2.label, max: 100, onChange: (label) => edit({ label }) }),
          /* @__PURE__ */ jsx9(TextField, { label: "Value", value: o2.value, max: 100, onChange: (value) => edit({ value }) }),
          /* @__PURE__ */ jsx9(TextField, { label: "Description", value: o2.description ?? "", max: 100, onChange: (description) => edit({ description: description || void 0 }) }),
          menu.options.length > 1 && /* @__PURE__ */ jsx9(
            "button",
            {
              type: "button",
              className: "dbx-remove",
              onClick: () => set({ options: menu.options.filter((item) => item !== o2) }),
              children: "Remove option"
            }
          )
        ] }, i2);
      }),
      menu.options.length < 25 && /* @__PURE__ */ jsx9(
        "button",
        {
          type: "button",
          className: "dbx-link",
          onClick: () => set({ options: [...menu.options, { label: "", value: "" }] }),
          children: "+ Option"
        }
      )
    ] });
  }
  return /* @__PURE__ */ jsxs9("div", { className: "space-y-3", children: [
    node.buttons.map((b2, i2) => /* @__PURE__ */ jsxs9("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsxs9("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsxs9(FieldLabel, { children: [
          "Button ",
          i2 + 1
        ] }),
        node.buttons.length > 1 && /* @__PURE__ */ jsx9(Button, { variant: "ghost", size: "icon", className: "h-6 w-6", onClick: () => onChange({ ...node, buttons: node.buttons.filter((_2, k) => k !== i2) }), children: /* @__PURE__ */ jsx9(Trash22, { className: "h-3.5 w-3.5 text-red-400" }) })
      ] }),
      /* @__PURE__ */ jsx9(ButtonEditor, { button: b2, variables, onChange: (nb) => onChange({ ...node, buttons: node.buttons.map((x2, k) => k === i2 ? nb : x2) }) })
    ] }, b2.id)),
    node.buttons.length < LIMITS.actionRowButtons && /* @__PURE__ */ jsxs9(Button, { variant: "outline", size: "sm", onClick: () => onChange({ ...node, buttons: [...node.buttons, makeButton("primary")] }), children: [
      /* @__PURE__ */ jsx9(Plus2, { className: "mr-1 h-3 w-3" }),
      " Add button"
    ] })
  ] });
}
function MediaGalleryBody({ node, onChange, onUpload }) {
  const setItem = (i2, patch) => onChange({ ...node, items: node.items.map((it, k) => k === i2 ? { ...it, ...patch } : it) });
  return /* @__PURE__ */ jsxs9("div", { className: "space-y-3", children: [
    node.items.map((it, i2) => /* @__PURE__ */ jsxs9("div", { className: "space-y-2 rounded-md border border-border/60 bg-muted/20 p-2", children: [
      /* @__PURE__ */ jsxs9("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsxs9(FieldLabel, { children: [
          "Image ",
          i2 + 1
        ] }),
        node.items.length > 1 && /* @__PURE__ */ jsx9(Button, { variant: "ghost", size: "icon", className: "h-6 w-6", onClick: () => onChange({ ...node, items: node.items.filter((_2, k) => k !== i2) }), children: /* @__PURE__ */ jsx9(Trash22, { className: "h-3.5 w-3.5 text-red-400" }) })
      ] }),
      /* @__PURE__ */ jsx9(ImageField, { label: "Image", value: it.url, onUpload, onChange: (url) => setItem(i2, { url }) }),
      /* @__PURE__ */ jsx9(TextField, { label: "Description (optional)", value: it.description ?? "", onChange: (description) => setItem(i2, { description }), max: 1024 }),
      /* @__PURE__ */ jsx9(SwitchRow, { label: "Spoiler", checked: !!it.spoiler, onChange: (spoiler) => setItem(i2, { spoiler }) })
    ] }, it.id)),
    node.items.length < LIMITS.galleryItems && /* @__PURE__ */ jsxs9(Button, { variant: "outline", size: "sm", onClick: () => onChange({ ...node, items: [...node.items, { id: uid("img"), url: "https://" }] }), children: [
      /* @__PURE__ */ jsx9(Plus2, { className: "mr-1 h-3 w-3" }),
      " Add image"
    ] })
  ] });
}
function FileBody({ node, onChange, onUploadFile }) {
  return /* @__PURE__ */ jsxs9("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsx9(FileField, { label: "File", value: node.url, onUpload: onUploadFile, onChange: (url) => onChange({ ...node, url }) }),
    /* @__PURE__ */ jsx9("p", { className: "text-[11px] text-muted-foreground", children: onUploadFile ? "Upload a file, or paste an attachment:// reference. Uploaded files are attached automatically when sent." : "Use a file attached when sending, for example attachment://image.png" }),
    /* @__PURE__ */ jsx9(SwitchRow, { label: "Spoiler", checked: !!node.spoiler, onChange: (spoiler) => onChange({ ...node, spoiler }) })
  ] });
}
function BlockBody({
  node,
  onChange,
  variables,
  onUpload,
  onUploadFile,
  inlineSection,
  folded
}) {
  switch (node.type) {
    case "collapsible":
      return /* @__PURE__ */ jsx9(CollapsibleBody, { node, onChange, variables, onUpload, onUploadFile });
    case "text":
      return /* @__PURE__ */ jsx9(TextBody, { node, onChange, variables, folded });
    case "separator":
      return /* @__PURE__ */ jsx9(SeparatorBody, { node, onChange });
    case "section":
      return /* @__PURE__ */ jsx9(SectionBody, { inline: inlineSection, node, onChange, variables, onUpload });
    case "action_row":
      return /* @__PURE__ */ jsx9(ActionRowBody, { node, onChange, variables });
    case "media_gallery":
      return /* @__PURE__ */ jsx9(MediaGalleryBody, { node, onChange, onUpload });
    case "file":
      return /* @__PURE__ */ jsx9(FileBody, { node, onChange, onUploadFile });
  }
}
function shifted(list, index, step) {
  const copy = [...list];
  const [entry] = copy.splice(index, 1);
  copy.splice(index + step, 0, entry);
  return copy;
}
function ItemTools({ label, index, count, move, remove }) {
  return /* @__PURE__ */ jsxs9("div", { className: "dbx-item-tools", children: [
    /* @__PURE__ */ jsx9("strong", { children: label }),
    /* @__PURE__ */ jsx9("button", { type: "button", title: "Move " + label + " up", disabled: !index, onClick: () => move(-1), children: /* @__PURE__ */ jsx9(ArrowUp, { size: 14 }) }),
    /* @__PURE__ */ jsx9("button", { type: "button", title: "Move " + label + " down", disabled: index === count - 1, onClick: () => move(1), children: /* @__PURE__ */ jsx9(ArrowDown, { size: 14 }) }),
    /* @__PURE__ */ jsx9("button", { type: "button", title: "Remove " + label, disabled: count === 1, onClick: remove, children: /* @__PURE__ */ jsx9(Trash22, { size: 14 }) })
  ] });
}
function CollapsibleBody({ node, onChange, variables, onUpload, onUploadFile, active, onSelect, inline }) {
  const [current, setCurrent] = useState6("");
  const [descriptionFor, setDescriptionFor] = useState6("");
  const select = onSelect ?? setCurrent;
  const items = node.items;
  const item = items.find((it) => it.id === (active ?? current)) ?? items[0];
  const index = items.indexOf(item);
  const replace = (next) => onChange({ ...node, items: next });
  const patch = (update) => replace(items.map((it) => it === item ? { ...it, ...update } : it));
  function add() {
    const next = makeCollapsibleItem();
    replace([...items, next]);
    select(next.id);
  }
  return /* @__PURE__ */ jsxs9("div", { className: "dbx-fold-settings space-y-3", children: [
    /* @__PURE__ */ jsxs9("div", { className: "dbx-item-tabs", children: [
      items.map((it, i2) => /* @__PURE__ */ jsx9(
        "button",
        {
          type: "button",
          title: it.label,
          "aria-pressed": it === item,
          onClick: () => select(it.id),
          children: i2 + 1
        },
        it.id
      )),
      items.length < LIMITS.collapsibleItems && /* @__PURE__ */ jsxs9("button", { type: "button", onClick: add, children: [
        /* @__PURE__ */ jsx9(Plus2, { size: 14 }),
        " Add item"
      ] })
    ] }),
    item && /* @__PURE__ */ jsxs9("div", { className: "space-y-3", children: [
      /* @__PURE__ */ jsx9(
        ItemTools,
        {
          label: "Item " + (index + 1),
          index,
          count: items.length,
          move: (step) => {
            replace(shifted(items, index, step));
            select(item.id);
          },
          remove: () => {
            const rest = items.filter((it) => it !== item);
            replace(rest);
            select(rest[Math.min(index, rest.length - 1)].id);
          }
        }
      ),
      /* @__PURE__ */ jsx9(TextField, { label: "Title", placeholder: "More details", value: item.label, max: LIMITS.collapsibleLabelChars, onChange: (label) => patch({ label }) }),
      item.description || descriptionFor === item.id ? /* @__PURE__ */ jsxs9("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsx9(
          TextField,
          {
            label: "Description",
            placeholder: "Short summary",
            value: item.description,
            max: LIMITS.collapsibleLabelChars,
            onChange: (description) => {
              setDescriptionFor(item.id);
              patch({ description });
            }
          }
        ),
        /* @__PURE__ */ jsxs9("div", { className: "flex flex-wrap items-center justify-between gap-1", children: [
          /* @__PURE__ */ jsx9("span", { className: "text-xs text-muted-foreground", children: "Visible even when collapsed." }),
          /* @__PURE__ */ jsx9("button", { type: "button", className: "dbx-link", onClick: () => {
            setDescriptionFor("");
            if (item.description) patch({ description: "" });
          }, children: "Remove description" })
        ] })
      ] }) : /* @__PURE__ */ jsxs9("button", { type: "button", className: "dbx-link", onClick: () => setDescriptionFor(item.id), children: [
        /* @__PURE__ */ jsx9(Plus2, { size: 14 }),
        " Add description"
      ] }),
      /* @__PURE__ */ jsx9(SwitchRow, { label: "Expanded by default", checked: item.expanded, onChange: (expanded) => patch({ expanded }) }),
      /* @__PURE__ */ jsx9(FieldLabel, { children: "Only visible when expanded" }),
      item.children.map((child, i2) => /* @__PURE__ */ jsxs9("div", { className: "space-y-2 border-t border-border pt-2", children: [
        /* @__PURE__ */ jsx9(
          ItemTools,
          {
            label: BLOCK_LABELS[child.type],
            index: i2,
            count: item.children.length,
            move: (step) => patch({ children: shifted(item.children, i2, step) }),
            remove: () => patch({ children: item.children.filter((c2) => c2 !== child) })
          }
        ),
        inline && child.type === "text" ? /* @__PURE__ */ jsx9("p", { className: "text-xs text-muted-foreground", children: "Edit this text in the message." }) : /* @__PURE__ */ jsx9(
          BlockBody,
          {
            folded: true,
            node: child,
            variables,
            onUpload,
            onUploadFile,
            onChange: (next) => patch({ children: item.children.map((c2) => c2 === child ? next : c2) })
          }
        )
      ] }, child.id)),
      /* @__PURE__ */ jsx9("div", { className: "dbx-add-in", children: /* @__PURE__ */ jsx9(AddComponentBar, { kinds: ITEM_BLOCK_KINDS, onAdd: (kind) => patch({ children: [...item.children, makeBlock(kind)] }) }) })
    ] }, item.id)
  ] });
}

// src/VariablePalette.tsx
import { useState as useState7 } from "react";
import { Check as Check2, Image as ImageIcon3, X as X3 } from "lucide-react";
import { jsx as jsx10, jsxs as jsxs10 } from "react/jsx-runtime";
function groupVariables(vars) {
  const order = [];
  const map = /* @__PURE__ */ new Map();
  for (const v2 of vars) {
    const g2 = v2.group ?? "Variables";
    if (!map.has(g2)) {
      map.set(g2, []);
      order.push(g2);
    }
    map.get(g2).push(v2);
  }
  return order.map((g2) => [g2, map.get(g2)]);
}
var isImage = (name) => /avatar|icon|image/i.test(name);
function VariablePalette({ variables, onClose, onInsert }) {
  const syntax = useSyntax();
  const [q2, setQ] = useState7("");
  const [copied, setCopied] = useState7(null);
  const query = q2.trim().toLowerCase();
  const filtered = query ? variables.filter((v2) => v2.name.toLowerCase().includes(query) || (v2.description ?? "").toLowerCase().includes(query)) : variables;
  const pick = (v2) => {
    if (onInsert) {
      onInsert(wrapVariable(v2.name, syntax));
      onClose();
      return;
    }
    navigator.clipboard?.writeText(wrapVariable(v2.name, syntax)).catch(() => {
    });
    setCopied(v2.name);
    setTimeout(() => setCopied((c2) => c2 === v2.name ? null : c2), 1200);
  };
  return /* @__PURE__ */ jsxs10("div", { className: "overflow-hidden rounded-lg border border-border/60 bg-card", children: [
    /* @__PURE__ */ jsxs10("div", { className: "flex items-center gap-2 border-b border-border/40 px-3 py-2", children: [
      /* @__PURE__ */ jsx10("span", { className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground", children: "Variables" }),
      /* @__PURE__ */ jsx10("span", { className: "text-[11px] text-muted-foreground/70", children: onInsert ? "Click to insert" : "Click to copy" }),
      /* @__PURE__ */ jsx10("button", { type: "button", onClick: onClose, "aria-label": "Close", className: "ml-auto rounded p-1 text-muted-foreground hover:bg-muted/50 hover:text-foreground", children: /* @__PURE__ */ jsx10(X3, { className: "h-3.5 w-3.5" }) })
    ] }),
    /* @__PURE__ */ jsx10("div", { className: "px-3 pt-2", children: /* @__PURE__ */ jsx10(
      "input",
      {
        value: q2,
        onChange: (e2) => setQ(e2.target.value),
        placeholder: "Search\u2026",
        className: "h-7 w-full rounded border border-border/60 bg-background px-2 text-xs outline-none placeholder:text-muted-foreground/60 focus:border-dbx-accent-500"
      }
    ) }),
    /* @__PURE__ */ jsxs10("div", { className: "max-h-[22rem] overflow-y-auto overscroll-contain px-1 py-2", children: [
      groupVariables(filtered).map(([group, items]) => /* @__PURE__ */ jsxs10("div", { className: "mb-2 last:mb-0", children: [
        /* @__PURE__ */ jsx10("div", { className: "px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground/70", children: group }),
        items.map((v2) => {
          const sample = String(v2.sample ?? "").replace(/\n/g, " ");
          return /* @__PURE__ */ jsxs10(
            "button",
            {
              type: "button",
              onMouseDown: (e2) => e2.preventDefault(),
              onClick: () => pick(v2),
              title: v2.description,
              className: "group flex w-full items-baseline gap-3 rounded px-2 py-1.5 text-left transition-colors hover:bg-dbx-accent-500/10",
              children: [
                /* @__PURE__ */ jsxs10("span", { className: "flex shrink-0 items-center gap-1 font-mono text-[11px] text-dbx-accent-300", children: [
                  isImage(v2.name) && /* @__PURE__ */ jsx10(ImageIcon3, { className: "h-3 w-3 text-muted-foreground" }),
                  wrapVariable(v2.name, syntax)
                ] }),
                /* @__PURE__ */ jsx10("span", { className: "min-w-0 flex-1 truncate text-right text-[11px] text-muted-foreground group-hover:text-foreground", children: copied === v2.name ? /* @__PURE__ */ jsxs10("span", { className: "inline-flex items-center gap-1 text-emerald-300", children: [
                  /* @__PURE__ */ jsx10(Check2, { className: "h-3 w-3" }),
                  " Copied"
                ] }) : isImage(v2.name) ? "image" : sample || "empty" })
              ]
            },
            v2.name
          );
        })
      ] }, group)),
      filtered.length === 0 && /* @__PURE__ */ jsx10("p", { className: "px-2 py-3 text-xs text-muted-foreground", children: "No matching variables." })
    ] })
  ] });
}

// src/BlockCard.tsx
import { useRef as useRef6 } from "react";
import { ArrowDown as ArrowDown2, ArrowUp as ArrowUp2, ChevronDown as ChevronDown3, GripVertical, Trash2 as Trash23 } from "lucide-react";
import { Fragment as Fragment5, jsx as jsx11, jsxs as jsxs11 } from "react/jsx-runtime";
function BlockCard({
  icon: Icon2,
  title,
  summary,
  accentDot,
  accentBorder,
  collapsed,
  onToggle,
  onDelete,
  drag,
  move,
  compact = false,
  children,
  headerExtra
}) {
  const cardRef = useRef6(null);
  const dragEnabled = !!drag && !compact;
  const iconBtn = compact ? "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded" : "inline-flex shrink-0 items-center justify-center rounded p-1";
  return /* @__PURE__ */ jsxs11(
    "div",
    {
      ref: cardRef,
      onDragOver: dragEnabled ? (e2) => drag.onDragOver(e2) : void 0,
      onDrop: dragEnabled ? (e2) => drag.onDrop(e2) : void 0,
      className: `group/row relative transition-opacity ${drag?.dragging ? "opacity-40" : ""} ${collapsed ? "" : "bg-white/[0.02]"}`,
      children: [
        /* @__PURE__ */ jsx11(
          "span",
          {
            "aria-hidden": true,
            className: `pointer-events-none absolute inset-y-0 left-0 w-0.5 transition-colors ${accentBorder ? "" : "bg-border/60 group-hover/row:bg-dbx-accent-500"}`,
            style: accentBorder ? { background: accentBorder } : void 0
          }
        ),
        drag?.overPos === "before" && /* @__PURE__ */ jsx11("div", { className: "pointer-events-none absolute -top-px left-3 right-3 z-10 h-0.5 rounded bg-dbx-accent-400" }),
        drag?.overPos === "after" && /* @__PURE__ */ jsx11("div", { className: "pointer-events-none absolute -bottom-px left-3 right-3 z-10 h-0.5 rounded bg-dbx-accent-400" }),
        /* @__PURE__ */ jsxs11("div", { className: `flex items-center pl-2 pr-1.5 ${compact ? "gap-0.5 py-1" : "gap-1.5 py-1.5"}`, children: [
          dragEnabled && /* @__PURE__ */ jsx11(
            "button",
            {
              type: "button",
              draggable: true,
              onDragStart: (e2) => drag.onDragStart(e2, cardRef.current),
              onDragEnd: () => drag.onDragEnd(),
              title: "Drag to reorder",
              className: "cursor-grab text-muted-foreground/40 transition-colors group-hover/row:text-muted-foreground hover:!text-foreground active:cursor-grabbing",
              children: /* @__PURE__ */ jsx11(GripVertical, { className: "h-4 w-4" })
            }
          ),
          compact && move && /* @__PURE__ */ jsxs11(Fragment5, { children: [
            /* @__PURE__ */ jsx11("button", { type: "button", onClick: move.up, disabled: !move.canUp, title: "Move up", "aria-label": "Move up", className: `${iconBtn} text-muted-foreground hover:text-foreground disabled:opacity-25`, children: /* @__PURE__ */ jsx11(ArrowUp2, { className: "h-4 w-4" }) }),
            /* @__PURE__ */ jsx11("button", { type: "button", onClick: move.down, disabled: !move.canDown, title: "Move down", "aria-label": "Move down", className: `${iconBtn} text-muted-foreground hover:text-foreground disabled:opacity-25`, children: /* @__PURE__ */ jsx11(ArrowDown2, { className: "h-4 w-4" }) })
          ] }),
          /* @__PURE__ */ jsxs11(
            "button",
            {
              type: "button",
              onClick: onToggle,
              className: "flex min-w-0 flex-1 items-center gap-2 py-1 text-left",
              "aria-label": collapsed ? "Expand" : "Collapse",
              children: [
                /* @__PURE__ */ jsx11(ChevronDown3, { className: `h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${collapsed ? "-rotate-90" : ""}` }),
                /* @__PURE__ */ jsx11(Icon2, { className: "h-4 w-4 shrink-0 text-dbx-accent-400" }),
                /* @__PURE__ */ jsx11("span", { className: "truncate text-sm font-medium", children: title }),
                accentDot && /* @__PURE__ */ jsx11("span", { className: "h-2.5 w-2.5 shrink-0 rounded-full", style: { background: accentDot } }),
                summary && collapsed && /* @__PURE__ */ jsx11("span", { className: "truncate text-xs text-muted-foreground", children: summary })
              ]
            }
          ),
          /* @__PURE__ */ jsxs11("span", { className: `flex shrink-0 items-center ${compact ? "gap-0.5" : "gap-1 opacity-0 transition-opacity group-hover/row:opacity-100 focus-within:opacity-100"}`, children: [
            headerExtra,
            /* @__PURE__ */ jsx11(
              "button",
              {
                type: "button",
                onClick: onDelete,
                title: "Delete",
                "aria-label": "Delete",
                className: `${iconBtn} text-muted-foreground hover:bg-red-500/10 hover:text-red-400`,
                children: /* @__PURE__ */ jsx11(Trash23, { className: "h-4 w-4" })
              }
            )
          ] })
        ] }),
        !collapsed && children && /* @__PURE__ */ jsx11("div", { className: `pb-3 ${compact ? "pl-3 pr-2" : "px-3 pl-9"}`, children })
      ]
    }
  );
}

// src/VisualEditor.tsx
import { useEffect as useEffect6, useRef as useRef7, useState as useState9 } from "react";
import { ArrowDown as ArrowDown4, ArrowLeft, ArrowUp as ArrowUp4, Box as Box2, ChevronDown as ChevronDown4, ChevronRight as ChevronRight3, Layers as Layers3, Monitor, Play, Server, Smartphone, ZoomIn, ZoomOut, ShieldCheck, SlidersHorizontal as SlidersHorizontal2, GripVertical as GripVertical3, LockKeyhole as LockKeyhole2, Percent as Percent2, Plus as Plus4, Redo2, Trash2 as Trash25, Undo2 } from "lucide-react";

// src/VisualEmbeds.tsx
import { ArrowDown as ArrowDown3, ArrowUp as ArrowUp3, ChevronRight, GripVertical as GripVertical2, LayoutPanelTop as LayoutPanelTop2, MousePointerClick as MousePointerClick2, Plus as Plus3, SlidersHorizontal, Trash2 as Trash24 } from "lucide-react";

// src/reorder.ts
import { useState as useState8 } from "react";
function reorderList(list, fromId, toId, pos) {
  const from = list.findIndex((x2) => x2.id === fromId);
  if (from < 0) return list;
  const copy = [...list];
  const [moved] = copy.splice(from, 1);
  let to = copy.findIndex((x2) => x2.id === toId);
  if (to < 0) return list;
  if (pos === "after") to += 1;
  copy.splice(to, 0, moved);
  return copy;
}
function movePropsIn(list, id, apply) {
  const i2 = list.findIndex((x2) => x2.id === id);
  const shift = (dir) => {
    const to = i2 + dir;
    if (i2 < 0 || to < 0 || to >= list.length) return;
    const copy = [...list];
    [copy[i2], copy[to]] = [copy[to], copy[i2]];
    apply(copy);
  };
  return { canUp: i2 > 0, canDown: i2 >= 0 && i2 < list.length - 1, up: () => shift(-1), down: () => shift(1) };
}
function useDragReorder() {
  const [drag, setDrag] = useState8(null);
  const [over, setOver] = useState8(null);
  return function dragPropsFor(zone, id, onReorder) {
    const active = !!drag && drag.zone === zone && drag.id !== id;
    return {
      dragging: drag?.id === id,
      overPos: over && over.zone === zone && over.id === id ? over.pos : null,
      onDragStart: (e2, cardEl) => {
        setDrag({ zone, id });
        e2.dataTransfer.effectAllowed = "move";
        e2.dataTransfer.setData("text/plain", id);
        if (cardEl) e2.dataTransfer.setDragImage(cardEl, 20, 16);
      },
      // Only show a drop marker while hovering; never reorder mid-drag.
      onDragOver: (e2) => {
        if (!active) return;
        e2.preventDefault();
        e2.dataTransfer.dropEffect = "move";
        const rect = e2.currentTarget.getBoundingClientRect();
        const pos = e2.clientY - rect.top < rect.height / 2 ? "before" : "after";
        setOver((prev) => prev && prev.zone === zone && prev.id === id && prev.pos === pos ? prev : { zone, id, pos });
      },
      onDrop: (e2) => {
        e2.preventDefault();
        if (active && over && over.zone === zone && over.id === id) onReorder(drag.id, id, over.pos);
        setDrag(null);
        setOver(null);
      },
      onDragEnd: () => {
        setDrag(null);
        setOver(null);
      }
    };
  };
}

// src/VisualEmbeds.tsx
import { Fragment as Fragment6, jsx as jsx12, jsxs as jsxs12 } from "react/jsx-runtime";
var names = {
  content: "Message text",
  author: "Author",
  title: "Title",
  description: "Description",
  name: "Field name",
  value: "Field value",
  image: "Image",
  thumbnail: "Thumbnail",
  footer: "Footer"
};
function textAt(model, { embed, field, part }) {
  const e2 = model.embeds?.find((item) => item.id === embed);
  const f2 = e2?.fields.find((item) => item.id === field);
  switch (part) {
    case "content":
      return { value: model.content ?? "", max: LIMITS.contentChars };
    case "title":
      return e2 && { value: e2.title, max: LIMITS.embedTitleChars };
    case "description":
      return e2 && { value: e2.description, max: LIMITS.embedDescriptionChars };
    case "author":
      return e2 && { value: e2.author.name, max: LIMITS.embedAuthorNameChars };
    case "footer":
      return e2 && { value: e2.footer.text, max: LIMITS.embedFooterChars };
    case "name":
      return f2 && { value: f2.name, max: LIMITS.embedFieldNameChars };
    case "value":
      return f2 && { value: f2.value, max: LIMITS.embedFieldValueChars };
  }
}
function useVisualEmbeds({ model, compact, variables, onUpload, inline, selection, history, pick }) {
  const dragFor = useDragReorder();
  const { allowDropdowns } = useBuilderIntegrations();
  if (model.format !== "embeds") return null;
  const list = model.embeds ?? [];
  const selected = list.find((e2) => e2.id === selection.embed);
  const field = selected?.fields.find((f2) => f2.id === selection.field);
  const part = selection.part;
  const text = textAt(model, selection);
  const label = (e2) => "Embed " + (list.indexOf(e2) + 1);
  const title = part === "content" ? names.content : selected && (field ? "Field " + (selected.fields.indexOf(field) + 1) : label(selected));
  const set = (embeds, gesture) => history.commit({ ...model, embeds }, gesture);
  const patch = (e2, changes, gesture) => set(list.map((item) => item === e2 ? { ...e2, ...changes } : item), gesture);
  const move = selected && (field ? movePropsIn(selected.fields, field.id, (fields) => patch(selected, { fields })) : movePropsIn(list, selected.id, set));
  function write(where, update, placeholder = names[where.part]) {
    const current = textAt(model, where);
    const active = where.embed === selection.embed && where.field === selection.field && where.part === part;
    return /* @__PURE__ */ jsx12(
      "div",
      {
        className: "dbx-embed-line dbx-" + where.part,
        "data-editing": active,
        onFocus: () => {
          if (!active) pick(where);
        },
        children: /* @__PURE__ */ jsx12(
          MarkdownField,
          {
            inline: true,
            label: names[where.part],
            variables,
            value: current.value,
            inputRef: active ? inline : void 0,
            onChange: update,
            placeholder,
            max: current.max
          }
        )
      }
    );
  }
  function sortable(zone, items, id, change, choose) {
    const drag = dragFor(zone, id, (from, to, pos) => change(reorderList(items, from, to, pos)));
    return {
      area: { "data-insert": drag.overPos ?? void 0, onDragOver: drag.onDragOver, onDrop: drag.onDrop },
      handle: !compact && /* @__PURE__ */ jsx12(
        "button",
        {
          type: "button",
          className: "dbx-grip",
          title: zone === "embeds" ? "Move embed" : "Move field",
          draggable: true,
          onClick: choose,
          onDragStart: (event) => drag.onDragStart(event, event.currentTarget.parentElement),
          onDragEnd: drag.onDragEnd,
          children: /* @__PURE__ */ jsx12(GripVertical2, { size: 14 })
        }
      )
    };
  }
  function card(e2, mark) {
    const id = e2.id;
    const choose = () => pick({ embed: id }, true);
    const drag = sortable("embeds", list, id, set, choose);
    const at = (part2) => ({ embed: id, part: part2 });
    const author = !!(e2.author.name || e2.author.iconUrl || e2.author.url || selected === e2 && part === "author");
    const footer = !!(e2.footer.text || e2.footer.iconUrl || selected === e2 && part === "footer");
    const image = (kind, url) => /* @__PURE__ */ jsx12("button", { type: "button", className: "dbx-picture dbx-" + kind, title: names[kind], onClick: () => pick(at(kind), true), children: /* @__PURE__ */ jsx12("img", { src: url, alt: names[kind] }) });
    return /* @__PURE__ */ jsxs12(
      "div",
      {
        className: "dbx-block dbx-container dbx-embed",
        ...drag.area,
        style: { borderLeft: "4px solid " + (hexOf(e2.color) ?? "#1e1f22") },
        "data-selected": selected === e2 && !field,
        onClick: (event) => {
          if (!event.target.closest("button, [role=textbox], .dbx-embed-line, .dbx-field")) choose();
        },
        children: [
          drag.handle,
          /* @__PURE__ */ jsxs12("button", { type: "button", className: "dbx-handle", onClick: choose, children: [
            /* @__PURE__ */ jsx12(SlidersHorizontal, { size: 13 }),
            label(e2)
          ] }),
          /* @__PURE__ */ jsxs12("div", { className: "dbx-embed-main", children: [
            /* @__PURE__ */ jsxs12("div", { className: "min-w-0 flex-1 space-y-2", children: [
              author && /* @__PURE__ */ jsxs12("div", { className: "dbx-byline", children: [
                e2.author.iconUrl && /* @__PURE__ */ jsx12("img", { src: e2.author.iconUrl, alt: "" }),
                write(at("author"), (name) => patch(e2, { author: { ...e2.author, name } }))
              ] }),
              write(at("title"), (title2) => patch(e2, { title: title2 })),
              write(at("description"), (description) => patch(e2, { description }))
            ] }),
            e2.thumbnailUrl && image("thumbnail", e2.thumbnailUrl)
          ] }),
          !!e2.fields.length && /* @__PURE__ */ jsx12("div", { className: "dbx-fields", children: e2.fields.map((f2) => {
            const slot = { embed: id, field: f2.id };
            const chooseField = () => pick(slot, true);
            const d2 = sortable(id, e2.fields, f2.id, (fields) => patch(e2, { fields }), chooseField);
            const edit = (values) => patch(e2, { fields: e2.fields.map((item) => item === f2 ? { ...f2, ...values } : item) });
            return /* @__PURE__ */ jsxs12("div", { ...d2.area, className: "dbx-block dbx-field", "data-inline": f2.inline, "data-selected": field === f2, children: [
              d2.handle,
              write({ ...slot, part: "name" }, (name) => edit({ name })),
              write({ ...slot, part: "value" }, (value) => edit({ value }))
            ] }, f2.id);
          }) }),
          e2.imageUrl && image("image", e2.imageUrl),
          (footer || e2.timestamp) && /* @__PURE__ */ jsxs12("div", { className: "dbx-byline", children: [
            e2.footer.iconUrl && /* @__PURE__ */ jsx12("img", { src: e2.footer.iconUrl, alt: "" }),
            footer && write(at("footer"), (text2) => patch(e2, { footer: { ...e2.footer, text: text2 } })),
            e2.timestamp && /* @__PURE__ */ jsxs12("button", { type: "button", onClick: choose, children: [
              footer && "\xB7 ",
              "Timestamp"
            ] })
          ] }),
          mark,
          /* @__PURE__ */ jsxs12("div", { className: "dbx-add-in flex flex-wrap gap-1.5", children: [
            !author && /* @__PURE__ */ jsx12("button", { type: "button", onClick: () => pick(at("author"), false, true), children: "+ Author" }),
            e2.fields.length < LIMITS.embedFields && /* @__PURE__ */ jsx12("button", { type: "button", onClick: () => {
              const next = makeEmbedField();
              patch(e2, { fields: [...e2.fields, next] });
              pick({ embed: id, field: next.id, part: "name" }, false, true);
            }, children: "+ Field" }),
            !e2.thumbnailUrl && /* @__PURE__ */ jsx12("button", { type: "button", onClick: () => pick(at("thumbnail"), true), children: "+ Thumbnail" }),
            !e2.imageUrl && /* @__PURE__ */ jsx12("button", { type: "button", onClick: () => pick(at("image"), true), children: "+ Image" }),
            !footer && /* @__PURE__ */ jsx12("button", { type: "button", onClick: () => pick(at("footer"), false, true), children: "+ Footer" })
          ] })
        ]
      },
      id
    );
  }
  function inspector(variableButton) {
    const e2 = selected;
    return /* @__PURE__ */ jsxs12("div", { className: "dbx-inspector", children: [
      /* @__PURE__ */ jsxs12("div", { className: "dbx-path", children: [
        e2 && field ? /* @__PURE__ */ jsx12("button", { type: "button", onClick: () => pick({ embed: e2.id }, true), children: label(e2) }) : "Message",
        /* @__PURE__ */ jsx12(ChevronRight, { size: 13 }),
        field ? "Field" : part ? names[part] : "Embed"
      ] }),
      /* @__PURE__ */ jsxs12("div", { className: "dbx-heading", children: [
        /* @__PURE__ */ jsx12("strong", { children: title }),
        move && /* @__PURE__ */ jsxs12(Fragment6, { children: [
          /* @__PURE__ */ jsx12("button", { type: "button", className: "dbx-icon", title: "Move up", disabled: !move.canUp, onClick: move.up, children: /* @__PURE__ */ jsx12(ArrowUp3, { size: 16 }) }),
          /* @__PURE__ */ jsx12("button", { type: "button", className: "dbx-icon", title: "Move down", disabled: !move.canDown, onClick: move.down, children: /* @__PURE__ */ jsx12(ArrowDown3, { size: 16 }) })
        ] })
      ] }),
      text && /* @__PURE__ */ jsxs12("p", { className: "text-xs text-muted-foreground", children: [
        text.value.length,
        " / ",
        text.max,
        " characters"
      ] }),
      variableButton,
      e2 && (field ? /* @__PURE__ */ jsxs12(Fragment6, { children: [
        /* @__PURE__ */ jsx12(SwitchRow, { label: "Inline (side by side)", checked: field.inline, onChange: (inline2) => patch(e2, { fields: e2.fields.map((f2) => f2 === field ? { ...f2, inline: inline2 } : f2) }) }),
        /* @__PURE__ */ jsxs12("button", { type: "button", className: "dbx-remove", onClick: () => {
          patch(e2, { fields: e2.fields.filter((f2) => f2 !== field) });
          pick({ embed: e2.id });
        }, children: [
          /* @__PURE__ */ jsx12(Trash24, { size: 14 }),
          " Remove field"
        ] })
      ] }) : /* @__PURE__ */ jsxs12(Fragment6, { children: [
        part === "author" && /* @__PURE__ */ jsxs12(Fragment6, { children: [
          /* @__PURE__ */ jsx12(TextField, { label: "Author link", value: e2.author.url, onChange: (url) => patch(e2, { author: { ...e2.author, url } }) }),
          /* @__PURE__ */ jsx12(
            ImageField,
            {
              label: "Author icon",
              value: e2.author.iconUrl,
              onUpload,
              onChange: (iconUrl) => patch(e2, { author: { ...e2.author, iconUrl } })
            }
          )
        ] }),
        part === "footer" && /* @__PURE__ */ jsx12(
          ImageField,
          {
            label: "Footer icon",
            value: e2.footer.iconUrl,
            onUpload,
            onChange: (iconUrl) => patch(e2, { footer: { ...e2.footer, iconUrl } })
          }
        ),
        part === "image" && /* @__PURE__ */ jsx12(ImageField, { label: "Image", value: e2.imageUrl, onUpload, onChange: (imageUrl) => patch(e2, { imageUrl }) }),
        part === "thumbnail" && /* @__PURE__ */ jsx12(ImageField, { label: "Thumbnail", value: e2.thumbnailUrl, onUpload, onChange: (thumbnailUrl) => patch(e2, { thumbnailUrl }) }),
        /* @__PURE__ */ jsx12(ColorField, { label: "Color", value: e2.color, onChange: (color, gesture) => patch(e2, { color }, gesture) }),
        /* @__PURE__ */ jsx12(TextField, { label: "Title link", value: e2.url, onChange: (url) => patch(e2, { url }), placeholder: "https://" }),
        /* @__PURE__ */ jsx12(SwitchRow, { label: "Timestamp", checked: e2.timestamp, onChange: (timestamp) => patch(e2, { timestamp, timestampValue: void 0 }) }),
        /* @__PURE__ */ jsxs12("button", { type: "button", className: "dbx-remove", onClick: () => {
          set(list.filter((item) => item !== e2));
          pick({});
        }, children: [
          /* @__PURE__ */ jsx12(Trash24, { size: 14 }),
          " Remove embed"
        ] })
      ] }))
    ] }, (field?.id ?? e2?.id ?? "content") + ":" + (part ?? ""));
  }
  return {
    text,
    title,
    inspector,
    canvas: (mark) => /* @__PURE__ */ jsxs12(Fragment6, { children: [
      write({ part: "content" }, (content) => history.commit({ ...model, content }), "Write a message\u2026"),
      list.map((e2, i2) => card(e2, i2 === list.length - 1 ? mark : null)),
      !list.length && mark
    ] }),
    addBar: (addRow) => /* @__PURE__ */ jsx12("div", { className: "dbx-add", children: /* @__PURE__ */ jsxs12("div", { className: "flex flex-wrap", children: [
      list.length < LIMITS.embeds && /* @__PURE__ */ jsxs12("button", { type: "button", onClick: () => {
        const e2 = makeEmbed();
        set([...list, e2]);
        pick({ embed: e2.id, part: "title" }, false, true);
      }, children: [
        /* @__PURE__ */ jsx12(LayoutPanelTop2, { size: 14 }),
        " Embed"
      ] }),
      model.components.length < LIMITS.actionRows && /* @__PURE__ */ jsxs12("button", { type: "button", onClick: addRow, children: [
        /* @__PURE__ */ jsx12(MousePointerClick2, { size: 14 }),
        " Action row"
      ] }),
      allowDropdowns && model.components.length < LIMITS.actionRows && /* @__PURE__ */ jsxs12("button", { type: "button", onClick: () => {
        const row = makeActionRow();
        row.buttons = [];
        row.select = { custom_id: "", options: [{ label: "", value: "" }] };
        history.commit({ ...model, components: [...model.components, row] });
        pick({ id: row.id }, true);
      }, children: [
        /* @__PURE__ */ jsx12(Plus3, { size: 14 }),
        " Dropdown"
      ] })
    ] }) })
  };
}

// src/DiscordPreview.tsx
import { createContext as createContext4, useContext as useContext4 } from "react";
import { ChevronRight as ChevronRight2, ExternalLink } from "lucide-react";

// src/markdown.tsx
import React from "react";
import { jsx as jsx13, jsxs as jsxs13 } from "react/jsx-runtime";
function variablesToMap(vars, syntax = PERCENT_PLACEHOLDERS) {
  const map = {};
  for (const v2 of vars ?? []) {
    const sample = v2.sample ?? wrapVariable(v2.name, syntax);
    map[v2.name] = sample;
    const snake = v2.name.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
    if (snake !== v2.name && !(snake in map)) map[snake] = sample;
  }
  return map;
}
function previewVars(vars, syntax = PERCENT_PLACEHOLDERS) {
  return { values: variablesToMap(vars, syntax), syntax };
}
var MENTION_CLS = "bg-[#3e4374] font-medium text-[#dee0fc] hover:bg-[#5865f2]";
function pill(key, label, cls) {
  return /* @__PURE__ */ jsx13("span", { className: `rounded px-1 ${cls}`, children: label }, key);
}
function fillCode(text, vars) {
  return text.replace(variablePattern(vars.syntax, "g"), (match, key) => key in vars.values ? vars.values[key] : match);
}
var MATCHERS = [
  // ``…`` before `…`: Discord's double-backtick inline code (may contain single backticks).
  { re: /``(.+?)``/, build: (m2, k, v2) => /* @__PURE__ */ jsx13("code", { className: "rounded bg-black/40 px-1 py-0.5 font-mono text-[0.85em]", children: fillCode(m2[1], v2) }, k) },
  { re: /`([^`]+)`/, build: (m2, k, v2) => /* @__PURE__ */ jsx13("code", { className: "rounded bg-black/40 px-1 py-0.5 font-mono text-[0.85em]", children: fillCode(m2[1], v2) }, k) },
  // ***…*** before **…**: otherwise the bold matcher eats two of the three
  // stars and the third shows up as a stray character.
  { re: /\*\*\*([\s\S]+?)\*\*\*/, build: (m2, k, v2, mn) => /* @__PURE__ */ jsx13("strong", { children: /* @__PURE__ */ jsx13("em", { children: renderInline(m2[1], v2, k, mn) }) }, k) },
  { re: /\*\*([\s\S]+?)\*\*/, build: (m2, k, v2, mn) => /* @__PURE__ */ jsx13("strong", { children: renderInline(m2[1], v2, k, mn) }, k) },
  { re: /__([\s\S]+?)__/, build: (m2, k, v2, mn) => /* @__PURE__ */ jsx13("u", { children: renderInline(m2[1], v2, k, mn) }, k) },
  { re: /~~([\s\S]+?)~~/, build: (m2, k, v2, mn) => /* @__PURE__ */ jsx13("s", { children: renderInline(m2[1], v2, k, mn) }, k) },
  { re: /\*([\s\S]+?)\*/, build: (m2, k, v2, mn) => /* @__PURE__ */ jsx13("em", { children: renderInline(m2[1], v2, k, mn) }, k) },
  { re: /_([\s\S]+?)_/, build: (m2, k, v2, mn) => /* @__PURE__ */ jsx13("em", { children: renderInline(m2[1], v2, k, mn) }, k) },
  {
    re: /\[([^\]]+)\]\(([^)]+)\)/,
    // Discord links to http(s) only; anything else (javascript:, data:) is
    // shown as the text it is, never handed to the browser as a link
    build: (m2, k, v2, mn) => /^https?:\/\//i.test(m2[2].trim()) ? /* @__PURE__ */ jsx13("a", { href: m2[2].trim(), target: "_blank", rel: "noreferrer", className: "text-[#00a8fc] hover:underline", children: renderInline(m2[1], v2, k, mn) }, k) : /* @__PURE__ */ jsx13("span", { children: renderInline(m2[1], v2, k, mn) }, k)
  },
  { re: /<t:(\d+)(?::([tTdDfFR]))?>/, build: (m2, k) => pill(k, formatTimestamp(m2[1], m2[2]), "bg-[#414675] text-[#dee0fc]") },
  { re: /@(everyone|here)/, build: (m2, k) => pill(k, `@${m2[1]}`, MENTION_CLS) },
  { re: /<@&(\d+)>/, build: (m2, k, _v, mn) => pill(k, `@${mn?.roles?.[m2[1]] ?? "role"}`, MENTION_CLS) },
  { re: /<#(\d+)>/, build: (m2, k, _v, mn) => pill(k, `#${mn?.channels?.[m2[1]] ?? "channel"}`, MENTION_CLS) },
  { re: /<@!?(\d+)>/, build: (m2, k, _v, mn) => pill(k, `@${mn?.users?.[m2[1]] ?? "user"}`, MENTION_CLS) },
  // Flag emoji are two regional indicator letters. Discord draws them with
  // its own emoji set; Windows browsers have no flag glyphs and show "DE"
  // instead, so the preview uses the same Twemoji images Discord ships.
  {
    re: /([\u{1F1E6}-\u{1F1FF}])([\u{1F1E6}-\u{1F1FF}])/u,
    build: (m2, k) => {
      const cp = (s2) => s2.codePointAt(0).toString(16);
      return /* @__PURE__ */ jsx13(
        "img",
        {
          src: `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/${cp(m2[1])}-${cp(m2[2])}.svg`,
          alt: m2[0],
          className: "inline h-[1.2em] w-[1.2em] align-text-bottom"
        },
        k
      );
    }
  },
  {
    re: /<(a?):(\w+):(\d+)>/,
    build: (m2, k) => /* @__PURE__ */ jsx13(
      "img",
      {
        src: `https://cdn.discordapp.com/emojis/${m2[3]}.${m2[1] === "a" ? "gif" : "png"}`,
        alt: `:${m2[2]}:`,
        className: "inline h-5 w-5 align-text-bottom"
      },
      k
    )
  },
  {
    re: /(?!)/,
    // replaced per syntax in matchersFor()
    build: (m2, k, v2, mn) => {
      if (!(m2[1] in v2.values)) return pill(k, wrapVariable(m2[1], v2.syntax), "bg-amber-500/20 text-amber-300");
      const lines = String(v2.values[m2[1]]).split("\n");
      return /* @__PURE__ */ jsx13("span", { title: wrapVariable(m2[1], v2.syntax), className: "rounded bg-dbx-accent-500/20 px-0.5", children: lines.map((ln, i2) => /* @__PURE__ */ jsxs13(React.Fragment, { children: [
        i2 > 0 && /* @__PURE__ */ jsx13("br", {}),
        renderInline(ln, v2, `${k}_${i2}`, mn)
      ] }, i2)) }, k);
    }
  }
];
var matcherCache = /* @__PURE__ */ new Map();
function matchersFor(syntax) {
  const key = `${syntax.open}|${syntax.close}`;
  let list = matcherCache.get(key);
  if (!list) {
    list = MATCHERS.map((m2, i2) => i2 === MATCHERS.length - 1 ? { ...m2, re: variablePattern(syntax) } : m2);
    matcherCache.set(key, list);
  }
  return list;
}
function formatTimestamp(unix, style) {
  const ms = parseInt(unix, 10) * 1e3;
  if (!Number.isFinite(ms)) return "<timestamp>";
  const d2 = new Date(ms);
  if (style === "R") {
    const diff = ms - Date.now();
    const abs = Math.abs(diff);
    const units = [
      [864e5, "day"],
      [36e5, "hour"],
      [6e4, "minute"],
      [1e3, "second"]
    ];
    for (const [unitMs, name] of units) {
      if (abs >= unitMs) {
        const n2 = Math.round(abs / unitMs);
        return diff >= 0 ? `in ${n2} ${name}${n2 !== 1 ? "s" : ""}` : `${n2} ${name}${n2 !== 1 ? "s" : ""} ago`;
      }
    }
    return "just now";
  }
  if (style === "t" || style === "T") return d2.toLocaleTimeString();
  if (style === "d" || style === "D") return d2.toLocaleDateString();
  return d2.toLocaleString();
}
function renderInline(text, vars, keyPrefix = "i", mentions) {
  const out = [];
  let rest = text;
  let idx = 0;
  let guard = 0;
  while (rest.length > 0 && guard < 5e3) {
    guard += 1;
    let best = null;
    for (const matcher of matchersFor(vars.syntax)) {
      const m2 = matcher.re.exec(rest);
      if (m2 && (best === null || m2.index < best.at)) best = { at: m2.index, m: m2, matcher };
    }
    if (!best) {
      out.push(/* @__PURE__ */ jsx13(React.Fragment, { children: rest }, `${keyPrefix}_t${idx}`));
      break;
    }
    if (best.at > 0) {
      out.push(/* @__PURE__ */ jsx13(React.Fragment, { children: rest.slice(0, best.at) }, `${keyPrefix}_t${idx}`));
      idx += 1;
    }
    out.push(best.matcher.build(best.m, `${keyPrefix}_m${idx}`, vars, mentions));
    idx += 1;
    rest = rest.slice(best.at + best.m[0].length);
  }
  return out;
}
function renderTextSegment(seg, keyPrefix, vars, mentions, blocks) {
  const lines = seg.split("\n");
  let i2 = 0;
  while (i2 < lines.length) {
    const line = lines[i2];
    if (/^\s*[-*]\s+/.test(line) && !/^-#\s/.test(line)) {
      const items = [];
      while (i2 < lines.length && /^\s*[-*]\s+/.test(lines[i2]) && !/^-#\s/.test(lines[i2])) {
        items.push(lines[i2].replace(/^\s*[-*]\s+/, ""));
        i2 += 1;
      }
      blocks.push(
        /* @__PURE__ */ jsx13("ul", { className: "my-0.5 list-disc pl-5", children: items.map((it, k) => /* @__PURE__ */ jsx13("li", { children: renderInline(it, vars, `${keyPrefix}li${i2}_${k}`, mentions) }, k)) }, `${keyPrefix}b${i2}`)
      );
      continue;
    }
    blocks.push(/* @__PURE__ */ jsx13(LineBlock, { line, vars, mentions }, `${keyPrefix}b${i2}`));
    i2 += 1;
  }
}
function Markdown({ text, vars, mentions }) {
  const blocks = [];
  const segments = (text ?? "").split("```");
  segments.forEach((seg, si) => {
    if (si % 2 === 1) {
      let body = seg;
      const nl = body.indexOf("\n");
      if (nl !== -1 && /^[a-zA-Z0-9+_.#-]*$/.test(body.slice(0, nl))) body = body.slice(nl + 1);
      body = body.replace(/\n$/, "");
      blocks.push(
        /* @__PURE__ */ jsx13("pre", { className: "my-1 overflow-x-auto rounded bg-black/40 p-2 font-mono text-[0.8em]", children: fillCode(body, vars) }, `s${si}`)
      );
      return;
    }
    let textSeg = seg;
    if (si > 0) textSeg = textSeg.replace(/^\n/, "");
    if (si < segments.length - 1) textSeg = textSeg.replace(/\n$/, "");
    if (textSeg === "") return;
    renderTextSegment(textSeg, `s${si}`, vars, mentions, blocks);
  });
  return /* @__PURE__ */ jsx13("div", { className: "leading-[1.375]", children: blocks });
}
function LineBlock({ line, vars, mentions }) {
  if (line.trim() === "") return /* @__PURE__ */ jsx13("div", { className: "h-2" });
  if (line.startsWith("-# "))
    return /* @__PURE__ */ jsx13("div", { className: "text-[0.8em] text-[#949ba4]", children: renderInline(line.slice(3), vars, "i", mentions) });
  if (line.startsWith("### "))
    return /* @__PURE__ */ jsx13("div", { className: "mt-1 text-[1em] font-bold", children: renderInline(line.slice(4), vars, "i", mentions) });
  if (line.startsWith("## "))
    return /* @__PURE__ */ jsx13("div", { className: "mt-1 text-[1.15em] font-bold", children: renderInline(line.slice(3), vars, "i", mentions) });
  if (line.startsWith("# "))
    return /* @__PURE__ */ jsx13("div", { className: "mt-1 text-[1.35em] font-bold", children: renderInline(line.slice(2), vars, "i", mentions) });
  if (line.startsWith("> "))
    return /* @__PURE__ */ jsx13("div", { className: "border-l-2 border-[#4e5058] pl-2 text-[#dbdee1]", children: renderInline(line.slice(2), vars, "i", mentions) });
  return /* @__PURE__ */ jsx13("div", { children: renderInline(line, vars, "i", mentions) });
}

// src/DiscordPreview.tsx
import { Fragment as Fragment7, jsx as jsx14, jsxs as jsxs14 } from "react/jsx-runtime";
var MentionsCtx = createContext4(void 0);
var BTN_CLASS = {
  primary: "bg-[#5865f2] text-white",
  secondary: "bg-[#4e5058] text-white",
  success: "bg-[#248046] text-white",
  danger: "bg-[#da373c] text-white",
  link: "bg-[#4e5058] text-white"
};
function hex(color) {
  if (color == null) return void 0;
  return `#${color.toString(16).padStart(6, "0")}`;
}
function ButtonEmoji({ emoji }) {
  const m2 = emoji.match(/^<(a?):(\w+):(\d+)>$/);
  if (m2) return /* @__PURE__ */ jsx14("img", { src: `https://cdn.discordapp.com/emojis/${m2[3]}.${m2[1] === "a" ? "gif" : "png"}`, alt: "", className: "h-4 w-4" });
  return /* @__PURE__ */ jsx14("span", { children: emoji });
}
function PreviewButton({ b: b2, interactive = true }) {
  const cls = `inline-flex items-center gap-1 rounded-[3px] px-3 py-1.5 text-sm font-medium ${BTN_CLASS[b2.style]} ${b2.disabled ? "opacity-50" : ""}`;
  const inner = /* @__PURE__ */ jsxs14(Fragment7, { children: [
    b2.emoji && /* @__PURE__ */ jsx14(ButtonEmoji, { emoji: b2.emoji }),
    b2.label,
    b2.style === "link" && /* @__PURE__ */ jsx14(ExternalLink, { className: "h-3 w-3 opacity-70" })
  ] });
  if (interactive && b2.style === "link" && b2.url && /^https?:\/\//.test(b2.url) && !b2.disabled) {
    return /* @__PURE__ */ jsx14("a", { href: b2.url, target: "_blank", rel: "noreferrer", className: cls, children: inner });
  }
  return /* @__PURE__ */ jsx14("span", { className: cls, children: inner });
}
function resolveUrl(url, vars) {
  return (url ?? "").replace(variablePattern(vars.syntax, "g"), (m2, name) => vars.values[name] != null ? String(vars.values[name]) : m2);
}
function Accessory({ a: a2, vars }) {
  if (a2.kind === "button") return /* @__PURE__ */ jsx14(PreviewButton, { b: a2.button });
  const url = resolveUrl(a2.url, vars);
  return url && /^https?:\/\//.test(url) ? /* @__PURE__ */ jsx14("img", { src: url, alt: a2.description ?? "", className: "h-16 w-16 rounded object-cover" }) : /* @__PURE__ */ jsx14("div", { className: "flex h-16 w-16 items-center justify-center rounded bg-black/30 text-[10px] text-muted-foreground", children: "thumb" });
}
function ImageTile({ url: raw, label, vars, fill = false }) {
  const url = resolveUrl(raw, vars);
  if (!url || !/^https?:\/\//.test(url)) {
    return /* @__PURE__ */ jsx14("div", { className: `flex w-full items-center justify-center rounded bg-black/30 text-xs text-muted-foreground ${fill ? "h-full" : "h-24"}`, children: label || "image" });
  }
  return fill ? /* @__PURE__ */ jsx14("img", { src: url, alt: label ?? "", className: "h-full w-full rounded object-cover" }) : /* @__PURE__ */ jsx14("img", { src: url, alt: label ?? "", className: "block h-auto max-h-[350px] w-full rounded object-contain object-left" });
}
var GALLERY_ROWS = {
  2: [2],
  4: [2, 2],
  5: [2, 3],
  6: [3, 3],
  7: [1, 3, 3],
  8: [2, 3, 3],
  9: [3, 3, 3],
  10: [1, 3, 3, 3]
};
function galleryRows(count) {
  if (GALLERY_ROWS[count]) return GALLERY_ROWS[count];
  return Array.from({ length: Math.ceil(count / 3) }, (_2, i2) => Math.min(3, count - i2 * 3));
}
function Gallery({ items, vars }) {
  if (items.length === 0) return null;
  if (items.length === 1) return /* @__PURE__ */ jsx14(ImageTile, { url: items[0].url, label: items[0].description, vars });
  if (items.length === 3) {
    return /* @__PURE__ */ jsx14("div", { className: "grid aspect-[3/2] grid-cols-2 grid-rows-2 gap-1", children: items.map((it, i2) => /* @__PURE__ */ jsx14("div", { className: `min-h-0 ${i2 === 0 ? "row-span-2" : ""}`, children: /* @__PURE__ */ jsx14(ImageTile, { url: it.url, label: it.description, vars, fill: true }) }, it.id)) });
  }
  const rows = [];
  let start = 0;
  for (const size of galleryRows(items.length)) {
    rows.push(items.slice(start, start + size));
    start += size;
  }
  return /* @__PURE__ */ jsx14("div", { className: "space-y-1", children: rows.map((row, r2) => /* @__PURE__ */ jsx14("div", { className: `grid gap-1 ${row.length === 1 ? "grid-cols-1" : row.length === 2 ? "grid-cols-2" : "grid-cols-3"}`, children: row.map((it) => /* @__PURE__ */ jsx14("div", { className: row.length === 1 ? "aspect-video" : "aspect-square", children: /* @__PURE__ */ jsx14(ImageTile, { url: it.url, label: it.description, vars, fill: true }) }, it.id)) }, r2)) });
}
function FoldView({ node, vars, active, pick, text }) {
  const plain = (s2) => substituteVariables(s2, vars.values, vars.syntax);
  return /* @__PURE__ */ jsx14("div", { className: "dbx-fold", children: node.items.map((item) => /* @__PURE__ */ jsxs14("details", { open: active === item.id || item.expanded, children: [
    /* @__PURE__ */ jsxs14("summary", { onClick: pick ? (e2) => {
      if (active !== item.id) e2.preventDefault();
      pick(item);
    } : void 0, children: [
      /* @__PURE__ */ jsx14(ChevronRight2, { size: 16 }),
      /* @__PURE__ */ jsxs14("span", { children: [
        /* @__PURE__ */ jsx14("strong", { children: plain(item.label) || "More details" }),
        item.description && /* @__PURE__ */ jsx14("small", { children: plain(item.description) })
      ] })
    ] }),
    /* @__PURE__ */ jsx14("div", { className: "space-y-2", onClick: pick ? (e2) => {
      if (e2.target.closest("a")) e2.preventDefault();
      if (active !== item.id) pick(item);
    } : void 0, children: item.children.map((child) => /* @__PURE__ */ jsx14("div", { children: text && child.type === "text" ? text(item, child) : /* @__PURE__ */ jsx14(Child, { node: child, vars }) }, child.id)) })
  ] }, item.id)) });
}
function Child({ node, vars }) {
  const mentions = useContext4(MentionsCtx);
  const sources = useContext4(Sources);
  switch (node.type) {
    case "collapsible":
      return /* @__PURE__ */ jsx14(FoldView, { node, vars });
    case "slot": {
      const blocks = sources.find((s2) => s2.key === node.source)?.content;
      if (!blocks) return /* @__PURE__ */ jsx14(SourceView, { node });
      return /* @__PURE__ */ jsx14("div", { className: "space-y-2", children: deserialize(blocks).components.map(
        (c2, i2) => c2.type === "container" ? c2.children.map((item, j) => item.type !== "slot" && /* @__PURE__ */ jsx14(Child, { node: item, vars }, i2 + "-" + j)) : c2.type !== "slot" && /* @__PURE__ */ jsx14(Child, { node: c2, vars }, i2)
      ) });
    }
    case "text":
      return /* @__PURE__ */ jsx14("div", { className: "text-sm text-[#dbdee1]", children: /* @__PURE__ */ jsx14(Markdown, { text: node.content, vars, mentions }) });
    case "separator":
      return node.divider ? /* @__PURE__ */ jsx14("hr", { className: `border-white/10 ${node.spacing === "large" ? "my-3" : "my-1.5"}` }) : /* @__PURE__ */ jsx14("div", { className: node.spacing === "large" ? "h-3" : "h-1.5" });
    case "section":
      return /* @__PURE__ */ jsxs14("div", { className: "flex items-start justify-between gap-3", children: [
        /* @__PURE__ */ jsx14("div", { className: "min-w-0 flex-1 break-words text-sm text-[#dbdee1]", children: node.texts.map((t2, i2) => /* @__PURE__ */ jsx14(Markdown, { text: t2, vars, mentions }, i2)) }),
        /* @__PURE__ */ jsx14("div", { className: "shrink-0", children: /* @__PURE__ */ jsx14(Accessory, { a: node.accessory, vars }) })
      ] });
    case "media_gallery":
      return /* @__PURE__ */ jsx14(Gallery, { items: node.items, vars });
    case "file":
      return /* @__PURE__ */ jsxs14("div", { className: "rounded border border-white/10 bg-black/20 px-3 py-2 text-xs text-[#dbdee1]", children: [
        "\u{1F4CE} ",
        node.url.replace(/^attachment:\/\//, ""),
        node.spoiler && /* @__PURE__ */ jsx14("span", { className: "ml-1 text-muted-foreground", children: "(spoiler)" })
      ] });
    case "action_row":
      if (node.select) return /* @__PURE__ */ jsxs14("div", { className: "flex items-center justify-between rounded bg-[#1e1f22] px-3 py-2 text-sm text-[#b5bac1]", children: [
        node.select.placeholder || "Select an option",
        /* @__PURE__ */ jsx14("span", { "aria-hidden": true, children: "\u25BE" })
      ] });
      return /* @__PURE__ */ jsx14("div", { className: "flex flex-wrap gap-2", children: node.buttons.map((b2) => /* @__PURE__ */ jsx14(PreviewButton, { b: b2 }, b2.id)) });
  }
}
function Root({ node, vars, footnote }) {
  if (node.type === "container") {
    const color = hex(node.accentColor);
    return /* @__PURE__ */ jsxs14(
      "div",
      {
        className: "space-y-2 rounded-[4px] bg-[#2b2d31] p-3",
        style: color ? { borderLeft: `4px solid ${color}` } : void 0,
        children: [
          node.children.map((c2) => /* @__PURE__ */ jsx14(Child, { node: c2, vars }, c2.id)),
          footnote && /* @__PURE__ */ jsxs14(Fragment7, { children: [
            /* @__PURE__ */ jsx14("div", { className: "h-px bg-[#3f4147]" }),
            /* @__PURE__ */ jsx14("div", { className: "text-xs text-[#949ba4]", children: renderInline(footnote.replace(/^-# /, ""), vars, "fn") })
          ] })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs14(Fragment7, { children: [
    /* @__PURE__ */ jsx14(Child, { node, vars }),
    footnote && /* @__PURE__ */ jsx14("div", { className: "text-xs text-[#949ba4]", children: renderInline(footnote.replace(/^-# /, ""), vars, "fn") })
  ] });
}
var isHttp = (url) => /^https?:\/\//.test(url);
function fieldRows(fields) {
  const rows = [];
  for (const f2 of fields) {
    const last = rows[rows.length - 1];
    if (f2.inline && last && last.length < 3 && last[0].inline) last.push(f2);
    else rows.push([f2]);
  }
  return rows;
}
function Icon({ url, size }) {
  return isHttp(url) ? /* @__PURE__ */ jsx14("img", { src: url, alt: "", className: `${size} shrink-0 rounded-full object-cover` }) : /* @__PURE__ */ jsx14("span", { className: `${size} shrink-0 rounded-full bg-black/30` });
}
var footnoteWords = (footnote) => footnote.replace(/^-#\s*/, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
function Embed({ embed: e2, vars, footnote }) {
  const mentions = useContext4(MentionsCtx);
  const titleUrl = resolveUrl(e2.url, vars);
  const authorUrl = resolveUrl(e2.author.url, vars);
  const image = resolveUrl(e2.imageUrl, vars);
  const thumb = resolveUrl(e2.thumbnailUrl, vars);
  const fields = e2.fields.filter((f2) => f2.name.trim() || f2.value.trim());
  const footer = e2.footer.text.trim();
  const note = footnote ? footnoteWords(footnote) : "";
  const authorName = /* @__PURE__ */ jsx14(Fragment7, { children: renderInline(e2.author.name, vars, `au${e2.id}`, mentions) });
  const title = /* @__PURE__ */ jsx14(Fragment7, { children: renderInline(e2.title, vars, `ti${e2.id}`, mentions) });
  return /* @__PURE__ */ jsxs14("div", { className: "flex max-w-[520px] overflow-hidden rounded-[4px] bg-[#2b2d31]", children: [
    /* @__PURE__ */ jsx14("div", { className: "w-1 shrink-0", style: { background: hex(e2.color) ?? "#1e1f22" } }),
    /* @__PURE__ */ jsxs14("div", { className: "min-w-0 flex-1 px-3 pb-3 pt-2", children: [
      /* @__PURE__ */ jsxs14("div", { className: "flex items-start gap-3", children: [
        /* @__PURE__ */ jsxs14("div", { className: "min-w-0 flex-1 space-y-1.5 break-words", children: [
          e2.author.name.trim() && /* @__PURE__ */ jsxs14("div", { className: "flex items-center gap-2 text-[13px] font-semibold text-white", children: [
            e2.author.iconUrl.trim() && /* @__PURE__ */ jsx14(Icon, { url: resolveUrl(e2.author.iconUrl, vars), size: "h-6 w-6" }),
            isHttp(authorUrl) ? /* @__PURE__ */ jsx14("a", { href: authorUrl, target: "_blank", rel: "noreferrer", className: "hover:underline", children: authorName }) : /* @__PURE__ */ jsx14("span", { children: authorName })
          ] }),
          e2.title.trim() && (e2.url.trim() ? isHttp(titleUrl) ? /* @__PURE__ */ jsx14("a", { href: titleUrl, target: "_blank", rel: "noreferrer", className: "block text-sm font-semibold text-[#00a8fc] hover:underline", children: title }) : /* @__PURE__ */ jsx14("div", { className: "text-sm font-semibold text-[#00a8fc]", children: title }) : /* @__PURE__ */ jsx14("div", { className: "text-sm font-semibold text-white", children: title })),
          e2.description.trim() && /* @__PURE__ */ jsx14("div", { className: "text-[13px] text-[#dbdee1]", children: /* @__PURE__ */ jsx14(Markdown, { text: e2.description, vars, mentions }) }),
          fields.length > 0 && /* @__PURE__ */ jsx14("div", { className: "space-y-2 pt-0.5", children: fieldRows(fields).map((row) => /* @__PURE__ */ jsx14("div", { className: "grid gap-3", style: { gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }, children: row.map((f2) => /* @__PURE__ */ jsxs14("div", { className: "min-w-0 text-[13px]", children: [
            /* @__PURE__ */ jsx14("div", { className: "font-semibold text-white", children: renderInline(f2.name, vars, `fn${f2.id}`, mentions) }),
            /* @__PURE__ */ jsx14("div", { className: "text-[#dbdee1]", children: /* @__PURE__ */ jsx14(Markdown, { text: f2.value, vars, mentions }) })
          ] }, f2.id)) }, row[0].id)) })
        ] }),
        e2.thumbnailUrl.trim() && (isHttp(thumb) ? /* @__PURE__ */ jsx14("img", { src: thumb, alt: "", className: "h-20 w-20 shrink-0 rounded object-cover" }) : /* @__PURE__ */ jsx14("div", { className: "flex h-20 w-20 shrink-0 items-center justify-center rounded bg-black/30 text-[10px] text-muted-foreground", children: "thumb" }))
      ] }),
      e2.imageUrl.trim() && (isHttp(image) ? /* @__PURE__ */ jsx14("img", { src: image, alt: "", className: "mt-3 max-h-72 max-w-full rounded object-contain" }) : /* @__PURE__ */ jsx14("div", { className: "mt-3 flex h-24 items-center justify-center rounded bg-black/30 text-xs text-muted-foreground", children: "image" })),
      (footer || note || e2.timestamp) && /* @__PURE__ */ jsxs14("div", { className: "mt-2 flex items-center gap-2 text-[11px] font-medium text-[#dbdee1]", children: [
        footer && e2.footer.iconUrl.trim() && /* @__PURE__ */ jsx14(Icon, { url: resolveUrl(e2.footer.iconUrl, vars), size: "h-5 w-5" }),
        /* @__PURE__ */ jsxs14("span", { className: "min-w-0 break-words", children: [
          footer && renderInline(e2.footer.text, vars, `ft${e2.id}`, mentions),
          footer && note && " \xB7 ",
          note,
          (footer || note) && e2.timestamp && /* @__PURE__ */ jsx14("span", { className: "mx-1", children: "\u2022" }),
          e2.timestamp && e2.timestampValue ? new Date(e2.timestampValue).toLocaleString() : e2.timestamp && `Today at ${(/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
        ] })
      ] }),
      isEmptyEmbed(e2) && !e2.timestamp && /* @__PURE__ */ jsx14("div", { className: "text-xs text-muted-foreground", children: "Empty embed" })
    ] })
  ] });
}
function EmbedMessage({ model, vars, footnote }) {
  const mentions = useContext4(MentionsCtx);
  const content = model.content ?? "";
  const embeds = model.embeds ?? [];
  const rows = model.components.filter((n2) => n2.type === "action_row");
  return /* @__PURE__ */ jsxs14("div", { className: "space-y-2", children: [
    !content.trim() && embeds.length === 0 && rows.length === 0 && /* @__PURE__ */ jsx14("div", { className: "text-sm text-muted-foreground", children: "Empty message" }),
    content.trim() && /* @__PURE__ */ jsx14("div", { className: "text-sm text-[#dbdee1]", children: /* @__PURE__ */ jsx14(Markdown, { text: content, vars, mentions }) }),
    embeds.map((e2, i2) => /* @__PURE__ */ jsx14(Embed, { embed: e2, vars, footnote: i2 === embeds.length - 1 ? footnote : null }, e2.id)),
    rows.map((row) => /* @__PURE__ */ jsx14(Child, { node: row, vars }, row.id)),
    footnote && embeds.length === 0 && /* @__PURE__ */ jsx14("div", { className: "text-xs text-[#949ba4]", children: renderInline(footnote.replace(/^-# /, ""), vars, "fn") })
  ] });
}
function MessageComponents({ model, variables, mentions, syntax = PERCENT_PLACEHOLDERS }) {
  const vars = previewVars(variables, syntax);
  return /* @__PURE__ */ jsx14(MentionsCtx.Provider, { value: mentions, children: messageFormat(model) === "embeds" ? /* @__PURE__ */ jsx14(EmbedMessage, { model, vars }) : /* @__PURE__ */ jsx14("div", { className: "space-y-2", children: model.components.map((node) => /* @__PURE__ */ jsx14(Root, { node, vars }, node.id)) }) });
}
function DiscordPreview({
  model,
  variables,
  mentions,
  botName,
  botAvatar,
  watermark,
  watermarkPosition,
  sources = [],
  renderBody,
  syntax = PERCENT_PLACEHOLDERS,
  className = ""
}) {
  const vars = previewVars(variables, syntax);
  const markIndex = watermarkPosition === "last-container" ? model.components.map((n2) => n2.type).lastIndexOf("container") : -1;
  return /* @__PURE__ */ jsx14(Sources.Provider, { value: sources, children: /* @__PURE__ */ jsx14(MentionsCtx.Provider, { value: mentions, children: /* @__PURE__ */ jsx14("div", { className: `rounded-lg bg-[#313338] p-4 ${className}`, children: /* @__PURE__ */ jsxs14("div", { className: "flex gap-3", children: [
    botAvatar ? /* @__PURE__ */ jsx14("img", { src: botAvatar, alt: "", className: "h-10 w-10 shrink-0 rounded-full object-cover" }) : /* @__PURE__ */ jsx14("div", { className: "h-10 w-10 shrink-0 rounded-full bg-[#5865f2]" }),
    /* @__PURE__ */ jsxs14("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsxs14("div", { className: "mb-1 flex items-center gap-2", children: [
        /* @__PURE__ */ jsx14("span", { className: "text-sm font-medium text-white", children: botName ?? "\u2026" }),
        /* @__PURE__ */ jsx14("span", { className: "rounded bg-[#5865f2] px-1 text-[10px] font-semibold text-white", children: "APP" }),
        /* @__PURE__ */ jsx14("span", { className: "text-xs text-muted-foreground", children: "Today" })
      ] }),
      renderBody ? renderBody(vars) : messageFormat(model) === "embeds" ? /* @__PURE__ */ jsx14(EmbedMessage, { model, vars, footnote: watermark }) : /* @__PURE__ */ jsxs14("div", { className: "space-y-2", children: [
        model.components.length === 0 ? /* @__PURE__ */ jsx14("div", { className: "text-sm text-muted-foreground", children: "Empty message" }) : model.components.map((node, i2) => /* @__PURE__ */ jsx14(
          Root,
          {
            node,
            vars,
            footnote: watermark && i2 === (markIndex < 0 ? model.components.length - 1 : markIndex) ? watermark : null
          },
          node.id
        )),
        watermark && model.components.length === 0 && /* @__PURE__ */ jsx14("div", { className: "text-xs text-[#949ba4]", children: watermark }),
        remaining(model, sources).filter((s2) => s2.required).map((s2) => /* @__PURE__ */ jsx14(SourceView, { source: s2, node: { type: "slot", source: s2.key, id: s2.key } }, s2.key))
      ] })
    ] })
  ] }) }) }) });
}

// src/VisualEditor.tsx
import { Fragment as Fragment8, jsx as jsx15, jsxs as jsxs15 } from "react/jsx-runtime";
function useVisualHistory(value, change, active, admin = false, automatic = []) {
  const state = useRef7({ current: value, past: [], future: [] });
  const lastGesture = useRef7();
  const h2 = state.current;
  const valid = active && h2.current === value;
  useEffect6(() => {
    if (!valid) {
      h2.current = value;
      h2.past = [];
      h2.future = [];
      lastGesture.current = void 0;
    }
  }, [value, valid]);
  function apply(next, stack, gesture) {
    if (!gesture || gesture !== lastGesture.current) stack.push(value);
    lastGesture.current = gesture;
    if (stack.length > 80) stack.shift();
    h2.current = next;
    change(next);
  }
  return {
    commit(next, gesture) {
      if (state.current !== h2 || h2.current !== value) return;
      h2.future = [];
      if (automatic.length && automatic.every((n2, i2) => next.components.at(i2 - automatic.length) === n2)) {
        next = { ...next, components: next.components.slice(0, -automatic.length) };
      }
      apply(orderPins(next, admin ? void 0 : value), h2.past, gesture);
    },
    undo: valid && h2.past.length ? () => apply(h2.past.pop(), h2.future) : void 0,
    redo: valid && h2.future.length ? () => apply(h2.future.pop(), h2.past) : void 0
  };
}
var desktopWidth = 768;
var mobileWidth = 390;
var icon = "dbx-icon";
var labels = { ...BLOCK_LABELS, text: "Text" };
var isContainer = (n2) => n2.type === "container";
function VisualEditor({
  textOnly,
  preview,
  compact: viewportCompact,
  automatic,
  history,
  issues,
  usage,
  onUpload,
  onUploadFile,
  updateNode,
  deleteNode,
  addRoot,
  addChild,
  moveFor,
  formatSwitch,
  templateView,
  paletteOpen,
  closePalette,
  openPalette
}) {
  const studio = useRef7(null);
  const [width, setWidth] = useState9();
  const compact = width == null ? viewportCompact : width < 880;
  useEffect6(() => {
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
  const extra = free.length ? ["slot"] : [];
  const containers = roots.filter(isContainer);
  const markedContainer = preview.watermarkPosition === "last-container" ? containers.at(-1) : model.components.at(-1);
  const [testing, test] = useState9(false);
  const [selectedDevice, selectDevice] = useState9();
  const [actualSize, setActualSize] = useState9(false);
  const device = selectedDevice ?? ((width == null ? viewportCompact : width < 560) ? "mobile" : "desktop");
  const available = width ?? desktopWidth;
  const previewWidth = device === "mobile" ? Math.min(available, mobileWidth) : desktopWidth;
  const fit = Math.min(1, available / previewWidth);
  function setDevice(next) {
    selectDevice(next);
    if (device !== next) setActualSize(false);
  }
  const [selection, select] = useState9({});
  const [details, setDetails] = useState9(false);
  const [over, setOver] = useState9("");
  const dragging = useRef7(null);
  const inline = useRef7(null);
  const focusNew = useRef7(false);
  const pendingEdit = useRef7(null);
  const parent = containers.find((c2) => c2.children.some((n2) => n2.id === selection.id));
  const selected = (parent?.children ?? roots).find((n2) => n2.id === selection.id);
  const zone = parent?.id ?? "root";
  const move = selected && moveFor(zone, selected.id);
  const source = selected?.type === "slot" ? sources.find((s2) => s2.key === selected.source) : void 0;
  const implicit = selected?.type === "slot" && automatic.includes(selected);
  const back = useRef7(null);
  const revealBlock = useRef7(false);
  const name = (c2) => "Container " + (containers.indexOf(c2) + 1);
  const line = selection.line ?? 0;
  const embeds = useVisualEmbeds({
    model,
    compact,
    variables,
    onUpload,
    inline,
    selection,
    history,
    pick(next, inspect = false, focus = false) {
      select(next);
      setDetails(compact && inspect);
      closePalette();
      focusNew.current = focus;
    }
  });
  const hasSelection = !!(selected || embeds?.title);
  const side = compact && (paletteOpen || details && hasSelection);
  useEffect6(() => {
    if (!compact || !hasSelection) setDetails(false);
  }, [compact, hasSelection]);
  useEffect6(() => {
    if (side) {
      back.current?.focus({ preventScroll: true });
      const nav = back.current?.parentElement;
      const panel = nav?.parentElement;
      if (nav && panel && panel.getBoundingClientRect().top < nav.getBoundingClientRect().top) {
        panel.scrollIntoView({ block: "start" });
      }
    }
  }, [side]);
  const raw = embeds?.text?.value ?? (selected?.type === "text" ? selected.content : selected?.type === "section" ? selected.texts[line] : void 0);
  function pick(n2, sub = {}, added = false) {
    focusNew.current = added && (n2.type === "text" || n2.type === "section");
    select({ id: n2.id, ...sub });
    const structural = added && (n2.type === "container" || n2.type === "separator");
    revealBlock.current = structural;
    setDetails(compact && !structural && n2.type !== "text" && (n2.type !== "section" || !added && sub.line == null));
    closePalette();
  }
  useEffect6(() => {
    if (side || testing) return;
    if (revealBlock.current) {
      revealBlock.current = false;
      const block = studio.current?.querySelector(".dbx-block[data-selected=true], .dbx-buttons [aria-pressed=true], .dbx-embed-line[data-editing=true]");
      block?.scrollIntoView({ block: "nearest" });
      studio.current?.querySelector(".dbx-sheet-toggle")?.focus({ preventScroll: true });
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
  function insert(token) {
    const field = inline.current;
    if (!field || raw == null) return;
    const { start, end } = field.getSelection();
    const next = raw.slice(0, start) + token + raw.slice(end);
    if (next.length > (embeds?.text?.max ?? 4e3)) return;
    setDetails(false);
    if (side) pendingEdit.current = { text: next, caret: start + token.length };
    else field.edit(next, start + token.length);
  }
  function relocate(node, target, before) {
    if (before === node.id || target !== "root" && (isContainer(node) || !containers.some((c2) => c2.id === target))) return;
    function put(list, item) {
      const index = list.findIndex((n2) => n2.id === before);
      list.splice(index < 0 ? list.length : index, 0, item);
    }
    const components = roots.filter((n2) => n2.id !== node.id).map((n2) => {
      if (!isContainer(n2)) return n2;
      const children = n2.children.filter((c2) => c2.id !== node.id);
      if (n2.id === target && !isContainer(node)) put(children, node);
      return { ...n2, children };
    });
    if (target === "root") put(components, node);
    history.commit({ ...model, components });
    select({ id: node.id });
  }
  function dropZone(target, siblings) {
    function destination(event) {
      const node = dragging.current;
      if (!node || isContainer(node) && target !== "root") return;
      event.stopPropagation();
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      const other = siblings.filter((n2) => n2.id !== node.id);
      const rank = pinRank(node);
      const blocks = Array.from(event.currentTarget.children).filter((el) => el.hasAttribute("data-block-id") && el.getAttribute("data-block-id") !== node.id);
      let index = 0;
      for (const sibling of other) {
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
      return { node, before, marker, unchanged: siblings.findIndex((n2) => n2.id === node.id) === index };
    }
    return {
      onDragOver(event) {
        const dest = destination(event);
        if (dest) setOver(dest.unchanged ? "" : dest.marker);
      },
      onDrop(event) {
        const dest = destination(event);
        if (!dest) return;
        dragging.current = null;
        setOver("");
        if (!dest.unchanged) relocate(dest.node, target, dest.before);
      }
    };
  }
  function body(n2) {
    return /* @__PURE__ */ jsx15(
      BlockBody,
      {
        node: n2,
        variables,
        onUpload,
        onUploadFile,
        onChange: (next) => updateNode(n2.id, next),
        inlineSection: true
      }
    );
  }
  function inspector(n2) {
    if (n2.type === "container") return /* @__PURE__ */ jsx15(ContainerProps, { node: n2, onChange: (next, gesture) => history.commit({ ...model, components: roots.map((root) => root.id === n2.id ? next : root) }, gesture) });
    if (n2.type === "collapsible") return /* @__PURE__ */ jsx15(
      CollapsibleBody,
      {
        node: n2,
        variables,
        onUpload,
        onUploadFile,
        active: selection.item,
        inline: !compact,
        onSelect: (item) => select({ id: n2.id, item }),
        onChange: (next) => updateNode(n2.id, next)
      }
    );
    if (n2.type === "slot") return /* @__PURE__ */ jsx15(
      SlotSettings,
      {
        node: n2,
        allowed: sources.filter((s2) => s2.key === n2.source || !source?.required && free.includes(s2)),
        change: (next) => updateNode(n2.id, next)
      }
    );
    if (n2.type === "text") return /* @__PURE__ */ jsx15("p", { className: "text-muted-foreground", children: "Write directly in the message." });
    if (n2.type !== "action_row") return body(n2);
    const button = n2.buttons.find((b2) => b2.id === selection.button) ?? n2.buttons[0];
    if (!button) return body(n2);
    return /* @__PURE__ */ jsxs15(Fragment8, { children: [
      /* @__PURE__ */ jsx15(
        ButtonEditor,
        {
          button,
          variables,
          onChange: (next) => updateNode(n2.id, { ...n2, buttons: n2.buttons.map((b2) => b2 === button ? next : b2) })
        },
        button.id
      ),
      n2.buttons.length > 1 && /* @__PURE__ */ jsx15(
        "button",
        {
          className: "text-xs text-red-400",
          type: "button",
          onClick: () => updateNode(n2.id, { ...n2, buttons: n2.buttons.filter((b2) => b2 !== button) }),
          children: "Remove button"
        }
      )
    ] });
  }
  function write(n2, index = 0) {
    return /* @__PURE__ */ jsx15(
      "div",
      {
        onFocus: () => pick(n2, { line: index }),
        onClick: () => {
          if (selected !== n2 || line !== index) pick(n2, { line: index });
        },
        children: /* @__PURE__ */ jsx15(
          MarkdownField,
          {
            inline: true,
            label: n2.type === "text" ? "Edit Text display" : "Edit section line " + (index + 1),
            value: n2.type === "text" ? n2.content : n2.texts[index],
            variables,
            inputRef: n2 === selected && line === index ? inline : void 0,
            onChange: (content2) => updateNode(n2.id, n2.type === "text" ? { ...n2, content: content2 } : { ...n2, texts: n2.texts.map((t2, i2) => index === i2 ? content2 : t2) }),
            placeholder: "Write a message\u2026"
          }
        )
      },
      index
    );
  }
  function content(n2, vars) {
    if (n2.type === "collapsible") return /* @__PURE__ */ jsx15(
      FoldView,
      {
        node: n2,
        vars,
        active: selected === n2 ? selection.item ?? n2.items[0]?.id : void 0,
        pick: (item) => pick(n2, { item: item.id }),
        text: compact ? void 0 : (item, child) => /* @__PURE__ */ jsx15("div", { onFocus: () => pick(n2, { item: item.id }), children: /* @__PURE__ */ jsx15(
          MarkdownField,
          {
            inline: true,
            label: "Edit item text",
            value: child.content,
            variables,
            placeholder: "Content shown when expanded\u2026",
            onChange: (content2) => updateNode(n2.id, { ...n2, items: n2.items.map((it) => it === item ? { ...it, children: it.children.map((c2) => c2 === child ? { ...child, content: content2 } : c2) } : it) })
          }
        ) })
      }
    );
    if (n2.type === "text") return write(n2);
    if (n2.type === "section") return /* @__PURE__ */ jsxs15("div", { className: "flex items-start gap-3", children: [
      /* @__PURE__ */ jsx15("div", { className: "min-w-0 flex-1 space-y-2", children: n2.texts.map((_2, i2) => write(n2, i2)) }),
      /* @__PURE__ */ jsx15("button", { type: "button", "aria-label": "Section accessory", onClick: () => pick(n2), children: n2.accessory.kind === "button" ? /* @__PURE__ */ jsx15(PreviewButton, { b: n2.accessory.button, interactive: false }) : /* @__PURE__ */ jsx15(Accessory, { a: n2.accessory, vars }) })
    ] });
    if (n2.type === "action_row" && n2.select) return /* @__PURE__ */ jsx15("button", { type: "button", className: "w-full text-left", onClick: () => pick(n2), children: /* @__PURE__ */ jsx15(Child, { node: n2, vars }) });
    if (n2.type === "action_row") return /* @__PURE__ */ jsxs15("div", { className: "dbx-buttons", children: [
      n2.buttons.map((b2) => /* @__PURE__ */ jsx15(
        "button",
        {
          type: "button",
          onClick: () => pick(n2, { button: b2.id }),
          "aria-pressed": n2 === selected && (n2.buttons.find((x2) => x2.id === selection.button) ?? n2.buttons[0]) === b2,
          children: /* @__PURE__ */ jsx15(PreviewButton, { b: b2.label || b2.emoji ? b2 : { ...b2, label: "Button" }, interactive: false })
        },
        b2.id
      )),
      n2.buttons.length < LIMITS.actionRowButtons && /* @__PURE__ */ jsx15(
        "button",
        {
          type: "button",
          title: "Add button",
          className: "dbx-plus",
          onClick: () => {
            const b2 = makeButton(actionEditor === null ? "link" : "primary");
            updateNode(n2.id, { ...n2, buttons: [...n2.buttons, b2] });
            pick(n2, { button: b2.id });
          },
          children: /* @__PURE__ */ jsx15(Plus4, { size: 16 })
        }
      )
    ] });
    const label = n2.type === "slot" ? sources.find((s2) => s2.key === n2.source)?.label : void 0;
    return /* @__PURE__ */ jsx15(
      "div",
      {
        role: "button",
        tabIndex: 0,
        "aria-label": "Edit " + (label ?? labels[n2.type]),
        className: "cursor-pointer break-words py-1 text-sm text-[#dbdee1]",
        onClick: () => pick(n2),
        onKeyDown: (e2) => {
          if (e2.key === "Enter" || e2.key === " ") {
            e2.preventDefault();
            pick(n2);
          }
        },
        children: n2.type === "slot" ? /* @__PURE__ */ jsx15(SourceView, { node: n2, editing: true }) : /* @__PURE__ */ jsx15(Child, { node: n2, vars })
      }
    );
  }
  function canvas(vars) {
    const mark = watermark && /* @__PURE__ */ jsxs15("div", { className: "dbx-mark", children: [
      /* @__PURE__ */ jsx15("div", { className: "min-w-0 flex-1", children: renderInline(watermark.replace(/^-# /, ""), vars, "fn") }),
      /* @__PURE__ */ jsx15(LockKeyhole2, { size: 13, "aria-label": "Locked" })
    ] });
    function block(n2) {
      const box = isContainer(n2);
      const edge = over === "before:" + n2.id ? "before" : over === "after:" + n2.id ? "after" : void 0;
      const admin = templateView && !templateView.server;
      if (pinOf(n2) && !admin && (n2.type === "slot" || n2.type === "text")) {
        return /* @__PURE__ */ jsxs15("div", { "data-block-id": n2.id, "data-insert": edge, className: "dbx-locked flex items-center gap-2 py-1 text-sm text-[#dbdee1]", children: [
          /* @__PURE__ */ jsx15("div", { className: "min-w-0 flex-1", children: /* @__PURE__ */ jsx15(Child, { node: n2, vars }) }),
          /* @__PURE__ */ jsx15(LockKeyhole2, { size: 13, "aria-label": "Locked" })
        ] }, n2.id);
      }
      const drag = {
        draggable: true,
        onDragStart(e2) {
          e2.stopPropagation();
          dragging.current = n2;
          e2.dataTransfer.effectAllowed = "move";
          e2.dataTransfer.setData("application/x-dbx-block", n2.id);
          e2.dataTransfer.setDragImage(e2.currentTarget.closest(".dbx-block"), 12, 12);
        },
        onDragEnd() {
          dragging.current = null;
          setOver("");
        }
      };
      return /* @__PURE__ */ jsxs15(
        "div",
        {
          "data-block-id": n2.id,
          "data-insert": edge,
          ...!compact && n2.type === "slot" ? drag : {},
          className: "dbx-block" + (box ? " dbx-box" : ""),
          onClick: box ? (e2) => {
            const hit = e2.target;
            if (hit.closest(".dbx-block") === e2.currentTarget && !hit.closest("button, a, .dbx-locked")) pick(n2);
          } : void 0,
          "data-selected": n2 === selected && n2.type !== "action_row",
          children: [
            pinOf(n2) && /* @__PURE__ */ jsx15(LockKeyhole2, { size: 13, "aria-label": "Locked", className: "float-right" }),
            !compact && /* @__PURE__ */ jsx15(
              "button",
              {
                type: "button",
                title: "Move " + labels[n2.type],
                ...drag,
                className: "dbx-grip",
                onClick: () => pick(n2),
                children: /* @__PURE__ */ jsx15(GripVertical3, { size: 14 })
              }
            ),
            box ? /* @__PURE__ */ jsxs15(
              "div",
              {
                className: "dbx-container",
                ...dropZone(n2.id, n2.children),
                "data-over": over === "empty:" + n2.id,
                style: { borderLeft: n2.accentColor != null ? "4px solid " + hexOf(n2.accentColor) : void 0 },
                children: [
                  /* @__PURE__ */ jsxs15("button", { type: "button", className: "dbx-handle", onClick: () => pick(n2), children: [
                    /* @__PURE__ */ jsx15(Box2, { size: 13 }),
                    name(n2)
                  ] }),
                  n2.children.map(block),
                  n2 === markedContainer && mark,
                  /* @__PURE__ */ jsx15("div", { className: "dbx-add-in", children: /* @__PURE__ */ jsx15(AddComponentBar, { kinds: [...CHILD_BLOCK_KINDS, ...extra], onAdd: (k) => pick(addChild(n2.id, k), {}, true) }) })
                ]
              }
            ) : content(n2, vars)
          ]
        },
        n2.id
      );
    }
    if (embeds) return /* @__PURE__ */ jsxs15("div", { className: "dbx-root", children: [
      embeds.canvas(mark),
      /* @__PURE__ */ jsx15("div", { className: "dbx-root", ...dropZone("root", roots), children: model.components.map(block) })
    ] });
    return /* @__PURE__ */ jsxs15("div", { className: "dbx-root", ...dropZone("root", roots), children: [
      model.components.map((n2) => block(n2)),
      markedContainer?.type !== "container" && mark,
      automatic.map((n2) => block(n2)),
      /* @__PURE__ */ jsxs15("div", { className: "dbx-outside", "data-over": over === "empty:root", children: [
        /* @__PURE__ */ jsxs15("span", { className: "dbx-handle", children: [
          /* @__PURE__ */ jsx15(Layers3, { size: 13 }),
          " Outside"
        ] }),
        /* @__PURE__ */ jsxs15("button", { type: "button", onClick: () => pick(addRoot("text"), {}, true), children: [
          /* @__PURE__ */ jsx15(Plus4, { size: 15 }),
          " Drop here or add text outside"
        ] })
      ] })
    ] });
  }
  function switchMode(server) {
    if (templateView && templateView.server !== server) {
      select({});
      templateView.switchTo(server);
    }
    closePalette();
    setDetails(false);
    setActualSize(false);
    test(false);
  }
  const variableButton = raw != null && !!variables?.length && /* @__PURE__ */ jsxs15(
    "button",
    {
      type: "button",
      onMouseDown: (e2) => e2.preventDefault(),
      onClick: paletteOpen ? closePalette : openPalette,
      className: "dbx-link",
      children: [
        /* @__PURE__ */ jsx15(Percent2, { size: 14 }),
        " Variables"
      ]
    }
  );
  const title = embeds?.title ?? (selected?.type === "action_row" ? selected.select ? "Dropdown" : (selected.buttons.find((b2) => b2.id === selection.button) ?? selected.buttons[0])?.label || "Button" : source?.label ?? (selected && labels[selected.type]));
  return /* @__PURE__ */ jsxs15("div", { className: "dbx-studio", ref: studio, "data-compact": compact, children: [
    /* @__PURE__ */ jsxs15("div", { className: "dbx-tools", children: [
      formatSwitch,
      /* @__PURE__ */ jsxs15("div", { className: "dbx-modes", children: [
        /* @__PURE__ */ jsx15("button", { type: "button", "aria-pressed": !testing && !templateView?.server, onClick: () => switchMode(false), children: templateView ? /* @__PURE__ */ jsxs15(Fragment8, { children: [
          /* @__PURE__ */ jsx15(ShieldCheck, {}),
          " Template"
        ] }) : /* @__PURE__ */ jsxs15(Fragment8, { children: [
          /* @__PURE__ */ jsx15(SlidersHorizontal2, {}),
          " Edit"
        ] }) }),
        templateView && /* @__PURE__ */ jsxs15("button", { type: "button", "aria-pressed": !testing && templateView.server, onClick: () => switchMode(true), children: [
          /* @__PURE__ */ jsx15(Server, {}),
          " Server"
        ] }),
        /* @__PURE__ */ jsxs15("button", { type: "button", "aria-pressed": testing, onClick: () => {
          closePalette();
          setDetails(false);
          test(true);
        }, children: [
          /* @__PURE__ */ jsx15(Play, {}),
          " Preview"
        ] })
      ] }),
      !testing ? /* @__PURE__ */ jsxs15("div", { className: "ml-auto flex items-center gap-1", children: [
        /* @__PURE__ */ jsx15("button", { type: "button", className: icon, title: "Undo", disabled: !history.undo, onClick: history.undo, children: /* @__PURE__ */ jsx15(Undo2, { size: 16 }) }),
        /* @__PURE__ */ jsx15("button", { type: "button", className: icon, title: "Redo", disabled: !history.redo, onClick: history.redo, children: /* @__PURE__ */ jsx15(Redo2, { size: 16 }) })
      ] }) : /* @__PURE__ */ jsxs15("div", { className: "dbx-modes ml-auto", children: [
        /* @__PURE__ */ jsx15("button", { type: "button", "aria-pressed": device === "desktop", onClick: () => setDevice("desktop"), children: "PC" }),
        /* @__PURE__ */ jsx15("button", { type: "button", "aria-pressed": device === "mobile", onClick: () => setDevice("mobile"), children: "Mobile" })
      ] })
    ] }),
    !testing ? /* @__PURE__ */ jsxs15("div", { className: "dbx-workspace", children: [
      /* @__PURE__ */ jsxs15("div", { className: "min-w-0", hidden: side, children: [
        /* @__PURE__ */ jsxs15("div", { className: "dbx-caption", children: [
          /* @__PURE__ */ jsx15("span", { children: templateView?.server ? "Server version" : "Message" }),
          /* @__PURE__ */ jsxs15("span", { className: "font-normal normal-case", children: [
            textOnly ? model.content?.length ?? 0 : usage.used,
            " / ",
            textOnly ? LIMITS.contentChars : usage.max,
            " ",
            usage.unit
          ] })
        ] }),
        /* @__PURE__ */ jsx15(DiscordPreview, { ...preview, className: "dbx-chat", renderBody: canvas }),
        textOnly ? null : embeds ? embeds.addBar(() => pick(addRoot("action_row"), {}, true)) : /* @__PURE__ */ jsx15("div", { className: "dbx-add", children: /* @__PURE__ */ jsx15(AddComponentCards, { kinds: [...ROOT_BLOCK_KINDS, ...extra], onAdd: (k) => pick(addRoot(k), {}, true) }) })
      ] }),
      /* @__PURE__ */ jsxs15("div", { className: "dbx-side", hidden: compact && !side, children: [
        compact ? /* @__PURE__ */ jsxs15("div", { className: "dbx-settings-nav", children: [
          /* @__PURE__ */ jsxs15("button", { type: "button", ref: back, "aria-label": "Back to message", onClick: () => {
            revealBlock.current = true;
            setDetails(false);
            closePalette();
          }, children: [
            /* @__PURE__ */ jsx15(ArrowLeft, { size: 18, "aria-hidden": true }),
            " Back to message"
          ] }),
          /* @__PURE__ */ jsx15("span", { children: "Settings" })
        ] }) : /* @__PURE__ */ jsx15("div", { className: "dbx-caption", children: "Settings" }),
        paletteOpen && /* @__PURE__ */ jsx15(VariablePalette, { variables: variables ?? [], onClose: closePalette, onInsert: raw != null ? insert : void 0 }),
        embeds?.title ? embeds.inspector(variableButton) : selected && move ? /* @__PURE__ */ jsxs15("div", { className: "dbx-inspector", children: [
          /* @__PURE__ */ jsxs15("div", { className: "dbx-path", children: [
            parent ? /* @__PURE__ */ jsx15("button", { type: "button", onClick: () => pick(parent), children: name(parent) }) : "Message",
            /* @__PURE__ */ jsx15(ChevronRight3, { size: 13 }),
            labels[selected.type]
          ] }),
          /* @__PURE__ */ jsxs15("div", { className: "dbx-heading", children: [
            /* @__PURE__ */ jsx15("strong", { children: title }),
            /* @__PURE__ */ jsx15("button", { type: "button", className: icon, title: "Move up", disabled: !move.canUp, onClick: move.up, children: /* @__PURE__ */ jsx15(ArrowUp4, { size: 16 }) }),
            /* @__PURE__ */ jsx15("button", { type: "button", className: icon, title: "Move down", disabled: !move.canDown, onClick: move.down, children: /* @__PURE__ */ jsx15(ArrowDown4, { size: 16 }) })
          ] }),
          variableButton,
          inspector(selected),
          selected.type !== "container" && containers.length > 0 && /* @__PURE__ */ jsxs15("label", { className: "dbx-position", children: [
            "Position",
            /* @__PURE__ */ jsxs15("span", { children: [
              /* @__PURE__ */ jsxs15("select", { value: zone, onChange: (e2) => relocate(selected, e2.target.value), children: [
                /* @__PURE__ */ jsx15("option", { value: "root", children: "Outside containers" }),
                containers.map((c2) => /* @__PURE__ */ jsx15("option", { value: c2.id, children: name(c2) }, c2.id))
              ] }),
              /* @__PURE__ */ jsx15(ChevronDown4, { size: 16 })
            ] })
          ] }),
          templateView && !templateView.server && (selected.type === "text" || selected.type === "slot") && (templateView.allowPins || raw?.includes(templateView.footerToken ?? "%branding%")) && /* @__PURE__ */ jsxs15("div", { className: "dbx-rights", children: [
            /* @__PURE__ */ jsxs15("div", { children: [
              /* @__PURE__ */ jsx15(ShieldCheck, { size: 16 }),
              " Server permissions"
            ] }),
            templateView.allowPins && /* @__PURE__ */ jsxs15(
              "select",
              {
                "aria-label": "Server permissions",
                value: selected.pin ?? "",
                onChange: (e2) => updateNode(selected.id, { ...selected, pin: e2.target.value || void 0 }),
                children: [
                  /* @__PURE__ */ jsx15("option", { value: "", children: "Editable" }),
                  /* @__PURE__ */ jsx15("option", { value: "top", children: "Locked at the top" }),
                  /* @__PURE__ */ jsx15("option", { value: "bottom", children: "Locked at the bottom" })
                ]
              }
            ),
            templateView.footerToken && raw?.includes(templateView.footerToken) ? "The platform always controls the branding line." : selected.pin ? "Servers keep this block at the chosen edge." : "Server managers can edit this block."
          ] }),
          !implicit && /* @__PURE__ */ jsx15(
            "button",
            {
              type: "button",
              className: source?.required ? "dbx-link" : "dbx-remove",
              onClick: () => {
                deleteNode(selected.id);
                select({});
                setDetails(false);
                closePalette();
              },
              children: source?.required ? /* @__PURE__ */ jsxs15(Fragment8, { children: [
                /* @__PURE__ */ jsx15(Undo2, { size: 14 }),
                " Reset placement and style"
              ] }) : /* @__PURE__ */ jsxs15(Fragment8, { children: [
                /* @__PURE__ */ jsx15(Trash25, { size: 14 }),
                " Remove ",
                labels[selected.type]
              ] })
            }
          )
        ] }, selected.id) : /* @__PURE__ */ jsx15("div", { className: "dbx-inspector text-muted-foreground", children: "Select a block to edit it. Write directly in the message." })
      ] }),
      compact && hasSelection && !side && /* @__PURE__ */ jsxs15("button", { type: "button", className: "dbx-sheet-toggle", onClick: () => setDetails(true), children: [
        /* @__PURE__ */ jsx15(SlidersHorizontal2, { size: 16 }),
        " ",
        /* @__PURE__ */ jsxs15("span", { children: [
          selected?.type === "container" ? name(selected) : title,
          " \xB7 Settings"
        ] }),
        " ",
        /* @__PURE__ */ jsx15(ChevronRight3, { size: 16 })
      ] })
    ] }) : /* @__PURE__ */ jsxs15("div", { className: "dbx-device", style: { maxWidth: previewWidth }, children: [
      available < desktopWidth && /* @__PURE__ */ jsxs15("div", { className: "dbx-device-size", children: [
        /* @__PURE__ */ jsxs15("span", { children: [
          device === "mobile" ? /* @__PURE__ */ jsx15(Smartphone, { size: 14 }) : /* @__PURE__ */ jsx15(Monitor, { size: 14 }),
          " ",
          Math.round(previewWidth),
          " px"
        ] }),
        fit < 1 && /* @__PURE__ */ jsxs15(
          "button",
          {
            type: "button",
            "aria-label": actualSize ? "Fit preview to width" : "View at actual size",
            title: actualSize ? "Fit preview to width" : "View at actual size",
            onClick: () => setActualSize(!actualSize),
            children: [
              actualSize ? /* @__PURE__ */ jsx15(ZoomOut, { size: 15 }) : /* @__PURE__ */ jsx15(ZoomIn, { size: 15 }),
              " ",
              actualSize ? 100 : Math.round(fit * 100),
              "%"
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsx15("div", { className: "dbx-device-scroll", tabIndex: actualSize && fit < 1 ? 0 : void 0, children: /* @__PURE__ */ jsx15("div", { className: "dbx-test", style: { width: previewWidth, zoom: actualSize ? 1 : fit }, onClickCapture: (e2) => {
        if (!e2.target.closest(".dbx-fold summary, .dbx-source summary")) {
          e2.preventDefault();
          e2.stopPropagation();
        }
      }, children: /* @__PURE__ */ jsx15(DiscordPreview, { ...preview }) }) }),
      /* @__PURE__ */ jsx15("p", { className: "mt-2 text-xs text-muted-foreground", children: "Discord may show the message slightly differently on some devices." })
    ] }),
    issues.map((issue, i2) => /* @__PURE__ */ jsxs15("p", { className: issue.level === "error" ? "text-xs text-red-400" : "text-xs text-amber-400", children: [
      issue.path,
      ": ",
      issue.message
    ] }, i2))
  ] });
}

// src/EmbedEditor.tsx
import { useState as useState10 } from "react";
import { PanelLeft, Plus as Plus5, TextCursorInput } from "lucide-react";
import { jsx as jsx16, jsxs as jsxs16 } from "react/jsx-runtime";
var EMBEDS_ZONE = "embeds";
var ROWS_ZONE = "rows";
function summarizeEmbed(e2) {
  const line = (e2.title || e2.description.split("\n")[0] || e2.author.name || e2.footer.text).slice(0, 40);
  return line || (e2.imageUrl || e2.thumbnailUrl ? "image" : "(empty)");
}
function Group({ title, children }) {
  return /* @__PURE__ */ jsxs16("div", { className: "space-y-2 rounded-md border border-border/60 bg-muted/20 p-2", children: [
    /* @__PURE__ */ jsx16(FieldLabel, { children: title }),
    children
  ] });
}
function FieldBody({ field, onChange, variables }) {
  const set = (patch) => onChange({ ...field, ...patch });
  return /* @__PURE__ */ jsxs16("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsx16(TextField, { label: "Name", value: field.name, onChange: (name) => set({ name }), max: LIMITS.embedFieldNameChars }),
    /* @__PURE__ */ jsx16(MarkdownField, { label: "Value", value: field.value, onChange: (value) => set({ value }), variables, rows: 2, max: LIMITS.embedFieldValueChars }),
    /* @__PURE__ */ jsx16(SwitchRow, { label: "Inline (side by side)", checked: field.inline, onChange: (inline) => set({ inline }) })
  ] });
}
function EmbedBody({
  embed,
  onChange,
  variables,
  onUpload,
  compact,
  dragFor,
  collapsed,
  toggle
}) {
  const set = (patch) => onChange({ ...embed, ...patch });
  const setFields = (fields) => set({ fields });
  const zone = `fields:${embed.id}`;
  const fieldDrag = (id) => dragFor(zone, id, (fromId, toId, pos) => setFields(reorderList(embed.fields, fromId, toId, pos)));
  return /* @__PURE__ */ jsxs16("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsx16(ColorField, { label: "Color", value: embed.color, onChange: (color) => set({ color }) }),
    /* @__PURE__ */ jsxs16(Group, { title: "Author", children: [
      /* @__PURE__ */ jsxs16("div", { className: "grid grid-cols-1 gap-2 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsx16(TextField, { label: "Name", value: embed.author.name, onChange: (name) => set({ author: { ...embed.author, name } }), max: LIMITS.embedAuthorNameChars }),
        /* @__PURE__ */ jsx16(TextField, { label: "Link", value: embed.author.url, onChange: (url) => set({ author: { ...embed.author, url } }), placeholder: "https://example.com" })
      ] }),
      /* @__PURE__ */ jsx16(ImageField, { label: "Icon", value: embed.author.iconUrl, onUpload, onChange: (iconUrl) => set({ author: { ...embed.author, iconUrl } }) })
    ] }),
    /* @__PURE__ */ jsxs16("div", { className: "grid grid-cols-1 gap-2 sm:grid-cols-2", children: [
      /* @__PURE__ */ jsx16(TextField, { label: "Title", value: embed.title, onChange: (title) => set({ title }), max: LIMITS.embedTitleChars }),
      /* @__PURE__ */ jsx16(TextField, { label: "Title link", value: embed.url, onChange: (url) => set({ url }), placeholder: "https://example.com" })
    ] }),
    /* @__PURE__ */ jsx16(MarkdownField, { label: "Description", value: embed.description, onChange: (description) => set({ description }), variables, rows: 4, max: LIMITS.embedDescriptionChars }),
    /* @__PURE__ */ jsxs16("div", { className: "space-y-1.5", children: [
      /* @__PURE__ */ jsxs16(FieldLabel, { children: [
        "Fields ",
        /* @__PURE__ */ jsxs16("span", { className: "ml-1 font-normal normal-case text-muted-foreground/60", children: [
          "\xB7 ",
          embed.fields.length,
          "/",
          LIMITS.embedFields
        ] })
      ] }),
      embed.fields.length > 0 && /* @__PURE__ */ jsx16("div", { className: "divide-y divide-border/40 rounded-md border border-border/50", children: embed.fields.map((f2) => /* @__PURE__ */ jsx16(
        BlockCard,
        {
          icon: TextCursorInput,
          title: "Field",
          summary: f2.name.slice(0, 40) || "(empty)",
          collapsed: collapsed.has(f2.id),
          onToggle: () => toggle(f2.id),
          onDelete: () => setFields(embed.fields.filter((x2) => x2.id !== f2.id)),
          drag: fieldDrag(f2.id),
          move: movePropsIn(embed.fields, f2.id, setFields),
          compact,
          children: /* @__PURE__ */ jsx16(FieldBody, { field: f2, variables, onChange: (next) => setFields(embed.fields.map((x2) => x2.id === f2.id ? next : x2)) })
        },
        f2.id
      )) }),
      embed.fields.length < LIMITS.embedFields && /* @__PURE__ */ jsxs16(Button, { variant: "outline", size: "sm", onClick: () => setFields([...embed.fields, makeEmbedField()]), children: [
        /* @__PURE__ */ jsx16(Plus5, { className: "mr-1 h-3 w-3" }),
        " Add field"
      ] })
    ] }),
    /* @__PURE__ */ jsxs16("div", { className: "grid grid-cols-1 gap-2 sm:grid-cols-2", children: [
      /* @__PURE__ */ jsx16(ImageField, { label: "Image", value: embed.imageUrl, onUpload, onChange: (imageUrl) => set({ imageUrl }) }),
      /* @__PURE__ */ jsx16(ImageField, { label: "Thumbnail", value: embed.thumbnailUrl, onUpload, onChange: (thumbnailUrl) => set({ thumbnailUrl }) })
    ] }),
    /* @__PURE__ */ jsxs16(Group, { title: "Footer", children: [
      /* @__PURE__ */ jsx16(TextField, { label: "Text", value: embed.footer.text, onChange: (text) => set({ footer: { ...embed.footer, text } }), max: LIMITS.embedFooterChars }),
      /* @__PURE__ */ jsx16(ImageField, { label: "Icon", value: embed.footer.iconUrl, onUpload, onChange: (iconUrl) => set({ footer: { ...embed.footer, iconUrl } }) })
    ] }),
    /* @__PURE__ */ jsx16(SwitchRow, { label: "Show the time it was sent", checked: embed.timestamp, onChange: (timestamp) => set({ timestamp }) })
  ] });
}
function EmbedEditor({
  model,
  onChange,
  variables,
  onUploadImage,
  compact
}) {
  const [collapsed, setCollapsed] = useState10(/* @__PURE__ */ new Set());
  const dragFor = useDragReorder();
  const content = model.content ?? "";
  const embeds = model.embeds ?? [];
  const rows = model.components.filter((n2) => n2.type === "action_row");
  const emit = (patch) => onChange({ format: "embeds", content: patch.content ?? content, embeds: patch.embeds ?? embeds, components: patch.rows ?? rows });
  const setEmbeds = (next) => emit({ embeds: next });
  const setRows = (next) => emit({ rows: next });
  const toggle = (id) => setCollapsed((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });
  const canAddEmbed = embeds.length < LIMITS.embeds;
  const canAddRow = rows.length < LIMITS.actionRows;
  return /* @__PURE__ */ jsxs16("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsx16("div", { className: "rounded-lg border border-border/60 bg-card px-3 py-2.5", children: /* @__PURE__ */ jsx16(
      MarkdownField,
      {
        label: "Message text",
        value: content,
        onChange: (c2) => emit({ content: c2 }),
        variables,
        rows: 2,
        max: LIMITS.contentChars,
        placeholder: "Shown above the embeds"
      }
    ) }),
    /* @__PURE__ */ jsxs16("div", { className: "divide-y divide-border/40 overflow-hidden rounded-lg border border-border/60 bg-card", children: [
      embeds.map((e2) => /* @__PURE__ */ jsx16(
        BlockCard,
        {
          icon: PanelLeft,
          title: "Embed",
          summary: summarizeEmbed(e2),
          accentDot: hexOf(e2.color),
          accentBorder: hexOf(e2.color),
          collapsed: collapsed.has(e2.id),
          onToggle: () => toggle(e2.id),
          onDelete: () => setEmbeds(embeds.filter((x2) => x2.id !== e2.id)),
          drag: dragFor(EMBEDS_ZONE, e2.id, (fromId, toId, pos) => setEmbeds(reorderList(embeds, fromId, toId, pos))),
          move: movePropsIn(embeds, e2.id, setEmbeds),
          compact,
          children: /* @__PURE__ */ jsx16(
            EmbedBody,
            {
              embed: e2,
              onChange: (next) => setEmbeds(embeds.map((x2) => x2.id === e2.id ? next : x2)),
              variables,
              onUpload: onUploadImage,
              compact,
              dragFor,
              collapsed,
              toggle
            }
          )
        },
        e2.id
      )),
      rows.map((row) => /* @__PURE__ */ jsx16(
        BlockCard,
        {
          icon: BLOCK_ICONS.action_row,
          title: BLOCK_LABELS.action_row,
          summary: `${row.buttons.length} button${row.buttons.length !== 1 ? "s" : ""}`,
          collapsed: collapsed.has(row.id),
          onToggle: () => toggle(row.id),
          onDelete: () => setRows(rows.filter((x2) => x2.id !== row.id)),
          drag: dragFor(ROWS_ZONE, row.id, (fromId, toId, pos) => setRows(reorderList(rows, fromId, toId, pos))),
          move: movePropsIn(rows, row.id, setRows),
          compact,
          children: /* @__PURE__ */ jsx16(BlockBody, { node: row, variables, onChange: (next) => setRows(rows.map((x2) => x2.id === row.id ? next : x2)) })
        },
        row.id
      )),
      embeds.length === 0 && rows.length === 0 && /* @__PURE__ */ jsx16("p", { className: "px-4 py-6 text-center text-sm text-muted-foreground", children: "No embeds yet. Add one below." })
    ] }),
    (canAddEmbed || canAddRow) && /* @__PURE__ */ jsxs16(AddRow, { children: [
      canAddEmbed && /* @__PURE__ */ jsx16(AddPill, { icon: PanelLeft, label: "Embed", title: "A box with a color bar, text, fields and images.", onClick: () => setEmbeds([...embeds, makeEmbed()]) }),
      canAddRow && /* @__PURE__ */ jsx16(AddPill, { icon: BLOCK_ICONS.action_row, label: BLOCK_LABELS.action_row, title: BLOCK_DESCRIPTIONS.action_row, onClick: () => setRows([...rows, makeActionRow()]) })
    ] })
  ] });
}

// src/useCompact.ts
import { useEffect as useEffect7, useState as useState11 } from "react";
function useMediaQuery(query) {
  const [matches, setMatches] = useState11(
    () => typeof window === "undefined" ? false : window.matchMedia(query).matches
  );
  useEffect7(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}
function useIsCompact() {
  return useMediaQuery("(max-width: 1023px)");
}
function scrollParent(el) {
  for (let p2 = el.parentElement; p2 && p2 !== document.body; p2 = p2.parentElement) {
    const { overflowY } = getComputedStyle(p2);
    if (overflowY === "auto" || overflowY === "scroll") return p2;
  }
  return null;
}
function useVisibleHeight(ref, enabled, inset = 32) {
  const [height, setHeight] = useState11(null);
  useEffect7(() => {
    const el = ref.current;
    if (!enabled || !el) {
      setHeight(null);
      return;
    }
    const scroller = scrollParent(el);
    const measure = () => setHeight(Math.max(240, (scroller?.clientHeight ?? window.innerHeight) - inset));
    measure();
    const ro = scroller ? new ResizeObserver(measure) : null;
    ro?.observe(scroller);
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ref, enabled, inset]);
  return height;
}

// src/DiscordMessageBuilder.tsx
import { Fragment as Fragment9, jsx as jsx17, jsxs as jsxs17 } from "react/jsx-runtime";
var ROOT_ZONE = "root";
var FORMAT_OPTIONS = [
  { value: "embeds", label: "Embeds" },
  { value: "components", label: "Components" }
];
function blankMessage(format) {
  return format === "embeds" ? emptyEmbedMessage() : startingMessage();
}
function isBlankMessage(model) {
  if (messageFormat(model) === "embeds") {
    return !(model.content ?? "").trim() && model.components.length === 0 && (model.embeds ?? []).every(isEmptyEmbed);
  }
  const blankNode = (n2) => n2.type === "text" ? !n2.content.trim() : n2.type === "container" ? n2.children.every(blankNode) : false;
  return model.components.every(blankNode);
}
function summarize(node) {
  switch (node.type) {
    case "container":
      return `${node.children.length} block${node.children.length !== 1 ? "s" : ""}`;
    case "collapsible":
      return node.items.map((item) => item.label).join(" \xB7 ").slice(0, 60);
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
var DEFAULT_FORMATS = ["components"];
function DiscordMessageBuilder({ value: incoming, onChange, editor = "classic", sources = [], templateView, formats = DEFAULT_FORMATS, variables, syntax = PERCENT_PLACEHOLDERS, sampleOverrides, onUploadImage, onUploadFile, botName, botAvatar, watermark, watermarkPosition, integrations, className = "" }) {
  const textOnly = formats[0] === "text";
  const offered = formats[0] === "text" ? ["embeds"] : formats.length > 0 ? formats : DEFAULT_FORMATS;
  const stored = useMemo3(
    () => {
      if (textOnly && (messageFormat(incoming) !== "embeds" || incoming.embeds?.length) && isBlankMessage(incoming)) return { format: "embeds", content: "", embeds: [], components: [] };
      return offered.includes(messageFormat(incoming)) || !isBlankMessage(incoming) ? incoming : blankMessage(offered[0]);
    },
    [incoming, offered.join(), textOnly]
  );
  const format = messageFormat(stored);
  const visual = editor === "visual" || textOnly;
  const automatic = visual && format === "components" ? remaining(stored, sources).filter((s2) => s2.required).map((s2) => ({
    type: "slot",
    id: "automatic:" + s2.key,
    source: s2.key,
    layout: "auto",
    visible: 3
  })) : [];
  const value = automatic.length ? { ...stored, components: [...stored.components, ...automatic] } : stored;
  const stash = useRef8({});
  const switchable = FORMAT_OPTIONS.filter((o2) => offered.includes(o2.value) || o2.value === format || stash.current[o2.value]);
  const switchFormat = (next) => {
    if (next === format) return;
    stash.current[format] = stored;
    setPaletteOpen(false);
    const previous = stash.current[next];
    if (previous) return onChange(previous);
    const starter = blankMessage(next);
    if (next === "components" && stored.content) {
      starter.components = [makeText(stored.content)];
    } else if (next === "embeds") {
      const first = stored.components[0];
      if (first?.type === "text") starter.content = first.content;
    }
    onChange(starter);
  };
  const [collapsed, setCollapsed] = useState12(/* @__PURE__ */ new Set());
  const dragFor = useDragReorder();
  const compact = useIsCompact();
  const [pane, setPane] = useState12("editor");
  const [paletteOpen, setPaletteOpen] = useState12(false);
  const paletteApi = useMemo3(() => ({ open: () => setPaletteOpen(true) }), []);
  const previewRef = useRef8(null);
  const previewMax = useVisibleHeight(previewRef, !compact);
  const allVariables = useMemo3(
    () => applyVariableSamples(
      mergeVariables(variables).map((v2) => ({ ...v2, group: v2.group ?? "This message" })),
      sampleOverrides
    ),
    [variables, sampleOverrides]
  );
  const previewMentions = useMentionNames({
    model: value,
    channels: integrations?.mentionChannels ?? integrations?.channels,
    roles: integrations?.roles,
    resolveUsers: integrations?.resolveUsers
  });
  const admin = !!templateView && !templateView.server;
  const history = useVisualHistory(stored, onChange, visual, admin, automatic);
  const set = (components) => visual ? history.commit({ ...value, components }) : onChange(orderPins({ components }, admin ? void 0 : value));
  const toggle = (id) => setCollapsed((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });
  function updateNode(id, next) {
    set(
      value.components.map((node) => {
        if (node.id === id) return next;
        if (node.type === "container") return { ...node, children: node.children.map((c2) => c2.id === id ? next : c2) };
        return node;
      })
    );
  }
  function deleteNode(id) {
    set(
      value.components.filter((n2) => n2.id !== id).map((n2) => n2.type === "container" ? { ...n2, children: n2.children.filter((c2) => c2.id !== id) } : n2)
    );
  }
  function append(list, block) {
    const token = visual && templateView?.footerToken;
    const last = list.at(-1);
    if (!token || last?.type !== "text" || last.content.trim().replace(/^-#\s+/, "") !== token) return [...list, block];
    const index = list.length - (list.at(-2)?.type === "separator" ? 2 : 1);
    return [...list.slice(0, index), block, ...list.slice(index)];
  }
  function addRoot(kind) {
    const block = makeBlock(kind);
    if (block.type === "action_row" && integrations?.actionEditor === null) block.buttons = [makeButton("link")];
    if (block.type === "slot") block.source = remaining(value, sources)[0]?.key ?? "";
    set(append(stored.components, block));
    return block;
  }
  function addChild(containerId, kind) {
    const child = makeChildBlock(kind);
    if (child.type === "slot") child.source = remaining(value, sources)[0]?.key ?? "";
    set(value.components.map((n2) => n2.id === containerId && n2.type === "container" ? { ...n2, children: append(n2.children, child) } : n2));
    return child;
  }
  function reorder(zone, fromId, toId, pos) {
    if (zone === ROOT_ZONE) set(reorderList(value.components, fromId, toId, pos));
    else set(value.components.map((n2) => n2.id === zone && n2.type === "container" ? { ...n2, children: reorderList(n2.children, fromId, toId, pos) } : n2));
  }
  function siblingsOf(zone) {
    if (zone === ROOT_ZONE) return value.components;
    const container = value.components.find((n2) => n2.id === zone && n2.type === "container");
    return container?.type === "container" ? container.children : [];
  }
  function moveNode(zone, id, dir) {
    const shift = (list) => {
      const from = list.findIndex((x2) => x2.id === id);
      const to = from + dir;
      if (from < 0 || to < 0 || to >= list.length) return list;
      const copy = [...list];
      [copy[from], copy[to]] = [copy[to], copy[from]];
      return copy;
    };
    if (zone === ROOT_ZONE) set(shift(value.components));
    else set(value.components.map((n2) => n2.id === zone && n2.type === "container" ? { ...n2, children: shift(n2.children) } : n2));
  }
  function movePropsFor(zone, id) {
    const list = siblingsOf(zone);
    const i2 = list.findIndex((x2) => x2.id === id);
    return {
      canUp: i2 > 0,
      canDown: i2 >= 0 && i2 < list.length - 1,
      up: () => moveNode(zone, id, -1),
      down: () => moveNode(zone, id, 1)
    };
  }
  function dragPropsFor(zone, id) {
    return dragFor(zone, id, (fromId, toId, pos) => reorder(zone, fromId, toId, pos));
  }
  function renderBlock(node, zone) {
    if (!admin && pinOf(node) && (node.type === "text" || node.type === "slot")) {
      return /* @__PURE__ */ jsxs17("div", { className: "flex items-center gap-2 p-3 text-sm text-muted-foreground", children: [
        /* @__PURE__ */ jsx17(LockKeyhole3, { size: 14, "aria-label": "Locked" }),
        node.type === "text" ? node.content : sources.find((s2) => s2.key === node.source)?.label
      ] }, node.id);
    }
    const isCollapsed = collapsed.has(node.id);
    const Icon2 = BLOCK_ICONS[node.type];
    if (node.type === "container") {
      const container = node;
      const accent = hexOf(container.accentColor);
      return /* @__PURE__ */ jsx17(
        BlockCard,
        {
          icon: Icon2,
          title: BLOCK_LABELS.container,
          summary: summarize(node),
          accentDot: accent,
          accentBorder: accent,
          collapsed: isCollapsed,
          onToggle: () => toggle(node.id),
          onDelete: () => deleteNode(node.id),
          drag: dragPropsFor(zone, node.id),
          move: movePropsFor(zone, node.id),
          compact,
          children: /* @__PURE__ */ jsxs17("div", { className: "space-y-3", children: [
            /* @__PURE__ */ jsx17(ContainerProps, { node: container, onChange: (n2) => updateNode(node.id, n2) }),
            /* @__PURE__ */ jsxs17("div", { className: "divide-y divide-border/40 rounded-md border border-border/50", children: [
              container.children.length === 0 ? /* @__PURE__ */ jsx17("p", { className: "px-3 py-2 text-xs text-muted-foreground", children: "Empty container. Add a block below." }) : container.children.map((child) => renderBlock(child, container.id)),
              /* @__PURE__ */ jsx17("div", { className: "px-3 py-2", children: /* @__PURE__ */ jsx17(AddComponentBar, { kinds: CHILD_BLOCK_KINDS, onAdd: (k) => addChild(container.id, k) }) })
            ] })
          ] })
        },
        node.id
      );
    }
    return /* @__PURE__ */ jsx17(
      BlockCard,
      {
        icon: Icon2,
        title: BLOCK_LABELS[node.type],
        summary: summarize(node),
        collapsed: isCollapsed,
        onToggle: () => toggle(node.id),
        onDelete: () => deleteNode(node.id),
        drag: dragPropsFor(zone, node.id),
        move: movePropsFor(zone, node.id),
        compact,
        children: node.type === "slot" ? /* @__PURE__ */ jsx17(
          SlotSettings,
          {
            node,
            allowed: sources.filter((s2) => node.source === s2.key || remaining(value, sources).includes(s2)),
            change: (n2) => updateNode(node.id, n2)
          }
        ) : /* @__PURE__ */ jsx17(BlockBody, { node, onChange: (n2) => updateNode(node.id, n2), variables: allVariables, onUpload: onUploadImage, onUploadFile })
      },
      node.id
    );
  }
  const issues = validate(stored);
  const slots = slotsOf(value);
  const total = format === "components" && (sources.length || slots.length) ? countRendered(resolveSlots(serialize(value).components, sources, false)) : countComponents(value.components);
  if (total > LIMITS.totalComponents && countComponents(stored.components) <= LIMITS.totalComponents)
    issues.push({ level: "error", path: "Message", message: "Too many components. Use a dropdown or remove blocks." });
  if (slots.some((n2, i2) => slots.findIndex((other) => other.source === n2.source) !== i2 || !sources.some((s2) => s2.key === n2.source)))
    issues.push({ level: "warning", path: "Message", message: "Missing or duplicate dynamic blocks will be skipped." });
  const errors = issues.filter((i2) => i2.level === "error");
  const warnings = issues.filter((i2) => i2.level === "warning");
  const usage = format === "embeds" ? { used: countEmbedChars(value.embeds ?? []), max: LIMITS.embedTotalChars, unit: "characters" } : { used: total, max: LIMITS.totalComponents, unit: "components" };
  const showEditor = !compact || pane === "editor";
  const showPreview = !compact || pane === "preview";
  return /* @__PURE__ */ jsx17(BuilderContext.Provider, { value: integrations ?? {}, children: /* @__PURE__ */ jsx17(SyntaxContext.Provider, { value: syntax, children: /* @__PURE__ */ jsx17(PaletteContext.Provider, { value: paletteApi, children: /* @__PURE__ */ jsx17(MentionNamesContext.Provider, { value: previewMentions, children: /* @__PURE__ */ jsx17("div", { className, children: visual ? /* @__PURE__ */ jsx17(
    VisualEditor,
    {
      textOnly,
      preview: { model: stored, sources, variables: allVariables, syntax, mentions: previewMentions, botName, botAvatar, watermark, watermarkPosition },
      automatic,
      history,
      compact,
      issues,
      usage,
      onUpload: onUploadImage,
      onUploadFile,
      updateNode,
      deleteNode,
      addRoot,
      addChild,
      moveFor: movePropsFor,
      formatSwitch: switchable.length > 1 && /* @__PURE__ */ jsx17(SegmentToggle, { options: switchable, value: format, onChange: switchFormat }),
      templateView: format === "components" ? templateView : void 0,
      paletteOpen,
      closePalette: () => setPaletteOpen(false),
      openPalette: () => setPaletteOpen(true)
    },
    format
  ) : /* @__PURE__ */ jsxs17(Fragment9, { children: [
    compact && /* @__PURE__ */ jsx17("div", { className: "mb-3 flex rounded-lg border border-border/60 bg-card p-1 text-sm", children: ["editor", "preview"].map((id) => /* @__PURE__ */ jsxs17(
      "button",
      {
        type: "button",
        onClick: () => setPane(id),
        "aria-pressed": pane === id,
        className: `flex-1 rounded-md py-2 font-medium capitalize transition-colors ${pane === id ? "bg-dbx-accent-600 text-white" : "text-muted-foreground hover:text-foreground"}`,
        children: [
          id,
          id === "preview" && errors.length > 0 && /* @__PURE__ */ jsx17("span", { className: `ml-1.5 rounded px-1.5 py-0.5 text-[11px] ${pane === id ? "bg-white/20" : "bg-red-500/15 text-red-400"}`, children: errors.length })
        ]
      },
      id
    )) }),
    /* @__PURE__ */ jsxs17("div", { className: "grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]", children: [
      /* @__PURE__ */ jsxs17("div", { className: showEditor ? "space-y-3" : "hidden", children: [
        compact && paletteOpen && /* @__PURE__ */ jsx17(VariablePalette, { variables: allVariables, onClose: () => setPaletteOpen(false) }),
        switchable.length > 1 && /* @__PURE__ */ jsx17("div", { className: "w-fit", children: /* @__PURE__ */ jsx17(SegmentToggle, { options: switchable, value: format, onChange: switchFormat }) }),
        format === "embeds" ? /* @__PURE__ */ jsx17(EmbedEditor, { model: value, onChange, variables: allVariables, onUploadImage, compact }) : /* @__PURE__ */ jsxs17(Fragment9, { children: [
          /* @__PURE__ */ jsxs17("div", { className: "divide-y divide-border/40 overflow-hidden rounded-lg border border-border/60 bg-card", children: [
            value.components.map((node) => renderBlock(node, ROOT_ZONE)),
            value.components.length === 0 && /* @__PURE__ */ jsx17("p", { className: "px-4 py-6 text-center text-sm text-muted-foreground", children: "No blocks yet. Add one below." })
          ] }),
          /* @__PURE__ */ jsx17(AddComponentCards, { kinds: ROOT_BLOCK_KINDS, onAdd: addRoot })
        ] })
      ] }),
      /* @__PURE__ */ jsxs17(
        "div",
        {
          ref: previewRef,
          style: previewMax ? { maxHeight: previewMax } : void 0,
          className: `space-y-2 lg:sticky lg:top-4 lg:self-start lg:overflow-y-auto lg:overscroll-contain ${showPreview ? "" : "hidden"}`,
          children: [
            !compact && paletteOpen && /* @__PURE__ */ jsx17(VariablePalette, { variables: allVariables, onClose: () => setPaletteOpen(false) }),
            /* @__PURE__ */ jsxs17("div", { className: "flex items-center justify-between", children: [
              /* @__PURE__ */ jsx17("span", { className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground", children: "Preview" }),
              /* @__PURE__ */ jsxs17("span", { className: "flex items-center gap-3 text-xs text-muted-foreground", children: [
                !paletteOpen && allVariables.length > 0 && // On a phone the list sits above the blocks, so the press
                // goes there instead of opening it out of sight
                /* @__PURE__ */ jsxs17(
                  "button",
                  {
                    type: "button",
                    onClick: () => {
                      setPaletteOpen(true);
                      if (compact) setPane("editor");
                    },
                    className: "flex items-center gap-1 text-dbx-accent-300 hover:text-dbx-accent-200",
                    children: [
                      /* @__PURE__ */ jsx17(Percent3, { className: "h-3 w-3" }),
                      " Variables"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs17("span", { className: usage.used > usage.max ? "text-red-400" : "", children: [
                  usage.used,
                  " / ",
                  usage.max,
                  " ",
                  usage.unit
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsx17(DiscordPreview, { model: value, sources, variables: allVariables, syntax, mentions: previewMentions, botName, botAvatar, watermark, watermarkPosition }),
            /* @__PURE__ */ jsx17("p", { className: "text-[11px] leading-snug text-muted-foreground/70", children: "Discord may show the message slightly differently on some devices." }),
            (errors.length > 0 || warnings.length > 0) && /* @__PURE__ */ jsxs17("div", { className: "space-y-1 rounded-lg border border-border/50 bg-card p-2 text-xs", children: [
              errors.map((e2, i2) => /* @__PURE__ */ jsxs17("div", { className: "text-red-400", children: [
                "\u25CF ",
                e2.path,
                ": ",
                e2.message
              ] }, `e${i2}`)),
              warnings.map((w2, i2) => /* @__PURE__ */ jsxs17("div", { className: "text-amber-400", children: [
                "\u25CF ",
                w2.path,
                ": ",
                w2.message
              ] }, `w${i2}`))
            ] })
          ]
        }
      )
    ] })
  ] }) }) }) }) }) });
}
export {
  BuilderContext,
  Button,
  CLICKER_VARIABLES,
  DISCORD_VARIABLES,
  DiscordActionEditor,
  DiscordMessageBuilder,
  DiscordPreview,
  EmojiGrid,
  IS_COMPONENTS_V2,
  Input,
  LIMITS,
  Markdown,
  MessageComponents,
  Modal,
  PERCENT_PLACEHOLDERS,
  Popover,
  Skeleton,
  Switch,
  SyntaxContext,
  Textarea,
  applyVariableSamples,
  countEmbedChars,
  countRendered,
  deserialize,
  emptyEmbedMessage,
  emptyMessage,
  isEmptyEmbed,
  makeBlock,
  makeCollapsibleItem,
  makeContainer,
  makeEmbed,
  makeEmbedField,
  mentionedUserIds,
  mergeVariables,
  messageFormat,
  placement,
  previewVars,
  resolveSlots,
  serialize,
  serializeJson,
  sourceBlocks,
  startingMessage,
  substituteVariables,
  useMentionNames,
  validate,
  variablePattern,
  variablesToMap,
  wrapVariable
};
