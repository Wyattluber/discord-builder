type Pin = "top" | "bottom";
type Raw = Record<string, any>;
/** Only the trusted template decides what is fixed. Keep server content in
 * the middle. Container positions correspond by ordinal, including after a
 * paste. If a target is missing, recreate only its shell and fixed children. */
declare function applyTemplatePins(components: Raw[], trusted?: Raw[]): Raw[];

type Layout = "auto" | "buttons" | "overflow" | "select";
type Appearance = {
    label?: string;
    emoji?: string;
    style?: number;
};
interface Placement {
    source: string;
    layout?: Layout;
    visible?: number;
    overrides?: Record<string, Appearance>;
}
type SlotNode = Placement & {
    type: "slot";
    id: string;
    pin?: Pin;
};
type Action = {
    key?: string;
    custom_id: string;
    label: string;
    style: number;
    emoji?: {
        id?: string;
        name: string;
        animated?: boolean;
    };
    disabled?: boolean;
    value?: string;
    description?: string;
};
interface DynamicSource {
    key: string;
    label: string;
    /** Required sources without a placement retain the legacy trailing position. */
    required?: boolean;
    actions?: Action[];
    /** A trusted list of Discord blocks, not read from the template. */
    content?: Component[];
    select?: {
        custom_id: string;
        placeholder: string;
    };
    defaultLayout?: Exclude<Layout, "auto">;
    overflow?: boolean;
    customize?: boolean;
}
type Component = Record<string, any>;
declare function placement(raw: Component): Placement;
declare function sourceBlocks(source: DynamicSource, raw: Placement, inside?: boolean): Component[];
/** Count actual components, including children, accessories and overflow entries. */
declare function countRendered(list: Component[]): number;
/** Resolve each registered source once, even after paste or malformed input.
 * A missing, optional or foreign placement never grants an action. */
declare function resolveSlots(list: Component[], sources: DynamicSource[], checkLimit?: boolean): Component[];

export { type Action as A, type DynamicSource as D, type Layout as L, type Pin as P, type SlotNode as S, type Appearance as a, type Placement as b, applyTemplatePins as c, countRendered as d, placement as p, resolveSlots as r, sourceBlocks as s };
