// ============================================================
//  T5 · L'ERSATZ SANS BUREAU OUVERT, LOT 2 : ÉCRIT (25.12.2026, ZWILLING-SMART-3 ; oui de COORD du 24.12. à 23:04 : « Wily (automatisch) », heure, ordre, Rückgängig).
//  Un ordre échu que l'app n'a pas pris depuis cinq minutes : jugé par ersatzUrteil (kern.js), puis la chaîne « Ersatz » de l'app tourne en mémoire (speicher.js) et la
//  base écrit en UNE transaction la case, la chaîne, le Verlauf et l'ordre (zwilling_ersatz_schreiben, migration 20261224017200). « Rückgängig » est celui de l'app.
//  Un refus de l'app est aussi un refus ici, avec la même phrase. Une source pas lue, un Stopp : rien n'est écrit, l'ordre attend.
//  Clé zwilling:ersatz_server_schreibt_1225 éteinte : seule la carte des clés est lue.
// ============================================================
import { ersatzUrteil } from "./kern.js";
import { speicherSetzen, speicherStand } from "./speicher.js";
import { _kettenRepositoryRoh as ketten } from "../../../src/lib/ketten/repository.js";
import { ersatzKontext } from "../../../src/lib/ketten/kontext.js";
import { planLage } from "../../../src/lib/ketten/planErsatz.js";
import { tagIso } from "../../../src/modules/planspiel1215/host/plan1222/hand/form.js";
import { NICHT_GESCHRIEBEN } from "../../../src/modules/zwillingNacht/ersatzTun.js";
import { schalterLeserSetzen } from "../../../src/lib/schalterKarte.js";

export const ERSATZ_SCHREIBT_SCHALTER = "zwilling:ersatz_server_schreibt_1225";
export const WILY_AUTO = "Wily (automatisch)";
const WARTET = new Set(["nicht_gelesen", "stopp", "abbruch", "sonst"]);   // pas une réponse sur cet ordre : il reste échu, un bureau ou le passage suivant le prend

/** La chaîne de l'app, jouée en mémoire → { kette_id, kette_alt, kette, verlauf }. Lève si elle refuse. */
export async function ketteRechnen(e, stand, liste, am) {
  const week = stand.weeks.find((w) => w.tag === e.weekTag), name = (id) => (stand.sd.mitarbeiter.find((m) => m && String(m.id) === String(id)) || {}).name || "", ort = { block: e.block, tag: e.tag, pi: e.pi };
  const l = planLage(week, ort), k = ersatzKontext({ week, ...ort, ersatz: name(e.ersatzMaId), ersatzMaId: e.ersatzMaId, datum: tagIso(week.monday, e.tag) });
  if (!l || k.refus) throw new Error("Kontext");
  speicherSetzen({ "state:ketten": liste, "app:stammdaten": stand.sd, "state:antraege": stand.antraege });
  const von = WILY_AUTO, ok = (r) => { if (!r || r.refus || r.fehler) throw new Error(`Kette: ${((r || {}).refus || (r || {}).fehler || {}).code || "leer"}`); return r; };
  const v = ok(await ketten.vorbereiten({ kette: k.kette, kontext: k.kontext, von, jetzt: am })), id = v.kette.id, st = (v.kette.schritte || []).find((s) => s.code === "plan_ersetzen");
  if (!st || !st.freigabe) ok(await ketten.freigeben({ ketteId: id, schritte: ["plan_ersetzen"], von, jetzt: am }));
  ok(await ketten.schrittAusfuehren({ ketteId: id, schritt: "plan_ersetzen", von, jetzt: am, woche: week, darfEingeplant: () => true }));   // ersatzUrteil vient de juger, sur le même état
  const { werte, spur } = speicherStand(), neu = werte["state:ketten"].find((x) => x.id === id);
  return { am, kette_id: id, kette_alt: liste.find((x) => x && (x.id === id || x.id === neu.vorherId)) || null, kette: neu,
    verlauf: spur.map((x) => ({ aktion: x.aktion, ref: x.ref || null, vorher: x.vorher ?? null, nachher: x.nachher ?? null, grund: x.grund || null, details: x.details || null })) };
}

/** Un appel. reifen() → { marke, auftraege } ; schreiben(id, marke, p) → { ok } | { ok: false, grund } ; ablehnen(id, marke, grund, text) ; loslassen(id, marke). */
export async function ersatzSchreiben({ karteLesen, standHolen, kettenLesen, reifen, schreiben, ablehnen, loslassen, jetzt = Date.now }) {
  let karte; try { karte = await karteLesen(); } catch { return { aus: true, grund: "read_from nicht lesbar" }; }
  if (!karte || karte[ERSATZ_SCHREIBT_SCHALTER] !== "an") return { aus: true };
  const n = await reifen(), l = (n && n.auftraege) || [], erg = { aus: false, auftraege: l.length, eingesetzt: 0, abgelehnt: 0, wartet: 0 };
  schalterLeserSetzen(() => karte);
  for (const a of l) {   // un par un, relu à chaque fois : l'ordre d'avant a pu changer la même semaine
    let grund, p = null; const e = a.entwurf || {};
    try {
      const stand = await standHolen({ karte, weekTags: [e.weekTag].filter(Boolean) }), u = ersatzUrteil(a, stand, jetzt()); grund = u.grund;
      if (u.urteil === "eingesetzt") p = await ketteRechnen(e, stand, (await kettenLesen()) || [], new Date(jetzt()).toISOString());
    } catch (f) { console.warn("[ersatz-server] nicht geschrieben", f); grund = "abbruch"; p = null; }
    if (p) { let r = null; try { r = await schreiben(a.id, n.marke, p); } catch (f) { console.warn("[ersatz-server] die Basis hat nicht geschrieben", f); }   // une transaction : rien, ou tout (« loslassen » ne touche pas un ordre fini)
      if (r && r.ok === true) { erg.eingesetzt += 1; continue; } grund = (r && r.grund) || "abbruch"; }
    if (WARTET.has(grund) || !NICHT_GESCHRIEBEN[grund]) { await loslassen(a.id, n.marke); erg.wartet += 1; } else { await ablehnen(a.id, n.marke, grund, NICHT_GESCHRIEBEN[grund]); erg.abgelehnt += 1; }
  }
  return erg;
}
