// ============================================================
//  WORTLAUT 513 · 08.10.2026 — LA SIGNATURE DU BAUÜBERWACHER LA PLUS SIMPLE
//  POSSIBLE.
//
//  « la signature du  bauüberwacher doit etre le plus simple possible...
//  corrige stp et integre tout.. » (Wilfrid, CEO, 08.10.2026, 16 h 40).
//
//  MESURÉ AVANT au téléphone (390 x 844, docs/AUTOPILOT/LN-513/vorher) : huit
//  taps, six écrans, 4 728 px à dérouler jusqu'à la zone, le nom tapé au
//  clavier, le mot de passe de la Sakra pour sortir. APRÈS : le bouton en
//  tête de l'écran, le trait, « Fertig » : trois taps, trois écrans.
//
//  CE QUE CE BANC TIENT (la loi pure et le rendu statique, sans jsdom) :
//   ① la zone du Bauüberwacher se lit sur les zones du gabarit, et les
//      modèles sans zone client (Checkliste, Kontrolle) ne s'en voient pas
//      inventer une ;
//   ② le nom proposé vient du Kasten (Zusatz, puis Ansprechpartner de la
//      cellule), nettoyé, et rien n'est deviné quand il manque ;
//   ③ l'écran de la Sakra rend les deux gestes en tête, le motif d'une zone
//      déjà signée ou absente sous la rangée, rien en vue empruntée ;
//   ④ le mode client implicite : la même session, le même verrou, la même
//      porte, la mention de l'appareil, et le verrou levé à la fin ;
//   ⑤ le lecteur 475 porte le pad et le trait dans la case ;
//   ⑥ la feuille de style et les langues.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

import { demoData } from "../../lib/demoData.js";
import { planAbleiten } from "../../lib/dokument/planFolger.js";
import { checklisteGrappen } from "../../lib/checkliste.js";
import { neuesDokument, letzteFreigabe, D_FREIGABE } from "../../lib/dokument/objekt.js";
import { gabaritFuerDokument } from "../../lib/dokument/gabarite.js";
import { zonenVon, unterschriftenStand, unterschreiben, personenMitCodes, SAKRA_CODES, GERAET_DES_SAKRA, RECHT_ART } from "../../lib/dokument/unterschrift.js";
import { kundenModusPruefen, kundenModusSitzung, kundenModusMerken, kundenModusGemerkt, kundenModusVergessen } from "../../lib/dokument/kundenmodus.js";
import { einsaetzeDesDokuments } from "../../lib/sakra-mappe.js";
import { kontrolleGabarit } from "../../lib/kontrolle.js";
import { unterschriftFeld } from "../../lib/dokument/original/unterschriftFelder.js";
import { bauueberwacherZone, bauueberwacherStand, ansprechpartnerVorschlag, BAUUEBERWACHER_TEXT } from "../../lib/dokument/bauueberwacher.js";
import { ttFor } from "../../i18n.js";
import { css } from "../../styles.js";
import DokumentLeser from "../DokumentLeser.jsx";
import MaDokument from "../MaDokument.jsx";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const JETZT = "2026-10-08T14:40:00.000Z";
const BILD = "data:image/png;base64,iVBORw0KGgo=";
const anker = (html, a) => html.includes(`data-anker="${a}"`);

// ------------------------------------------------------------
//  LE MONDE : le plan de la démo, le Leistungsnachweis InfraGO dérivé du plan
//  (la seule zone client de la maison : « auftraggeber », RECHT kunde), la
//  Checkliste dérivée aussi, et la Sakra de ces Schichten.
// ------------------------------------------------------------
function welt() {
  const data = demoData();
  const dokumente = [];
  for (const g of checklisteGrappen({ weeks: data.weeks })) {
    const a = planAbleiten(data, g);
    for (const v of a.ln) dokumente.push(neuesDokument({ id: "dok-513-" + dokumente.length, ...v.entwurf, jetzt: JETZT, erstelltVon: "Disposition" }));
    if (a.checkliste) dokumente.push(neuesDokument({ id: "dok-513-" + dokumente.length, ...a.checkliste, jetzt: JETZT, erstelltVon: "Disposition" }));
  }
  const roh = dokumente.find((d) => d.vorlage === "LNW-INFRAGO" && Array.isArray(einsaetzeDesDokuments(data, d)) && personenMitCodes(einsaetzeDesDokuments(data, d), SAKRA_CODES).length);
  // Comme en production (02.10) : le LN-Manager a libéré la version ; une
  // Pflichtangabe encore ouverte ne refuse plus la signature.
  const infrago = { ...roh, entscheidungen: [...(roh.entscheidungen || []), { art: D_FREIGABE, am: JETZT, von: "LN-Manager", version: roh.version }] };
  const checkliste = dokumente.find((d) => d.vorlage === "baustellen-checkliste");
  const eins = einsaetzeDesDokuments(data, infrago);
  const sakraName = personenMitCodes(eins, SAKRA_CODES)[0];
  const ma = (data.stammdaten.mitarbeiter || []).find((m) => String(m.name).toLowerCase() === String(sakraName).toLowerCase());
  const sakra = { name: sakraName, maId: ma ? ma.id : null, drole: "mitarbeiter" };
  return { data, dokumente, infrago, checkliste, eins, sakra };
}
const W = welt();
const G = gabaritFuerDokument(W.infrago);
const ZONEN = zonenVon(G, W.infrago);
const rendre = (props) => renderToStaticMarkup(createElement(
  QueryClientProvider, { client: new QueryClient() }, createElement(MaDokument, props)));

describe("① la zone du Bauüberwacher", () => {
  it("le Leistungsnachweis InfraGO a UNE zone client, « auftraggeber », ouverte", () => {
    expect(W.infrago).toBeTruthy();
    expect(letzteFreigabe(W.infrago)).toBeTruthy();
    const z = bauueberwacherZone(ZONEN);
    expect(z && z.id).toBe("auftraggeber");
    expect(z.recht.art).toBe(RECHT_ART.KUNDE);
    expect(bauueberwacherStand(unterschriftenStand(W.infrago, ZONEN).zonen).unterschrift).toBeNull();
  });
  it("la Checkliste et la Kontrolle n'ont aucune zone client : rien n'est inventé (449, 451)", () => {
    expect(W.checkliste).toBeTruthy();
    expect(bauueberwacherZone(zonenVon(gabaritFuerDokument(W.checkliste), W.checkliste))).toBeNull();
    expect(bauueberwacherZone(zonenVon(kontrolleGabarit()))).toBeNull();
    expect(bauueberwacherZone(null)).toBeNull();
  });
  it("une zone signée se lit avec sa signature (nom, heure, appareil)", () => {
    const sitzung = kundenModusSitzung({ dokument: W.infrago, zone: "auftraggeber", person: W.sakra, am: JETZT });
    const r = unterschreiben(W.infrago, ZONEN, { zone: "auftraggeber", person: W.sakra, bild: BILD, zeit: JETZT, kundenName: "Fr. Lang", einsaetze: W.eins, ereignisId: "kmo-513", kundenModus: sitzung });
    expect(r.refus).toBeUndefined();
    const st = bauueberwacherStand(unterschriftenStand(r.dokument, ZONEN).zonen);
    expect(st.unterschrift && st.unterschrift.name).toBe("Fr. Lang");
    expect(st.unterschrift.zeit).toBe(JETZT);
  });
});

describe("② le nom proposé vient du Kasten", () => {
  it("l'Ansprechpartner de la cellule, nettoyé de son numéro et de son courriel", () => {
    const v = ansprechpartnerVorschlag({ einsaetze: [{ tag: 2, ap: "Hr. Keller · 0170 1234567 · keller@beispiel.de" }, { tag: 0, ap: "" }] });
    expect(v).toEqual({ name: "Hr. Keller", quelle: "kasten" });
  });
  it("plusieurs Schichten : le premier jour qui en porte un", () => {
    const v = ansprechpartnerVorschlag({ einsaetze: [{ tag: 3, ap: "Fr. Zwei" }, { tag: 1, ap: "Fr. Eins" }] });
    expect(v.name).toBe("Fr. Eins");
  });
  it("un contact « ansprechpartner » du Zusatz passe avant la cellule", () => {
    const v = ansprechpartnerVorschlag({ einsaetze: [{ tag: 1, ap: "Fr. Zelle" }], kontakte: [{ art: "einweisung_sas", name: "Hr. SAS" }, { art: "ansprechpartner", name: "Hr. Zusatz", quelle: "zusatz" }] });
    expect(v).toEqual({ name: "Hr. Zusatz", quelle: "zusatz" });
  });
  it("rien de connu : null, jamais un nom deviné", () => {
    expect(ansprechpartnerVorschlag({ einsaetze: [{ tag: 1, ap: "" }], kontakte: [] })).toBeNull();
    expect(ansprechpartnerVorschlag({})).toBeNull();
  });
  it("sur le Leistungsnachweis de la démo, les Schichten portent un Ansprechpartner", () => {
    const v = ansprechpartnerVorschlag({ einsaetze: W.eins });
    expect(v && v.name.length).toBeGreaterThan(0);
  });
});

describe("③ l'écran de la Sakra", () => {
  it("les deux gestes en tête de l'écran, dans cet ordre : la Sakra, puis le Bauüberwacher ; aucun motif tant que la zone est ouverte", () => {
    const h = rendre({ id: W.infrago.id, dokumente: [W.infrago], data: W.data, person: W.sakra });
    expect(anker(h, "dokument.unterschrift-leiste")).toBe(true);
    const leiste = h.indexOf('data-anker="dokument.unterschrift-leiste"');
    const sakra = h.indexOf('data-anker="dokument.pdf-ansicht.unterschreiben"');
    const bauue = h.indexOf('data-anker="dokument.pdf-ansicht.bauueberwacher"');
    const aktionen = h.indexOf('data-anker="dokument.aktionen"');
    expect(leiste).toBeGreaterThan(0);
    expect(sakra).toBeGreaterThan(leiste);
    expect(bauue).toBeGreaterThan(sakra);
    expect(aktionen).toBeGreaterThan(bauue);
    expect(h).toContain('data-stand="offen"');
    expect(h).toContain(BAUUEBERWACHER_TEXT.geste);
    expect(anker(h, "dokument.pdf-ansicht.bauueberwacher-grund")).toBe(false);
  });
  it("la zone déjà signée : le bouton le dit sous la rangée, avec le nom et l'heure", () => {
    const sitzung = kundenModusSitzung({ dokument: W.infrago, zone: "auftraggeber", person: W.sakra, am: JETZT });
    const r = unterschreiben(W.infrago, ZONEN, { zone: "auftraggeber", person: W.sakra, bild: BILD, zeit: JETZT, kundenName: "Fr. Lang", einsaetze: W.eins, ereignisId: "kmo-513-b", kundenModus: sitzung });
    const h = rendre({ id: r.dokument.id, dokumente: [r.dokument], data: W.data, person: W.sakra });
    expect(h).toContain('data-stand="unterschrieben"');
    expect(anker(h, "dokument.pdf-ansicht.bauueberwacher-grund")).toBe(true);
    expect(h).toContain(BAUUEBERWACHER_TEXT.schonUnterschrieben + ": Fr. Lang");
  });
  it("la Checkliste : le bouton reste, et dit qu'il n'y a pas de zone pour le Bauüberwacher", () => {
    const h = rendre({ id: W.checkliste.id, dokumente: [W.checkliste], data: W.data, person: W.sakra });
    expect(h).toContain('data-stand="keine-zone"');
    expect(h).toContain(BAUUEBERWACHER_TEXT.keineZone);
  });
  it("la vue empruntée (nurLesen) ne rend aucun des deux gestes", () => {
    const h = rendre({ id: W.infrago.id, dokumente: [W.infrago], data: W.data, person: W.sakra, nurLesen: true });
    expect(anker(h, "dokument.unterschrift-leiste")).toBe(false);
    expect(anker(h, "dokument.pdf-ansicht.bauueberwacher")).toBe(false);
  });
  it("la zone du client dans la liste des zones route vers le même geste (une sonde par ancre, L5 gardé)", () => {
    const src = lies("src/modules/dateien/components/DokumentAnsicht.jsx");
    expect(src).toContain('onClick={() => (kundenDirekt ? bauueberwacherLassen() : mitLauf(async () => { melde(await onKundenModus(z)); }))}');
  });
});

describe("④ le mode client implicite : mêmes juges, même verrou, même porte", () => {
  const magasin = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
  beforeAll(() => vi.stubGlobal("localStorage", magasin()));
  afterAll(() => vi.unstubAllGlobals());
  it("ouvrir : la règle admet la Sakra des Schichten, la session se fige, le verrou se pose", () => {
    const r = kundenModusPruefen({ dokument: W.infrago, gabarit: G, person: W.sakra, einsaetze: W.eins });
    expect(r.refus).toBeUndefined();
    expect(r.zone.id).toBe("auftraggeber");
    const sitzung = kundenModusSitzung({ dokument: W.infrago, zone: r.zone, person: W.sakra, am: JETZT });
    expect(kundenModusMerken(sitzung)).toBe(true);
    expect(kundenModusGemerkt()).toEqual({ dokumentId: W.infrago.id, gastgeber: W.sakra.name, seit: JETZT });
  });
  it("une autre personne que la Sakra lit un refus nommé, le mode ne s'ouvre pas", () => {
    const r = kundenModusPruefen({ dokument: W.infrago, gabarit: G, person: { name: "Niemand Muster", drole: "mitarbeiter" }, einsaetze: W.eins });
    expect(r.refus && r.refus.code).toBe("nicht_zustaendig");
    expect(r.refus.personen).toContain(W.sakra.name);
  });
  it("« Fertig » : la porte date la signature, porte la mention de l'appareil de la Sakra, et le même événement ne se signe pas deux fois", () => {
    const sitzung = kundenModusSitzung({ dokument: W.infrago, zone: "auftraggeber", person: W.sakra, am: JETZT });
    const r = unterschreiben(W.infrago, ZONEN, { zone: "auftraggeber", person: W.sakra, bild: BILD, zeit: JETZT, kundenName: "Fr. Lang", einsaetze: W.eins, ereignisId: "kmo-513-c", kundenModus: sitzung });
    expect(r.refus).toBeUndefined();
    const u = r.dokument.unterschriften.find((x) => x.zone === "auftraggeber");
    expect(u.name).toBe("Fr. Lang");
    expect(u.zeit).toBe(JETZT);
    expect(String(u.geraet)).toContain(GERAET_DES_SAKRA);
    expect(String(u.geraet)).toContain(W.sakra.name);
    const r2 = unterschreiben(r.dokument, ZONEN, { zone: "auftraggeber", person: W.sakra, bild: BILD, zeit: JETZT, kundenName: "Fr. Lang", einsaetze: W.eins, ereignisId: "kmo-513-c", kundenModus: sitzung });
    expect(r2.wiederholung).toBe(true);
    expect(r2.dokument.unterschriften.length).toBe(1);
  });
  it("sans nom, la porte refuse (kunde_ohne_name) : le bouton « Fertig » attend le nom", () => {
    const sitzung = kundenModusSitzung({ dokument: W.infrago, zone: "auftraggeber", person: W.sakra, am: JETZT });
    const r = unterschreiben(W.infrago, ZONEN, { zone: "auftraggeber", person: W.sakra, bild: BILD, zeit: JETZT, kundenName: "", einsaetze: W.eins, ereignisId: "kmo-513-d", kundenModus: sitzung });
    expect(r.refus && r.refus.code).toBe("kunde_ohne_name");
  });
  it("fermer : le verrou part, sans mot de passe (décision 456)", () => {
    expect(kundenModusVergessen()).toBe(true);
    expect(kundenModusGemerkt()).toBeNull();
    const src = lies("src/components/MaDokument.jsx");
    expect(src).toContain("schliessen: () => { kundenModusVergessen(); frisch(); }");
    expect(src).toContain("if (r && !r.refus) kundenModusVergessen();");
    expect(src).toContain("kundenModusSchreiben({");
  });
});

describe("⑤ le lecteur 475 porte le pad", () => {
  const SEITE = { nr: 1, bild: "data:image/png;base64,AAAA", pdfBreite: 842, pdfHoehe: 595 };
  const feld = unterschriftFeld("LNW-INFRAGO", "auftraggeber");
  const roh = (props) => renderToStaticMarkup(createElement(DokumentLeser, { t: (s) => ttFor("de", s), onSchliessen: () => {}, ...props }));
  it("avec un pad : la boîte du pad, le corps partagé (.dle-mitte), pas de barre « Hier unterschreiben »", () => {
    const h = roh({ seiten: [SEITE], feld, zoneLabel: "Nr. 12", onUnterschreiben: () => {}, pad: createElement("p", { "data-anker": "banc.pad" }, "pad") });
    expect(anker(h, "dokument.leser-pad")).toBe(true);
    expect(anker(h, "banc.pad")).toBe(true);
    expect(h).toContain('class="dle-rahmen dle-mit-pad"');
    expect(h).toContain('class="dle-mitte"');
    expect(anker(h, "dokument.leser-unterschreiben")).toBe(false);
    expect(anker(h, "dokument.leser-feld")).toBe(true);
  });
  it("le trait déjà tracé se montre dans la case de la feuille", () => {
    const h = roh({ seiten: [SEITE], feld, feldBild: BILD, pad: createElement("p", null, "pad") });
    expect(h).toContain('class="dle-feld dle-feld-voll"');
    expect(h).toContain('class="dle-strich"');
  });
  it("sans pad, le lecteur de 475 et 507 tel quel : la barre, pas de .dle-mitte", () => {
    const h = roh({ seiten: [SEITE], feld, onUnterschreiben: () => {} });
    expect(anker(h, "dokument.leser-unterschreiben")).toBe(true);
    expect(h).not.toContain("dle-mitte");
    expect(h).not.toContain("dle-mit-pad");
  });
  it("sans original : le lecteur le dit (449) et le pad reste", () => {
    const h = roh({ seiten: [], pad: createElement("p", null, "pad") });
    expect(anker(h, "dokument.leser-ohne-original")).toBe(true);
    expect(anker(h, "dokument.leser-pad")).toBe(true);
  });
});

describe("⑥ la feuille de style et les langues", () => {
  it("le bloc WORTLAUT 513 vit en fin de feuille, après 511, en jetons seulement", () => {
    const a = css.indexOf("WORTLAUT 513, 08.10.2026");
    const e = css.indexOf("/* ---- fin WORTLAUT 513 ---- */");
    expect(a).toBeGreaterThan(css.indexOf("/* ---- fin WORTLAUT 511 ---- */"));
    expect(e).toBeGreaterThan(a);
    const bloc = css.slice(css.indexOf("*/", a) + 2, e);
    expect(bloc).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(bloc).not.toContain("!important");
    expect(bloc).toMatch(/\.dle-mitte\{display:flex;flex-direction:column/);
    expect(bloc).toMatch(/orientation:landscape\)\{\s*\.dle-mitte\{flex-direction:row\}/);
    expect(bloc).toMatch(/\.dka-kpad-fertig\{min-height:var\(--tap\)/);
    expect(bloc).toMatch(/\.dle-strich\{position:absolute/);
  });
  it("les phrases nouvelles existent en cinq langues", () => {
    for (const s of [
      BAUUEBERWACHER_TEXT.keineZone, BAUUEBERWACHER_TEXT.schonUnterschrieben, BAUUEBERWACHER_TEXT.name,
      BAUUEBERWACHER_TEXT.vomBauueberwacher,
      "Das Gerät dem Bauüberwacher geben: er sieht das Blatt in voller Größe und unterschreibt mit dem Finger.",
      "Den Namen antippen, um ihn zu ändern.",
      "Zuerst den Namen des Bauüberwachers eintragen.",
      "Die Unterschrift speichern und das Gerät an den Sakra zurückgeben.",
    ]) for (const l of ["fr", "en", "tr", "pl", "ro"]) expect(ttFor(l, s), l + " : " + s).not.toBe(s);
  });
});
