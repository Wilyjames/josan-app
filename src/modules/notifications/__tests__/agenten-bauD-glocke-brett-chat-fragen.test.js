// ============================================================
//  RONDE DES AUDITS · 04.09.2026 — LA CLOCHE, LE BRETT ET LE CHAT
//  DEMANDENT AVANT D'EMPORTER.
//
//  RÈGLE (1) DE WILFRID (04.09.2026, 13 h 30) : avant un acte irréversible —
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
//  depuis la décision de Wilfrid du 02.09 (les 245) :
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
    expect(b).toMatch(/\}\)\) return;\s*\n\s*onKorrigieren\(n, "quittung", grund\)/);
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
    // 15.10.2026 · D1 — CES TROIS ASSERTIONS ÉTAIENT COLLÉES À L'ARITÉ EXACTE
    //  DES APPELS, ET UN TROISIÈME ARGUMENT LÉGITIME LES A CASSÉES. D-IDEM a
    //  ajouté `clientRequestId` à la chaîne entière (écran → hook → porte) :
    //  `an.loeschen(a.id, r.text)` est devenu
    //  `an.loeschen(a.id, r.text, delRuf(a.id))`, et le `\)` que ces regex
    //  exigeaient juste après le motif n'y est plus. **Le motif traverse
    //  toujours** — la claim de cette clause est intacte, c'est sa FORME de
    //  mesure qui était trop serrée. Même famille que la fenêtre de 1 200
    //  caractères d'`agenten-r17` et que les instruments à numéro de ligne :
    //  UNE ASSERTION QUI ÉPOUSE L'ARITÉ MESURE L'ARITÉ, PAS LA PROMESSE.
    //  On exige donc que le motif soit LÀ, À SA PLACE, sans interdire qu'on
    //  passe davantage après lui — et chaque forme est suivie de son TÉMOIN
    //  CONTRAIRE, pour qu'un relâchement ne devienne pas un vert vide.
    const PASSE_LE_MOTIF = /an\.loeschen\(\s*a\.id\s*,\s*r\.text\b/;
    expect(BRETT, "l'écran passe l'id ET le motif").toMatch(PASSE_LE_MOTIF);
    expect(PASSE_LE_MOTIF.test("await an.loeschen(a.id)"),
      "TÉMOIN : un appel sans motif ne passerait pas").toBe(false);

    const HOOK_PREND_LE_MOTIF = /loeschen: async \(\s*id\s*,\s*grund\b/;
    expect(lis("../../anschlaege/hooks.js"), "le hook prend le motif en second")
      .toMatch(HOOK_PREND_LE_MOTIF);
    expect(HOOK_PREND_LE_MOTIF.test("loeschen: async (id) => {"),
      "TÉMOIN : un hook sans motif ne passerait pas").toBe(false);

    const repo = lis("../../anschlaege/repository.js");
    // 05.09 (S72) : la porte reçoit aussi les surcharges des Schreibrechte.
    const PORTE_NOMME_SES_CHAMPS = /async loeschen\(\{[^}]*\bvonRolle\b[^}]*\bgrund = null\b[^}]*\bschreibRechte = null\b/;
    expect(repo, "la porte nomme le motif et les surcharges dans ses champs")
      .toMatch(PORTE_NOMME_SES_CHAMPS);
    expect(PORTE_NOMME_SES_CHAMPS.test("async loeschen({ id, von, vonRolle })"),
      "TÉMOIN : une porte sans `grund` ne passerait pas").toBe(false);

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
