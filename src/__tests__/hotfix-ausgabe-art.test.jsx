// ============================================================
//  HOTFIX ausgabe-art (Inhaber 13.11.2026) — « quand on clique sur
//  Ausgeben, le système doit nous proposer les 2 types possibles
//  d'Ausgabe » : EN MAIN PROPRE, ou DÉPOSÉ à un endroit AVEC PHOTO.
//
//  Écran : Material › je Baustelle › Ausgabe-Liste (MaterialBaustellen),
//  bouton « ↗ Ausgeben » par ligne. Avant : la sortie partait tout de suite,
//  toujours « direkt », sans choix ni photo.
//
//  ① l'interrupteur `material:ausgabe_ablage_foto` est AUS par défaut ;
//  ② le choix rend les deux options (statique, les deux étapes) ;
//  ③ les champs d'une sortie « abgelegt » : depot + lieu + photo ;
//  ④ la porte (`bewegungBuchen`) écrit uebergabe / ablageOrt / photo et
//     refuse « abgelegt » sans lieu ni photo ; « persoenlich » = direkt ;
//     sans le champ, la ligne reste celle d'aujourd'hui ;
//  ⑤ le plan de la Sammel-Ausgabe porte les champs ;
//  ⑥ l'écran : AUS → bucht wie heute ; EIN → ouvre le choix ; le Verlauf
//     montre le lieu.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../lib/storage.js";
import { _readFromFuerBank } from "../data/backendFlag.js";
import { materialRepository as R } from "../modules/material/repository.js";
import { sammelAusgabePlan } from "../modules/material/baustellenSicht.js";
import { _resetDemo as resetNotifications } from "../modules/notifications/repository.js";
import {
  AUSGABE_ABLAGE_FOTO_SCHALTER, ausgabeAblageFotoAn, UEBERGABE, uebergabeFelder, ablageFehler, uebergabeWort,
} from "../modules/material/ausgabeArt.js";
import AusgabeArtWahl from "../modules/material/components/AusgabeArtWahl.jsx";
import { materialDokumentVerlauf } from "../modules/material/logic.js";
import { REFONTE_MATERIAL_CSS } from "../styles/refonte/material.js";

const QUELLE = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
  _readFromFuerBank({});
});
afterEach(() => _readFromFuerBank({}));

describe("① interrupteur", () => {
  it("nom exact, AUS par défaut, EIN seulement sur « an »", () => {
    expect(AUSGABE_ABLAGE_FOTO_SCHALTER).toBe("material:ausgabe_ablage_foto");
    expect(ausgabeAblageFotoAn()).toBe(false);
    _readFromFuerBank({ "material:ausgabe_ablage_foto": "an" });
    expect(ausgabeAblageFotoAn()).toBe(true);
    _readFromFuerBank({ "material:ausgabe_ablage_foto": "aus" });
    expect(ausgabeAblageFotoAn()).toBe(false);
  });
  it("une fiche docs/schalter existe", () => {
    const f = QUELLE("../../docs/schalter/material-ausgabe-ablage-foto.md");
    expect(f).toContain("material:ausgabe_ablage_foto");
    expect(f).toMatch(/Retour/);
  });
});

describe("② le choix en deux options", () => {
  const props = { artikelName: "Leitkegel", menge: 4, einheit: "Stück", onPersoenlich() {}, onAbgelegt() {},
    onOrt() {}, onFoto() {}, onBuchen() {}, onZurueck() {}, onAbbrechen() {} };
  it("étape « wahl » : Persönlich übergeben ET An einem Ort abgelegt (mit Foto)", () => {
    const h = renderToStaticMarkup(createElement(AusgabeArtWahl, { ...props, stufe: "wahl" }));
    expect(h).toContain('data-anker="material-ausgabe-art"');
    expect(h).toContain("Persönlich übergeben");
    expect(h).toContain("An einem Ort abgelegt (mit Foto)");
    expect(h).toContain('data-anker="material-ausgabe-persoenlich"');
    expect(h).toContain('data-anker="material-ausgabe-abgelegt"');
    expect(h).toContain("Leitkegel");
  });
  it("étape « abgelegt » : lieu, photo (caméra/fichier), bouton fermé sans les deux", () => {
    const h = renderToStaticMarkup(createElement(AusgabeArtWahl, { ...props, stufe: "abgelegt", ort: "", fehler: "Ablageort fehlt" }));
    expect(h).toContain("Ablageort");
    expect(h).toMatch(/type="file"[^>]*accept="image\/\*"/);
    expect(h).toContain('capture="environment"');
    expect(h).toMatch(/data-anker="material-ausgabe-ablage-buchen"[^>]*disabled=""/);
    const ok = renderToStaticMarkup(createElement(AusgabeArtWahl, { ...props, stufe: "abgelegt", ort: "Container", fotoName: "a.jpg", fehler: null }));
    expect(ok).not.toMatch(/data-anker="material-ausgabe-ablage-buchen"[^>]*disabled=""/);
    expect(ok).toContain("a.jpg");
    expect(ok.split("a.jpg").length - 1).toBe(1);
    expect(ok).toMatch(/<label class="btn-ghost"[^>]*white-space:nowrap[^>]*>📷/);
    expect(ok).toMatch(/type="file"[^>]*style="position:absolute;inset:0;opacity:0/);
    expect(ok).not.toMatch(/placeholder="z\. B\. Container, Baustelle, Fahrzeug"/);
  });
});

describe("③ champs et contrôles purs", () => {
  it("persoenlich = direkt ; abgelegt = depot + lieu + photo", () => {
    expect(UEBERGABE).toEqual({ PERSOENLICH: "persoenlich", ABGELEGT: "abgelegt" });
    expect(uebergabeFelder("persoenlich")).toEqual({ uebergabe: "persoenlich", uebergabeArt: "direkt" });
    expect(uebergabeFelder("abgelegt", { ort: "  Container 3 ", fotoId: "f1", fotoName: "c.jpg" }))
      .toEqual({ uebergabe: "abgelegt", uebergabeArt: "depot", ablageOrt: "Container 3", fotoId: "f1", fotoName: "c.jpg" });
  });
  it("abgelegt : lieu, photo et destinataire connu sont obligatoires", () => {
    expect(ablageFehler({ ort: "", foto: {}, empfaengerId: "m1" })).toMatch(/Ablageort/);
    expect(ablageFehler({ ort: "Container", foto: null, empfaengerId: "m1" })).toMatch(/Foto/);
    expect(ablageFehler({ ort: "Container", foto: {}, empfaengerId: null })).toMatch(/Empfänger/);
    expect(ablageFehler({ ort: "Container", foto: {}, empfaengerId: "m1" })).toBe(null);
  });
  it("le mot du Verlauf", () => {
    expect(uebergabeWort({ uebergabe: "abgelegt", ablageOrt: "Fahrzeug" })).toBe("📍 Abgelegt: Fahrzeug");
    expect(uebergabeWort({ uebergabe: "persoenlich" })).toBe("🤝 Persönlich übergeben");
    expect(uebergabeWort({ typ: "ausgabe" })).toBe(null);
  });
});

describe("④ la porte bewegungBuchen", () => {
  const artikel = () => R.inventarSpeichern({ rolle: "material", name: "Leitkegel", kategorie: "absperrung", bestand: 20, mindest: 0, preis: 1 });
  const basis = (id) => ({ artikelId: id, typ: "ausgabe", baustelle: "Speyer", menge: 2, wer: "Lager", empfaenger: "Timon", empfaengerId: "m1" });
  it("abgelegt : depot, lieu et photo écrits ; le stock baisse comme aujourd'hui", async () => {
    const a = await artikel();
    const b = await R.bewegungBuchen({ ...basis(a.id), ...uebergabeFelder("abgelegt", { ort: "Container", fotoId: "f1", fotoName: "c.jpg" }) });
    expect(b).toMatchObject({ uebergabe: "abgelegt", uebergabeArt: "depot", ablageOrt: "Container", fotoId: "f1", fotoName: "c.jpg", menge: 2 });
    const u = await R.uebersicht();
    expect(u.bewegungen.find((x) => x.id === b.id).ablageOrt).toBe("Container");
  });
  it("abgelegt sans lieu ou sans photo : refusé", async () => {
    const a = await artikel();
    await expect(R.bewegungBuchen({ ...basis(a.id), uebergabe: "abgelegt", fotoId: "f1" })).rejects.toThrow(/Ablageort/);
    await expect(R.bewegungBuchen({ ...basis(a.id), uebergabe: "abgelegt", ablageOrt: "Container" })).rejects.toThrow(/Foto/);
    await expect(R.bewegungBuchen({ ...basis(a.id), uebergabe: "irgendwie" })).rejects.toThrow(/Übergabe/);
  });
  it("persoenlich : direkt ; sans le champ : la ligne d'aujourd'hui, sans clé neuve", async () => {
    const a = await artikel();
    const p = await R.bewegungBuchen({ ...basis(a.id), ...uebergabeFelder("persoenlich") });
    expect(p).toMatchObject({ uebergabe: "persoenlich", uebergabeArt: "direkt" });
    expect(p.ablageOrt).toBeUndefined();
    const h = await R.bewegungBuchen({ ...basis(a.id), menge: 3 });
    expect(h.uebergabeArt).toBe("direkt");
    expect("uebergabe" in h).toBe(false);
    expect("ablageOrt" in h).toBe(false);
  });
  it("la quantité reste contrôlée", async () => {
    const a = await artikel();
    await expect(R.bewegungBuchen({ ...basis(a.id), menge: 99, ...uebergabeFelder("abgelegt", { ort: "C", fotoId: "f", fotoName: "x" }) }))
      .rejects.toThrow(/nicht im Lager/);
  });
});

describe("⑤ le plan de la Sammel-Ausgabe", () => {
  it("porte les champs donnés, et rien sans eux", () => {
    const mit = sammelAusgabePlan("Speyer", [{ artikelId: "a", menge: 1 }], { wer: "L", empfaenger: "T",
      uebergabe: uebergabeFelder("abgelegt", { ort: "Fahrzeug", fotoId: "f", fotoName: "x.jpg" }) });
    expect(mit.buchungen[0].daten).toMatchObject({ uebergabe: "abgelegt", uebergabeArt: "depot", ablageOrt: "Fahrzeug", fotoId: "f" });
    const ohne = sammelAusgabePlan("Speyer", [{ artikelId: "a", menge: 1 }], { wer: "L", empfaenger: "T" });
    expect("uebergabe" in ohne.buchungen[0].daten).toBe(false);
  });
});

describe("⑥ l'écran et le Verlauf (câblage)", () => {
  const src = QUELLE("../modules/material/components/MaterialBaustellen.jsx");
  it("le bouton Ausgeben passe par le choix quand l'interrupteur est EIN, sinon bucht wie heute", () => {
    expect(src).toMatch(/import AusgabeArtWahl from "\.\/AusgabeArtWahl\.jsx"/);
    expect(src).toMatch(/data-anker="material-artikel-ausgeben"[\s\S]{0,400}onClick=\{\(\) => ausgabeKlick\(bs, z\)\}/);
    expect(src).toMatch(/const ausgabeKlick = \(bs, z, fo = null\) => \(ausgabeAblageFotoAn\(\) \? artWahlOeffnen\(bs, z, fo\) : ausgabeArtikel\(bs, z, null, null, fo\)\);/);   // 25.12 : `fo`, la conséquence montrée avant le geste ; sans elle null, comme hier
    expect(src).toMatch(/prepFile\(/);
    expect(src).toMatch(/saveFile\(/);
  });
  it("390 (nav37b …db0w) : le bloc se met en vue par le haut ; les cellules du Journal en cartes ont une marge intérieure (Material seulement)", () => {
    expect(src).toMatch(/material-ausgabe-art"\]'\); el && el\.scrollIntoView\(\{ behavior: "smooth", block: "start" \}\)/);
    const m = REFONTE_MATERIAL_CSS.indexOf("@media screen and (max-width:620px){");
    // le Journal est <div class="table-scroll tbl-karten mv-journal-wrap"><table class="tbl mv-journal"> : tbl-karten est sur l'ENVELOPPE
    const v = QUELLE("../modules/material/components/MaterialVerfolgung.jsx");
    expect(v).toMatch(/className="table-scroll tbl-karten mv-journal-wrap"[^>]*><table className="tbl mv-journal">/);
    const regel = ".shell .mat-verf .tbl-karten>.tbl.mv-journal tbody td";
    expect(REFONTE_MATERIAL_CSS.indexOf(regel)).toBeGreaterThan(m);
    expect(REFONTE_MATERIAL_CSS).toMatch(/\.shell \.mat-verf \.tbl-karten>\.tbl\.mv-journal tbody td[^{]*\{padding-left:10px;padding-right:10px\}/);
  });
  it("390 (nav37b …g5ux 1) : formulaire ouvert → la liste des Baustellen ne défile plus dans une boîte (.kf-liste.ganz) ; fermée : comme avant", () => {
    expect(src).toMatch(/className=\{"kf-liste" \+ \(modus \? " ganz" : ""\)\}/);
  });
  it("le Journal montre la manière et le lieu", () => {
    const v = QUELLE("../modules/material/components/MaterialVerfolgung.jsx");
    expect(v).toMatch(/uebergabeWort\(b\)/);
  });
  it("le MATERIAL-VERLAUF montre la manière et le lieu dans la colonne « Aktion » (visible à 390) ; une ligne d'avant ne change pas (nav37 13.11, …v76m 1 et …eqa0 1)", () => {
    const zeilen = materialDokumentVerlauf([], { inventar: [{ id: "a", name: "Gitter" }], bewegungen: [
      { id: "b1", artikelId: "a", typ: "ausgabe", menge: 2, baustelle: "S", empfaenger: "T", uebergabe: "abgelegt", uebergabeArt: "depot", ablageOrt: "Container 3", fotoId: "f", ts: "2026-11-13T10:00:00.000Z" },
      { id: "b2", artikelId: "a", typ: "ausgabe", menge: 1, baustelle: "S", empfaenger: "T", uebergabe: "persoenlich", uebergabeArt: "direkt", ts: "2026-11-13T09:00:00.000Z" },
      { id: "b3", artikelId: "a", typ: "ausgabe", menge: 1, baustelle: "S", empfaenger: "T", uebergabeArt: "direkt", ts: "2026-11-13T08:00:00.000Z" }] });
    const je = Object.fromEntries(zeilen.filter((z) => z.quelle !== "planung").map((z) => [z.id, z]));
    expect(je.b1.aktion).toBe("Ausgabe · 📍 Abgelegt: Container 3");
    expect(je.b2.aktion).toBe("Ausgabe · 🤝 Persönlich übergeben");
    expect(je.b3.aktion).toBe("Ausgabe");
    expect([je.b1.dokumentation, je.b2.dokumentation, je.b3.dokumentation]).toEqual([null, null, null]);
  });
});
