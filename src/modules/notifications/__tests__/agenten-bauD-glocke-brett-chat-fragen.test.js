// ============================================================
//  RONDE DES AUDITS · 04.09.2026 — LA CLOCHE, LE BRETT ET LE CHAT
//  DEMANDENT AVANT D'EMPORTER.
//
//  RÈGLE (1) DE LE PROPRIÉTAIRE (04.09.2026, 13 h 30) : avant un acte irréversible —
//  ou simplement très important — la boîte de la maison demande « Bist du
//  sicher ? » et DIT que c'est irréversible. Une corbeille restaurable
//  demande, mais NE dit PAS le mot : promettre l'irréversible là où tout se
//  répare est aussi faux que se taire là où rien ne se répare.
//
//  CE QUI L'A FAIT NAÎTRE — audit-bestaetigung-kacheln-2026-09-04.md :
//    A1-18 `NotificationCenter.jsx:291` 🧹 « Erledigte aufräumen » — « Rien du
//          tout — `frage` n'est pas importé dans le fichier. Le commentaire
//          l.286 le qualifie lui-même de geste le plus destructeur du panneau ».
//    A1-19 `NotificationCenter.jsx:59` ↩ « Quittung zurücknehmen » — « Défait
//          une Bestätigung/Ablehnung DÉJÀ TRANCHÉE via un simple champ de
//          motif en ligne, sans boîte ».
//    A1-29 `chat/MaChatSchichten.jsx:378` 🗑 d'une bulle — « Rien du tout ».
//    A2-35 `anschlaege/SchwarzesBrett.jsx:77` × Löschen — « ni phrase, ni
//          motif ».
//    A2-36 `anschlaege/MaAnschlaege.jsx:34` ↩ Lesebestätigung — « motif via
//          `eingabe`, pas de phrase ; efface une signature déjà posée ».
//  et audit-felder-2026-09-04.md, `MaChatSchichten:386` : la correction d'un
//  message tenait sur une ligne d'`input` alors que le message d'origine
//  s'écrit sur trois.
//
//  UN POINT DE L'AUDIT EST REFUSÉ, PIÈCE EN MAIN — et ce banc le fige :
//  A2-35 écrit « l'annonce et ses Lesebestätigungen partent ». C'est faux
//  depuis la décision de le propriétaire du 02.09 (les 245) :
//  `anschlaegeRepository.loeschen` GARDE les signatures et le dit dans son
//  Verlauf (`signaturenBehalten: true`). La boîte doit donc dire ce qui part
//  ET ce qui reste — écrire l'inverse aurait été la faute même du n°145.
//
//  Ces cinq gestes vivent dans des composants à hooks montés au milieu
//  d'écrans complets : le banc lit la SOURCE et vérifie l'ORDRE — la question
//  avant l'acte — comme n°145 et n°158.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lis = (rel) => readFileSync(
  new URL(rel, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "utf8");
const NC = lis("../components/NotificationCenter.jsx");
const CHAT = lis("../../chat/components/MaChatSchichten.jsx");
const BRETT = lis("../../anschlaege/components/SchwarzesBrett.jsx");
const MA_AN = lis("../../anschlaege/components/MaAnschlaege.jsx");

/** Le geste entier autour d'un titre de boîte : de `frage({` jusqu'à l'acte. */
function bloc(src, titre, longueur = 900) {
  const i = src.indexOf(titre);
  expect(i, `repère introuvable : ${titre}`).toBeGreaterThan(0);
  const debut = src.lastIndexOf("frage({", i);
  expect(debut, `aucun frage({ ne porte ${titre}`).toBeGreaterThan(0);
  return src.slice(debut, i + longueur);
}

// ------------------------------------------------------------
//  LA CLOCHE
// ------------------------------------------------------------
describe("NOTIFICATIONS · la cloche demande avant de balayer", () => {
  it("A1-18 · `frage` est enfin importé dans le fichier", () => {
    expect(NC, "l'audit §G l'a sondé : aucun import de frage")
      .toMatch(/import \{ frage \} from "\.\.\/\.\.\/\.\.\/lib\/frage\.js"/);
  });

  it("A1-18 · la question précède le balayage", () => {
    const b = bloc(NC, 'titel: tt("Erledigte Meldungen entfernen?")');
    expect(b).toMatch(/\}\)\) return;\s*\n\s*setRaeumt\(true\);[\s\S]*?aufraeumenAusfuehren/);
    expect(b, "gefahr:false désarmerait le rouge (audit §0.1)").toMatch(/gefahr: true/);
    expect(b, "n°145").toMatch(/okLabel: tt\(/);
  });

  it("A1-18 · le compte annoncé est celui qu'on SAIT — pas une promesse", () => {
    const b = bloc(NC, 'titel: tt("Erledigte Meldungen entfernen?")');
    // Le nombre réellement retiré ne se connaît qu'APRÈS le balayage
    // (`aufraeumenAusfuehren` interroge les faits ouverts). La boîte annonce
    // donc les Meldungen EXAMINÉES, et dit que seules les réglées partent.
    expect(b).toMatch(/\(list \|\| \[\]\)\.length/);
    expect(b, "ce qui part est dit — et ce qui reste aussi")
      .toMatch(/Vorgang selbst bleibt bestehen/);
    expect(b, "audit §0.2 : une des trois phrases").toMatch(/endgültig/);
  });

  it("A1-19 · reprendre une Quittung passe par la boîte, motif compris", () => {
    const b = bloc(NC, 'titel: tt("Quittung zurücknehmen?")');
    expect(b).toMatch(/\}\)\) return;\s*\n\s*if \(await onKorrigieren\(n, "quittung", grund\) === false\) return;/   /* audit 11.11 (mod-notifications) : même ordre, même rigueur — la boîte d'abord, puis le retour, dont la réponse est désormais ATTENDUE (échec → le motif saisi reste) */);
    expect(b, "la Meldung est nommée").toContain("text: n.titel");
    expect(b).toMatch(/gefahr: true/);
    // Le motif était DÉJÀ obligatoire à l'écran (bouton inactif tant qu'il
    // manque) : ce qui manquait était la question, pas le champ.
    expect(NC, "le verrou du motif reste").toMatch(/disabled=\{leer\}/);
    // Révisable depuis les rondes 6-7 → pas de mot d'irréversible.
    expect(b).not.toMatch(/unwiderruflich/);
  });
});

// ------------------------------------------------------------
//  LE CHAT
// ------------------------------------------------------------
describe("CHAT · retirer sa parole se demande", () => {
  it("A1-29 · la question précède `konv.zuruecknehmen`", () => {
    const b = bloc(CHAT, 'titel: tt("Nachricht zurückziehen?")');
    // 23.09.2026 (Gate Sweep ⑤) — la boîte demande le MOTIF (`eingabe`) : la
    // garde lit `a.ok`, et le retrait emporte le mot. Même ordre.
    expect(b).toMatch(/if \(!a \|\| !a\.ok\) return;\s*\n\s*const r = await konv\.zuruecknehmen\(nachrichtId, a\.text/);
    expect(b, "le motif est exigé").toMatch(/eingabe: \{[^}]*pflicht: true/);
    expect(b, "le message retiré est nommé").toContain("nachricht.text");
    expect(b, "n°145").toMatch(/okLabel: tt\(/);
  });

  it("A1-29 · le geste est ATTÉNUÉ — la boîte ne se déclare pas irréversible", () => {
    // §D de l'audit cite ce module en exemple : « un message retiré reste
    // visible Gelöscht ». Dire « unwiderruflich » ici serait un mensonge dans
    // l'autre sens, et le n°145 poursuit les deux.
    const b = bloc(CHAT, 'titel: tt("Nachricht zurückziehen?")');
    expect(b).not.toMatch(/unwiderruflich|endgültig/);
    expect(b, "ce qui reste visible doit être dit").toMatch(/Gelöscht/);
  });

  it("le 🗑 passe le MESSAGE, pas seulement son id — sinon rien à nommer", () => {
    expect(CHAT).toMatch(/onClick=\{\(\) => zieheZurueck\(m\)\}/);
  });

  it("AUDIT DES CHAMPS · corriger un message se fait dans une textarea", () => {
    expect(CHAT, "faute (d) : trois lignes à l'écriture, une à la correction")
      .toMatch(/<textarea className="inp cell chat-ta-ed" rows=\{2\}/);
    expect(CHAT, "la classe existe déjà pour ce cas exact (styles.js:1479)")
      .toContain("chat-ta-ed");
    expect(CHAT, "Shift+Entrée garde le retour à la ligne, comme le compose")
      .toMatch(/e\.key === "Enter" && !e\.shiftKey.*speichereKorrektur/);
  });
});

// ------------------------------------------------------------
//  LE SCHWARZES BRETT
// ------------------------------------------------------------
describe("ANSCHLÄGE · le Brett dit ce qui part et ce qui reste", () => {
  it("A2-35 · la boîte a enfin sa phrase, son motif et son okLabel", () => {
    const b = bloc(BRETT, 'titel: tt("Diesen Anschlag löschen?")');
    expect(b, "audit §0.2").toMatch(/endgültig/);
    expect(b).toMatch(/gefahr: true/);
    expect(b).toMatch(/pflicht: true/);
    expect(b, "avec eingabe, la réponse est { ok, text }").toMatch(/if \(!r\.ok\) return;/);
  });

  it("A2-35 RÉFUTÉ EN PARTIE · la boîte NE dit PAS que les signatures partent", () => {
    const b = bloc(BRETT, 'titel: tt("Diesen Anschlag löschen?")');
    expect(b, "elles restent : `signaturenBehalten: true` dans le repository")
      .toMatch(/Lesebestätigungen bleiben erhalten/);
    const repo = lis("../../anschlaege/repository.js");
    expect(repo, "la décision du 02.09 (les 245) tient toujours")
      .toContain("signaturenBehalten: true");
  });

  it("le MOTIF traverse la porte jusqu'au Verlauf (n°158)", () => {
    // BUGS-947 (rouge deja present sur la base, sous TZ=Berlin comme sous
    // TZ=UTC) — CE BANC CITAIT UNE FORME QUI N'EXISTE PLUS, et il mesurait la
    // bonne chose. Les deux appels ont pris un TROISIEME argument depuis :
    // la clef d'idempotence du retrait (`delRuf(a.id)` a l'ecran,
    // `clientRequestId` au crochet), posee pour qu'un double clic ne compte
    // pas deux retraits. Les regex exigeaient la parenthese fermante
    // IMMEDIATEMENT apres le motif, donc elles interdisaient cette clef.
    // Ce que ce banc garde — le motif ne s'arrete pas a l'ecran, il traverse
    // le crochet et la porte jusqu'au Verlauf — est intact et les quatre
    // lignes ci-dessous le prouvent de bout en bout : l'ecran passe `r.text`
    // en DEUXIEME position, le crochet le nomme `grund` en deuxieme position,
    // la porte l'accepte, et elle l'ecrit au journal. On cesse seulement de
    // figer ce qui vient APRES lui.
    expect(BRETT, "l'ecran passe le motif saisi, en deuxieme position")
      .toMatch(/an\.loeschen\(a\.id, r\.text[,)]/);
    expect(lis("../../anschlaege/hooks.js"), "le crochet le nomme `grund`, en deuxieme position")
      .toMatch(/loeschen: async \(id, grund[,)]/);
    const repo = lis("../../anschlaege/repository.js");
    // 05.09 (S72) : la porte reçoit aussi les surcharges des Schreibrechte.
    // BUGS-947 — meme staleness que ci-dessus : la porte a gagne
    // `clientRequestId` apres coup. On exige les quatre champs qui comptent
    // pour CE banc, sans figer l'accolade fermante.
    expect(repo).toMatch(/async loeschen\(\{ id, von, vonRolle, grund = null, schreibRechte = null[,}]/);
    expect(repo, "un motif qui s'arrête à l'écran n'est pas une trace")
      .toMatch(/grund: \(typeof grund === "string" && grund\.trim\(\)\) \|\| null/);
  });

  it("A2-36 · retirer sa signature : une QUESTION, et ce qu'elle coûte", () => {
    const b = bloc(MA_AN, 'titel: tt("Lesebestätigung zurücknehmen?")');
    expect(b, "le titre n'était même pas une question").toContain("zurücknehmen?");
    expect(b, "audit §0.2").toMatch(/endgültig/);
    expect(b, "et l'effet réel : une nouvelle signature portera la date d'aujourd'hui")
      .toMatch(/heutigen Datum/);
    expect(b).toMatch(/gefahr: true/);
    expect(b).toMatch(/pflicht: true/);
    expect(b, "n°145").toMatch(/okLabel: tt\(/);
  });
});
