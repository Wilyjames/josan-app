// ============================================================
//  11.11.2026 · M1.c-kraft · LOT 2 — revue complète, écrans libres.
//
//  K1 (MAJEUR) MeineAnfragen : la porte « Beleg senden » suivait le prédicat
//     de la RELANCE (`belegFehlt`), pas ce que le magasin accepte. Depuis
//     AUD-D11-307 un Beleg « ne manque pas » avant la Fahrt : l'homme payé
//     aujourd'hui pour la Schicht de demain, qui tanke ce soir (« Erst
//     anfragen, dann tanken »), n'avait AUCUNE porte jusqu'à minuit. Idem
//     quand une Rückzahlung est ouverte et que le ticket est retrouvé
//     (le magasin le prend : audit-kosten k03b).
//  K2 (MAJEUR) BelegUpload : supprimer un fichier relançait une lecture OCR
//     SANS compteur de course (S148-7 ne gardait que l'ajout) : la lecture
//     des 3 tickets, plus lente, écrasait celle des 2 restants et partait
//     avec le Beleg.
//  K3 BelegUpload : le bouton se réarmait à l'accusé d'écriture, formulaire
//     encore plein → 2e tap = 2e jeu d'octets + « Tankbeleg bereits eingereicht »
//     juste après « Beleg gesendet — danke! ».
//  K4 TransaktionsChat : fermer un fil ouvert d'office ne le marquait pas lu.
//  K5 KraftstoffLeitstand : « 1 Belege offen », « 1 Rückzahlungen offen ».
//  K6 LeitstandDoppelbelege : après un refus du magasin, la liste périmée restait.
//  K7 FahrtenWahl : jour de semaine non traduit ; FreigabeFahrten : « 1 Fahrten »,
//     cible de 36 px ; MeineAnfragen : couleur en dur.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { belegFehlt } from "../logic.js";
import { belegTuerOffen, sendeKnopfGesperrt } from "../belegTuer.js";
import { leitstandKopfSatz } from "../leitstandKopf.js";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const MEINE = lies("../components/MeineAnfragen.jsx");
const UPLOAD = MEINE.slice(MEINE.indexOf("export function BelegUpload("), MEINE.indexOf("export function BelegNachreichen("));
const CHAT = lies("../components/TransaktionsChat.jsx");
const LEIT = lies("../components/KraftstoffLeitstand.jsx");
const DOPP = lies("../components/LeitstandDoppelbelege.jsx");

const JETZT = new Date("2026-11-11T18:00:00+01:00");
const basis = (extra = {}) => ({ id: "a1", status: "ausgezahlt", schichtInfo: { datum: "11.11.26" },
  transaktion: { id: "t1", betrag: 24 }, beleg: { status: "fehlt" }, ...extra });

describe("K1 · la porte du Beleg suit ce que le magasin accepte", () => {
  it("Schicht de DEMAIN, payé aujourd'hui : pas de relance, mais la porte est ouverte", () => {
    const a = basis({ schichtInfo: { datum: "12.11.26" } });
    expect(belegFehlt(a, JETZT), "AUD-D11-307 reste : rien ne « manque » avant la Fahrt").toBe(false);
    expect(belegTuerOffen(a, JETZT)).toBe(true);
  });
  it("Rückzahlung ouverte, ticket retrouvé : la porte est ouverte", () => {
    const a = basis({ rueckzahlungStatus: "offen" });
    expect(belegFehlt(a, JETZT)).toBe(false);
    expect(belegTuerOffen(a, JETZT)).toBe(true);
  });
  it("le cas ordinaire (Beleg manquant, Schicht passée) reste ouvert", () => {
    expect(belegFehlt(basis(), JETZT)).toBe(true);
    expect(belegTuerOffen(basis(), JETZT)).toBe(true);
  });
  it("témoins fermés : pas d'argent parti, 0 €, Belegverlust, fehlendes Geld, Rückzahlung soldée, Beleg déjà là", () => {
    expect(belegTuerOffen({ id: "x", status: "eingereicht" }, JETZT)).toBe(false);
    expect(belegTuerOffen(basis({ transaktion: { id: "t", betrag: 0 } }), JETZT)).toBe(false);
    expect(belegTuerOffen(basis({ belegVerlust: { grund: "x" } }), JETZT)).toBe(false);
    expect(belegTuerOffen(basis({ fehlendesGeld: true }), JETZT)).toBe(false);
    expect(belegTuerOffen(basis({ rueckzahlungStatus: "erledigt" }), JETZT)).toBe(false);
    expect(belegTuerOffen(basis({ beleg: { status: "eingereicht" } }), JETZT)).toBe(false);
    expect(belegTuerOffen(null, JETZT)).toBe(false);
  });
  it("MeineAnfragen monte le dépôt sur la porte, la puce rouge reste sur `belegFehlt`", () => {
    expect(MEINE).toMatch(/const tuer = belegTuerOffen\(a\);/);
    expect(MEINE).toMatch(/\{tuer && !nurLesen && <BelegUpload anfrage=\{a\} faellig=\{fehlt\}/);
    expect(MEINE).not.toMatch(/\{fehlt && !nurLesen && <BelegUpload/);
    expect(UPLOAD, "avant la Fahrt, l'en-tête ne dit pas « fehlt »").toMatch(/faellig \? tt\("Tankbeleg fehlt"\) : tt\("Tankbeleg einreichen"\)/);
  });
});

describe("K2 · une seule lecture OCR a le droit d'écrire, ajout COMME suppression", () => {
  it("BelegUpload n'appelle `erkenneDateien` qu'à un endroit, gardé par le compteur", () => {
    expect((UPLOAD.match(/erkenneDateien\(/g) || []).length).toBe(1);
    expect(UPLOAD).toMatch(/const lesen = \(liste\) => \{\s*const n = \+\+ocrLauf\.current;/);
    expect(UPLOAD).toMatch(/if \(n !== ocrLauf\.current\) return;/);
  });
  it("la suppression passe par la même lecture, et vider la liste arrête « wird gelesen »", () => {
    expect(UPLOAD).toMatch(/const rest = fotos\.filter\(\(_, j\) => j !== i\);[\s\S]{0,200}lesen\(rest\);/);
    expect(UPLOAD).toMatch(/if \(!liste\.length\) \{ setOcrLaeuft\(false\); return; \}/);
  });
});

describe("K3 · « Beleg senden » ne se réarme pas sur un formulaire déjà parti", () => {
  it("fermé pendant l'envoi, fermé APRÈS l'accusé, fermé sans pièce ou sans montant", () => {
    const voll = { fotos: [{ name: "a.jpg" }], betrag: "24" };
    expect(sendeKnopfGesperrt({ ...voll, busy: false, gesendet: false })).toBe(false);
    expect(sendeKnopfGesperrt({ ...voll, busy: true, gesendet: false })).toBe(true);
    expect(sendeKnopfGesperrt({ ...voll, busy: false, gesendet: true })).toBe(true);
    expect(sendeKnopfGesperrt({ fotos: [], betrag: "24", busy: false, gesendet: false })).toBe(true);
    expect(sendeKnopfGesperrt({ fotos: voll.fotos, betrag: "  ", busy: false, gesendet: false })).toBe(true);
  });
  it("l'accusé d'écriture pose `gesendet`, et le bouton le lit", () => {
    expect(UPLOAD).toMatch(/quittiert = true;\s*setGesendet\(true\);/);
    expect(UPLOAD).toMatch(/disabled=\{sendeKnopfGesperrt\(\{ busy, gesendet, fotos, betrag \}\)( \|\| vorbereitung > 0)?\}/);   // HOTFIX TANKBELEG 07.12 : + l'attente de la préparation
  });
});

describe("K4 · fermer un fil, c'est l'avoir lu", () => {
  it("`umschalten` avance la marque dans les deux sens", () => {
    expect(CHAT).toMatch(/const umschalten = \(\) => \{\s*if \(letzter\) \{/);
    expect(CHAT).not.toMatch(/if \(!offen && letzter\) \{/);
  });
});

describe("K5 · l'en-tête du Leitstand compte au singulier", () => {
  const tt = (s) => s;
  it("1 Beleg offen, 1 Rückzahlung offen, 1 neue Anfrage", () => {
    expect(leitstandKopfSatz({ offen: 1, belege: 1, zuordnung: 0, rueck: 1 }, tt))
      .toBe("1 neue Anfrage · 1 Beleg offen · 1 Rückzahlung offen");
  });
  it("le pluriel ne bouge pas, et rien d'ouvert reste « Alles erledigt. »", () => {
    expect(leitstandKopfSatz({ offen: 2, belege: 3, zuordnung: 4, rueck: 2 }, tt))
      .toBe("2 neue Anfragen · 3 Belege offen · 4 zuzuordnen · 2 Rückzahlungen offen");
    expect(leitstandKopfSatz({ offen: 0, belege: 0, zuordnung: 0, rueck: 0 }, tt)).toBe("Alles erledigt.");
  });
  it("KraftstoffLeitstand lit cette phrase", () => {
    expect(LEIT).toMatch(/satz=\{(?:lt\.gelesen === false \? "—" : )?leitstandKopfSatz\(/);   // Z1 audit-fix 13.12 : non lu → « — »
    expect(LEIT).not.toContain('tt("Belege offen")}`');
  });
});

describe("K6 · un refus du magasin relit la liste des Doppelbelege", () => {
  it("les deux gestes appellent `fertig()` aussi dans le catch", () => {
    expect((DOPP.match(/catch \(e\) \{ toast && toast\(e\.message, "err"\); fertig\(\); \}/g) || []).length).toBe(2);
  });
});

describe("K7 · petits défauts d'écran", () => {
  it("FahrtenWahl traduit le jour de semaine", () => {
    expect(lies("../components/FahrtenWahl.jsx")).toMatch(/<b>\{DAYS\[s\.tag\] \? tt\(DAYS\[s\.tag\]\) : ""\}<\/b>/);
  });
  it("FreigabeFahrten : « 1 Fahrt », et la cible fait la taille du doigt", () => {
    const f = lies("../components/FreigabeFahrten.jsx");
    expect(f).toMatch(/aria-label=\{`\$\{k\} \$\{tt\(k === 1 \? "Fahrt" : "Fahrten"\)\}`\}/);
    expect(f).not.toContain("calc(var(--tap) - 8px)");
  });
  it("MeineAnfragen : plus de couleur en dur pour « unsicher »", () => {
    expect(MEINE).not.toContain("#B4530A");
  });
});
