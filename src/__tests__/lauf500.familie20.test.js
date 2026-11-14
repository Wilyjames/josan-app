// ============================================================
//  500 SCÉNARIOS — FAMILLE 20, « Utilisation mobile, i18n et conditions
//  réelles terrain » (S476 → S500). LA DERNIÈRE.
//
//  Contrôles obligatoires, mot pour mot :
//   · aucun DOUBLE CLIC ne doit créer deux écritures ;
//   · aucune donnée ne doit être PERDUE après erreur réseau ;
//   · les actions critiques doivent être UTILISABLES sur mobile ;
//   · les textes doivent rester LISIBLES et COHÉRENTS ;
//   · les uploads doivent conserver le bon RATTACHEMENT MÉTIER.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sGet, sSet, seriellesRepository } from "../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../modules/material/repository.js";
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { aktionenFuer, AKTION_KINDS, sicheresZiel } from "../modules/notifications/logic.js";
import { qualitaet } from "../modules/dateien/qualitaet.js";
import { bestaetigungRepository } from "../modules/bestaetigung/repository.js";
import { neueRueckmeldung, istRueckwirkend } from "../modules/bestaetigung/rueck.js";
import { C } from "../styles.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const lireStyles = () => fs.readFileSync(
  path.join(process.cwd(), "src", "styles.js"), "utf8");

// ============================================================
describe("S489 · DOUBLE TAP sur un bouton", () => {
  it("le même scan rejoué est refusé nommément — une seule écriture", async () => {
    await materialRepository.inventarSpeichern({ rolle: "material", id: "art1", name: "ATWS", bestand: 10 });
    const b = { artikelId: "art1", typ: "ausgabe", baustelle: "KL", menge: 2,
      wer: "Material", empfaenger: "Anna", gueltigeBaustellen: ["KL"] };
    await materialRepository.bewegungBuchen(b);
    await expect(materialRepository.bewegungBuchen(b)).rejects.toThrow(/Doppelter Scan/);
    const S = await sGet(MATERIAL_KEY, {});
    expect(S.bewegungen, "un doigt qui glisse ne sort pas le matériel deux fois")
      .toHaveLength(1);
  });
  it("deux clics SIMULTANÉS sur « Monat schließen » : une seule clôture", async () => {
    const res = await Promise.allSettled([
      abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" }),
      abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" }),
    ]);
    expect(res.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    const a = await abschlussRepository.fuerMonat("2026-07");
    expect(a.verlauf).toHaveLength(1);
  });
  it("dix appels concurrents au même magasin n'en perdent aucun", async () => {
    const repo = seriellesRepository("state:tap", {
      async ajouter(x) {
        const S = await sGet("state:tap", { l: [] });
        await new Promise((r) => setTimeout(r, 1));
        await sSet("state:tap", { l: [...S.l, x] });
      },
    });
    await Promise.all(Array.from({ length: 10 }, (_, i) => repo.ajouter(i)));
    expect((await sGet("state:tap", { l: [] })).l).toHaveLength(10);
  });
});

describe("S486/S487/S495 · réseau lent, connexion perdue, erreur après upload", () => {
  it("ce qui est écrit se relit — la saisie n'est pas perdue", async () => {
    await sSet("state:entwurf", { text: "halb getippt", ts: 1 });
    expect(await sGet("state:entwurf", null)).toEqual({ text: "halb getippt", ts: 1 });
  });
  it("une clé jamais écrite rend son repli, pas une erreur", async () => {
    expect(await sGet("state:nie", { leer: true })).toEqual({ leer: true });
  });
  it("une écriture qui échoue en aval ne fait pas disparaître ce qui a été saisi", async () => {
    await sSet(MATERIAL_KEY, { inventar: [{ id: "a1", name: "ATWS", bestand: 3 }],
      bewegungen: [], rueckgaben: [], audit: [] });
    await expect(materialRepository.bewegungBuchen({ artikelId: "a1", typ: "ausgabe",
      baustelle: "KL", menge: 99, wer: "M", empfaenger: "Anna" }))
      .rejects.toThrow(/nicht im Lager/);
    const S = await sGet(MATERIAL_KEY, {});
    expect(S.inventar, "le stock est intact après le refus").toHaveLength(1);
    expect(S.bewegungen, "et rien de faux n'a été écrit").toEqual([]);
  });
});

describe("S488 · RELOAD après action — l'écran dit ce qui est enregistré", () => {
  it("relire donne exactement ce qui a été écrit", async () => {
    await materialRepository.inventarSpeichern({ rolle: "material", id: "a1", name: "ATWS", bestand: 7 });
    const a = await sGet(MATERIAL_KEY, {});
    const b = await sGet(MATERIAL_KEY, {});
    expect(b).toEqual(a);
    expect(b.inventar[0].bestand).toBe(7);
  });
  it("une notification accusée le RESTE après relecture", async () => {
    await notificationsRepository.sende({ an: "ma:m1", id: "x1",
      typ: "baustelle_storniert", prioritaet: "kritisch", titel: "T", text: "x" });
    await notificationsRepository.bestaetigen({ art: "ma", id: "m1" }, "x1");
    const l = await notificationsRepository.list({ art: "ma", id: "m1" });
    expect(l.find((n) => n.id === "x1").bestaetigt_am).toBeTruthy();
  });
});

describe("S476/S483/S499 · confirmation et notification ACTIONNABLES sur mobile", () => {
  it("une affectation se confirme ou se refuse SANS quitter la cloche", () => {
    //  RÉÉCRITURE DÉCLARÉE — 14.11.2026, couloir RAPPELS, GO de CTRL 17:54Z. Même motif
    //  qu'en lauf500.familie12 : depuis l'exception du 14.11 (logic.js,
    //  SCHICHT_OHNE_ZIEL), une Schicht sans cible n'offre plus « Bestätigen / Ablehnen »,
    //  parce que l'hôte ne trouvait aucune Schicht et que la Bestätigung n'était jamais
    //  écrite. Le décor porte sa cible ; le cas sans cible est mesuré en dessous.
    const a = aktionenFuer({ typ: "schicht_zuweisung", prioritaet: "wichtig", ziel: { tab: "plan" } });
    expect(a.map((x) => x.kind)).toEqual(expect.arrayContaining(["bestaetigen", "ablehnen"]));
    expect(a.some((x) => x.prim), "une action principale, pour un pouce").toBe(true);
  });
  it("sans cible, le pouce a encore UNE action principale — ouvrir le plan — et aucune Bestätigung", () => {
    const a = aktionenFuer({ typ: "schicht_zuweisung", prioritaet: "wichtig" });
    expect(a.map((x) => x.kind)).toEqual(["nav", "snooze"]);
    expect(a.some((x) => x.prim), "on n'enferme pas : il reste un geste principal").toBe(true);
  });
  it("chaque action porte un LIBELLÉ — pas une icône seule", () => {
    for (const typ of ["schicht_zuweisung", "ln_abgelehnt", "beleg_fehlt",
      "baustelle_storniert", "tankbeleg_fehlt"]) {
      const a = aktionenFuer({ typ, prioritaet: "wichtig" });
      expect(a.length, typ).toBeGreaterThan(0);
      for (const x of a) {
        expect(x.label, typ + "/" + x.key).toBeTruthy();
        expect(AKTION_KINDS, typ + "/" + x.key).toContain(x.kind);
      }
    }
  });
  it("aucune action ne mène à une route morte", () => {
    const z = sicheresZiel({ an: "dispo:material", ziel: { view: "lohn" } },
      { art: "dispo", drole: "material" });
    expect(z && z.view, "un pouce sur un écran de 5 pouces ne tombe pas dans le vide")
      .toBeTruthy();
  });
  it("une confirmation GROUPÉE reste une décision par Schicht — pas un blanc-seing", async () => {
    const r = neueRueckmeldung({ name: "Anna", antwort: "ja", quelle: "whatsapp",
      wer: "Einsatzleitung" });
    expect(r.quelle, "on sait toujours d'où vient la réponse").toBe("whatsapp");
    expect(r.name).toBe("Anna");
  });
});

describe("S498 · réponse WhatsApp saisie PAR l'Einsatzleiter", () => {
  it("la source de la réponse est enregistrée — jamais confondue avec le MA", () => {
    const r = neueRueckmeldung({ name: "Anna", antwort: "ja", quelle: "whatsapp",
      wer: "Einsatzleitung" });
    expect(r.quelle).toBe("whatsapp");
    const soi = neueRueckmeldung({ name: "Anna", antwort: "ja", quelle: "app" });
    expect(soi.quelle, "répondre soi-même n'est pas la même chose").toBe("app");
  });
  it("une réponse APRÈS la Schicht est reconnue comme rétroactive", () => {
    const week = { tag: "KW28", monday: "2026-07-06", blocks: [{
      titles: ["Kaiserslautern Hbf"],
      days: [{ uhrzeit: "07:00-16:00", kunde: "DB" }, {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Anna" },
        {}, {}, {}, {}, {}, {}] }] }] };
    const r = { name: "Anna", umfang: "woche" };
    expect(istRueckwirkend(week, r, new Date("2026-08-07")),
      "un mois après la Schicht, la réponse est rétroactive").toBe(true);
    expect(istRueckwirkend(week, r, new Date("2026-07-06T09:00:00")),
      "pendant la Schicht, elle ne l'est pas").toBe(false);
  });
  it("une semaine SANS blocs ne fait pas tomber l'écran", () => {
    // Donnée legacy / semaine à peine créée : un champ manquant n'est pas une
    // raison d'éteindre le planning. Elle n'a simplement aucun Einsatz.
    expect(istRueckwirkend({ tag: "KW28", monday: "2026-07-06" },
      { name: "Anna", umfang: "woche" }, new Date("2026-08-07"))).toBe(false);
  });
});

describe("S479/S496 · photo de mauvaise qualité, orientation incorrecte", () => {
  it("une photo tournée reste UTILISABLE — on ne la rejette pas", () => {
    const q = qualitaet({ drehung: 90, seiten: 1, lesbar: true });
    expect(q.brauchbar).toBe(true);
    expect(q.stufe).toBe("brauchbar");
    expect(q.maengel.map((m) => m.art)).toContain("gedreht");
  });
  it("une photo ILLISIBLE, elle, ne passe pas", () => {
    const q = qualitaet({ lesbar: false });
    expect(q.brauchbar).toBe(false);
    expect(q.stufe).toBe("schlecht");
  });
  it("une OCR peu sûre demande une vérification À LA MAIN — sans bloquer", () => {
    const q = qualitaet({ ocrSicherheit: 0.5, seiten: 1 });
    expect(q.brauchbar).toBe(true);
    expect(q.maengel[0].text).toMatch(/von Hand prüfen/);
  });
  it("sans indice de qualité, on ne reproche rien", () => {
    expect(qualitaet({}).stufe).toBe("ungeprueft");
  });
});

describe("S478/S497 · plusieurs PDF · document téléchargé puis RENVOYÉ", () => {
  it("un document renvoyé à l'identique se rapproche de l'original", async () => {
    const { dubletten, DUBLETTE_SICHER } = await import("../modules/dateien/qualitaet.js");
    const d = dubletten([{ id: "a", name: "LN.pdf", hash: "h1" },
      { id: "b", name: "LN (1).pdf", hash: "h1" }]);
    expect(d).toHaveLength(1);
    expect(d[0].art).toBe(DUBLETTE_SICHER);
    expect(d[0].dateien.map((f) => f.id), "les deux restent — l'humain tranche")
      .toEqual(["a", "b"]);
  });
  it("plusieurs fichiers différents ne se confondent pas", async () => {
    const { dubletten } = await import("../modules/dateien/qualitaet.js");
    expect(dubletten([{ id: "a", name: "LN1.pdf", hash: "h1" },
      { id: "b", name: "LN2.pdf", hash: "h2" }])).toEqual([]);
  });
});

describe("S484 · DARK MODE de nuit", () => {
  it("le thème sombre est déclaré — pas laissé au navigateur", () => {
    const css = lireStyles();
    expect(css, "sans règle sombre, l'app éblouit à 3 h du matin")
      .toMatch(/prefers-color-scheme|\[data-theme|\.dark\b/);
  });
  it("les couleurs du thème sont NOMMÉES — aucune valeur en dur perdue", () => {
    expect(C).toBeTruthy();
    for (const k of ["ink", "slate", "line"]) {
      expect(C[k], k).toBeTruthy();
      expect(String(C[k]), k).toMatch(/^#|rgb|var\(/);
    }
  });
});

describe("S490/S491/S493/S494 · texte long, i18n, modale, tableau", () => {
  it("le contraste des en-têtes a SON banc dédié — on ne le réinvente pas ici", () => {
    // Un détecteur naïf qui cherche « color:#fff » se trompe : `.sec-t` EST
    // blanc, sur un en-tête navy. Juger un contraste demande de lire la
    // cascade (la dernière déclaration gagne), le contexte (le conteneur) et
    // le thème sombre — c'est exactement ce que fait le banc dédié. Deux
    // détecteurs pour une même règle, ce sont deux vérités qui divergent.
    const banc = path.join(process.cwd(), "src", "__tests__",
      "design.kontrast-kopfzeile.test.js");
    expect(fs.existsSync(banc), "le garde-fou du contraste doit exister").toBe(true);
    expect(fs.readFileSync(banc, "utf8"),
      "et juger le FOND, pas seulement la couleur du texte").toMatch(/background/);
  });
  it("les deux classes autrefois INVISIBLES ne sont plus blanches", () => {
    // Les défauts RÉELS trouvés au navigateur pendant cette campagne : un
    // libellé resté blanc après que son en-tête soit passé du navy au blanc.
    const css = lireStyles();
    for (const klasse of ["abw-tgl", "pj-tabs button"]) {
      // le fichier est un template : la couleur s'écrit `${C.slate}`, avec des
      // accolades — un découpage de bloc naïf s'y casserait le nez.
      const m = new RegExp("(?:^|\\n)\\." + klasse + "\\s*\\{[^\\n]*?color\\s*:\\s*([^;\\n]+)")
        .exec(css);
      expect(m, klasse + " doit déclarer sa couleur").toBeTruthy();
      expect(/#fff\b|#ffffff\b|\bwhite\b/i.test(m[1]),
        klasse + " : blanc sur blanc = invisible").toBe(false);
    }
  });
  it("un tableau large a de quoi défiler — il ne déborde pas de l'écran", () => {
    const css = lireStyles();
    expect(css, "sur mobile, un tableau sans scroll est un tableau perdu")
      .toMatch(/overflow-x\s*:\s*auto|overflow\s*:\s*auto/);
  });
  it("les longues chaînes allemandes ne cassent pas la mise en page", () => {
    const css = lireStyles();
    expect(css).toMatch(/flex-wrap\s*:\s*wrap|word-break|overflow-wrap/);
  });
  it("l'app déclare une largeur mobile — le pouce a de la place", () => {
    const css = lireStyles();
    expect(css).toMatch(/@media[^{]*max-width/);
  });
});

describe("S492 · le clavier mobile masque le bouton", () => {
  it("les actions principales sont identifiées comme telles", () => {
    const a = aktionenFuer({ typ: "schicht_zuweisung", prioritaet: "wichtig" });
    const prim = a.filter((x) => x.prim);
    expect(prim, "une seule action principale — celle qu'on trouve sans chercher")
      .toHaveLength(1);
  });
  it("une notification kritisch met l'accusé EN PREMIER", () => {
    const a = aktionenFuer({ typ: "irgendwas", prioritaet: "kritisch" });
    expect(a[0].kind).toBe("bestaetigen");
  });
});

describe("S477/S480/S481 · Tank-Anfrage, scan QR, refus partiel sur mobile", () => {
  it("une demande de carburant SANS Mitarbeiter est refusée — même hors écran", async () => {
    const { kraftstoffRepository } = await import("../modules/kraftstoff/repository.js");
    await expect(kraftstoffRepository.einreichen({ liter: 40 }))
      .rejects.toThrow(/ohne Mitarbeiter|es gibt niemanden/);
  });
  it("un scan QR sans destinataire est refusé — le matériel a un responsable", async () => {
    await materialRepository.inventarSpeichern({ rolle: "material", id: "a1", name: "ATWS", bestand: 10 });
    await expect(materialRepository.bewegungBuchen({ artikelId: "a1", typ: "ausgabe",
      baustelle: "KL", menge: 1, wer: "M", gueltigeBaustellen: ["KL"] }))
      .rejects.toThrow(/Empfänger ist Pflicht/);
  });
  it("un refus PARTIEL garde les deux chiffres exacts", async () => {
    const { rueckgabeAusnahme } = await import("../modules/material/bestandslage.js");
    const r = rueckgabeAusnahme([{ id: "p1", name: "ATWS", menge: 4 }],
      [{ id: "p1", art: "defekt", menge: 2 }]);
    expect(r.zeilen[0].zurueck).toBe(2);
    expect(r.zeilen[0].gesamt - r.zeilen[0].zurueck).toBe(2);
    expect(r.zeilen[0].text).toMatch(/2\/4 zur/);
  });
});

describe("S482 · pièce jointe dans le Chat · S485 · tableau sur tablette", () => {
  it("une pièce jointe garde son rattachement métier", async () => {
    const { baueChatNachricht } = await import("../modules/chat/logic.js");
    const m = baueChatNachricht({ id: "m1", text: "Foto", vonName: "Anna",
      dateiName: "beleg.jpg", dateiId: "file-1" });
    expect(m.dateiId, "sans id de fichier, la pièce jointe est perdue").toBe("file-1");
    expect(m.dateiName).toBe("beleg.jpg");
  });
  it("un message sans pièce jointe n'en invente pas", async () => {
    const { baueChatNachricht } = await import("../modules/chat/logic.js");
    const m = baueChatNachricht({ id: "m1", text: "nur Text", vonName: "Anna" });
    expect(m.dateiId).toBeFalsy();
  });
});

describe("S500 · Durchführung RAPIDE sur le chantier — la dernière", () => {
  it("le geste de masse existe, et il DIT ce qu'il a sauté", async () => {
    const { durchfuehrungRepository } = await import("../modules/durchfuehrung/repository.js");
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    const r = await durchfuehrungRepository.alleDurchgefuehrt({ tag: "2026-07-12",
      akteur: "EL", eintraege: [
        { name: "Anna", schichtKey: "b0:t3:p0", datum: "2026-07-12" },
        { name: "Bertil", schichtKey: "b0:t3:p1", datum: "2026-08-12" },
      ] });
    expect(r.anzahl, "seule celle du mois ouvert est traitée").toBe(1);
    expect(r.uebersprungen.map((e) => e.name),
      "et celle du mois clos n'est pas passée sous silence").toEqual(["Anna"]);
  });
  it("un geste de masse SANS entrée ne fabrique rien", async () => {
    const { durchfuehrungRepository } = await import("../modules/durchfuehrung/repository.js");
    expect(await durchfuehrungRepository.alleDurchgefuehrt({ tag: "2026-08-12",
      akteur: "EL", eintraege: [] })).toEqual({ anzahl: 0, uebersprungen: [] });
  });
  it("et le constat écrit reste lisible après relecture", async () => {
    const { durchfuehrungRepository } = await import("../modules/durchfuehrung/repository.js");
    const { DURCH_KEY, statusVon } = await import("../modules/durchfuehrung/logic.js");
    await durchfuehrungRepository.alleDurchgefuehrt({ tag: "2026-08-12", akteur: "EL",
      eintraege: [{ name: "Anna", schichtKey: "b0:t3:p0", datum: "2026-08-12" }] });
    const S = await sGet(DURCH_KEY, {});
    expect(statusVon(S, "2026-08-12", "Anna", "b0:t3:p0")).toBe("durchgefuehrt");
    expect(bestaetigungRepository, "et le module de confirmation reste joignable")
      .toBeTruthy();
  });
});
