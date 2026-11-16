// ============================================================
//  n°471 — LA SIGNATURE DU CONTRÔLE D'UN DOCUMENT NOMMAIT UN PRÉNOM, UNE
//  ADRESSE DE CONNEXION, OU UN RÔLE. JAMAIS UNE PERSONNE ENTIÈRE.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°67 du 11.09.2026 : « ✓ GEPRÜFT · P-ROLLE-VERWALTUNG@JOSAN-TEST.INVALID ·
//  30.09.2026, 17:00 »).
//
//  CE QUI SE PASSAIT. Le Bloc 9 de la mission 48 demande « personne ayant
//  vérifié ; date de vérification ». L'écran prenait les deux à
//  `verlaufAkteur().name`, qui est le PRÉNOM de la session (`dispoVorname`,
//  fait pour « Guten Morgen »), sinon l'adresse du compte, et finissait sur
//
//      akteur: (verlaufAkteur() && verlaufAkteur().name) || "Verwaltung"
//
//  c'est-à-dire un RÔLE. Trois ennuis, du plus grave au plus léger : un rôle
//  ne signe rien (deux personnes de la Verwaltung signent alors pareil) ; un
//  prénom seul ne distingue pas deux homonymes ; une adresse de connexion
//  n'est pas un nom. Et quand rien n'était écrit, la DATE du contrôle partait
//  avec le nom : l'écran ne montrait plus d'heure du tout.
//
//  LE CORRECTIF suit la décision déjà prise par la maison pour la signature
//  de la Dispo (Wortlaut 260, 30.09.2026 : « une signature nomme une personne
//  ou rien »). L'hôte bâtit le signataire avec `unterzeichnerName` — le nom
//  ENTIER du profil Dispo, sinon l'adresse du compte — et le passe en
//  `unterzeichner`, exactement comme il le fait déjà pour PhaseCTor. Aucun
//  repli sur un rôle : sans nom, le contrôle reste non signé, le journal garde
//  l'acteur de session (`logEreignis` le reprend tout seul) et l'écran écrit
//  « ohne Namen » à côté de la date, qui elle ne bouge plus.
//
//  Ce que ce correctif NE touche pas : le Verlauf. Son acteur reste le prénom,
//  c'est son métier et Wortlaut 260 l'a laissé tel quel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { verwaltungRepository as V, VERWALTUNG_KEY } from "../modules/verwaltung/repository.js";
import { setVerlaufAkteur, verlaufListe } from "../lib/verlauf.js";
import { unterzeichnerName, dispoVorname } from "../lib/roles.js";

const RACINE = join(import.meta.dirname, "..", "..");
const lis = (p) => readFileSync(join(RACINE, p), "utf8");

/** Un type et un document à contrôler, par les portes de la maison. */
const dokumentLegen = async () => {
  const typ = await V.dokumentTypSpeichern({ name: "Führerschein n471", kategorie: "sonstiges", pflicht: false });
  const S = await sGet(VERWALTUNG_KEY, {});
  const typId = (typ && typ.id) || (S.dokumentTypen || []).find((t) => t.name === "Führerschein n471").id;
  const dok = await V.dokumentSpeichern({ mitarbeiterId: "m01", typId, ausgestelltAm: "2026-01-02" });
  return dok.id;
};
const dokLesen = async (id) => ((await sGet(VERWALTUNG_KEY, {})).maDokumente || []).find((d) => d.id === id);

describe("n°471 · le contrôle d'un document porte un nom entier, ou aucun", () => {
  beforeEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur(null); });

  it("① le nom entier du profil signe, et c'est celui que la porte garde", async () => {
    const profile = { "egon.muster@beispiel.test": { name: "Egon Muster" } };
    const signataire = unterzeichnerName("Egon.Muster@beispiel.test", profile);
    expect(signataire).toBe("Egon Muster");
    expect(dispoVorname("egon.muster@beispiel.test", profile), "le prénom du Verlauf, inchangé").toBe("Egon");
    const id = await dokumentLegen();
    await V.dokumentPruefen({ id, status: "geprueft", akteur: signataire });
    const d = await dokLesen(id);
    expect(d.pruefung.status).toBe("geprueft");
    expect(d.pruefung.wer, "la signature nomme la personne entière").toBe("Egon Muster");
    expect(d.pruefung.am, "et la date du contrôle est écrite").toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("② sans nom, le contrôle reste NON SIGNÉ : aucun rôle ne prend la place", async () => {
    const id = await dokumentLegen();
    await V.dokumentPruefen({ id, status: "geprueft", akteur: null });
    const d = await dokLesen(id);
    expect(d.pruefung.wer, "rien plutôt qu'un rôle").toBe(null);
    expect(d.pruefung.am, "la date, elle, reste").toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("③ le journal ne perd rien : l'acteur de session signe la trace", async () => {
    setVerlaufAkteur({ name: "Egon", rolle: "verwaltung", drole: "verwaltung" });
    const id = await dokumentLegen();
    await V.dokumentPruefen({ id, status: "unklar", akteur: null, notiz: "Seite 2 fehlt" });
    const log = await verlaufListe();
    const e = log.find((x) => x.aktion === "dokument_unklar");
    expect(e, "la trace existe").toBeTruthy();
    expect(e.akteur, "le journal garde l'acteur de session, lui").toBe("Egon");
    expect(e.grund).toBe("Seite 2 fehlt");
  });

  it("④ l'écran ne signe plus avec un rôle, et la date ne part plus avec le nom", () => {
    const jsx = lis("src/modules/verwaltung/components/VerwaltungBereich.jsx");
    expect(jsx, "le repli sur un rôle est parti")
      .not.toContain('akteur: (verlaufAkteur() && verlaufAkteur().name) || "Verwaltung", notiz });');
    expect(jsx).toContain("akteur: clean(unterzeichner) || null, notiz, maName: (ma && ma.name) || null });");   // AV-22 (VW-02, t41, 15.11.2026) : l'écran passe aussi le nom du MA de la pièce ; le signataire reste l'acteur.
    expect(jsx, "la date se montre même sans nom")
      .toContain('d.pruefung && d.pruefung.am');
    expect(jsx).toContain('${d.pruefung.wer || tt("ohne Namen")}');
    // La prop descend jusqu'au geste : hôte → DokumenteTab → MaDokumente.
    expect(jsx).toContain("unterzeichner={unterzeichner} weeks={weeks}");
    expect(jsx).toContain("akteur={akteur} unterzeichner={unterzeichner} rolle={rolle}");
  });

  it("⑤ l'hôte bâtit le signataire avec la MÊME lecture que la signature de la Dispo", () => {
    const app = lis("src/legacy/App.jsx");
    const i = app.indexOf("<VerwaltungBereich ");
    expect(i, "VerwaltungBereich est monté dans App.jsx").toBeGreaterThan(0);
    const montage = app.slice(i, app.indexOf("/>", i));
    expect(montage).toContain("unterzeichner={unterzeichnerName(props.account?.email,props.dispoProfiles)}");
    // Wortlaut 260 : la ligne de l'acteur de session garde le prénom.
    expect(app).toContain("setVerlaufAkteur({name:dispoVorname(account?.email,dispoProfiles)||dispoName(account?.email,dispoProfiles,null)");
  });
});
