// ============================================================
//  DER ZWILLING LÖST · DIE POST DER MITARBEITER (ZWILLING-SMART-4, 25.12.2026) — lire et répondre sur place. Appelé par u-meldungen-tueren.js seulement.
//  « mitteilung:<id> » : un message à la Disposition (state:msgs), mêmes règles que Team › Chats (dispoteam/komm/MaFaden.jsx) : les thèmes du profil, la même forme, la même cloche.
//  « postfach:<fil> »  : le fil d'une Abteilung (chat/repository.js) : ses propres portes jugent le droit.
//  Les deux noms remplacent « : » par « _ » (planspiel1215/lesen/innen/modell1222/domaenen/kommunikation.js) : on compare de la même façon.
// ============================================================
import { nachSchreibenNeuLesen } from "../../leseFehler.js";
import { sGet, sSeriell, sSet } from "../../storage.js";
import { msgTopic, themenVon, TOPICS } from "../../roles.js";

const KEY = "state:msgs", txt = (v) => (v == null ? "" : String(v)).trim(), L = (x) => (Array.isArray(x) ? x : []), wieHier = (id) => txt(id).replace(/:/g, "_");
const FEHLT = "Diese Nachricht gibt es nicht mehr.", NICHT = "Nicht bestätigt: Die Antwort des Servers fehlt.", RECHT = "Dein Profil liest dieses Thema nicht.", RUECK = "Im Zwilling zurückgenommen";
const schreiben = async (f) => { await sSeriell(KEY, async () => { const alt = L(await sGet(KEY, [])), neu = f(alt); if (neu !== alt) await sSet(KEY, neu); }); nachSchreibenNeuLesen([KEY]); return L(await sGet(KEY, [])); };
const glocke = async () => (await import("../../../modules/notifications/repository.js")).notificationsRepository;

/** Les messages de state:msgs derrière ces lignes : [[ligne, message | null, raison]] */
async function finden(zeilen, wer) { const alle = L(await sGet(KEY, [])), t = themenVon(wer.drole); return zeilen.map((d) => { const m = alle.find((x) => x && x.from === "ma" && wieHier(x.id) === d.id.slice(11)); return [d, m || null, !m ? FEHLT : t.includes(msgTopic(m)) ? null : RECHT]; }); }

/** Liest nur : die Zeilen, deren Thema dieses Profil lesen darf. Eine nicht gefundene Nachricht bleibt : nur ein fremdes Thema nimmt den Knopf weg. */
export async function mitteilungMeine(zeilen, wer) { return (await finden(zeilen, wer)).filter(([, , g]) => g !== RECHT).map(([d]) => d.id); }

export const istMitteilung = (d) => /^mitteilung:(?!rest$)./.test(txt(d && d.id)), istPostfach = (d) => /^postfach:./.test(txt(d && d.id));

/** → { getan, nicht, zurueck: [ids passés de « non lu » à « lu »] } */
export async function mitteilungLesen(zeilen, wer) {
  const F = await finden(zeilen, wer), ids = new Set(F.filter(([, m, g]) => m && !g && !m.rd).map(([, m]) => m.id)), nach = ids.size ? await schreiben((l) => (l.some((x) => x && ids.has(x.id) && !x.rd) ? l.map((x) => (x && ids.has(x.id) ? { ...x, rd: true } : x)) : l)) : L(await sGet(KEY, []));
  const da = new Map(nach.map((x) => [x && x.id, x])), getan = [], nicht = []; for (const [d, m, g] of F) { const r = g || (da.has(m.id) && !da.get(m.id).rd ? NICHT : null); if (r) nicht.push([d.id, r]); else getan.push(d.id); }
  if (ids.size) { const { maNachrichtWeg } = await import("../../../modules/notifications/maNachrichtGlocke.js"); try { maNachrichtWeg(nach.filter((x) => x && ids.has(x.id))); } catch (e) { console.warn("[zwilling-loesen] Glocke", e); } }
  return { getan, nicht, gelesen: [...ids] };
}
export async function mitteilungUngelesen(ids) { const s = new Set(L(ids)); if (!s.size) return; await schreiben((l) => l.map((x) => (x && s.has(x.id) ? { ...x, rd: false } : x))); }

/** Une réponse par personne, dans le thème de son message ; plusieurs lignes d'une même personne : une seule réponse. */
export async function mitteilungAntworten(zeilen, text, wer) {
  const [{ maNachricht, maAnhaengen }, { mitteilungNotif }] = await Promise.all([import("../../../modules/dispoteam/komm/maFaeden.js"), import("../../../modules/notifications/ereignisse.js")]);
  const F = await finden(zeilen, wer), je = new Map(), getan = [], nicht = [], gesendet = []; for (const [d, m, g] of F) { if (g || !txt(m && m.maId)) nicht.push([d.id, g || "Zu dieser Nachricht gehört keine Person im Register."]); else je.set(m.maId, [...(je.get(m.maId) || []), [d, m]]); }
  for (const [maId, l] of je) {
    const erste = l[0][1], von = txt(wer.name) || "Disposition", n = maNachricht({ ma: { id: maId, name: txt(erste.name) }, text, topic: msgTopic(erste), von, id: `zw-${globalThis.crypto.randomUUID()}` });
    try { if (!(await schreiben(maAnhaengen(n))).some((x) => x && x.id === n.id)) throw new Error(NICHT); } catch (e) { for (const [d] of l) nicht.push([d.id, txt(e && e.message) || NICHT]); continue; }
    const k = mitteilungNotif(maId, { msgId: n.id, text, von, thema: TOPICS[n.topic] || "" }); if (k) await (await glocke()).sendeAlle([k]).catch((e) => console.warn("[zwilling-loesen] Glocke", e));   // wie in Team : die Nachricht steht, auch wenn die Glocke ausfällt
    gesendet.push({ id: n.id, glocke: (k && k.id) || null }); getan.push(...l.map(([d]) => d.id));
  }
  const r = getan.length ? await mitteilungLesen(zeilen.filter((d) => getan.includes(d.id)), wer).catch(() => ({ gelesen: [] })) : { gelesen: [] }; return { getan, nicht, gesendet, gelesen: r.gelesen };
}
/** La réponse disparaît tant que la personne ne l'a pas lue. → raison | null */
export async function mitteilungAntwortWeg(gesendet, gelesen) {
  const s = new Map(L(gesendet).map((x) => [x.id, x])), schon = L(await sGet(KEY, [])).filter((x) => x && s.has(x.id) && x.rm); const weg = [...s.keys()].filter((id) => !schon.some((x) => x.id === id));
  if (weg.length) { const nach = await schreiben((l) => l.filter((x) => !(x && weg.includes(x.id)))); if (nach.some((x) => x && weg.includes(x.id))) return NICHT; await (await glocke()).zurueckziehenAlle(weg.map((id) => s.get(id).glocke).filter(Boolean)); }
  if (schon.length) return schon.length === 1 ? "Eine Antwort ist schon gelesen und bleibt stehen." : `${schon.length} Antworten sind schon gelesen und bleiben stehen.`; await mitteilungUngelesen(gelesen); return null;
}

// ---- Das Postfach einer Abteilung
async function faeden(zeilen, wer, konto) { const { chatRepository: C } = await import("../../../modules/chat/repository.js"), l = L(await C.abteilungPosteingang({ drole: wer.drole, michId: konto })); return { C, F: zeilen.map((d) => [d, l.find((f) => f && wieHier(f.konvId) === d.id.slice(9)) || null]) }; }
export async function postfachLesen(zeilen, wer, konto) {
  const { dispoKanal } = await import("../../../modules/chat/logic.js"), { C, F } = await faeden(zeilen, wer, konto), getan = [], nicht = [], fertig = [];
  for (const [d, f] of F) { if (!f) { nicht.push([d.id, "Dieses Gespräch ist gerade nicht zu lesen."]); continue; } try { await C.alsGelesen(f.konvId, konto, { kanal: dispoKanal(wer.drole) }); getan.push(d.id); if (f.ungelesen > 0) fertig.push(f.konvId); } catch (e) { nicht.push([d.id, txt(e && e.message) || NICHT]); } }
  const nach = getan.length ? (await faeden(zeilen, wer, konto)).F : []; for (const [d, f] of nach) if (f && f.ungelesen > 0 && getan.includes(d.id)) { getan.splice(getan.indexOf(d.id), 1); nicht.push([d.id, NICHT]); }
  return { getan, nicht, faeden: fertig };
}
export async function postfachUngelesen(ids, konto) { const { chatRepository: C } = await import("../../../modules/chat/repository.js"); for (const id of L(ids)) await C.lesungZuruecknehmen(id, konto); }
export async function postfachAntworten(zeilen, text, wer, konto) {
  const { dispoKanal } = await import("../../../modules/chat/logic.js"), { C, F } = await faeden(zeilen, wer, konto), getan = [], nicht = [], gesendet = [];
  for (const [d, f] of F) { if (!f) { nicht.push([d.id, "Dieses Gespräch ist gerade nicht zu lesen."]); continue; }
    try { const r = await C.dispoSenden(f.konvId, { text, vonId: konto, vonName: txt(wer.name) || wer.drole }, { drole: wer.drole, schreibRechte: wer.schreibRechte, empfaenger: f.maId ? [{ id: f.maId, name: f.wer }] : [] }); if (!r || r.verboten || r.leer) nicht.push([d.id, "Dein Profil darf hier nicht antworten."]); else { getan.push(d.id); gesendet.push({ konvId: f.konvId, id: txt(r.msg && r.msg.id) }); await C.alsGelesen(f.konvId, konto, { kanal: dispoKanal(wer.drole) }).catch(() => null); } } catch (e) { nicht.push([d.id, txt(e && e.message) || NICHT]); } }
  return { getan, nicht, gesendet };
}
export async function postfachAntwortWeg(gesendet, konto) { const { chatRepository: C } = await import("../../../modules/chat/repository.js"); let nein = 0; for (const x of L(gesendet)) { const r = x.id ? await C.nachrichtZuruecknehmen(x.konvId, x.id, { michId: konto, grund: RUECK }) : null; if (!r || r.verboten) nein++; } return nein ? "Diese Antwort lässt sich nicht mehr zurücknehmen." : null; }
