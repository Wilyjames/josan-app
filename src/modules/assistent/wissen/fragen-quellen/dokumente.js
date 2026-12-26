// JOSAN · sources des questions DOKUMENTE (S1-FRAGEN) : les portes du Datencenter, de l'Audit-Mappe et de la Dokumentation. Lecture seule.
// La paie et la santé restent dehors : leurs catégories ne sont pas demandées, une pièce d'un type médical est retirée avant de sortir.
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";
import { frischGelesen } from "../../../../lib/storage.js";

const VERBOTEN = ["lohn", "au"], GESUND = /untersuchung|bahnarzt|psycholog|attest|sehtest|tauglich|krank|medizin|impf|\bG ?\d{2}\b|\bAU\b/i;
const gelesen = (k) => !leseFehlerFuer(k) && frischGelesen(k);

export const QUELLEN = {
  /** S2 26.12 : dieselbe Liste wie « Bautagebuch-Einträge der Baustellen » ; das Recht hält der Server (baustellen.write). */
  async bautagebuch(ctx, f) {
    const [{ bautagebuchRepository }, { elemente }, { bauZeit }] = await Promise.all([import("../../../bautagebuch/repository.js"), import("../../../bautagebuch/logic.js"), import("../../../../lib/assistent/wissen/fragen/leser/bautagebuch1226.js")]);
    const z = bauZeit(f), l = await bautagebuchRepository.liste(z.von, z.bis); if (!Array.isArray(l)) return null;
    return l.map((e) => ({ tag: String(e.tag || "").slice(0, 10), baustelle: String(e.baustelle || ""), wer: String(e.verfasser_name || ""), teile: elemente(e).map((t) => `${t.art}: ${t.text}`) }));
  },
  async dokArchiv(ctx) {
    const [{ datencenterRepository }, L, { quellenFuerKategorien }, { istMedizinisch }] = await Promise.all([import("../../../datencenter/repository.js"), import("../../../datencenter/logic.js"), import("../../../datencenter/quellenTeil.js"), import("../../../verwaltung/logic.js")]);
    const kat = L.sichtbareKategorien(ctx.drole).filter((k) => !VERBOTEN.includes(k)); if (!kat.length) return null;
    const [einst, status] = await Promise.all([datencenterRepository.einstellungen(), datencenterRepository.bearbStatusList().catch(() => ({}))]);
    const nur = quellenFuerKategorien(kat, einst.dokumente || {}), Q = await datencenterRepository.quellen(nur ? { nur } : undefined); if (!Q) return null;
    const v = Q.verwaltung || {}, typen = new Set((v.dokumentTypen || []).filter((t) => t && istMedizinisch(t.kategorie)).map((t) => String(t.id))), weg = new Set((v.maDokumente || []).filter((d) => d && typen.has(String(d.typId))).map((d) => `md:${d.id}`));
    const alle = L.nurSichtbareKategorien(L.wendeOverlayAn(L.sammleDokumente({ weeks: ctx.weeks || [], ...Q }), einst.dokumente || {}, { statusOverlay: status || {} }), ctx.drole);
    return { fehlt: ((Q._stand && Q._stand.fehlendeQuellen) || []).length,
      docs: alle.filter((d) => !VERBOTEN.includes(d.kategorie) && !VERBOTEN.includes(d.quellKategorie) && !weg.has(d.id) && !GESUND.test(`${d.name} ${d.bezug}`)).map((d) => ({ id: d.id, name: d.name, kategorie: d.kategorie, bezug: d.bezug, wer: d.wer, datum: d.datum })) };
  },
  async dokRegister() {
    const { dokumentregisterRepository, dokumentregisterZeigerRepository, REGISTER_KEY, REGISTER_ZEIGER_KEY } = await import("../../../datencenter/registerRepository.js");
    const [fichen, zeiger] = await Promise.all([dokumentregisterRepository.liste(), dokumentregisterZeigerRepository.zeiger()]);
    if (!Array.isArray(fichen) || !Array.isArray(zeiger) || !gelesen(REGISTER_KEY) || !gelesen(REGISTER_ZEIGER_KEY)) return null;
    return { fichen: fichen.map((f) => ({ wurzel: f.wurzel, quelleIds: (f.herkunft && f.herkunft.quelleIds) || [] })), zeiger };
  },
  async dokBuecher(ctx) {
    const [{ dokumentationRepository }, { abteilungenFuer }, { DOKUMENTATIONEN_KEY }] = await Promise.all([import("../../../dokumentation/repository.js"), import("../../../dokumentation/logic.js"), import("../../../dokumentation/archiv.js")]);
    const l = await dokumentationRepository.archivListe({ abteilungIds: abteilungenFuer(ctx.drole).map((a) => a.id), drole: ctx.drole });
    return Array.isArray(l) && gelesen(DOKUMENTATIONEN_KEY) ? l.map((e) => ({ abteilungId: e.abteilungId, nummer: e.nummer, version: e.version, titel: e.titel, erstelltAm: e.erstelltAm })) : null;
  },
  async dokMappe() { const { mappeQuellenLaden } = await import("../../../audit/mappeQuellen.js"); const q = await mappeQuellenLaden(); return q && Array.isArray(q.weeks) && q.weeks.length ? q : null; },
};
