// S1-FRAGEN · Quellen QUALITÄT. Die Abweichungen kommen mit der Welt (welt.abweichungen, das Register des Moduls) ; die Nachweise mit der Quelle dokMappe (dokumente.js).
import { darfVerbandbuch } from "../../../../lib/assistent/wissen/fragen/leser/qualitaet.js";
import { kv } from "./grund.js";

const O = (x) => x && typeof x === "object" && !Array.isArray(x);
export const QUELLEN = {
  /** Was der Schirm « Durchführung » für die Präsenz-Kontrolle liest (K7 26.12) : Zeiten, Anwesenheit, Feststellung, Kontrolle, und von einer Klärung nur ihr Platz und ihr Stand. Kein Lohn. */
  async praesenz(ctx) {
    const [{ klaerungRepository, KLAERUNG_KEY }, { frischGelesen }, { leseFehlerFuer }, { checkinAbgleichAn }, { statusLesenFuer }] = await Promise.all([import("../../../ln/klaerung.js"), import("../../../../lib/storage.js"), import("../../../../lib/leseFehler.js"), import("../../../durchfuehrung/checkinAbgleich.js"), import("../../../antraege/checkinStatus.js")]);
    const [ist, anwesen, durchfuehrung, elkontrolle, faelle] = await Promise.all([...["state:ist", "state:anwesen", "state:durchfuehrung", "state:elkontrolle"].map((k) => kv(k, {})), klaerungRepository.liste()]);
    if (![ist, anwesen, durchfuehrung, elkontrolle].every(O) || !Array.isArray(faelle) || leseFehlerFuer(KLAERUNG_KEY) || !frischGelesen(KLAERUNG_KEY)) return null;
    const checkins = checkinAbgleichAn() ? await statusLesenFuer(ctx && ctx.drole) : null;   // wie am Schirm : ohne dieses Recht oder ohne den Schalter bleibt das Handy daneben weg
    return { ist, anwesen, durchfuehrung, elkontrolle, klaerungen: faelle.filter(Boolean).map((k) => ({ ref: k.ref || null, status: k.status || "" })), checkins: Array.isArray(checkins) ? checkins : [] };
  },
  /** Das Register, wenn die App es nicht mitgebracht hat (N1, 24.12) : dieselbe Lesung wie der Bildschirm ; was ein Profil davon sieht, entscheidet der Leser (nkSichtbarFuer). */
  async abweichungen() {
    const [{ nichtkonformitaetenRepository, NK_KEY }, { frischGelesen }, { leseFehlerFuer }] = await Promise.all([import("../../../../lib/audit/nichtkonformitaeten.js"), import("../../../../lib/storage.js"), import("../../../../lib/leseFehler.js")]);
    const l = await nichtkonformitaetenRepository.liste(); return Array.isArray(l) && frischGelesen(NK_KEY) && !leseFehlerFuer(NK_KEY) ? l : null;
  },
  /** Das Verbandbuch, nur Tag und Stand jeder Meldung : kein Name, kein Ort, keine Verletzung verlässt diese Zeile. Ohne Recht oder ohne Antwort : null. */
  async unfaelle(ctx) {
    if (!darfVerbandbuch(ctx && ctx.drole)) return null;
    const [{ arbeitsunfallRepository }, { unfallTag }, { unfallStand }] = await Promise.all([import("../../../arbeitsunfall/repository.js"), import("../../../arbeitsunfall/bgFrist1213.js"), import("../../../arbeitsunfall/logic.js")]);
    const l = await arbeitsunfallRepository.verbandbuch();
    return Array.isArray(l) ? l.filter((r) => r && !r.archiviert_am).map((r) => ({ tag: unfallTag(r), offen: ["offen", "bg_offen"].includes(unfallStand(r).key) })) : null;
  },
  /** Die Lehren aus der Erfahrung (state:lehren), wie die Lage sie liest. */
  async qualitaetLehren() {
    const [{ lehrenRepository, LEHREN_KEY }, { frischGelesen }, { leseFehlerFuer }] = await Promise.all([import("../../../../lib/erfahrung/repository.js"), import("../../../../lib/storage.js"), import("../../../../lib/leseFehler.js")]);
    const l = await lehrenRepository.liste();
    return Array.isArray(l) && frischGelesen(LEHREN_KEY) && !leseFehlerFuer(LEHREN_KEY) ? l : null;
  },
};
