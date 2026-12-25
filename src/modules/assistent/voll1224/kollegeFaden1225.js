// S5, 25.12.2026 — DER PRIVATE CHAT ZWEIER KOLLEGEN BRAUCHT EINE GEMEINSAME BAUSTELLE. Die Liste « Team » rechnet die Fäden aus den eigenen Baustellen und ihrem Team
// (chat/privatFaeden.js), und der Server läutet nur, wenn beide dort im Plan stehen (glocke_kollegen_sachverhalt ④b). Früher nahm Wily sonst irgendeine eigene Schicht :
// die Nachricht hieß « erledigt », und der Kollege fand sie nie. PUR.
import { maBaustellen } from "../../chat/logic.js";
import { gleicherName } from "../../../lib/format.js";

/** Die nächste (sonst die letzte offene) Baustelle, auf der beide stehen ; null = keine. Ihr `id` ist der Faden, den auch der Schirm öffnet. */
export function gemeinsameBaustelle(data, ich, kollege) {
  return maBaustellen(data, ich).find((b) => !b.archiviert && b.teamOhneMich.some((m) => gleicherName(m.name, kollege))) || null;
}

/** Der Team-Chat dieser Schicht, so wie ihn die Liste « Team » zeigt : ein Faden je Baustelle und Woche (`b_…`). Wily schrieb in den alten Faden je Tag (`s_…`), den kein Schirm mehr öffnet. */
export function teamFaden(data, ich, weekTag, block) {
  return maBaustellen(data, ich).find((b) => b.weekTag === weekTag && b.blocks.includes(block)) || null;
}
