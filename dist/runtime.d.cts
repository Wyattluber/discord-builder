import { D as DynamicSource } from './dynamic-DHQr2O3e.cjs';

/** How a variable is written in a stored payload, e.g. `%name%` or `{{name}}`. */
interface PlaceholderSyntax {
    open: string;
    close: string;
}
declare const PERCENT_PLACEHOLDERS: PlaceholderSyntax;
/** Discord's IS_COMPONENTS_V2 message flag (1 << 15). */
declare const COMPONENTS_V2_FLAG: number;
/** A file to upload with the message. */
interface MessageFile {
    name: string;
    data: unknown;
}
/** Finds the media a payload points at and loads it. */
interface MediaResolver {
    /** Matches a stored media URL; capture group 1 is the asset id. */
    match: RegExp;
    /** The asset, or null when there is none (the URL then stays as it is). */
    load: (id: string) => {
        name?: string | null;
        data: unknown;
    } | null | undefined;
}
interface AllowedMentions {
    parse: string[];
    roles?: string[];
    users?: string[];
}
interface PreparedPayload {
    components: unknown[];
    /** Classic message: the embeds that are left. Empty for Components V2. */
    embeds: unknown[];
    /** Classic message: the text above the embeds, undefined when there is none. */
    content?: string;
    /** True for a Components V2 payload; false for a classic one (a stored `embeds` array). */
    componentsV2: boolean;
    files: MessageFile[];
    allowedMentions: AllowedMentions;
}

interface PrepareOptions {
    /** Supply sources now or explicitly defer resolution until after host decoration. */
    sources?: DynamicSource[];
    deferSlots?: boolean;
    /** Trusted template supplying pinned text and placements for a server copy. */
    trustedTemplate?: string | {
        components?: unknown[];
    } | null;
    syntax?: PlaceholderSyntax;
    media?: MediaResolver | null;
}
/** Anything that can send REST requests the way discord.js's `client.rest` does. */
interface RestClient {
    rest: {
        post: (route: `/${string}`, options: {
            body: unknown;
            files?: MessageFile[];
        }) => Promise<unknown>;
        patch: (route: `/${string}`, options: {
            body: unknown;
            files?: MessageFile[];
        }) => Promise<unknown>;
    };
}
interface SendOptions {
    files?: MessageFile[];
    allowedMentions?: AllowedMentions;
}
type Json = any;
/** Matches one placeholder; capture group 1 is the variable name. */
declare function variablePattern(syntax?: PlaceholderSyntax, flags?: string): RegExp;
/** Deep-clones `value`, replacing every placeholder in every string. Unknown names stay as they are. */
declare function substituteVars<T>(value: T, vars: Record<string, unknown>, syntax?: PlaceholderSyntax): T;
/**
 * Walks a payload, finds the media URLs the resolver recognises, loads them
 * and rewrites the URLs to attachment://. MUTATES the payload. Returns the
 * files to upload alongside the message. Without a resolver, URLs are left alone.
 */
declare function collectMediaAttachments(payload: Json, media?: MediaResolver | null): MessageFile[];
/** Sends a Components V2 message via raw REST. Returns the raw message data. */
declare function sendComponentsMessage(client: RestClient, channelId: string, components: unknown[], options?: SendOptions): Promise<unknown>;
/** Edits an existing Components V2 message via raw REST. */
declare function editComponentsMessage(client: RestClient, channelId: string, messageId: string, components: unknown[], options?: SendOptions): Promise<unknown>;
/**
 * Sends what preparePayload returned, in whichever format it is, via raw REST.
 * `options` replaces the payload's own files or allowed mentions where given.
 * Returns the raw message data.
 */
declare function sendPreparedMessage(client: RestClient, channelId: string, prepared: PreparedPayload, options?: SendOptions): Promise<unknown>;
/**
 * Edits an existing message with what preparePayload returned, via raw REST.
 * A classic message can become Components V2 this way; a Components V2
 * message cannot become classic embeds (Discord answers 400), so a host
 * switching that way sends a new message instead.
 */
declare function editPreparedMessage(client: RestClient, channelId: string, messageId: string, prepared: PreparedPayload, options?: SendOptions): Promise<unknown>;
/**
 * Mentions the author wrote into the template themselves may ping; text
 * that arrives through a variable (a member's reason, a form answer) never
 * may. So the allow list is read from the template before substitution:
 * @everyone/@here, each role, each user.
 */
declare function mentionsInTemplate(rawPayload: unknown): AllowedMentions;
/**
 * Prepares a stored payload for sending: substitute variables, drop what did
 * not resolve, resolve media. `rawPayload` is the stored JSON (string or
 * object) with a `components` array, plus `content` and an `embeds` array
 * for a classic message.
 */
declare function preparePayload(rawPayload: unknown, vars: Record<string, unknown>, { syntax, media, sources, deferSlots, trustedTemplate }?: PrepareOptions): PreparedPayload;
/**
 * A stored payload prepared for sending, or null when there is none, it
 * does not parse, or it renders to nothing: the caller then uses its
 * built-in message. `label` names the payload in the log so a broken one
 * can be found.
 */
declare function preparedOrNull(rawPayload: unknown, vars: Record<string, unknown>, options?: PrepareOptions & {
    label?: string;
}): PreparedPayload | null;

export { type AllowedMentions, COMPONENTS_V2_FLAG, type MediaResolver, type MessageFile, PERCENT_PLACEHOLDERS, type PlaceholderSyntax, type PrepareOptions, type PreparedPayload, type RestClient, type SendOptions, collectMediaAttachments, editComponentsMessage, editPreparedMessage, mentionsInTemplate, preparePayload, preparedOrNull, sendComponentsMessage, sendPreparedMessage, substituteVars, variablePattern };
