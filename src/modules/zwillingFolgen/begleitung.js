// ============================================================
//  25.12.2026 · ZWILLING-SMART-2 — « MIT DEN FOLGEN » (ordre du Chef, 23:08) : ce qui accompagne la personne qui entre, dans le MÊME appui. Le moteur a déjà choisi le lit libre et la place
//  en voiture (simkern/optionen.js : `aktionen`) ; la feuille « Übernehmen » n'en parle pas, donc rien n'était réservé ni dit. Ici on les relie à la personne, on les dit avant l'appui, et ce que
//  l'app ne peut pas faire (droit, séjour qui commence aujourd'hui et ne se défait plus, porte qui refuse) devient l'Aufgabe du service, jamais un silence. PUR, sauf `rechte`.
// ============================================================
import { ART } from "../planspiel1215/host/plan1222/hand/_vertrag.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim();
export const DIENST = { unterkunft: "Bett", fahrgemeinschaft: "Fahrt", fuhrpark: "Fahrzeug" };
const NAECHTE = (von, bis) => Math.max(1, Math.round((Date.parse(`${bis}T12:00:00Z`) - Date.parse(`${von}T12:00:00Z`)) / 864e5));
const tag = (iso) => iso.split("-").reverse().slice(0, 2).join(".") + ".";

/**
 * @param o option du moteur (`aktionen`) ; g : le geste entier ; teil : ce que CE bouton prend ; faelltAus : qui part
 * @returns [{ profil, aktion, ids, nurAufgabe, wort, auftrag }]  ids : les Schichten qui doivent avoir réussi avant
 */
export function begleitungVon(o, { g, teil, faelltAus = [], haeuser = null, heute = "", darf = () => true }) {
  const schichtenMit = (x, maId, name) => L(x.schichten).filter((s) => L(s.personen).some((p) => (p.id ? p.id === maId : p.name === name))).map((s) => s.id), alle = L(teil.schichten).map((s) => s.id), ganz = alle.length === L(g.schichten).length, aus = [];
  const dazu = (profil, aktion, ids, wort, auftrag, geht = true, frist = null) => aus.push({ profil, aktion, ids, nurAufgabe: !geht || !darf(profil), wort, auftrag, ...(frist ? { frist } : {}) });
  for (const { art, objekt, werte: w } of L(o && o.aktionen)) {
    const a = { art, objekt, werte: w, basis: {} }, maId = txt(w && w.maId);
    if (art === ART.belegen || art === ART.mitfahren) {
      const ids = schichtenMit(teil, maId, w.name); if (!ids.length || ids.length !== schichtenMit(g, maId, w.name).length) continue;   // seulement ce qui vaut pour les Schichten de ce bouton
      const echt = !!maId && !maId.startsWith("name:");
      if (art === ART.mitfahren) dazu("fahrgemeinschaft", a, ids, `${w.name} fährt mit`, `${w.name} in die Fahrt aufnehmen`, echt);
      else { const h = txt((L(haeuser).find((x) => x && String(x.id) === String(w.unterkunftId)) || {}).name) || "einer Unterkunft", n = NAECHTE(w.von, w.bis);
        dazu("unterkunft", a, ids, `Bett für ${w.name} in ${h}, ${n === 1 ? "1 Nacht" : `${n} Nächte`}`, `Bett für ${w.name} in ${h} eintragen, ${tag(w.von)} bis ${tag(w.bis)}`, echt && txt(w.von) > heute, { tag: txt(w.von), zeit: "00:00", warum: "danach muss die Unterkunft das Bett selbst eintragen" }); }
    } else if (ganz && art === ART.aussteigen && L(faelltAus).some((x) => (x.id ? txt(x.id) === maId : x.name === w.name))) dazu("fahrgemeinschaft", a, alle, "", `${w.name} aus der Fahrt nehmen`);
    else if (ganz && art === ART.fahrer) dazu("fahrgemeinschaft", a, alle, `${w.fahrerName} fährt die Fahrgemeinschaft`, `${w.fahrerName} als neuen Fahrer eintragen`);
  }
  return aus;
}
/**
 * La voiture : la ville calcule sans les Fahrten (mêmes nombres partout), elles sont donc reliées ici, après le choix, avec la règle du moteur (kombination.js, « freier Platz in einer bestehenden
 * Fahrgemeinschaft ») : même Baustelle, même jour, une place libre. Trajet simple : la main monte et descend. Fahrgemeinschaft (fgId), conducteur qui part : l'Aufgabe du service.
 * @param fahrten la liste de l'app, null = pas lue (rien n'est dit) ; tagVon : (schichtId) => « AAAA-MM-JJ »
 */
export function fahrtVon(fahrten, { teil, faelltAus = [], tagVon, darf = () => true }) {
  const aus = [], besetzt = new Map(), gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase(), ist = (x, p) => (txt(x && x.maId) && p.id ? txt(x.maId) === p.id : gleich(x && x.name, p.name));
  const echt = L(fahrten).filter((f) => f && f.id && !/storn|abgesagt|entf/i.test(txt(f.status)) && !f.durchgefuehrt), fahrer = (f) => ({ maId: txt(f.fahrer && f.fahrer.maId) || txt(f.fahrerId), name: txt(f.fahrer && f.fahrer.name) || txt(f.fahrerName) });
  for (const s of L(teil.schichten)) {
    const iso = tagVon(s.id), amTag = echt.filter((f) => txt(f.datum).slice(0, 10) === iso), hier = amTag.filter((f) => gleich(f.baustelle, s.bau)), wo = `${s.bau}, ${tag(iso)}`;
    const einfach = (f) => f.fahrerId !== undefined && !txt(f.fgId) && !/^fg:/.test(String(f.id)), dazu = (art, f, p, wort, auftrag, geht) => aus.push({ profil: "fahrgemeinschaft", aktion: { art, objekt: { typ: "fahrt", id: f.id }, werte: { fahrtId: f.id, maId: p.id, name: p.name }, basis: {} }, ids: [s.id], nurAufgabe: !geht || !darf("fahrgemeinschaft"), wort, auftrag, ...(art === ART.mitfahren && /^\d{1,2}:\d\d/.test(txt(f.abfahrtZeit)) ? { frist: { tag: txt(f.datum).slice(0, 10), zeit: txt(f.abfahrtZeit), warum: "danach ist die Fahrt schon weg" } } : {}) });
    const weg = L(faelltAus).filter((x) => x.von <= iso && x.bis >= iso).map((x) => ({ id: txt(x.id), name: x.name })), frei = new Map(hier.map((f) => [f.id, txt(f.plaetze) === "" ? 0 : Number(f.plaetze) - L(f.mitfahrer).filter((m) => !weg.some((p) => ist(m, p))).length - (besetzt.get(f.id) || 0)])), ohneFahrer = new Set();
    for (const p of weg) for (const f of hier) { if (ist(fahrer(f), p)) { ohneFahrer.add(f.id); dazu(ART.fahrer, f, p, "", `Neuen Fahrer bestimmen: ${wo}, statt ${p.name}`, false); } else if (L(f.mitfahrer).some((m) => ist(m, p))) dazu(ART.aussteigen, f, p, "", `${p.name} aus der Fahrt nehmen: ${wo}`, einfach(f) && !!p.id); }
    for (const q of L(s.personen)) { const p = { id: txt(q.id), name: q.name }; if (amTag.some((f) => ist(fahrer(f), p) || L(f.mitfahrer).some((m) => ist(m, p)))) continue;
      const f = hier.find((x) => !ohneFahrer.has(x.id) && frei.get(x.id) > 0); if (!f) continue; frei.set(f.id, frei.get(f.id) - 1); besetzt.set(f.id, (besetzt.get(f.id) || 0) + 1);
      dazu(ART.mitfahren, f, p, `${p.name} fährt bei ${fahrer(f).name || "der Fahrt"} mit`, `${p.name} in die Fahrt aufnehmen: ${wo}`, einfach(f) && !!p.id); }
  }
  // d'abord descendre, puis monter : la place de qui part est celle de qui vient
  return aus.sort((a, b) => (a.aktion.art === ART.mitfahren) - (b.aktion.art === ART.mitfahren));
}
/** Les Fahrten de l'app, par la porte de la main. Pas lues : null. */
export async function fahrtenLesen() { try { const P = await import("../planspiel1215/host/plan1222/hand/porten.js"), l = await (await P.echtePorten().fahrten()).fahrten.liste(); return Array.isArray(l) ? l : null; } catch (e) { console.warn("[ersatz] Fahrten nicht gelesen", e && e.message); return null; } }
/** Les mots avant l'appui : ce que l'appui réserve ; et, une fois par service, ce qui part en Aufgabe. */
export const begleitWorte = (l) => [...new Set(l.filter((x) => !x.nurAufgabe && x.wort).map((x) => x.wort))];
export const begleitDienste = (l) => l.filter((x) => x.nurAufgabe).map((x) => DIENST[x.profil]);
/** « Schon da » n'est pas un échec : la personne est déjà dans la voiture, ou n'y est plus. */
export const schonSo = (grund) => /fährt schon|fährt hier nicht mit/.test(txt(grund));
/**
 * Ce que le bouton avait promis (« fährt bei … mit », « Bett in … ») et que le calcul refait à l'appui ne trouve plus : on le tente quand même, la porte répond et donne la vraie raison
 * (voiture pleine, « fährt schon mit »). Sans cela, la promesse disparaissait sans un mot. Une autre voiture ou un autre lit pour la même personne la remplace.
 */
export function mitVersprochen(neu, alt) {
  const wer = (x) => txt(x.aktion && x.aktion.werte && x.aktion.werte.maId), traegt = (x) => [ART.belegen, ART.mitfahren].includes(x.aktion && x.aktion.art), da = (x) => L(neu).some((y) => traegt(y) && y.profil === x.profil && wer(y) === wer(x) && x.ids.every((i) => y.ids.includes(i)));
  const fehlt = L(alt).filter((x) => traegt(x) && !x.nurAufgabe && x.wort && wer(x) && !da(x)); return fehlt.length ? [...L(neu), ...fehlt] : L(neu);
}
/** Une Aufgabe par service, pour ce que l'appui n'a pas pu réserver. */
export function begleitAufgaben(l, wo) {
  return [...new Set(l.map((x) => x.profil))].map((profil) => { const t = [...new Set(l.filter((x) => x.profil === profil).map((x) => (x.grund ? `${x.auftrag} (${x.grund.replace(/\.$/, "")})` : x.auftrag)))];
    return { art: ART.aufgabe, objekt: { typ: "aufgabe", id: profil }, werte: { besitzerRolle: profil, titel: `${wo} · ${t.length === 1 ? l.find((x) => x.profil === profil).auftrag : `${DIENST[profil]}: ${t.length} Punkte klären`}`.slice(0, 160), beschreibung: `Aus dem Digitalen Zwilling.\n${t.map((x) => `- ${x}`).join("\n")}`, prioritaet: "wichtig" }, basis: {} }; });
}
/** Les droits du profil connecté, avec la règle de la main elle-même. */
export async function rechte() { const P = await import("../planspiel1215/host/plan1222/hand/porten.js"), p = P.echtePorten(), { drole } = p.wer(); return (bereich) => p.darf(bereich, drole); }
