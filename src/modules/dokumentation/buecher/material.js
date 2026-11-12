// ============================================================
//  LE BESTANDSBUCH — le matériel, article par article (12.09.2026). Pur.
//
//  ORDRE DE LE PROPRIÉTAIRE (Wortlaut 195) : « Material c'est la documentation de
//  tous les matériaux sortis et entrés ». Concept §4.3 : l'objet est
//  l'ARTIKEL (Bestand am ersten Tag, ses mouvements, Bestand am letzten Tag
//  et où il se trouve), puis la Baustelle, puis le Mitarbeiter.
//
//  RIEN NE SE RECALCULE : le stock d'un article à une date est
//  `material/logic.js#artikelStand` rejoué sur les mouvements jusqu'à cette
//  date ; le plan du chantier vient de `materialVerlauf` (le bloc `mat` du
//  Wochenplan avec son statut dérivé) ; les types qui soldent une sortie sont
//  `MAT_ABGANG`.
// ============================================================
import { artikelStand, materialVerlauf, MAT_ABGANG, mengeZahl, normName } from "../../material/logic.js";
import {
  neuesBuch, objekt, tabelle, postenTabelle, auffaelligkeit, tageZwischen,
  stichtagVon, fokusPasst, tagVon, tagLabel, imZeitraum, euro, clean, rund2, summe, jaNein,
  korrekturenAus, anlage, anlagenSammeln, monatLabelDe, nachMonat, personName, schwelle,
 tagen, dez } from "./_gemeinsam.js";

export const MAT_DOMAENEN = ["material"];

const ART_LABEL = { ausgabe: "Ausgabe", rueckgabe: "Rückgabe", verlust: "Verlust", schaden: "Schaden", eingang: "Eingang", transfer: "Transfer" };
const artLabel = (t) => ART_LABEL[t] || clean(t) || "—";

/**
 *  @param welt      { material: { inventar, bewegungen, rueckgaben, audit }, weeks, verlauf }
 *  @param optionen  { spanne, schwellen, fokus, jetzt, aktionName }
 */
export function bestandsbuch(welt, { spanne, schwellen = {}, fokus = "", jetzt = new Date(), aktionName = (c) => c } = {}) {
  const buch = neuesBuch({ abteilungId: "material", spanne });
  const stichtag = stichtagVon(spanne, jetzt);
  const M = welt.material || {};
  const inventar = (M.inventar || []).filter(Boolean);
  const bewegungen = (M.bewegungen || []).filter(Boolean);
  const rueckgaben = (M.rueckgaben || []).filter(Boolean);
  const nachId = new Map(inventar.map((a) => [a.id, a]));
  const nameVon = (id) => (nachId.get(id) || {}).name || String(id || "—");
  const einheitVon = (id) => (nachId.get(id) || {}).einheit || "";
  const maTage = schwelle(schwellen.materialTage, 30);
  const pruefTage = schwelle(schwellen.ausgabePruefungTage, 3);

  const bisVon = bewegungen.filter((b) => tagVon(b.ts) < spanne.von);
  const bisEnde = bewegungen.filter((b) => tagVon(b.ts) <= spanne.bis);
  const imZ = bewegungen.filter((b) => imZeitraum(b.ts, spanne));
  const rueckImZ = rueckgaben.filter((r) => imZeitraum(r.ts, spanne));

  // Les articles du livre : bougés dans la période, ou dehors au début ou à la fin.
  const artikelIds = new Set([...imZ.map((b) => b.artikelId), ...rueckImZ.map((r) => r.artikelId)]);
  for (const a of inventar) {
    if (artikelStand(a, bisVon).draussen > 0 || artikelStand(a, bisEnde).draussen > 0) artikelIds.add(a.id);
  }
  const artikel = [...artikelIds].map((id) => nachId.get(id) || { id, name: String(id), einheit: "" })
    .filter((a) => fokusPasst(fokus, a.name, a.kategorie))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)));

  const objekte = [];
  const auff = [];
  const offen = [];
  const anlagen = [];
  let ausgabenN = 0, rueckgabenN = 0, verlusteN = 0, wertDraussenEnde = 0, unterMindestEnde = 0, wertDraussenAnfang = 0, unterMindestAnfang = 0, draussenAnfang = 0, draussenEnde = 0;

  const bewSpalten = [["Datum", "ts", "datum"], ["Zeit", "ts", "zeit"], ["Art", "_art"], ["Menge", "_menge"], ["Baustelle", "baustelle"], ["An / von", "_wer"],
    ["Übergabe", "uebergabeArt"], ["Zustand", "zustand"], ["Annahme", "annahme"], ["Foto", "_foto"], ["Notiz", "notiz"]];
  const rgSpalten = [["Datum", "ts", "datum"], ["Menge", "_menge"], ["Baustelle", "baustelle"], ["Mitarbeiter", "_name"], ["Status", "status"], ["Zustand", "zustand"], ["Entschieden von", "wer"], ["Notiz", "notiz"]];

  for (const a of artikel) {
    const anfang = artikelStand(a, bisVon);
    const ende = artikelStand(a, bisEnde);
    const bew = imZ.filter((b) => b.artikelId === a.id).sort((x, y) => String(x.ts).localeCompare(String(y.ts)));
    const rg = rueckImZ.filter((r) => r.artikelId === a.id).sort((x, y) => String(x.ts).localeCompare(String(y.ts)));
    const ausg = bew.filter((b) => b.typ === "ausgabe");
    const rueck = bew.filter((b) => b.typ === "rueckgabe");
    const verl = bew.filter((b) => b.typ === "verlust" || b.typ === "schaden");
    ausgabenN += ausg.length; rueckgabenN += rueck.length; verlusteN += verl.length;
    const preis = Number(a.preis) || 0;
    wertDraussenEnde += preis * ende.draussen; wertDraussenAnfang += preis * anfang.draussen;
    draussenEnde += ende.draussen; draussenAnfang += anfang.draussen;
    const mindest = a.mindest == null ? null : Number(a.mindest);
    if (mindest != null && ende.imLager < mindest) unterMindestEnde += 1;
    if (mindest != null && anfang.imLager < mindest) unterMindestAnfang += 1;
    const bloecke = [];
    const einheit = a.einheit || "Stück";
    if (spanne.art === "jahr") {
      const monate = nachMonat(bew, (b) => tagVon(b.ts)).map(([mo, l]) => ({ monat: monatLabelDe(mo),
        ausgaben: l.filter((b) => b.typ === "ausgabe").length, mengeAus: rund2(summe(l.filter((b) => b.typ === "ausgabe"), (b) => mengeZahl(b.menge))),
        rueckgaben: l.filter((b) => b.typ === "rueckgabe").length, mengeZurueck: rund2(summe(l.filter((b) => b.typ === "rueckgabe"), (b) => mengeZahl(b.menge))),
        verluste: l.filter((b) => b.typ === "verlust" || b.typ === "schaden").length,
        draussen: artikelStand(a, bewegungen.filter((b) => tagVon(b.ts) <= tagVon(l[l.length - 1].ts))).draussen }));
      bloecke.push(tabelle(buch, { titel: "Monat für Monat", spalten: [["Monat", "monat"], ["Ausgaben", "ausgaben", "zahl"], ["Menge ausgegeben", "mengeAus", "zahl"], ["Rückgaben", "rueckgaben", "zahl"],
        ["Menge zurück", "mengeZurueck", "zahl"], ["Verluste / Schäden", "verluste", "zahl"], ["Draußen am Monatsende", "draussen", "zahl"]], objekte: monate }));
    } else {
      if (bew.length) bloecke.push(tabelle(buch, { titel: "Bewegungen", spalten: bewSpalten,
        objekte: bew.map((b) => ({ ...b, _art: artLabel(b.typ), _menge: `${dez(b.menge)} ${b.einheit || einheit}`, _wer: b.empfaenger || b.wer || "", _foto: jaNein(b.fotoId) })) }));
      if (rg.length) bloecke.push(tabelle(buch, { titel: "Rückgaben in Prüfung und entschieden", spalten: rgSpalten,
        objekte: rg.map((r) => ({ ...r, _menge: `${dez(r.menge)} ${einheit}`, _name: personName(r) })) }));
    }
    const jeBs = Object.entries(ende.jeBaustelle || {}).map(([bs, m]) => `${bs}: ${dez(m)} ${einheit}`).join(" · ");
    bloecke.push(postenTabelle("Bestand " + a.name, [
      ["Bestand laut Inventar", `${a.bestand != null ? a.bestand : "—"} ${einheit}`],
      ["Im Lager am Anfang → am Ende", `${dez(anfang.imLager)} → ${dez(ende.imLager)} ${einheit}`],
      ["Draußen am Anfang → am Ende", `${dez(anfang.draussen)} → ${dez(ende.draussen)} ${einheit}`],
      ["Draußen am Ende, wo", jeBs || "—"],
      ["Ausgaben im Zeitraum", `${ausg.length} (${dez(rund2(summe(ausg, (b) => mengeZahl(b.menge))))} ${einheit})`],
      ["Rückgaben im Zeitraum", `${rueck.length} (${dez(rund2(summe(rueck, (b) => mengeZahl(b.menge))))} ${einheit})`],
      ["Verluste / Schäden", `${verl.length} (${dez(rund2(summe(verl, (b) => mengeZahl(b.menge))))} ${einheit})`],
      ["Rückgaben in Prüfung", rg.filter((r) => !["angenommen", "abgelehnt", "erledigt"].includes(clean(r.status))).length],
      ["Mindestbestand", mindest != null ? `${dez(mindest)} ${einheit}${ende.imLager < mindest ? " — unterschritten" : ""}` : "—"],
      ["Wert draußen am Ende", preis ? euro(preis * ende.draussen) : "—"],
    ]));
    objekte.push(objekt({ art: "artikel", id: a.id, titel: a.name, untertitel: [a.kategorie ? `Kategorie ${a.kategorie}` : "", `Lager ${dez(anfang.imLager)} → ${dez(ende.imLager)}`, `draußen ${dez(anfang.draussen)} → ${dez(ende.draussen)}`].filter(Boolean).join(" · "), bloecke }));

    // Règles
    for (const r of rg) {
      const st = clean(r.status);
      if (st === "abgelehnt") auff.push(auffaelligkeit({ regel: "Rückgabe abgelehnt", objekt: `${a.name} · ${personName(r) || r.baustelle || "—"}`, tag: tagVon(r.ts), seit: tagVon(r.ts), text: `Rückgabe von ${dez(r.menge)} ${einheit} abgelehnt${r.notiz ? ": " + clean(r.notiz) : ""}.` }));
      else if (!["angenommen", "erledigt"].includes(st)) {
        const t = tageZwischen(tagVon(r.ts), stichtag);
        if (t != null && t > pruefTage) auff.push(auffaelligkeit({ regel: "Rückgabe in Prüfung", objekt: `${a.name} · ${personName(r) || r.baustelle || "—"}`, tag: tagVon(r.ts), seit: tagVon(r.ts), text: `Seit ${tagen(t)} in Prüfung (Schwelle ${pruefTage}).` }));
        offen.push({ was: "Rückgabe in Prüfung", objekt: `${a.name} · ${dez(r.menge)} ${einheit}`, seit: tagVon(r.ts), wer: "Materialwirtschaft" });
      }
    }
    if (ende.imLager < 0) auff.push(auffaelligkeit({ regel: "Bestand negativ", objekt: a.name, tag: spanne.bis, seit: spanne.bis, text: `Im Lager ${dez(ende.imLager)} ${einheit}: mehr draußen als der Inventarbestand kennt.` }));
    if (mindest != null && ende.imLager < mindest) {
      auff.push(auffaelligkeit({ regel: "Mindestbestand unterschritten", objekt: a.name, tag: spanne.bis, seit: spanne.bis, text: `Im Lager ${dez(ende.imLager)} ${einheit}, Mindestbestand ${dez(mindest)}.` }));
      offen.push({ was: "Unter Mindestbestand", objekt: `${a.name} (${dez(ende.imLager)} von ${dez(mindest)} ${einheit})`, seit: spanne.bis, wer: "Materialwirtschaft" });
    }
    for (const b of ausg) if (b.fotoId) anlagen.push(anlage({ name: b.fotoName || `Übergabe ${a.name} ${tagLabel(tagVon(b.ts))}`, art: "Übergabe-Foto", datum: b.ts, wer: b.wer, dateiId: b.fotoId, objekt: a.name }));
  }

  // ---- par Baustelle : ce qui est encore dehors à la fin ----
  const jeBs = new Map();
  for (const a of inventar) {
    const e = artikelStand(a, bisEnde);
    for (const [bs, m] of Object.entries(e.jeBaustelle || {})) {
      if (!fokusPasst(fokus, bs, a.name)) continue;
      if (!jeBs.has(bs)) jeBs.set(bs, []);
      jeBs.get(bs).push({ artikel: a.name, menge: m, einheit: a.einheit || "Stück", wert: (Number(a.preis) || 0) * m,
        seit: (() => { const l = bisEnde.filter((b) => b.artikelId === a.id && b.typ === "ausgabe" && normName(b.baustelle) === normName(bs)); return l.length ? tagVon(l[l.length - 1].ts) : ""; })() });
    }
  }
  if (jeBs.size) {
    const zeilen = [...jeBs.entries()].sort((x, y) => x[0].localeCompare(y[0])).flatMap(([bs, l]) => l.map((x) => ({ baustelle: bs, ...x })));
    objekte.push(objekt({ art: "baustellen", id: "nach-baustelle", titel: "Nach Baustelle: was am Ende noch draußen ist",
      bloecke: [tabelle(buch, { titel: "", spalten: [["Baustelle", "baustelle"], ["Artikel", "artikel"], ["Menge", "menge", "zahl"], ["Einheit", "einheit"], ["Letzte Ausgabe", "seit", "datum"], ["Wert", "wert", "euro"]], objekte: zeilen })] }));
  }

  // ---- bei Mitarbeitern : Σ ausgabe − Σ rueckgabe je (Artikel, Person) jusqu'à la fin ----
  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 S113-6 — UNE RECTIFICATION DE STOCK ETAIT PORTEE
  //  AU COMPTE DU MAGASINIER.
  //
  //  Le rapport d'audit visait juste le fait et manquait sa cause : il disait
  //  que « les vraies Rueckgaben posent wer:'Lager' » et proposait
  //  `(b.empfaenger // b.wer)`. Lu a la source (`material/repository.js`), les
  //  retours posent TOUS `empfaenger: null` — cette permutation n'aurait donc
  //  rien change du tout. Il y a en realite DEUX familles de `rueckgabe` :
  //   · le retour d'un homme : `wer` porte SON nom (`alt.maName`, l.1038,
  //     1546, 1666, et les semis de demo). `wer` est alors la bonne reponse ;
  //   · la rectification de stock : transfert entre chantiers, storno d'une
  //     Ausgabe, Ausgabe fehlgeschlagen, annahme abgelehnt ou teilannahme.
  //     Celles-la posent dans `wer` LE NOM DE QUI RECTIFIE, pas celui de
  //     l'homme qui detient l'article — et elles se signent par leur `quelle`.
  //
  //  Portee au magasinier, la rectification lui fabriquait un solde NEGATIF
  //  d'articles qu'il n'a jamais pris, et laissait l'homme avec sa quantite
  //  entiere — d'ou le faux « Artikel lange beim Mitarbeiter ».
  //
  //  CE QUI RESTE A FAIRE AILLEURS : une rectification qui annule l'Ausgabe
  //  d'un homme devrait DIMINUER cet homme. Elle ne le peut pas d'ici : ces
  //  ecritures ne nomment pas l'homme (`empfaenger` absent, `wer` = celui qui
  //  rectifie). Le solde de l'homme reste donc trop HAUT dans ce cas, au lieu
  //  d'etre faux des deux cotes. Le reparer demande que `material/
  //  repository.js` recopie `empfaenger` de l'Ausgabe rectifiee — hors du
  //  perimetre de ce lot, signale au rapport.
  // ------------------------------------------------------------
  const RICHTIG_STELLUNG = new Set(["transfer", "storno", "fehlschlag", "annahme_abgelehnt", "teilannahme"]);
  const jePerson = new Map();
  for (const b of bisEnde) {
    const abgang = b.typ !== "ausgabe";
    // Une rectification de stock ne nomme personne : elle ne charge personne.
    const zurueckVon = abgang && RICHTIG_STELLUNG.has(clean(b.quelle))
      ? clean(b.empfaenger) : clean(b.empfaenger || b.wer);
    const p = abgang ? zurueckVon : clean(b.empfaenger);
    if (!p || !b.artikelId) continue;
    const k = `${normName(p)}|${b.artikelId}`;
    if (!jePerson.has(k)) jePerson.set(k, { person: p, artikelId: b.artikelId, menge: 0, seit: "" });
    const x = jePerson.get(k);
    const m = mengeZahl(b.menge) || 0;
    if (b.typ === "ausgabe") {
      // 16.10.2026 · BUGS-947 S113-7 — `seit` NE REPARTAIT PAS APRES UN SOLDE
      // NEGATIF. Le test `x.menge === m` se lisait APRES l'addition : il ne
      // valait donc que si le solde d'avant etait exactement zero. Parti de
      // -2, une Ausgabe de 3 donnait 1 et gardait la VIEILLE date d'ausgabe,
      // d'ou un « Tage » trop grand et un faux retard. On juge le solde
      // D'AVANT : tout solde nul ou negatif fait repartir le compteur.
      if (!x.seit || x.menge <= 0) x.seit = tagVon(b.ts);
      x.menge += m;
    } else if (MAT_ABGANG.has(b.typ)) x.menge -= m;
  }
  const beiMa = [...jePerson.values()].filter((x) => x.menge > 0 && fokusPasst(fokus, x.person, nameVon(x.artikelId)))
    .map((x) => ({ ...x, artikel: nameVon(x.artikelId), einheit: einheitVon(x.artikelId), tage: tageZwischen(x.seit, stichtag) }))
    .sort((a, b) => a.person.localeCompare(b.person) || a.artikel.localeCompare(b.artikel));
  if (beiMa.length) {
    objekte.push(objekt({ art: "mitarbeiter", id: "bei-mitarbeitern", titel: "Bei Mitarbeitern: was noch nicht zurück ist",
      bloecke: [tabelle(buch, { titel: "", spalten: [["Mitarbeiter", "person"], ["Artikel", "artikel"], ["Menge", "menge", "zahl"], ["Einheit", "einheit"], ["Seit", "seit", "datum"], ["Tage", "tage", "zahl"]], objekte: beiMa })] }));
    for (const x of beiMa) {
      if (x.tage != null && x.tage > maTage) auff.push(auffaelligkeit({ regel: "Artikel lange beim Mitarbeiter", objekt: `${x.person} · ${x.artikel}`, tag: x.seit, seit: x.seit, text: `${dez(x.menge)} ${x.einheit} seit ${tagen(x.tage)} nicht zurück (Schwelle ${maTage}).` }));
      offen.push({ was: "Noch beim Mitarbeiter", objekt: `${x.artikel} · ${dez(x.menge)} ${x.einheit}`, seit: x.seit, wer: x.person });
    }
  }

  // ---- le plan du Wochenplan, et ce qu'il en est advenu ----
  let plan;
  try { plan = materialVerlauf(welt.weeks || [], { inventar, bewegungen, rueckgaben }).filter((v) => v.dateIso && imZeitraum(v.dateIso, spanne) && fokusPasst(fokus, v.name, v.baustelle)); } catch { plan = []; }
  if (plan.length && spanne.art !== "jahr")
    objekte.push(objekt({ art: "plan", id: "wochenplan", titel: "Geplant im Wochenplan, und was daraus wurde",
      bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "dateIso", "datum"], ["Baustelle", "baustelle"], ["Artikel", "name"], ["Menge", "menge"], ["Einheit", "einheit"], ["Status", "status"], ["Standort", "standort"], ["Tag", "dayStatus"]],
        objekte: plan.slice().sort((a, b) => a.dateIso.localeCompare(b.dateIso)) })] }));

  buch.objekte = objekte;
  buch.leer = !artikel.length && !plan.length;
  buch.kennzahlen = [
    { label: "Artikel bewegt", wert: artikel.length },
    { label: "Ausgaben", wert: ausgabenN },
    { label: "Rückgaben", wert: rueckgabenN },
    { label: "Verluste / Schäden", wert: verlusteN },
    { label: "Rückgaben in Prüfung", wert: rueckImZ.filter((r) => !["angenommen", "abgelehnt", "erledigt"].includes(clean(r.status))).length },
    { label: "Unter Mindestbestand (Ende)", wert: unterMindestEnde },
    { label: "Wert draußen (Ende)", wert: euro(wertDraussenEnde) },
  ];
  buch.eroeffnung = [
    { posten: "Menge draußen (alle Artikel)", anfang: rund2(draussenAnfang), ende: rund2(draussenEnde) },
    { posten: "Wert draußen", anfang: euro(wertDraussenAnfang), ende: euro(wertDraussenEnde) },
    { posten: "Artikel unter Mindestbestand", anfang: unterMindestAnfang, ende: unterMindestEnde },
  ];
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  const audit = (M.audit || []).filter((x) => x && imZeitraum(x.ts, spanne) && /storn|korrek|widerruf|geloescht|gelöscht|entfernt/i.test(String(x.aktion || "")))
    .map((x) => ({ datum: tagVon(x.ts), ts: x.ts, wer: clean(x.wer), aktion: clean(x.aktion), was: `${nameVon(x.artikelId)}${x.menge ? " · " + x.menge : ""}${x.baustelle ? " · " + x.baustelle : ""}`, grund: clean(x.grund) }));
  buch.korrekturen = [...korrekturenAus(welt.verlauf || [], spanne, { nurDomaenen: MAT_DOMAENEN, aktionName }), ...audit].sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
  buch.anlagen = anlagenSammeln(anlagen);
  return { buch, maskieren: [], artikel };
}
