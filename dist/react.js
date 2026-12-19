import {
  ACCENT_PRESETS,
  BLOCK_DESCRIPTIONS,
  BLOCK_LABELS,
  BUTTON_STYLE_OPTIONS,
  CHILD_BLOCK_KINDS,
  CLICKER_VARIABLES,
  DISCORD_VARIABLES,
  IS_COMPONENTS_V2,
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
  makeContainer,
  makeEmbed,
  makeEmbedField,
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
} from "./chunk-CMSDHKDR.js";

// src/DiscordMessageBuilder.tsx
import { useMemo as useMemo3, useRef as useRef7, useState as useState9 } from "react";
import { Percent as Percent3 } from "lucide-react";

// src/BlockBody.tsx
import { Plus, Trash2 as Trash22 } from "lucide-react";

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
      for (let p = el.parentElement; p; p = p.parentElement) if (p.scrollTop) scrolled.push([p, p.scrollTop]);
      const pageY = window.scrollY;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
      for (const [p, top] of scrolled) p.scrollTop = top;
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
    const onKey = (e) => {
      if (e.key === "Escape") onOpenChange(false);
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
        onMouseDown: (e) => {
          if (e.target === e.currentTarget) onOpenChange(false);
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

// src/ButtonActions.tsx
import { Pencil } from "lucide-react";

// src/context.ts
import { createContext, useContext } from "react";
var BuilderContext = createContext({});
var useBuilderIntegrations = () => useContext(BuilderContext);
var SyntaxContext = createContext(PERCENT_PLACEHOLDERS);
var useSyntax = () => useContext(SyntaxContext);
var PaletteContext = createContext({ open: () => {
} });
var usePalette = () => useContext(PaletteContext);

// src/fields.tsx
import { useEffect as useEffect5, useMemo as useMemo2, useRef as useRef4, useState as useState3 } from "react";
import { AtSign, Bold, Hash, Heading, Image as ImageIcon, Italic, List, Loader2 as Loader22, Paperclip, Percent, Smile, Strikethrough, Upload } from "lucide-react";

// src/EmojiTextarea.tsx
import { forwardRef as forwardRef2, useEffect as useEffect2, useImperativeHandle, useLayoutEffect as useLayoutEffect2, useRef as useRef2 } from "react";
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var useBrowserLayoutEffect2 = typeof window === "undefined" ? useEffect2 : useLayoutEffect2;
var TOKEN = /<(a?):(\w{2,32}):(\d{17,20})>|<(@!?|@&|#)(\d{15,25})>/g;
function splitEmoji(value) {
  const out = [];
  let last = 0;
  for (const m of value.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ text: value.slice(last, at) });
    if (m[3]) out.push({ token: m[0], kind: "emoji", animated: m[1] === "a", name: m[2], id: m[3] });
    else out.push({ token: m[0], kind: m[4] === "#" ? "channel" : m[4] === "@&" ? "role" : "user", id: m[5] });
    last = at + m[0].length;
  }
  if (last < value.length) out.push({ text: value.slice(last) });
  return out;
}
var tokenOf = (n) => n.nodeType === 1 ? n.dataset.token : void 0;
var isTail = (n) => n.nodeType === 1 && n.dataset.tail != null;
function nodeLength(n) {
  if (n.nodeType === 3) return (n.nodeValue ?? "").length;
  const token = tokenOf(n);
  if (token != null) return token.length;
  if (n.nodeName === "BR") return isTail(n) ? 0 : 1;
  let len = 0;
  n.childNodes.forEach((c) => {
    len += nodeLength(c);
  });
  return len;
}
function serialize2(root) {
  let s = "";
  const walk = (node) => {
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) s += (n.nodeValue ?? "").replace(/ /g, " ");
      else if (tokenOf(n) != null) s += tokenOf(n);
      else if (n.nodeName === "BR") {
        if (!isTail(n)) s += "\n";
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(root);
  return s;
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
function mentionNode(seg, names) {
  const name = seg.kind === "channel" ? names?.channels?.[seg.id] : seg.kind === "role" ? names?.roles?.[seg.id] : names?.users?.[seg.id];
  const chip = document.createElement("span");
  chip.textContent = name ? `${seg.kind === "channel" ? "#" : "@"}${name}` : FALLBACK[seg.kind];
  chip.title = seg.token;
  chip.contentEditable = "false";
  chip.dataset.token = seg.token;
  chip.style.cssText = "padding:0 0.15em;border-radius:0.25em;background:rgba(88,101,242,0.3);color:rgb(201,205,251);font-weight:500";
  return chip;
}
function render(root, value, names) {
  const frag = document.createDocumentFragment();
  for (const seg of splitEmoji(value)) {
    frag.appendChild("text" in seg ? document.createTextNode(seg.text) : seg.kind === "emoji" ? emojiNode(seg) : mentionNode(seg, names));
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
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.nodeType === 3) {
      const t = n.nodeValue ?? "";
      if (typeof dom[dom.length - 1] === "string") dom[dom.length - 1] += t;
      else if (t) dom.push(t);
    } else if (tokenOf(n) != null) dom.push({ token: tokenOf(n) });
    else if (isTail(n) && i === nodes.length - 1) continue;
    else return false;
  }
  const want = splitEmoji(value);
  if (want.length !== dom.length) return false;
  for (let i = 0; i < want.length; i++) {
    const w = want[i], d = dom[i];
    if ("text" in w ? w.text !== d : typeof d === "string" || d.token !== w.token) return false;
  }
  const last = nodes[nodes.length - 1];
  return value.endsWith("\n") === !!(last && isTail(last));
}
function offsetOf(root, node, offset) {
  for (let p = node; p && p !== root; p = p.parentNode) {
    if (p !== node && tokenOf(p) != null && p.parentNode) {
      node = p.parentNode;
      offset = Array.prototype.indexOf.call(p.parentNode.childNodes, p) + 1;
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
      else for (let i = 0; i < offset && i < cur.childNodes.length; i++) total += nodeLength(cur.childNodes[i]);
      done = true;
      return;
    }
    if (cur.nodeType === 3 || tokenOf(cur) != null || cur.nodeName === "BR") {
      total += nodeLength(cur);
      return;
    }
    for (const c of Array.from(cur.childNodes)) {
      visit(c);
      if (done) return;
    }
  };
  visit(root);
  return total;
}
function pointAt(root, pos) {
  let rest = pos;
  const nodes = Array.from(root.childNodes);
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const len = nodeLength(n);
    if (n.nodeType === 3) {
      if (rest <= len) return [n, rest];
    } else if (rest < len || rest === 0) {
      return [root, i];
    }
    rest -= len;
  }
  return [root, nodes.length];
}
function readSelection(root) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const r = sel.getRangeAt(0);
  if (!root.contains(r.startContainer) || !root.contains(r.endContainer)) return null;
  const a = offsetOf(root, r.startContainer, r.startOffset);
  const b = offsetOf(root, r.endContainer, r.endOffset);
  return { start: Math.min(a, b), end: Math.max(a, b) };
}
function writeSelection(root, start, end = start) {
  const sel = window.getSelection();
  if (!sel) return;
  const [sn, so] = pointAt(root, start);
  const [en, eo] = pointAt(root, end);
  const r = document.createRange();
  r.setStart(sn, so);
  r.setEnd(en, eo);
  sel.removeAllRanges();
  sel.addRange(r);
}
var EmojiTextarea = forwardRef2(function EmojiTextarea2({ value, onChange, rows = 4, max, placeholder, ariaLabel, onKeyDown, onBlur, onCaret, mentions, className = "" }, ref) {
  const root = useRef2(null);
  const names = useRef2(mentions);
  names.current = mentions;
  const lastSel = useRef2({ start: value.length, end: value.length });
  const pending = useRef2(null);
  const composing = useRef2(false);
  const history = useRef2({ past: [], future: [], typedAt: 0 });
  const valueRef = useRef2(value);
  valueRef.current = value;
  const clip = (v) => max != null && v.length > max ? v.slice(0, max) : v;
  const focused = () => !!root.current && document.activeElement === root.current;
  function currentSelection() {
    const el = root.current;
    const s = el && focused() ? readSelection(el) : null;
    if (s) lastSel.current = s;
    return lastSel.current;
  }
  function sync(v) {
    const el = root.current;
    if (!el || composing.current) return;
    const sel = pending.current ?? (focused() ? readSelection(el) : null);
    const redraw = !isCanonical(el, v);
    if (redraw) render(el, v, names.current);
    if ((redraw || pending.current) && sel && focused()) {
      const s = Math.min(sel.start, v.length), e = Math.min(sel.end, v.length);
      writeSelection(el, s, e);
      lastSel.current = { start: s, end: e };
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
      const s = readSelection(el);
      if (s) lastSel.current = s;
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
    const h = history.current;
    const now = Date.now();
    if (kind === "edit" || now - h.typedAt > 800 || h.past.length === 0) {
      h.past.push(before);
      if (h.past.length > 200) h.past.shift();
    }
    h.typedAt = kind === "type" ? now : 0;
    h.future = [];
    onChange(next);
  }
  function replaceSelection(text) {
    const v = valueRef.current;
    const sel = currentSelection();
    const next = clip(v.slice(0, sel.start) + text + v.slice(sel.end));
    pending.current = { start: Math.min(sel.start + text.length, next.length), end: Math.min(sel.start + text.length, next.length) };
    commit(next, "edit", { value: v, sel });
  }
  function step(from) {
    const h = history.current;
    const snap = h[from].pop();
    if (!snap) return;
    (from === "past" ? h.future : h.past).push({ value: valueRef.current, sel: currentSelection() });
    h.typedAt = 0;
    pending.current = snap.sel;
    if (snap.value === valueRef.current) sync(snap.value);
    else onChange(snap.value);
  }
  useImperativeHandle(ref, () => ({
    focus: () => root.current?.focus(),
    getSelection: currentSelection,
    edit(next, start, end = start) {
      const v = valueRef.current;
      const before = { value: v, sel: currentSelection() };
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
  function handleKeyDown(e) {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const mod = (e.ctrlKey || e.metaKey) && !e.altKey;
    const key = e.key.toLowerCase();
    if (mod && key === "z") {
      e.preventDefault();
      step(e.shiftKey ? "future" : "past");
      return;
    }
    if (mod && key === "y") {
      e.preventDefault();
      step("future");
      return;
    }
    if (e.key === "Enter" && !composing.current) {
      e.preventDefault();
      replaceSelection("\n");
    }
  }
  const minHeight = `calc(${rows} * 1.25rem + 1rem + 2px)`;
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
        className: `w-full overflow-hidden rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none focus:border-dbx-accent-500 ${className}`,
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
        onPaste: (e) => {
          e.preventDefault();
          replaceSelection(e.clipboardData.getData("text/plain").replace(/\r\n?/g, "\n"));
        },
        onCopy: (e) => {
          const s = currentSelection();
          if (s.start === s.end) return;
          e.preventDefault();
          e.clipboardData.setData("text/plain", valueRef.current.slice(s.start, s.end));
        },
        onCut: (e) => {
          const s = currentSelection();
          if (s.start === s.end) return;
          e.preventDefault();
          e.clipboardData.setData("text/plain", valueRef.current.slice(s.start, s.end));
          replaceSelection("");
        },
        onDrop: (e) => e.preventDefault()
      }
    ),
    value === "" && placeholder && /* @__PURE__ */ jsx2(
      "span",
      {
        className: "select-none text-sm text-muted-foreground/60",
        style: { position: "absolute", left: "0.75rem", top: "0.5rem", pointerEvents: "none", whiteSpace: "pre-wrap" },
        children: placeholder
      }
    )
  ] });
});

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
    media.list().then((a) => {
      if (active) setAssets(imagesOnly ? a.filter((x) => (x.type || "").startsWith("image/")) : a);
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
      setAssets((prev) => prev.filter((a) => a.id !== id));
    } finally {
      setBusyId(null);
    }
  }
  return /* @__PURE__ */ jsx3(Dialog, { open, onOpenChange, title: "Media library", className: "max-h-[85vh] max-w-3xl overflow-y-auto", children: /* @__PURE__ */ jsx3("div", { className: "space-y-2", children: loading ? /* @__PURE__ */ jsx3("div", { className: "grid grid-cols-3 gap-2 sm:grid-cols-4", children: Array.from({ length: 8 }).map((_, i) => /* @__PURE__ */ jsx3(Skeleton, { className: "h-28 w-full" }, i)) }) : assets.length === 0 ? /* @__PURE__ */ jsx3("p", { className: "py-8 text-center text-sm text-muted-foreground", children: "No uploads yet. Images you upload appear here." }) : /* @__PURE__ */ jsxs3(Fragment, { children: [
    /* @__PURE__ */ jsx3("p", { className: "text-[11px] text-muted-foreground", children: "Click an image to use it. A deleted image stops showing in messages that use it." }),
    /* @__PURE__ */ jsx3("div", { className: "grid grid-cols-3 gap-2 sm:grid-cols-4", children: assets.map((a) => /* @__PURE__ */ jsxs3("div", { className: "group relative overflow-hidden rounded-md border border-border/60", children: [
      /* @__PURE__ */ jsx3("button", { type: "button", onClick: () => {
        onSelect(a.url);
        onOpenChange(false);
      }, className: "block w-full", children: /* @__PURE__ */ jsx3("img", { src: a.url, alt: a.name ?? "", className: "h-28 w-full object-cover transition-transform group-hover:scale-105" }) }),
      /* @__PURE__ */ jsxs3("div", { className: "flex items-center justify-between gap-1 px-1.5 py-1 text-[10px] text-muted-foreground", children: [
        /* @__PURE__ */ jsx3("span", { className: "truncate", title: a.name ?? "", children: a.name || "image" }),
        /* @__PURE__ */ jsx3("span", { className: "shrink-0", children: fmtSize(a.size) })
      ] }),
      /* @__PURE__ */ jsx3(
        "button",
        {
          type: "button",
          onClick: () => remove(a.id),
          disabled: busyId === a.id,
          title: "Delete",
          className: "absolute right-1 top-1 rounded bg-black/60 p-1 opacity-0 transition-opacity hover:bg-black/80 group-hover:opacity-100",
          children: busyId === a.id ? /* @__PURE__ */ jsx3(Loader2, { className: "h-3.5 w-3.5 animate-spin text-white" }) : /* @__PURE__ */ jsx3(Trash2, { className: "h-3.5 w-3.5 text-red-400" })
        }
      )
    ] }, a.id)) })
  ] }) }) });
}

// src/mentions.ts
import { createContext as createContext2, useContext as useContext2, useEffect as useEffect4, useMemo, useRef as useRef3, useState as useState2 } from "react";
var USER_MENTION = /<@!?(\d{15,25})>/g;
function mentionedUserIds(model) {
  return [...new Set(Array.from(JSON.stringify(model).matchAll(USER_MENTION), (m) => m[1]))];
}
var byId = (list) => Object.fromEntries((list ?? []).map((x) => [x.id, x.name]));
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
        if (active && found.length > 0) setUsers((prev) => ({ ...prev, ...Object.fromEntries(found.map((u) => [u.id, u.name])) }));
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
  emojiSearchLoading ??= import("./emoji.js").then((m) => emojiSearch = m.searchEmojis);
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
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);
  return /* @__PURE__ */ jsxs4("div", { ref, className: "relative inline-block", children: [
    /* @__PURE__ */ jsx4("span", { onClick: () => setOpen((o) => !o), children: trigger }),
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
      onMouseDown: (e) => e.preventDefault(),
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
  const [q, setQ] = useState3("");
  const query = q.trim().toLowerCase();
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
  const uni = search ? search(q) : [];
  const srv = query ? server.filter((e) => e.name.toLowerCase().includes(query)) : server;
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
        value: q,
        onChange: (e) => setQ(e.target.value),
        placeholder: showing === "server" ? "Search server emoji\u2026" : "Search emoji\u2026",
        className: "mb-1.5 h-7 text-xs"
      }
    ),
    /* @__PURE__ */ jsx4("div", { className: "max-h-52 overflow-y-auto overscroll-contain pr-1", children: showing === "standard" ? !search ? /* @__PURE__ */ jsxs4("p", { className: "flex items-center gap-1.5 px-1 py-2 text-xs text-muted-foreground", children: [
      /* @__PURE__ */ jsx4(Loader22, { className: "h-3 w-3 animate-spin" }),
      " Loading emoji\u2026"
    ] }) : uni.length > 0 ? /* @__PURE__ */ jsx4("div", { className: "grid grid-cols-7 justify-items-center gap-0.5 sm:grid-cols-8", children: uni.map((e) => /* @__PURE__ */ jsx4("button", { type: "button", title: e.keywords, onClick: () => onPick(e.char), className: "flex h-8 w-8 items-center justify-center rounded text-base hover:bg-muted/50 sm:h-7 sm:w-7", children: e.char }, e.char)) }) : /* @__PURE__ */ jsx4("p", { className: "px-1 py-2 text-xs text-muted-foreground", children: "No emoji found." }) : srv.length > 0 ? /* @__PURE__ */ jsx4("div", { className: "grid grid-cols-7 justify-items-center gap-0.5 sm:grid-cols-8", children: srv.map((e) => /* @__PURE__ */ jsx4("button", { type: "button", title: e.name, onClick: () => onPick(`<${e.animated ? "a" : ""}:${e.name}:${e.id}>`), className: "flex h-8 w-8 items-center justify-center rounded hover:bg-muted/50 sm:h-7 sm:w-7", children: /* @__PURE__ */ jsx4("img", { src: customEmojiUrl(e.id, e.animated), alt: e.name, loading: "lazy", onError: (ev) => {
      ev.currentTarget.style.visibility = "hidden";
    }, className: "h-6 w-6 object-contain" }) }, e.id)) }) : /* @__PURE__ */ jsx4("p", { className: "px-1 py-2 text-xs text-muted-foreground", children: "No server emoji found." }) })
  ] });
}
function ranked(list, query, limit) {
  const q = query.trim().toLowerCase();
  const bare = (name) => name.toLowerCase().replace(/^[^\p{L}\p{N}]+/u, "");
  return list.map((item) => ({ item, score: bare(item.name).startsWith(q) ? 0 : item.name.toLowerCase().includes(q) ? 1 : -1 })).filter((r) => r.score >= 0).sort((a, b) => a.score - b.score).slice(0, limit).map((r) => r.item);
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
    const q = query?.trim() ?? "";
    if (!searchUsers || q.length < 1) {
      setResults([]);
      setBusy(false);
      return;
    }
    let active = true;
    setBusy(true);
    const t = setTimeout(async () => {
      try {
        const r = await searchUsers(q);
        if (active) setResults(r);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setBusy(false);
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [query, searchUsers]);
  return { results, busy };
}
function ChannelPicker({ onPick }) {
  const channels = useNameableChannels();
  const [q, setQ] = useState3("");
  const list = ranked(channels, q, 60);
  return /* @__PURE__ */ jsxs4("div", { className: "w-[min(14rem,calc(100vw-3rem))]", children: [
    /* @__PURE__ */ jsx4(Input, { value: q, onChange: (e) => setQ(e.target.value), placeholder: "Search channels\u2026", className: "mb-1 h-7 text-xs" }),
    /* @__PURE__ */ jsxs4("div", { className: "max-h-48 overflow-auto overscroll-contain", children: [
      list.map((c) => /* @__PURE__ */ jsxs4("button", { type: "button", onClick: () => onPick(c.id), className: "block w-full truncate rounded px-1 py-1 text-left text-xs hover:bg-muted/50", children: [
        "# ",
        c.name
      ] }, c.id)),
      list.length === 0 && /* @__PURE__ */ jsx4("p", { className: "px-1 py-2 text-xs text-muted-foreground", children: "No channels found." })
    ] })
  ] });
}
var roleColor = (color) => color && color !== "#000000" ? color : void 0;
function MentionPicker({ onPick }) {
  const { roles, searchUsers } = useBuilderIntegrations();
  const [q, setQ] = useState3("");
  const { results, busy } = useUserSearch(q);
  const roleHits = ranked(roles ?? [], q, 30);
  return /* @__PURE__ */ jsxs4("div", { className: "w-[min(15rem,calc(100vw-3rem))]", children: [
    /* @__PURE__ */ jsx4(
      Input,
      {
        value: q,
        onChange: (e) => setQ(e.target.value),
        placeholder: searchUsers ? roles?.length ? "Search members and roles\u2026" : "Search members\u2026" : "Search roles\u2026",
        className: "mb-1 h-7 text-xs"
      }
    ),
    /* @__PURE__ */ jsxs4("div", { className: "max-h-48 overflow-auto overscroll-contain", children: [
      busy && /* @__PURE__ */ jsx4("p", { className: "px-1 py-2 text-xs text-muted-foreground", children: "Searching\u2026" }),
      !busy && results.map((u) => /* @__PURE__ */ jsxs4("button", { type: "button", onClick: () => onPick(`<@${u.id}>`), className: "flex w-full items-center gap-2 rounded px-1 py-1 text-left text-xs hover:bg-muted/50", children: [
        u.avatar ? /* @__PURE__ */ jsx4("img", { src: u.avatar, alt: "", className: "h-5 w-5 rounded-full" }) : /* @__PURE__ */ jsx4("span", { className: "h-5 w-5 rounded-full bg-muted" }),
        /* @__PURE__ */ jsx4("span", { className: "truncate", children: u.name })
      ] }, u.id)),
      roleHits.map((r) => /* @__PURE__ */ jsxs4("button", { type: "button", onClick: () => onPick(`<@&${r.id}>`), className: "flex w-full items-center gap-2 rounded px-1 py-1 text-left text-xs hover:bg-muted/50", children: [
        /* @__PURE__ */ jsx4(AtSign, { className: "h-3.5 w-3.5 shrink-0", style: { color: roleColor(r.color) } }),
        /* @__PURE__ */ jsx4("span", { className: "truncate", children: r.name })
      ] }, r.id)),
      !busy && results.length === 0 && roleHits.length === 0 && /* @__PURE__ */ jsx4("p", { className: "px-1 py-2 text-xs text-muted-foreground", children: q.trim() ? "Nothing found." : "Type a name." })
    ] })
  ] });
}
function MarkdownField({
  label = "Content",
  value,
  onChange,
  variables,
  rows = 4,
  max = 4e3,
  placeholder
}) {
  const ref = useRef4(null);
  const { roles, searchUsers } = useBuilderIntegrations();
  const channels = useNameableChannels();
  const names = useMentionNamesContext();
  const palette = usePalette();
  const syntax = useSyntax();
  const [ac, setAc] = useState3(null);
  const [acIndex, setAcIndex] = useState3(0);
  const { results: userHits } = useUserSearch(ac?.kind === "mention" ? ac.prefix : null);
  const suggestions = useMemo2(() => {
    if (!ac) return [];
    if (ac.kind === "variable") {
      return (variables ?? []).filter((v) => v.name.toLowerCase().startsWith(ac.prefix.toLowerCase())).slice(0, 8).map((v) => ({
        key: v.name,
        insert: wrapVariable(v.name, syntax),
        kind: "variable",
        label: wrapVariable(v.name, syntax),
        group: v.group ?? "Message",
        detail: v.description,
        image: isImageVariable(v.name)
      }));
    }
    if (ac.kind === "channel") {
      return ranked(channels, ac.prefix, 8).map((c) => ({ key: c.id, insert: `<#${c.id}>`, kind: "channel", label: c.name }));
    }
    return [
      ...userHits.slice(0, 5).map((u) => ({ key: `u${u.id}`, insert: `<@${u.id}>`, kind: "user", label: u.name, avatar: u.avatar })),
      ...ranked(roles ?? [], ac.prefix, 6).map((r) => ({ key: `r${r.id}`, insert: `<@&${r.id}>`, kind: "role", label: r.name, color: r.color }))
    ];
  }, [ac, variables, syntax, channels, roles, userHits]);
  function refreshAutocomplete(text, caret) {
    const before = text.slice(0, caret);
    if (variables && variables.length > 0) {
      const blanked = before.replace(variablePattern(syntax, "g"), (m3) => " ".repeat(m3.length));
      const m2 = partialVariablePattern(syntax).exec(blanked);
      if (m2 && !closingVariablePattern(syntax).test(text.slice(caret))) {
        setAc({ kind: "variable", prefix: m2[1], start: caret - m2[1].length - syntax.open.length, end: caret });
        setAcIndex(0);
        return;
      }
    }
    const m = /(?:^|[\s(*_~>|])([#@])([^\s#@<>`*_~|]{0,32})$/.exec(before);
    const offered = m && (m[1] === "#" ? channels.length > 0 : (roles?.length ?? 0) > 0 || !!searchUsers);
    if (m && offered) {
      setAc({ kind: m[1] === "#" ? "channel" : "mention", prefix: m[2], start: caret - m[2].length - 1, end: caret });
      setAcIndex(0);
      return;
    }
    setAc(null);
  }
  function accept(s) {
    if (!ac) return;
    const text = s.insert + (s.kind !== "variable" && value[ac.end] !== " " ? " " : "");
    setAc(null);
    edit(`${value.slice(0, ac.start)}${text}${value.slice(ac.end)}`, ac.start + text.length);
  }
  function onKeyDown(e) {
    if (!ac || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAcIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAcIndex((i) => (i - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      accept(suggestions[Math.min(acIndex, suggestions.length - 1)]);
    } else if (e.key === "Escape") {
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
    /* @__PURE__ */ jsxs4("div", { className: "flex flex-wrap items-center justify-between gap-x-2 gap-y-1", children: [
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
        }, children: /* @__PURE__ */ jsx4(Smile, { className: "h-3.5 w-3.5" }) }), children: (close) => /* @__PURE__ */ jsx4(EmojiGrid, { onPick: (e) => {
          insert(e);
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
          mentions: names
        }
      ),
      ac && suggestions.length > 0 && /* @__PURE__ */ jsxs4("div", { className: "absolute left-0 top-full z-50 mt-1 w-96 max-w-[calc(100vw-3rem)] rounded-md border border-border/60 bg-popover p-1 shadow-lg", children: [
        suggestions.map((s, i) => /* @__PURE__ */ jsx4(
          "button",
          {
            type: "button",
            onMouseDown: (e) => e.preventDefault(),
            onClick: () => accept(s),
            className: `flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs ${i === active ? "bg-muted/50" : "hover:bg-muted/50"}`,
            children: s.kind === "variable" ? /* @__PURE__ */ jsxs4(Fragment2, { children: [
              s.image && /* @__PURE__ */ jsx4(ImageIcon, { className: "h-3 w-3 shrink-0 text-muted-foreground" }),
              /* @__PURE__ */ jsx4("span", { className: "shrink-0 font-mono font-semibold text-amber-300", children: s.label }),
              /* @__PURE__ */ jsx4("span", { className: "shrink-0 rounded bg-dbx-accent-500/15 px-1 py-px text-[9px] font-bold uppercase tracking-wide text-dbx-accent-300", children: s.group }),
              s.detail && /* @__PURE__ */ jsx4("span", { className: "ml-auto min-w-0 truncate text-right text-[10px] text-muted-foreground", children: s.detail })
            ] }) : /* @__PURE__ */ jsxs4(Fragment2, { children: [
              s.kind === "channel" && /* @__PURE__ */ jsx4(Hash, { className: "h-3.5 w-3.5 shrink-0 text-muted-foreground" }),
              s.kind === "role" && /* @__PURE__ */ jsx4(AtSign, { className: "h-3.5 w-3.5 shrink-0", style: { color: roleColor(s.color) ?? void 0 } }),
              s.kind === "user" && (s.avatar ? /* @__PURE__ */ jsx4("img", { src: s.avatar, alt: "", className: "h-5 w-5 shrink-0 rounded-full" }) : /* @__PURE__ */ jsx4("span", { className: "h-5 w-5 shrink-0 rounded-full bg-muted" })),
              /* @__PURE__ */ jsx4("span", { className: "min-w-0 truncate", children: s.label }),
              s.kind === "role" && /* @__PURE__ */ jsx4("span", { className: "ml-auto shrink-0 text-[10px] text-muted-foreground", children: "Role" })
            ] })
          },
          s.key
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
    /* @__PURE__ */ jsx4(Input, { value, placeholder, onChange: (e) => onChange(max != null ? e.target.value.slice(0, max) : e.target.value) })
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
  return /* @__PURE__ */ jsx4("div", { className: "flex flex-wrap gap-1 rounded-md border border-border/60 bg-muted/20 p-1", children: options.map((o) => /* @__PURE__ */ jsx4(
    "button",
    {
      type: "button",
      onClick: () => onChange(o.value),
      className: `rounded px-2.5 py-1 text-xs font-medium transition-colors ${value === o.value ? "bg-dbx-accent-600 text-white" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"}`,
      children: o.label
    },
    o.value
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
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed. Please try again.");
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
        /* @__PURE__ */ jsx4(Input, { value, placeholder: placeholder ?? "https://\u2026/image.png", onChange: (e) => onChange(e.target.value) }),
        /* @__PURE__ */ jsxs4("div", { className: "flex flex-wrap gap-1.5", children: [
          onUpload && /* @__PURE__ */ jsxs4(Fragment2, { children: [
            /* @__PURE__ */ jsx4(
              "input",
              {
                ref: inputRef,
                type: "file",
                accept: "image/png,image/jpeg,image/gif,image/webp",
                className: "hidden",
                onChange: (e) => handleFile(e.target.files?.[0])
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
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed. Please try again.");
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
        /* @__PURE__ */ jsx4("input", { ref: inputRef, type: "file", className: "hidden", onChange: (e) => handleFile(e.target.files?.[0]) }),
        /* @__PURE__ */ jsxs4(Button, { type: "button", variant: "outline", size: "sm", disabled: busy, onClick: () => inputRef.current?.click(), children: [
          busy ? /* @__PURE__ */ jsx4(Loader22, { className: "mr-1 h-3 w-3 animate-spin" }) : /* @__PURE__ */ jsx4(Upload, { className: "mr-1 h-3 w-3" }),
          busy ? "Uploading\u2026" : "Upload file"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx4(Input, { value, placeholder: placeholder ?? "attachment://file.png", onChange: (e) => onChange(e.target.value) }),
    error && /* @__PURE__ */ jsx4("p", { className: "text-[11px] text-red-400", children: error })
  ] });
}

// src/ButtonActions.tsx
import { Fragment as Fragment3, jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";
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
  return /* @__PURE__ */ jsxs5("div", { className: "space-y-2 rounded-md border border-border/60 bg-background/40 p-2", children: [
    /* @__PURE__ */ jsxs5("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsx5(FieldLabel, { children: "On click" }),
      /* @__PURE__ */ jsx5(
        SegmentToggle,
        {
          options: BUTTON_ACTION_OPTIONS,
          value: action.type,
          onChange: (type) => setAction({ type })
        }
      )
    ] }),
    action.type !== "none" && /* @__PURE__ */ jsxs5(Fragment3, { children: [
      action.type === "send_channel" && /* @__PURE__ */ jsxs5("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsx5(FieldLabel, { children: "Channel" }),
        /* @__PURE__ */ jsxs5(
          "select",
          {
            value: action.channelId ?? "",
            onChange: (e) => setAction({ channelId: e.target.value || void 0 }),
            className: "h-8 w-full rounded-md border border-border/60 bg-background px-2 text-xs",
            children: [
              /* @__PURE__ */ jsx5("option", { value: "", children: "Choose a channel\u2026" }),
              (channels ?? []).map((c) => /* @__PURE__ */ jsxs5("option", { value: c.id, children: [
                "# ",
                c.name
              ] }, c.id))
            ]
          }
        )
      ] }),
      editRichMessage && /* @__PURE__ */ jsxs5("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsx5(FieldLabel, { children: "Response type" }),
        /* @__PURE__ */ jsx5(
          SegmentToggle,
          {
            options: [{ value: "text", label: "Text" }, { value: "rich", label: "Rich message" }],
            value: action.rich ? "rich" : "text",
            onChange: (v) => setAction({ rich: v === "rich" })
          }
        )
      ] }),
      action.rich && editRichMessage ? /* @__PURE__ */ jsxs5("div", { className: "flex items-center justify-between gap-2 rounded-md border border-border/60 bg-muted/20 px-2 py-1.5", children: [
        /* @__PURE__ */ jsx5("span", { className: "text-xs text-muted-foreground", children: action.model && action.model.components.length > 0 ? `Rich message \xB7 ${action.model.components.length} block${action.model.components.length === 1 ? "" : "s"}` : "No message yet" }),
        /* @__PURE__ */ jsxs5(
          Button,
          {
            variant: "outline",
            size: "sm",
            onClick: () => editRichMessage(action.model, (model) => setAction({ model })),
            children: [
              /* @__PURE__ */ jsx5(Pencil, { className: "mr-1 h-3 w-3" }),
              " ",
              action.model ? "Edit" : "Create",
              " message"
            ]
          }
        )
      ] }) : /* @__PURE__ */ jsx5(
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
      action.type === "reply" && /* @__PURE__ */ jsx5(
        SwitchRow,
        {
          label: "Private reply (only the user who clicked sees it)",
          checked: action.ephemeral !== false,
          onChange: (v) => setAction({ ephemeral: v })
        }
      ),
      /* @__PURE__ */ jsx5("p", { className: "text-[11px] text-muted-foreground", children: "Needs a custom ID. The action is saved when the message is sent." })
    ] })
  ] });
}

// src/BlockBody.tsx
import { jsx as jsx6, jsxs as jsxs6 } from "react/jsx-runtime";
function ButtonEditor({ button, onChange, variables }) {
  const set = (patch) => onChange({ ...button, ...patch });
  const { savedActions, actionEditor } = useBuilderIntegrations();
  const ActionEditor = actionEditor === null ? null : actionEditor ?? DiscordActionEditor;
  const listId = `saved-actions-${button.id}`;
  const applySaved = (customId) => {
    const s = (savedActions ?? []).find((x) => x.customId === customId);
    if (s) set({ customId: s.customId, action: s.action });
  };
  const matchesSaved = (savedActions ?? []).some((s) => s.customId === (button.customId ?? "").trim());
  return /* @__PURE__ */ jsxs6("div", { className: "space-y-2 rounded-md border border-border/60 bg-muted/20 p-2", children: [
    /* @__PURE__ */ jsxs6("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsx6(FieldLabel, { children: "Style" }),
      /* @__PURE__ */ jsx6(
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
    /* @__PURE__ */ jsxs6("div", { className: "grid grid-cols-[minmax(0,1fr)_auto] gap-2", children: [
      /* @__PURE__ */ jsx6(TextField, { label: "Label", value: button.label ?? "", onChange: (v) => set({ label: v }), placeholder: "Click me", max: LIMITS.buttonLabelChars }),
      /* @__PURE__ */ jsx6(TextField, { label: "Emoji", value: button.emoji ?? "", onChange: (v) => set({ emoji: v || void 0 }), placeholder: "\u{1F389}" })
    ] }),
    button.style === "link" ? /* @__PURE__ */ jsx6(TextField, { label: "URL", value: button.url ?? "", onChange: (v) => set({ url: v }), placeholder: "https://example.com" }) : /* @__PURE__ */ jsxs6("div", { className: "space-y-1", children: [
      savedActions && savedActions.length > 0 && /* @__PURE__ */ jsx6("div", { className: "flex items-center gap-2", children: /* @__PURE__ */ jsxs6(
        "select",
        {
          value: "",
          onChange: (e) => {
            if (e.target.value) applySaved(e.target.value);
          },
          className: "h-8 flex-1 rounded-md border border-border/60 bg-background px-2 text-xs",
          title: "Use a saved button action",
          children: [
            /* @__PURE__ */ jsx6("option", { value: "", children: "Use a saved action\u2026" }),
            savedActions.map((s) => /* @__PURE__ */ jsx6("option", { value: s.customId, children: s.label || s.customId }, s.customId))
          ]
        }
      ) }),
      /* @__PURE__ */ jsx6(FieldLabel, { children: "Custom ID (identifies the button for the bot)" }),
      /* @__PURE__ */ jsx6(
        "input",
        {
          list: listId,
          value: button.customId ?? "",
          onChange: (e) => set({ customId: e.target.value }),
          placeholder: "my_button_id",
          className: "h-8 w-full rounded-md border border-border/60 bg-background px-2 text-xs"
        }
      ),
      /* @__PURE__ */ jsx6("datalist", { id: listId, children: (savedActions ?? []).map((s) => /* @__PURE__ */ jsx6("option", { value: s.customId, children: s.label || s.customId }, s.customId)) }),
      matchesSaved && /* @__PURE__ */ jsx6(
        "button",
        {
          type: "button",
          onClick: () => applySaved((button.customId ?? "").trim()),
          className: "text-[11px] text-dbx-accent-400 hover:underline",
          children: "A saved action uses this ID. Load it"
        }
      )
    ] }),
    button.style !== "link" && ActionEditor && /* @__PURE__ */ jsx6(
      ActionEditor,
      {
        action: button.action,
        onChange: (action) => set({ action }),
        variables
      }
    ),
    /* @__PURE__ */ jsx6(SwitchRow, { label: "Disabled", checked: !!button.disabled, onChange: (v) => set({ disabled: v }) })
  ] });
}
function ColorField({ label, value, onChange }) {
  return /* @__PURE__ */ jsxs6("div", { className: "space-y-1", children: [
    /* @__PURE__ */ jsx6(FieldLabel, { children: label }),
    /* @__PURE__ */ jsxs6("div", { className: "flex flex-wrap items-center gap-1.5", children: [
      /* @__PURE__ */ jsx6(
        "button",
        {
          type: "button",
          onClick: () => onChange(null),
          className: `h-6 rounded border px-2 text-[11px] ${value == null ? "border-dbx-accent-500 text-dbx-accent-300" : "border-border/60 text-muted-foreground"}`,
          children: "None"
        }
      ),
      ACCENT_PRESETS.map((p) => /* @__PURE__ */ jsx6(
        "button",
        {
          type: "button",
          title: p.name,
          onClick: () => onChange(p.value),
          className: `h-6 w-6 rounded border ${value === p.value ? "ring-2 ring-white" : "border-black/30"}`,
          style: { background: hexOf(p.value) }
        },
        p.value
      )),
      /* @__PURE__ */ jsx6(
        "input",
        {
          type: "color",
          value: hexOf(value) ?? "#9b59b6",
          onChange: (e) => onChange(parseInt(e.target.value.slice(1), 16)),
          className: "h-6 w-8 cursor-pointer rounded border border-border/60 bg-transparent"
        }
      )
    ] })
  ] });
}
function ContainerProps({ node, onChange }) {
  return /* @__PURE__ */ jsxs6("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsx6(ColorField, { label: "Accent color", value: node.accentColor, onChange: (accentColor) => onChange({ ...node, accentColor }) }),
    /* @__PURE__ */ jsx6(SwitchRow, { label: "Spoiler (blur until clicked)", checked: !!node.spoiler, onChange: (v) => onChange({ ...node, spoiler: v }) })
  ] });
}
function TextBody({ node, onChange, variables }) {
  return /* @__PURE__ */ jsx6(MarkdownField, { value: node.content, onChange: (content) => onChange({ ...node, content }), variables, rows: 5, placeholder: "## Heading\nBody text with **bold**\u2026" });
}
function SeparatorBody({ node, onChange }) {
  return /* @__PURE__ */ jsxs6("div", { className: "flex flex-wrap items-center gap-x-6 gap-y-1", children: [
    /* @__PURE__ */ jsx6(SwitchRow, { label: "Divider line", checked: node.divider, onChange: (v) => onChange({ ...node, divider: v }) }),
    /* @__PURE__ */ jsxs6("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsx6(FieldLabel, { children: "Spacing" }),
      /* @__PURE__ */ jsx6(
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
function SectionBody({ node, onChange, variables, onUpload }) {
  const setText = (i, v) => onChange({ ...node, texts: node.texts.map((t, k) => k === i ? v : t) });
  return /* @__PURE__ */ jsxs6("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxs6("div", { className: "space-y-2", children: [
      node.texts.map((t, i) => /* @__PURE__ */ jsxs6("div", { className: "flex items-start gap-1", children: [
        /* @__PURE__ */ jsx6("div", { className: "min-w-0 flex-1", children: /* @__PURE__ */ jsx6(MarkdownField, { label: `Text line ${i + 1}`, value: t, onChange: (v) => setText(i, v), variables, rows: 2 }) }),
        node.texts.length > 1 && /* @__PURE__ */ jsx6(Button, { variant: "ghost", size: "icon", className: "mt-5", onClick: () => onChange({ ...node, texts: node.texts.filter((_, k) => k !== i) }), children: /* @__PURE__ */ jsx6(Trash22, { className: "h-4 w-4 text-red-400" }) })
      ] }, i)),
      node.texts.length < LIMITS.sectionTexts && /* @__PURE__ */ jsxs6(Button, { variant: "outline", size: "sm", onClick: () => onChange({ ...node, texts: [...node.texts, ""] }), children: [
        /* @__PURE__ */ jsx6(Plus, { className: "mr-1 h-3 w-3" }),
        " Add line"
      ] })
    ] }),
    /* @__PURE__ */ jsxs6("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsx6(FieldLabel, { children: "Accessory" }),
      /* @__PURE__ */ jsx6(
        SegmentToggle,
        {
          options: [{ value: "button", label: "Button" }, { value: "thumbnail", label: "Thumbnail" }],
          value: node.accessory.kind,
          onChange: (kind) => onChange({ ...node, accessory: kind === "button" ? { kind: "button", button: makeButton("secondary") } : { kind: "thumbnail", url: "https://" } })
        }
      )
    ] }),
    node.accessory.kind === "button" ? /* @__PURE__ */ jsx6(ButtonEditor, { button: node.accessory.button, variables, onChange: (button) => onChange({ ...node, accessory: { kind: "button", button } }) }) : (() => {
      const thumb = node.accessory;
      return /* @__PURE__ */ jsxs6("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsx6(ImageField, { label: "Thumbnail image", value: thumb.url, onUpload, onChange: (url) => onChange({ ...node, accessory: { ...thumb, url } }) }),
        /* @__PURE__ */ jsx6(TextField, { label: "Description (alt text)", value: thumb.description ?? "", onChange: (description) => onChange({ ...node, accessory: { ...thumb, description } }) })
      ] });
    })()
  ] });
}
function ActionRowBody({ node, onChange, variables }) {
  return /* @__PURE__ */ jsxs6("div", { className: "space-y-3", children: [
    node.buttons.map((b, i) => /* @__PURE__ */ jsxs6("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsxs6("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsxs6(FieldLabel, { children: [
          "Button ",
          i + 1
        ] }),
        node.buttons.length > 1 && /* @__PURE__ */ jsx6(Button, { variant: "ghost", size: "icon", className: "h-6 w-6", onClick: () => onChange({ ...node, buttons: node.buttons.filter((_, k) => k !== i) }), children: /* @__PURE__ */ jsx6(Trash22, { className: "h-3.5 w-3.5 text-red-400" }) })
      ] }),
      /* @__PURE__ */ jsx6(ButtonEditor, { button: b, variables, onChange: (nb) => onChange({ ...node, buttons: node.buttons.map((x, k) => k === i ? nb : x) }) })
    ] }, b.id)),
    node.buttons.length < LIMITS.actionRowButtons && /* @__PURE__ */ jsxs6(Button, { variant: "outline", size: "sm", onClick: () => onChange({ ...node, buttons: [...node.buttons, makeButton("primary")] }), children: [
      /* @__PURE__ */ jsx6(Plus, { className: "mr-1 h-3 w-3" }),
      " Add button"
    ] })
  ] });
}
function MediaGalleryBody({ node, onChange, onUpload }) {
  const setItem = (i, patch) => onChange({ ...node, items: node.items.map((it, k) => k === i ? { ...it, ...patch } : it) });
  return /* @__PURE__ */ jsxs6("div", { className: "space-y-3", children: [
    node.items.map((it, i) => /* @__PURE__ */ jsxs6("div", { className: "space-y-2 rounded-md border border-border/60 bg-muted/20 p-2", children: [
      /* @__PURE__ */ jsxs6("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsxs6(FieldLabel, { children: [
          "Image ",
          i + 1
        ] }),
        node.items.length > 1 && /* @__PURE__ */ jsx6(Button, { variant: "ghost", size: "icon", className: "h-6 w-6", onClick: () => onChange({ ...node, items: node.items.filter((_, k) => k !== i) }), children: /* @__PURE__ */ jsx6(Trash22, { className: "h-3.5 w-3.5 text-red-400" }) })
      ] }),
      /* @__PURE__ */ jsx6(ImageField, { label: "Image", value: it.url, onUpload, onChange: (url) => setItem(i, { url }) }),
      /* @__PURE__ */ jsx6(TextField, { label: "Description (optional)", value: it.description ?? "", onChange: (description) => setItem(i, { description }), max: 1024 }),
      /* @__PURE__ */ jsx6(SwitchRow, { label: "Spoiler", checked: !!it.spoiler, onChange: (spoiler) => setItem(i, { spoiler }) })
    ] }, it.id)),
    node.items.length < LIMITS.galleryItems && /* @__PURE__ */ jsxs6(Button, { variant: "outline", size: "sm", onClick: () => onChange({ ...node, items: [...node.items, { id: uid("img"), url: "https://" }] }), children: [
      /* @__PURE__ */ jsx6(Plus, { className: "mr-1 h-3 w-3" }),
      " Add image"
    ] })
  ] });
}
function FileBody({ node, onChange, onUploadFile }) {
  return /* @__PURE__ */ jsxs6("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsx6(FileField, { label: "File", value: node.url, onUpload: onUploadFile, onChange: (url) => onChange({ ...node, url }) }),
    /* @__PURE__ */ jsx6("p", { className: "text-[11px] text-muted-foreground", children: onUploadFile ? "Upload a file, or paste an attachment:// reference. Uploaded files are attached automatically when sent." : "Use a file attached when sending, for example attachment://image.png" }),
    /* @__PURE__ */ jsx6(SwitchRow, { label: "Spoiler", checked: !!node.spoiler, onChange: (spoiler) => onChange({ ...node, spoiler }) })
  ] });
}
function BlockBody({
  node,
  onChange,
  variables,
  onUpload,
  onUploadFile
}) {
  switch (node.type) {
    case "text":
      return /* @__PURE__ */ jsx6(TextBody, { node, onChange, variables });
    case "separator":
      return /* @__PURE__ */ jsx6(SeparatorBody, { node, onChange });
    case "section":
      return /* @__PURE__ */ jsx6(SectionBody, { node, onChange, variables, onUpload });
    case "action_row":
      return /* @__PURE__ */ jsx6(ActionRowBody, { node, onChange, variables });
    case "media_gallery":
      return /* @__PURE__ */ jsx6(MediaGalleryBody, { node, onChange, onUpload });
    case "file":
      return /* @__PURE__ */ jsx6(FileBody, { node, onChange, onUploadFile });
  }
}

// src/VariablePalette.tsx
import { useState as useState4 } from "react";
import { Check, Image as ImageIcon2, X as X2 } from "lucide-react";
import { jsx as jsx7, jsxs as jsxs7 } from "react/jsx-runtime";
function groupVariables(vars) {
  const order = [];
  const map = /* @__PURE__ */ new Map();
  for (const v of vars) {
    const g = v.group ?? "Variables";
    if (!map.has(g)) {
      map.set(g, []);
      order.push(g);
    }
    map.get(g).push(v);
  }
  return order.map((g) => [g, map.get(g)]);
}
var isImage = (name) => /avatar|icon|image/i.test(name);
function VariablePalette({ variables, onClose }) {
  const syntax = useSyntax();
  const [q, setQ] = useState4("");
  const [copied, setCopied] = useState4(null);
  const query = q.trim().toLowerCase();
  const filtered = query ? variables.filter((v) => v.name.toLowerCase().includes(query) || (v.description ?? "").toLowerCase().includes(query)) : variables;
  const pick = (v) => {
    navigator.clipboard?.writeText(wrapVariable(v.name, syntax)).catch(() => {
    });
    setCopied(v.name);
    setTimeout(() => setCopied((c) => c === v.name ? null : c), 1200);
  };
  return /* @__PURE__ */ jsxs7("div", { className: "overflow-hidden rounded-lg border border-border/60 bg-card", children: [
    /* @__PURE__ */ jsxs7("div", { className: "flex items-center gap-2 border-b border-border/40 px-3 py-2", children: [
      /* @__PURE__ */ jsx7("span", { className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground", children: "Variables" }),
      /* @__PURE__ */ jsx7("span", { className: "text-[11px] text-muted-foreground/70", children: "Click to copy" }),
      /* @__PURE__ */ jsx7("button", { type: "button", onClick: onClose, "aria-label": "Close", className: "ml-auto rounded p-1 text-muted-foreground hover:bg-muted/50 hover:text-foreground", children: /* @__PURE__ */ jsx7(X2, { className: "h-3.5 w-3.5" }) })
    ] }),
    /* @__PURE__ */ jsx7("div", { className: "px-3 pt-2", children: /* @__PURE__ */ jsx7(
      "input",
      {
        value: q,
        onChange: (e) => setQ(e.target.value),
        placeholder: "Search\u2026",
        className: "h-7 w-full rounded border border-border/60 bg-background px-2 text-xs outline-none placeholder:text-muted-foreground/60 focus:border-dbx-accent-500"
      }
    ) }),
    /* @__PURE__ */ jsxs7("div", { className: "max-h-[22rem] overflow-y-auto overscroll-contain px-1 py-2", children: [
      groupVariables(filtered).map(([group, items]) => /* @__PURE__ */ jsxs7("div", { className: "mb-2 last:mb-0", children: [
        /* @__PURE__ */ jsx7("div", { className: "px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground/70", children: group }),
        items.map((v) => {
          const sample = String(v.sample ?? "").replace(/\n/g, " ");
          return /* @__PURE__ */ jsxs7(
            "button",
            {
              type: "button",
              onMouseDown: (e) => e.preventDefault(),
              onClick: () => pick(v),
              title: v.description,
              className: "group flex w-full items-baseline gap-3 rounded px-2 py-1.5 text-left transition-colors hover:bg-dbx-accent-500/10",
              children: [
                /* @__PURE__ */ jsxs7("span", { className: "flex shrink-0 items-center gap-1 font-mono text-[11px] text-dbx-accent-300", children: [
                  isImage(v.name) && /* @__PURE__ */ jsx7(ImageIcon2, { className: "h-3 w-3 text-muted-foreground" }),
                  wrapVariable(v.name, syntax)
                ] }),
                /* @__PURE__ */ jsx7("span", { className: "min-w-0 flex-1 truncate text-right text-[11px] text-muted-foreground group-hover:text-foreground", children: copied === v.name ? /* @__PURE__ */ jsxs7("span", { className: "inline-flex items-center gap-1 text-emerald-300", children: [
                  /* @__PURE__ */ jsx7(Check, { className: "h-3 w-3" }),
                  " Copied"
                ] }) : isImage(v.name) ? "image" : sample || "empty" })
              ]
            },
            v.name
          );
        })
      ] }, group)),
      filtered.length === 0 && /* @__PURE__ */ jsx7("p", { className: "px-2 py-3 text-xs text-muted-foreground", children: "No matching variables." })
    ] })
  ] });
}

// src/BlockCard.tsx
import { useRef as useRef5 } from "react";
import { ArrowDown, ArrowUp, ChevronDown, GripVertical, Trash2 as Trash23 } from "lucide-react";
import { Fragment as Fragment4, jsx as jsx8, jsxs as jsxs8 } from "react/jsx-runtime";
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
  const cardRef = useRef5(null);
  const dragEnabled = !!drag && !compact;
  const iconBtn = compact ? "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded" : "inline-flex shrink-0 items-center justify-center rounded p-1";
  return /* @__PURE__ */ jsxs8(
    "div",
    {
      ref: cardRef,
      onDragOver: dragEnabled ? (e) => drag.onDragOver(e) : void 0,
      onDrop: dragEnabled ? (e) => drag.onDrop(e) : void 0,
      className: `group/row relative transition-opacity ${drag?.dragging ? "opacity-40" : ""} ${collapsed ? "" : "bg-white/[0.02]"}`,
      children: [
        /* @__PURE__ */ jsx8(
          "span",
          {
            "aria-hidden": true,
            className: `pointer-events-none absolute inset-y-0 left-0 w-0.5 transition-colors ${accentBorder ? "" : "bg-border/60 group-hover/row:bg-dbx-accent-500"}`,
            style: accentBorder ? { background: accentBorder } : void 0
          }
        ),
        drag?.overPos === "before" && /* @__PURE__ */ jsx8("div", { className: "pointer-events-none absolute -top-px left-3 right-3 z-10 h-0.5 rounded bg-dbx-accent-400" }),
        drag?.overPos === "after" && /* @__PURE__ */ jsx8("div", { className: "pointer-events-none absolute -bottom-px left-3 right-3 z-10 h-0.5 rounded bg-dbx-accent-400" }),
        /* @__PURE__ */ jsxs8("div", { className: `flex items-center pl-2 pr-1.5 ${compact ? "gap-0.5 py-1" : "gap-1.5 py-1.5"}`, children: [
          dragEnabled && /* @__PURE__ */ jsx8(
            "button",
            {
              type: "button",
              draggable: true,
              onDragStart: (e) => drag.onDragStart(e, cardRef.current),
              onDragEnd: () => drag.onDragEnd(),
              title: "Drag to reorder",
              className: "cursor-grab text-muted-foreground/40 transition-colors group-hover/row:text-muted-foreground hover:!text-foreground active:cursor-grabbing",
              children: /* @__PURE__ */ jsx8(GripVertical, { className: "h-4 w-4" })
            }
          ),
          compact && move && /* @__PURE__ */ jsxs8(Fragment4, { children: [
            /* @__PURE__ */ jsx8("button", { type: "button", onClick: move.up, disabled: !move.canUp, title: "Move up", "aria-label": "Move up", className: `${iconBtn} text-muted-foreground hover:text-foreground disabled:opacity-25`, children: /* @__PURE__ */ jsx8(ArrowUp, { className: "h-4 w-4" }) }),
            /* @__PURE__ */ jsx8("button", { type: "button", onClick: move.down, disabled: !move.canDown, title: "Move down", "aria-label": "Move down", className: `${iconBtn} text-muted-foreground hover:text-foreground disabled:opacity-25`, children: /* @__PURE__ */ jsx8(ArrowDown, { className: "h-4 w-4" }) })
          ] }),
          /* @__PURE__ */ jsxs8(
            "button",
            {
              type: "button",
              onClick: onToggle,
              className: "flex min-w-0 flex-1 items-center gap-2 py-1 text-left",
              "aria-label": collapsed ? "Expand" : "Collapse",
              children: [
                /* @__PURE__ */ jsx8(ChevronDown, { className: `h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${collapsed ? "-rotate-90" : ""}` }),
                /* @__PURE__ */ jsx8(Icon2, { className: "h-4 w-4 shrink-0 text-dbx-accent-400" }),
                /* @__PURE__ */ jsx8("span", { className: "truncate text-sm font-medium", children: title }),
                accentDot && /* @__PURE__ */ jsx8("span", { className: "h-2.5 w-2.5 shrink-0 rounded-full", style: { background: accentDot } }),
                summary && collapsed && /* @__PURE__ */ jsx8("span", { className: "truncate text-xs text-muted-foreground", children: summary })
              ]
            }
          ),
          /* @__PURE__ */ jsxs8("span", { className: `flex shrink-0 items-center ${compact ? "gap-0.5" : "gap-1 opacity-0 transition-opacity group-hover/row:opacity-100 focus-within:opacity-100"}`, children: [
            headerExtra,
            /* @__PURE__ */ jsx8(
              "button",
              {
                type: "button",
                onClick: onDelete,
                title: "Delete",
                "aria-label": "Delete",
                className: `${iconBtn} text-muted-foreground hover:bg-red-500/10 hover:text-red-400`,
                children: /* @__PURE__ */ jsx8(Trash23, { className: "h-4 w-4" })
              }
            )
          ] })
        ] }),
        !collapsed && children && /* @__PURE__ */ jsx8("div", { className: `pb-3 ${compact ? "pl-3 pr-2" : "px-3 pl-9"}`, children })
      ]
    }
  );
}

// src/AddComponent.tsx
import { Box, Image as ImageIcon3, LayoutPanelTop, Minus, MousePointerClick, Paperclip as Paperclip2, Plus as Plus2, Type } from "lucide-react";
import { jsx as jsx9, jsxs as jsxs9 } from "react/jsx-runtime";
var BLOCK_ICONS = {
  container: Box,
  text: Type,
  section: LayoutPanelTop,
  separator: Minus,
  media_gallery: ImageIcon3,
  file: Paperclip2,
  action_row: MousePointerClick
};
function AddPill({ icon: Icon2, label, title, onClick }) {
  return /* @__PURE__ */ jsxs9(
    "button",
    {
      type: "button",
      onClick,
      title,
      className: "flex items-center gap-1.5 rounded-full border border-border/60 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-dbx-accent-500/60 hover:bg-dbx-accent-500/10 hover:text-foreground",
      children: [
        /* @__PURE__ */ jsx9(Icon2, { className: "h-3.5 w-3.5 text-dbx-accent-400" }),
        label
      ]
    }
  );
}
function AddRow({ children }) {
  return /* @__PURE__ */ jsxs9("div", { className: "flex flex-wrap items-center gap-1.5", children: [
    /* @__PURE__ */ jsxs9("span", { className: "mr-1 flex items-center text-xs text-muted-foreground", children: [
      /* @__PURE__ */ jsx9(Plus2, { className: "mr-1 h-3.5 w-3.5" }),
      " Add"
    ] }),
    children
  ] });
}
function AddComponentCards({ kinds, onAdd }) {
  return /* @__PURE__ */ jsx9(AddRow, { children: kinds.map((k) => /* @__PURE__ */ jsx9(AddPill, { icon: BLOCK_ICONS[k], label: BLOCK_LABELS[k], title: BLOCK_DESCRIPTIONS[k], onClick: () => onAdd(k) }, k)) });
}
function AddComponentBar({ kinds, onAdd }) {
  return /* @__PURE__ */ jsxs9("div", { className: "flex flex-wrap gap-1.5", children: [
    kinds.map((k) => {
      const Icon2 = BLOCK_ICONS[k];
      return /* @__PURE__ */ jsxs9(
        "button",
        {
          type: "button",
          onClick: () => onAdd(k),
          className: "flex items-center gap-1.5 rounded-md border border-border/60 bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-dbx-accent-500/60 hover:text-foreground",
          children: [
            /* @__PURE__ */ jsx9(Icon2, { className: "h-3.5 w-3.5" }),
            BLOCK_LABELS[k]
          ]
        },
        k
      );
    }),
    /* @__PURE__ */ jsxs9("span", { className: "flex items-center text-[11px] text-muted-foreground/60", children: [
      /* @__PURE__ */ jsx9(Plus2, { className: "mr-0.5 h-3 w-3" }),
      " Add inside"
    ] })
  ] });
}

// src/VisualEditor.tsx
import { useEffect as useEffect6, useRef as useRef6, useState as useState5 } from "react";
import { ArrowDown as ArrowDown2, ArrowUp as ArrowUp2, Check as Check2, GripVertical as GripVertical2, LockKeyhole, Percent as Percent2, Plus as Plus3, Redo2, Trash2 as Trash24, Undo2, X as X3 } from "lucide-react";

// src/DiscordPreview.tsx
import { createContext as createContext3, useContext as useContext3 } from "react";
import { ExternalLink } from "lucide-react";

// src/markdown.tsx
import React from "react";
import { jsx as jsx10, jsxs as jsxs10 } from "react/jsx-runtime";
function variablesToMap(vars, syntax = PERCENT_PLACEHOLDERS) {
  const map = {};
  for (const v of vars ?? []) {
    const sample = v.sample ?? wrapVariable(v.name, syntax);
    map[v.name] = sample;
    const snake = v.name.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
    if (snake !== v.name && !(snake in map)) map[snake] = sample;
  }
  return map;
}
function previewVars(vars, syntax = PERCENT_PLACEHOLDERS) {
  return { values: variablesToMap(vars, syntax), syntax };
}
var MENTION_CLS = "bg-[#3e4374] font-medium text-[#dee0fc] hover:bg-[#5865f2]";
function pill(key, label, cls) {
  return /* @__PURE__ */ jsx10("span", { className: `rounded px-1 ${cls}`, children: label }, key);
}
function fillCode(text, vars) {
  return text.replace(variablePattern(vars.syntax, "g"), (match, key) => key in vars.values ? vars.values[key] : match);
}
var MATCHERS = [
  // ``…`` before `…`: Discord's double-backtick inline code (may contain single backticks).
  { re: /``(.+?)``/, build: (m, k, v) => /* @__PURE__ */ jsx10("code", { className: "rounded bg-black/40 px-1 py-0.5 font-mono text-[0.85em]", children: fillCode(m[1], v) }, k) },
  { re: /`([^`]+)`/, build: (m, k, v) => /* @__PURE__ */ jsx10("code", { className: "rounded bg-black/40 px-1 py-0.5 font-mono text-[0.85em]", children: fillCode(m[1], v) }, k) },
  // ***…*** before **…**: otherwise the bold matcher eats two of the three
  // stars and the third shows up as a stray character.
  { re: /\*\*\*([\s\S]+?)\*\*\*/, build: (m, k, v, mn) => /* @__PURE__ */ jsx10("strong", { children: /* @__PURE__ */ jsx10("em", { children: renderInline(m[1], v, k, mn) }) }, k) },
  { re: /\*\*([\s\S]+?)\*\*/, build: (m, k, v, mn) => /* @__PURE__ */ jsx10("strong", { children: renderInline(m[1], v, k, mn) }, k) },
  { re: /__([\s\S]+?)__/, build: (m, k, v, mn) => /* @__PURE__ */ jsx10("u", { children: renderInline(m[1], v, k, mn) }, k) },
  { re: /~~([\s\S]+?)~~/, build: (m, k, v, mn) => /* @__PURE__ */ jsx10("s", { children: renderInline(m[1], v, k, mn) }, k) },
  { re: /\*([\s\S]+?)\*/, build: (m, k, v, mn) => /* @__PURE__ */ jsx10("em", { children: renderInline(m[1], v, k, mn) }, k) },
  { re: /_([\s\S]+?)_/, build: (m, k, v, mn) => /* @__PURE__ */ jsx10("em", { children: renderInline(m[1], v, k, mn) }, k) },
  {
    re: /\[([^\]]+)\]\(([^)]+)\)/,
    // Discord links to http(s) only; anything else (javascript:, data:) is
    // shown as the text it is, never handed to the browser as a link
    build: (m, k, v, mn) => /^https?:\/\//i.test(m[2].trim()) ? /* @__PURE__ */ jsx10("a", { href: m[2].trim(), target: "_blank", rel: "noreferrer", className: "text-[#00a8fc] hover:underline", children: renderInline(m[1], v, k, mn) }, k) : /* @__PURE__ */ jsx10("span", { children: renderInline(m[1], v, k, mn) }, k)
  },
  { re: /<t:(\d+)(?::([tTdDfFR]))?>/, build: (m, k) => pill(k, formatTimestamp(m[1], m[2]), "bg-[#414675] text-[#dee0fc]") },
  { re: /@(everyone|here)/, build: (m, k) => pill(k, `@${m[1]}`, MENTION_CLS) },
  { re: /<@&(\d+)>/, build: (m, k, _v, mn) => pill(k, `@${mn?.roles?.[m[1]] ?? "role"}`, MENTION_CLS) },
  { re: /<#(\d+)>/, build: (m, k, _v, mn) => pill(k, `#${mn?.channels?.[m[1]] ?? "channel"}`, MENTION_CLS) },
  { re: /<@!?(\d+)>/, build: (m, k, _v, mn) => pill(k, `@${mn?.users?.[m[1]] ?? "user"}`, MENTION_CLS) },
  // Flag emoji are two regional indicator letters. Discord draws them with
  // its own emoji set; Windows browsers have no flag glyphs and show "DE"
  // instead, so the preview uses the same Twemoji images Discord ships.
  {
    re: /([\u{1F1E6}-\u{1F1FF}])([\u{1F1E6}-\u{1F1FF}])/u,
    build: (m, k) => {
      const cp = (s) => s.codePointAt(0).toString(16);
      return /* @__PURE__ */ jsx10(
        "img",
        {
          src: `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/${cp(m[1])}-${cp(m[2])}.svg`,
          alt: m[0],
          className: "inline h-[1.2em] w-[1.2em] align-text-bottom"
        },
        k
      );
    }
  },
  {
    re: /<(a?):(\w+):(\d+)>/,
    build: (m, k) => /* @__PURE__ */ jsx10(
      "img",
      {
        src: `https://cdn.discordapp.com/emojis/${m[3]}.${m[1] === "a" ? "gif" : "png"}`,
        alt: `:${m[2]}:`,
        className: "inline h-5 w-5 align-text-bottom"
      },
      k
    )
  },
  {
    re: /(?!)/,
    // replaced per syntax in matchersFor()
    build: (m, k, v, mn) => {
      if (!(m[1] in v.values)) return pill(k, wrapVariable(m[1], v.syntax), "bg-amber-500/20 text-amber-300");
      const lines = String(v.values[m[1]]).split("\n");
      return /* @__PURE__ */ jsx10("span", { title: wrapVariable(m[1], v.syntax), className: "rounded bg-dbx-accent-500/20 px-0.5", children: lines.map((ln, i) => /* @__PURE__ */ jsxs10(React.Fragment, { children: [
        i > 0 && /* @__PURE__ */ jsx10("br", {}),
        renderInline(ln, v, `${k}_${i}`, mn)
      ] }, i)) }, k);
    }
  }
];
var matcherCache = /* @__PURE__ */ new Map();
function matchersFor(syntax) {
  const key = `${syntax.open}|${syntax.close}`;
  let list = matcherCache.get(key);
  if (!list) {
    list = MATCHERS.map((m, i) => i === MATCHERS.length - 1 ? { ...m, re: variablePattern(syntax) } : m);
    matcherCache.set(key, list);
  }
  return list;
}
function formatTimestamp(unix, style) {
  const ms = parseInt(unix, 10) * 1e3;
  if (!Number.isFinite(ms)) return "<timestamp>";
  const d = new Date(ms);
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
        const n = Math.round(abs / unitMs);
        return diff >= 0 ? `in ${n} ${name}${n !== 1 ? "s" : ""}` : `${n} ${name}${n !== 1 ? "s" : ""} ago`;
      }
    }
    return "just now";
  }
  if (style === "t" || style === "T") return d.toLocaleTimeString();
  if (style === "d" || style === "D") return d.toLocaleDateString();
  return d.toLocaleString();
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
      const m = matcher.re.exec(rest);
      if (m && (best === null || m.index < best.at)) best = { at: m.index, m, matcher };
    }
    if (!best) {
      out.push(/* @__PURE__ */ jsx10(React.Fragment, { children: rest }, `${keyPrefix}_t${idx}`));
      break;
    }
    if (best.at > 0) {
      out.push(/* @__PURE__ */ jsx10(React.Fragment, { children: rest.slice(0, best.at) }, `${keyPrefix}_t${idx}`));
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
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^\s*[-*]\s+/.test(line) && !/^-#\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i]) && !/^-#\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        /* @__PURE__ */ jsx10("ul", { className: "my-0.5 list-disc pl-5", children: items.map((it, k) => /* @__PURE__ */ jsx10("li", { children: renderInline(it, vars, `${keyPrefix}li${i}_${k}`, mentions) }, k)) }, `${keyPrefix}b${i}`)
      );
      continue;
    }
    blocks.push(/* @__PURE__ */ jsx10(LineBlock, { line, vars, mentions }, `${keyPrefix}b${i}`));
    i += 1;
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
        /* @__PURE__ */ jsx10("pre", { className: "my-1 overflow-x-auto rounded bg-black/40 p-2 font-mono text-[0.8em]", children: fillCode(body, vars) }, `s${si}`)
      );
      return;
    }
    let textSeg = seg;
    if (si > 0) textSeg = textSeg.replace(/^\n/, "");
    if (si < segments.length - 1) textSeg = textSeg.replace(/\n$/, "");
    if (textSeg === "") return;
    renderTextSegment(textSeg, `s${si}`, vars, mentions, blocks);
  });
  return /* @__PURE__ */ jsx10("div", { className: "leading-[1.375]", children: blocks });
}
function LineBlock({ line, vars, mentions }) {
  if (line.trim() === "") return /* @__PURE__ */ jsx10("div", { className: "h-2" });
  if (line.startsWith("-# "))
    return /* @__PURE__ */ jsx10("div", { className: "text-[0.8em] text-[#949ba4]", children: renderInline(line.slice(3), vars, "i", mentions) });
  if (line.startsWith("### "))
    return /* @__PURE__ */ jsx10("div", { className: "mt-1 text-[1em] font-bold", children: renderInline(line.slice(4), vars, "i", mentions) });
  if (line.startsWith("## "))
    return /* @__PURE__ */ jsx10("div", { className: "mt-1 text-[1.15em] font-bold", children: renderInline(line.slice(3), vars, "i", mentions) });
  if (line.startsWith("# "))
    return /* @__PURE__ */ jsx10("div", { className: "mt-1 text-[1.35em] font-bold", children: renderInline(line.slice(2), vars, "i", mentions) });
  if (line.startsWith("> "))
    return /* @__PURE__ */ jsx10("div", { className: "border-l-2 border-[#4e5058] pl-2 text-[#dbdee1]", children: renderInline(line.slice(2), vars, "i", mentions) });
  return /* @__PURE__ */ jsx10("div", { children: renderInline(line, vars, "i", mentions) });
}

// src/DiscordPreview.tsx
import { Fragment as Fragment5, jsx as jsx11, jsxs as jsxs11 } from "react/jsx-runtime";
var MentionsCtx = createContext3(void 0);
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
  const m = emoji.match(/^<(a?):(\w+):(\d+)>$/);
  if (m) return /* @__PURE__ */ jsx11("img", { src: `https://cdn.discordapp.com/emojis/${m[3]}.${m[1] === "a" ? "gif" : "png"}`, alt: "", className: "h-4 w-4" });
  return /* @__PURE__ */ jsx11("span", { children: emoji });
}
function PreviewButton({ b, interactive = true }) {
  const cls = `inline-flex items-center gap-1 rounded-[3px] px-3 py-1.5 text-sm font-medium ${BTN_CLASS[b.style]} ${b.disabled ? "opacity-50" : ""}`;
  const inner = /* @__PURE__ */ jsxs11(Fragment5, { children: [
    b.emoji && /* @__PURE__ */ jsx11(ButtonEmoji, { emoji: b.emoji }),
    b.label,
    b.style === "link" && /* @__PURE__ */ jsx11(ExternalLink, { className: "h-3 w-3 opacity-70" })
  ] });
  if (interactive && b.style === "link" && b.url && /^https?:\/\//.test(b.url) && !b.disabled) {
    return /* @__PURE__ */ jsx11("a", { href: b.url, target: "_blank", rel: "noreferrer", className: cls, children: inner });
  }
  return /* @__PURE__ */ jsx11("span", { className: cls, children: inner });
}
function resolveUrl(url, vars) {
  return (url ?? "").replace(variablePattern(vars.syntax, "g"), (m, name) => vars.values[name] != null ? String(vars.values[name]) : m);
}
function Accessory({ a, vars }) {
  if (a.kind === "button") return /* @__PURE__ */ jsx11(PreviewButton, { b: a.button });
  const url = resolveUrl(a.url, vars);
  return url && /^https?:\/\//.test(url) ? /* @__PURE__ */ jsx11("img", { src: url, alt: a.description ?? "", className: "h-16 w-16 rounded object-cover" }) : /* @__PURE__ */ jsx11("div", { className: "flex h-16 w-16 items-center justify-center rounded bg-black/30 text-[10px] text-muted-foreground", children: "thumb" });
}
function ImageTile({ url: raw, label, vars, fill = false }) {
  const url = resolveUrl(raw, vars);
  if (!url || !/^https?:\/\//.test(url)) {
    return /* @__PURE__ */ jsx11("div", { className: `flex w-full items-center justify-center rounded bg-black/30 text-xs text-muted-foreground ${fill ? "h-full" : "h-24"}`, children: label || "image" });
  }
  return fill ? /* @__PURE__ */ jsx11("img", { src: url, alt: label ?? "", className: "h-full w-full rounded object-cover" }) : /* @__PURE__ */ jsx11("img", { src: url, alt: label ?? "", className: "block h-auto max-h-[350px] w-full rounded object-contain object-left" });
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
  return Array.from({ length: Math.ceil(count / 3) }, (_, i) => Math.min(3, count - i * 3));
}
function Gallery({ items, vars }) {
  if (items.length === 0) return null;
  if (items.length === 1) return /* @__PURE__ */ jsx11(ImageTile, { url: items[0].url, label: items[0].description, vars });
  if (items.length === 3) {
    return /* @__PURE__ */ jsx11("div", { className: "grid aspect-[3/2] grid-cols-2 grid-rows-2 gap-1", children: items.map((it, i) => /* @__PURE__ */ jsx11("div", { className: `min-h-0 ${i === 0 ? "row-span-2" : ""}`, children: /* @__PURE__ */ jsx11(ImageTile, { url: it.url, label: it.description, vars, fill: true }) }, it.id)) });
  }
  const rows = [];
  let start = 0;
  for (const size of galleryRows(items.length)) {
    rows.push(items.slice(start, start + size));
    start += size;
  }
  return /* @__PURE__ */ jsx11("div", { className: "space-y-1", children: rows.map((row, r) => /* @__PURE__ */ jsx11("div", { className: `grid gap-1 ${row.length === 1 ? "grid-cols-1" : row.length === 2 ? "grid-cols-2" : "grid-cols-3"}`, children: row.map((it) => /* @__PURE__ */ jsx11("div", { className: row.length === 1 ? "aspect-video" : "aspect-square", children: /* @__PURE__ */ jsx11(ImageTile, { url: it.url, label: it.description, vars, fill: true }) }, it.id)) }, r)) });
}
function Child({ node, vars }) {
  const mentions = useContext3(MentionsCtx);
  switch (node.type) {
    case "text":
      return /* @__PURE__ */ jsx11("div", { className: "text-sm text-[#dbdee1]", children: /* @__PURE__ */ jsx11(Markdown, { text: node.content, vars, mentions }) });
    case "separator":
      return node.divider ? /* @__PURE__ */ jsx11("hr", { className: `border-white/10 ${node.spacing === "large" ? "my-3" : "my-1.5"}` }) : /* @__PURE__ */ jsx11("div", { className: node.spacing === "large" ? "h-3" : "h-1.5" });
    case "section":
      return /* @__PURE__ */ jsxs11("div", { className: "flex items-start justify-between gap-3", children: [
        /* @__PURE__ */ jsx11("div", { className: "min-w-0 flex-1 break-words text-sm text-[#dbdee1]", children: node.texts.map((t, i) => /* @__PURE__ */ jsx11(Markdown, { text: t, vars, mentions }, i)) }),
        /* @__PURE__ */ jsx11("div", { className: "shrink-0", children: /* @__PURE__ */ jsx11(Accessory, { a: node.accessory, vars }) })
      ] });
    case "media_gallery":
      return /* @__PURE__ */ jsx11(Gallery, { items: node.items, vars });
    case "file":
      return /* @__PURE__ */ jsxs11("div", { className: "rounded border border-white/10 bg-black/20 px-3 py-2 text-xs text-[#dbdee1]", children: [
        "\u{1F4CE} ",
        node.url.replace(/^attachment:\/\//, ""),
        node.spoiler && /* @__PURE__ */ jsx11("span", { className: "ml-1 text-muted-foreground", children: "(spoiler)" })
      ] });
    case "action_row":
      return /* @__PURE__ */ jsx11("div", { className: "flex flex-wrap gap-2", children: node.buttons.map((b) => /* @__PURE__ */ jsx11(PreviewButton, { b }, b.id)) });
  }
}
function Root({ node, vars, footnote }) {
  if (node.type === "container") {
    const color = hex(node.accentColor);
    return /* @__PURE__ */ jsxs11(
      "div",
      {
        className: "space-y-2 rounded-[4px] bg-[#2b2d31] p-3",
        style: color ? { borderLeft: `4px solid ${color}` } : void 0,
        children: [
          node.children.map((c) => /* @__PURE__ */ jsx11(Child, { node: c, vars }, c.id)),
          footnote && /* @__PURE__ */ jsxs11(Fragment5, { children: [
            /* @__PURE__ */ jsx11("div", { className: "h-px bg-[#3f4147]" }),
            /* @__PURE__ */ jsx11("div", { className: "text-xs text-[#949ba4]", children: renderInline(footnote.replace(/^-# /, ""), vars, "fn") })
          ] })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs11(Fragment5, { children: [
    /* @__PURE__ */ jsx11(Child, { node, vars }),
    footnote && /* @__PURE__ */ jsx11("div", { className: "text-xs text-[#949ba4]", children: renderInline(footnote.replace(/^-# /, ""), vars, "fn") })
  ] });
}
var isHttp = (url) => /^https?:\/\//.test(url);
function fieldRows(fields) {
  const rows = [];
  for (const f of fields) {
    const last = rows[rows.length - 1];
    if (f.inline && last && last.length < 3 && last[0].inline) last.push(f);
    else rows.push([f]);
  }
  return rows;
}
function Icon({ url, size }) {
  return isHttp(url) ? /* @__PURE__ */ jsx11("img", { src: url, alt: "", className: `${size} shrink-0 rounded-full object-cover` }) : /* @__PURE__ */ jsx11("span", { className: `${size} shrink-0 rounded-full bg-black/30` });
}
var footnoteWords = (footnote) => footnote.replace(/^-#\s*/, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
function Embed({ embed: e, vars, footnote }) {
  const mentions = useContext3(MentionsCtx);
  const titleUrl = resolveUrl(e.url, vars);
  const authorUrl = resolveUrl(e.author.url, vars);
  const image = resolveUrl(e.imageUrl, vars);
  const thumb = resolveUrl(e.thumbnailUrl, vars);
  const fields = e.fields.filter((f) => f.name.trim() || f.value.trim());
  const footer = e.footer.text.trim();
  const note = footnote ? footnoteWords(footnote) : "";
  const authorName = /* @__PURE__ */ jsx11(Fragment5, { children: renderInline(e.author.name, vars, `au${e.id}`, mentions) });
  const title = /* @__PURE__ */ jsx11(Fragment5, { children: renderInline(e.title, vars, `ti${e.id}`, mentions) });
  return /* @__PURE__ */ jsxs11("div", { className: "flex max-w-[520px] overflow-hidden rounded-[4px] bg-[#2b2d31]", children: [
    /* @__PURE__ */ jsx11("div", { className: "w-1 shrink-0", style: { background: hex(e.color) ?? "#1e1f22" } }),
    /* @__PURE__ */ jsxs11("div", { className: "min-w-0 flex-1 px-3 pb-3 pt-2", children: [
      /* @__PURE__ */ jsxs11("div", { className: "flex items-start gap-3", children: [
        /* @__PURE__ */ jsxs11("div", { className: "min-w-0 flex-1 space-y-1.5 break-words", children: [
          e.author.name.trim() && /* @__PURE__ */ jsxs11("div", { className: "flex items-center gap-2 text-[13px] font-semibold text-white", children: [
            e.author.iconUrl.trim() && /* @__PURE__ */ jsx11(Icon, { url: resolveUrl(e.author.iconUrl, vars), size: "h-6 w-6" }),
            isHttp(authorUrl) ? /* @__PURE__ */ jsx11("a", { href: authorUrl, target: "_blank", rel: "noreferrer", className: "hover:underline", children: authorName }) : /* @__PURE__ */ jsx11("span", { children: authorName })
          ] }),
          e.title.trim() && (e.url.trim() ? isHttp(titleUrl) ? /* @__PURE__ */ jsx11("a", { href: titleUrl, target: "_blank", rel: "noreferrer", className: "block text-sm font-semibold text-[#00a8fc] hover:underline", children: title }) : /* @__PURE__ */ jsx11("div", { className: "text-sm font-semibold text-[#00a8fc]", children: title }) : /* @__PURE__ */ jsx11("div", { className: "text-sm font-semibold text-white", children: title })),
          e.description.trim() && /* @__PURE__ */ jsx11("div", { className: "text-[13px] text-[#dbdee1]", children: /* @__PURE__ */ jsx11(Markdown, { text: e.description, vars, mentions }) }),
          fields.length > 0 && /* @__PURE__ */ jsx11("div", { className: "space-y-2 pt-0.5", children: fieldRows(fields).map((row) => /* @__PURE__ */ jsx11("div", { className: "grid gap-3", style: { gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }, children: row.map((f) => /* @__PURE__ */ jsxs11("div", { className: "min-w-0 text-[13px]", children: [
            /* @__PURE__ */ jsx11("div", { className: "font-semibold text-white", children: renderInline(f.name, vars, `fn${f.id}`, mentions) }),
            /* @__PURE__ */ jsx11("div", { className: "text-[#dbdee1]", children: /* @__PURE__ */ jsx11(Markdown, { text: f.value, vars, mentions }) })
          ] }, f.id)) }, row[0].id)) })
        ] }),
        e.thumbnailUrl.trim() && (isHttp(thumb) ? /* @__PURE__ */ jsx11("img", { src: thumb, alt: "", className: "h-20 w-20 shrink-0 rounded object-cover" }) : /* @__PURE__ */ jsx11("div", { className: "flex h-20 w-20 shrink-0 items-center justify-center rounded bg-black/30 text-[10px] text-muted-foreground", children: "thumb" }))
      ] }),
      e.imageUrl.trim() && (isHttp(image) ? /* @__PURE__ */ jsx11("img", { src: image, alt: "", className: "mt-3 max-h-72 max-w-full rounded object-contain" }) : /* @__PURE__ */ jsx11("div", { className: "mt-3 flex h-24 items-center justify-center rounded bg-black/30 text-xs text-muted-foreground", children: "image" })),
      (footer || note || e.timestamp) && /* @__PURE__ */ jsxs11("div", { className: "mt-2 flex items-center gap-2 text-[11px] font-medium text-[#dbdee1]", children: [
        footer && e.footer.iconUrl.trim() && /* @__PURE__ */ jsx11(Icon, { url: resolveUrl(e.footer.iconUrl, vars), size: "h-5 w-5" }),
        /* @__PURE__ */ jsxs11("span", { className: "min-w-0 break-words", children: [
          footer && renderInline(e.footer.text, vars, `ft${e.id}`, mentions),
          footer && note && " \xB7 ",
          note,
          (footer || note) && e.timestamp && /* @__PURE__ */ jsx11("span", { className: "mx-1", children: "\u2022" }),
          e.timestamp && `Today at ${(/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
        ] })
      ] }),
      isEmptyEmbed(e) && !e.timestamp && /* @__PURE__ */ jsx11("div", { className: "text-xs text-muted-foreground", children: "Empty embed" })
    ] })
  ] });
}
function EmbedMessage({ model, vars, footnote }) {
  const mentions = useContext3(MentionsCtx);
  const content = model.content ?? "";
  const embeds = model.embeds ?? [];
  const rows = model.components.filter((n) => n.type === "action_row");
  return /* @__PURE__ */ jsxs11("div", { className: "space-y-2", children: [
    !content.trim() && embeds.length === 0 && rows.length === 0 && /* @__PURE__ */ jsx11("div", { className: "text-sm text-muted-foreground", children: "Empty message" }),
    content.trim() && /* @__PURE__ */ jsx11("div", { className: "text-sm text-[#dbdee1]", children: /* @__PURE__ */ jsx11(Markdown, { text: content, vars, mentions }) }),
    embeds.map((e, i) => /* @__PURE__ */ jsx11(Embed, { embed: e, vars, footnote: i === embeds.length - 1 ? footnote : null }, e.id)),
    rows.map((row) => /* @__PURE__ */ jsx11(Child, { node: row, vars }, row.id)),
    footnote && embeds.length === 0 && /* @__PURE__ */ jsx11("div", { className: "text-xs text-[#949ba4]", children: renderInline(footnote.replace(/^-# /, ""), vars, "fn") })
  ] });
}
function MessageComponents({ model, variables, mentions, syntax = PERCENT_PLACEHOLDERS }) {
  const vars = previewVars(variables, syntax);
  return /* @__PURE__ */ jsx11(MentionsCtx.Provider, { value: mentions, children: messageFormat(model) === "embeds" ? /* @__PURE__ */ jsx11(EmbedMessage, { model, vars }) : /* @__PURE__ */ jsx11("div", { className: "space-y-2", children: model.components.map((node) => /* @__PURE__ */ jsx11(Root, { node, vars }, node.id)) }) });
}
function DiscordPreview({
  model,
  variables,
  mentions,
  botName,
  botAvatar,
  watermark,
  watermarkPosition,
  renderBody,
  syntax = PERCENT_PLACEHOLDERS,
  className = ""
}) {
  const vars = previewVars(variables, syntax);
  const markIndex = watermarkPosition === "last-container" ? model.components.map((n) => n.type).lastIndexOf("container") : -1;
  return /* @__PURE__ */ jsx11(MentionsCtx.Provider, { value: mentions, children: /* @__PURE__ */ jsx11("div", { className: `rounded-lg bg-[#313338] p-4 ${className}`, children: /* @__PURE__ */ jsxs11("div", { className: "flex gap-3", children: [
    botAvatar ? /* @__PURE__ */ jsx11("img", { src: botAvatar, alt: "", className: "h-10 w-10 shrink-0 rounded-full object-cover" }) : /* @__PURE__ */ jsx11("div", { className: "h-10 w-10 shrink-0 rounded-full bg-[#5865f2]" }),
    /* @__PURE__ */ jsxs11("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsxs11("div", { className: "mb-1 flex items-center gap-2", children: [
        /* @__PURE__ */ jsx11("span", { className: "text-sm font-medium text-white", children: botName ?? "\u2026" }),
        /* @__PURE__ */ jsx11("span", { className: "rounded bg-[#5865f2] px-1 text-[10px] font-semibold text-white", children: "APP" }),
        /* @__PURE__ */ jsx11("span", { className: "text-xs text-muted-foreground", children: "Today" })
      ] }),
      renderBody ? renderBody(vars) : messageFormat(model) === "embeds" ? /* @__PURE__ */ jsx11(EmbedMessage, { model, vars, footnote: watermark }) : /* @__PURE__ */ jsxs11("div", { className: "space-y-2", children: [
        model.components.length === 0 ? /* @__PURE__ */ jsx11("div", { className: "text-sm text-muted-foreground", children: "Empty message" }) : model.components.map((node, i) => /* @__PURE__ */ jsx11(
          Root,
          {
            node,
            vars,
            footnote: watermark && i === (markIndex < 0 ? model.components.length - 1 : markIndex) ? watermark : null
          },
          node.id
        )),
        watermark && model.components.length === 0 && /* @__PURE__ */ jsx11("div", { className: "text-xs text-[#949ba4]", children: watermark })
      ] })
    ] })
  ] }) }) });
}

// src/VisualEditor.tsx
import { Fragment as Fragment6, jsx as jsx12, jsxs as jsxs12 } from "react/jsx-runtime";
function useVisualHistory(value, change, active) {
  const state = useRef6({ current: value, past: [], future: [] });
  const h = state.current;
  const valid = active && h.current === value;
  useEffect6(() => {
    if (!valid) state.current = { current: value, past: [], future: [] };
  }, [value, valid]);
  function apply(next, stack) {
    stack.push(value);
    if (stack.length > 80) stack.shift();
    h.current = next;
    change(next);
  }
  return {
    commit(next) {
      if (state.current !== h || h.current !== value) return;
      h.future = [];
      apply(next, h.past);
    },
    undo: valid && h.past.length ? () => apply(h.past.pop(), h.future) : void 0,
    redo: valid && h.future.length ? () => apply(h.future.pop(), h.past) : void 0
  };
}
var icon = "inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted/50 disabled:opacity-30";
var panel = "rounded-lg border border-border/60 bg-card p-3 text-foreground";
var caption = "text-xs font-semibold uppercase tracking-wide text-muted-foreground";
function Arrows({ move }) {
  return /* @__PURE__ */ jsxs12(Fragment6, { children: [
    /* @__PURE__ */ jsx12("button", { type: "button", className: icon, title: "Move up", disabled: !move.canUp, onClick: move.up, children: /* @__PURE__ */ jsx12(ArrowUp2, { size: 16 }) }),
    /* @__PURE__ */ jsx12("button", { type: "button", className: icon, title: "Move down", disabled: !move.canDown, onClick: move.down, children: /* @__PURE__ */ jsx12(ArrowDown2, { size: 16 }) })
  ] });
}
function VisualEditor({
  preview,
  compact,
  history,
  issues,
  usage,
  onUpload,
  onUploadFile,
  updateNode,
  deleteNode,
  addRoot,
  addChild,
  dragFor,
  moveFor,
  formatSwitch,
  palette,
  openPalette
}) {
  const { model, variables, watermark } = preview;
  const roots = model.components;
  const containers = roots.filter((n) => n.type === "container");
  const markedContainer = preview.watermarkPosition === "last-container" ? containers.at(-1) : roots.at(-1);
  const [mode, setMode] = useState5("edit");
  const [device, setDevice] = useState5("desktop");
  const [selection, select] = useState5({});
  const parent = containers.find((c) => c.children.some((n) => n.id === selection.id));
  const selected = (parent?.children ?? roots).find((n) => n.id === selection.id);
  const zone = parent?.id ?? "root";
  const move = selected && moveFor(zone, selected.id);
  const settings = useRef6(null);
  const inline = useRef6(null);
  const editing = mode === "edit";
  useEffect6(() => {
    if (!editing || !selection.id) return;
    if (inline.current) {
      inline.current.querySelector('[role="textbox"]')?.focus({ preventScroll: true });
      inline.current.scrollIntoView({ block: "nearest" });
    } else if (compact) settings.current?.scrollIntoView({ block: "nearest" });
  }, [selection, compact, editing]);
  const paletteVisible = !!palette;
  useEffect6(() => {
    if (compact && paletteVisible) settings.current?.scrollIntoView({ block: "start" });
  }, [compact, paletteVisible]);
  function relocate(node, target) {
    if (zone === target || target !== "root" && !containers.some((c) => c.id === target)) return;
    const components = roots.filter((n) => n.id !== node.id).map((n) => {
      if (n.type !== "container") return n;
      if (n.id === target) return { ...n, children: [...n.children, node] };
      if (n.id === zone) return { ...n, children: n.children.filter((c) => c.id !== node.id) };
      return n;
    });
    if (target === "root") components.push(node);
    history.commit({ ...model, components });
  }
  function body(n) {
    return /* @__PURE__ */ jsx12(
      BlockBody,
      {
        node: n,
        variables,
        onUpload,
        onUploadFile,
        onChange: (next) => updateNode(n.id, next)
      }
    );
  }
  function inspector(n) {
    if (n.type === "container") return /* @__PURE__ */ jsx12(ContainerProps, { node: n, onChange: (next) => updateNode(n.id, next) });
    if (n.type === "text") return null;
    if (n.type !== "action_row") return body(n);
    const button = n.buttons.find((b) => b.id === selection.button) ?? n.buttons[0];
    if (!button) return body(n);
    return /* @__PURE__ */ jsxs12(Fragment6, { children: [
      /* @__PURE__ */ jsx12(
        ButtonEditor,
        {
          button,
          variables,
          onChange: (next) => updateNode(n.id, { ...n, buttons: n.buttons.map((b) => b === button ? next : b) })
        },
        button.id
      ),
      n.buttons.length > 1 && /* @__PURE__ */ jsx12(
        "button",
        {
          className: "text-xs text-red-400",
          type: "button",
          onClick: () => updateNode(n.id, { ...n, buttons: n.buttons.filter((b) => b !== button) }),
          children: "Remove button"
        }
      )
    ] });
  }
  function content(n, vars) {
    if (n.type === "text" && n === selected) return /* @__PURE__ */ jsxs12("div", { ref: inline, className: panel, children: [
      body(n),
      /* @__PURE__ */ jsxs12("button", { type: "button", className: "mt-2 flex items-center gap-1 text-xs text-dbx-accent-300", onClick: () => select({}), children: [
        /* @__PURE__ */ jsx12(Check2, { size: 14 }),
        " Done"
      ] })
    ] });
    if (n.type === "action_row") return /* @__PURE__ */ jsxs12("div", { className: "flex flex-wrap gap-2", children: [
      n.buttons.map((b) => /* @__PURE__ */ jsx12(
        "button",
        {
          type: "button",
          onClick: () => select({ id: n.id, button: b.id }),
          className: n === selected && (n.buttons.find((x) => x.id === selection.button) ?? n.buttons[0]) === b ? "rounded ring-2 ring-dbx-accent-300" : "",
          children: /* @__PURE__ */ jsx12(PreviewButton, { b: b.label || b.emoji ? b : { ...b, label: "Button" }, interactive: false })
        },
        b.id
      )),
      n.buttons.length < LIMITS.actionRowButtons && /* @__PURE__ */ jsx12(
        "button",
        {
          type: "button",
          title: "Add button",
          className: icon + " border border-dashed border-white/30",
          onClick: () => {
            const b = makeButton();
            updateNode(n.id, { ...n, buttons: [...n.buttons, b] });
            select({ id: n.id, button: b.id });
          },
          children: /* @__PURE__ */ jsx12(Plus3, { size: 16 })
        }
      )
    ] });
    return /* @__PURE__ */ jsx12(
      "div",
      {
        role: "button",
        tabIndex: 0,
        "aria-label": "Edit " + BLOCK_LABELS[n.type],
        className: "min-h-6 cursor-pointer break-words py-1 text-sm text-[#dbdee1]",
        onClick: (e) => {
          e.preventDefault();
          select({ id: n.id });
        },
        onKeyDown: (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            select({ id: n.id });
          }
        },
        children: /* @__PURE__ */ jsx12("div", { ...{ inert: "" }, className: "pointer-events-none", children: n.type === "text" && !n.content ? "Write a message\u2026" : /* @__PURE__ */ jsx12(Child, { node: n, vars }) })
      }
    );
  }
  function canvas(vars) {
    const mark = watermark && /* @__PURE__ */ jsxs12("div", { className: "flex items-center gap-2 border-t border-white/10 pt-2 text-xs text-[#949ba4]", children: [
      /* @__PURE__ */ jsx12("div", { className: "min-w-0 flex-1", children: renderInline(watermark.replace(/^-# /, ""), vars, "fn") }),
      /* @__PURE__ */ jsx12(LockKeyhole, { size: 13, "aria-label": "Locked" })
    ] });
    function block(n, owner = "root") {
      const drag = dragFor(owner, n.id);
      return /* @__PURE__ */ jsxs12(
        "div",
        {
          onDragOver: drag.onDragOver,
          onDrop: drag.onDrop,
          className: "relative min-w-0 rounded " + (n === selected ? "ring-1 ring-dbx-accent-300" : "hover:ring-1 hover:ring-white/20"),
          style: { opacity: drag.dragging ? 0.5 : 1, boxShadow: drag.overPos ? "0 " + (drag.overPos === "before" ? -2 : 2) + "px #a78bfa" : void 0 },
          children: [
            !compact && /* @__PURE__ */ jsx12(
              "button",
              {
                type: "button",
                title: "Move " + BLOCK_LABELS[n.type],
                draggable: true,
                className: "absolute -left-4 top-1 cursor-grab text-white/40 hover:text-white",
                onClick: () => select({ id: n.id }),
                onDragStart: (e) => drag.onDragStart(e, e.currentTarget.parentElement),
                onDragEnd: drag.onDragEnd,
                children: /* @__PURE__ */ jsx12(GripVertical2, { size: 14 })
              }
            ),
            n.type === "container" ? /* @__PURE__ */ jsxs12(
              "div",
              {
                className: "space-y-2 rounded bg-[#2b2d31] py-3 pl-4 pr-3",
                style: { borderLeft: n.accentColor != null ? "4px solid " + hexOf(n.accentColor) : void 0 },
                children: [
                  /* @__PURE__ */ jsx12("div", { className: "flex justify-end", children: /* @__PURE__ */ jsxs12(
                    "button",
                    {
                      type: "button",
                      className: "rounded bg-white/10 px-2 py-1 text-xs text-[#dbdee1]",
                      onClick: () => select({ id: n.id }),
                      children: [
                        "Container ",
                        containers.indexOf(n) + 1
                      ]
                    }
                  ) }),
                  n.children.map((c) => block(c, n.id)),
                  n === markedContainer && mark,
                  /* @__PURE__ */ jsx12("div", { className: "border-t border-white/10 pt-2", children: /* @__PURE__ */ jsx12(AddComponentBar, { kinds: CHILD_BLOCK_KINDS, onAdd: (k) => select({ id: addChild(n.id, k).id }) }) })
                ]
              }
            ) : content(n, vars)
          ]
        },
        n.id
      );
    }
    return /* @__PURE__ */ jsxs12("div", { className: "space-y-2", children: [
      roots.map((n) => block(n)),
      !roots.length && /* @__PURE__ */ jsx12("p", { className: "text-sm text-[#949ba4]", children: "Add a block below." }),
      markedContainer?.type !== "container" && mark
    ] });
  }
  return /* @__PURE__ */ jsxs12("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxs12("div", { className: "flex flex-wrap items-center gap-2", children: [
      formatSwitch,
      /* @__PURE__ */ jsx12(SegmentToggle, { value: mode, onChange: setMode, options: [{ value: "edit", label: "Edit" }, { value: "test", label: "Preview" }] }),
      editing ? /* @__PURE__ */ jsxs12("div", { className: "ml-auto flex items-center gap-1", children: [
        !!variables?.length && /* @__PURE__ */ jsxs12("button", { type: "button", onClick: openPalette, className: "flex items-center gap-1 text-xs text-dbx-accent-300", children: [
          /* @__PURE__ */ jsx12(Percent2, { size: 14 }),
          " Variables"
        ] }),
        /* @__PURE__ */ jsx12("button", { type: "button", className: icon, title: "Undo", disabled: !history.undo, onClick: history.undo, children: /* @__PURE__ */ jsx12(Undo2, { size: 16 }) }),
        /* @__PURE__ */ jsx12("button", { type: "button", className: icon, title: "Redo", disabled: !history.redo, onClick: history.redo, children: /* @__PURE__ */ jsx12(Redo2, { size: 16 }) })
      ] }) : /* @__PURE__ */ jsx12(SegmentToggle, { value: device, onChange: setDevice, options: [{ value: "desktop", label: "PC" }, { value: "mobile", label: "Mobile" }] })
    ] }),
    editing ? /* @__PURE__ */ jsxs12("div", { className: "grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]", children: [
      /* @__PURE__ */ jsxs12("div", { className: "min-w-0 space-y-3", children: [
        /* @__PURE__ */ jsxs12("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsx12("span", { className: caption, children: "Message" }),
          /* @__PURE__ */ jsxs12("span", { className: "text-xs text-muted-foreground", children: [
            usage.used,
            " / ",
            usage.max,
            " ",
            usage.unit
          ] })
        ] }),
        /* @__PURE__ */ jsx12(DiscordPreview, { ...preview, renderBody: canvas }),
        /* @__PURE__ */ jsx12(AddComponentCards, { kinds: ROOT_BLOCK_KINDS, onAdd: (k) => select({ id: addRoot(k).id }) })
      ] }),
      /* @__PURE__ */ jsxs12("div", { ref: settings, className: "min-w-0 space-y-3 lg:sticky lg:top-0 lg:self-start", children: [
        palette,
        (!compact || selected) && /* @__PURE__ */ jsx12("div", { className: caption, children: "Settings" }),
        selected && move ? /* @__PURE__ */ jsxs12("div", { className: panel + " space-y-3", children: [
          /* @__PURE__ */ jsxs12("div", { className: "flex flex-wrap items-center gap-1", children: [
            parent && /* @__PURE__ */ jsxs12("button", { type: "button", className: "text-xs text-dbx-accent-300", onClick: () => select({ id: parent.id }), children: [
              "Container ",
              containers.indexOf(parent) + 1,
              " \u203A"
            ] }),
            /* @__PURE__ */ jsx12("strong", { className: "mr-auto text-sm", children: BLOCK_LABELS[selected.type] }),
            /* @__PURE__ */ jsx12(Arrows, { move }),
            /* @__PURE__ */ jsx12("button", { type: "button", title: "Close settings", className: icon, onClick: () => select({}), children: /* @__PURE__ */ jsx12(X3, { size: 15 }) })
          ] }),
          inspector(selected),
          selected.type !== "container" && containers.length > 0 && /* @__PURE__ */ jsxs12("label", { className: "block text-xs", children: [
            "Position",
            /* @__PURE__ */ jsxs12(
              "select",
              {
                className: "mt-1 block w-full rounded-md border border-border bg-card p-2 text-sm",
                value: zone,
                onChange: (e) => relocate(selected, e.target.value),
                children: [
                  /* @__PURE__ */ jsx12("option", { value: "root", children: "Outside containers" }),
                  containers.map((c, i) => /* @__PURE__ */ jsxs12("option", { value: c.id, children: [
                    "Container ",
                    i + 1
                  ] }, c.id))
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs12(
            "button",
            {
              type: "button",
              className: "flex items-center gap-2 pt-2 text-xs text-red-400",
              onClick: () => {
                deleteNode(selected.id);
                select({});
              },
              children: [
                /* @__PURE__ */ jsx12(Trash24, { size: 14 }),
                " Remove ",
                BLOCK_LABELS[selected.type]
              ]
            }
          )
        ] }, selected.id) : !compact && /* @__PURE__ */ jsx12("p", { className: panel + " text-sm text-muted-foreground", children: "Select a block to edit it. Click text to write directly in the message." })
      ] })
    ] }) : /* @__PURE__ */ jsxs12("div", { className: device === "mobile" ? "mx-auto max-w-[390px]" : "mx-auto max-w-3xl", children: [
      /* @__PURE__ */ jsx12(DiscordPreview, { ...preview }),
      /* @__PURE__ */ jsx12("p", { className: "mt-2 text-xs text-muted-foreground", children: "Discord may show the message slightly differently on some devices." })
    ] }),
    issues.map((issue, i) => /* @__PURE__ */ jsxs12("p", { className: issue.level === "error" ? "text-xs text-red-400" : "text-xs text-amber-400", children: [
      issue.path,
      ": ",
      issue.message
    ] }, i))
  ] });
}

// src/EmbedEditor.tsx
import { useState as useState7 } from "react";
import { PanelLeft, Plus as Plus4, TextCursorInput } from "lucide-react";

// src/reorder.ts
import { useState as useState6 } from "react";
function reorderList(list, fromId, toId, pos) {
  const from = list.findIndex((x) => x.id === fromId);
  if (from < 0) return list;
  const copy = [...list];
  const [moved] = copy.splice(from, 1);
  let to = copy.findIndex((x) => x.id === toId);
  if (to < 0) return list;
  if (pos === "after") to += 1;
  copy.splice(to, 0, moved);
  return copy;
}
function movePropsIn(list, id, apply) {
  const i = list.findIndex((x) => x.id === id);
  const shift = (dir) => {
    const to = i + dir;
    if (i < 0 || to < 0 || to >= list.length) return;
    const copy = [...list];
    [copy[i], copy[to]] = [copy[to], copy[i]];
    apply(copy);
  };
  return { canUp: i > 0, canDown: i >= 0 && i < list.length - 1, up: () => shift(-1), down: () => shift(1) };
}
function useDragReorder() {
  const [drag, setDrag] = useState6(null);
  const [over, setOver] = useState6(null);
  return function dragPropsFor(zone, id, onReorder) {
    const active = !!drag && drag.zone === zone && drag.id !== id;
    return {
      dragging: drag?.id === id,
      overPos: over && over.zone === zone && over.id === id ? over.pos : null,
      onDragStart: (e, cardEl) => {
        setDrag({ zone, id });
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", id);
        if (cardEl) e.dataTransfer.setDragImage(cardEl, 20, 16);
      },
      // Only show a drop marker while hovering; never reorder mid-drag.
      onDragOver: (e) => {
        if (!active) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        const rect = e.currentTarget.getBoundingClientRect();
        const pos = e.clientY - rect.top < rect.height / 2 ? "before" : "after";
        setOver((prev) => prev && prev.zone === zone && prev.id === id && prev.pos === pos ? prev : { zone, id, pos });
      },
      onDrop: (e) => {
        e.preventDefault();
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

// src/EmbedEditor.tsx
import { jsx as jsx13, jsxs as jsxs13 } from "react/jsx-runtime";
var EMBEDS_ZONE = "embeds";
var ROWS_ZONE = "rows";
function summarizeEmbed(e) {
  const line = (e.title || e.description.split("\n")[0] || e.author.name || e.footer.text).slice(0, 40);
  return line || (e.imageUrl || e.thumbnailUrl ? "image" : "(empty)");
}
function Group({ title, children }) {
  return /* @__PURE__ */ jsxs13("div", { className: "space-y-2 rounded-md border border-border/60 bg-muted/20 p-2", children: [
    /* @__PURE__ */ jsx13(FieldLabel, { children: title }),
    children
  ] });
}
function FieldBody({ field, onChange, variables }) {
  const set = (patch) => onChange({ ...field, ...patch });
  return /* @__PURE__ */ jsxs13("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsx13(TextField, { label: "Name", value: field.name, onChange: (name) => set({ name }), max: LIMITS.embedFieldNameChars }),
    /* @__PURE__ */ jsx13(MarkdownField, { label: "Value", value: field.value, onChange: (value) => set({ value }), variables, rows: 2, max: LIMITS.embedFieldValueChars }),
    /* @__PURE__ */ jsx13(SwitchRow, { label: "Inline (side by side)", checked: field.inline, onChange: (inline) => set({ inline }) })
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
  return /* @__PURE__ */ jsxs13("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsx13(ColorField, { label: "Color", value: embed.color, onChange: (color) => set({ color }) }),
    /* @__PURE__ */ jsxs13(Group, { title: "Author", children: [
      /* @__PURE__ */ jsxs13("div", { className: "grid grid-cols-1 gap-2 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsx13(TextField, { label: "Name", value: embed.author.name, onChange: (name) => set({ author: { ...embed.author, name } }), max: LIMITS.embedAuthorNameChars }),
        /* @__PURE__ */ jsx13(TextField, { label: "Link", value: embed.author.url, onChange: (url) => set({ author: { ...embed.author, url } }), placeholder: "https://example.com" })
      ] }),
      /* @__PURE__ */ jsx13(ImageField, { label: "Icon", value: embed.author.iconUrl, onUpload, onChange: (iconUrl) => set({ author: { ...embed.author, iconUrl } }) })
    ] }),
    /* @__PURE__ */ jsxs13("div", { className: "grid grid-cols-1 gap-2 sm:grid-cols-2", children: [
      /* @__PURE__ */ jsx13(TextField, { label: "Title", value: embed.title, onChange: (title) => set({ title }), max: LIMITS.embedTitleChars }),
      /* @__PURE__ */ jsx13(TextField, { label: "Title link", value: embed.url, onChange: (url) => set({ url }), placeholder: "https://example.com" })
    ] }),
    /* @__PURE__ */ jsx13(MarkdownField, { label: "Description", value: embed.description, onChange: (description) => set({ description }), variables, rows: 4, max: LIMITS.embedDescriptionChars }),
    /* @__PURE__ */ jsxs13("div", { className: "space-y-1.5", children: [
      /* @__PURE__ */ jsxs13(FieldLabel, { children: [
        "Fields ",
        /* @__PURE__ */ jsxs13("span", { className: "ml-1 font-normal normal-case text-muted-foreground/60", children: [
          "\xB7 ",
          embed.fields.length,
          "/",
          LIMITS.embedFields
        ] })
      ] }),
      embed.fields.length > 0 && /* @__PURE__ */ jsx13("div", { className: "divide-y divide-border/40 rounded-md border border-border/50", children: embed.fields.map((f) => /* @__PURE__ */ jsx13(
        BlockCard,
        {
          icon: TextCursorInput,
          title: "Field",
          summary: f.name.slice(0, 40) || "(empty)",
          collapsed: collapsed.has(f.id),
          onToggle: () => toggle(f.id),
          onDelete: () => setFields(embed.fields.filter((x) => x.id !== f.id)),
          drag: fieldDrag(f.id),
          move: movePropsIn(embed.fields, f.id, setFields),
          compact,
          children: /* @__PURE__ */ jsx13(FieldBody, { field: f, variables, onChange: (next) => setFields(embed.fields.map((x) => x.id === f.id ? next : x)) })
        },
        f.id
      )) }),
      embed.fields.length < LIMITS.embedFields && /* @__PURE__ */ jsxs13(Button, { variant: "outline", size: "sm", onClick: () => setFields([...embed.fields, makeEmbedField()]), children: [
        /* @__PURE__ */ jsx13(Plus4, { className: "mr-1 h-3 w-3" }),
        " Add field"
      ] })
    ] }),
    /* @__PURE__ */ jsxs13("div", { className: "grid grid-cols-1 gap-2 sm:grid-cols-2", children: [
      /* @__PURE__ */ jsx13(ImageField, { label: "Image", value: embed.imageUrl, onUpload, onChange: (imageUrl) => set({ imageUrl }) }),
      /* @__PURE__ */ jsx13(ImageField, { label: "Thumbnail", value: embed.thumbnailUrl, onUpload, onChange: (thumbnailUrl) => set({ thumbnailUrl }) })
    ] }),
    /* @__PURE__ */ jsxs13(Group, { title: "Footer", children: [
      /* @__PURE__ */ jsx13(TextField, { label: "Text", value: embed.footer.text, onChange: (text) => set({ footer: { ...embed.footer, text } }), max: LIMITS.embedFooterChars }),
      /* @__PURE__ */ jsx13(ImageField, { label: "Icon", value: embed.footer.iconUrl, onUpload, onChange: (iconUrl) => set({ footer: { ...embed.footer, iconUrl } }) })
    ] }),
    /* @__PURE__ */ jsx13(SwitchRow, { label: "Show the time it was sent", checked: embed.timestamp, onChange: (timestamp) => set({ timestamp }) })
  ] });
}
function EmbedEditor({
  model,
  onChange,
  variables,
  onUploadImage,
  compact
}) {
  const [collapsed, setCollapsed] = useState7(/* @__PURE__ */ new Set());
  const dragFor = useDragReorder();
  const content = model.content ?? "";
  const embeds = model.embeds ?? [];
  const rows = model.components.filter((n) => n.type === "action_row");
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
  return /* @__PURE__ */ jsxs13("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsx13("div", { className: "rounded-lg border border-border/60 bg-card px-3 py-2.5", children: /* @__PURE__ */ jsx13(
      MarkdownField,
      {
        label: "Message text",
        value: content,
        onChange: (c) => emit({ content: c }),
        variables,
        rows: 2,
        max: LIMITS.contentChars,
        placeholder: "Shown above the embeds"
      }
    ) }),
    /* @__PURE__ */ jsxs13("div", { className: "divide-y divide-border/40 overflow-hidden rounded-lg border border-border/60 bg-card", children: [
      embeds.map((e) => /* @__PURE__ */ jsx13(
        BlockCard,
        {
          icon: PanelLeft,
          title: "Embed",
          summary: summarizeEmbed(e),
          accentDot: hexOf(e.color),
          accentBorder: hexOf(e.color),
          collapsed: collapsed.has(e.id),
          onToggle: () => toggle(e.id),
          onDelete: () => setEmbeds(embeds.filter((x) => x.id !== e.id)),
          drag: dragFor(EMBEDS_ZONE, e.id, (fromId, toId, pos) => setEmbeds(reorderList(embeds, fromId, toId, pos))),
          move: movePropsIn(embeds, e.id, setEmbeds),
          compact,
          children: /* @__PURE__ */ jsx13(
            EmbedBody,
            {
              embed: e,
              onChange: (next) => setEmbeds(embeds.map((x) => x.id === e.id ? next : x)),
              variables,
              onUpload: onUploadImage,
              compact,
              dragFor,
              collapsed,
              toggle
            }
          )
        },
        e.id
      )),
      rows.map((row) => /* @__PURE__ */ jsx13(
        BlockCard,
        {
          icon: BLOCK_ICONS.action_row,
          title: BLOCK_LABELS.action_row,
          summary: `${row.buttons.length} button${row.buttons.length !== 1 ? "s" : ""}`,
          collapsed: collapsed.has(row.id),
          onToggle: () => toggle(row.id),
          onDelete: () => setRows(rows.filter((x) => x.id !== row.id)),
          drag: dragFor(ROWS_ZONE, row.id, (fromId, toId, pos) => setRows(reorderList(rows, fromId, toId, pos))),
          move: movePropsIn(rows, row.id, setRows),
          compact,
          children: /* @__PURE__ */ jsx13(BlockBody, { node: row, variables, onChange: (next) => setRows(rows.map((x) => x.id === row.id ? next : x)) })
        },
        row.id
      )),
      embeds.length === 0 && rows.length === 0 && /* @__PURE__ */ jsx13("p", { className: "px-4 py-6 text-center text-sm text-muted-foreground", children: "No embeds yet. Add one below." })
    ] }),
    (canAddEmbed || canAddRow) && /* @__PURE__ */ jsxs13(AddRow, { children: [
      canAddEmbed && /* @__PURE__ */ jsx13(AddPill, { icon: PanelLeft, label: "Embed", title: "A box with a color bar, text, fields and images.", onClick: () => setEmbeds([...embeds, makeEmbed()]) }),
      canAddRow && /* @__PURE__ */ jsx13(AddPill, { icon: BLOCK_ICONS.action_row, label: BLOCK_LABELS.action_row, title: BLOCK_DESCRIPTIONS.action_row, onClick: () => setRows([...rows, makeActionRow()]) })
    ] })
  ] });
}

// src/useCompact.ts
import { useEffect as useEffect7, useState as useState8 } from "react";
function useMediaQuery(query) {
  const [matches, setMatches] = useState8(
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
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p);
    if (overflowY === "auto" || overflowY === "scroll") return p;
  }
  return null;
}
function useVisibleHeight(ref, enabled, inset = 32) {
  const [height, setHeight] = useState8(null);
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
import { Fragment as Fragment7, jsx as jsx14, jsxs as jsxs14 } from "react/jsx-runtime";
var ROOT_ZONE = "root";
var FORMAT_OPTIONS = [
  { value: "embeds", label: "Embed" },
  { value: "components", label: "Components" }
];
function blankMessage(format) {
  return format === "embeds" ? emptyEmbedMessage() : startingMessage();
}
function isBlankMessage(model) {
  if (messageFormat(model) === "embeds") {
    return !(model.content ?? "").trim() && model.components.length === 0 && (model.embeds ?? []).every(isEmptyEmbed);
  }
  const blankNode = (n) => n.type === "text" ? !n.content.trim() : n.type === "container" ? n.children.every(blankNode) : false;
  return model.components.every(blankNode);
}
function summarize(node) {
  switch (node.type) {
    case "container":
      return `${node.children.length} block${node.children.length !== 1 ? "s" : ""}`;
    case "text":
      return node.content.split("\n")[0]?.slice(0, 40) || "(empty)";
    case "section":
      return node.texts[0]?.slice(0, 40) || "(empty)";
    case "separator":
      return node.divider ? "divider" : "spacing";
    case "action_row":
      return `${node.buttons.length} button${node.buttons.length !== 1 ? "s" : ""}`;
    case "media_gallery":
      return `${node.items.length} image${node.items.length !== 1 ? "s" : ""}`;
    case "file":
      return node.url.replace(/^attachment:\/\//, "") || "file";
  }
}
var DEFAULT_FORMATS = ["components"];
function DiscordMessageBuilder({ value: incoming, onChange, editor = "classic", formats = DEFAULT_FORMATS, variables, syntax = PERCENT_PLACEHOLDERS, sampleOverrides, onUploadImage, onUploadFile, botName, botAvatar, watermark, watermarkPosition, integrations, className = "" }) {
  const offered = formats.length > 0 ? formats : DEFAULT_FORMATS;
  const value = useMemo3(
    () => offered.includes(messageFormat(incoming)) || !isBlankMessage(incoming) ? incoming : blankMessage(offered[0]),
    [incoming, offered.join()]
  );
  const format = messageFormat(value);
  const stash = useRef7({});
  const switchable = FORMAT_OPTIONS.filter((o) => offered.includes(o.value) || o.value === format || stash.current[o.value]);
  const switchFormat = (next) => {
    if (next === format) return;
    stash.current[format] = value;
    onChange(stash.current[next] ?? blankMessage(next));
  };
  const [collapsed, setCollapsed] = useState9(/* @__PURE__ */ new Set());
  const dragFor = useDragReorder();
  const compact = useIsCompact();
  const [pane, setPane] = useState9("editor");
  const [paletteOpen, setPaletteOpen] = useState9(false);
  const paletteApi = useMemo3(() => ({ open: () => setPaletteOpen(true) }), []);
  const previewRef = useRef7(null);
  const previewMax = useVisibleHeight(previewRef, !compact);
  const allVariables = useMemo3(
    () => applyVariableSamples(
      mergeVariables(variables).map((v) => ({ ...v, group: v.group ?? "This message" })),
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
  const visual = editor === "visual" && format === "components";
  const history = useVisualHistory(value, onChange, visual);
  const set = (components) => visual ? history.commit({ ...value, components }) : onChange({ components });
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
        if (node.type === "container") return { ...node, children: node.children.map((c) => c.id === id ? next : c) };
        return node;
      })
    );
  }
  function deleteNode(id) {
    set(
      value.components.filter((n) => n.id !== id).map((n) => n.type === "container" ? { ...n, children: n.children.filter((c) => c.id !== id) } : n)
    );
  }
  function addRoot(kind) {
    const block = makeBlock(kind);
    set([...value.components, block]);
    return block;
  }
  function addChild(containerId, kind) {
    const child = makeChildBlock(kind);
    set(value.components.map((n) => n.id === containerId && n.type === "container" ? { ...n, children: [...n.children, child] } : n));
    return child;
  }
  function reorder(zone, fromId, toId, pos) {
    if (zone === ROOT_ZONE) set(reorderList(value.components, fromId, toId, pos));
    else set(value.components.map((n) => n.id === zone && n.type === "container" ? { ...n, children: reorderList(n.children, fromId, toId, pos) } : n));
  }
  function siblingsOf(zone) {
    if (zone === ROOT_ZONE) return value.components;
    const container = value.components.find((n) => n.id === zone && n.type === "container");
    return container?.type === "container" ? container.children : [];
  }
  function moveNode(zone, id, dir) {
    const shift = (list) => {
      const from = list.findIndex((x) => x.id === id);
      const to = from + dir;
      if (from < 0 || to < 0 || to >= list.length) return list;
      const copy = [...list];
      [copy[from], copy[to]] = [copy[to], copy[from]];
      return copy;
    };
    if (zone === ROOT_ZONE) set(shift(value.components));
    else set(value.components.map((n) => n.id === zone && n.type === "container" ? { ...n, children: shift(n.children) } : n));
  }
  function movePropsFor(zone, id) {
    const list = siblingsOf(zone);
    const i = list.findIndex((x) => x.id === id);
    return {
      canUp: i > 0,
      canDown: i >= 0 && i < list.length - 1,
      up: () => moveNode(zone, id, -1),
      down: () => moveNode(zone, id, 1)
    };
  }
  function dragPropsFor(zone, id) {
    return dragFor(zone, id, (fromId, toId, pos) => reorder(zone, fromId, toId, pos));
  }
  function renderBlock(node, zone) {
    const isCollapsed = collapsed.has(node.id);
    const Icon2 = BLOCK_ICONS[node.type];
    if (node.type === "container") {
      const container = node;
      const accent = hexOf(container.accentColor);
      return /* @__PURE__ */ jsx14(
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
          children: /* @__PURE__ */ jsxs14("div", { className: "space-y-3", children: [
            /* @__PURE__ */ jsx14(ContainerProps, { node: container, onChange: (n) => updateNode(node.id, n) }),
            /* @__PURE__ */ jsxs14("div", { className: "divide-y divide-border/40 rounded-md border border-border/50", children: [
              container.children.length === 0 ? /* @__PURE__ */ jsx14("p", { className: "px-3 py-2 text-xs text-muted-foreground", children: "Empty container. Add a block below." }) : container.children.map((child) => renderBlock(child, container.id)),
              /* @__PURE__ */ jsx14("div", { className: "px-3 py-2", children: /* @__PURE__ */ jsx14(AddComponentBar, { kinds: CHILD_BLOCK_KINDS, onAdd: (k) => addChild(container.id, k) }) })
            ] })
          ] })
        },
        node.id
      );
    }
    return /* @__PURE__ */ jsx14(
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
        children: /* @__PURE__ */ jsx14(BlockBody, { node, onChange: (n) => updateNode(node.id, n), variables: allVariables, onUpload: onUploadImage, onUploadFile })
      },
      node.id
    );
  }
  const issues = validate(value);
  const errors = issues.filter((i) => i.level === "error");
  const warnings = issues.filter((i) => i.level === "warning");
  const usage = format === "embeds" ? { used: countEmbedChars(value.embeds ?? []), max: LIMITS.embedTotalChars, unit: "characters" } : { used: countComponents(value.components), max: LIMITS.totalComponents, unit: "components" };
  const showEditor = !compact || pane === "editor";
  const showPreview = !compact || pane === "preview";
  return /* @__PURE__ */ jsx14(BuilderContext.Provider, { value: integrations ?? {}, children: /* @__PURE__ */ jsx14(SyntaxContext.Provider, { value: syntax, children: /* @__PURE__ */ jsx14(PaletteContext.Provider, { value: paletteApi, children: /* @__PURE__ */ jsx14(MentionNamesContext.Provider, { value: previewMentions, children: /* @__PURE__ */ jsx14("div", { className, children: visual ? /* @__PURE__ */ jsx14(
    VisualEditor,
    {
      preview: { model: value, variables: allVariables, syntax, mentions: previewMentions, botName, botAvatar, watermark, watermarkPosition },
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
      dragFor: dragPropsFor,
      moveFor: movePropsFor,
      formatSwitch: switchable.length > 1 && /* @__PURE__ */ jsx14(SegmentToggle, { options: switchable, value: format, onChange: switchFormat }),
      palette: paletteOpen && /* @__PURE__ */ jsx14(VariablePalette, { variables: allVariables, onClose: () => setPaletteOpen(false) }),
      openPalette: () => setPaletteOpen(true)
    }
  ) : /* @__PURE__ */ jsxs14(Fragment7, { children: [
    compact && /* @__PURE__ */ jsx14("div", { className: "mb-3 flex rounded-lg border border-border/60 bg-card p-1 text-sm", children: ["editor", "preview"].map((id) => /* @__PURE__ */ jsxs14(
      "button",
      {
        type: "button",
        onClick: () => setPane(id),
        "aria-pressed": pane === id,
        className: `flex-1 rounded-md py-2 font-medium capitalize transition-colors ${pane === id ? "bg-dbx-accent-600 text-white" : "text-muted-foreground hover:text-foreground"}`,
        children: [
          id,
          id === "preview" && errors.length > 0 && /* @__PURE__ */ jsx14("span", { className: `ml-1.5 rounded px-1.5 py-0.5 text-[11px] ${pane === id ? "bg-white/20" : "bg-red-500/15 text-red-400"}`, children: errors.length })
        ]
      },
      id
    )) }),
    /* @__PURE__ */ jsxs14("div", { className: "grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]", children: [
      /* @__PURE__ */ jsxs14("div", { className: showEditor ? "space-y-3" : "hidden", children: [
        compact && paletteOpen && /* @__PURE__ */ jsx14(VariablePalette, { variables: allVariables, onClose: () => setPaletteOpen(false) }),
        switchable.length > 1 && /* @__PURE__ */ jsx14("div", { className: "w-fit", children: /* @__PURE__ */ jsx14(SegmentToggle, { options: switchable, value: format, onChange: switchFormat }) }),
        format === "embeds" ? /* @__PURE__ */ jsx14(EmbedEditor, { model: value, onChange, variables: allVariables, onUploadImage, compact }) : /* @__PURE__ */ jsxs14(Fragment7, { children: [
          /* @__PURE__ */ jsxs14("div", { className: "divide-y divide-border/40 overflow-hidden rounded-lg border border-border/60 bg-card", children: [
            value.components.map((node) => renderBlock(node, ROOT_ZONE)),
            value.components.length === 0 && /* @__PURE__ */ jsx14("p", { className: "px-4 py-6 text-center text-sm text-muted-foreground", children: "No blocks yet. Add one below." })
          ] }),
          /* @__PURE__ */ jsx14(AddComponentCards, { kinds: ROOT_BLOCK_KINDS, onAdd: addRoot })
        ] })
      ] }),
      /* @__PURE__ */ jsxs14(
        "div",
        {
          ref: previewRef,
          style: previewMax ? { maxHeight: previewMax } : void 0,
          className: `space-y-2 lg:sticky lg:top-4 lg:self-start lg:overflow-y-auto lg:overscroll-contain ${showPreview ? "" : "hidden"}`,
          children: [
            !compact && paletteOpen && /* @__PURE__ */ jsx14(VariablePalette, { variables: allVariables, onClose: () => setPaletteOpen(false) }),
            /* @__PURE__ */ jsxs14("div", { className: "flex items-center justify-between", children: [
              /* @__PURE__ */ jsx14("span", { className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground", children: "Preview" }),
              /* @__PURE__ */ jsxs14("span", { className: "flex items-center gap-3 text-xs text-muted-foreground", children: [
                !paletteOpen && allVariables.length > 0 && // On a phone the list sits above the blocks, so the press
                // goes there instead of opening it out of sight
                /* @__PURE__ */ jsxs14(
                  "button",
                  {
                    type: "button",
                    onClick: () => {
                      setPaletteOpen(true);
                      if (compact) setPane("editor");
                    },
                    className: "flex items-center gap-1 text-dbx-accent-300 hover:text-dbx-accent-200",
                    children: [
                      /* @__PURE__ */ jsx14(Percent3, { className: "h-3 w-3" }),
                      " Variables"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs14("span", { className: usage.used > usage.max ? "text-red-400" : "", children: [
                  usage.used,
                  " / ",
                  usage.max,
                  " ",
                  usage.unit
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsx14(DiscordPreview, { model: value, variables: allVariables, syntax, mentions: previewMentions, botName, botAvatar, watermark, watermarkPosition }),
            /* @__PURE__ */ jsx14("p", { className: "text-[11px] leading-snug text-muted-foreground/70", children: "Discord may show the message slightly differently on some devices." }),
            (errors.length > 0 || warnings.length > 0) && /* @__PURE__ */ jsxs14("div", { className: "space-y-1 rounded-lg border border-border/50 bg-card p-2 text-xs", children: [
              errors.map((e, i) => /* @__PURE__ */ jsxs14("div", { className: "text-red-400", children: [
                "\u25CF ",
                e.path,
                ": ",
                e.message
              ] }, `e${i}`)),
              warnings.map((w, i) => /* @__PURE__ */ jsxs14("div", { className: "text-amber-400", children: [
                "\u25CF ",
                w.path,
                ": ",
                w.message
              ] }, `w${i}`))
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
  deserialize,
  emptyEmbedMessage,
  emptyMessage,
  isEmptyEmbed,
  makeBlock,
  makeContainer,
  makeEmbed,
  makeEmbedField,
  mentionedUserIds,
  mergeVariables,
  messageFormat,
  previewVars,
  serialize,
  serializeJson,
  startingMessage,
  substituteVariables,
  useMentionNames,
  validate,
  variablePattern,
  variablesToMap,
  wrapVariable
};
