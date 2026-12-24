// JOSAN HANDELN 12 (24.12.2026) — EINE VARIANTE SPEICHERN : la simulation « Machbarkeit prüfen » du projet (lib/zwilling/machbarkeit.js, mêmes sources que MachbarkeitPanel.jsx), rangée par `varianteSpeichern`. Le plan ne change pas.
import { txt, nein, RUECKNAHME, sdVon } from "../handelnBueroHilfe.js";
import { euro } from "../../../lib/format.js";
import { kurz, teilen, ohneEnde, planWochen, PLAN_FEHLT, zeitDit, einProjekt, projektName, projektZeile, zeitZeile, lies } from "./projektHilfe.js";

export const VARIANTE_TUER = "varianteFesthalten";
const GRUND = /(?:[,;.]\s*|\s)(?:(?:begründung|grund):?\s+|weil\s+)(.+)$/iu; const UHR = /\b(\d{1,2}:\d{2})\s*(?:uhr\s*)?(?:-|–|bis)\s*(\d{1,2}:\d{2})\b/iu;
const WORT = { A: "eigene Leute von anderen Baustellen", B: "Leute von einer Fremdfirma", C: "Zeitraum verkürzen", plan: "Plan so, wie er ist" };
/** `nur` : la machbarkeit seule, sans rien ranger (rechnen.js) : le motif ne manque pas, et la réponse remplace la carte. */
export async function varianteLesen(o, nur = false) {
  const bsp = nur ? "Zum Beispiel: Prüfe die Machbarkeit für Hanau: 2 SA, 1 BE vom 12.01.2027 bis 16.01.2027, 22:00-06:00" : "Zum Beispiel: Speichere die Variante für Hanau: 2 SA, 1 BE vom 12.01.2027 bis 16.01.2027, 22:00-06:00, weil der Kunde angefragt hat"; const g = GRUND.exec(o.satz); const grund = g ? ohneEnde(g[1]) : ""; const satz = g ? o.satz.slice(0, g.index) : o.satz; const { kopf, text } = teilen(satz);
  const projekte = await o.lesen.pjProjekte(); if (!projekte) return { halt: "Die Projekte sind nicht gelesen. Es wird nichts gespeichert." }; const r = einProjekt(kopf, projekte.filter((p) => p && !p.archiviert && !p.geloescht), bsp); if (r.halt) return { ...r, halt: r.zeilen[0][0] === "Passt" ? r.halt : `Josan sieht nicht, was du gerade im Bildschirm rechnest. ${r.halt}` }; const p = r.projekt;
  const { funktionsCode, funktionsKuerzel } = await import("../../../lib/funktionen.js"); const rest = text || kopf; const zahlen = [...rest.matchAll(/(?:^|[\s,;])(\d{1,2})\s*(?:x\s*)?(\p{L}[\p{L}\d-]*)/giu)].map((m) => ({ code: funktionsCode(m[2]), anzahl: Number(m[1]) })).filter((x) => x.code && x.anzahl > 0);
  const zeit = zeitDit(satz, o.jetzt) || (p.zeitraum && p.zeitraum.von && p.zeitraum.bis ? { ab: p.zeitraum.von, bis: p.zeitraum.bis } : null); const u = UHR.exec(satz); const uhrzeit = u ? `${u[1].padStart(5, "0")}-${u[2].padStart(5, "0")}` : ""; const w = /\b(?:option|variante)\s+([abc])(?=[\s,.:]|$)/iu.exec(kopf); const option = w ? w[1].toUpperCase() : "plan";
  const zeilen = [["Projekt", projektZeile(p)], ["Gebraucht", zahlen.length ? zahlen.map((x) => `${x.anzahl} ${funktionsKuerzel(x.code) || x.code}`).join(", ") : "fehlt"], zeit && !zeit.falsch ? zeitZeile(zeit.ab, zeit.bis) : ["Zeitraum", "fehlt"], ["Uhrzeit", uhrzeit || "nicht genannt"], ...(nur ? [] : [["Grund", grund || "fehlt"]])];
  if (!zahlen.length || !zeit || zeit.falsch || (!grund && !nur)) return { halt: `${nur ? "Wie viele Leute, und von wann bis wann?" : "Josan braucht die Leute, den Zeitraum und den Grund."} ${bsp}`, zeilen }; const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT, zeilen };
  const quellen = await o.lesen.pjVariante(p); const { machbarkeit, anfrageSchnappschuss, QUELLEN } = await import("../../../lib/zwilling/machbarkeit.js"); const sd = sdVon(o.welt); const zahl = (v) => (v === "" || v == null || !Number.isFinite(Number(v)) ? null : Number(v));
  const auftrag = { projektId: p.id, titel: projektName(p), baustelle: txt((p.baustellen || [])[0]), kunde: p.kunde || "", von: zeit.ab, bis: zeit.bis, uhrzeit, funktionen: zahlen, material: (Array.isArray(p.sollMaterial) ? p.sollMaterial : []).filter((m) => m && m.name).map((m) => ({ name: txt(m.name), menge: zahl(m.menge) })), fremdPreise: {}, wirtschaft: { entfernungKm: null, kostenOhneMobilitaetEuro: null, preisProNachtEuro: null } };
  const e = machbarkeit({ auftrag, weeks, sd: sd && Array.isArray(sd.mitarbeiter) ? sd : null, ...quellen, unterkuenfte: { ...quellen.unterkuenfte, kraftstoff: sd ? { verbrauchL100: zahl(sd.verbrauch), preisEurL: zahl(sd.preis) } : null, baustellenAdr: sd && sd.baustellenAdr && typeof sd.baustellenAdr === "object" ? sd.baustellenAdr : null }, preise: { projekt: p, katalogKunde: quellen.katalogKunde }, jetzt: null });
  const luecken = !!(e.optionen && e.optionen.luecken.length); const alle = [...zeilen, ["Variante", option === "plan" ? WORT.plan : `${option}, ${WORT[option]}`], ...e.zeilen.map((z) => [txt(z.label) || { funktion: "Personal", material: "Material", unterkunft: "Unterkunft", wirtschaft: "Geld" }[z.art] || "Prüfung", txt(z.text)])]; const erg = e.wirtschaft && e.wirtschaft.spalten.pendeln.ergebnis; if (erg != null) alle.push(["Ergebnis beim Pendeln", euro(erg)]);
  if (option !== "plan" && !luecken) return { halt: `Es fehlt niemand. Die Variante ${option} braucht es hier nicht. Ohne Buchstaben speichert Josan den Plan, wie er ist.`, zeilen: alle }; const fehlt = e.stand.fehlendeQuellen.map((q) => QUELLEN[q] || q);
  if (nur) return { zeilen: alle, urteil: e, luecken, fehlt, projekt: p, satz };
  const ergebnis = JSON.parse(JSON.stringify({ zeilen: e.zeilen, stand: { ...e.stand, gelesenAm: null }, optionen: e.optionen ? { luecken: [], A: option === "A" ? e.optionen.A : [], B: option === "B" ? e.optionen.B : [], C: option === "C" ? e.optionen.C : null } : null, wirtschaft: e.wirtschaft ? { spalten: { pendeln: { ergebnis: e.wirtschaft.spalten.pendeln.ergebnis }, unterkunft: { ergebnis: e.wirtschaft.spalten.unterkunft.ergebnis } }, preisProNacht: e.wirtschaft.preisProNacht, preisQuelle: e.wirtschaft.preisQuelle, entfernungKm: e.wirtschaft.entfernungKm, vorbehalte: e.wirtschaft.vorbehalte } : null }));
  return { zeilen: alle, offen: [...(fehlt.length ? [`Nicht gelesen: ${kurz(fehlt, 12)}. Das steht so auch in der Variante.`] : []), "Der Wochenplan ändert sich nicht, und der Auftrag ist damit nicht angenommen."],
    schritt: { porte: VARIANTE_TUER, args: { projektId: p.id, option, grund, ergebnis, anfrage: anfrageSchnappschuss(auftrag), profil: o.kontext.drole }, text: `Die Variante beim Projekt ${projektName(p)} speichern` } };
}

export const VARIANTE_GESTEN = Object.freeze([{ id: "variante", titel: "Variante speichern", auftrag: "aufgabe-zuweisen", ansichten: ["projekte"], recht: ["projekte"], re: /^(?:bitte\s+)?(?:speicher|sicher|halt|leg)\S*\s+(?:mir\s+)?(?:die(?:se)?|eine?)\s+variante(?=[\s,.:]|$)/iu, lesen: varianteLesen }]);
export const VARIANTE_LESEN = Object.freeze({
  /** Une source tombée reste `null` : la simulation la nomme dans `fehlendeQuellen`. */
  pjVariante: async (p) => {
    const ruhig = async (f) => { try { return await f(); } catch { return null; } }; const [{ verwaltungRepository, QUALIS_KEY }, { materialRepository }, { projekteRepository }, uk, { leseFehlerFuer }] = await Promise.all([import("../../verwaltung/repository.js"), import("../../material/repository.js"), import("../../projekte/repository.js"), import("../../unterkunft/repository.js"), import("../../../lib/leseFehler.js")]);
    const [v, m, k, entscheidungen, regeln, verf, antraege, qualis] = await Promise.all([ruhig(() => verwaltungRepository.uebersicht()), ruhig(() => materialRepository.uebersicht()), ruhig(() => projekteRepository.kataloge()), ruhig(() => uk.unterkunftEntscheidungRepository.liste()), ruhig(() => uk.unterkunftEntscheidungRegelnRepository.lesen()), ruhig(() => lies("state:verf", {})), ruhig(() => lies("state:antraege", [])), ruhig(() => lies(QUALIS_KEY, []))]);
    const vw = leseFehlerFuer(["state:verwaltung"]) ? null : v; const mat = leseFehlerFuer(["state:material"]) ? null : m; const l = (x) => (Array.isArray(x) ? x : null);
    return { verf, antraege, dokumente: { maDokumente: l(vw && vw.maDokumente), dokumentTypen: l(vw && vw.dokumentTypen), schulungen: l(vw && vw.schulungen), qualis, maFunktionen: (vw && vw.maFunktionen) || null }, material: mat ? { inventar: mat.inventar, bewegungen: mat.bewegungen } : null, unterkuenfte: { entscheidungen: l(entscheidungen), regeln }, katalogKunde: (k && k[p.kunde]) || null };
  },
});

const repo = async () => (await import("../../projekte/repository.js")).projekteRepository;
export function varianteTueren() {
  return {
    [VARIANTE_TUER]: async ({ projektId, option, grund, ergebnis, anfrage, von: wer } = {}) => {
      const r = await repo(); const p = ((await r.liste()) || []).find((x) => x && x.id === projektId); if (!p || p.archiviert) return nein("weg", "Dieses Projekt gibt es nicht mehr, oder es liegt im Archiv.");
      const da = (p.varianten || []).find((v) => v && v.status === "erfasst" && v.option === option && txt(v.grund) === txt(grund) && JSON.stringify(v.anfrage) === JSON.stringify(anfrage)); if (da) return { ok: true, id: da.id, neu: false, hinweis: "Diese Variante ist schon gespeichert. Es kam keine zweite dazu." };
      const v = await r.varianteSpeichern(projektId, { option, grund, anfrage, ergebnis: { ...ergebnis, stand: { ...ergebnis.stand, gelesenAm: new Date().toISOString() } } }, wer); return { ok: true, id: v.id, neu: true };
    },
    varianteWeg: async ({ projektId, profil, schreibRechte, ergebnis, von: wer } = {}) => {
      if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: diese Variante gab es schon vorher."); const r = await repo(); const p = ((await r.liste()) || []).find((x) => x && x.id === projektId); const v = p && (p.varianten || []).find((x) => x && x.id === ergebnis.id); if (!v) return nein("weg", "Diese Variante gibt es nicht mehr.");
      if (v.status !== "erfasst") return nein("geaendert", v.status === "angenommen" ? "Diese Variante ist inzwischen angenommen. Es wird nichts geändert." : "Diese Variante ist schon verworfen."); await r.varianteVerwerfen(projektId, v.id, RUECKNAHME, wer, { drole: profil, schreibRechte }); return { ok: true };
    },
  };
}
