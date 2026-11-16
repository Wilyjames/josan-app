// ============================================================
//  PROJEKTIERUNG · LES PLANS D'EXEMPLE ET L'ÉTAT VIDE DE L'ÉCRAN
//
//  Chaque exemple de beispiel.js passe par dossierAnlegen → optionSetzen →
//  planVon sans exception et produit ce que sa phrase annonce. Les attentes
//  sont calculées À LA MAIN (formule en commentaire) :
//      Frist = Räumzeit + 25 s ; AS = ⌈ v / 3,6 × Frist ⌉ à la dizaine supérieure
//  (DGUV Regel 101-024, 4.5.9, Anhang 4.1/4.3 — voir szenarien.test.js).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BEISPIELE, BEISPIEL_NUMMER, SCHRITTE, beispielModell, beispielVon, istBeispiel, schrittNummer, schrittStand } from "../beispiel.js";
import { HINWEIS_ART, OPTION_FELDER, dossierAnlegen, hinweisArt, korrigieren, optionSetzen, planVon } from "../dossier.js";
import { siplaModell } from "../siplaModell.js";
import { schulfall } from "./siplaFixture.js";
import { planMit } from "./szenarienFixture.js";
import { BeispielWahl } from "../components/BeispielWahl.jsx";
import { ErsteSchritte } from "../components/ErsteSchritte.jsx";

const PLANER = { id: "u-planer", name: "Planung Banc" };
const ZEIT = "2026-03-02T08:00:00.000Z";

/** De bout en bout : le dossier de l'exemple, ses réglages posés un à un, son plan. */
function rechnen(id) {
  const b = beispielVon(id);
  const r = dossierAnlegen({ id: `d-${id}`, modell: beispielModell(b), datei: { name: `${b.titel} (Beispiel)`, sha256: "" }, akteur: PLANER, zeit: ZEIT });
  expect(r.fehler, id).toBeUndefined();
  let dossier = r.dossier;
  for (const [feld, wert] of Object.entries(b.optionen)) {
    const s = optionSetzen(dossier, { feld, wert, akteur: PLANER, zeit: ZEIT });
    expect(s.fehler, `${id} · ${feld}`).toBeUndefined();
    dossier = s.dossier;
  }
  return { beispiel: b, dossier, plan: planVon(dossier, { haus: {} }) };
}
const codes = (plan) => plan.hinweise.map((h) => h.code);
const sperrend = (plan) => plan.hinweise.filter((h) => hinweisArt(h.code) === HINWEIS_ART.SPERREND).map((h) => h.code);
const spalte = (plan, gleis) => plan.tabelle31.find((s) => s.gleis === gleis);
const schluessel = (o) => Object.keys(o).sort();

describe("exemples · la liste", () => {
  it("sept exemples, chacun avec id, titre, phrase, modèle, réglages et marque", () => {
    expect(BEISPIELE.map((b) => b.id)).toEqual([
      "ein-gleis-sicherungsposten", "zwei-gleise-atws-technisch", "atws-handschalter", "feste-absperrung-nachbargleis",
      "bahnhof-mehrere-gleise", "km-absteigend-langsamfahrstelle", "luecken-im-plan",
    ]);
    for (const b of BEISPIELE) {
      expect(b.beispiel, b.id).toBe(true);
      expect(b.modell.beispiel, b.id).toBe(true);
      expect(b.titel.length, b.id).toBeGreaterThan(5);
      expect(b.zeigt.length, b.id).toBeGreaterThan(40);
      expect(Object.isFrozen(b), b.id).toBe(true);
      for (const feld of Object.keys(b.optionen)) expect(OPTION_FELDER, `${b.id} · ${feld}`).toContain(feld);
    }
    expect(new Set(BEISPIELE.map((b) => b.titel)).size).toBe(BEISPIELE.length);
  });

  it("lieux, numéros et firme sont manifestement inventés ; aucune personne", () => {
    BEISPIELE.forEach((b, i) => {
      const m = b.modell;
      expect(m.kopf.nummer).toBe(`XX0-00-0000${i + 1}`);
      expect(m.kopf.nummer).toMatch(BEISPIEL_NUMMER);
      const a = m.abschnitte1[0];
      if (a.ort === "bahnhof") expect(a.betriebsstelle).toBe("Bf Musterstadt");
      else expect(a.strecke).toMatch(/^0000 \/ VzG-Strecke: Musterstadt - Beispielheim$/);
      expect(m.sicherungsunternehmen).toBe("Beispiel Sicherung GmbH, Musterweg 0, 00000 Musterstadt");
      // L'an 2000 : un plan qui n'a pu valoir nulle part.
      expect([m.kopf.inKraft.datum, m.kopf.ausserKraft.datum, m.kopf.eingang].every((d) => /\.2000$/.test(d))).toBe(true);
      for (const g of m.gleise) expect(g.name, b.id).toMatch(/^(0000-\d, von (Musterstadt|Beispielheim) nach (Musterstadt|Beispielheim)|Gleis \d)$/);
    });
  });

  it("le modèle a la forme exacte de siplaModell.js (mêmes champs à chaque étage)", () => {
    const gelesen = siplaModell(schulfall());
    const vorbild = { agl: gelesen.gleise.find((g) => g.art === "agl"), ngl: gelesen.gleise.find((g) => g.art === "ngl") };
    expect(vorbild.agl && vorbild.ngl).toBeTruthy();
    for (const b of BEISPIELE) {
      const { beispiel, ...modell } = b.modell;
      expect(beispiel).toBe(true);
      expect(schluessel(modell), b.id).toEqual(schluessel(gelesen));
      expect(schluessel(modell.kopf), b.id).toEqual(schluessel(gelesen.kopf));
      expect(schluessel(modell.abschnitte1[0]), b.id).toEqual(schluessel(gelesen.abschnitte1[0]));
      for (const g of modell.gleise) expect(schluessel(g), `${b.id} · ${g.art}${g.nr}`).toEqual(schluessel(vorbild[g.art]));
      expect(modell.keinArbeitsgleis).toBe(false);
    }
  });

  it("beispielModell rend une copie libre : la changer ne touche pas l'exemple", () => {
    const kopie = beispielModell("atws-handschalter");
    kopie.gleise[1].vArbeitKmh = 20;
    kopie.kopf.nummer = "anders";
    expect(beispielVon("atws-handschalter").modell.gleise[1].vArbeitKmh).toBe(120);
    expect(beispielVon("atws-handschalter").modell.kopf.nummer).toBe("XX0-00-00003");
    expect(beispielModell("gibt-es-nicht")).toBeNull();
    expect(beispielVon("gibt-es-nicht")).toBeNull();
  });
});

describe("exemples · la marque « beispiel »", () => {
  it("se lit sur l'exemple, sur son modèle et sur le dossier qui en sort", () => {
    for (const b of BEISPIELE) {
      const { dossier } = rechnen(b.id);
      expect(dossier.modell.beispiel, b.id).toBe(true);
      expect(istBeispiel(b) && istBeispiel(b.modell) && istBeispiel(dossier), b.id).toBe(true);
      // Aller et retour par le stockage (JSON) : la marque tient.
      expect(istBeispiel(JSON.parse(JSON.stringify(dossier))), b.id).toBe(true);
    }
  });

  it("marque perdue : le numéro « XX0-00-0000n » suffit encore", () => {
    const { dossier } = rechnen("zwei-gleise-atws-technisch");
    const { beispiel, ...ohneMarke } = dossier.modell;
    expect(beispiel).toBe(true);
    expect(istBeispiel({ ...dossier, modell: ohneMarke })).toBe(true);
    expect(istBeispiel(ohneMarke)).toBe(true);
  });

  it("un plan qui n'est pas un exemple n'est pas pris pour un exemple", () => {
    const modell = planMit({ nummer: "XX9-26-00001" });
    const { dossier } = dossierAnlegen({ id: "d-echt", modell, datei: { name: "plan.pdf" }, akteur: PLANER, zeit: ZEIT });
    expect(istBeispiel(dossier)).toBe(false);
    expect(istBeispiel(modell)).toBe(false);
    for (const nichts of [null, undefined, "", 0, "XX0-00-00001", {}, { modell: null }]) expect(istBeispiel(nichts)).toBe(false);
  });
});

describe("exemples · chacun produit ce que sa phrase annonce", () => {
  it("aucun ne lève d'exception ; seul l'exemple à lacunes porte un Hinweis bloquant", () => {
    for (const b of BEISPIELE) {
      const { plan } = rechnen(b.id);
      expect(Array.isArray(plan.tabelle31) && Array.isArray(plan.blaetter) && Array.isArray(plan.hinweise), b.id).toBe(true);
      if (b.id !== "luecken-im-plan") expect(sperrend(plan), b.id).toEqual([]);
    }
  });

  it("① une voie, Sicherungsposten : plan de postes, Frist 40 s, 890 m", () => {
    const { beispiel, plan } = rechnen("ein-gleis-sicherungsposten");
    // Frist = 15 + 25 = 40 s ; 80 / 3,6 × 40 = 888,9 → 890 m
    expect(plan.tabelle31).toHaveLength(1);
    expect(spalte(plan, "agl1")).toMatchObject({ sperrung: "Nein", raeumzeit: 15, zuschlag: 25, frist: 40, annaeherungsstrecke: 890, signal: "Ja" });
    expect(plan.blaetter).toHaveLength(1);
    expect(plan.blaetter[0]).toMatchObject({ blattArt: "postenplan", einschaltArt: "posten", warngeber: null, zentrale: null });
    // 12,400 − 0,890 = 11,510 ; 13,000 + 0,890 = 13,890
    expect([plan.blaetter[0].links.beginnKm, plan.blaetter[0].rechts.beginnKm]).toEqual([11.51, 13.89]);
    for (const wort of ["80 km/h", "Postenplan", "15 s", "40 s", "890 m"]) expect(beispiel.zeigt).toContain(wort);
  });

  it("② deux voies, ATWS à enclenchement technique : « TD », 700 m des deux côtés", () => {
    const { beispiel, plan } = rechnen("zwei-gleise-atws-technisch");
    // 100 / 3,6 × 25 = 694,4 → 700 m
    expect(spalte(plan, "agl1")).toMatchObject({ sperrung: "Ja", annaeherungsstrecke: "entfällt" });
    expect(spalte(plan, "ngl1")).toMatchObject({ sperrung: "Nein", frist: 25, annaeherungsstrecke: 700, signal: "Ja" });
    expect(plan.blaetter).toHaveLength(1);
    expect(plan.blaetter[0]).toMatchObject({ blattArt: "warnsystem", einschaltArt: "technisch", einschaltung: "TD" });
    expect([plan.blaetter[0].links.annaeherungsstreckeM, plan.blaetter[0].rechts.annaeherungsstreckeM]).toEqual([700, 700]);
    for (const wort of ["100 km/h", "(TD)", "700 m"]) expect(beispiel.zeigt).toContain(wort);
  });

  it("③ ATWS avec Handschalter : « HFE », un Beginn de chaque côté à 840 m", () => {
    const { beispiel, plan } = rechnen("atws-handschalter");
    // 120 / 3,6 × 25 = 833,3 → 840 m ; 12,400 − 0,840 = 11,560 ; 13,000 + 0,840 = 13,840
    expect(spalte(plan, "ngl1")).toMatchObject({ annaeherungsstrecke: 840, signal: "Ja" });
    expect(plan.blaetter).toHaveLength(1);
    const b = plan.blaetter[0];
    expect(b).toMatchObject({ blattArt: "warnsystem", einschaltArt: "handschalter", einschaltung: "HFE" });
    expect(b.links).toMatchObject({ km: 12.4, annaeherungsstreckeM: 840, beginnKm: 11.56 });
    expect(b.rechts).toMatchObject({ km: 13, annaeherungsstreckeM: 840, beginnKm: 13.84 });
    for (const wort of ["120 km/h", "(HFE)", "beiden", "840 m"]) expect(beispiel.zeigt).toContain(wort);
  });

  it("④ Feste Absperrung sur la voie voisine : 620 m, 310 éléments, 311 poteaux, aucune feuille", () => {
    const { beispiel, plan } = rechnen("feste-absperrung-nachbargleis");
    // 13,000 − 12,400 = 600 m ; 600 + 2 × 10 = 620 m ; 620 / 2 = 310 éléments ; 310 + 1 = 311 poteaux
    expect(plan.festeAbsperrungen).toHaveLength(1);
    expect(plan.festeAbsperrungen[0]).toMatchObject({ gleis: "ngl1", laengeM: 600, ueberstandM: 10, gesamtM: 620, elemente: 310, pfosten: 311, kmVon: 12.39, kmBis: 13.01 });
    expect(spalte(plan, "ngl1")).toMatchObject({ festeAbsperrung: "Ja", signal: "Nein" });
    expect(plan.projektierungNoetig).toBe(false);
    expect(plan.blaetter).toEqual([]);
    for (const wort of ["100 km/h", "kein Warnblatt", "620 m", "600 m", "10 m", "310 Elementen", "311 Pfosten"]) expect(beispiel.zeigt).toContain(wort);
  });

  it("⑤ gare, trois voies voisines de vitesses différentes : une feuille par voie", () => {
    const { beispiel, plan } = rechnen("bahnhof-mehrere-gleise");
    // 40 → 277,8 → 280 ; 60 → 416,7 → 420 ; 100 → 694,4 → 700
    expect(plan.blaetter.map((b) => [b.schutzgleise[0], b.links.annaeherungsstreckeM, b.rechts.annaeherungsstreckeM])).toEqual([["Gleis 6", 280, 280], ["Gleis 8", 420, 420], ["Gleis 9", 700, 700]]);
    expect(plan.blaetter.every((b) => b.auftragsort === "Bf Musterstadt")).toBe(true);
    expect(spalte(plan, "agl1")).toMatchObject({ name: "Gleis 7", sperrung: "Ja" });
    expect(codes(plan)).toContain("mehrere_blaetter_schutzgleis_nennen");
    for (const wort of ["Bf Musterstadt", "Gleis 7 gesperrt", "40, 60 und 100 km/h", "280 m, 420 m und 700 m"]) expect(beispiel.zeigt).toContain(wort);
  });

  it("⑥ km descendants et Langsamfahrstelle : le grand km à gauche, 420 m, la question de la La", () => {
    const { beispiel, dossier, plan } = rechnen("km-absteigend-langsamfahrstelle");
    expect(dossier.optionen.planKmAbsteigend).toBe(true);
    expect(dossier.modell.gleise[1]).toMatchObject({ kmVon: 13, kmBis: 12.4, vArbeitKmh: 60, vZulKmh: 160 });
    // 60 / 3,6 × 25 = 416,7 → 420 m ; 13,000 + 0,420 = 13,420 ; 12,400 − 0,420 = 11,980
    expect(spalte(plan, "ngl1").annaeherungsstrecke).toBe(420);
    expect(plan.blaetter).toHaveLength(1);
    const b = plan.blaetter[0];
    expect([b.links.km, b.links.beginnKm, b.rechts.km, b.rechts.beginnKm]).toEqual([13, 13.42, 12.4, 11.98]);
    expect(codes(plan)).toContain("la_annaeherung_pruefen");
    expect(hinweisArt("la_annaeherung_pruefen")).toBe(HINWEIS_ART.ZU_QUITTIEREN);
    for (const wort of ["km 13,0", "km 12,4", "links", "60 km/h", "160-km/h", "420 m", "La"]) expect(beispiel.zeigt).toContain(wort);
  });

  it("⑦ plan à lacunes : vitesse absente → Hinweis bloquant, aucune feuille ; la saisie lève le blocage", () => {
    const { beispiel, dossier, plan } = rechnen("luecken-im-plan");
    expect(dossier.modell.gleise[1].vArbeitKmh).toBeNull();
    expect(spalte(plan, "ngl1").fehler).toBe("geschwindigkeit_fehlt");
    expect(sperrend(plan)).toEqual(["geschwindigkeit_2_9_fehlt", "geschwindigkeit_fehlt"]);
    expect(plan.blaetter).toEqual([]);
    for (const wort of ["fehlt die Geschwindigkeit", "2.9", "sperrenden Hinweis", "kein Blatt", "von Hand ergänzt"]) expect(beispiel.zeigt).toContain(wort);
    // La valeur saisie (100 km/h) : 100 / 3,6 × 25 = 694,4 → 700 m, plus rien ne bloque.
    const k = korrigieren(dossier, { gleis: "ngl1", feld: "vArbeitKmh", wert: 100, akteur: PLANER, zeit: ZEIT });
    expect(k.fehler).toBeUndefined();
    const danach = planVon(k.dossier, { haus: {} });
    expect(sperrend(danach)).toEqual([]);
    expect(spalte(danach, "ngl1").annaeherungsstrecke).toBe(700);
    expect(danach.blaetter).toHaveLength(1);
    expect(istBeispiel(k.dossier)).toBe(true);
  });
});

// ---- écran -----------------------------------------------------------------
const html = (komponente, props) => renderToStaticMarkup(createElement(komponente, props));
/** Les classes de la maison que la règle 5 permet (src/styles.js). */
const KLASSEN = ["sec", "sec-h", "sec-n", "sec-t", "sec-b", "sec-act", "tbl", "table-scroll", "fgrid", "kpis", "kpi", "ka", "kv", "kl", "seg", "btn-prim", "btn-ghost", "linkbtn", "kf-chip", "orange", "grau", "gruen", "wchip", "hint", "fns", "tnum", "no-print"];
const klassenVon = (text) => [...new Set([...text.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean))];
/** Tous les éléments d'un arbre React (sans le peindre) qui passent le filtre. */
function elemente(knoten, filter, aus = []) {
  if (Array.isArray(knoten)) { for (const k of knoten) elemente(k, filter, aus); return aus; }
  if (!knoten || typeof knoten !== "object" || !knoten.props) return aus;
  if (filter(knoten)) aus.push(knoten);
  return elemente(knoten.props.children, filter, aus);
}

describe("BeispielWahl · les cartes de l'état vide", () => {
  it("une carte par exemple : titre, phrase, numéro fictif, bouton", () => {
    const text = html(BeispielWahl, { onWahl: () => {} });
    expect(text).toContain('data-anker="projektierung-beispiele"');
    expect(text).toContain("OHNE EIGENES DOKUMENT AUSPROBIEREN");
    expect(text).toContain("wird nicht in den Wochenplan geschrieben");
    expect(text.match(/data-beispiel="/g)).toHaveLength(BEISPIELE.length);
    expect(text.match(/>Beispiel öffnen</g)).toHaveLength(BEISPIELE.length);
    for (const b of BEISPIELE) {
      expect(text).toContain(`data-beispiel="${b.id}"`);
      expect(text).toContain(b.titel);
      expect(text).toContain(b.modell.kopf.nummer);
      expect(text).toContain(`data-anker="projektierung-beispiel-${b.id}"`);
    }
    expect(text).toContain("620 m Absperrung");
    expect(text).not.toContain("disabled");
  });

  it("le bouton remet une copie du modèle, le titre et l'exemple", () => {
    const rufe = [];
    const baum = BeispielWahl({ onWahl: (...a) => rufe.push(a) });
    const knoepfe = elemente(baum, (k) => k.type === "button");
    expect(knoepfe).toHaveLength(BEISPIELE.length);
    knoepfe[5].props.onClick();
    expect(rufe).toHaveLength(1);
    const [modell, titel, beispiel] = rufe[0];
    expect(titel).toBe("Absteigende Kilometrierung mit Langsamfahrstelle");
    expect(beispiel).toBe(BEISPIELE[5]);
    expect(beispiel.optionen).toEqual({ planKmAbsteigend: true });
    expect(modell).toEqual(BEISPIELE[5].modell);
    expect(modell).not.toBe(BEISPIELE[5].modell);
    expect(modell.beispiel).toBe(true);
    expect(dossierAnlegen({ id: "d", modell, datei: { name: titel }, akteur: PLANER, zeit: ZEIT }).fehler).toBeUndefined();
  });

  it("sans `onWahl` : les boutons sont éteints, un clic ne casse rien ; liste vide : rien", () => {
    const text = html(BeispielWahl, {});
    expect(text.match(/disabled=""/g)).toHaveLength(BEISPIELE.length);
    expect(() => elemente(BeispielWahl({}), (k) => k.type === "button")[0].props.onClick()).not.toThrow();
    expect(html(BeispielWahl, { onWahl: () => {}, beispiele: [] })).toBe("");
  });
});

describe("ErsteSchritte · les quatre étapes en une bande", () => {
  it("le rang d'une étape : numéro, clé, borné ; rien de reconnu → 1", () => {
    expect(SCHRITTE.map((s) => s.id)).toEqual(["lesen", "pruefen", "projektieren", "ausgabe"]);
    expect([1, 2, 3, 4].map(schrittNummer)).toEqual([1, 2, 3, 4]);
    expect(SCHRITTE.map((s) => schrittNummer(s.id))).toEqual([1, 2, 3, 4]);
    expect([0, -3, 9, "3", undefined, null, "", "quatsch", NaN].map(schrittNummer)).toEqual([1, 1, 4, 3, 1, 1, 1, 1, 1]);
    expect([1, 2, 3].map((n) => schrittStand(n, 2))).toEqual(["erledigt", "jetzt", "offen"]);
  });

  it("quatre étapes dans l'ordre, l'étape en cours marquée « jetzt »", () => {
    const text = html(ErsteSchritte, { schritt: 2 });
    expect(text).toContain('data-anker="projektierung-erste-schritte"');
    expect(text).toContain("ERSTE SCHRITTE");
    expect([...text.matchAll(/data-schritt-id="([a-z]+)" data-stand="([a-z]+)"/g)].map((m) => [m[1], m[2]])).toEqual([["lesen", "erledigt"], ["pruefen", "jetzt"], ["projektieren", "offen"], ["ausgabe", "offen"]]);
    const stelle = ["Lesen", "Prüfen und quittieren", "Projektieren", "Wochenplan und PDF"].map((w) => text.indexOf(`<strong>${w}</strong>`));
    expect(stelle.every((s) => s >= 0)).toBe(true);
    expect([...stelle].sort((a, b) => a - b)).toEqual(stelle);
    expect(text).toContain("2/4");
    expect(text.match(/>jetzt</g)).toHaveLength(1);
  });

  it("sans `schritt` : la première étape ; par sa clé : la même bande que par son numéro", () => {
    expect(html(ErsteSchritte, {})).toContain('data-schritt-id="lesen" data-stand="jetzt"');
    expect(html(ErsteSchritte, { schritt: "ausgabe" })).toBe(html(ErsteSchritte, { schritt: 4 }));
  });

  it("repliable : <details> ouvert par défaut, fermé sur demande ; hors impression", () => {
    const offen = html(ErsteSchritte, { schritt: 1 });
    expect(offen).toMatch(/^<details class="sec no-print" open=""/);
    expect(offen).toContain("<summary");
    expect(html(ErsteSchritte, { schritt: 1, offen: false })).toMatch(/^<details class="sec no-print" data-anker/);
  });

  it("dossier d'exemple : la dernière étape dit qu'il ne part pas dans le Wochenplan", () => {
    expect(html(ErsteSchritte, { schritt: 4, beispiel: true })).toContain("wird aber nicht in den Wochenplan geschrieben");
    expect(html(ErsteSchritte, { schritt: 4 })).not.toContain("wird aber nicht in den Wochenplan geschrieben");
  });

  it("les deux composants n'emploient que les classes de la maison", () => {
    const klassen = [...klassenVon(html(BeispielWahl, { onWahl: () => {} })), ...[1, 2, 3, 4].flatMap((n) => klassenVon(html(ErsteSchritte, { schritt: n })))];
    expect(klassen.length).toBeGreaterThan(8);
    for (const k of klassen) expect(KLASSEN, k).toContain(k);
  });
});
