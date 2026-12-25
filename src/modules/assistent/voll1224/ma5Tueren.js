// MA-3 (24.12.2026) — LES PORTES DU CARBURANT ET DU MATÉRIEL (ma5.js) : les dépôts des feuilles Tank et Material. Tout se charge au « Ja ». Une photo se choisit ici, après le « Ja » ; fermée sans photo, rien ne part.
import { nein, txt } from "../handelnBueroHilfe.js";

/** Les photos choisies, préparées et rangées : { ids, namen } ou un refus. `ruf` : la même photo redonnée garde son id. */
export async function fotoHolen(K, dateiWaehlen, { titel, ruf, art = "Foto oder die PDF", fotos = null }) {
  if (fotos) return { ok: true, ids: fotos.ids, namen: fotos.namen };   // choisies au « Ja » donné sans réseau (jaWarten1224.js)
  const [{ frage }, { dateienVorbereiten }, { saveFile }] = await Promise.all([import("../../../lib/frage.js"), import("../../kraftstoff/belegAuswahl.js"), import("../../../lib/files.js")]);
  const j = K.dateiDa || await frage({ titel, text: `Wähle jetzt das ${art} aus.`, okLabel: "Foto auswählen", gefahr: false }); const l = j && j.ok !== false ? await (K.dateiWaehlen || dateiWaehlen)() : []; if (!l.length) return nein("abgebrochen", "Kein Foto ausgewählt. Es ist nichts gesendet.");
  const { neue, abgelehnt } = await dateienVorbereiten(l); if (abgelehnt.length || !neue.length) return nein("datei", "Diese Datei lässt sich nicht lesen. Es ist nichts gesendet."); const ids = neue.map((_, i) => `file-${ruf}-${i}`); for (let i = 0; i < ids.length; i += 1) await saveFile(ids[i], neue[i]); return { ok: true, ids, namen: neue.map((d) => d.name) };
}
const satz = (e, sonst) => nein("nicht_gesendet", `${txt(e && e.message).replace(/[\s.]+$/u, "") || sonst}. Es ist nichts gesendet.`);

export function ma5Tueren(K, tuer, dateiWaehlen) {
  const ich = () => ({ maId: (K.me && K.me.id) || null, name: K.name }); const neu = async (...keys) => { const { queryClient } = await import("../../../data/queryClient.js"); for (const k of keys) await queryClient.invalidateQueries({ queryKey: [k] }).catch(() => {}); };
  const versuch = (fn, keys, sonst) => async (a) => { try { const r = await fn(a); await neu(...keys); return r && r.ok === false ? r : { ok: true, id: (r && r.id) || null, ...(r && r.wartet ? { hinweis: "Kein Netz. Deine Antwort liegt auf dem Telefon und geht von allein raus." } : {}) }; } catch (e) { return satz(e, sonst); } };
  const mitFoto = (titel, fn, art) => async (a) => { const f = await fotoHolen(K, dateiWaehlen, { titel, ruf: a.ruf, art, fotos: a.fotos || null }); return f.ok ? fn(a, f) : f; }; const nachtrag = async () => import("../../kraftstoff/maNachtraeglich.js");
  const VORAB = { maScheinSenden: "Krankenschein", maTankbeleg: "Tankbeleg", maNotfallTankung: "Tankbeleg", maMaterialZurueck: "Rückgabe" };
  return {
    /** Sans réseau : la photo se choisit au « Ja », attend dans la file des fichiers (lib/files.js), et l'ordre la retrouve à son départ. */
    maFotoVorab: tuer((a) => fotoHolen(K, dateiWaehlen, { titel: VORAB[a.porte], ruf: a.ruf, ...(a.porte === "maMaterialZurueck" ? { art: "Foto vom Material" } : {}) })),
    maTankAnfrage: tuer(versuch(async (a) => { const { kraftstoffRepository } = await import("../../kraftstoff/repository.js"); return kraftstoffRepository.einreichen({ ...a.anfrage, ...ich() }); }, ["kraftstoff"], "Die Tankanfrage ist nicht gespeichert")),
    maTankAnfrageWeg: tuer(versuch(async (a) => (await nachtrag()).maNachtraeglichRepository.anfrageZurueckziehen({ anfrageId: a.ergebnis && a.ergebnis.id, maId: ich().maId, akteur: K.name }), ["kraftstoff"], "Die Tankanfrage steht noch")),
    maTankAnfrageZurueckziehen: tuer(versuch(async (a) => (await nachtrag()).maNachtraeglichRepository.anfrageZurueckziehen({ anfrageId: a.anfrageId, maId: ich().maId, grund: a.grund || "", akteur: K.name }), ["kraftstoff"], "Die Tankanfrage steht noch")),
    maBelegVerloren: tuer(versuch(async (a) => (await nachtrag()).maNachtraeglichRepository.belegVerlustMelden({ anfrageId: a.anfrageId, maId: ich().maId, grund: a.grund, akteur: K.name }), ["kraftstoff"], "Die Meldung ist nicht gespeichert")),
    maNotfallTankung: tuer(versuch(mitFoto("Tankbeleg", async (a, f) => (await nachtrag()).notfallEinreichen({ ...ich(), betrag: a.betrag, liter: a.liter, grund: a.grund, dateiIds: f.ids, getanktAm: new Date().toISOString(), clientRequestId: a.ruf })), ["kraftstoff"], "Die Tankung ist nicht gespeichert")),
    maUebergabeAntwort: tuer(versuch(async (a) => { const { uebergabeAntworten } = await import("../../material/uebergabeWarten.js"); return uebergabeAntworten(a.id, K.name, a.details); }, ["material"], "Die Antwort ist nicht gespeichert")),
    maMaterialZurueck: tuer(versuch(mitFoto("Rückgabe", async (a, f) => { const { materialRepository } = await import("../../material/repository.js"); return materialRepository.rueckgabeEinreichen({ artikelId: a.artikelId, baustelle: a.baustelle, menge: a.menge, maId: ich().maId, maName: K.name, fotoId: f.ids[0], fotoName: f.namen[0], notiz: a.notiz || "", zustand: a.zustand, einheitNr: null, clientRequestId: a.ruf }); }, "Foto vom Material"), ["material"], "Die Rückgabe ist nicht gespeichert")),
    maMaterialVerlust: tuer(versuch(async (a) => { const { materialRepository } = await import("../../material/repository.js"); return materialRepository.verlustMaMelden({ artikelId: a.artikelId, baustelle: a.baustelle, menge: a.menge, grund: a.grund, wer: K.name, maId: ich().maId, clientRequestId: a.ruf }); }, ["material"], "Die Meldung ist nicht gespeichert")),
  };
}
