// Fragment « palette » de MA-DESIGN (Heute) : MA-13 et son équipe, BS-014 / BS-021 / BS-040,
// KW 45 (Heute frei le So. 08.11.) et KW 46 (Mo. 09.11.2026), comme sur ecrans/heute-*.png et dk-heute.png.
// DEV seulement (assemblé par seedPalette.js) ; jamais montré en production.
// En dernier : si une autre fenêtre a déjà posé la semaine (Plan : KW 46, Stunden : KW 45), on la garde.
export const reihenfolge = 90;

const BS014 = "BS-014 · Nordring · Gleis 3";
// Hinweise de la palette (heute-*.png « Gleis 4 bleibt befahren · Zufahrt Ladestraße », pastille 2).
const z014 = { betra: "Betra 4711", sipla: "SiPla", artDerArbeit: "Schienenwechsel Gleis 3",
  hinweise: [{ text: "Gleis 4 bleibt befahren", kategorie: "sicherheit", kritisch: true }, { text: "Zufahrt Ladestraße über Tor 2", kategorie: "organisation" }],
  // L'appartenance de la mesure : sans elle, Checkliste et Leistungsnachweis attendent « Eigentum der Maßnahme ».
  eigentum: { massnahme: "josan", personal: "josan", material: "josan", leistung: "josan" },
  // Einweisung SAS à 06:45, obligatoire pour cette Schicht, planifiée (heute-vor.png « Einweisung SAS · 06:45 /
  // am Stellwerk · MA-3 · Pflicht für diese Schicht / geplant ») : l'Einweisung du Zusatz, et son contact (art
  // einweisung_sas, comme la Dispo le saisit).
  // Le monde dit ce qui s'est passé jusqu'à maintenant : à 06:45 lundi, l'Einweisung est faite et son Nachweis reçu
  // (heute-waehrend/nach.png : la ligne quitte la liste, « ✓ 1 heute erledigt »).
  einweisung: { pflicht: true, status: Date.now() >= new Date(2026, 10, 9, 6, 45).getTime() ? "nachweis_erhalten" : "geplant", zeit: "06:45" },
  kontakte: [{ art: "einweisung_sas", name: "MA-3", ort: "Stellwerk", zeit: "06:45", quelle: "hand" }] };
const z021 = { eigentum: z014.eigentum };

// Material de BS-014 (heute-*.png « 6 Positionen · 3 davon bei dir », pastille 1) : six postes au plan (block.mat),
// deux remis à MA-13, un troisième déposé au chantier à confirmer (Übergabe am Einsatzort, uebergabeArt « depot »).
const MAT = [["pal-wlk", "Warnleuchten-Kiste", 2], ["pal-ww", "Warnweste", 3], ["pal-hl", "Handlampe", 2], ["pal-ab", "Absperrbake", 12], ["pal-fg", "Funkgerät", 2], ["pal-eh", "Erste-Hilfe-Tasche", 1]];
const materialPalette = (bs) => {
  const inventar = MAT.map(([id, name]) => ({ id, name, bestand: 20, einheit: "Stk", kategorie: "sicherung" }));
  const aus = (id, artikelId, extra = {}) => ({ id, typ: "ausgabe", artikelId, menge: 1, baustelle: bs, empfaenger: "MA-13", empfaengerId: "ma-13", wer: "Lager", ts: "2026-11-06T07:00:00.000Z", ...extra });
  return { inventar, bewegungen: [aus("pal-b1", "pal-ww"), aus("pal-b2", "pal-hl"), aus("pal-b3", "pal-wlk", { uebergabeArt: "depot", ts: "2026-11-08T16:00:00.000Z" })], rueckgaben: [] };
};

import { baueAnschlag } from "../anschlaege/logic.js";
import { sKey, wKey, schnappschuss, fingerprint } from "../bestaetigung/logic.js";
import { weekEinsaetze } from "../../lib/woche.js";

const SAMSTAG_ABEND = "2026-11-07T17:00:00.000Z";   // sa. 07.11, 18:00 Berlin (comme le Plan de 2c)
/** Confirme, au samedi soir, les Schichten de MA-13 dans les semaines `montage` (ISO du lundi) : ajoutées au conf2. */
export function samstagBestaetigt(welt, montage) {
  const conf2 = welt.demoStates.conf2 || (welt.demoStates.conf2 = {});
  for (const w of welt.weeks || []) {
    const m = new Date(w.monday); const iso = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}-${String(m.getDate()).padStart(2, "0")}`;
    if (!montage.includes(iso)) continue;
    const k = wKey(w.tag, "MA-13"); const alt = conf2[k] || {};
    const schichten = { ...(alt.schichten || {}) };
    for (const e of weekEinsaetze(w).filter((x) => x.name === "MA-13")) {
      if (schichten[sKey(e)] && schichten[sKey(e)].st === "bestaetigt") continue;
      const snap = schnappschuss(e, w.monday);
      schichten[sKey(e)] = { st: "bestaetigt", ts: SAMSTAG_ABEND, quelle: "app", v: fingerprint(snap), snap };
    }
    conf2[k] = { ...alt, ts: alt.ts || SAMSTAG_ABEND, schichten };
  }
}

export default function heute(welt, h) {
  // Aushänge (heute-vor.png : 1, « Sicherheitsunterweisung Winterbetrieb », Geschäftsführung, bis 31.12.2026) :
  // versé à state:anschlaege par paletteVersen (2b), APRÈS seedeDemoAnschlaege. Si une autre fenêtre l'a posé, on le garde.
  if (!welt.demoStates.anschlaege) h.beitrag({ anschlaege: { items: [{ ...baueAnschlag({ id: "an-palette-winter", titel: "Sicherheitsunterweisung Winterbetrieb",
    text: "Ab 16.11. gilt der Winterbetrieb: Streugut an jedem Zugang, Handlampen geladen, Kälteschutz in der PSA. Bitte lesen und bestätigen.",
    zielgruppe: "alle", von: "Geschäftsführung", vonRolle: "chefin", gueltigBis: "2026-12-31", ts: "2026-11-06T08:00:00.000Z" }), demo: true }] } });
  for (const [id, name] of [["ma-13", "MA-13"], ["ma-14", "MA-14"], ["ma-17", "MA-17"], ["ma-2", "MA-2"], ["ma-3", "MA-3"]]) h.person({ id, name });
  const kw45 = h.woche("2026-11-02");
  if (!kw45.blocks.length) {
  h.block(kw45, "BS-021 · Hafenblock · Weiche 12", { 0: { u: "07:00-16:00", k: "InfraGo", a: "A-2301", z: z021, p: [["150 SA", "MA-13"]] }, 1: { u: "07:00-16:00", k: "InfraGo", a: "A-2301", p: [["150 SA", "MA-13"]] } });
  h.block(kw45, BS014, { 4: { u: "07:00-16:00", k: "InfraGo", a: "A-2291", tp: "Parkplatz an der Ladestraße", z: z014, p: [["150 SA", "MA-13"]] } });
  }
  const kw46 = h.woche("2026-11-09");
  if (!kw46.blocks.length) {
    const team = [["100 SI", "MA-14"], ["150 SA", "MA-13"], ["200 HELFER", "MA-17"]];
    h.block(kw46, BS014, {
      0: { u: "07:00-16:00", k: "InfraGo", a: "A-2291", tp: "Parkplatz an der Ladestraße", ap: "Einsatzleitung MA-2", z: z014, p: team },
      1: { u: "07:00-16:00", k: "InfraGo", a: "A-2291", tp: "Parkplatz an der Ladestraße", ap: "Einsatzleitung MA-2", z: z014, p: team },
    });
    h.block(kw46, "BS-021 · Hafenblock · Weiche 12", { 2: { u: "07:00-16:00", k: "InfraGo", a: "A-2301", p: [["150 SA", "MA-13"]] }, 4: { u: "07:00-16:00", k: "InfraGo", a: "A-2301", p: [["150 SA", "MA-13"]] } });
    h.block(kw46, "BS-040 · BÜ Lindenweg", { 5: { u: "06:00-14:00", k: "DB Netz", a: "A-2410", p: [["150 SA", "MA-13"]] } });
  }
  // KW 49 : la Schicht du Di. 01.12 (BS-040, 150 SA), le jour où le Führerschein de MA-13 n'est plus valable
  // (DÉCIDÉ A 06:48Z, Josan-Hinweis de l'image). KW 46/47 du Plan ne bougent pas.
  const kw49 = h.woche("2026-11-30");
  if (!kw49.blocks.length) h.block(kw49, "BS-040 · BÜ Lindenweg", { 1: { u: "06:00-14:00", k: "DB Netz", a: "A-2410", p: [["150 SA", "MA-13"]] } });
  // heute-frei.png (dim. 08.11) : rien à confirmer. Même récit que le Plan de 2c avant lundi (« la semaine entière
  // confirmée le samedi soir ») : samedi 18:00, MA-13 a confirmé AUSSI ce qui l'attendait plus loin (KW 47, KW 49).
  // À partir de lundi, le monde reste celui de 2c (KW 47 Di. ouverte, KW 49 Di. ouverte : « 5 offen », décision (c)).
  // La règle (lage.bestaetigen) n'est pas touchée ; on fusionne Schicht par Schicht, sans rien écraser.
  if (Date.now() < new Date(2026, 10, 9).getTime()) samstagBestaetigt(welt, ["2026-11-16", "2026-11-30"]);
  // Ce que Heute lit sur la cellule du lundi, posé AUSSI quand une autre fenêtre (Plan) a déjà dessiné KW 46 :
  // Zusatz (Hinweise, Eigentum, Arbeit) complété sans rien écraser, et le Material du Kasten.
  // Fahrgemeinschaft (heute-vor.png « MA-14 fährt ») : posée par le semis de la démo (demoWeltRest.js), qui fait
  // conduire la PREMIÈRE personne de la cellule — d'où MA-14 en tête de l'équipe quand la cellule est la nôtre.
  const b014 = kw46.blocks.find((b) => b && Array.isArray(b.titles) && String(b.titles[0] || "").startsWith("BS-014"));
  if (!b014) return;
  for (const d of [0, 1]) if (b014.days[d]) {
    b014.days[d].z = { ...z014, ...(b014.days[d].z || {}) };
    if (!b014.days[d].ap) b014.days[d].ap = "Einsatzleitung MA-2";   // Kontakte « Einsatzleitung MA-2 » (heute-*.png)
  }
  if (!Array.isArray(b014.mat) || !b014.mat.length) b014.mat = MAT.map(([artikelId, name, menge]) => ({ tag: 0, name, menge: String(menge), einheit: "Stk", artikelId }));
  if (!welt.demoStates.material) h.beitrag({ material: materialPalette(BS014) });
  // Check-in (heute-waehrend.png « Vor Ort seit 06:52 · pünktlich ») : le monde dit ce qui s'est passé JUSQU'À
  // MAINTENANT — posé seulement quand l'horloge a passé 06:52 le lundi (avant : « Ich bin vor Ort », heute-vor.png).
  // Même forme que checkinBuchen (antraege/repository.js) ; référence = checkinRef(week, e, maId).
  const ci = new Date("2026-11-09T06:52:00"); const bi = kw46.blocks.indexOf(b014);
  if (Date.now() >= ci.getTime() && !welt.demoStates.sonstige_antraege) h.beitrag({ sonstige_antraege: { antraege: [], checkins: [{
    id: "palette-ci-mo", zuweisungRef: `${kw46.tag}:${bi}:0:ma-13`, mitarbeiterId: "ma-13", am: ci.toISOString(),
    startIso: new Date("2026-11-09T07:00:00").toISOString(), baustelle: BS014, minuten: -8, stufe: "puenktlich" }] } });
}
