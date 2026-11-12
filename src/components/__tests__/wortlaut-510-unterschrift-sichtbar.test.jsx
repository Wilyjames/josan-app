// ============================================================
//  WORTLAUT 510 · 08.10.2026 — EN PRODUCTION, LE GESTE DE SIGNATURE DU
//  LEISTUNGSNACHWEIS MANQUAIT SUR L'ÉCRAN DU DOCUMENT.
//
//  « On ne peut tjts pas unterschreiben...regarde a l ecran..ce n est pas
//  possible. Il ya pas d ecran » (le propriétaire, CEO, 08.10.2026, 14 h 56, capture
//  d'un vrai compte Mitarbeiter sur un Tagesnachweis FSG, cinq lignes, le
//  lecteur en « C », aucune A-Nummer dans le plan, interne Nr. vide).
//
//  L'ÉTAT DE LA CAPTURE, REPRODUIT ICI sur le plan de la démo (aucun nom
//  réel) : l'A-Nummer retirée de tout le plan, le Leistungsnachweis dérivé par
//  planFolger (pas semé), la personne de la ligne « C ». LA CAUSE MESURÉE
//  (hypothèse ⑤ du lot) : le FWD et le FSG n'avaient AUCUNE zone pour la
//  personne de la ligne — `zonenVon` rendait papier-1, papier-2, auftraggeber
//  (kunde), vorgesetzter (profil). Ni ① (la Sakra est bien reconnue par
//  « 150 » sur sa ligne), ni ② (A-Nr. et interne Nr. ne sont pas des
//  Pflichtangaben : `offenePflicht` est vide), ni ③ (rien n'exige la
//  libération), ni ⑥ (`nurLesen` est faux pour le compte lui-même).
//
//  CE QUE CE BANC TIENT : la ligne du Mitarbeiter est une zone de l'app,
//  signable par la personne de la ligne et par elle seule ; le bouton est
//  rendu pour elle, et un refus porte son motif ; les champs manquants ne
//  bloquent pas ; la zone de ligne n'entre pas dans le total digital ; le
//  trait se pose sur la case de la ligne du formulaire original.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi } from "vitest";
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
import { neuesDokument, offenePflicht, offeneErgaenzungen, Z_UNTERSCHRIEBEN } from "../../lib/dokument/objekt.js";
import { gabaritFuerDokument } from "../../lib/dokument/gabarite.js";
import {
  zonenVon, zeilenZonen, zeileZoneId, zeileAusZoneId, darfZoneUnterschreiben, unterschriftenStand,
  papierPflichten, unterschreiben, RECHT_ART,
} from "../../lib/dokument/unterschrift.js";
import { unterschriftFeld, zeilenFeld } from "../../lib/dokument/original/unterschriftFelder.js";
import { fassungUeberholt } from "../../lib/dokument/fassungStand.js";
import { einsaetzeDesDokuments, dokumenteZurUnterschrift, ZU_ART } from "../../lib/sakra-mappe.js";
import MaDokument from "../MaDokument.jsx";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const JETZT = "2026-10-08T12:00:00.000Z";
const BILD = "data:image/png;base64,iVBORw0KGgo=";

// ------------------------------------------------------------
//  LE MONDE : le plan de la démo sans aucune A-Nummer, les documents dérivés.
// ------------------------------------------------------------
function welt() {
  const data = demoData();
  for (const w of data.weeks) for (const b of w.blocks || []) for (const D of b.days || []) if (D) { delete D.anr; delete D.interneNr; }
  const dokumente = [];
  for (const g of checklisteGrappen({ weeks: data.weeks })) {
    for (const v of planAbleiten(data, g).ln) {
      dokumente.push(neuesDokument({ id: "dok-510-" + dokumente.length, ...v.entwurf, jetzt: JETZT, erstelltVon: "Disposition" }));
    }
  }
  const zeilen = (d) => Object.values(d.tabellen || {}).flat().filter((r) => r && r.name && r.leer !== true);
  const fsg = dokumente.find((d) => /^LNW-(FWD|FSG)$/.test(d.vorlage) && zeilen(d).some((r) => r.taetigkeit === "C"));
  const infrago = dokumente.find((d) => d.vorlage === "LNW-INFRAGO" && zeilen(d).some((r) => r.taetigkeit === "C"));
  const c = zeilen(fsg).find((r) => r.taetigkeit === "C");
  const ma = (data.stammdaten.mitarbeiter || []).find((m) => String(m.name).toLowerCase() === String(c.name).toLowerCase());
  const person = { name: c.name, maId: ma ? ma.id : null, drole: "mitarbeiter" };
  const andere = zeilen(fsg).find((r) => r.taetigkeit !== "C") || { name: "Niemand Muster" };
  return { data, dokumente, fsg, infrago, person, andere: { name: andere.name, maId: null, drole: "mitarbeiter" } };
}
const W = welt();
const rendre = (props) => renderToStaticMarkup(createElement(
  QueryClientProvider, { client: new QueryClient() }, createElement(MaDokument, props)));

describe("① l'état de la capture : ce que les six hypothèses valent", () => {
  it("le document est dérivé du plan, FWD ou FSG, brouillon, sans A-Nummer, la personne de la ligne en « C »", () => {
    expect(W.fsg).toBeTruthy();
    expect(W.fsg.zustand).toBe("Entwurf");
    expect(W.fsg.anr).toBeNull();
    expect(W.fsg.felder.anr).toBeFalsy();
  });
  it("② A-Nr. et interne Nr. sont listés « zu ergänzen » mais ne sont PAS des Pflichtangaben : rien ne bloque", () => {
    const offen = offeneErgaenzungen(W.fsg);
    expect(offen.some((o) => o.feld === "anr")).toBe(true);
    expect(offen.some((o) => /interneNr$/.test(o.feld))).toBe(true);
    expect(offenePflicht(W.fsg)).toEqual([]);
  });
  it("① la personne est reconnue sur les Schichten (150, abgerechnet als) ; ③ aucune libération n'est exigée ; ⑥ nurLesen est faux", () => {
    const eins = einsaetzeDesDokuments(W.data, W.fsg);
    expect(Array.isArray(eins) && eins.some((e) => String(e.name).toLowerCase() === W.person.name.toLowerCase())).toBe(true);
    expect(fassungUeberholt(W.fsg, W.data.weeks)).toBeNull();
  });
  it("⑤ LA CAUSE : sans la ligne, le gabarit FWD/FSG n'offre aucune zone à la personne de la ligne", () => {
    const G = gabaritFuerDokument(W.fsg);
    const ohne = zonenVon(G);
    expect(ohne.map((z) => z.id)).toEqual(["papier-1", "papier-2", "auftraggeber", "vorgesetzter"]);
    for (const z of ohne) expect(darfZoneUnterschreiben(z, W.person, W.fsg, einsaetzeDesDokuments(W.data, W.fsg))).not.toBeNull();
  });
});

describe("② la ligne du Mitarbeiter est une zone de l'app", () => {
  const G = gabaritFuerDokument(W.fsg);
  const zonen = zonenVon(G, W.fsg);
  const meine = zonen.find((z) => z.recht && z.recht.art === RECHT_ART.ZEILE && z.recht.name === W.person.name);
  it("une zone par ligne non vide, signable (pas papier), nommée par la personne", () => {
    expect(meine).toBeTruthy();
    expect(meine.papier).toBe(false);
    expect(meine.id).toBe(zeileZoneId(meine.zeile.tabelle, meine.zeile.index));
    expect(zeileAusZoneId(meine.id)).toEqual({ tabelle: meine.zeile.tabelle, index: meine.zeile.index });
    expect(meine.label).toContain(W.person.name);
    expect(zeilenZonen(G, W.fsg).length).toBe(Object.values(W.fsg.tabellen).flat().filter((r) => r && r.name && !r.leer).length);
  });
  it("InfraGO n'a pas de colonne de signature par ligne : aucune zone de ligne n'est inventée", () => {
    if (!W.infrago) return;
    expect(zeilenZonen(gabaritFuerDokument(W.infrago), W.infrago)).toEqual([]);
  });
  it("la personne de la ligne peut signer sa ligne (nom, casse indifférente) ; une autre lit un refus nommé", () => {
    const eins = einsaetzeDesDokuments(W.data, W.fsg);
    expect(darfZoneUnterschreiben(meine, { ...W.person, name: W.person.name.toLowerCase() }, W.fsg, eins)).toBeNull();
    const nein = darfZoneUnterschreiben(meine, W.andere, W.fsg, eins);
    expect(nein && nein.code).toBe("nicht_zustaendig");
    expect(nein.personen).toEqual([W.person.name]);
  });
  it("la zone de ligne n'entre pas dans le total digital, mais elle est listée", () => {
    const st = unterschriftenStand(W.fsg, zonen, { papier: papierPflichten(G, W.fsg) });
    expect(st.zonen.some((z) => z.id === meine.id)).toBe(true);
    expect(st.digital.gesamt).toBe(2);
    expect(st.imApp).toBe(2);
  });
  it("le geste signe la ligne, le document ne se fige pas, et l'obligation manuscrite de la ligne est servie", () => {
    const eins = einsaetzeDesDokuments(W.data, W.fsg);
    const r = unterschreiben(W.fsg, zonen, { zone: meine.id, person: W.person, bild: BILD, zeit: JETZT, einsaetze: eins });
    expect(r.refus).toBeUndefined();
    expect(r.vollstaendig).toBe(false);
    expect(r.dokument.zustand).not.toBe(Z_UNTERSCHRIEBEN);
    expect(r.dokument.unterschriften.map((u) => u.zone)).toEqual([meine.id]);
    const vorher = papierPflichten(G, W.fsg).find((p) => p.wer === "mitarbeiter");
    const nachher = papierPflichten(G, r.dokument).find((p) => p.wer === "mitarbeiter");
    expect(vorher.zeilen).toBeGreaterThan(0);
    expect(nachher === undefined || nachher.zeilen === vorher.zeilen - 1).toBe(true);
    // une seconde fois : refusée, en le disant
    const r2 = unterschreiben(r.dokument, zonen, { zone: meine.id, person: W.person, bild: BILD, zeit: JETZT, einsaetze: eins });
    expect(r2.refus && r2.refus.code).toBe("zone_schon_unterschrieben");
  });
  it("le trait se pose sur la case de la ligne du formulaire original, sur la feuille de la table", () => {
    const f = unterschriftFeld(W.fsg.vorlage, meine.id);
    expect(f).toBeTruthy();
    expect(f.seite).toBe(Number(meine.zeile.tabelle.replace("blatt", "")));
    expect(f.x).toBeGreaterThan(700);
    expect(f.w).toBeGreaterThan(0);
    // la ligne suivante est 14 points plus bas
    const g = zeilenFeld("LNW-FSG", zeileZoneId(meine.zeile.tabelle, meine.zeile.index + 1));
    expect(f.y - g.y).toBeCloseTo(14, 6);
    expect(zeilenFeld("LNW-INFRAGO", "zeile:blatt1:0")).toBeNull();
    expect(lies("src/lib/dokument/original/lnw.js")).toContain("zeilenFeld(\"LNW-FWD\", zid)");
  });
});

describe("③ l'écran du document chez le Mitarbeiter", () => {
  it("l'état de la capture : le bouton de signature EST rendu, pour la ligne de la personne", () => {
    const h = rendre({ id: W.fsg.id, dokumente: [W.fsg], data: W.data, person: W.person });
    expect(h).toContain('data-anker="dokument.unterschrift-oeffnen"');
    expect(h).toContain("Unterschrift Mitarbeiter · " + W.person.name);
    expect(h).toContain("In der App unterschreiben");
  });
  it("un autre Mitarbeiter lit le MOTIF sur cette ligne, sans bouton pour elle", () => {
    const h = rendre({ id: W.fsg.id, dokumente: [W.fsg], data: W.data, person: { name: "Niemand Muster", maId: null, drole: "mitarbeiter" } });
    expect(h).not.toContain('data-anker="dokument.unterschrift-oeffnen"');
    expect(h).toContain("Diese Zone unterschreibt nur die Person, die sie auf diesem Dokument betrifft.");
    expect(h).toContain("(" + W.person.name + ")");
  });
  it("une version que le plan a dépassée (452) refuse avec son motif, et ne cache pas la zone", () => {
    // R35 · 27.10.2026 (Inhaber) : seul un CONTENU changé dépasse la version — l'horaire change ici ;
    // un plan seulement ré-enregistré (même contenu) ne bloque plus (banc r35-ln-signatur-inhalt).
    const data2 = demoData();
    for (const w of data2.weeks) for (const b of w.blocks || []) for (const D of b.days || []) if (D) { delete D.anr; delete D.interneNr; if (D.uhrzeit) { D.stand = { am: "2026-10-08T13:00:00.000Z", von: "Dispo" }; D.uhrzeit = "05:00-13:00"; } }
    const nurGespeichert = demoData();
    for (const w of nurGespeichert.weeks) for (const b of w.blocks || []) for (const D of b.days || []) if (D) { delete D.anr; delete D.interneNr; if (D.uhrzeit) D.stand = { am: "2026-10-08T13:00:00.000Z", von: "Dispo" }; }
    expect(rendre({ id: W.fsg.id, dokumente: [W.fsg], data: nurGespeichert, person: W.person })).toContain('data-anker="dokument.unterschrift-oeffnen"');
    const h = rendre({ id: W.fsg.id, dokumente: [W.fsg], data: data2, person: W.person });
    expect(h).not.toContain('data-anker="dokument.unterschrift-oeffnen"');
    expect(h).toContain("Der Wochenplan wurde nach dieser Fassung geändert.");
    expect(h).toContain("Unterschrift Mitarbeiter · " + W.person.name);
  });
  it("la vue empruntée (nurLesen) n'offre rien", () => {
    const h = rendre({ id: W.fsg.id, dokumente: [W.fsg], data: W.data, person: W.person, nurLesen: true });
    expect(h).not.toContain('data-anker="dokument.unterschrift-oeffnen"');
  });
  it("la Mappe « Zur Unterschrift » compte la ligne comme une zone à signer", () => {
    const r = dokumenteZurUnterschrift(W.data, [W.fsg], W.person);
    const z = r.liste.find((x) => x.id === W.fsg.id);
    expect(z).toBeTruthy();
    expect(z.art).toBe(ZU_ART.UNTERSCHREIBEN);
  });
  it("le geste « In der App unterschreiben » est câblé avec son motif sous le bouton ; depuis 513 il vit en tête de l'écran (dokument.unterschrift-leiste), AVANT l'aperçu du PDF", () => {
    const src = lies("src/modules/dateien/components/DokumentAnsicht.jsx");
    expect(src).toContain('data-anker="dokument.pdf-ansicht.unterschreiben"');
    expect(src).toContain('data-anker="dokument.pdf-ansicht.unterschreiben-grund"');
    const leiste = src.indexOf('data-anker="dokument.unterschrift-leiste"');
    const lesen = src.indexOf('data-anker="dokument.pdf-ansicht.lesen"');
    const unter = src.indexOf('data-anker="dokument.pdf-ansicht.unterschreiben"');
    expect(leiste).toBeGreaterThan(0);
    expect(unter).toBeGreaterThan(leiste);
    expect(unter).toBeLessThan(lesen);
    expect(src).toContain("zonenVon(G, d)");
  });
  });
