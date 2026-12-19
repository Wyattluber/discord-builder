// Reusable form fields for the builder cards: a markdown field (custom emoji
// shown as images, see EmojiTextarea) with a toolbar (variables, emoji,
// formatting) + live char counter, a plain text field, a labelled switch, a
// segmented toggle, and a lightweight popover.

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AtSign, Bold, Hash, Heading, Image as ImageIcon, Italic, List, Loader2, Paperclip, Percent, Smile, Strikethrough, Upload } from "lucide-react";
import { Button, Input, Switch } from "./ui";
import { EmojiTextarea, type EmojiTextareaHandle } from "./EmojiTextarea";
import type { TemplateVariable } from "./types";
import { useBuilderIntegrations, usePalette, useSyntax, type UserLite } from "./context";
import { closingVariablePattern, partialVariablePattern, variablePattern, wrapVariable } from "./syntax";
import { MediaPicker } from "./MediaPicker";
import { useMentionNamesContext } from "./mentions";
import type { UnicodeEmoji } from "./emoji-data";
import { Images } from "lucide-react";

// The unicode emoji dataset is loaded the first time a picker opens and
// then kept; the toolbar itself must not carry it.
type EmojiSearch = (query: string) => UnicodeEmoji[];
let emojiSearch: EmojiSearch | null = null;
let emojiSearchLoading: Promise<EmojiSearch> | null = null;
function loadEmojiSearch(): Promise<EmojiSearch> {
  if (emojiSearch) return Promise.resolve(emojiSearch);
  emojiSearchLoading ??= import("./emoji-data").then((m) => (emojiSearch = m.searchEmojis));
  return emojiSearchLoading;
}

/** Uploads an image and resolves to its public URL. Injected by the host app. */
export type UploadImageFn = (file: File) => Promise<string>;
/** Uploads any file and resolves to a marker URL. Injected by the host app. */
export type UploadFileFn = (file: File) => Promise<string>;

export function FieldLabel({ children }: { children: ReactNode }) {
  return <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{children}</label>;
}

// ── popover ──────────────────────────────────────────────────────
export function Popover({
  trigger,
  children,
  align = "end",
}: {
  trigger: ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "start" | "end";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block">
      <span onClick={() => setOpen((o) => !o)}>{trigger}</span>
      {open && (
        <div
          // No scrolling here: every panel below brings its own scroll area,
          // and a second one around it produced a bar inside a bar plus a
          // sideways bar once the first one claimed its width.
          className={`absolute z-50 mt-1 rounded-md border border-border/60 bg-popover p-2 shadow-lg ${
            align === "end" ? "right-0" : "left-0"
          }`}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

function ToolbarButton({ title, onClick, children }: { title: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      // Taller, not wider, on touch: a 32px tap target that still leaves the
      // whole toolbar on one row inside a nested card.
      className="flex h-8 w-6 items-center justify-center rounded text-muted-foreground hover:bg-muted/50 hover:text-foreground sm:h-6"
    >
      {children}
    </button>
  );
}

function customEmojiUrl(id: string, animated: boolean) {
  return `https://cdn.discordapp.com/emojis/${id}.${animated ? "gif" : "png"}`;
}

/** Variables whose value is an image URL get a small picture marker. */
function isImageVariable(name: string) {
  return /avatar|icon|image/i.test(name);
}

// Group template variables by their `group`, preserving first-seen order.
function groupVariables(vars: TemplateVariable[]): [string, TemplateVariable[]][] {
  const order: string[] = [];
  const map = new Map<string, TemplateVariable[]>();
  for (const v of vars) {
    const g = v.group ?? "Variables";
    if (!map.has(g)) { map.set(g, []); order.push(g); }
    map.get(g)!.push(v);
  }
  return order.map((g) => [g, map.get(g)!] as [string, TemplateVariable[]]);
}

// Emoji picker: the unicode set and the server's own emoji as two tabs, so
// neither list has to be scrolled past to reach the other. The server tab
// only exists where there are server emoji; a pick writes <:name:id>.
export function EmojiGrid({ onPick }: { onPick: (e: string) => void }) {
  const { emojis } = useBuilderIntegrations();
  const server = emojis ?? [];
  const [tab, setTab] = useState<"standard" | "server">("standard");
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  // A function as initial state would be called by React, so wrap it
  const [search, setSearch] = useState<EmojiSearch | null>(() => emojiSearch);
  useEffect(() => {
    if (search) return;
    let active = true;
    loadEmojiSearch().then((fn) => { if (active) setSearch(() => fn); });
    return () => { active = false; };
  }, [search]);

  const uni = search ? search(q) : [];
  const srv = query ? server.filter((e) => e.name.toLowerCase().includes(query)) : server;
  const showing = server.length > 0 ? tab : "standard";

  return (
    <div className="w-[min(18rem,calc(100vw-3rem))]">
      {server.length > 0 && (
        <div className="mb-1.5 flex gap-1 rounded-md bg-muted/30 p-0.5 text-xs">
          {([["standard", "Standard"], ["server", `Server (${server.length})`]] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-pressed={showing === id}
              className={`flex-1 rounded px-2 py-1 font-medium transition-colors ${
                showing === id ? "bg-dbx-accent-600 text-white" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={showing === "server" ? "Search server emoji…" : "Search emoji…"}
        className="mb-1.5 h-7 text-xs"
      />
      {/* pr-1 keeps the scrollbar off the last column */}
      <div className="max-h-52 overflow-y-auto overscroll-contain pr-1">
        {showing === "standard" ? (
          !search ? (
            <p className="flex items-center gap-1.5 px-1 py-2 text-xs text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" /> Loading emoji…</p>
          ) : uni.length > 0 ? (
            <div className="grid grid-cols-7 justify-items-center gap-0.5 sm:grid-cols-8">
              {uni.map((e) => (
                <button key={e.char} type="button" title={e.keywords} onClick={() => onPick(e.char)} className="flex h-8 w-8 items-center justify-center rounded text-base hover:bg-muted/50 sm:h-7 sm:w-7">{e.char}</button>
              ))}
            </div>
          ) : (
            <p className="px-1 py-2 text-xs text-muted-foreground">No emoji found.</p>
          )
        ) : srv.length > 0 ? (
          <div className="grid grid-cols-7 justify-items-center gap-0.5 sm:grid-cols-8">
            {srv.map((e) => (
              <button key={e.id} type="button" title={e.name} onClick={() => onPick(`<${e.animated ? "a" : ""}:${e.name}:${e.id}>`)} className="flex h-8 w-8 items-center justify-center rounded hover:bg-muted/50 sm:h-7 sm:w-7">
                <img src={customEmojiUrl(e.id, e.animated)} alt={e.name} loading="lazy" onError={(ev) => { ev.currentTarget.style.visibility = "hidden"; }} className="h-6 w-6 object-contain" />
              </button>
            ))}
          </div>
        ) : (
          <p className="px-1 py-2 text-xs text-muted-foreground">No server emoji found.</p>
        )}
      </div>
    </div>
  );
}

// Names that begin with what was typed come first, then the ones that contain
// it; emoji and marks in front ("🚨 | support") do not count as the beginning
function ranked<T extends { name: string }>(list: T[], query: string, limit: number): T[] {
  const q = query.trim().toLowerCase();
  const bare = (name: string) => name.toLowerCase().replace(/^[^\p{L}\p{N}]+/u, "");
  return list
    .map((item) => ({ item, score: bare(item.name).startsWith(q) ? 0 : item.name.toLowerCase().includes(q) ? 1 : -1 }))
    .filter((r) => r.score >= 0)
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((r) => r.item);
}

/** Every channel a message may name: the host's full list, or the channels it posts to. */
function useNameableChannels() {
  const { channels, mentionChannels } = useBuilderIntegrations();
  return mentionChannels ?? channels ?? [];
}

/** Server members as they are searched, a few at a time, after a short wait. */
function useUserSearch(query: string | null) {
  const { searchUsers } = useBuilderIntegrations();
  const [results, setResults] = useState<UserLite[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const q = query?.trim() ?? "";
    if (!searchUsers || q.length < 1) { setResults([]); setBusy(false); return; }
    let active = true;
    setBusy(true);
    const t = setTimeout(async () => {
      try { const r = await searchUsers(q); if (active) setResults(r); }
      catch { if (active) setResults([]); }
      finally { if (active) setBusy(false); }
    }, 250);
    return () => { active = false; clearTimeout(t); };
  }, [query, searchUsers]);
  return { results, busy };
}

function ChannelPicker({ onPick }: { onPick: (id: string) => void }) {
  const channels = useNameableChannels();
  const [q, setQ] = useState("");
  const list = ranked(channels, q, 60);
  return (
    <div className="w-[min(14rem,calc(100vw-3rem))]">
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search channels…" className="mb-1 h-7 text-xs" />
      <div className="max-h-48 overflow-auto overscroll-contain">
        {list.map((c) => (
          <button key={c.id} type="button" onClick={() => onPick(c.id)} className="block w-full truncate rounded px-1 py-1 text-left text-xs hover:bg-muted/50"># {c.name}</button>
        ))}
        {list.length === 0 && <p className="px-1 py-2 text-xs text-muted-foreground">No channels found.</p>}
      </div>
    </div>
  );
}

const roleColor = (color?: string | null) => (color && color !== "#000000" ? color : undefined);

/** Members and roles to mention; picks the token to insert. */
function MentionPicker({ onPick }: { onPick: (token: string) => void }) {
  const { roles, searchUsers } = useBuilderIntegrations();
  const [q, setQ] = useState("");
  const { results, busy } = useUserSearch(q);
  const roleHits = ranked(roles ?? [], q, 30);
  return (
    <div className="w-[min(15rem,calc(100vw-3rem))]">
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={searchUsers ? (roles?.length ? "Search members and roles…" : "Search members…") : "Search roles…"}
        className="mb-1 h-7 text-xs"
      />
      <div className="max-h-48 overflow-auto overscroll-contain">
        {busy && <p className="px-1 py-2 text-xs text-muted-foreground">Searching…</p>}
        {!busy && results.map((u) => (
          <button key={u.id} type="button" onClick={() => onPick(`<@${u.id}>`)} className="flex w-full items-center gap-2 rounded px-1 py-1 text-left text-xs hover:bg-muted/50">
            {u.avatar ? <img src={u.avatar} alt="" className="h-5 w-5 rounded-full" /> : <span className="h-5 w-5 rounded-full bg-muted" />}
            <span className="truncate">{u.name}</span>
          </button>
        ))}
        {roleHits.map((r) => (
          <button key={r.id} type="button" onClick={() => onPick(`<@&${r.id}>`)} className="flex w-full items-center gap-2 rounded px-1 py-1 text-left text-xs hover:bg-muted/50">
            <AtSign className="h-3.5 w-3.5 shrink-0" style={{ color: roleColor(r.color) }} />
            <span className="truncate">{r.name}</span>
          </button>
        ))}
        {!busy && results.length === 0 && roleHits.length === 0 && (
          <p className="px-1 py-2 text-xs text-muted-foreground">{q.trim() ? "Nothing found." : "Type a name."}</p>
        )}
      </div>
    </div>
  );
}

/** One entry in the list at the caret. */
interface Suggestion {
  key: string;
  /** What replaces the typed mark and name. */
  insert: string;
  kind: "variable" | "channel" | "user" | "role";
  label: string;
  group?: string;
  detail?: string;
  avatar?: string | null;
  color?: string | null;
  image?: boolean;
}

// ── markdown field with toolbar + counter ────────────────────────
export function MarkdownField({
  label = "Content",
  value,
  onChange,
  variables,
  rows = 4,
  inline = false,
  inputRef,
  max = 4000,
  placeholder,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  variables?: TemplateVariable[];
  rows?: number;
  inline?: boolean;
  inputRef?: React.RefObject<EmojiTextareaHandle>;
  max?: number;
  placeholder?: string;
}) {
  const local = useRef<EmojiTextareaHandle>(null);
  const ref = inputRef ?? local;
  const { roles, searchUsers } = useBuilderIntegrations();
  const channels = useNameableChannels();
  const names = useMentionNamesContext();
  const palette = usePalette();
  const syntax = useSyntax();

  // Suggestions at the caret, the way Discord offers them: the opening mark
  // ("%") lists variables, "#" channels and "@" members and roles, filtered
  // by what follows. Enter/Tab inserts, Escape dismisses.
  const [ac, setAc] = useState<{ kind: "variable" | "channel" | "mention"; prefix: string; start: number; end: number } | null>(null);
  const [acIndex, setAcIndex] = useState(0);
  const { results: userHits } = useUserSearch(ac?.kind === "mention" ? ac.prefix : null);

  const suggestions = useMemo<Suggestion[]>(() => {
    if (!ac) return [];
    if (ac.kind === "variable") {
      return (variables ?? [])
        .filter((v) => v.name.toLowerCase().startsWith(ac.prefix.toLowerCase()))
        .slice(0, 8)
        .map((v) => ({
          key: v.name, insert: wrapVariable(v.name, syntax), kind: "variable", label: wrapVariable(v.name, syntax),
          group: v.group ?? "Message", detail: v.description, image: isImageVariable(v.name),
        }));
    }
    if (ac.kind === "channel") {
      return ranked(channels, ac.prefix, 8).map((c) => ({ key: c.id, insert: `<#${c.id}>`, kind: "channel", label: c.name }));
    }
    return [
      ...userHits.slice(0, 5).map((u): Suggestion => ({ key: `u${u.id}`, insert: `<@${u.id}>`, kind: "user", label: u.name, avatar: u.avatar })),
      ...ranked(roles ?? [], ac.prefix, 6).map((r): Suggestion => ({ key: `r${r.id}`, insert: `<@&${r.id}>`, kind: "role", label: r.name, color: r.color })),
    ];
  }, [ac, variables, syntax, channels, roles, userHits]);

  function refreshAutocomplete(text: string, caret: number) {
    const before = text.slice(0, caret);
    if (variables && variables.length > 0) {
      // Suggest only inside a variable that is still being typed: an opening
      // mark with word characters up to the caret. Finished placeholders
      // before the caret are blanked out first, so their closing mark never
      // counts as the start of a new one, and a stray % in running text
      // ("100%") does not flip the reading of every mark after it.
      const blanked = before.replace(variablePattern(syntax, "g"), (m) => " ".repeat(m.length));
      const m = partialVariablePattern(syntax).exec(blanked);
      // The caret sitting inside a finished variable is editing, not typing a new one
      if (m && !closingVariablePattern(syntax).test(text.slice(caret))) {
        setAc({ kind: "variable", prefix: m[1], start: caret - m[1].length - syntax.open.length, end: caret });
        setAcIndex(0);
        return;
      }
    }
    // A mark at the start of a word, as in Discord: "a@b", "-#" and "##" stay text
    const m = /(?:^|[\s(*_~>|])([#@])([^\s#@<>`*_~|]{0,32})$/.exec(before);
    const offered = m && (m[1] === "#" ? channels.length > 0 : (roles?.length ?? 0) > 0 || !!searchUsers);
    if (m && offered) {
      setAc({ kind: m[1] === "#" ? "channel" : "mention", prefix: m[2], start: caret - m[2].length - 1, end: caret });
      setAcIndex(0);
      return;
    }
    setAc(null);
  }

  function accept(s: Suggestion) {
    if (!ac) return;
    // A mention gets the space Discord puts after it
    const text = s.insert + (s.kind !== "variable" && value[ac.end] !== " " ? " " : "");
    setAc(null);
    edit(`${value.slice(0, ac.start)}${text}${value.slice(ac.end)}`, ac.start + text.length);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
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

  // Every toolbar change goes through the field: one undo step, focus and
  // selection back where they belong
  function edit(next: string, start: number, end = start) {
    if (ref.current) ref.current.edit(next, start, end);
    else onChange(next.slice(0, max));
  }

  function selection() {
    return ref.current?.getSelection() ?? { start: value.length, end: value.length };
  }

  function insert(text: string) {
    const { start, end } = selection();
    edit(value.slice(0, start) + text + value.slice(end), start + text.length);
  }

  function wrap(token: string, token2 = token) {
    const { start, end } = selection();
    const sel = value.slice(start, end) || "text";
    edit(value.slice(0, start) + token + sel + token2 + value.slice(end), start + token.length, start + token.length + sel.length);
  }

  function prefixLine(prefix: string) {
    const { start } = selection();
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    edit(value.slice(0, lineStart) + prefix + value.slice(lineStart), start + prefix.length);
  }

  const active = Math.min(acIndex, Math.max(0, suggestions.length - 1));

  return (
    <div className="min-w-0 space-y-1">
      {/* Narrow cards would push the toolbar past the card edge, so label and
          toolbar wrap onto their own rows instead of scrolling sideways. */}
      {!inline && <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <FieldLabel>
          {label} <span className="ml-1 font-normal normal-case text-muted-foreground/60">· {value.length}/{max}</span>
        </FieldLabel>
        <div className="flex flex-wrap items-center justify-end gap-0.5">
          {variables && variables.length > 0 && (
            // Opens the palette next to the preview
            <ToolbarButton title="Variables" onClick={palette.open}><Percent className="h-3.5 w-3.5" /></ToolbarButton>
          )}
          <Popover trigger={<ToolbarButton title="Insert emoji" onClick={() => {}}><Smile className="h-3.5 w-3.5" /></ToolbarButton>}>
            {(close) => <EmojiGrid onPick={(e) => { insert(e); close(); }} />}
          </Popover>
          {searchUsers || roles?.length ? (
            <Popover trigger={<ToolbarButton title="Mention a member or role" onClick={() => {}}><AtSign className="h-3.5 w-3.5" /></ToolbarButton>}>
              {(close) => <MentionPicker onPick={(token) => { insert(`${token} `); close(); }} />}
            </Popover>
          ) : (
            <ToolbarButton title="Mention" onClick={() => insert("<@USER_ID>")}><AtSign className="h-3.5 w-3.5" /></ToolbarButton>
          )}
          {channels.length > 0 ? (
            <Popover trigger={<ToolbarButton title="Mention a channel" onClick={() => {}}><Hash className="h-3.5 w-3.5" /></ToolbarButton>}>
              {(close) => <ChannelPicker onPick={(id) => { insert(`<#${id}> `); close(); }} />}
            </Popover>
          ) : (
            <ToolbarButton title="Channel" onClick={() => insert("<#CHANNEL_ID>")}><Hash className="h-3.5 w-3.5" /></ToolbarButton>
          )}
          <span className="mx-0.5 h-4 w-px bg-border/60" />
          <ToolbarButton title="Bold" onClick={() => wrap("**")}><Bold className="h-3.5 w-3.5" /></ToolbarButton>
          <ToolbarButton title="Italic" onClick={() => wrap("*")}><Italic className="h-3.5 w-3.5" /></ToolbarButton>
          <ToolbarButton title="Strikethrough" onClick={() => wrap("~~")}><Strikethrough className="h-3.5 w-3.5" /></ToolbarButton>
          <ToolbarButton title="Heading" onClick={() => prefixLine("## ")}><Heading className="h-3.5 w-3.5" /></ToolbarButton>
          <ToolbarButton title="Bullet list" onClick={() => prefixLine("- ")}><List className="h-3.5 w-3.5" /></ToolbarButton>
        </div>
      </div>}
      <div className="relative">
        <EmojiTextarea
          inline={inline}
          ref={ref}
          rows={rows}
          max={max}
          value={value}
          placeholder={placeholder}
          ariaLabel={label}
          onChange={onChange}
          onCaret={refreshAutocomplete}
          onKeyDown={onKeyDown}
          onBlur={() => setAc(null)}
          mentions={names}
        />
        {ac && suggestions.length > 0 && (
          <div className="absolute left-0 top-full z-50 mt-1 w-96 max-w-[calc(100vw-3rem)] rounded-md border border-border/60 bg-popover p-1 shadow-lg">
            {suggestions.map((s, i) => (
              <button
                key={s.key}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => accept(s)}
                className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs ${
                  i === active ? "bg-muted/50" : "hover:bg-muted/50"
                }`}
              >
                {s.kind === "variable" ? (
                  <>
                    {s.image && <ImageIcon className="h-3 w-3 shrink-0 text-muted-foreground" />}
                    <span className="shrink-0 font-mono font-semibold text-amber-300">{s.label}</span>
                    <span className="shrink-0 rounded bg-dbx-accent-500/15 px-1 py-px text-[9px] font-bold uppercase tracking-wide text-dbx-accent-300">
                      {s.group}
                    </span>
                    {s.detail && (
                      <span className="ml-auto min-w-0 truncate text-right text-[10px] text-muted-foreground">{s.detail}</span>
                    )}
                  </>
                ) : (
                  <>
                    {s.kind === "channel" && <Hash className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
                    {s.kind === "role" && <AtSign className="h-3.5 w-3.5 shrink-0" style={{ color: roleColor(s.color) ?? undefined }} />}
                    {s.kind === "user" && (s.avatar
                      ? <img src={s.avatar} alt="" className="h-5 w-5 shrink-0 rounded-full" />
                      : <span className="h-5 w-5 shrink-0 rounded-full bg-muted" />)}
                    <span className="min-w-0 truncate">{s.label}</span>
                    {s.kind === "role" && <span className="ml-auto shrink-0 text-[10px] text-muted-foreground">Role</span>}
                  </>
                )}
              </button>
            ))}
            <p className="border-t border-border/60 px-2 pb-0.5 pt-1 text-[10px] text-muted-foreground">
              Enter to insert, Esc to close
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  max,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  max?: number;
}) {
  return (
    <div className="space-y-1">
      <FieldLabel>
        {label}
        {max != null && <span className="ml-1 font-normal normal-case text-muted-foreground/60">· {value.length}/{max}</span>}
      </FieldLabel>
      <Input value={value} placeholder={placeholder} onChange={(e) => onChange(max != null ? e.target.value.slice(0, max) : e.target.value)} />
    </div>
  );
}

export function SwitchRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-2 py-1">
      <span className="min-w-0 text-xs text-muted-foreground">{label}</span>
      <span className="shrink-0"><Switch checked={checked} onCheckedChange={onChange} /></span>
    </label>
  );
}

export function SegmentToggle<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1 rounded-md border border-border/60 bg-muted/20 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
            value === o.value ? "bg-dbx-accent-600 text-white" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ── image field: URL input + upload button + thumbnail preview ───
export function ImageField({
  label,
  value,
  onChange,
  onUpload,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onUpload?: UploadImageFn;
  placeholder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const { media } = useBuilderIntegrations();

  async function handleFile(file?: File | null) {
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
  return (
    <div className="space-y-1">
      <FieldLabel>{label}</FieldLabel>
      <div className="flex items-start gap-2">
        {isImg ? (
          <img src={value} alt="" className="h-12 w-12 shrink-0 rounded border border-border/60 object-cover" />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded border border-border/60 bg-muted/30 text-muted-foreground">
            <ImageIcon className="h-5 w-5" />
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-1.5">
          <Input value={value} placeholder={placeholder ?? "https://…/image.png"} onChange={(e) => onChange(e.target.value)} />
          <div className="flex flex-wrap gap-1.5">
            {onUpload && (
              <>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/gif,image/webp"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
                <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
                  {busy ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Upload className="mr-1 h-3 w-3" />}
                  {busy ? "Uploading…" : "Upload image"}
                </Button>
              </>
            )}
            {media && (
              <Button type="button" variant="outline" size="sm" onClick={() => setPickerOpen(true)}>
                <Images className="mr-1 h-3 w-3" /> Library
              </Button>
            )}
          </div>
          {error && <p className="text-[11px] text-red-400">{error}</p>}
        </div>
      </div>
      {media && <MediaPicker media={media} open={pickerOpen} onOpenChange={setPickerOpen} onSelect={onChange} />}
    </div>
  );
}

// ── file field: any file, upload + filename display ──────────────
export function FileField({
  label,
  value,
  onChange,
  onUpload,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onUpload?: UploadFileFn;
  placeholder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file?: File | null) {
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
  return (
    <div className="space-y-1">
      <FieldLabel>{label}</FieldLabel>
      <div className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/20 px-2 py-1.5">
        <Paperclip className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate text-sm">{fileName || <span className="text-muted-foreground">No file</span>}</span>
        {onUpload && (
          <>
            <input ref={inputRef} type="file" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
            <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
              {busy ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Upload className="mr-1 h-3 w-3" />}
              {busy ? "Uploading…" : "Upload file"}
            </Button>
          </>
        )}
      </div>
      <Input value={value} placeholder={placeholder ?? "attachment://file.png"} onChange={(e) => onChange(e.target.value)} />
      {error && <p className="text-[11px] text-red-400">{error}</p>}
    </div>
  );
}
