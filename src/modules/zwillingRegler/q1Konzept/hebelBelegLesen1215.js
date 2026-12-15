// ============================================================
//  HOTFIX 15.12.2026 (REPRISE, correction 10, R21) — LA LECTURE DE LA TRACE D'EXÉCUTION D'UN LEVIER (clé
//  hotfix:hebel_beleg_1215 ; règle pure : src/lib/hotfixHebelBeleg1215.js ; fiche : docs/schalter/hotfix-hebel-beleg-1215.md).
//  Un levier ouvert par « Hebel starten » : le Verlauf de l'app, dans les seuls domaines du levier, du jour de l'ouverture
//  à aujourd'hui (verlaufListe ; le serveur reste juge des droits). Ce qui sort : l'heure, le domaine, le libellé allemand
//  de l'action — jamais l'auteur, le détail, le motif. Lecture tombée ou incomplète (`unvollstaendig`, un domaine
//  illisible) sans trace trouvée : « nicht gelesen » (jamais « ausgeführt », jamais « keine Aktion »).
//  AUS, levier non ouvert, ou rien à lire : aucune lecture, undefined. Rien n'est écrit.
// ============================================================
import { useEffect, useState } from "react";
import { hebelBelegAn, hebelDomaenen, belegFinden } from "../../../lib/hotfixHebelBeleg1215.js";
import { berlinTag } from "../../../lib/dates.js";

let LESER = null;   // bancs et scènes : (domaene, spanne) => entrées ; null : le vrai verlaufListe
export function _hebelBelegLeserFuerBank(fn) { LESER = typeof fn === "function" ? fn : null; }

async function echtLesen(domaene, spanne) {
  const { verlaufListe } = await import("../../../lib/verlauf.js");
  return verlaufListe(domaene, spanne);
}

/**
 * La trace d'un levier ouvert : { art: "beleg", beleg: { ts, domaene, aktion, text } } | { art: "keine" }
 * | { art: "nicht_gelesen" } | { art: "nicht_pruefbar" }. Jamais d'exception.
 */
export async function hebelBelegLesen(hebel, gestartet, { lesen = null, jetzt = new Date(), uebersetzen = (x) => x } = {}) {
  try {
    const doms = hebelDomaenen(hebel);
    if (!doms.length) return { art: "nicht_pruefbar" };
    const t0 = new Date(gestartet);
    if (!Number.isFinite(t0.getTime())) return { art: "nicht_gelesen" };
    const von = berlinTag(t0), bis = berlinTag(jetzt instanceof Date ? jetzt : new Date(jetzt));
    const spanne = von ? { von, bis: bis && bis >= von ? bis : von } : null;
    const lies = lesen || LESER || echtLesen;
    const teile = await Promise.all(doms.map((d) => Promise.resolve().then(() => lies(d, spanne)).then((x) => (Array.isArray(x) ? x : null), () => null)));
    if (teile.every((x) => x === null)) return { art: "nicht_gelesen" };
    const b = belegFinden(teile.flatMap((x) => x || []), { gestartet, domaenen: doms });
    if (!b) return teile.some((x) => x === null || x.unvollstaendig === true) ? { art: "nicht_gelesen" } : { art: "keine" };   // lecture incomplète : jamais « rien trouvé »
    let text = "";
    try { const { aktionLabel } = await import("../../verlauf/aktionen.js"); text = aktionLabel(b.aktion, uebersetzen) || ""; } catch { text = ""; }
    return { art: "beleg", beleg: { ...b, text } };
  } catch { return { art: "nicht_gelesen" }; }
}

/** Le crochet de la boucle : la lecture pour le levier ouvert (undefined : pas lu, ou clé AUS). */
export function useHebelBeleg(s, { an = hebelBelegAn, lesen = null, jetzt = null } = {}) {
  const ein = !!an() && !!s && !!s.hebel && !!s.gestartet;
  const schl = ein ? `${s.hebel.view || ""}|${s.hebel.regel || ""}|${s.hebel.text || ""}|${s.gestartet}` : "";
  const [stand, setStand] = useState(null);
  useEffect(() => {
    if (!schl) return undefined;
    let lebt = true;
    hebelBelegLesen(s.hebel, s.gestartet, { lesen, jetzt: jetzt || new Date() }).then((x) => { if (lebt) setStand({ schl, lesung: x }); });
    return () => { lebt = false; };
  }, [schl]);   // eslint-disable-line react-hooks/exhaustive-deps
  return schl && stand && stand.schl === schl ? stand.lesung : undefined;
}
