// Names for the mentions a message carries, so the preview and the text box
// read "@Pepi", "@VIP" and "#rules" instead of "@user", "@role" and
// "#channel": channels and roles from the lists the host already has, users
// looked up once per id through the host.

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Mentions } from "./markdown";
import type { ChannelLite, RoleLite, UserLite } from "./context";
import type { MessageModel } from "./types";

const USER_MENTION = /<@!?(\d{15,25})>/g;

/** The user ids a message mentions, each once. */
export function mentionedUserIds(model: MessageModel): string[] {
  return [...new Set(Array.from(JSON.stringify(model).matchAll(USER_MENTION), (m) => m[1]))];
}

const byId = (list: { id: string; name: string }[] | undefined) => Object.fromEntries((list ?? []).map((x) => [x.id, x.name]));

export function useMentionNames({ model, channels, roles, resolveUsers }: {
  model: MessageModel;
  channels?: ChannelLite[];
  roles?: RoleLite[];
  resolveUsers?: (ids: string[]) => Promise<UserLite[]>;
}): Mentions {
  const [users, setUsers] = useState<Record<string, string>>({});
  // Asked once per id, found or not, so a deleted account is not asked for on every keystroke
  const asked = useRef(new Set<string>());
  const wanted = useMemo(() => mentionedUserIds(model).join(","), [model]);

  useEffect(() => {
    if (!resolveUsers || !wanted) return;
    let active = true;
    // A short wait, so typing an id by hand does not ask for every digit
    const timer = setTimeout(() => {
      const missing = wanted.split(",").filter((id) => !asked.current.has(id));
      if (missing.length === 0) return;
      missing.forEach((id) => asked.current.add(id));
      resolveUsers(missing)
        .then((found) => {
          if (active && found.length > 0) setUsers((prev) => ({ ...prev, ...Object.fromEntries(found.map((u) => [u.id, u.name])) }));
        })
        .catch(() => {});
    }, 300);
    return () => { active = false; clearTimeout(timer); };
  }, [wanted, resolveUsers]);

  const channelNames = useMemo(() => byId(channels), [channels]);
  const roleNames = useMemo(() => byId(roles), [roles]);
  return useMemo(() => ({ channels: channelNames, roles: roleNames, users }), [channelNames, roleNames, users]);
}

/** The names the builder resolved, for the text boxes deep in the tree. */
export const MentionNamesContext = createContext<Mentions | undefined>(undefined);
export const useMentionNamesContext = () => useContext(MentionNamesContext);
