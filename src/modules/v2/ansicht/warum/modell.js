// ============================================================
//  V2-MZ · Lot C · warum/modell.js — « Warum? » (concept 5.2) : le schéma à afficher quand un utilisateur demande pourquoi.
//  PUR : aucun React, aucune lecture, aucune écriture, aucune horloge.
//
//   Engagement (Baustelle, Team) ── Schicht (jour, heure)
//        ├─ Funktionen und Besetzung      (Wochenplan, Stammdaten, Qualifikationen)
//        ├─ Abwesenheiten                  (nur ob, nie warum)
//        ├─ Fahrer, Fahrzeug und Plätze   (Fahrzeuge, Fahrzeug-Zuordnungen)
//        ├─ Material rechtzeitig           (Material, Material-Bewegungen)
//        └─ Bett nach der Schicht          (Betten / Unterkünfte)
//   puis la suite : Ausführung ── LN ── Freigabe ── Bilanz ── Rechnung (aucune lecture V2 : « nicht gemessen »).
//
//  Chaque condition : « geprüft » (sources lues, rien d'ouvert), « offen » (le moteur a trouvé un manque), « unbekannt »
//  (une source n'est pas lue — jamais « geprüft » par défaut). Chaque nœud nomme ses sources et ce qui en dépend : on
//  remonte jusqu'à la source de chaque conclusion. Les raisons du verdict sont rangées sous leur condition ; le motif
//  privé d'une absence ne sort jamais.
//  Lien de dossier (10.1) : jour, Baustelle, Schicht (id du verdict) et une empreinte ; un lien périmé ouvre la version
//  courante avec le résumé des changements ; un cas devenu invisible ne montre aucun libellé.
// ============================================================

const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();

const PRIVAT = /krank|arzt|attest|urlaub|kur\b|schwanger|mutterschutz|diagnose|gesundheit|privat|therapie|reha\b/i;
export const privatFrei = (g) => (PRIVAT.test(String(g)) ? "Abwesend · Grund nicht sichtbar" : String(g));

export const ZUSTAND_TEXT = Object.freeze({ geprueft: "geprüft", offen: "offen", unbekannt: "unbekannt" });

/** Les conditions du §5.2 : sources (synonymes copie / réel), mots des raisons, et ce qui en dépend. */
export const BEDINGUNGEN = Object.freeze([
  { key: "besetzung", titel: "Funktionen und Besetzung", quellen: [["Wochenplan"], ["Qualifikationen"]], wort: /Team nicht vollständig|fehlt|Funktion|eingeteilt|Posten/i,
    abhaengig: "Das ganze Team: ohne jede Pflichtfunktion arbeitet niemand." },
  { key: "abwesenheiten", titel: "Abwesenheiten", quellen: [["Abwesenheiten"]], wort: /Abwesen|abwesend/i,
    abhaengig: "Wer eingeteilt ist, muss an diesem Tag verfügbar sein (nur ob, nie warum)." },
  { key: "fahrzeug", titel: "Fahrer, Fahrzeug und Plätze", quellen: [["Fahrzeuge", "Fahrzeug-Zuordnungen"]], wort: /Fahrzeug/i,
    abhaengig: "Alle Fahrten zu dieser Schicht und zurück." },
  { key: "material", titel: "Material rechtzeitig", quellen: [["Material", "Material-Bewegungen"]], wort: /Material/i,
    abhaengig: "Die Arbeit vor Ort, sobald das Team da ist." },
  { key: "bett", titel: "Bett nach der Schicht", quellen: [["Betten", "Unterkünfte"]], wort: /Bett|Unterkunft/i,
    abhaengig: "Die Ruhezeit vor der nächsten Schicht." },
]);
export const FOLGE = Object.freeze(["Ausführung", "Leistungsnachweis", "Freigabe", "Bilanz", "Rechnung"]);

/** Le statut d'une source (un groupe de synonymes) dans le verdict : « gelesen » seulement si l'un est lu. */
function quelleStand(q, gruppe) {
  const da = gruppe.filter((n) => n in q);
  const gelesen = da.some((n) => q[n] === "gelesen");
  return { name: da[0] || gruppe[0], gelesen };
}

/**
 * L'arbre « Warum? » d'un verdict (forme Lage : id, kurz, zustand, baustelle, team, tag, gruende, fehlend, quellen).
 * → { id, kurz, kopf:{ baustelle, team, schicht, zustand }, bedingungen:[{ key, titel, zustand, quellen:[{name,gelesen}],
 *     gruende[], abhaengig, text }], folge:[{ titel, zustand:"nicht gemessen" }], uebrig[], zusammen }
 */
export function warumBaum(v) {
  if (!v || !v.id) return null;
  const q = v.quellen || {};
  const gruende = liste(v.gruende).map(privatFrei);
  const genommen = new Set();
  const bedingungen = BEDINGUNGEN.map((b) => {
    const quellen = b.quellen.map((g) => quelleStand(q, g));
    const eigene = gruende.filter((g) => b.wort.test(g) && !/^Nur Personal geprüft/.test(g) && !/^Quelle nicht gelesen/.test(g) && !/^Daten fehlen/.test(g));
    eigene.forEach((g) => genommen.add(g));
    const fehlt = b.key === "besetzung" && liste(v.fehlend).length;
    const zustand = fehlt ? "offen" : quellen.every((x) => x.gelesen) ? "geprueft" : "unbekannt";
    const text = zustand === "offen" ? `${liste(v.fehlend).join(", ")} fehlt`
      : zustand === "geprueft" ? "Quellen gelesen, nichts offen"
      : `Nicht gelesen: ${quellen.filter((x) => !x.gelesen).map((x) => x.name).join(", ")}`;
    return { key: b.key, titel: b.titel, zustand, quellen, gruende: eigene, abhaengig: b.abhaengig, text };
  });
  const uebrig = gruende.filter((g) => !genommen.has(g) && !/^Quelle nicht gelesen/.test(g));
  const n = (z) => bedingungen.filter((b) => b.zustand === z).length;
  return {
    id: v.id, kurz: v.kurz || "", kopf: { baustelle: txt(v.baustelle), team: txt(v.team), schicht: txt(v.tag), zustand: v.zustand },
    bedingungen, folge: FOLGE.map((titel) => ({ titel, zustand: "nicht gemessen" })), uebrig,
    zusammen: `${n("geprueft")} geprüft · ${n("offen")} offen · ${n("unbekannt")} unbekannt`,
  };
}

// ---------------------------------------------------------------- lien de dossier (10.1)
const djb2 = (s) => { let h = 5381; for (let i = 0; i < s.length; i += 1) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(16).padStart(8, "0"); };
const ungelesen = (v) => Object.entries((v && v.quellen) || {}).filter(([, s]) => s !== "gelesen").map(([k]) => k).sort();
/** L'empreinte d'un verdict : change dès que l'état, un manque, une raison ou une source change. */
export function fallVersion(v) {
  if (!v) return "";
  return djb2(JSON.stringify([v.zustand, liste(v.fehlend), liste(v.gruende).map(String).sort(), Object.entries(v.quellen || {}).sort()]));
}
const PRAEFIX = "v2fall:1"; const PRAEFIX2 = "v2fall:2";   // A53 (fix:v2_a53_rueckweg_1219, décidé par l'appelant) : + l'échéance et le retour attendu (§04-05 « LN »)
/** « v2fall:1|<id>|<version>|<zustand>|<offene Quellen>|<Baustelle>|<Schicht> » — tout encodé, aucun nom de personne. A53 : `mit` = { frist (minute), ergebnis (retour attendu) }, passé par l'appelant sous sa clé → « v2fall:2|…|<frist>|<ergebnis> » ; sans `mit` : le lien d'hier, à l'octet. */
export function fallLink(v, mit = null) {
  if (!v || !v.id) return ""; const zwei = !!mit && (Number.isInteger(mit.frist) || !!txt(mit.ergebnis));
  return [zwei ? PRAEFIX2 : PRAEFIX, v.id, fallVersion(v), v.zustand, ungelesen(v).join(","), txt(v.baustelle), txt(v.tag), ...(zwei ? [Number.isInteger(mit.frist) ? String(mit.frist) : "", txt(mit.ergebnis)] : [])].map((x, i) => (i ? encodeURIComponent(x) : x)).join("|");
}
export function fallLinkLesen(s) {
  const t = txt(s); const zwei = t.startsWith(`${PRAEFIX2}|`);
  if (!zwei && !t.startsWith(`${PRAEFIX}|`)) return null;
  const [, id, version, zustand, offen, baustelle, schicht, frist, ergebnis] = t.split("|").map((x, i) => (i ? decodeURIComponent(x) : x));
  if (!id) return null;
  return { id, version, zustand, offen: offen ? offen.split(",") : [], baustelle, schicht, ...(zwei ? { frist: /^\d+$/.test(frist || "") ? Number(frist) : null, ergebnis: ergebnis || "" } : {}) };
}
const WORT = { bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" };
/**
 * Rouvrir un lien parmi les verdicts visibles maintenant.
 * → { status: "aktuell" | "veraltet" | "nicht_sichtbar" | "ungueltig", v, aenderungen[] }
 * « nicht_sichtbar » : aucun libellé du cas (ni Baustelle ni Schicht) n'est rendu.
 */
export function fallOeffnen(link, verdikte = []) {
  const l = typeof link === "string" ? fallLinkLesen(link) : link;
  if (!l) return { status: "ungueltig", v: null, aenderungen: [] };
  const v = liste(verdikte).find((x) => x && x.id === l.id) || null;
  if (!v) return { status: "nicht_sichtbar", v: null, aenderungen: [] };
  if (fallVersion(v) === l.version) return { status: "aktuell", v, aenderungen: [] };
  const aenderungen = [];
  if (v.zustand !== l.zustand) aenderungen.push(`Verdikt: ${WORT[l.zustand] || l.zustand} → ${WORT[v.zustand] || v.zustand}`);
  const jetzt = ungelesen(v);
  const neuGelesen = l.offen.filter((k) => !jetzt.includes(k)), neuOffen = jetzt.filter((k) => !l.offen.includes(k));
  if (neuGelesen.length) aenderungen.push(`Jetzt gelesen: ${neuGelesen.join(", ")}`);
  if (neuOffen.length) aenderungen.push(`Nicht mehr gelesen: ${neuOffen.join(", ")}`);
  if (!aenderungen.length) aenderungen.push("Gründe oder fehlende Posten haben sich geändert");
  return { status: "veraltet", v, aenderungen };
}
