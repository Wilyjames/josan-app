// ============================================================
//  BUGS-947 / L11 · LE HIGH DE L'HEURE DE BERLIN, ET LES DIX MEDIUM
//  D'ECRAN QUI RESTAIENT SANS BANC PROPRE.
//
//  POURQUOI CE BANC LIT DE LA SOURCE. La maison n'a NI jsdom NI
//  testing-library (banc S42, 06.09) : une promesse d'ecran se mesure par
//  lecture de la source et par `renderToStaticMarkup`, et c'est ainsi que
//  les bancs du depot mesurent les ecrans depuis le 02.09. Chaque fois
//  qu'une part du defaut est PURE, elle est jouee pour de vrai — c'est le cas
//  de S139-5 (l'heure de Berlin) et de S193-1 (le juge « juge et partie »).
//
//  TROIS FAMILLES :
//    · UN INSTANT N'EST PAS UNE HEURE LOCALE — S139-5 (HIGH) : tous les
//      horodatages du lecteur de rapports etaient affiches en UTC, donc une
//      a deux heures faux, et le 29.09 a 23h30 Z s'affichait le 29 alors
//      qu'a Berlin il est deja le 30 a 01h30.
//    · UNE CLOTURE QUI SE FIE A UN ETAT PERIME — S139-7, S142-4, S193-5 :
//      trois televersements qui repartaient de la liste capturee AVANT
//      l'attente, donc perdaient la piece d'a cote ; et un brouillon qui
//      gardait des pieces deja attachees apres un echec partiel.
//    · UN SILENCE QUI PASSE POUR UN SUCCES — S140-2, S140-6, S140-8,
//      S099-2, S099-3, S099-6, S193-1.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisNaechsteFunktion, bisMarke } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import process from "node:process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { berlinZeit } from "../../../lib/dates.js";
import { darfAbteilungChat, CHAT_ALLES_LESER } from "../../../modules/chat/logic.js";
import { aufgabeStatusFehler } from "../../../modules/todo/aufgabe.js";

const lies = (...teile) => readFileSync(path.join(process.cwd(), "src", ...teile), "utf8");
/** La source SANS ses commentaires : un banc ne doit pas se satisfaire du
 *  commentaire qui DECRIT le geste a la place du geste.
 *  Le `/* …` ne se cherche qu'EN DEBUT DE LIGNE : un retrait global emporte
 *  aussi les `/` et `*` d'une expression (une division suivie d'une
 *  multiplication, une classe CSS, un chemin) et mange alors des centaines de
 *  lignes de code sans rien dire — c'est exactement le genre de banc qui passe
 *  au vert en ne mesurant plus rien. */
const ohneKommentar = (t) => t
  .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
  .replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, "")
  .replace(/^[ \t]*\/\/.*$/gm, "");

const BERICHT_LESER = ohneKommentar(lies("modules", "koordination", "components", "BerichtLeser.jsx"));
const ENTSCHEIDUNGSFELD = ohneKommentar(lies("modules", "koordination", "components", "Entscheidungsfeld.jsx"));
const GF_COCKPIT = ohneKommentar(lies("modules", "koordination", "components", "GfCockpit.jsx"));
const WAECHTER = ohneKommentar(lies("modules", "koordination", "components", "KoordinationWaechter.jsx"));
const TEAMLEITER = ohneKommentar(lies("modules", "koordination", "components", "TeamleiterBereich.jsx"));
const TODO_ECKE = ohneKommentar(lies("modules", "todo", "components", "TodoEcke.jsx"));
const DISPO_FAEDEN = ohneKommentar(lies("modules", "chat", "components", "DispoChatFaeden.jsx"));
const CHAT_REPO = ohneKommentar(lies("modules", "chat", "repository.js"));

/** L'heure de Berlin, lue par Intl avec la zone NOMMEE : ce banc ne peut pas
 *  passer au vert parce que la machine qui le joue serait a Berlin. */
const BERLIN = (iso) => new Intl.DateTimeFormat("de-DE", {
  timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric",
  hour: "2-digit", minute: "2-digit", hour12: false,
}).format(new Date(iso));

describe("BUGS-947 L11 · le decoupage de ce banc est valide", () => {
  // Sans cette garde, un retrait de commentaires trop large viderait les
  // sources et TOUTES les mesures qui suivent passeraient au vert sur du vide.
  it("les huit sources lues gardent bien leur code", () => {
    // La borne de chacun est sa taille REELLE, pas un chiffre rond : la
    // sentinelle est un fichier de trente lignes de code sous cinq mille
    // signes de doctrine, les autres sont des ecrans entiers.
    const paires = [["BerichtLeser", BERICHT_LESER, 10000],
      ["Entscheidungsfeld", ENTSCHEIDUNGSFELD, 8000],
      ["GfCockpit", GF_COCKPIT, 20000], ["KoordinationWaechter", WAECHTER, 1200],
      ["TeamleiterBereich", TEAMLEITER, 40000], ["TodoEcke", TODO_ECKE, 20000],
      ["DispoChatFaeden", DISPO_FAEDEN, 10000], ["chat/repository", CHAT_REPO, 30000]];
    for (const [nom, src, borne] of paires) {
      expect(src.length, `${nom} a perdu du code au retrait des commentaires`)
        .toBeGreaterThan(borne);
      expect(src, `${nom} a perdu ses imports`).toContain("import ");
    }
  });
});

// ------------------------------------------------------------
//  S139-5 (HIGH) — un instant n'est pas une heure locale
// ------------------------------------------------------------
describe("BUGS-947 L11 · S139-5 — les horodatages du lecteur de rapports sont a l'heure de Berlin", () => {
  it("le cas exact du constat : 29.09 23h30 Z, c'est le 30.09 a Berlin", () => {
    const s = berlinZeit("2026-09-29T23:30:00.000Z");
    expect(s, "l'horodatage est reste en UTC").toContain("30.09.2026");
    expect(s).toContain("01:30");
  });

  it("l'heure d'ETE et l'heure d'HIVER sont toutes deux justes (+2 / +1)", () => {
    expect(berlinZeit("2026-07-01T12:00:00.000Z")).toContain("14:00");
    expect(berlinZeit("2026-01-15T12:00:00.000Z")).toContain("13:00");
  });

  it("et c'est la MEME chose qu'Intl avec la zone nommee — sous n'importe quel TZ", () => {
    for (const iso of ["2026-09-29T23:30:00.000Z", "2026-03-29T00:30:00.000Z",
      "2026-10-25T00:30:00.000Z", "2026-12-31T23:00:00.000Z"]) {
      const ref = BERLIN(iso);
      const mess = berlinZeit(iso);
      expect(mess, `${iso} : l'ecran et Intl ne disent pas la meme heure`)
        .toContain(ref.slice(0, 10));
      expect(mess).toContain(ref.slice(-5));
    }
  });

  it("l'ecran lit bien cette horloge-la, et ne decoupe plus la chaine ISO", () => {
    const a = BERICHT_LESER.indexOf("function zeitText");
    const corps = bisNaechsteFunktion(BERICHT_LESER, a);
    expect(a, "`zeitText` a disparu").toBeGreaterThan(-1);
    expect(corps, "l'horloge de Berlin n'est pas appelee").toContain("berlinZeit(");
    expect(BERICHT_LESER, "l'horloge de Berlin n'est pas importee")
      .toMatch(/import \{[^}]*berlinZeit[^}]*\} from "\.\.\/\.\.\/\.\.\/lib\/dates\.js"/);
  });

  it("un JOUR nu reste un jour : on ne lui invente pas une heure", () => {
    // Les deux formes cohabitent dans les rapports (`datum` est un jour,
    // `erstelltAm` un instant). Inventer 00:00 a un jour nu afficherait une
    // heure que personne n'a saisie.
    const a = BERICHT_LESER.indexOf("function zeitText");
    expect(bisNaechsteFunktion(BERICHT_LESER, a)).toMatch(/length\s*<\s*16|slice\(/);
  });
});

// ------------------------------------------------------------
//  S193-1 (MEDIUM) — le juge « juge et partie », joue
// ------------------------------------------------------------
describe("BUGS-947 L11 · S193-1 — la capacite quand elle est nommee, la personne quand elle ne l'est pas", () => {
  /** Une tache donnee par `buero`, portee par `lohn`, signee « erledigt »
   *  par `wer` dans la capacite `rolle`. */
  const aufgabe = (rolle, wer) => ({
    id: "td-1", titel: "X", besitzerRolle: "lohn", zugewiesenVon: "buero",
    status: "erledigt",
    statusVerlauf: [{ von: "offen", nach: "erledigt", rolle, wer }],
  });
  const urteil = (t, opt) => aufgabeStatusFehler(t, { status: "geprueft", ...opt });

  it("LE TROU DU CONSTAT : meme homme, rolle nommee d'un cote seulement — refuse", () => {
    const f = urteil(aufgabe("buero", "J. Weber"), { rolle: "", wer: "J. Weber" });
    expect(f, "il validait son propre travail par le trou du milieu").toMatch(/gemeldet/);
  });

  it("…et dans l'autre sens : rolle nommee au jugement, pas a la declaration", () => {
    const f = urteil(aufgabe("", "J. Weber"), { rolle: "buero", wer: "J. Weber" });
    expect(f).toMatch(/gemeldet/);
  });

  it("deux roles NOMMES et DIFFERENTS restent deux capacites — le cycle de la maison", () => {
    // Ce que le banc `agenten-aufgabe-rueckmeldung-pruefung` mesure pour les
    // quatorze Abteilungen : le MEME homme rend compte pour son Abteilung,
    // puis juge comme Teamleiter. Refuser sur le seul nom — ce que le rapport
    // d'audit proposait — casse ce cycle-la pour toute la maison.
    const f = urteil(aufgabe("lohn", "J. Weber"), { rolle: "buero", wer: "J. Weber" });
    expect(f, "le cycle a deux capacites a ete casse").toBe(null);
  });

  it("le MEME role des deux cotes reste refuse — la garde d'hier", () => {
    expect(urteil(aufgabe("buero", "J. Weber"), { rolle: "buero", wer: "A. Lopez" }))
      .toMatch(/gemeldet/);
  });

  it("deux personnes DIFFERENTES, aucune rolle nommee : rien a refuser", () => {
    expect(urteil(aufgabe("", "J. Weber"), { rolle: "", wer: "A. Lopez" })).toBe(null);
  });

  it("le poseur qui porte lui-meme la tache garde son exception nommee", () => {
    const t = { ...aufgabe("buero", "J. Weber"), besitzerRolle: "buero", zugewiesenVon: "buero" };
    expect(aufgabeStatusFehler(t, { status: "geprueft", rolle: "", wer: "J. Weber" }),
      "personne d'autre ne peut signer : la porte doit laisser passer").toBe(null);
  });
});

// ------------------------------------------------------------
//  S099-2 / S099-3 / S099-6 — le bureau repond a son propre courrier
// ------------------------------------------------------------
describe("BUGS-947 L11 · S099-2 — le droit d'ecrire sur un fil d'Abteilung est le LIEN DIRECT", () => {
  it("les profils de la boite ont bien ce droit sur LEUR Abteilung", () => {
    // `darfDispoChatSchreiben`, que l'ecran interrogeait, ne donne le droit
    // qu'aux roles ayant un droit d'ecriture sur le plan ou le materiel :
    // lohn, fuhrpark, verwaltung, unterkunft et lnb n'en ont aucun et
    // recevaient la banniere « lecture seule » sur leur propre boite.
    for (const r of ["lohn", "fuhrpark", "verwaltung", "unterkunft"]) {
      expect(darfAbteilungChat(r, r), `${r} ne peut pas repondre a son courrier`).toBe(true);
    }
  });

  it("…et personne ne s'invite sur l'Abteilung d'un autre", () => {
    expect(darfAbteilungChat("lohn", "unterkunft")).toBe(false);
    expect(darfAbteilungChat("statistiker", "lohn")).toBe(false);
  });

  it("les deux lecteurs de toute la maison gardent leur droit", () => {
    for (const r of CHAT_ALLES_LESER) expect(darfAbteilungChat(r, "lohn")).toBe(true);
  });

  it("l'ECRAN pose desormais la meme question que la PORTE (Q30/A1)", () => {
    expect(DISPO_FAEDEN, "l'ecran n'interroge pas le lien direct")
      .toContain("darfAbteilungChat(drole, faden.abteilungId)");
    expect(CHAT_REPO, "la porte n'interroge pas le lien direct")
      .toContain("darfAbteilungChat(drole, t.abteilungId)");
  });
});

describe("BUGS-947 L11 · S099-3 — un fil sans semaine ne fait plus tomber l'ecran", () => {
  it("`wochentage` et `team` sont lus avec un repli", () => {
    const a = DISPO_FAEDEN.indexOf("function FadenMeta");
    const corps = bisNaechsteFunktion(DISPO_FAEDEN, a);
    expect(a, "`FadenMeta` a disparu").toBeGreaterThan(-1);
    expect(corps, "`faden.wochentage.length` jette encore sur un fil du Posteingang")
      .not.toMatch(/faden\.wochentage\.length/);
    expect(corps).toMatch(/wochentage\s*\|\|\s*\[\]|\(faden\.wochentage\s*\|\|/);
  });

  it("l'ecran qui passait un fil sans semaine existe toujours (le cas est reel)", () => {
    const posteingang = ohneKommentar(lies("modules", "chat", "components", "DispoPosteingang.jsx"));
    const a = posteingang.indexOf("<DispoFaden");
    expect(a, "l'appelant du constat a disparu").toBeGreaterThan(-1);
    expect(bisMarke(posteingang, a, "/>"), "le fil porte bien `abteilungId`")
      .toContain("abteilungId:");
  });
});

describe("BUGS-947 L11 · S099-6 — un `null` ne se met pas en cache pour la session", () => {
  it("seul un uuid REEL entre au cache", () => {
    const a = CHAT_REPO.indexOf("async function konvUuid(");
    const corps = CHAT_REPO.slice(a, CHAT_REPO.indexOf("\n}", a));
    expect(a).toBeGreaterThan(-1);
    expect(corps, "un echec passager coupait le fil pour toute la session")
      .toContain("if (uuid) konvUuidCache.set(s, uuid)");
    // La forme fautive etait l'affectation NUE, sans condition.
    expect(corps.replace(/if \(uuid\) konvUuidCache\.set\(s, uuid\);/g, ""),
      "le `null` est encore mis en cache").not.toContain("konvUuidCache.set(s, uuid)");
  });
});

// ------------------------------------------------------------
//  Trois televersements qui repartaient d'un etat perime
// ------------------------------------------------------------
describe("BUGS-947 L11 · S139-7 / S142-4 / S193-5 — une liste se batit sur l'etat COURANT", () => {
  it("S142-4 — TeamleiterBereich : `dateien` se complete par un setter a jour, sous try/catch", () => {
    // La forme fautive, nommee : `patch({ dateien: [...(f.dateien || []), …] })`
    // — elle lit le `f` CAPTURE au rendu qui a fabrique ce gestionnaire, donc
    // deux televersements rapproches repartent du MEME etat et le premier est
    // perdu. On cherche la forme fautive, puis la bonne.
    expect(TEAMLEITER, "la liste repart encore de la capture du rendu")
      .not.toMatch(/dateien:\s*\[\s*\.\.\.\(f\.dateien/);
    expect(TEAMLEITER, "le setter a jour n'ecrit pas la liste des pieces")
      .toMatch(/setF\(\(x\) => \(\{ \.\.\.x, dateien: \[\.\.\.\(x\.dateien \|\| \[\]\)/);
    expect(TEAMLEITER, "la seconde porte de piece jointe repart aussi d'une capture")
      .not.toMatch(/dateien:\s*\[\s*\.\.\.\(f\.dateien/);
    // ② l'echec se DIT : `prepFile`/`saveFile` sous try, et un toast.
    const a = TEAMLEITER.indexOf("saveFile(id, bereit)");
    expect(a, "le televersement a disparu").toBeGreaterThan(-1);
    const autour = TEAMLEITER.slice(Math.max(0, a - 700), a + 700);
    expect(autour, "une panne de televersement reste sans mot")
      .toMatch(/catch[\s\S]{0,200}toast/);
  });

  it("S193-5 — TodoEcke : `anlagen` aussi, par un setter capable de mise a jour", () => {
    expect(TODO_ECKE, "`patch` ne sait pas recevoir une fonction")
      .toMatch(/typeof p === "function"/);
    expect(TODO_ECKE, "la liste des pieces repart de la capture du rendu")
      .not.toMatch(/anlagen:\s*\[\s*\.\.\.\(f\.anlagen/);
    expect(TODO_ECKE, "le setter a jour n'ecrit pas la liste des pieces")
      .toMatch(/patch\(\(x\) => \(\{\s*anlagen: \[\.\.\.\(\(x && x\.anlagen\) \|\| \[\]\)/);
  });

  it("S139-7 — BerichtLeser : les pieces DEJA passees sortent du brouillon en cas d'echec", () => {
    const a = BERICHT_LESER.indexOf("const fertig = []");
    expect(a, "aucune liste des pieces reellement passees").toBeGreaterThan(-1);
    const corps = bisNaechsteFunktion(BERICHT_LESER, a);
    expect(corps, "le brouillon garde encore les pieces deja attachees")
      .toMatch(/setEntwurf\(\s*\(?\s*\w+\s*\)?\s*=>[\s\S]{0,160}fertig/);
  });
});

// ------------------------------------------------------------
//  Un silence qui passe pour un succes
// ------------------------------------------------------------
describe("BUGS-947 L11 · S140-2 — la trace qui echoue ne dement pas l'ecriture qui a eu lieu", () => {
  it("`logEreignis` a son propre try/catch, hors de celui du geste", () => {
    const a = ENTSCHEIDUNGSFELD.indexOf("logEreignis(");
    expect(a).toBeGreaterThan(-1);
    const autour = ENTSCHEIDUNGSFELD.slice(Math.max(0, a - 400), a + 400);
    expect(autour, "une trace ratee dit encore « nicht gespeichert »")
      .toMatch(/try\s*\{[\s\S]{0,400}logEreignis\([\s\S]{0,400}catch/);
  });
});

describe("BUGS-947 L11 · S140-6 — un zero qui n'a pas ete mesure n'est pas un zero", () => {
  it("le cockpit porte un drapeau de mesure manquee", () => {
    expect(GF_COCKPIT, "`catch {}` rend encore des zeros pour des mesures")
      .toContain("geldFehler");
    const a = GF_COCKPIT.indexOf("geldFehler = false");
    expect(a, "le drapeau n'est jamais arme").toBeGreaterThan(-1);
    expect(bisNaechsteFunktion(GF_COCKPIT, a), "le drapeau n'est pas leve dans le catch")
      .toMatch(/catch[\s\S]{0,200}geldFehler = true/);
  });

  it("…et l'ecran LIT ce drapeau : les montants disent « nicht gemessen »", () => {
    // Un drapeau que rien ne lit est une protection qui ne peut jamais jouer.
    expect(GF_COCKPIT, "le drapeau n'est lu par aucun rendu")
      .toContain("const geldStumm = !!zahlen.geldFehler");
    expect(GF_COCKPIT, "les montants ne passent pas par le filtre de la mesure")
      .toMatch(/const geld = \(wert\) => \(geldStumm \? tt\("nicht gemessen"\) : euro\(wert\)\)/);
    // 30.10.2026 · K4-Lücke G15 : Kosten et Gewinn contiennent le Lohn ; ils passent par
    // `geldMitLohn`, qui se tait AUSSI quand le Lohn manque — et toujours quand `geldStumm`.
    expect(GF_COCKPIT, "geldMitLohn ne se tait plus avec geldStumm")
      .toMatch(/const lohnStumm = geldStumm \|\| !!zahlen\.lohnFehlt; const geldMitLohn = \(wert\) => \(lohnStumm \? tt\("nicht gemessen"\) : euro\(wert\)\)/);
    for (const champ of ["geld(k.erloese)", "geldMitLohn(k.kostenGesamt)", "geldMitLohn(k.gewinn)",
      "geld(p.betrag)"]) {
      expect(GF_COCKPIT, `${champ} chiffre encore une mesure qui n'a pas eu lieu`)
        .toContain(champ);
    }
  });

  it("…et la MARGE se tait : un pourcentage de zeros non mesures est faux", () => {
    // K4-Lücke G15 : `lohnStumm` (= geldStumm || Lohn fehlt) — la marge se tait dans les deux cas.
    expect(GF_COCKPIT).toContain("const lohnStumm = geldStumm || !!zahlen.lohnFehlt;");
    expect(GF_COCKPIT).toContain("!lohnStumm && k.marge != null");
  });

  it("le libelle est celui que la maison emploie DEJA (aucune clef neuve a i18n)", () => {
    // CONSIGNES : interdit d'ajouter une clef a `src/i18n.js` hors du lot L02.
    // « nicht gemessen » est deja employe par LageMitarbeiter, Lage et
    // NachweisPanel — on reprend le mot de la maison.
    const lage = lies("modules", "smart", "components", "Lage.jsx");
    expect(lage, "le libelle de reference a disparu de la maison")
      .toContain('tt("nicht gemessen")');
    expect(GF_COCKPIT).toContain('tt("nicht gemessen")');
  });
});

describe("BUGS-947 L11 · S140-8 — une signature qui a echoue se rejoue", () => {
  it("le `.catch` remet la signature a zero pour que le tour suivant reessaie", () => {
    const a = WAECHTER.indexOf("zuletzt.current = null");
    expect(a, "la meme signature n'est jamais reessayee apres un echec").toBeGreaterThan(-1);
    const autour = WAECHTER.slice(Math.max(0, a - 500), a + 200);
    expect(autour, "la remise a zero n'est pas dans le chemin d'echec").toMatch(/catch/);
  });
});
