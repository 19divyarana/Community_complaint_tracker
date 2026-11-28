import { CATEGORY_ICONS, pretty } from "../utils";

export const StatusBadge = ({ s }) => <span className={"badge st-" + s}>{pretty(s)}</span>;
export const PriorityBadge = ({ p }) => <span className={"badge pr-" + p}>{p === "CRITICAL" ? "🔥 " : ""}{p}</span>;
export const CategoryChip = ({ c }) => <span className="badge cat">{CATEGORY_ICONS[c]} {pretty(c)}</span>;
