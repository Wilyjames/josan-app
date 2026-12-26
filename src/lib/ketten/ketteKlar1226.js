// ============================================================
//  SMART · KETTE (JUMEAU-2, 26.12.2026 ; ordre du Chef « les 7 dimensions du smart ») — QUI BLOQUE, DEPUIS QUAND, ET PAR QUEL GESTE ÇA REPART.
//  Clé `smart:kette_klar_1226` (AUS : `ketteWartetAuf`, à l'identique). Fichier PUR : ni lecture, ni écriture, ni horloge.
//
//  CE QUI ÉTAIT FAUX, lu dans le code :
//   · le oui d'une étape allait toujours à qui a ouvert la chaîne, même sans le droit de le donner (Teamleiter et l'étape « Plan ») ;
//   · l'étape à deux tâches (Unterkunft + Fahrgemeinschaft) accusait toujours l'Unterkunft, même quand elle avait fini ;
//   · une tâche effacée, stornée ou rejetée faisait attendre la chaîne pour toujours, chez quelqu'un qui n'a plus rien ;
//   · la Zusage du remplaçant s'affichait « wartet auf deine Antwort » chez l'Einsatzleitung, et cachait les étapes qu'elle pouvait déjà faire ;
//   · une étape en échec ne se distinguait pas d'une étape jamais faite.
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { darfSchreiben, istProfil, schreibRechteAktuell, schreibRollen } from "../roles.js";
import { berlinTag } from "../dates.js";
import { KETTE_ABWESENHEIT } from "./abwesenheit.js";
import { ausfuehrungsSchluessel, schrittStand, schrittZaehlt } from "./kette.js";

export const KETTE_KLAR = "smart:kette_klar_1226";
export function ketteKlarAn() { try { return schalterAn(KETTE_KLAR) === true; } catch { return false; } }

const txt = (v) => String(v == null ? "" : v).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const FERTIG = new Set(["erledigt", "geprueft"]), WEG = new Set(["storniert", "verworfen"]);

/** Ce qui attend : un oui · une tâche · la Zusage du remplaçant · une tâche arrêtée · une tâche disparue · une étape qui n'a pas marché. */
export const WARTET = Object.freeze({ JA: "freigabe", AUFGABE: "antwort", ZUSAGE: "zusage", STEHT: "steht", FEHLT: "aufgabe_fehlt", FEHLER: "fehler", VORBEI: "vorbei" });

/** Les tâches qu'une étape a posées (même lecture que `aufgabenDesSchritts`). */
export function aufgabenIds(kette, st) {
  const ids = st && st.ergebnis ? liste(st.ergebnis.aufgaben).filter(Boolean) : [];
  return ids.length ? ids : [ausfuehrungsSchluessel(kette && kette.id, st && st.code)];
}

/** Ceux qui peuvent donner ce oui : qui a ouvert, s'il en a le droit ; sinon les profils que la matrice désigne. */
export function werGibtJa(d, eroeffner, rechte = schreibRechteAktuell()) {
  const e = txt(eroeffner), b = txt(d && d.bereich);
  if (e && (!b || !istProfil(e) || darfSchreiben(b, e, rechte))) return [e];
  return schreibRollen(b, rechte).filter(istProfil);
}

const zeitVon = (st) => (st && (txt(st.am) || (st.freigabe && txt(st.freigabe.am)))) || "";

/** Une étape faite : ce que sa condition attend encore. `null` : plus rien. `aufgaben` : { id → { status, rolle, seit, grund, frist } } ou null (pas lu). */
function rest(kette, d, st, { beobachtet, aufgaben, eroeffner }) {
  if (!d.bedingungCode) return null;
  const w = beobachtet && Object.prototype.hasOwnProperty.call(beobachtet, d.bedingungCode) ? beobachtet[d.bedingungCode] : null;
  if (w === true) return null;
  const basis = { schritt: d.code, nr: d.nr, seit: zeitVon(st), ungelesen: false };
  if (!d.zugewiesen) return { ...basis, art: WARTET.ZUSAGE, fuer: eroeffner ? [eroeffner] : [], person: txt(kette.kontext && kette.kontext.ersatz), ungelesen: w !== false };
  if (!aufgaben) return { ...basis, art: WARTET.AUFGABE, fuer: [txt(d.traeger) || eroeffner].filter(Boolean), ungelesen: w !== false };
  const offen = aufgabenIds(kette, st).map((id) => ({ id, ...(aufgaben[id] || { fehlt: true }) })).filter((a) => !FERTIG.has(txt(a.status)));
  if (!offen.length) return null;
  const weg = offen.find((a) => a.fehlt || WEG.has(txt(a.status)));
  if (weg) return { ...basis, art: WARTET.FEHLT, fuer: werGibtJa(d, eroeffner), aufgabe: weg.id };
  const steht = offen.find((a) => txt(a.status) === "blockiert"), rollen = [...new Set(offen.map((a) => txt(a.rolle) || txt(d.traeger)).filter(Boolean))];
  return { ...basis, art: steht ? WARTET.STEHT : WARTET.AUFGABE, fuer: steht && eroeffner ? [...new Set([...rollen, eroeffner])] : rollen, bei: rollen, aufgabe: (steht || offen[0]).id, aufgaben: offen.map((a) => ({ id: a.id, rolle: txt(a.rolle) || txt(d.traeger) })),
    ...(steht && txt(steht.grund) ? { grund: txt(steht.grund) } : {}), ...(txt((steht || offen[0]).frist) ? { frist: txt((steht || offen[0]).frist) } : {}) };
}

/**
 *  CE QUE CETTE CHAÎNE ATTEND MAINTENANT, une ligne par attente.
 *  Une chaîne à tâches va pas à pas. L'Ersatz non : la Zusage ou l'Unterkunft en attente n'empêchent pas l'étape suivante (rien dans les étapes ne l'exige),
 *  donc le prochain oui se montre en même temps ; `nebenbei` dit alors ce qui manque encore.
 *  Un Ersatz dont le jour est passé n'attend plus rien : tout donné, il se tait ; sinon une seule ligne, « die Schicht ist vorbei », pour le fermer.
 *  @returns [{ schritt, nr, von, art, fuer, seit, ungelesen, … }] ; vide : rien n'attend.
 */
export function ketteAttenten(def, kette, { beobachtet = null, aufgaben = null, heute = berlinTag(new Date()) } = {}) {
  if (!def || !kette || kette.abgebrochen) return [];
  const eroeffner = txt(kette.eroeffnetRolle), aus = [], parallel = def.code === KETTE_ABWESENHEIT;
  const schritte = [...liste(def.schritte)].filter((d) => schrittZaehlt(kette, d.code)).sort((a, b) => (a.nr || 0) - (b.nr || 0)), von = schritte.length;
  let vorher = txt(kette.eroeffnetAm) || null;
  const tag = parallel ? txt(kette.kontext && kette.kontext.datum).slice(0, 10) : "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(tag) && heute && tag < heute) {
    const d = schritte.find((x) => (schrittStand(kette, x.code) || {}).stand !== "erledigt"); if (!d) return [];
    return [{ schritt: d.code, nr: d.nr, von, art: WARTET.VORBEI, fuer: werGibtJa({ bereich: "kette" }, eroeffner), seit: tag, ungelesen: false }];
  }
  for (const d of schritte) {
    const st = schrittStand(kette, d.code);
    if (!st || st.stand !== "erledigt") {
      const fehler = st && st.stand === "fehlgeschlagen";
      const warum = st && st.refus ? txt(st.refus.text) : "";
      aus.push({ schritt: d.code, nr: d.nr, von, art: fehler ? WARTET.FEHLER : WARTET.JA, fuer: werGibtJa(d, eroeffner), seit: (fehler && zeitVon(st)) || vorher, ungelesen: false, ...(warum ? { grund: warum } : {}) });
      break;
    }
    const r = rest(kette, d, st, { beobachtet, aufgaben, eroeffner });
    if (r) { aus.push({ ...r, von, seit: r.seit || vorher }); if (!parallel) break; }
    vorher = zeitVon(st) || vorher;
  }
  // « Zusage fehlt » à côté du prochain oui, chez la même personne : une ligne, pas deux.
  const ja = aus.find((x) => x.art === WARTET.JA || x.art === WARTET.FEHLER), zusage = aus.find((x) => x.art === WARTET.ZUSAGE && !x.ungelesen);
  if (ja && zusage) return aus.filter((x) => x !== zusage).map((x) => (x === ja ? { ...x, nebenbei: { art: WARTET.ZUSAGE, person: zusage.person, seit: zusage.seit } } : x));
  return aus;
}
