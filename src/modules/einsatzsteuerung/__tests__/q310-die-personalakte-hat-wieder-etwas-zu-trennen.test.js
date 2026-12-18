// ------------------------------------------------------------
//  CLAUSE 310, DECISION Q-310 (Personalakte) — LA MIGRATION A DE NOUVEAU
//  QUELQUE CHOSE A DEPLACER.
//
//  Depuis le n°403 aucune porte d ecran n ecrit l ancien format : la
//  migration `personalakteTrennen` rendait `{ verschoben: 0 }` partout, et la
//  fonction « Personalakte trennen » n avait aucun temoin (PLAN-42 fiche 42).
//  Decision de Proprietaire : une semence P- (saat.js, 6 bis ; panneau `?saat=1`)
//  depose UNE piece a l ancien format pour une personne d essai, la migration
//  la deplace, la purge la retire. L application ne change pas.
//
//  DEUX ETAGES (memoire « bancs a deux etages »).
//   UNIT  : la piece semee, ses marques P-, ce qu elle porte et ne porte pas.
//   KETTE : le VRAI voisin, `verwaltungRepository.personalakteTrennen`, sur le
//           magasin en memoire (DEMO) : semer, migrer, relire les deux cles et
//           la trace du Verlauf, purger, relire ; et le panneau qui cable
//           les deux gestes.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import {
  SAAT_AKTE, SAAT_VERWALTUNG_KEY, SAAT_PERSONALAKTE_KEY, saatAkteDokument, istSaatAkteId, istSaat,
  personalakteSaen, personalaktePurgieren,
} from "../saat.js";
import { verwaltungRepository, VERWALTUNG_KEY, PERSONALAKTE_KEY } from "../../verwaltung/repository.js";

const PANEL = readFileSync(new URL("../components/SaatPanel.jsx", import.meta.url), "utf8");
const REPO = readFileSync(new URL("../../verwaltung/repository.js", import.meta.url), "utf8");

/** Un registre de la maison, avec une piece reelle qui ne doit pas bouger. */
const WELT = () => ({
  dokumentTypen: [], schulungen: [], kostenPositionen: [], urlaubKonto: {}, maFunktionen: {}, psaArtikel: [], psaBestellungen: [],
  medizinischZugriffe: [],
  maDokumente: [{ id: "d-welt", mitarbeiterId: "m01", typId: "t1", ausgestelltAm: "2026-01-01", ablaufAm: "2027-01-01", deletedAt: null }],
});
const eventlog = () => [...(MEM["state:eventlog"] || []), ...(MEM["state:eventlog_archiv"] || [])];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("UNIT — la piece semee", () => {
  it("tout ce qu elle nomme porte le prefixe : ids p-saat-akte…, nom de fichier et note « P- »", () => {
    const d = saatAkteDokument(new Date("2026-10-01T10:00:00Z"));
    expect(istSaatAkteId(d.id)).toBe(true);
    expect(istSaatAkteId(d.mitarbeiterId)).toBe(true);
    expect(istSaatAkteId(d.typId)).toBe(true);
    expect(istSaat(d.fname)).toBe(true);
    expect(istSaat(d.notiz)).toBe(true);
    expect(istSaat(SAAT_AKTE.person)).toBe(true);
    expect(istSaatAkteId("d-welt")).toBe(false);
    expect(istSaatAkteId("p-saat-alpha")).toBe(false);
  });

  it("elle est a l ANCIEN format (part sensible dans la ligne) sans binaire a chercher", () => {
    const d = saatAkteDokument();
    expect(d.fname).toBeTruthy();
    expect(d.notiz).toBeTruthy();
    expect(d.dateiId, "aucun dateiId : aucun controle d integrite ne cherche un fichier absent").toBeUndefined();
    expect(d.deletedAt).toBeNull();
  });

  it("les cles sont celles du depot Verwaltung, nommees une fois", () => {
    expect(SAAT_VERWALTUNG_KEY).toBe(VERWALTUNG_KEY);
    expect(SAAT_PERSONALAKTE_KEY).toBe(PERSONALAKTE_KEY);
  });

  it("la migration range exactement ce que la piece porte de sensible (SENSIBEL du depot)", () => {
    expect(REPO).toMatch(/const SENSIBEL = \["dateiId", "fname", "notiz"\];/);
  });
});

describe("KETTE — semer, migrer par le vrai depot, purger", () => {
  it("① semer ajoute UNE piece a l ancien format, et rien d autre ne bouge", async () => {
    await sSet(VERWALTUNG_KEY, WELT());
    expect(await personalakteSaen()).toEqual({ gesaet: true });
    const V = MEM[VERWALTUNG_KEY];
    expect(V.maDokumente).toHaveLength(2);
    expect(V.maDokumente[0]).toEqual(WELT().maDokumente[0]);
    const p = V.maDokumente.find((d) => d.id === SAAT_AKTE.dokId);
    expect(p.fname).toBe(SAAT_AKTE.fname);
    expect(p.notiz).toBe(SAAT_AKTE.notiz);
  });

  it("② la migration du depot deplace la piece : verschoben 1, part sensible dans la Personalakte, ligne nettoyee, trace au Verlauf", async () => {
    await sSet(VERWALTUNG_KEY, WELT());
    await personalakteSaen();
    const vor = eventlog().filter((e) => e && e.aktion === "personalakte_getrennt").length;
    const r = await verwaltungRepository.personalakteTrennen();
    expect(r).toEqual({ verschoben: 1 });
    const V = MEM[VERWALTUNG_KEY], A = MEM[PERSONALAKTE_KEY];
    const p = V.maDokumente.find((d) => d.id === SAAT_AKTE.dokId);
    expect(p.fname, "la cle ouverte ne porte plus le nom du fichier").toBeUndefined();
    expect(p.notiz).toBeUndefined();
    expect(A.dokumente[SAAT_AKTE.dokId]).toEqual({ fname: SAAT_AKTE.fname, notiz: SAAT_AKTE.notiz });
    expect(V.maDokumente.find((d) => d.id === "d-welt")).toEqual(WELT().maDokumente[0]);
    const spur = eventlog().filter((e) => e && e.aktion === "personalakte_getrennt");
    expect(spur.length, "la migration se dit au Verlauf").toBe(vor + 1);
    expect(spur[spur.length - 1].details).toEqual({ dokumente: 1, medizinischZugriffe: 0 });
    // et elle est idempotente : un second montage n a plus rien a deplacer
    expect(await verwaltungRepository.personalakteTrennen()).toEqual({ verschoben: 0 });
  });

  it("③ semer apres une migration non purgee est refuse (pas de seconde trace), et sur un registre illisible aussi", async () => {
    await sSet(VERWALTUNG_KEY, WELT());
    await personalakteSaen();
    await verwaltungRepository.personalakteTrennen();
    const r = await personalakteSaen();
    expect(r.gesaet).toBe(false);
    expect(r.schon).toBe(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    const leer = await personalakteSaen();
    expect(leer.gesaet).toBe(false);
    expect(MEM[VERWALTUNG_KEY], "rien n est ecrit sur un registre qui ne se relit pas").toBeUndefined();
  });

  it("④ la purge retire la piece des DEUX cles, et seulement elle ; une seconde purge ne trouve rien", async () => {
    await sSet(VERWALTUNG_KEY, WELT());
    await sSet(PERSONALAKTE_KEY, { dokumente: { "d-welt": { fname: "welt.pdf" } }, medizinischZugriffe: [] });
    await personalakteSaen();
    await verwaltungRepository.personalakteTrennen();
    expect(await personalaktePurgieren()).toEqual({ verwaltung: 1, personalakte: 1 });
    expect(MEM[VERWALTUNG_KEY].maDokumente.map((d) => d.id)).toEqual(["d-welt"]);
    expect(MEM[PERSONALAKTE_KEY].dokumente).toEqual({ "d-welt": { fname: "welt.pdf" } });
    expect(await personalaktePurgieren()).toEqual({ verwaltung: 0, personalakte: 0 });
    // et apres la purge, on peut semer de nouveau
    expect(await personalakteSaen()).toEqual({ gesaet: true });
  });

  it("⑤ purger AVANT la migration retire la piece encore a l ancien format", async () => {
    await sSet(VERWALTUNG_KEY, WELT());
    await personalakteSaen();
    expect(await personalaktePurgieren()).toEqual({ verwaltung: 1, personalakte: 0 });
    expect(await verwaltungRepository.personalakteTrennen()).toEqual({ verschoben: 0 });
  });

  it("⑥ le panneau `?saat=1` cable les deux gestes : un bouton qui seme, et Purgieren qui purge aussi la Personalakte", () => {
    expect(PANEL).toContain("SAAT_AKTE, personalakteSaen, personalaktePurgieren,");
    expect(PANEL).toMatch(/onClick=\{akteSaen\}/);
    expect(PANEL).toMatch(/const r = await personalakteSaen\(\);/);
    const purge = PANEL.slice(PANEL.indexOf("async function purgieren()"), PANEL.indexOf("async function aktePurgieren()"));
    expect(purge.length).toBeGreaterThan(100);
    expect(purge, "la grande purge retire aussi la piece Personalakte").toContain("await personalaktePurgieren()");
    // la premiere boite du fichier reste celle de la grande purge (banc A1-30)
    expect(PANEL.indexOf("await frage({")).toBeGreaterThan(PANEL.indexOf("async function purgieren()"));
    expect(PANEL.indexOf("await frage({")).toBeLessThan(PANEL.indexOf("async function aktePurgieren()"));
  });

  it("⑧ la recette master-personalakte-trennen seme par le panneau, mesure, puis purge SON objet ; ses libelles et motifs sont ceux du panneau et de saat.js", () => {
    const M4 = readFileSync(new URL("../../../../scripts/v10/schirm/proben/be/master-4.mjs", import.meta.url), "utf8");
    const SAAT = readFileSync(new URL("../saat.js", import.meta.url), "utf8");
    expect(PANEL).toContain('"Personalakte säen (P-)"');
    expect(PANEL).toContain('"Personalakte purgieren (P-)"');
    expect(M4).toContain('saatPanelKlick(page, o, "Personalakte säen")');
    expect(M4).toContain('saatPanelKlick(page, o, "Personalakte purgieren", { bestaetigen: true })');
    // le compte rendu que la recette reconnait est celui que le panneau ecrit
    expect(PANEL).toContain("sagen(`Personalakte ${SAAT_AKTE.person} : 1 Dokument im alten Format (${SAAT_AKTE.fname})`);");
    expect(PANEL).toContain("sagen(`Personalakte purgiert: ${r.verwaltung} aus Verwaltung, ${r.personalakte} aus der Personalakte`);");
    expect(M4).toMatch(/\/\^Personalakte \.\* : 1 Dokument im alten Format\//);
    expect(M4).toMatch(/\/\^Personalakte purgiert:\//);
    expect(SAAT).toContain("Das Saat-Dokument liegt schon in state:verwaltung");   // SPRACHE 1218 : le motif dit en allemand
    expect(M4).toMatch(/\/schon in state:verwaltung\//);
    // ordre : semer, mesurer, purger
    const anker = M4.slice(M4.indexOf('"master-personalakte-trennen": async'));
    const i1 = anker.indexOf("akteSaatPosieren(page, o)"), i2 = anker.indexOf("personalakteMessen(page, o, saat)"), i3 = anker.indexOf("akteSaatRaeumen(page, o)");
    expect(i1).toBeGreaterThan(0);
    expect(i2).toBeGreaterThan(i1);
    expect(i3).toBeGreaterThan(i2);
  });

  it("⑦ l ecran Verwaltung lance la migration a son montage (le declencheur existe)", () => {
    const JSX = readFileSync(new URL("../../verwaltung/components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    // H3 (06.11.2026) : le déclencheur reste ; son résultat est lu (un abandon pour lecture pas sûre se dit, montageMeldung.js).
    expect(JSX).toContain("vw.personalakteTrennen && vw.personalakteTrennen().then(montageMelden(toast, tt), () => {});");
  });
});
