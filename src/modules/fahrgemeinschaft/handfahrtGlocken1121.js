// ============================================================
//  21.11.2026 · n°188 D « handfahrten-glocken » (M8, nuit ; constat Projektierung n°1, 2, 3, 4) — LA HANDFAHRT SONNE.
//  Dans le registre des Fahrten saisies (FAHRG_KEY), seules einsteigen / aussteigen sonnaient (handwegGlocke, 07-B-01).
//   n°1 — conducteur constaté absent alors que sa voiture n'est qu'une Handfahrt : la cloche « Fahrer fehlt » de la
//         Dispo n'existait que côté FG (§23b), qui rend la main avant de sonner quand il n'a pas de FG ce jour-là.
//         Ici : fahrt-fahrer-fehlt:<ma>:<jour> chez dispo:fahrgemeinschaft (Dispo seule, comme la FG : nommer un
//         transport sans conducteur n'est pas accuser quelqu'un). Le constat démenti (fahrerZurueck) la retire ; un
//         nouveau conducteur posé, ou la Fahrt retirée, la retire aussi quand plus aucune Fahrt du jour ne l'attend.
//   n°2 — anlegen : le conducteur désigné l'apprend (fahrt-angelegt:<fahrt>:<ma>:<geste>).
//   n°3 — aendern (jour, heure, Treffpunkt, destination, Baustelle, véhicule, conducteur) : l'équipage l'apprend
//         (fahrt-geaendert) ; au changement de conducteur, l'ancien apprend qu'il ne conduit plus (fahrt-fahrer-weg)
//         et le nouveau qu'il conduit (fahrt-angelegt). Un patch qui ne change rien ne sonne pas.
//   n°4 — loeschen / wiederherstellen : l'équipage l'apprend (fahrt-geloescht, avec le motif ; fahrt-wieder).
//  Sous la clé NEUVE AUS `fahrgemeinschaft:handfahrten_glocken_1121` (fiche docs/schalter/fahrgemeinschaft-handfahrten-glocken-1121.md ;
//  décision F3 : un comportement neuf ne s'accroche pas à handfahrten_ma, déjà « an » en prod), lue `=== true` dans un try :
//  AUS = aujourd'hui, octet pour octet. Une cloche PAR geste (suffixe), comme
//  handwegGlocke. Les cloches partent par `melde` du module : en tâche de fond, aucun geste ne les attend.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { tagDe } from "./fgTueren1111.js";

export const FG_HANDFAHRTEN_GLOCKEN_SCHALTER = "fahrgemeinschaft:handfahrten_glocken_1121";
function an() { try { return schalterAn(FG_HANDFAHRTEN_GLOCKEN_SCHALTER) === true; } catch { return false; } }
const FELDER = ["datum", "abfahrtZeit", "abfahrtOrt", "zielOrt", "baustelle", "fahrzeugId", "fahrerId"];
const tagVon = (x) => String(x || "").slice(0, 10);
const stempel = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const besatzung = (f) => [...new Set([f && f.fahrerId, ...((f && f.mitfahrer) || []).map((m) => m && m.maId)].filter(Boolean))];
const beschreibung = (f) => `${f.zielOrt || f.baustelle} am ${tagDe(f.datum)}` + (f.abfahrtZeit ? ` · Abfahrt ${f.abfahrtZeit}` : "")
  + (f.abfahrtOrt ? ` · Treffpunkt: ${f.abfahrtOrt}` : "");
export const fahrtFahrerFehltGlockenId = (maId, tag) => `fahrt-fahrer-fehlt:${maId}:${tagVon(tag)}`;

async function anMa(melde, art, f, maId, s, titel, zusatz = "") {
  await melde({ id: `fahrt-${art}:${f.id}:${maId}:${s}`, an: "ma:" + maId, typ: "fahrgemeinschaft_geaendert",
    prioritaet: "wichtig", titel, ziel: { view: "plan" }, text: `${beschreibung(f)} · Fahrer: ${f.fahrerName || "—"}${zusatz}` });
}
/** « Fahrer fehlt » du jour : retirée seulement quand plus aucune Fahrt du jour ne l'attend. */
async function fehltRaeumen(alt, liste, zieheZurueck) {
  const maId = alt && alt.fahrerFehlt && alt.fahrerAusgefallenId; if (!maId) return;
  const tag = tagVon(alt.datum);
  if ((liste || []).some((x) => x && x.fahrerFehlt && x.fahrerAusgefallenId === maId && tagVon(x.datum) === tag)) return;
  await zieheZurueck([fahrtFahrerFehltGlockenId(maId, tag)]);
}

/** n°2 */
export async function hfAngelegt(f, melde) {
  if (!an() || !f || !f.fahrerId) return;
  await anMa(melde, "angelegt", f, f.fahrerId, stempel(), "Fahrt: du fährst");
}
/** n°3 — `liste` : le registre après l'écriture. */
export async function hfGeaendert(f, neu, liste, melde, zieheZurueck) {
  if (!an() || !f || !neu) return;
  if (!FELDER.some((k) => String(f[k] ?? "") !== String(neu[k] ?? ""))) return;
  const s = stempel();
  const wechsel = String(f.fahrerId ?? "") !== String(neu.fahrerId ?? "");
  if (wechsel && f.fahrerId) await anMa(melde, "fahrer-weg", neu, f.fahrerId, s, "Fahrt: du fährst nicht mehr");
  if (wechsel && neu.fahrerId) await anMa(melde, "angelegt", neu, neu.fahrerId, s, "Fahrt: du fährst");
  for (const maId of besatzung(neu)) if (!(wechsel && maId === neu.fahrerId)) await anMa(melde, "geaendert", neu, maId, s, "Fahrt geändert");
  if (neu.fahrerId) await fehltRaeumen(f, liste, zieheZurueck);
}
/** n°4 — `liste` : le registre après le retrait. */
export async function hfGeloescht(f, grund, liste, melde, zieheZurueck) {
  if (!an() || !f) return;
  const s = stempel();
  for (const maId of besatzung(f)) await anMa(melde, "geloescht", f, maId, s, "Fahrt abgesagt", grund ? ` · Grund: ${grund}` : "");
  await fehltRaeumen(f, liste, zieheZurueck);
}
export async function hfWieder(f, melde) {
  if (!an() || !f) return;
  const s = stempel();
  for (const maId of besatzung(f)) await anMa(melde, "wieder", f, maId, s, "Fahrt wieder aktiv");
}
/** n°1 */
export async function hfFahrerFehlt(maId, tag, betroffen, melde) {
  if (!an() || !maId || !(betroffen || []).length) return;
  await melde({ id: fahrtFahrerFehltGlockenId(maId, tag), an: "dispo:fahrgemeinschaft",
    typ: "fahrgemeinschaft_fahrer_fehlt", prioritaet: "wichtig", titel: "Fahrer fehlt — Schicht nicht durchgeführt",
    text: `${betroffen.length} Fahrt(en) ohne Fahrer: ` + betroffen.map((f) => `${f.zielOrt || f.baustelle || "—"} am ${tagDe(f.datum) || "—"}`).join(" · ")
      + " — Mitfahrer bleiben eingetragen, bitte neuen Fahrer setzen.",
    ziel: { view: "fahrgemeinschaft" } });
}
export async function hfFahrerZurueck(maId, tag, zieheZurueck) {
  if (!an() || !maId) return;
  await zieheZurueck([fahrtFahrerFehltGlockenId(maId, tag)]);
}
