// ============================================================
//  MATERIAL · VERLUST → VORSCHLAG AN DEN LOHN (A4, 24.12.2026, Auftrag COORD 19:20), wie das Bußgeld des Fuhrparks.
//
//  Material schlägt vor : gebuchter Verlust, Mitarbeiter, Betrag, Motiv. Der Lohn bestätigt oder lehnt ab (lohn/fuhrparkAbzug.js, dieselbe Tür,
//  derselbe Schlüssel der Entscheidungen) ; ohne diesen Klick wird nichts einbehalten. Die Statistik zählt danach das Netto (lohnabzugNetto1224.js).
//  Der Vorschlag trägt eine Person und einen Betrag : am Server steht er in einer eigenen Tabelle, nicht in state:material (20261224011300).
//  Ohne Server (Übung) : im Material der Übung selbst.
//  Schlüssel material:verlust_lohnabzug_1224, dazu fuhrpark:bussgeld_abzug (die Tür des Lohns). Aus : kein Knopf, keine Frage an den Server.
// ============================================================
import { sGet, sSet, DEMO, istTeamModus, seriellesRepository } from "../../lib/storage.js"; import { schalterAn } from "../../data/backendFlag.js";
import { clean, euro } from "../../lib/format.js"; import { heuteIso } from "../../lib/dates.js"; import { darfSchreiben } from "../../lib/roles.js";
import { bussgeldAbzugAn, ABZUG_ARTEN } from "../fuhrpark/bussgeld.js"; import { zahlStreng } from "./logic.js"; import { verlustWert } from "./verlustVerschuldet.js";

export const VERLUST_LOHNABZUG_SCHALTER = "material:verlust_lohnabzug_1224";
export function verlustLohnabzugAn() { try { return schalterAn(VERLUST_LOHNABZUG_SCHALTER) === true && bussgeldAbzugAn(); } catch { return false; } }

/** Wer vorschlägt und die Vorschläge sieht : dieselben drei wie am Server. Andere Profile, die das Material auch schreiben, sehen hier nichts. */
export const VORSCHLAG_PROFILE = Object.freeze(["material", "chefin", "master"]);
export const darfVorschlagen = (drole, schreibRechte) => VORSCHLAG_PROFILE.includes(clean(drole)) && darfSchreiben("material", clean(drole), schreibRechte);

const KEY = "state:material", ART = "material_verlust", L = (x) => (Array.isArray(x) ? x.filter(Boolean) : []);
const amServer = () => !DEMO && istTeamModus();
async function ruf(name, p) {
  const { data, error } = await (await import("../../supabase.js")).supabase.rpc(name, p);
  if (error) { const f = new Error(error.message || "Nicht gespeichert"); f.code = error.code; throw f; }
  return data;
}

/** Die gebuchten Verluste, der jüngste zuerst : aus einer Ausgabe oder nachträglich festgestellt, ohne die stornierten. `wert` : null ohne Preis. */
export function gebuchteVerluste(material = {}) {
  const je = new Map(L(material.inventar).map((a) => [a.id, a]));
  return [...L(material.bewegungen).filter((b) => b.typ === "verlust"), ...L(material.verlusteNachtraeglich).filter((v) => !v.storniert)].map((v) => {
    const a = je.get(v.artikelId) || {}, preis = zahlStreng(v.preis) > 0 ? v.preis : a.preis, wert = verlustWert({ preis }, v.menge);
    return { id: v.id, artikel: clean(a.name) || clean(v.artikel) || "Material", einheit: clean(a.einheit) || "Stück", menge: v.menge, baustelle: clean(v.baustelle), grund: clean(v.grund),
      maId: clean(v.empfaengerId) || null, maName: clean(v.empfaenger) || null, fotoId: v.fotoId || null, ts: v.ts, wert: wert > 0 ? wert : null };
  }).sort((x, y) => String(y.ts || "").localeCompare(String(x.ts || "")));
}
/** « Absperrgitter, 2 Stück, Übungstal: liegen gelassen » — das Motiv, das Lohn und Mitarbeiter lesen. */
export const motivText = (v, grund) => `${v.artikel}, ${String(v.menge).replace(".", ",")} ${v.einheit}${v.baustelle ? `, ${v.baustelle}` : ""}${clean(grund) ? `: ${clean(grund)}` : ""}`;

/** Null, wenn der Vorschlag möglich ist, sonst der Satz. */
export function vorschlagFehler(v, { maId, betrag, grund } = {}) {
  if (!v) return "Dieser Verlust ist nicht gebucht oder wurde storniert";
  if (!clean(maId)) return "Mitarbeiter wählen";
  if (!(+betrag > 0)) return "Betrag ist Pflicht";
  if (v.wert != null && +betrag > v.wert + 1e-9) return "Abzug kann nicht höher sein als der Wert des Materials";
  return clean(grund) ? null : "Grund ist Pflicht";
}
/** Der Stand eines Verlustes : der letzte Vorschlag und, was der Lohn dazu gesagt hat. */
export function abzugStand(verlustId, vorschlaege) {
  const v = L(vorschlaege).filter((x) => x.verlustId === verlustId).sort((a, b) => String(b.vorgeschlagenAm || "").localeCompare(String(a.vorgeschlagenAm || "")))[0]; if (!v) return { stand: "frei" };
  return { v, stand: (v.entscheid && v.entscheid.status) || v.status, offen: v.status === "vorgeschlagen" && !v.entscheid };
}

/** Alle Vorschläge mit der Entscheidung des Lohns. Aus : []. Nicht lesbar : wirft, « nicht gelesen » ist nicht « keiner ». */
export async function vorschlaegeLesen() {
  if (!verlustLohnabzugAn()) return [];
  if (amServer()) return L(await ruf("material_lohnabzug_liste"));
  const S = (await sGet(KEY, null)) || {}, E = L(((await sGet("state:lohnabzug_fuhrpark", null)) || {}).entscheidungen).filter((d) => d.quelle === "material"), da = new Set(gebuchteVerluste(S).map((v) => v.id));
  return L(S.lohnabzugVorschlaege).map((v) => { const d = E.find((x) => x.id === v.id); return { ...v, verlustDa: da.has(v.verlustId), entscheid: d ? { status: d.status, monat: d.monat, ...(d.abgelehntGrund ? { grund: d.abgelehntGrund } : {}) } : null }; });
}
/** Was der Lohn vor sich hat, in der Form von offeneFuhrparkAbzuege (fuhrpark/bussgeld.js). Ein stornierter Verlust wird nicht mehr abgezogen. */
export async function offeneMaterialAbzuege() {
  return (await vorschlaegeLesen()).filter((v) => v.status === "vorgeschlagen" && !v.entscheid && v.verlustDa !== false)
    .map((v) => ({ id: v.id, quelle: "material", art: ART, ereignisId: v.verlustId, fahrzeugId: null, maId: v.maId, maName: v.maName || null, betrag: +v.betrag, grund: v.grund, monat: v.monat,
      dateiId: v.dateiId || null, vorgeschlagenVon: v.vorgeschlagenVon || null, vorgeschlagenAm: v.vorgeschlagenAm || null }));
}

const glocke = async (n) => { try { const { notificationsRepository } = await import("../notifications/repository.js"); await notificationsRepository.sende({ typ: "fuhrpark_lohnabzug", ...n }); } catch (e) { console.warn("[material] Lohnabzug, Glocke", e); } };
const spure = async (e) => { try { const { logEreignis } = await import("../../lib/verlauf.js"); await logEreignis({ domaene: "material", ...e }); } catch (x) { console.warn("[material] Lohnabzug, Verlauf", x); } };
const recht = (rolle, schreibRechte) => { if (!verlustLohnabzugAn()) throw new Error("Der Lohnabzug für verlorenes Material ist ausgeschaltet"); if (clean(rolle) && !darfVorschlagen(rolle, schreibRechte)) throw new Error("Nur die Materialverwaltung darf einen Lohnabzug vorschlagen"); };
const inUebung = async (fn) => { const S = (await sGet(KEY, null)) || {}, l = L(S.lohnabzugVorschlaege), neu = fn(l); await sSet(KEY, { ...S, lohnabzugVorschlaege: neu }); };

const _roh = {
  /** Material schlägt vor. `id` : dieselbe bei einem zweiten Versuch, dann entsteht kein zweiter Vorschlag. */
  async vorschlagen({ id, verlustId, maId, maName, betrag, grund, wer, rolle, schreibRechte } = {}) {
    recht(rolle, schreibRechte);
    const v = gebuchteVerluste((await sGet(KEY, null)) || {}).find((x) => x.id === verlustId), f = vorschlagFehler(v, { maId, betrag, grund }); if (f) throw new Error(f);
    const p = { id, verlustId, maId: clean(maId), maName: clean(maName) || null, betrag: Math.round(+betrag * 100) / 100, grund: motivText(v, grund), monat: String(heuteIso()).slice(0, 7), wer: clean(wer) || null };
    let z;
    if (amServer()) z = await ruf("material_lohnabzug_vorschlagen", { p });
    else {
      const alt = (await vorschlaegeLesen()).find((x) => x.verlustId === verlustId && x.status === "vorgeschlagen" && (!x.entscheid || x.entscheid.status === "bestaetigt"));
      if (alt && alt.id === id) return alt; if (alt) throw new Error(alt.entscheid ? "Lohnabzug bereits von der Lohnbuchhaltung bestätigt" : "Lohnabzug bereits vorgeschlagen");
      z = { ...p, artikel: v.artikel, menge: v.menge, baustelle: v.baustelle, dateiId: v.fotoId, status: "vorgeschlagen", vorgeschlagenVon: p.wer, vorgeschlagenAm: new Date().toISOString() }; delete z.wer; await inUebung((l) => [...l, z]);
    }
    await glocke({ an: "dispo:lohn", prioritaet: "wichtig", id: "fp-lohnabzug:" + z.id, titel: `Lohnabzug prüfen: ${euro(z.betrag)}`, text: `${z.maName || z.maId}, verlorenes Material: ${z.grund}. Vorschlag des Materials; erst deine Bestätigung zieht ab.`, dateiId: z.dateiId, ziel: { view: "lohn" } });
    await glocke({ an: "ma:" + z.maId, prioritaet: "wichtig", id: "fp-lohnabzug-ma:" + z.id, titel: `${ABZUG_ARTEN[ART]}: Abzug vom Lohn vorgeschlagen`, text: `${euro(z.betrag)}, ${z.grund}. Die Lohnbuchhaltung prüft; du wirst informiert.`, dateiId: z.dateiId, dateien: z.dateiId ? [z.dateiId] : undefined, ziel: { tab: "antr" } });
    await spure({ aktion: "material_lohnabzug_vorgeschlagen", ref: verlustId, akteur: p.wer || "Material", grund: z.grund, vorher: null, nachher: "vorgeschlagen", details: { mitarbeiter: z.maName || z.maId, betrag: euro(z.betrag), monat: z.monat } });
    return z;
  },
  /** Material nimmt den Vorschlag zurück, solange der Lohn nicht entschieden hat. */
  async zurueckziehen({ id, grund, wer, rolle, schreibRechte } = {}) {
    recht(rolle, schreibRechte); if (!clean(grund)) throw new Error("Grund ist Pflicht");
    let z;
    if (amServer()) z = await ruf("material_lohnabzug_zurueckziehen", { p_id: id, p_grund: clean(grund), p_wer: clean(wer) || null });
    else {
      const v = (await vorschlaegeLesen()).find((x) => x.id === id); if (!v) throw new Error("Vorschlag nicht gefunden"); if (v.status !== "vorgeschlagen") return v;
      if (v.entscheid) throw new Error(v.entscheid.status === "bestaetigt" ? "Die Lohnbuchhaltung hat den Abzug bereits bestätigt" : "Die Lohnbuchhaltung hat den Abzug bereits abgelehnt");
      z = { ...v, status: "zurueckgezogen", zurueckGrund: clean(grund) }; await inUebung((l) => l.map((x) => (x.id === id ? { ...x, status: "zurueckgezogen", zurueckGrund: clean(grund), zurueckgezogenVon: clean(wer) || null, zurueckgezogenAm: new Date().toISOString() } : x)));
    }
    try { const { notificationsRepository } = await import("../notifications/repository.js"); await notificationsRepository.zurueckziehen("fp-lohnabzug:" + id); } catch (e) { console.warn("[material] Lohnabzug, Glocke zurück", e); }
    await glocke({ an: "ma:" + z.maId, prioritaet: "normal", id: "fp-lohnabzug-ma:" + id, titel: "Lohnabzug zurückgezogen", text: `${euro(z.betrag)}, ${z.grund}: es wird nichts abgezogen (${clean(grund)}).`, ziel: { tab: "antr" } });
    await spure({ aktion: "material_lohnabzug_zurueckgezogen", ref: z.verlustId, akteur: clean(wer) || "Material", grund: clean(grund), vorher: "vorgeschlagen", nachher: "zurueckgezogen", details: { mitarbeiter: z.maName || z.maId, betrag: euro(z.betrag) } });
    return z;
  },
};
export const materialAbzugTuer = seriellesRepository(KEY, _roh);

/** Der Verlust wurde storniert : ein offener Vorschlag geht mit. Scheitert das, bleibt er beim Lohn unsichtbar (verlustDa) ; hier wird nichts geworfen. */
export async function vorschlagMitStorno(verlustId, { wer, rolle, schreibRechte } = {}) {
  if (!verlustLohnabzugAn() || !darfVorschlagen(rolle, schreibRechte)) return false;   // für andere Profile : der Lohn sieht den Vorschlag ohnehin nicht mehr (verlustDa)
  try { const { v, offen } = abzugStand(verlustId, await vorschlaegeLesen()); if (!offen) return false; await materialAbzugTuer.zurueckziehen({ id: v.id, grund: "Verlust storniert", wer, rolle, schreibRechte }); return true; } catch (e) { console.warn("[material] Lohnabzug nach Storno", e); return false; }
}
