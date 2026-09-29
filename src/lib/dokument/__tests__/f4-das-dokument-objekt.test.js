// ============================================================
//  BANC F4 · PREMIER ÉTAGE (UNITÉ) — L'OBJET DOKUMENT.
//  29.09.2026, mission C1 du concept de professionnalisation (Wortlaut 219).
//
//  CE QUE CE BANC PROUVE : la grammaire de l'objet, jouée sur la VRAIE porte
//  pure (`lib/dokument/objekt.js`), sans magasin, sans React, sans jsPDF.
//  Le second étage (la chaîne à travers `ablage.js`, et le PDF relu par
//  pdfjs-dist) est dans les deux bancs frères.
//
//  LES FIXTURES SONT INVENTÉES, ET ELLES LE DISENT. « Baustelle Musterfeld »,
//  « AKTE-2026-0042 », « Anna Muster » : aucun nom, aucun numéro et aucune
//  adresse de ce banc ne vient du classeur de Dispo ni des onze pièces du
//  dossier (D1 à D11 restent hors dépôt, et portent des coordonnées réelles).
//  Le préfixe `P-` marque ce qui est fabriqué pour la vérification.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  DOKUMENT_ZUSTAENDE, DOKUMENT_UEBERGAENGE, DOKUMENT_REFUS, F2_SCHICHTEN,
  ZU_ERGAENZEN_TEXT, DOKUMENT_MODELL_VERSION,
  neuesDokument, normDokument, dokumentFeld, feldText, feldSetzen,
  offeneErgaenzungen, offenePflicht, uebergangPruefen, zustandSetzen,
  rueckgabeHinterlegen, rapprochungPasst, neueVersion, versionsKette,
  aktuelleVersion, istEingefroren,
  Z_ENTWURF, Z_ZU_ERGAENZEN, Z_GESENDET, Z_ZURUECK, Z_UNTERSCHRIEBEN,
  Z_ABGELEHNT, Z_ARCHIVIERT,
} from "../objekt.js";

const JETZT = "2026-09-29T08:00:00.000Z";
const PLUS_TARD = "2026-09-30T09:15:00.000Z";

/** Un brouillon INVENTÉ de Baustellen-Checkliste. */
const brouillon = (extra = {}) => neuesDokument({
  id: "P-dok-1",
  vorlage: "JOS-QM-CL-BAU-001",
  vorlageVersion: "V1.0",
  akte: "AKTE-2026-0042",
  baustelle: "28.09-04.10.26|0",
  sids: ["s1-pdok-a", "s1-pdok-b"],
  zeitraum: { von: "2026-09-28", bis: "2026-10-04", woche: "40" },
  felder: {
    auftraggeber: { wert: "P-Kunde Musterbahn", schicht: "plan", herkunft: "Wochenplan" },
    baustelle: { wert: "Baustelle Musterfeld", schicht: "plan", herkunft: "Wochenplan" },
  },
  jetzt: JETZT,
  erstelltVon: "Anna Muster",
  ...extra,
});

// ------------------------------------------------------------
describe("F4 ① · les sept états et leurs transitions, mot pour mot", () => {
  it("l'énumération est EXACTEMENT celle du concept, dans son ordre", () => {
    expect(DOKUMENT_ZUSTAENDE).toEqual([
      "Entwurf", "zu ergänzen", "gesendet", "zurück erhalten",
      "unterschrieben", "abgelehnt", "archiviert",
    ]);
  });

  it("chaque état a sa ligne de transitions, et chaque cible est un état connu", () => {
    for (const z of DOKUMENT_ZUSTAENDE) {
      expect(Array.isArray(DOKUMENT_UEBERGAENGE[z]), `« ${z} » sans ligne`).toBe(true);
      for (const cible of DOKUMENT_UEBERGAENGE[z]) expect(DOKUMENT_ZUSTAENDE).toContain(cible);
    }
  });

  it("UN REFUS DIT SON MOTIF — jamais un faux nu (règle du 09.08)", () => {
    // Un état inconnu.
    const a = uebergangPruefen("erledigt", Z_GESENDET);
    expect(a.code).toBe("unbekannter_zustand");
    expect(a.text).toBe(DOKUMENT_REFUS.unbekannter_zustand);
    // Le même état, reposé.
    expect(uebergangPruefen(Z_ENTWURF, Z_ENTWURF).code).toBe("gleicher_zustand");
    // Une transition qui n'existe pas : d'un brouillon à « unterschrieben ».
    const c = uebergangPruefen(Z_ENTWURF, Z_UNTERSCHRIEBEN);
    expect(c.code).toBe("kein_uebergang");
    expect(c.von).toBe(Z_ENTWURF);
    expect(c.nach).toBe(Z_UNTERSCHRIEBEN);
    // Un état terminal.
    expect(uebergangPruefen(Z_ARCHIVIERT, Z_ENTWURF).code).toBe("endzustand");
    // Et l'autorisation, elle, est un `null` franc.
    expect(uebergangPruefen(Z_ENTWURF, Z_GESENDET)).toBeNull();
  });

  it("chaque code de refus a sa phrase allemande, et aucune n'est le code déguisé", () => {
    for (const [code, phrase] of Object.entries(DOKUMENT_REFUS)) {
      expect(phrase.length, `« ${code} » sans phrase`).toBeGreaterThan(8);
      expect(phrase).not.toBe(code);
      expect(phrase, `« ${code} » garde un souligné`).not.toMatch(/_/);
    }
  });
});

// ------------------------------------------------------------
describe("F4 ② · un champ inconnu reste inconnu (F2)", () => {
  it("`dokumentFeld` distingue le connu de l'absent, et ne rend jamais un vide pour une valeur", () => {
    const d = brouillon();
    const connu = dokumentFeld(d, "auftraggeber");
    expect(connu.bekannt).toBe(true);
    expect(connu.wert).toBe("P-Kunde Musterbahn");
    expect(connu.schicht).toBe("plan");

    const absent = dokumentFeld(d, "ist_stunden");
    expect(absent.bekannt).toBe(false);
    expect(absent.wert).toBeNull();
    expect(absent.schicht).toBeNull();
  });

  it("un champ VIDE se lit comme absent — une chaîne blanche n'est pas une donnée", () => {
    const d = { ...brouillon(), felder: { ort: { wert: "   ", schicht: "plan" }, nr: "" } };
    expect(dokumentFeld(d, "ort").bekannt).toBe(false);
    expect(dokumentFeld(d, "nr").bekannt).toBe(false);
  });

  it("l'inconnu S'IMPRIME « zu ergänzen » — jamais 0, jamais OK, jamais une date déduite", () => {
    const d = brouillon();
    expect(feldText(d, "ist_stunden")).toBe(ZU_ERGAENZEN_TEXT);
    expect(feldText(d, "ist_stunden")).not.toBe("0");
    expect(feldText(d, "ist_stunden")).not.toMatch(/OK/i);
    expect(feldText(d, "auftraggeber")).toBe("P-Kunde Musterbahn");
  });

  it("une valeur sans couche connue est REFUSÉE — une preuve sans provenance n'en est pas une", () => {
    const d = brouillon();
    const nein = feldSetzen(d, "ist_stunden", "8,00", "geschaetzt");
    expect(nein.refus.code).toBe("unbekannte_schicht");
    expect(nein.dokument).toBeUndefined();
    for (const s of F2_SCHICHTEN) {
      expect(feldSetzen(d, "ist_stunden", "8,00", s).refus, `couche « ${s} » refusée`).toBeUndefined();
    }
  });

  it("LE TIRAGE ET LA PIÈCE SIGNÉE SURVIVENT AUX TRANSITIONS (défaut mesuré)", () => {
    // `normDokument` reconstruit l'objet CHAMP PAR CHAMP : un champ qu'elle ne
    // nomme pas disparaît à la première transition. C'est exactement ce qui est
    // arrivé à `ausgabe` le 29.09 — le PDF tiré survivait à l'export et mourait
    // à l'envoi. Les octets restaient dans le magasin, plus rien ne pointait
    // dessus, et le Datencenter montrait un document parti sans papier. Le banc
    // de la chaîne l'a vu en comptant les pièces du centre.
    const avecPieces = {
      ...brouillon(),
      ausgabe: { dateiId: "dokp-1", name: "P-tirage.pdf", am: JETZT, seiten: 2, ueberlaeufe: 0 },
      rueckgabe: { dateiId: "dokr-1", name: "P-scan.pdf", woche: "40", version: 1 },
    };
    const apres = zustandSetzen(avecPieces, Z_GESENDET, { jetzt: PLUS_TARD }).dokument;
    expect(apres.ausgabe, "le tirage a disparu à la transition").toEqual(avecPieces.ausgabe);
    expect(apres.rueckgabe.dateiId).toBe("dokr-1");
    // Et une version NEUVE n'hérite d'aucun des deux : c'est un autre papier.
    const v2 = neueVersion(apres, { id: "P-dok-9", jetzt: PLUS_TARD }).dokument;
    expect(v2.ausgabe).toBeNull();
    expect(v2.rueckgabe).toBeNull();
  });

  it("`null` n'est PAS `[]` : jamais alimenté et alimenté-mais-vide restent deux faits", () => {
    const jamais = normDokument({ id: "P-a", vorlage: "v" });
    expect(jamais.tabellen).toBeNull();
    expect(jamais.zuErgaenzen).toBeNull();
    const vide = normDokument({ id: "P-b", vorlage: "v", tabellen: {}, zuErgaenzen: [] });
    expect(vide.tabellen).toEqual({});
    expect(vide.zuErgaenzen).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("F4 ③ · la liste « zu ergänzen » commande la sortie", () => {
  const manquants = [
    { feld: "ist_stunden", label: "IST-Stunden", pflicht: false, grund: "Update 12 fehlt noch" },
    { feld: "bauleiter", label: "Bauleiter", pflicht: true, grund: "kein Kontakt im Plan" },
  ];

  it("les obligatoires passent devant, et chaque manque porte son motif", () => {
    const d = brouillon({ zuErgaenzen: manquants });
    const offen = offeneErgaenzungen(d);
    expect(offen[0].feld).toBe("bauleiter");
    expect(offen[0].pflicht).toBe(true);
    expect(offen.every((o) => o.grund.length > 0), "un manque sans motif ne se corrige pas").toBe(true);
  });

  it("un brouillon NAÎT « zu ergänzen » quand il lui manque une pièce obligatoire", () => {
    expect(brouillon({ zuErgaenzen: manquants }).zustand).toBe(Z_ZU_ERGAENZEN);
    expect(brouillon().zustand).toBe(Z_ENTWURF);
  });

  it("il ne SORT PAS tant qu'une pièce obligatoire manque, et le refus nomme le champ", () => {
    const d = brouillon({ zuErgaenzen: manquants });
    const nein = uebergangPruefen(d.zustand, Z_GESENDET, d);
    expect(nein.code).toBe("pflichtfelder_offen");
    expect(nein.felder).toContain("Bauleiter");
  });

  it("renseigner le champ le retire de la liste — deux vérités sur la même page, jamais", () => {
    const d = brouillon({ zuErgaenzen: manquants });
    const r = feldSetzen(d, "bauleiter", "P-Bauleiter Musterfeld", "plan", "Schicht-Detail");
    expect(r.refus).toBeUndefined();
    expect(offenePflicht(r.dokument)).toEqual([]);
    expect(uebergangPruefen(r.dokument.zustand, Z_GESENDET, r.dokument)).toBeNull();
  });
});

// ------------------------------------------------------------
describe("F4 ④ · l'application ne fabrique JAMAIS une signature", () => {
  const gesendet = () => {
    const r = zustandSetzen(brouillon(), Z_GESENDET, { jetzt: JETZT, von: "Anna Muster" });
    return zustandSetzen(r.dokument, Z_ZURUECK, { jetzt: PLUS_TARD, von: "Anna Muster" }).dokument;
  };

  it("sans pièce de retour déposée, « unterschrieben » est REFUSÉ, avec son motif", () => {
    const d = gesendet();
    const nein = uebergangPruefen(d.zustand, Z_UNTERSCHRIEBEN, d);
    expect(nein.code).toBe("keine_unterschrift_ohne_rueckgabe");
    expect(nein.text).toBe(DOKUMENT_REFUS.keine_unterschrift_ohne_rueckgabe);
  });

  it("le rapprochement exige la VERSION, et refuse une pièce déposée sur une autre", () => {
    const d = gesendet();
    expect(rapprochungPasst(d, { dateiId: "P-f1", version: 2 }).code).toBe("kein_uebergang");
    expect(rapprochungPasst(d, { dateiId: "P-f1" }).code).toBe("kein_uebergang");
    expect(rapprochungPasst(d, { dateiId: "P-f1", version: 1 })).toBeNull();
  });

  it("la pièce déposée n'avance PAS l'état toute seule — un humain lit puis décide", () => {
    const d = gesendet();
    const r = rueckgabeHinterlegen(d, { dateiId: "P-f1", name: "P-scan.pdf", woche: "40", version: 1 }, { jetzt: PLUS_TARD });
    expect(r.refus).toBeUndefined();
    expect(r.dokument.zustand).toBe(Z_ZURUECK);
    // …et c'est seulement MAINTENANT que « unterschrieben » devient possible.
    expect(uebergangPruefen(r.dokument.zustand, Z_UNTERSCHRIEBEN, r.dokument)).toBeNull();
    expect(zustandSetzen(r.dokument, Z_UNTERSCHRIEBEN, { jetzt: PLUS_TARD }).dokument.zustand)
      .toBe(Z_UNTERSCHRIEBEN);
  });

  it("un refus est possible aussi, et il se trace", () => {
    const d = gesendet();
    const r = zustandSetzen(d, Z_ABGELEHNT, { jetzt: PLUS_TARD, von: "Anna Muster", grund: "Zeitraum falsch" });
    expect(r.dokument.zustand).toBe(Z_ABGELEHNT);
    const dernier = r.dokument.verlauf[r.dokument.verlauf.length - 1];
    expect(dernier.grund).toBe("Zeitraum falsch");
    expect(dernier.von).toBe(Z_ZURUECK);
  });
});

// ------------------------------------------------------------
describe("F4 ⑤ · après signature on RELIE, on ne réécrit pas", () => {
  const signe = () => {
    let d = zustandSetzen(brouillon(), Z_GESENDET, { jetzt: JETZT }).dokument;
    d = zustandSetzen(d, Z_ZURUECK, { jetzt: PLUS_TARD }).dokument;
    d = rueckgabeHinterlegen(d, { dateiId: "P-f1", woche: "40", version: 1 }, { jetzt: PLUS_TARD }).dokument;
    return zustandSetzen(d, Z_UNTERSCHRIEBEN, { jetzt: PLUS_TARD }).dokument;
  };

  it("un document signé est FIGÉ : aucune écriture de champ n'y entre", () => {
    const d = signe();
    expect(istEingefroren(d)).toBe(true);
    const nein = feldSetzen(d, "ist_stunden", "8,00", "befund");
    expect(nein.refus.code).toBe("eingefroren");
    expect(nein.dokument).toBeUndefined();
  });

  it("la version neuve est reliée, et la version signée reste identique MOT POUR MOT", () => {
    const v1 = signe();
    const avant = JSON.stringify(v1);
    const r = neueVersion(v1, { id: "P-dok-2", jetzt: PLUS_TARD, von: "Anna Muster", grund: "Korrektur" });
    expect(r.refus).toBeUndefined();
    const v2 = r.dokument;
    expect(v2.version).toBe(2);
    expect(v2.vorgaenger).toBe(v1.id);
    expect(v2.wurzel).toBe(v1.wurzel);
    expect(v2.zustand).toBe(Z_ENTWURF);
    // Une version neuve n'hérite PAS de la pièce signée de la précédente.
    expect(v2.rueckgabe).toBeNull();
    expect(JSON.stringify(v1), "la version déjà signée a bougé").toBe(avant);
  });

  it("la chaîne se relit dans l'ordre, et la version qui fait foi est la dernière vivante", () => {
    const v1 = signe();
    const v2 = neueVersion(v1, { id: "P-dok-2", jetzt: PLUS_TARD }).dokument;
    const v3 = neueVersion(v2, { id: "P-dok-3", jetzt: PLUS_TARD }).dokument;
    const archive = zustandSetzen(v3, Z_ARCHIVIERT, { jetzt: PLUS_TARD }).dokument;
    const liste = [v3, v1, v2];
    expect(versionsKette(liste, v1.wurzel).map((d) => d.version)).toEqual([1, 2, 3]);
    expect(aktuelleVersion(liste, v1.wurzel).id).toBe(v3.id);
    // v1 est signée (donc vivante), v3 archivée : c'est v2 qui fait foi.
    expect(aktuelleVersion([v1, v2, archive], v1.wurzel).id).toBe(v2.id);
    // Une chaîne ENTIÈREMENT close a quand même un dernier mot.
    const v1a = zustandSetzen(v1, Z_ARCHIVIERT, { jetzt: PLUS_TARD }).dokument;
    expect(aktuelleVersion([v1a, archive], v1.wurzel).version).toBe(3);
  });
});

// ------------------------------------------------------------
describe("F4 ⑥ · le modèle se reconnaît, et il ne tombe pas", () => {
  it("la version du modèle est posée sur tout document neuf", () => {
    expect(brouillon().modellVersion).toBe(DOKUMENT_MODELL_VERSION);
  });

  it("aucune de ces fonctions ne tombe devant une saisie folle", () => {
    for (const mauvais of [null, undefined, 42, "texte", [], { felder: 7 }]) {
      expect(() => normDokument(mauvais)).not.toThrow();
      expect(() => dokumentFeld(mauvais, "x")).not.toThrow();
      expect(() => feldText(mauvais, "x")).not.toThrow();
      expect(() => offeneErgaenzungen(mauvais)).not.toThrow();
      expect(() => istEingefroren(mauvais)).not.toThrow();
      expect(() => versionsKette(mauvais, "w")).not.toThrow();
    }
    expect(feldText(null, "x")).toBe(ZU_ERGAENZEN_TEXT);
  });
});
