// ============================================================
//  03.09.2026 · R07 · BATTERIE V10 — A7 (LA PANNE) et A8 (LES SIX LANGUES)
//
//  A7 (dossier III) : « Le depot interrompu ; le controle pendant un 401 ;
//  rien ne se valide tout seul au retour. »
//  A8 : « Les motifs de blocage dans les six langues (le n334 a ete
//  retraduit : le garder), les noms de types, l'echeancier. »
//
//  La panne se joue pour de vrai : l'ecriture du magasin est coupee au
//  milieu du geste (`sSet` rejette, comme un 401 ou un reseau tombe), et on
//  relit ENSUITE l'etat par la porte de lecture. La question n'est pas
//  « est-ce que ca casse » — c'est « qu'est-ce qui reste ecrit, et est-ce
//  que quelque chose s'est valide tout seul ».
//
//  A8 se joue ici pour ce que la MACHINE peut juger : les motifs que la
//  Verwaltung produit sont des libelles CONSTANTS, et la maison les rend
//  dans les six langues. Le rendu a l'ecran (l'ordre des mots, la place du
//  chiffre) reste a la ronde.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const PANNE = { an: false };
vi.mock("../../../lib/storage.js", async () => {
  const echt = await vi.importActual("../../../lib/storage.js");
  return { ...echt, sSet: (...a) => (PANNE.an ? Promise.reject(new Error("401 — Sitzung abgelaufen")) : echt.sSet(...a)) };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { verwaltungRepository } = await import("../repository.js");
const { maPlanbar, dokumentPruefung, PRUEF_LABEL, statusInfo, DOKUMENT_STATUS,
  kategorieLabel, DOKUMENT_KATEGORIEN, psaStatusLabel, PSA_BESTELL_STATUS } = await import("../logic.js");
const { tt, ttFor, LANGS } = await import("../../../i18n.js");

const NOW = new Date("2026-09-03T09:00:00");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  PANNE.an = false;
});

describe("R07 · A7 — la panne", () => {
  it("① le DEPOT interrompu : le geste echoue en le DISANT, et rien n'est a moitie ecrit", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A7-Typ", kategorie: "schein", pflicht: true });
    PANNE.an = true;
    await expect(verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-A7-ma", typId: t.id, ablaufAm: "2027-01-01", fname: "P-A7.pdf",
    })).rejects.toThrow(/401/);
    PANNE.an = false;
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente, "aucun document fantome : l'echec est un echec").toHaveLength(0);
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], NOW).planbar,
      "et l'homme n'est pas bloque par un document qui n'existe pas").toBe(true);
  });

  it("② le CONTROLE pendant un 401 : le document reste « noch nicht kontrolliert » — rien ne se valide tout seul au retour", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A7-Bahnarzt", kategorie: "medizinisch", pflicht: true });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A7-ma", typId: t.id, ablaufAm: "2027-01-01" });
    expect(maPlanbar((await verwaltungRepository.uebersicht()).maDokumente, [t], [], NOW).planbar).toBe(false);

    PANNE.an = true;
    await expect(verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "P-Verwaltung" }))
      .rejects.toThrow(/401/);
    PANNE.an = false;

    // LE RETOUR : on relit tout, comme au rechargement.
    const u = await verwaltungRepository.uebersicht();
    expect(dokumentPruefung(u.maDokumente[0]), "le controle qui n'a pas abouti n'a pas eu lieu").toBe("ungeprueft");
    expect(u.maDokumente[0].pruefung, "aucune signature n'a ete posee").toBeUndefined();
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], NOW).planbar,
      "l'homme reste bloque : la panne ne libere personne").toBe(false);

    // Et le meme geste, refait au retour, aboutit normalement.
    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "P-Verwaltung" });
    const u2 = await verwaltungRepository.uebersicht();
    expect(maPlanbar(u2.maDokumente, u2.dokumentTypen, [], NOW).planbar).toBe(true);
  });

  it("③ la LIVRAISON PSA interrompue : ni stock, ni cout, ni statut — les deux gestes tombent ensemble", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "P-A7-Schuh", bestand: 2, mindest: 5 });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: a.id, menge: 10, betrag: 500 });
    PANNE.an = true;
    await expect(verwaltungRepository.psaBestellungLiefern(b.id)).rejects.toThrow(/401/);
    PANNE.an = false;
    const u = await verwaltungRepository.uebersicht();
    expect(u.psaArtikel[0].bestand, "pas de marchandise inventee").toBe(2);
    expect(u.kostenPositionen, "pas d'argent invente").toHaveLength(0);
    expect(u.psaBestellungen[0].status, "et la Bestellung n'est pas dite livree").toBe("offen");
    // Refaite au retour, elle aboutit une fois et une seule.
    await verwaltungRepository.psaBestellungLiefern(b.id);
    const u2 = await verwaltungRepository.uebersicht();
    expect(u2.psaArtikel[0].bestand).toBe(12);
    expect(u2.kostenPositionen).toHaveLength(1);
  });

  it("④ la BASCULE PFLICHT interrompue ne bloque personne au retour (elle bloquerait 69 hommes d'un coup)", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A7-Umschalt", kategorie: "schein", pflicht: false });
    PANNE.an = true;
    await expect(verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "P-Chef")).rejects.toThrow(/401/);
    PANNE.an = false;
    const u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen[0].pflicht, "le regime n'a pas bascule a moitie").toBe(false);
    expect(maPlanbar([], u.dokumentTypen, [], NOW, { dokumentRegel: "auch_fehlend" }).planbar).toBe(true);
  });

  it("⑤ la LECTURE survit a une Personalakte injoignable : la porte du planning ne tombe pas avec elle", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A7-Akte", kategorie: "medizinisch", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A7-ma", typId: t.id, ablaufAm: "2027-01-01",
      fname: "P-A7-akte.pdf", pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    delete MEM["state:personalakte"];
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente[0].fname).toBeUndefined();
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], NOW).planbar,
      "n403 : le planning ne depend pas de la partie fermee").toBe(true);
  });
});

describe("R07 · A8 — les six langues", () => {
  const SPRACHEN = LANGS.map(([c]) => c);

  it("① les six langues sont bien celles de la maison", () => {
    expect(SPRACHEN).toEqual(["de", "fr", "en", "tr", "pl", "ro"]);
  });

  it("② les motifs que la Verwaltung PRODUIT sont des libelles constants — jamais une phrase construite a la volee", () => {
    // C'est la condition pour qu'une traduction soit seulement POSSIBLE.
    expect(Object.keys(PRUEF_LABEL).sort()).toEqual(["geprueft", "ungeprueft", "ungueltig", "unklar"]);
    expect(DOKUMENT_STATUS).toEqual(["unbefristet", "gueltig", "laeuft_ab", "abgelaufen"]);
    for (const s of DOKUMENT_STATUS) expect(typeof statusInfo(s).label, `statusInfo(${s})`).toBe("string");
    for (const k of DOKUMENT_KATEGORIEN) expect(typeof kategorieLabel(k)).toBe("string");
    for (const s of PSA_BESTELL_STATUS) expect(typeof psaStatusLabel(s)).toBe("string");
    // Un motif de blocage porte des DONNEES (le nom du type) et un ETAT nomme :
    // c'est l'etat qui se traduit, le nom propre ne se traduit pas.
    const typ = { id: "P-A8-t", name: "P-A8-Bahnarzt", pflicht: true };
    const dok = [{ id: "P-A8-d", mitarbeiterId: "P-A8-ma", typId: "P-A8-t", ablaufAm: "2027-01-01",
      createdAt: "2026-09-01T00:00:00.000Z", deletedAt: null }];
    const g = maPlanbar(dok, [typ], [], NOW).gruende[0];
    expect(g).toMatchObject({ typName: "P-A8-Bahnarzt", pruef: "ungeprueft" });
    // 11.09.2026 : le motif porte une DONNEE de plus — `funktionen`, les codes
    // des fonctions qu'il ferme, vides pour un Pflicht qui les ferme toutes.
    // Ce sont des codes du catalogue (« 375 »), pas une phrase : la traduction
    // reste possible, et c'est ce que ce banc protege.
    // 12.10.2026 · n°483 : une DONNEE de plus, et c'est un ID — `typId`, pour
    // que le radar puisse RECLAMER la piece au porteur. Ce que ce cas garde est
    // intact : la liste reste faite d'identifiants, de codes et d'etats nommes,
    // aucune phrase toute faite n'y entre. Un id ne se traduit pas plus qu'un
    // nom propre, et il ne se renomme pas, lui.
    expect(Object.keys(g).sort(), "le motif ne transporte aucune phrase toute faite")
      .toEqual(["dokumentId", "funktionen", "pruef", "typId", "typName"]);
    expect(g.typId, "l'id du type, pas une phrase").toBe("P-A8-t");
    expect(g.funktionen, "un Pflicht ne nomme aucune fonction").toEqual([]);
  });

  it("③ les etats du blocage que la maison SAIT dire, elle les dit dans les six langues", () => {
    // n334 : le motif du refus a ete retraduit — on le garde.
    const GEDECKT = ["abgelaufen", "gültig", "fehlt", "geprüft", "unklar", "ungültig", "gesperrt", "in Schulung"];
    for (const wort of GEDECKT) {
      for (const [code] of LANGS) {
        const t = ttFor(code, wort);
        expect(typeof t, `${wort} · ${code}`).toBe("string");
        expect(t.length, `${wort} · ${code} — vide`).toBeGreaterThan(0);
        if (code !== "de") expect(t, `${wort} · ${code} — non traduit`).not.toBe(wort);
      }
    }
    // L'allemand se rend tel quel : c'est la langue source.
    expect(ttFor("de", "abgelaufen")).toBe("abgelaufen");
    expect(tt("abgelaufen")).toBe("abgelaufen");
  });

  it("④ les cinq libelles d'etat que la Verwaltung rend a l'ecran parlent maintenant les six langues — dette : aucune", () => {
    // 03.09 (15 h 30) : la dette a ete posee par la session, le banc mesure la
    // regle d'aujourd'hui. Ces cinq-la traversent `tt(...)` depuis
    // VerwaltungBereich.jsx (StatusChip, le chip de controle) et depuis
    // l'ecran des reglages (App.jsx) ; c'etait la dette mesuree le matin, elle
    // est posee. Le chemin d'ecran existait deja : elles se rendent donc.
    const WORTE = ["läuft ab", "unbefristet", "noch nicht kontrolliert",
      "Nur abgelaufene Nachweise sperren", "Fehlende UND abgelaufene Nachweise sperren"];
    for (const wort of WORTE) {
      for (const [code] of LANGS) {
        const t = ttFor(code, wort);
        expect(String(t || "").trim(), `${wort} · ${code} — vide`).not.toBe("");
        if (code === "de") expect(t, `${wort} — la langue source se rend telle quelle`).toBe(wort);
        else expect(t, `${wort} · ${code} — encore en allemand`).not.toBe(wort);
      }
    }
    // LA DETTE RESTANTE de ce territoire : EXACTEMENT AUCUNE. Un libelle qui
    // perdrait une de ses cinq langues reviendrait ici, nomme.
    const schuld = WORTE.filter((w) => ["fr", "en", "tr", "pl", "ro"].some((l) => ttFor(l, w) === w));
    expect(schuld, "dette i18n de R07 — la liste, ni plus ni moins").toEqual([]);
    // Et la SOURCE allemande n'a pas bouge : la maison rend toujours ces mots-la.
    expect(statusInfo("laeuft_ab").label).toBe("läuft ab");
    expect(statusInfo("unbefristet").label).toBe("unbefristet");
    expect(PRUEF_LABEL.ungeprueft).toBe("noch nicht kontrolliert");
  });
});
