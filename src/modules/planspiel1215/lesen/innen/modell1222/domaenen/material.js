// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — INTÉRIEUR « MATERIAL » (clé planspiel:innen_modell_1222). Module PUR.
//  LA QUESTION : le matériel est-il là où la semaine en a besoin ? LE CHEMIN : besoin → commande → Lager → remise →
//  Baustelle → retour → hors service. Chaque article du catalogue a sa carte : combien au Lager, combien sur quelle Baustelle.
//  SOURCES (`gelesen`) : uebersicht = materialRepository.uebersicht() (inventar, bewegungen, rueckgaben, nichtErhalten, miete,
//  verlustMeldungenMa/Entscheid), bedarf = le matériel écrit au Wochenplan (host : materialAusWeeks), verwaltung (PSA, si le droit y est),
//  schichten, mitarbeiter, baustellen.
//  C2-ANSCHLUSS-MITTEL 23.12.2026 : chaque article dit aussi son dernier mouvement (jour, quantité, personne, Baustelle), son prix et ce que les semaines
//  suivantes réservent ; une carte dit quelle Baustelle a son QR-Code d'Ausgabe. Le prix : seulement avec l'écran « Material », qui le montre.
//  JAMAIS LUS : le jeton d'un QR-Code, Kaution en euros, Vermieter, standort, notes et motifs libres, la remise de PSA à une personne.
//  Le compte du dehors et du Lager est celui de material/logic.js#artikelStand (le banc compare les deux).
//  LES GESTES suivent l'état, comme MaterialVerfolgung.jsx et MaterialMiete.jsx.
// ============================================================
import { artikelFuerName } from "../../../../../material/materialName.js";
import { stueck } from "./_belegeW2.js"; import { RADAR_TAGE, MIETE_WARN_TAGE } from "../../../../../../lib/warnFristen1225.js";
import { verbrauchSoldiert, VERBRAUCH_SALDO_FELD } from "../../../../../material/verbrauchsart.js";
import {
  txt, liste, istObj, tagAus, datumDe, plusTage, tageBis, zahl, zahlDe, mehr, reihe, woche, leser, personen,
  stundenSumme, gestenMacher, bed, objekt, ordnen, darfDomaene, ohneRecht, baustellenIndex, euro,
} from "./_hilfeW2.js";
import { mitBestand } from "./_bestandW2.js";
import { gebaeude, raum } from "./_gebaeudeW2.js";
import { lesenInnenMaterial } from "../../material.js";

export const DOMAENE = "material";
export const ANSICHTEN = Object.freeze(["material", "matverfolgung", "psakleidung"]);
export const FRAGE = "Ist das Material da, wo es diese Woche gebraucht wird?";
const ALLES = "Lager, Ausgaben und Rückgaben", BEWEGT = "Ausgaben und Rückgaben", INVENTAR = "Artikel im Lager", PSA = "PSA und Kleidung";
export const PLAN = Object.freeze({
  raeume: [
    raum("bedarf", "Bedarf klären", "tafel", "Bedarfstafel", "Hier steht, was die Baustellen diese Woche brauchen und noch nicht haben.", "Diese Woche fehlt kein Material.", ALLES, "Material im Wochenplan", "Meldungen „nicht erhalten“"),
    raum("beschaffen", "Nachbestellen", "schreibtisch", "Bestelltisch", "Hier wird bestellt, was unter dem Mindestbestand liegt.", "Kein Bestand liegt unter dem Mindestbestand.", ALLES, INVENTAR, PSA),
    raum("lager", "Im Lager bereit", "regal", "Lagerregal", "Hier liegt, was ausgegeben werden kann.", "Im Lager steht nichts bereit.", ALLES, INVENTAR, PSA),
    raum("unterwegs", "Übergabe offen", "schalter", "Ausgabeschalter", "Hier warten Übergaben auf die Bestätigung der Person.", "Keine Übergabe wartet auf eine Antwort.", ALLES, BEWEGT),
    raum("baustelle", "Auf der Baustelle", "tafel", "Einsatztafel", "Hier steht, was auf den Baustellen ist, auch gemietetes Material.", "Kein Material ist auf einer Baustelle zu verfolgen.", ALLES, BEWEGT),
    raum("rueckgabe", "Rückgabe prüfen", "pult", "Prüfpult", "Hier wird zurückgegebenes Material geprüft.", "Keine Rückgabe wartet auf die Prüfung.", ALLES, "Rückgaben zur Prüfung"),
    raum("ausfall", "Defekt oder verloren", "regal", "Sperrregal", "Hier liegt, was defekt oder verloren ist.", "Nichts ist defekt oder verloren gemeldet.", ALLES, BEWEGT),
  ],
  tuer: { bedarf: "lager" }, zurueck: [["rueckgabe", "lager", "Geprüft: zurück ins Regal"], ["ausfall", "lager", "Nach der Reparatur: zurück ins Regal"]],
  eingang: { domaene: "wochenplan", name: "Wochenplan" }, ausgang: { domaene: "profil/einsatzleiter", name: "Einsatzleitung" },
  ablauf: [[/psa_bestand/, "beschaffen"], [/psa_ausgabe/, "lager"], [/rueckgabe|austritt/, "rueckgabe"], [/verlust/, "ausfall"], [/nicht_erhalten|planen|material_woche/, "bedarf"], [/uebergabe|uebernahme|ablauf_ausgabe|selbstbedienung/, "unterwegs"], [/verbrauch|miete|baustellen_qr/, "baustelle"], [/./, "lager"]],
  signal: [[/rueckgabe/, "rueckgabe"], [/niedrig|bestell/, "beschaffen"], [/uebergabe|fehlgeschlagen/, "unterwegs"], [/verlust|defekt|schaden/, "ausfall"], [/./, "bedarf"]],
});
const RAEUME = {
  sonst: ["lager", "material", "weiterer Eintrag", "weitere Einträge"], artikel: ["lager", "material", "weiterer Artikel", "weitere Artikel"], ausgabe: ["baustelle", "material", "weitere Ausgabe", "weitere Ausgaben"],
  verlust: ["ausfall", "material", "gebuchter Verlust", "gebuchte Verluste"], schaden: ["ausfall", "material", "gebuchter Schaden", "gebuchte Schäden"], einheit: ["baustelle", "material", "Stück mit Inventar-Nummer", "Stücke mit Inventar-Nummer"],
  rueckgabe: ["rueckgabe", "material", "frühere Rückgabe", "frühere Rückgaben"], nichterhalten: ["bedarf", "nachricht", "erledigte Meldung „nicht erhalten“", "erledigte Meldungen „nicht erhalten“"], verbrauch: ["baustelle", "material", "bestätigter Verbrauch", "bestätigte Verbräuche"],
  psaartikel: ["lager", "material", "PSA-Artikel mit genug Bestand", "PSA-Artikel mit genug Bestand"], psabestellung: ["beschaffen", "material", "frühere PSA-Bestellung", "frühere PSA-Bestellungen"],
};
const GLEICH = (id) => id.replace(/^bewegung:/, "uebergabe:").replace(/^psaartikel:/, "psa:");
/** Dehors depuis plus de 7 jours (logic.js#RADAR_TAGE) ; une location se signale 3 jours avant (miete.js#MIETE_WARN_TAGE). */
export { RADAR_TAGE, MIETE_WARN_TAGE as MIETE_TAGE };

const G = {
  ausgeben: ["material.bewegungBuchen", "Ausgabe buchen", "matverfolgung"],
  zurueck: ["material.bewegungBuchen", "Rückgabe buchen", "matverfolgung"],
  transfer: ["material.transferBuchen", "Auf andere Baustelle umbuchen", "matverfolgung"],
  verlust: ["material.verlustBuchen", "Verlust oder Schaden buchen", "matverfolgung"],
  storno: ["material.ausgabeStornieren", "Ausgabe stornieren", "matverfolgung"],
  nichtDa: ["material.fehlschlagVerbuchen", "Als nicht angekommen buchen", "matverfolgung"],
  dochDa: ["material.fehlschlagAufheben", "Fehlschlag aufheben", "matverfolgung"],
  annahme: ["material.annahmeKorrigieren", "Annahme korrigieren", "matverfolgung"],
  pruefen: ["material.rueckgabeEntscheiden", "Rückgabe freigeben oder ablehnen", "matverfolgung"],
  ablehnen: ["material.rueckgabeEntscheiden", "Rückgabe ablehnen", "matverfolgung"],
  neuEntscheiden: ["material.rueckgabeNeuEntscheiden", "Entscheidung ändern", "matverfolgung"],
  defekt: ["material.defektErledigen", "Reparatur buchen oder verschrotten", "material"],
  bestand: ["material.inventarFeld", "Bestand anpassen", "material"],
  verlustEntscheiden: ["material.verlustMaEntscheiden", "Verlustmeldung übernehmen oder ablehnen", "matverfolgung"],
  meldungZurueck: ["material.nichtErhaltenZuruecknehmen", "Meldung zurückziehen", "material"],
  mieteZurueck: ["material.mieteRueckgabeBestaetigen", "Rückgabe an den Vermieter bestätigen", "material"],
  mieteAendern: ["material.mieteSpeichern", "Mietvorgang ändern", "material"],
  bestellen: ["verwaltung.psaBestellungSpeichern", "Bestellung eintragen", "psakleidung"],
  geliefert: ["verwaltung.psaBestellungLiefern", "Lieferung eintragen", "psakleidung"],
};
const norm = (s) => txt(s).normalize("NFC").toLowerCase().replace(/\s+/g, " ");
const rund = (n) => Math.round(n * 100) / 100;
/** Une quantité écrite (« 2 Rollen » → 2, « 1.250,5 » → 1250,5), comme logic.js#mengeZahl ; sinon null. */
export function menge(v) {
  const m = txt(v).replace(/(\d)\.(?=\d{3}(?!\d))/g, "$1").replace(/,/g, ".").match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}
const ABGANG = new Set(["rueckgabe", "verlust", "schaden"]);

/** Où est cet article : { imLager, draussen, defekt, je: Map(clé → { name, menge }) } — la règle d'artikelStand. */
export function standVon(a, bewegungen) {
  const je = new Map(), eigene = bewegungen.filter((b) => txt(b.artikelId) === txt(a.id));
  for (const b of eigene) {
    if (b.typ === "verbrauch" || b.typ === "defekt_erledigt") continue;
    const name = txt(b.baustelle) || "ohne Baustelle", k = norm(name), e = je.get(k) || { name, menge: 0 };
    e.menge += (ABGANG.has(b.typ) ? -1 : 1) * (menge(b.menge) || 0);
    je.set(k, e);
  }
  let aus = 0;
  const saldo = verbrauchSoldiert(a) && istObj(a[VERBRAUCH_SALDO_FELD]) ? a[VERBRAUCH_SALDO_FELD].jeBaustelle || {} : {};
  for (const [name, m] of Object.entries(saldo)) {
    const e = je.get(norm(name)), weg = Math.min(m, Math.max(0, e ? e.menge : 0));
    if (weg > 0) { e.menge -= weg; aus += weg; }
  }
  const bestand = rund(Math.max(0, (menge(a.bestand) || 0) - aus));
  for (const [k, e] of je) { e.menge = rund(e.menge); if (!(e.menge > 0)) je.delete(k); }
  const draussen = rund([...je.values()].reduce((s, e) => s + e.menge, 0));
  let kaputt = 0;
  for (const b of eigene) {
    if ((b.typ === "rueckgabe" || b.typ === "schaden") && b.zustand === "defekt" && !(b.typ === "rueckgabe" && b.quelle === "transfer")) kaputt += menge(b.menge) || 0;
    else if (b.typ === "defekt_erledigt") kaputt -= menge(b.menge) || 0;
  }
  const defekt = rund(Math.min(Math.max(0, kaputt), bestand));
  return { bestand, draussen, defekt, imLager: rund(Math.max(0, bestand - draussen - defekt)), je };
}
/** Depuis quand cette quantité est dehors : la plus ancienne sortie qui la couvre encore (logic.js#seitFuerMenge). */
function seitWann(ausgaben, m) {
  let rest = m, seit = null;
  for (const b of ausgaben.filter((x) => txt(x.ts) && !x.storniert && !x.fehlgeschlagen).sort((x, y) => txt(y.ts).localeCompare(txt(x.ts)))) {
    seit = tagAus(b.ts); rest = rund(rest - (menge(b.menge) || 0));
    if (rest <= 0) break;
  }
  return seit;
}
const TAT = Object.freeze({ ausgabe: "ausgegeben", rueckgabe: "zurückgegeben", verlust: "als verloren gebucht", schaden: "als Schaden gebucht", verbrauch: "verbraucht", defekt_erledigt: "nach Defekt erledigt" });
/** Le dernier mouvement d'un article, en une phrase ; null : aucun mouvement compté. `viel` écrit la quantité, `name` la personne. */
function letzteBewegung(eigene, viel, name) {
  const b = eigene.filter((x) => TAT[x.typ] && tagAus(x.ts || x.createdAt) && !x.storniert && !x.fehlgeschlagen).sort((x, y) => txt(y.ts || y.createdAt).localeCompare(txt(x.ts || x.createdAt)))[0];
  if (!b) return null;
  const n = menge(b.menge), wer = name(b), ort = txt(b.baustelle), hin = b.typ === "ausgabe";
  return `Zuletzt am ${datumDe(b.ts || b.createdAt)}: ${n == null ? "Menge nicht eingetragen" : viel(n)} ${TAT[b.typ]}${wer ? ` ${hin ? "an" : "von"} ${wer}` : ""}${ort ? `, ${hin ? "für" : "von"} ${ort}` : ""}`;
}
/** « A-t-on répondu à cette remise ? » (logic.js#uebergabeUnbeantwortet). */
const unbeantwortet = (b) => b.typ === "ausgabe" && b.uebergabeArt === "depot" && !b.empfangBestaetigt && !b.annahme && !b.storniert && !b.fehlgeschlagen;

/** Ce que le profil n'a pas le droit de lire se dit dans la pièce vide et en haut : « Hier wartet nichts » serait faux (C4-ABNAHME-3, M4b). */
function verdeckt(M, { lager, psa }) {
  if (lager && psa) return M;
  const zu = lager ? PSA : "Lager", da = lager ? "Im Lager" : "Bei PSA und Kleidung", NUR = ["beschaffen", "lager"], leer = !M.objekte.some((o) => o.zustand === "blockiert" || o.zustand === "offen");
  return { ...M, antwort: lager ? M.antwort : leer ? `${zu}: für dein Profil nicht sichtbar. ${da} ist nichts offen` : `${M.antwort}. ${zu}: für dein Profil nicht sichtbar`,
    achse: { ...M.achse, stufen: M.achse.stufen.map((s) => (s.leer && NUR.includes(s.id) && !/nicht gelesen/.test(s.leer) ? { ...s, leer: `${zu}: für dein Profil nicht sichtbar. ${da}: ${s.id === "lager" ? "nichts bereit" : "nichts nachzubestellen"}.` } : s)) } };
}

export function modell({ gelesen = {}, heute = null, kw = null, rechte = null, profil = null, selbst = null, alt = null } = {}) {
  if (!darfDomaene(rechte, ANSICHTEN)) return ohneRecht(DOMAENE, FRAGE);
  const L = leser(gelesen), tag = tagAus(heute), g = woche(kw, heute);
  const lager = darfDomaene(rechte, ["material", "matverfolgung"]), psa = darfDomaene(rechte, ["psakleidung"]);
  const U = lager ? L.objekt("uebersicht", "Lager, Ausgaben und Rückgaben") : null;
  const BD = lager ? L.reihe("bedarf", "Material im Wochenplan") : null, S = L.reihe("schichten", "Schichten im Wochenplan");
  const W = psa ? L.objekt("verwaltung", "PSA und Kleidung") : null;
  if (!Array.isArray(L.q.mitarbeiter)) L.fehlt("Mitarbeiter");
  if (!Array.isArray(L.q.baustellen)) L.fehlt("Baustellen");
  if (!tag) L.fehlt("Heutiger Tag");
  if (!g) L.fehlt("Kalenderwoche");
  const teil = (n, wort) => (U ? L.teil(U, n, wort) : null);
  const INV = teil("inventar", "Artikel im Lager"), BW = teil("bewegungen", "Ausgaben und Rückgaben"), RG = teil("rueckgaben", "Rückgaben zur Prüfung"), NE = teil("nichtErhalten", "Meldungen „nicht erhalten“");
  const P = personen(profil, selbst, L.q.mitarbeiter), geste = gestenMacher(rechte), bauId = baustellenIndex(L.q.baustellen);
  const bauName = new Map(liste(L.q.baustellen).filter(istObj).map((b) => [txt(b.id), txt(b.name)]));
  const bauLink = (n) => { const id = txt(n) && bauId ? bauId(n) : null; return id ? `baustelle:${id}` : null; };
  const inWoche = (t) => !!(g && t && t >= g.von && t <= g.bis);
  const artikel = new Map(liste(INV).filter((a) => txt(a.id) && !a.geloescht).map((a) => [txt(a.id), a]));
  const nameVon = (id, sonst) => txt((artikel.get(txt(id)) || {}).name) || txt(sonst) || "Artikel ohne Namen";
  const einheit = (id) => txt((artikel.get(txt(id)) || {}).einheit) || "Stück";
  const viel = (n, id) => `${zahlDe(n)} ${einheit(id)}`;
  const stand = new Map(BW ? [...artikel].map(([id, a]) => [id, standVon(a, BW)]) : []);
  const objekte = [];
  let ohneStunden = false;

  // 1 · ce dont la semaine a besoin, chantier par chantier
  const bedarf = new Map();
  const imLager = [...artikel.values()];
  if (P.team) for (const roh of liste(BD)) {
    const b = istObj(roh) && !txt(roh.artikel) && txt(roh.text) ? { ...roh, artikel: txt((artikelFuerName(roh.text, imLager) || {}).id) || null } : roh;   // sans lien écrit : le nom, par la règle de l'app (materialVerlauf)
    const t = tagAus(b.datum), m = menge(b.menge), bid = txt(b.baustelle);
    if (!inWoche(t) || (tag && t < tag)) continue;
    const k = `${bid || "unbekannt"}|${txt(b.artikel) || norm(b.text)}`, e = bedarf.get(k) || { bid, artikel: txt(b.artikel) || null, text: txt(b.text), je: new Map() };
    const d = e.je.get(t) || { menge: 0, unklar: false };
    if (m == null) d.unklar = true; else d.menge += m;
    e.je.set(t, d); bedarf.set(k, e);
  }
  const lagerRest = new Map([...stand].map(([id, s]) => [id, s.imLager]));
  const nachTag = [...bedarf].map(([k, e]) => ({ k, ...e, erster: [...e.je.keys()].sort()[0] })).sort((a, b) => a.erster.localeCompare(b.erster) || a.k.localeCompare(b.k));
  /** D'où l'article peut venir quand le Lager ne suffit pas : ce qu'une autre Baustelle a en plus de son propre besoin ces jours-là, puis ce
   *  qu'une autre Baustelle rend avant le premier jour. Rien d'inventé : seulement les sorties et les besoins lus. */
  const woher = (e, nm) => {
    const s = stand.get(e.artikel); if (!s || !bauId) return { frei: [], spaeter: [] };
    const tageE = [...e.je.keys()], brauchtDort = (bid, nur) => Math.max(0, ...nachTag.filter((x) => x.artikel === e.artikel && x.bid === bid).flatMap((x) => [...x.je].filter(([t]) => !nur || nur(t)).map(([, d]) => d.menge)));
    const frei = [], spaeter = [];
    for (const x of s.je.values()) {
      const bid = bauId(x.name); if (!bid || bid === e.bid) continue;
      const jetzt = rund(x.menge - brauchtDort(bid, (t) => t >= tageE.sort()[0])), letzter = nachTag.filter((y) => y.artikel === e.artikel && y.bid === bid).flatMap((y) => [...y.je.keys()]).sort().pop();
      if (jetzt > 0) frei.push({ bid, name: x.name, menge: jetzt, frei: letzter && letzter < e.erster ? letzter : null });
    }
    // réservée d'abord pour un autre chantier dont le dernier jour est avant : elle suffit deux fois, si elle revient à temps
    for (const y of nachTag) if (y !== e && y.artikel === e.artikel && y.bid !== e.bid) { const l = [...y.je.keys()].sort().pop(); if (l < e.erster && !frei.some((q) => q.bid === y.bid)) spaeter.push({ bid: y.bid, name: bauName.get(y.bid) || nm, letzter: l }); }
    return { frei, spaeter };
  };
  for (const e of nachTag) {
    const braucht = rund(Math.max(...[...e.je.values()].map((d) => d.menge))), unklar = [...e.je.values()].some((d) => d.unklar);
    const s = e.artikel ? stand.get(e.artikel) || null : null, bs = bauName.get(e.bid) || "Baustelle ohne Namen", nm = nameVon(e.artikel, e.text);
    const da = s ? [...s.je.values()].filter((x) => bauId && bauId(x.name) === e.bid && e.bid).reduce((n, x) => n + x.menge, 0) : null;
    const offen = da == null || unklar ? null : rund(Math.max(0, braucht - da)), frei = s ? lagerRest.get(e.artikel) : null;
    const fehlt = offen == null ? null : rund(Math.max(0, offen - frei));
    const W0 = fehlt > 0 ? woher(e, nm) : null, umbuchen = W0 && W0.frei.length ? W0.frei[0] : null, danach = W0 && !umbuchen && W0.spaeter.length ? W0.spaeter[0] : null;
    if (offen > 0) lagerRest.set(e.artikel, rund(Math.max(0, frei - offen)));
    const sch = S ? S.filter((x) => txt(x.baustelle) === e.bid && e.bid && e.je.has(tagAus(x.datum)) && txt(x.ma) && x.abwesend !== true) : null, h = sch && sch.length ? stundenSumme(sch) : null;
    if (sch && sch.length && h == null) ohneStunden = true;
    objekte.push(objekt({
      id: `bedarf:${e.k}`, art: "material", name: `${nm} für ${bs}`, stufe: offen === 0 ? "baustelle" : offen > 0 && !fehlt ? "lager" : "bedarf",
      zustand: offen === 0 ? "ok" : fehlt > 0 ? "blockiert" : "offen",
      grund: offen === 0 ? `${viel(da, e.artikel)} sind schon auf der Baustelle.` : fehlt > 0 ? `Es fehlen ${viel(fehlt, e.artikel)}: ${zahlDe(braucht)} gebraucht, ${zahlDe(da)} auf der Baustelle, ${zahlDe(frei)} frei im Lager.${umbuchen ? ` Auf ${umbuchen.name} ${umbuchen.menge === 1 ? "ist" : "sind"} ${viel(umbuchen.menge, e.artikel)} mehr, als der Wochenplan dort braucht.` : danach ? ` ${danach.name} braucht es nur bis ${datumDe(danach.letzter)}.` : ""}`
        : offen > 0 ? `${viel(offen, e.artikel)} liegen im Lager und sind noch nicht ausgegeben.` : unklar ? "Im Wochenplan steht keine Menge." : !e.artikel ? "Der Eintrag im Wochenplan ist mit keinem Artikel im Lager verbunden." : BW ? "Der Artikel ist im Lager nicht mehr angelegt." : "Der Stand im Lager wurde nicht gelesen.",
      verantwortlich: offen == null && (unklar || !e.artikel) ? "Einsatzleitung" : "Material", frist: offen === 0 ? null : e.erster, stunden: h, links: [e.bid && `baustelle:${e.bid}`, e.artikel && `artikel:${e.artikel}`, (umbuchen || danach) && `baustelle:${(umbuchen || danach).bid}`],
      bedingungen: [bed("menge", unklar ? "Menge fehlt im Wochenplan" : "Menge eingetragen", !unklar), bed("artikel", e.artikel ? "Mit Artikel im Lager verbunden" : "Mit keinem Artikel verbunden", !!e.artikel),
        bed("lager", frei == null ? "Bestand im Lager" : fehlt > 0 ? "Bestand reicht nicht" : "Bestand reicht", fehlt == null ? null : fehlt > 0 ? "blockiert" : "ok"), fehlt > 0 && bed("umbuchen", umbuchen ? `Umbuchen möglich: ${viel(Math.min(umbuchen.menge, fehlt), e.artikel)} von ${umbuchen.name}` : danach ? `Nach dem ${datumDe(danach.letzter)} von ${danach.name}, wenn es rechtzeitig zurück ist` : BW ? "Keine andere Baustelle hat etwas übrig" : "Bestand auf anderen Baustellen", umbuchen || danach ? false : null), bed("da", offen === 0 ? "Auf der Baustelle" : "Noch nicht auf der Baustelle", offen == null ? null : offen === 0)],
      geplant: `${unklar ? "Menge offen" : viel(braucht, e.artikel)} am ${reihe([...e.je.keys()].sort().map((t) => datumDe(t)))}.`, getan: da == null ? null : `${viel(da, e.artikel)} auf der Baustelle.`, beweise: da ? "Die gebuchten Ausgaben." : "Keine Ausgabe gebucht.",
      fehlt: offen === 0 ? "Nichts." : offen == null ? "Eine klare Angabe im Wochenplan." : fehlt > 0 ? `${viel(fehlt, e.artikel)}.` : "Die Ausgabe aus dem Lager.",
      gesten: offen > 0 ? geste(frei > 0 ? G.ausgeben : null, umbuchen ? G.transfer : null, fehlt > 0 ? G.bestand : null) : [], ohneGeste: offen == null ? "Den Eintrag im Wochenplan ergänzen." : undefined,
    }));
  }

  // 2 · les articles : ce qui passe sous le seuil, ce qui est cassé, ce qui est dehors trop longtemps
  let ohneMindest = 0;
  // ce que les semaines suivantes réservent déjà : par article, la quantité du plus gros jour et la première date, Baustelle nommée
  const spaeter = new Map();
  if (P.team && g) for (const roh of liste(BD)) {
    const aid = txt(roh.artikel) || (txt(roh.text) ? txt((artikelFuerName(roh.text, imLager) || {}).id) : ""), t = tagAus(roh.datum); if (!aid || !t || t <= g.bis) continue;
    const e = spaeter.get(aid) || { je: new Map(), erst: null, unklar: false }, n = menge(roh.menge);
    if (n == null) e.unklar = true; else e.je.set(t, (e.je.get(t) || 0) + n);
    if (!e.erst || t < e.erst.t) e.erst = { t, bid: txt(roh.baustelle) };
    spaeter.set(aid, e);
  }
  const preisDa = darfDomaene(rechte, ["material"]);
  if (P.team) for (const [id, a] of artikel) {
    // C2-ANSCHLUSS-MITTEL 23.12.2026 : chaque article a SA carte. Le seuil se compare à ce qui est LIBRE au Lager, la règle de l'app
    // (material/logic.js#lagerInventar : verfuegbar < mindest), pas au total possédé, dont une partie est dehors.
    const s = stand.get(id), mindest = menge(a.mindest), bestand = menge(a.bestand), nm = nameVon(id), frei = s ? s.imLager : null, soll = mindest > 0;
    const knapp = frei != null && soll && frei < mindest, orte = s ? [...s.je.values()].sort((x, y) => y.menge - x.menge || x.name.localeCompare(y.name)) : [];
    if (!soll) ohneMindest += 1;
    const lage = !s ? `${bestand == null ? "Bestand nicht eingetragen" : `Bestand ${viel(bestand, id)}`}, wie viel davon draußen ist, wurde nicht gelesen` : `${viel(frei, id)} im Lager, ${zahlDe(s.draussen)} auf Baustellen${s.defekt ? `, ${zahlDe(s.defekt)} defekt` : ""}`;
    objekte.push(objekt({
      id: `artikel:${id}`, art: "material", name: nm, stufe: knapp ? "beschaffen" : s && !frei && s.draussen ? "baustelle" : "lager", zustand: knapp ? "offen" : !s || bestand == null ? "ohne" : "ok",
      grund: knapp ? `Nur ${viel(frei, id)} frei im Lager, mindestens ${zahlDe(mindest)} sollen es sein.` : `${lage}.`, verantwortlich: "Material",
      links: [...nachTag.filter((e) => e.artikel === id).map((e) => `bedarf:${e.k}`), ...orte.map((o) => bauLink(o.name))],
      bedingungen: [
        bed("mindest", !soll ? "Mindestbestand nicht eingetragen" : frei == null ? `Mindestbestand ${viel(mindest, id)}, freier Bestand nicht gelesen` : knapp ? "Unter dem Mindestbestand" : `Mindestbestand ${viel(mindest, id)} ist frei im Lager`, !soll || frei == null ? null : !knapp),
        ...((zl, sp) => [
          bed("zuletzt", !BW ? "Letzte Bewegung nicht gelesen" : zl || "Noch keine Bewegung gebucht", null),
          BD && bed("spaeter", !sp ? "Nach dieser Woche nichts eingeplant" : `Nach dieser Woche eingeplant: ${sp.je.size ? `bis zu ${viel(rund(Math.max(...sp.je.values())), id)} an einem Tag` : "Menge nicht eingetragen"}, zuerst am ${datumDe(sp.erst.t)}${bauName.get(sp.erst.bid) ? ` für ${bauName.get(sp.erst.bid)}` : ""}`, null),
          bed("preis", !preisDa ? "Preis: für dein Profil nicht freigegeben" : zahl(a.preis) > 0 ? `Preis: ${euro(zahl(a.preis))} je ${einheit(id)}` : "Preis nicht eingetragen", null),
        ])(BW && letzteBewegung(BW.filter((b) => txt(b.artikelId) === id), (n) => viel(n, id), (b) => P.name(b.empfaengerId, b.empfaenger)), spaeter.get(id)),
        bed("lage", lage, null), ...orte.map((o, k) => bed(`ort${k}`, `${viel(o.menge, id)} ${o.name === "ohne Baustelle" ? "ausgegeben, ohne Baustelle" : `auf ${o.name}`}`, null)),
      ],
      geplant: soll ? `Mindestens ${viel(mindest, id)} frei im Lager.` : "Ein Mindestbestand ist nicht eingetragen.", getan: `${lage}.`, beweise: s ? "Der Bestand und die gebuchten Ausgaben." : "Der Bestand im Lager.",
      fehlt: knapp ? `${viel(rund(mindest - frei), id)}.` : soll ? "Nichts." : "Der Mindestbestand.", gesten: geste(knapp || !soll ? G.bestand : null, frei > 0 ? G.ausgeben : null),
    }));
    if (s && s.defekt > 0) objekte.push(objekt({
      id: `defekt:${id}`, art: "material", name: `${nm} · defekt`, stufe: "ausfall", zustand: "offen", grund: `${viel(s.defekt, id)} defekt, nicht ausgebbar.`, verantwortlich: "Material", links: [`artikel:${id}`],
      bedingungen: [bed("entschieden", "Noch nicht entschieden", false)], geplant: "Defektes Material wird repariert oder verschrottet.", getan: "Als defekt gebucht.", beweise: "Die Buchung.", fehlt: "Die Entscheidung.", gesten: geste(G.defekt),
    }));
    if (s) for (const [k, e] of s.je) {
      const seit = seitWann(BW.filter((b) => txt(b.artikelId) === id && b.typ === "ausgabe" && norm(b.baustelle || "ohne Baustelle") === k), e.menge), tage = seit && tag ? tageBis(seit, tag) : null, lang = tage != null && tage > RADAR_TAGE;
      const pruef = liste(RG).filter((r) => txt(r.artikelId) === id && norm(r.baustelle) === k && r.status === "pruefung").reduce((n, r) => n + (menge(r.menge) || 0), 0);
      if (pruef >= e.menge || (!lang && nachTag.some((x) => x.artikel === id && x.bid && bauId && bauId(e.name) === x.bid))) continue;   // 23.12 (D16) : tout ce qui est dehors se voit ; ce que le besoin de la semaine montre déjà ne vient pas deux fois
      objekte.push(objekt({
        id: `draussen:${id}:${k}`, art: "material", name: e.name === "ohne Baustelle" ? `${nm} ohne Baustelle` : `${nm} auf ${e.name}`, stufe: "baustelle", zustand: lang ? "offen" : "ok", grund: tage == null ? `${viel(e.menge, id)} draußen, der Tag der Ausgabe fehlt.` : tage === 0 ? `${viel(e.menge, id)} seit heute draußen.` : `${viel(e.menge, id)} seit ${mehr(tage, "Tag", "Tagen")} draußen.`, verantwortlich: "Material", frist: seit ? plusTage(seit, RADAR_TAGE) : null, links: [`artikel:${id}`, bauLink(e.name)],
        bedingungen: [bed("frist", lang ? `Länger als ${RADAR_TAGE} Tage draußen` : tage == null ? "Tag der Ausgabe" : `Höchstens ${RADAR_TAGE} Tage draußen`, lang ? false : tage == null ? null : "ok"), bed("rueckgabe", pruef ? "Ein Teil ist in der Rückgabe" : "Keine Rückgabe gemeldet", pruef > 0)],
        geplant: "Material kommt nach dem Einsatz zurück.", getan: seit ? `Ausgegeben am ${datumDe(seit)}.` : "Ausgegeben, ohne Datum.", beweise: "Die gebuchte Ausgabe.", fehlt: lang ? `${viel(rund(e.menge - pruef), id)} zurück im Lager.` : "Nichts.", gesten: geste(G.zurueck, G.transfer, G.verlust),
      }));
    }
  }

  // 2b · une pièce à numéro d'inventaire sortie deux fois (concept 7.8) : elle n'existe qu'une fois, et manque deux fois au Lager
  if (P.team && BW) {
    const je = new Map();
    for (const b of BW) {
      if (b.einheitNr == null || !txt(b.artikelId) || b.storniert || b.fehlgeschlagen) continue;
      const k = `${txt(b.artikelId)}#${txt(b.einheitNr)}`, e = je.get(k) || { id: txt(b.artikelId), nr: txt(b.einheitNr), raus: [], weg: 0 };
      if (b.typ === "ausgabe") e.raus.push(b); else if (ABGANG.has(b.typ)) e.weg += 1; else continue;
      je.set(k, e);
    }
    for (const [k, e] of je) {
      const offen = e.raus.length - e.weg;
      if (offen < 2) continue;
      const letzte = [...e.raus].sort((x, y) => txt(y.ts || y.createdAt).localeCompare(txt(x.ts || x.createdAt))).slice(0, offen);
      const orte = letzte.map((b) => `${txt(b.baustelle) || "ohne Baustelle"} (${datumDe(b.ts || b.createdAt) || "Datum nicht eingetragen"})`), nm = nameVon(e.id);
      objekte.push(objekt({
        id: `stueckdoppelt:${k}`, art: "material", name: `${nm} Nr. ${e.nr} · ${zahlDe(offen)}-mal ausgegeben`, stufe: "unterwegs", zustand: "blockiert",
        grund: `Das Stück gibt es einmal, gebucht ist es ${zahlDe(offen)}-mal: ${reihe(orte)}. Im Lager fehlt es dadurch ${zahlDe(offen)}-mal.`, verantwortlich: "Material",
        links: [`artikel:${e.id}`, ...new Set(letzte.map((b) => bauLink(b.baustelle)))], bedingungen: [bed("einmal", "Mehrfach ausgegeben", "blockiert")],
        geplant: "Ein Stück mit Inventar-Nummer ist an einem Ort.", getan: `${mehr(e.raus.length, "Ausgabe", "Ausgaben")}, ${mehr(e.weg, "Rückgabe oder Verlust", "Rückgaben oder Verluste")} gebucht.`, beweise: "Die Buchungen zu dieser Nummer.",
        fehlt: "Die Klärung, wo das Stück ist, und die Stornierung der falschen Ausgabe.", gesten: geste(G.storno, G.zurueck),
      }));
    }
  }

  // 2c · le QR-Code d'Ausgabe de chaque Baustelle : qui l'a, depuis quand ; les Baustellen de la semaine avec du matériel et sans code. Aucun code encore : pas de carte.
  const QR = Object.values(istObj(U && U.baustellenQr) ? U.baustellenQr : {}).filter((q) => istObj(q) && txt(q.token) && txt(q.baustelle));
  if (P.team && QR.length) {
    const hat = new Set(QR.map((q) => norm(q.baustelle))), ohne = [...new Set(nachTag.map((e) => bauName.get(e.bid)).filter((n) => n && !hat.has(norm(n))))].sort();
    objekte.push(objekt({
      id: "bestand:baustellenqr", art: "dokument", name: `QR-Code für die Ausgabe: ${mehr(QR.length, "Baustelle", "Baustellen")}`, stufe: "unterwegs", zustand: "ohne", grund: ohne.length ? `${mehr(ohne.length, "Baustelle", "Baustellen")} mit Material in dieser Woche ${ohne.length === 1 ? "hat" : "haben"} noch keinen QR-Code.` : "Jede Baustelle mit Material in dieser Woche hat ihren QR-Code.", verantwortlich: "Material",
      links: QR.map((q) => bauLink(q.baustelle)), bedingungen: [...QR.sort((a, b) => txt(a.baustelle).localeCompare(txt(b.baustelle))).map((q, i) => bed(`qr${i}`, `${txt(q.baustelle)}: QR-Code${datumDe(q.erzeugtAm) ? ` erstellt am ${datumDe(q.erzeugtAm)}` : " vorhanden"}`, null)), ...ohne.map((n, i) => bed(`ohne${i}`, `${n}: noch kein QR-Code`, null))],
      geplant: "Wer den Code auf der Baustelle scannt, bucht die Ausgabe selbst.", getan: `${mehr(QR.length, "Code", "Codes")} erstellt.`, beweise: "Der Eintrag im Modul Material.", fehlt: ohne.length ? `Der QR-Code für ${reihe(ohne)}.` : "Nichts.", gesten: [], ohneGeste: ohne.length ? "QR-Code im Modul Material erstellen." : undefined,
    }));
  }

  // 3 · les remises : en attente d'une réponse, refusées ou à moitié prises
  for (const b of liste(BW)) {
    if (!txt(b.id) || b.typ !== "ausgabe" || b.storniert || !(P.team || P.sicht(b.empfaengerId))) continue;
    const wartet = unbeantwortet(b), t = tagAus(b.ts || b.createdAt), an = txt(b.annahme), id = txt(b.artikelId), wer = P.name(b.empfaengerId, b.empfaenger) || "die Person", s = stand.get(id);
    const nochDa = s ? (s.je.get(norm(b.baustelle || "ohne Baustelle")) || { menge: 0 }).menge : null;
    if (wartet ? nochDa === 0 : !((an === "teilweise" || an === "abgelehnt" || b.fehlgeschlagen) && inWoche(t))) continue;
    const tage = t && tag ? tageBis(t, tag) : null;
    objekte.push(objekt({
      id: `uebergabe:${txt(b.id)}`, art: "material", name: `${nameVon(id, b.artikel)} an ${wer}`, stufe: "unterwegs", zustand: "offen",
      grund: wartet ? `${wer === "die Person" ? "Die Person" : wer} hat die Übergabe noch nicht bestätigt${tage > 0 ? `, seit ${mehr(tage, "Tag", "Tagen")}` : ""}.` : b.fehlgeschlagen ? "Das Material ist nicht angekommen." : an === "teilweise" ? "Nur ein Teil wurde angenommen." : "Die Übergabe wurde abgelehnt.",
      verantwortlich: wartet && wer !== "die Person" ? wer : wartet ? "Empfänger" : "Material", links: [id && `artikel:${id}`, bauLink(b.baustelle), P.link(b.empfaengerId)],
      bedingungen: [bed("ausgegeben", "Aus dem Lager ausgegeben", "ok"), bed("angenommen", wartet ? "Noch nicht bestätigt" : b.fehlgeschlagen ? "Nicht angekommen" : an === "teilweise" ? "Teilweise angenommen" : "Abgelehnt", wartet ? false : b.fehlgeschlagen || an === "abgelehnt" ? "blockiert" : false)],
      geplant: `${menge(b.menge) == null ? "Menge nicht eingetragen" : viel(menge(b.menge), id)}${txt(b.baustelle) ? ` für ${txt(b.baustelle)}` : ""}.`, getan: `Ausgegeben${t ? ` am ${datumDe(t)}` : ""}.`, beweise: wartet ? "Noch keine Bestätigung." : "Die Antwort der Person.", fehlt: wartet ? "Die Bestätigung der Person." : "Die Klärung der Menge.",
      gesten: P.team ? geste(...(wartet ? [G.nichtDa, G.storno] : b.fehlgeschlagen ? [G.dochDa] : [G.annahme, G.storno])) : [],
    }));
  }

  // 4 · les retours. Freigeben n'est possible que si la personne porte encore cette quantité sur cette Baustelle : la même porte que
  //     material/repository.js#rueckgabeEntscheiden (« bereits zurückgebucht … bitte ablehnen ») ; une sortie sans numéro se reconnaît au nom, comme là-bas. On ne ferme que ce qui est sûr.
  const nochBei = (r) => {
    const m = menge(r.menge), s = stand.get(txt(r.artikelId)); if (m == null || !s || !BW) return null;
    const ort = s.je.get(norm(r.baustelle)), da = ort ? ort.menge : 0, id = txt(r.maId), name = norm(r.maName); if (!id && !name) return da >= m;
    const eigen = BW.filter((b) => b.typ === "ausgabe" && !b.storniert && !b.fehlgeschlagen && txt(b.artikelId) === txt(r.artikelId) && norm(b.baustelle) === norm(r.baustelle) && ((id && txt(b.empfaengerId) === id) || (name && (!id || !txt(b.empfaengerId)) && norm(b.empfaenger) === name))).reduce((n, b) => n + (menge(b.menge) || 0), 0);
    return Math.min(da, eigen) >= m;
  };
  for (const r of liste(RG)) {
    const offen = r.status === "pruefung", t = tagAus(r.createdAt), id = txt(r.artikelId), wer = P.name(r.maId, r.maName) || "einer Person", frei = r.status === "akzeptiert";
    if (!txt(r.id) || !(P.team || P.sicht(r.maId)) || (!offen && !inWoche(tagAus(r.entschiedenAm || r.geprueftAm || r.createdAt)))) continue;
    const tage = t && tag ? tageBis(t, tag) : null, zurueck = !frei && nochBei(r) === false, tun = P.team ? geste(offen ? (zurueck ? G.ablehnen : G.pruefen) : zurueck ? null : G.neuEntscheiden) : [];
    objekte.push(objekt({
      id: `rueckgabe:${txt(r.id)}`, art: "material", name: `${nameVon(id)} von ${wer}`, stufe: "rueckgabe", zustand: offen ? "offen" : frei ? "ok" : "ohne", grund: offen && zurueck ? "Diese Menge ist nicht mehr bei der Person: Freigeben geht nicht, bitte ablehnen." : offen ? `Noch nicht geprüft${tage > 0 ? `, seit ${mehr(tage, "Tag", "Tagen")}` : ""}.` : frei ? "Freigegeben und zurück im Lager." : "Abgelehnt, das Material bleibt bei der Person.",
      verantwortlich: "Material", links: [id && `artikel:${id}`, bauLink(r.baustelle), P.link(r.maId)], bedingungen: [offen && nochBei(r) != null && bed("draussen", zurueck ? "Schon zurückgebucht" : "Die Menge ist noch bei der Person", zurueck ? "blockiert" : "ok"), bed("foto", txt(r.fotoId) ? "Foto liegt vor" : "Kein Foto", !!txt(r.fotoId)), bed("geprueft", offen ? "Noch nicht geprüft" : frei ? "Freigegeben" : "Abgelehnt", offen ? false : frei ? "ok" : null)],
      geplant: `${menge(r.menge) == null ? "Menge nicht eingetragen" : viel(menge(r.menge), id)} zurück ins Lager.`, getan: `Gemeldet${t ? ` am ${datumDe(t)}` : ""}.`, beweise: txt(r.fotoId) ? "Foto der Rückgabe." : "Kein Foto.", fehlt: offen ? "Die Prüfung im Lager." : "Nichts.", gesten: tun,
    }));
    if (P.team && txt(r.fotoId)) objekte.push(stueck({ id: `foto:rueckgabe:${txt(r.id)}`, art: "dokument", name: `Foto der Rückgabe · ${nameVon(id)}`, stufe: "rueckgabe", ziel: { id: `rueckgabe:${txt(r.id)}`, wort: `Rückgabe von ${wer}` }, pruefung: offen ? null : frei, warten: "Wartet mit der Rückgabe auf die Prüfung.", gut: "Mit der Rückgabe geprüft.", abgelehnt: "Die Rückgabe wurde abgelehnt.", ...(offen || frei ? {} : { zustand: "ohne", fehlt: "Nichts." }), verantwortlich: "Material", geplant: "Das Foto gehört zur Prüfung der Rückgabe.", gesten: tun }));
  }

  // 5 · ce que le terrain signale : pas reçu, perdu
  for (const m of liste(NE)) {
    const mid = txt(m.id || m.schluessel), t = tagAus(m.gemeldetAm);
    if (!mid || m.zurueckgezogen || !(P.team || P.sicht(m.maId))) continue;
    if (liste(BW).some((b) => b.typ === "ausgabe" && !b.storniert && !b.fehlgeschlagen && txt(b.artikelId) && txt(b.artikelId) === txt(m.artikelId) && norm(b.baustelle) === norm(m.baustelle) && txt(b.ts) > txt(m.gemeldetAm))) continue;   // la remise est venue : le cas est clos
    objekte.push(objekt({
      id: `nichterhalten:${mid}`, art: "nachricht", name: `${nameVon(m.artikelId, m.artikel)} nicht erhalten`, stufe: "bedarf", zustand: "blockiert", grund: `Auf der Baustelle${txt(m.baustelle) ? ` ${txt(m.baustelle)}` : ""} fehlt das Material${t ? `, gemeldet am ${datumDe(t)}` : ""}.`, verantwortlich: "Material", frist: m.datum,
      links: [bauLink(m.baustelle), txt(m.artikelId) && `artikel:${txt(m.artikelId)}`, P.link(m.maId)], bedingungen: [bed("ausgabe", "Noch keine Ausgabe gebucht", "blockiert")], geplant: `${menge(m.menge) == null ? "Menge nicht angegeben" : viel(menge(m.menge), m.artikelId)}${tagAus(m.datum) ? ` für den ${datumDe(m.datum)}` : ""}.`, getan: "Noch nichts.", beweise: "Die Meldung von der Baustelle.", fehlt: "Die Ausgabe des Materials.", gesten: P.team ? geste(G.ausgeben, G.meldungZurueck) : [],
    }));
  }
  const entschieden = new Set(liste(U && U.verlustMeldungenMaEntscheid).filter(istObj).map((e) => txt(e.meldungId)));
  for (const m of liste(U && U.verlustMeldungenMa).filter(istObj)) {
    if (!txt(m.id) || entschieden.has(txt(m.id)) || !(P.team || P.sicht(m.maId))) continue;
    const t = tagAus(m.gemeldetAm);
    objekte.push(objekt({
      id: `verlust:${txt(m.id)}`, art: "nachricht", name: `Verlust gemeldet · ${nameVon(m.artikelId, m.artikel)}`, stufe: "ausfall", zustand: "offen", grund: `Gemeldet${t ? ` am ${datumDe(t)}` : ""}, noch nicht entschieden.`, verantwortlich: "Material", links: [txt(m.artikelId) && `artikel:${txt(m.artikelId)}`, bauLink(m.baustelle), P.link(m.maId)],
      bedingungen: [bed("foto", txt(m.fotoId) ? "Foto liegt vor" : "Kein Foto", !!txt(m.fotoId)), bed("entschieden", "Noch nicht entschieden", false)], geplant: "Jeder Verlust wird geprüft.", getan: "Gemeldet.", beweise: txt(m.fotoId) ? "Die Meldung mit Foto." : "Die Meldung.", fehlt: "Die Entscheidung im Lager.", gesten: P.team ? geste(G.verlustEntscheiden) : [],
    }));
    if (P.team && txt(m.fotoId)) objekte.push(stueck({ id: `foto:verlust:${txt(m.id)}`, art: "dokument", name: `Foto zum Verlust · ${nameVon(m.artikelId, m.artikel)}`, stufe: "ausfall", ziel: { id: `verlust:${txt(m.id)}`, wort: "Meldung des Verlusts" }, warten: "Wartet mit der Meldung auf die Entscheidung.", verantwortlich: "Material", geplant: "Das Foto gehört zur Prüfung des Verlusts.", gesten: geste(G.verlustEntscheiden) }));
  }

  // 6 · le matériel loué (jamais un prix)
  if (P.team && tag) for (const m of liste(U && U.miete).filter(istObj)) {
    if (!txt(m.id) || (istObj(m.archiv) && m.archiv.art) || tagAus(m.rueckgabeIst) || m.status === "zurueckgegeben") continue;
    const bis = tagAus(m.rueckgabeGeplant), rest = bis ? tageBis(tag, bis) : null, beginn = tagAus(m.beginn), spaet = rest != null && rest < 0, bald = rest != null && rest <= MIETE_WARN_TAGE;
    objekte.push(objekt({
      id: `miete:${txt(m.id)}`, art: "material", name: `${txt(m.bezeichnung) || "Mietmaterial"} · gemietet`, stufe: beginn && beginn > tag ? "unterwegs" : "baustelle", zustand: spaet ? "blockiert" : bald || rest == null ? "offen" : "ok",
      grund: spaet ? `Die Rückgabe ist seit ${mehr(-rest, "Tag", "Tagen")} überfällig, die Miete läuft weiter.` : rest === 0 ? "Die Rückgabe ist heute fällig." : rest == null ? "Kein Rückgabetag eingetragen." : `Rückgabe in ${mehr(rest, "Tag", "Tagen")}.`,
      verantwortlich: "Material", frist: bis, links: [bauLink(m.baustelle)], bedingungen: [bed("frist", spaet ? "Rückgabetag vorbei" : bis ? `Rückgabe bis ${datumDe(bis)}` : "Rückgabetag fehlt", spaet ? "blockiert" : bis ? !bald : false), bed("vertrag", txt(m.anhangId) ? "Mietvertrag liegt vor" : "Kein Mietvertrag hinterlegt", !!txt(m.anhangId))],
      geplant: `Miete${beginn ? ` ab ${datumDe(beginn)}` : ""}${bis ? ` bis ${datumDe(bis)}` : ""}${txt(m.baustelle) ? ` für ${txt(m.baustelle)}` : ""}.`, getan: beginn && beginn > tag ? "Bestellt, noch nicht da." : "Im Einsatz.", beweise: txt(m.anhangId) ? "Der Mietvertrag." : "Kein Mietvertrag.", fehlt: spaet || bald ? "Die Rückgabe an den Vermieter." : rest == null ? "Der Rückgabetag." : "Nichts.",
      gesten: geste(beginn && beginn > tag ? null : G.mieteZurueck, G.mieteAendern),
    }));
    if (txt(m.anhangId)) objekte.push(stueck({ id: `mietvertrag:${txt(m.id)}`, art: "dokument", name: `Mietvertrag · ${txt(m.bezeichnung) || "Mietmaterial"}`, stufe: beginn && beginn > tag ? "unterwegs" : "baustelle", ziel: { id: `miete:${txt(m.id)}`, wort: txt(m.bezeichnung) || "Mietmaterial" }, gefuehrt: false, frist: bis, verantwortlich: "Material", geplant: `Miete${bis ? ` bis ${datumDe(bis)}` : ""}.`, gesten: geste(G.mieteAendern) }));
  }

  // 7 · PSA & Kleidung : stock et commandes, jamais une personne
  if (W && P.team) {
    const best = liste(W.psaBestellungen).filter((b) => istObj(b) && txt(b.id) && !b.geloescht && txt(b.status) !== "geliefert");
    for (const a of liste(W.psaArtikel).filter((x) => istObj(x) && txt(x.id) && !x.geloescht)) {
      const id = txt(a.id), n = zahl(a.bestand), mi = zahl(a.mindest), eh = txt(a.einheit) || "Stück", o = best.filter((b) => txt(b.artikelId) === id), knapp = n != null && mi != null && n < mi, bestellt = o.some((b) => txt(b.status) === "bestellt"), nm = `${txt(a.name) || "PSA-Artikel"}${txt(a.groesse) ? ` · Größe ${txt(a.groesse)}` : ""}`;
      if (!knapp && !o.length) continue;
      objekte.push(objekt({
        id: `psa:${id}`, art: "material", name: nm, stufe: "beschaffen", zustand: knapp ? (bestellt ? "offen" : "blockiert") : "offen", grund: `${n == null ? "Der Bestand ist nicht eingetragen" : `Bestand ${zahlDe(n)} ${eh}${mi != null ? `, mindestens ${zahlDe(mi)}` : ""}`}${bestellt ? ", Nachschub ist bestellt" : o.length ? ", eine Bestellung ist vorbereitet" : ", nichts bestellt"}.`, verantwortlich: "Verwaltung",
        bedingungen: [bed("mindest", knapp ? "Unter dem Mindestbestand" : "Mindestbestand erreicht", n == null || mi == null ? null : !knapp), bed("bestellt", bestellt ? "Bestellt" : "Nicht bestellt", bestellt)],
        geplant: mi != null ? `Mindestens ${zahlDe(mi)} ${eh}.` : null, getan: o.length ? `${mehr(o.length, "Bestellung", "Bestellungen")} offen.` : "Keine Bestellung.", beweise: "Der geführte Bestand.", fehlt: bestellt ? "Die Lieferung." : "Die Bestellung.", gesten: geste(bestellt ? G.geliefert : G.bestellen),
      }));
    }
  }
  if (ohneStunden) L.fehlt("Ende der Schichten (Stunden)");
  const heutig = alt || lesenInnenMaterial(L.q, { profil, heute, kw, rechte, selbst });
  // personne n'a écrit de seuil : « rien n'est sous le seuil » serait une réponse que l'app n'a pas
  const ohneSeuil = (M) => (!INV || !artikel.size || ohneMindest < artikel.size ? M : { ...M, achse: { ...M.achse, stufen: M.achse.stufen.map((x) => (x.id === "beschaffen" && x.leer ? { ...x, leer: "Für keinen Artikel ist ein Mindestbestand eingetragen." } : x)) } });
  return verdeckt(ohneSeuil(gebaeude({ domaene: DOMAENE, frage: FRAGE, kw: g ? g.kw : null, objekte: mitBestand(ordnen(objekte), heutig, { raeume: RAEUME, gleich: GLEICH }), nichtGelesen: L.nichtGelesen }, { plan: PLAN, alt: heutig, nur: lager ? null : ["beschaffen", "lager"] })), { lager, psa });
}
