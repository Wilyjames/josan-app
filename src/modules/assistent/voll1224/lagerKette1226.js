// WILY · BESTELLT, GELIEFERT : DAS LAGER (Z1, 26.12.2026, Auftrag COORD : eine Kette) — eine Bestellung für das Lager ist die Aufgabe « 20 × Absperrgitter nachbestellen » (rsMaterial.bestellenLesen). Kam die Ware, blieb sie offen, bis jemand sie von Hand abhakte.
// Jetzt steht sie auf der Karte der Lieferung : ist alles da, wird sie mit erledigt ; fehlt etwas, bleibt sie offen, und die Karte sagt, wie viel. Zurück nimmt beides zurück.
import { txt, klein, nein } from "../handelnBueroHilfe.js"; import { anzeigeTag } from "../../../lib/dates.js";
const TITEL = /^(\d[\d.]*(?:,\d+)?)\s*×\s*(.+?)\s+nachbestellen$/u, zahl = (s) => Number(txt(s).replace(/\./gu, "").replace(",", "."));
/** Die offenen Bestellungen dieses Artikels, die älteste zuerst : { id, menge, bis, stand, titel }. PUR. */
export function lagerBestellungen(todos, artikel, { offen, darf }) {
  return (todos || []).map((t) => ({ t, m: TITEL.exec(txt(t && t.titel)) })).filter(({ t, m }) => m && klein(m[2]) === klein(txt(artikel.name)) && offen(t) && darf(t)).sort((a, b) => txt(a.t.createdAt).localeCompare(txt(b.t.createdAt))).map(({ t, m }) => ({ id: t.id, menge: zahl(m[1]), bis: t.deadline || "", stand: t.status || "offen", titel: txt(t.titel) }));
}
/** Was die Lieferung für die Bestellung heißt : { zeilen, offen, aufgabe }. `aufgabe` : sie wird mit erledigt. PUR. */
export function lieferungZu(l, menge, zeige = String) {
  if (!l.length) return { zeilen: [], offen: [], aufgabe: null }; const b = l.find((x) => x.menge === menge) || l[0], zeilen = [["Bestellt", `${zeige(b.menge)}${b.bis ? `, bis ${anzeigeTag(b.bis)}` : ""}`]], mehr = l.length > 1 ? [`${l.length} Bestellungen dafür sind offen. Gemeint ist: ${b.titel}.`] : [];
  if (menge < b.menge) return { zeilen: [...zeilen, ["Fehlen noch", zeige(Math.round((b.menge - menge) * 100) / 100)]], offen: [...mehr, "Die Bestellung bleibt offen, bis alles da ist."], aufgabe: null };
  return { zeilen, offen: [...mehr, "Die Bestellung ist damit erledigt."], aufgabe: b };
}
export async function bestellungenLesen(o, artikel) {
  try { const s = o.lesen && o.lesen.koord ? await o.lesen.koord(o.kontext.drole) : null; if (!s) return []; const { istEndzustand, darfAufgabeMelden } = await import("../../koordination/logic.js"); return lagerBestellungen(s.todos, artikel, { offen: (t) => !istEndzustand(t) && t.status !== "erledigt", darf: (t) => darfAufgabeMelden(t, o.kontext.drole) }); } catch { return []; }   // ungelesen : die Lieferung geht trotzdem
}
/** Erst der Bestand, dann die Aufgabe ; scheitert die Aufgabe, geht der Bestand zurück. `setzen(p, neu, alt)` : die Tür des Lagers. */
export const lagerTueren = (setzen) => ({
  lieferungMitBestellung1226: async ({ wert, vorher, aufgabe, ...p } = {}) => {
    const r = await setzen(p, wert, vorher); if (!r || !r.ok) return r; const { koordTueren } = await import("./koord.js"); let a; try { a = await koordTueren().aufgabeStand({ id: aufgabe.id, vorher: aufgabe.stand, nach: "erledigt", text: "Ware geliefert und im Bestand", profil: p.profil, von: p.von }); } catch (e) { a = nein("abgelehnt", txt(e && e.message) || "Die Aufgabe ließ sich nicht abhaken."); }
    if (a.ok) return r; await setzen(p, vorher, wert); return a;
  },
  lieferungMitBestellung1226Zurueck: async ({ wert, vorher, aufgabe, ...p } = {}) => {
    const r = await setzen(p, vorher, wert); if (!r || !r.ok) return r; const { koordTueren } = await import("./koord.js"), a = await koordTueren().aufgabeStandZurueck({ id: aufgabe.id, vorher: aufgabe.stand, nach: "erledigt", profil: p.profil, von: p.von }); if (a.ok) return r; await setzen(p, wert, vorher); return a;
  },
});
