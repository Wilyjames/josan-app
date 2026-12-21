// ============================================================
//  SIM5 · 24.10.2026 — LE TEAMLEITER VOIT TOUT, IL N'ECRIT QUE CHEZ LUI.
//
//  ORDRE DE PROPRIETAIRE (24.10, Wortlaut integral) : « modifie les droits du
//  teamleiter... tout ce dont il a acces qui n est pas de son travail il doit
//  juste voir sans pouvoir ecrire et decider.. par exemple le Einsatztabelle
//  il peut voir sans ecrire... tout ce qui n est pas de son travail il doit
//  lire uniquement.. tout ce qui touche les autres profils c est lecture
//  uniquement.. exception faite pour le lohn... et rends ce tableau
//  parametrable pour le teamleiter.. c est un hotfix... »
//
//  CE QUE CE BANC MESURE, ET POURQUOI IL EST LISIBLE A UN SEUL ENDROIT.
//  L'architecture de la maison separe deja les deux droits que l'ordre
//  distingue : LIRE vit dans les vues (`DISPO_ALLOW`), ECRIRE vit dans la
//  matrice (`SCHREIB_BEREICHE`). `mitWache` l'ecrit noir sur blanc
//  (lib/torwache.js) : « une LECTURE ne se refuse pas — le droit de regarder
//  vit dans les vues (DISPO_ALLOW), pas dans la matrice d'ecriture, et un
//  refus pose ici viderait des ecrans entiers ». Retirer le Teamleiter d'un
//  domaine d'ECRITURE lui laisse donc l'ecran et lui retire le geste : c'est
//  mot pour mot « il peut voir sans ecrire ».
//
//  « SON TRAVAIL » NE S'INVENTE PAS — LE CRITERE EST MESURE DANS roles.js.
//  Le fichier porte sa propre regle de construction, posee le 17.09 pour les
//  douze domaines du Gate Sweep (roles.js l.1510-1517) : « CHAQUE LISTE EST
//  UNE MESURE, PAS UN ARBITRAGE : la liste est EXACTEMENT l'ensemble des
//  profils qui peuvent DEJA ouvrir l'ecran du module (DISPO_ALLOW) ». Le
//  Teamleiter est donc dans ces listes PARCE QU'IL VOIT L'ECRAN — et c'est
//  exactement ce que l'ordre du 24.10 declare faux. D'ou les deux familles :
//
//   · IL GARDE L'ECRITURE la ou roles.js porte un ORDRE NOMME qui le designe
//     titulaire du geste (17.09 « le teamleiter peut trancher », 05.09 les
//     Berichte, 24.09 « droit etroit » du LN, 30.09 Wortlaut 270 ④, concept
//     §4 « Le Teamleiter ecrit alors une lecon »), ou la ou le domaine est le
//     SOCLE COMMUN des quinze profils (`ALLE_PROFILE` — roles.js l.1519 :
//     « tout le monde ecrit son message, sa cloche, sa quittance, sa tache »).
//     Le retirer seul de ce socle le mettrait SOUS tous les autres profils,
//     et un domaine ouvert aux quinze n'est le travail de personne d'autre.
//   · IL PERD L'ECRITURE la ou il n'y est que par ricochet de sa vue, dans le
//     metier d'un autre profil : l'Einsatztabelle (que l'ordre NOMME), le
//     Material, la Durchfuehrung, la Zeiterfassung, les Nachtraege, les
//     Antraege, les Abwesenheiten, la Notation, les Projekte.
//
//  LOHN (② de la consigne, decision de la coordination sous mandat) : pour le
//  Teamleiter le Lohn n'est NI ecrit NI LU. MESURE : c'est DEJA l'etat du
//  code, aux deux portes, et ce banc l'EPINGLE pour qu'il le reste.
//
//  CE BANC NE TOUCHE AUCUNE BASE : aucune ecriture, aucun magasin, aucun DOM.
//  Il lit la matrice, les vues, la porte (`torWache`) et la SOURCE de l'ecran.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  SCHREIB_BEREICHE, DISPO_ALLOW, ALLE_PROFILE, DROLE_LABEL,
  darfSchreiben, schreibRollen, unentziehbar, schreibRechteFehler, ansichtenVon,
} from "../lib/roles.js";
import { torWache } from "../lib/torwache.js";
import { setVerlaufAkteur } from "../lib/verlauf.js";
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();

// ------------------------------------------------------------
//  LES DEUX LISTES DE L'ORDRE — le tableau complet du RENDU, en code.
//  Ensemble elles couvrent EXACTEMENT les domaines ou le Teamleiter figurait
//  au standard avant le 24.10 (garde-fou ⑤ ci-dessous : 9 + 23 = 32).
// ------------------------------------------------------------

/** LECTURE SEULE desormais — le metier d'un autre profil. La ligne de
 *  roles.js est citee dans RENDU.md, domaine par domaine. */
const NUR_LESEN = [
  "plan",            // Einsatztabelle — NOMMEE par l'ordre ; metier einsatzleiter
  "material",        // Material — metier material (+ einsatzleiter qui le planifie)
  "nachtrag",        // Nachtraege einreichen — metier projektmanager
  "abwesenheit",     // Abwesenheiten — metier verwaltung / unterkunft / lohn
  "notation",        // Bewertungen & Schuldfrage — « noter un homme, trancher une faute »
  "projekte",        // Projekte & Kataloge — metier projektmanager / statistiker
];

/** IL GARDE L'ECRITURE — ordre nomme, ou socle commun des quinze. */
const EIGEN = [
  // ORDRE NOMME / concept : roles.js le designe titulaire du geste
  "entscheidung", "entscheidung_vorschlag", "ziele", "erfahrung", "verlauf",
  "sakra", "berichte_lesen", "ln_anforderung", "qm_freigabe",
  "nichtkonformitaet", "nichtkonformitaet_massnahme", "nichtkonformitaet_abschluss",
  "kette", "dateien", "anschlaege",
  // ORDRE NOMME, mesure de la seconde passe — ces trois-la, la premiere passe les
  // avait retires par analogie de metier, et trois bancs de la maison l ont
  // attrape. Ils ont raison : `durchfuehrung` et `zeitbefund` sont la CLAUSE 226
  // mot pour mot (roles.js l.1121-1122, « einsatzleiter, TEAMLEITER, lohn, lnb,
  // chefin, master »), et `antraege` est la DECISION S30 — `kannBearbeiten`
  // (modules/antraege/logic.js l.317) le nomme decideur avant tout type.
  "durchfuehrung", "zeitbefund", "antraege",
  // SOCLE COMMUN des quinze profils (ALLE_PROFILE)
  "nachrichten", "koordination", "akte", "dokument-senden", "meldungen",
  "lesequittung", "nichtkonformitaet_melden", "dokumentation",
];

/** Les domaines de la PAIE — ni ecrits ni lus par le Teamleiter (②). */
const LOHN_BEREICHE = ["lohn", "lohn_abzuege", "lohn_export", "abschluss", "buero"];
/** Les VUES de la paie — `loehne` porte les taux horaires (Stundenloehne). */
const LOHN_ANSICHTEN = ["lohn", "lohnauto", "lohnmonat", "loehne"];

/** La matrice des QUATORZE AUTRES profils, relevee AVANT la correction, sur
 *  v2-socle 71d168f34 (`[...standard].filter(r => r !== "teamleiter").sort()`
 *  pour les 51 domaines). Elle est ECRITE ICI, a la main, et non lue d'un
 *  fichier genere : un garde-fou qui se regenere ne garde rien — il suivrait
 *  la faute qu'il doit attraper. C'est la seule chose que ce lot promet aux
 *  quatorze autres profils : pas un octet de changement. */
const BASELINE_AUTRES = {
  "plan": ["chefin","einsatzleiter","master"], "urlaubkonto": ["chefin","lohn","master","verwaltung"] /* 30.10.2026 QCM B7 b (Inhaber) : domaine NEUF, le Teamleiter n y est pas */, "stammdaten_import": ["chefin","master"],   // r35 (28.10.2026, Inhaber) : domaine NEUF, le Teamleiter garde l import ; les quatorze autres : master, chefin
  "material": ["chefin","einsatzleiter","master","material"],
  "fuhrpark": ["chefin","fuhrpark","master"],
  "bestaetigung": ["chefin","einsatzleiter","master"],
  "durchfuehrung": ["chefin","einsatzleiter","lohn","master"],
  "zeitbefund": ["chefin","einsatzleiter","lnb","lohn","master"],
  "nachtrag": ["chefin","master","projektmanager"],
  "nachtrag_entscheiden": ["chefin","master"],
  "abschluss": ["chefin","lohn","master"],
  "ln": ["chefin","lnb","master"],
  "ln_anforderung": ["chefin","lnb","master"],   // 27.10.2026 Inhaber : QM ne réclame plus de LN (« QM schreibt NUR QM-Bereiche »)
  "einsatz_freigabe": ["chefin","einsatzleiter","master"],
  "buero": ["chefin","lohn","master"],
  "kraftstoff": ["chefin","kraftstoff","master"],
  "tankbeleg_zuordnung": ["chefin","kraftstoff","lnb","master"],
  "unterkunft": ["chefin","einsatzleiter","master","unterkunft","verwaltung"],
  "fahrgemeinschaft": ["chefin","einsatzleiter","fahrgemeinschaft","fuhrpark","master"],
  "leitlinien": ["chefin","master"],   // gf38 L5 (13.11.2026, M3.gf38 ; OUI M1 …z2sf ; migration 20261113432570) : domaine NEUF, Unternehmensleitlinien ; le Teamleiter n y est PAS (prouve plus bas)
  "chat_gruppen": ["chefin","einsatzleiter","master"],   // ghbb (A, 07.11, 899831549a) : domaine NEUF, roles.js L1556 ; le Teamleiter y est, les quatorze autres : master, chefin, einsatzleiter
  "dateien": ["chefin","einsatzleiter","fuhrpark","kraftstoff","lnb","lohn","master","verwaltung"],
  "anschlaege": ["chefin","einsatzleiter","master","material","projektmanager","unterkunft","verwaltung"],
  "kosten": ["chefin","master","statistiker"],
  // 27.10.2026 R3.3 Inhaber-Entscheid : domaine NEUF (le dépôt de l agregat state:lohnkosten), pas un domaine qui bouge.
  "lohnkosten_ablage": ["chefin","lohn","master"], "erloes_zuordnung": ["chefin","lnb","master","statistiker"],   // 30.10.2026 QCM A1 (K1-ERLOES) : domaine NEUF, le Teamleiter n y est pas
  // 28.10.2026 · Koordinator 28.10, 13:3x (PR #18) : neue Domäne `dossier`, qm verpasst vier statt drei Schreibrechte — Lücke state:dossiers ohne Matrixzeile geschlossen ; les quatorze profils sans qm (les autres que le Teamleiter : les treize ci-dessous)
  "dossier": ["chefin","einsatzleiter","fahrgemeinschaft","fuhrpark","kraftstoff","lnb","lohn","master","material","projektmanager","statistiker","unterkunft","verwaltung"],
  "entscheidung": ["chefin","master"],
  "entscheidung_vorschlag": ["chefin","master","statistiker"],
  "lohn": ["chefin","lohn","master"],
  "lohn_abzuege": ["chefin","lohn","master"],
  "lohn_export": ["chefin","lohn","master"],
  "berichte_lesen": ["chefin","master","qm"],
  "dokumentation": ["chefin","einsatzleiter","fahrgemeinschaft","fuhrpark","kraftstoff","lnb","lohn","master","material","projektmanager","qm","statistiker","unterkunft","verwaltung"],
  "antraege": ["chefin","einsatzleiter","lohn","master","verwaltung"],
  "abwesenheit": ["chefin","einsatzleiter","fahrgemeinschaft","lohn","master","unterkunft","verwaltung"],
  "nachrichten": ["chefin","einsatzleiter","fahrgemeinschaft","fuhrpark","kraftstoff","lnb","lohn","master","material","projektmanager","qm","statistiker","unterkunft","verwaltung"],
  "sakra": ["chefin","einsatzleiter","lnb","master"],
  "koordination": ["chefin","einsatzleiter","fahrgemeinschaft","fuhrpark","kraftstoff","lnb","lohn","master","material","projektmanager","qm","statistiker","unterkunft","verwaltung"],
  "ziele": ["chefin","master"],
  "notation": ["chefin","einsatzleiter","master"],
  "projekte": ["chefin","master","projektmanager","statistiker"],
  // 27.10.2026 (W4, A14, coordination) : nouveau domaine, porteurs de projekte + qm (Note 29).
  "checkliste_abzeichnen": ["chefin","einsatzleiter","master","material","projektmanager","qm","statistiker"],   // 27.10.2026 R34 : + einsatzleiter, material (Note 29, Migration 20261029170000, Inhaber)
  // 27.10.2026 R3.3 Inhaber-Entscheid : QM verliert `akte` (Migration 20261029144000) — seul changement voulu.
  "akte": ["chefin","einsatzleiter","fahrgemeinschaft","fuhrpark","kraftstoff","lnb","lohn","master","material","projektmanager","statistiker","unterkunft","verwaltung"],
  "dokument-senden": ["chefin","einsatzleiter","fahrgemeinschaft","fuhrpark","kraftstoff","lnb","lohn","master","material","projektmanager","statistiker","unterkunft","verwaltung"],   // 27.10.2026 Inhaber : sans qm
  "qm_freigabe": ["chefin","master","qm"],
  "nachfassen": ["chefin","master","qm"],
  "dokument_archivieren": ["chefin","master"],
  "nichtkonformitaet_melden": ["chefin","einsatzleiter","fahrgemeinschaft","fuhrpark","kraftstoff","lnb","lohn","master","material","projektmanager","qm","statistiker","unterkunft","verwaltung"],
  "nichtkonformitaet": ["chefin","master","qm"],
  "nichtkonformitaet_massnahme": ["chefin","einsatzleiter","master","qm"],
  "nichtkonformitaet_abschluss": ["chefin","master"],
  "audit_mappe": ["chefin","master","qm"],
  "kette": ["chefin","einsatzleiter","master"],
  "erfahrung": ["chefin","master"],
  "verlauf": ["chefin","master"],
  "verwaltung": ["chefin","master","verwaltung"],
  "meldungen": ["chefin","einsatzleiter","fahrgemeinschaft","fuhrpark","kraftstoff","lnb","lohn","master","material","projektmanager","qm","statistiker","unterkunft","verwaltung"],
  "lesequittung": ["chefin","einsatzleiter","fahrgemeinschaft","fuhrpark","kraftstoff","lnb","lohn","master","material","projektmanager","qm","statistiker","unterkunft","verwaltung"],
};

beforeEach(() => { setVerlaufAkteur({ name: "Bence Toth", rolle: "Teamleiter", drole: "teamleiter" }); });
afterEach(() => { setVerlaufAkteur(null); });

// ============================================================
//  ⑴ L'ECRITURE REFUSEE — l'Einsatztabelle, et chaque Bereich non-sien,
//     AVEC LE MOTIF DE REFUS DE LA MAISON.
// ============================================================
describe("⑴ SIM5 — le Teamleiter n'ecrit plus dans ce qui n'est pas son travail", () => {
  it("l'Einsatztabelle, que l'ordre NOMME : il la voit, il n'y ecrit pas", () => {
    // il n'ecrit plus...
    expect(darfSchreiben("plan", "teamleiter")).toBe(false);
    expect(darfSchreiben("leitlinien", "teamleiter"), "gf38 L5 (13.11, OUI M1 …z2sf) : la vision reste à la GF — le Teamleiter n écrit PAS leitlinien").toBe(false);
    expect(schreibRollen("plan")).not.toContain("teamleiter");
    // ...et il VOIT toujours l'ecran : « il peut voir sans ecrire »
    expect(ansichtenVon("teamleiter")).toContain("plan");
  });

  it.each(NUR_LESEN)("« %s » : refus d'ecriture, et la vue du module reste ouverte", (b) => {
    expect(darfSchreiben(b, "teamleiter")).toBe(false);
  });

  it("la PORTE refuse avec le motif de la maison, qui nomme le profil ET le domaine", () => {
    const refus = torWache("plan")("writeWeek");
    expect(refus).toBe(
      "Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich „Einsatztabelle“ nicht schreiben");
    // le motif nomme le domaine de CHAQUE Bereich retire, jamais un « nicht erlaubt » nu
    for (const b of NUR_LESEN) {
      const t = torWache(b)("irgendeinePorte");
      expect(t, b).toContain(DROLE_LABEL.teamleiter);
      expect(t, b).toContain(SCHREIB_BEREICHE[b].label);
    }
  });

  it("ce qu'il GARDE, il le garde vraiment — l'ordre nomme et le socle commun", () => {
    for (const b of EIGEN) expect(darfSchreiben(b, "teamleiter"), b).toBe(true);
  });
});

// ============================================================
//  ⑵ LA LECTURE RESTE OUVERTE PARTOUT — sauf le Lohn.
// ============================================================
describe("⑵ SIM5 — voir sans ecrire : aucune vue ne se ferme", () => {
  it("les 36 vues du Teamleiter sont EXACTEMENT celles d'avant : l'ordre ne ferme aucun ecran", () => {
    // La correction ne touche QUE la matrice d'ecriture. DISPO_ALLOW est
    // l'invariant de l'ordre (« il doit juste voir »).
    expect(DISPO_ALLOW.teamleiter).toEqual([
      "unterkunft", "fahrgemeinschaft", "koord", "todosall", "ziele", "ueberwachung",
      "cockpit", "lage", "plan", "quartal", "bilanz", "monat", "postfach", "datencenter",
      "dokumentation", "abweichungen", "assistent", "finanzen", "fuel", "material",
      "matverfolgung", "ln", "wa", "unbest", "durchfuehrung", "msgs", "antr",
      "abwesenheiten", "notation", "verlauf", "projekte", "stamm", "rentab", "todos",
      "konto", "showroom", "fzteam",   // fzteam (12.11.2026, PROPRIÉTAIRE 14:18Z, DECISIONS.md:47) : 36 → 37, « Fahrzeuge meines Teams » en LECTURE, en dernier
    ]);
  });

  it("chaque Bereich passe en lecture seule garde l'ecran qui le montre", () => {
    // La vue du module, telle que roles.js la nomme en tete de chaque entree.
    const VUE = {
      plan: "plan", material: "material", nachtrag: "projekte",
      abwesenheit: "abwesenheiten", notation: "notation", projekte: "projekte",
    };
    for (const b of NUR_LESEN) {
      expect(ansichtenVon("teamleiter"), b).toContain(VUE[b]);
      expect(darfSchreiben(b, "teamleiter"), b).toBe(false);
    }
  });

  it("aucune vue de la PAIE ne lui est ouverte", () => {
    for (const v of LOHN_ANSICHTEN) expect(ansichtenVon("teamleiter"), v).not.toContain(v);
  });
});

// ============================================================
//  ⑶ LOHN — NI LECTURE NI ECRITURE. L'exception a « lecture uniquement » :
//     meme la lecture tombe (donnees salariales).
// ============================================================
describe("⑶ SIM5 — le Lohn : l'exception ou meme la lecture tombe", () => {
  it.each(LOHN_BEREICHE)("« %s » : le Teamleiter n'y ecrit pas", (b) => {
    expect(darfSchreiben(b, "teamleiter")).toBe(false);
  });

  it("les taux horaires : ni la vue `loehne`, ni la porte des Lohnsaetze", async () => {
    const { darfLohnsaetze } = await import("../lib/lohnsaetze.js");
    expect(ansichtenVon("teamleiter")).not.toContain("loehne");
    expect(darfLohnsaetze("teamleiter")).toBe(false);
  });

  it("l'ecran des Stundenloehne, dans les Stammdaten qu'il ATTEINT, lui est refuse par son nom", () => {
    // Le Teamleiter a bien la vue `stamm` (decision du 17.09) et le tableau
    // des Stundenloehne y vit AUSSI (App.jsx, S08/KONF2). Le garde est la vue
    // `loehne`, qu'il n'a pas : l'ecran ecrit son MOTIF au lieu du tableau.
    expect(ansichtenVon("teamleiter")).toContain("stamm");
    expect(APP).toContain('{ansichtenVon(drole).includes("loehne")');
    expect(APP).toContain("Diese Ansicht ist für dein Profil nicht freigegeben");
  });

  it("LE FLUX LOHN STRUCTUREL QUI LUI RESTE, NOMME — le barrage ne vaut que pour le Lohn generaliste", () => {
    // ② demandait : « si tu mesures que le code donne deja au Teamleiter un role
    // structurel dans un flux Lohn precis, NE le casse pas ». La mesure en trouve
    // UN, et c'est un Wortlaut de Proprietaire : WORTLAUT 222 (cite en tete du banc
    // e4-kette-vom-befund-bis-zum-lohn) — le Lohnmanager qui s'ecarte de ce que
    // le systeme propose « doit pouvoir s'expliquer sous l'oeil attentif du
    // geschaftfuhrer , TEAMLEITER et l'admin ». Il est l'un des TROIS REGARDS sur
    // une correction de paie. Ce role vit par le domaine `zeitbefund` (clause 226,
    // qui nomme sa liste mot pour mot) : il est donc GARDE, et le barrage ② ne
    // porte que sur les vues et les ecritures Lohn GENERALISTES.
    expect(darfSchreiben("zeitbefund", "teamleiter")).toBe(true);
    expect(SCHREIB_BEREICHE.zeitbefund.standard).toContain("teamleiter");
    // ...et DECOMPTER une paie reste hors de sa main : regarder n'est pas abrechnen.
    for (const b of LOHN_BEREICHE) {
      expect(SCHREIB_BEREICHE[b].standard, b).not.toContain("teamleiter");
    }
  });
});

// ============================================================
//  ⑷ LA MATRICE PARAMETRABLE — la case TEAMLEITER sort du grise-standard.
// ============================================================
describe("⑷ SIM5 — l'Administrator peut cocher/decocher le Teamleiter, Bereich par Bereich", () => {
  it("`unentziehbar` ne protege plus le Teamleiter dans AUCUN des 51 domaines", () => {
    for (const b of Object.keys(SCHREIB_BEREICHE)) {
      expect(unentziehbar(b), b).not.toContain("teamleiter");
    }
  });

  it("l'Administrator reste TOUJOURS dedans — la regle qui ne se negocie pas", () => {
    for (const b of Object.keys(SCHREIB_BEREICHE)) {
      expect(unentziehbar(b), b).toContain("master");
      // et la liste effective le remet meme quand la surcharge l'oublie
      expect(schreibRollen(b, { [b]: ["einsatzleiter"] }), b).toContain("master");
    }
  });

  it("decocher le Teamleiter est ACCEPTE par le validateur de saisie (Q9 ne le bloque plus)", () => {
    // Avant le 24.10 : « Diese Profile behalten ihr Schreibrecht: Teamleiter ».
    for (const b of EIGEN) {
      const ohneTL = schreibRollen(b).filter((r) => r !== "teamleiter");
      expect(schreibRechteFehler(b, ohneTL), b).toBeNull();
    }
  });

  it("et le recocher le rend, Bereich par Bereich — le defaut de ① n'est pas un plafond", () => {
    for (const b of NUR_LESEN) {
      const mitTL = [...schreibRollen(b), "teamleiter"];
      expect(schreibRechteFehler(b, mitTL), b).toBeNull();
      expect(darfSchreiben(b, "teamleiter", { [b]: mitTL }), b).toBe(true);
    }
  });

  it("« la derniere rolle ne se decoche pas » reste — une liste vide est refusee", () => {
    expect(schreibRechteFehler("plan", [])).toBe(
      "Mindestens eine Rolle wählen — eine leere Liste ändert nichts (Standard bleibt).");
    // et la Geschaeftsfuehrung garde sa protection : l'ordre ne parle que du Teamleiter
    expect(unentziehbar("plan")).toContain("chefin");
  });

  it("LE TOUR COMPLET de l'ecran : decocher, enregistrer, et la porte le sait", () => {
    // L EXPRESSION EXACTE de `rechtUmschalten` (App.jsx l.18525-18527), recopiee
    // ici pour que le banc juge le CHEMIN de l ecran et pas seulement le contrat :
    //   rechteSetzen(bereich, an ? [...jetzt, rolle] : jetzt.filter(r => r !== rolle))
    // et `rechteSetzen` (l.18517) refuse AVANT d enregistrer si le validateur parle.
    const umschalten = (bereich, rolle, an, ueber) => {
      const jetzt = schreibRollen(bereich, ueber);
      const liste = an ? [...jetzt, rolle] : jetzt.filter((r) => r !== rolle);
      const fehler = schreibRechteFehler(bereich, liste);
      return fehler ? { fehler, ueber } : { fehler: null, ueber: { ...ueber, [bereich]: liste } };
    };
    // ① l Administrateur DECOCHE le Teamleiter d un Bereich qu il garde par defaut
    const a = umschalten("ziele", "teamleiter", false, null);
    expect(a.fehler, "la saisie passe le validateur").toBeNull();
    expect(darfSchreiben("ziele", "teamleiter", a.ueber), "la porte le sait").toBe(false);
    expect(darfSchreiben("ziele", "chefin", a.ueber), "la GF garde le sien").toBe(true);
    expect(darfSchreiben("ziele", "master", a.ueber), "l Administrator toujours").toBe(true);
    // ② et il le RECOCHE sur un Bereich que ① lui retire
    const b = umschalten("plan", "teamleiter", true, null);
    expect(b.fehler).toBeNull();
    expect(darfSchreiben("plan", "teamleiter", b.ueber)).toBe(true);
    // ③ la derniere rolle ne se decoche pas : le validateur parle et RIEN n est enregistre
    const c = umschalten("entscheidung", "chefin", false,
      { entscheidung: ["chefin"] });
    expect(c.fehler, "le motif nomme le profil protege").toMatch(/Geschäftsführung/);
    expect(c.ueber, "rien n a ete enregistre").toEqual({ entscheidung: ["chefin"] });
  });

  it("l'ECRAN n'a qu'un seul garde sur la case, et c'est `unentziehbar`", () => {
    // La case du tableau SCHREIBRECHTE (App.jsx) : des que `unentziehbar` ne
    // nomme plus le Teamleiter, sa case cesse d'etre grisee — sans toucher
    // l'ecran. C'est la mesure qui le prouve.
    expect(APP).toContain('t="SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN"');
    expect(APP).toContain("der Administrator bleibt immer dabei");
    expect(APP).toContain('disabled={unentziehbar(b).includes(r)}');
    expect(APP).toContain('data-anker={"schreibrecht."+b+"."+r}');
  });
});

// ============================================================
//  ⑸ GARDE-FOU — LES DROITS DE TOUS LES AUTRES PROFILS SONT INCHANGES.
// ============================================================
describe("⑸ SIM5 — garde-fou : personne d'autre ne gagne ni ne perd un droit", () => {
  it("les 53 domaines existent toujours, et les deux familles les couvrent sans trou", () => {
    expect(Object.keys(SCHREIB_BEREICHE)).toHaveLength(59);   // 59 : + leitlinien (gf38 L5 (13.11.2026, M3.gf38 ; OUI M1 …z2sf ; migration 20261113432570)) ; 58 : + chat_gruppen (ghbb, A, 07.11, 899831549a) ; 57 (Vereinigung K3-TRAIN-2, aus roles.js gezaehlt: Object.keys(SCHREIB_BEREICHE).length === 57) ; 30.10.2026 QCM B7 b (Inhaber) : + urlaubkonto ; 27.10.2026 : + checkliste_abzeichnen (A14) ; 27.10.2026 R3.3 Inhaber-Entscheid : + lohnkosten_ablage ; 28.10.2026 r35 Inhaber : + stammdaten_import ; 28.10.2026 Koordinator 13:3x : + dossier (Lücke state:dossiers)  +  30.10.2026 QCM A1 : + erloes_zuordnung ; 27.10.2026 : + checkliste_abzeichnen (A14) ; 27.10.2026 R3.3 Inhaber-Entscheid : + lohnkosten_ablage ; 28.10.2026 r35 Inhaber : + stammdaten_import ; 28.10.2026 Koordinator 13:3x : + dossier (Lücke state:dossiers)
    // 6 + 26 = les 32 domaines ou le Teamleiter figurait au standard le 24.10
    expect(NUR_LESEN.length + EIGEN.length).toBe(32);
    expect(new Set([...NUR_LESEN, ...EIGEN]).size).toBe(32);
    for (const b of [...NUR_LESEN, ...EIGEN]) expect(SCHREIB_BEREICHE[b], b).toBeTruthy();
  });

  it("la matrice des QUATORZE AUTRES profils est identique a v2-socle, domaine par domaine", () => {
    for (const [b, def] of Object.entries(SCHREIB_BEREICHE)) {
      const autres = [...def.standard].filter((r) => r !== "teamleiter").sort();
      expect(autres, b).toEqual(BASELINE_AUTRES[b]);
    }
  });

  it("echantillon par Bereich — le titulaire de chaque metier ecrit encore chez lui", () => {
    const ECHANTILLON = {
      plan: "einsatzleiter", material: "material", durchfuehrung: "lohn",
      zeitbefund: "lnb", nachtrag: "projektmanager", antraege: "verwaltung",
      abwesenheit: "unterkunft", notation: "einsatzleiter", projekte: "projektmanager",
      fuhrpark: "fuhrpark", kraftstoff: "kraftstoff", unterkunft: "unterkunft",
      kosten: "statistiker", lohn: "lohn", ln: "lnb", verwaltung: "verwaltung",
      audit_mappe: "qm", nichtkonformitaet: "qm",
    };
    for (const [b, r] of Object.entries(ECHANTILLON)) {
      expect(darfSchreiben(b, r), `${b}/${r}`).toBe(true);
    }
  });

  it("aucun profil ne perd une VUE : DISPO_ALLOW n'est pas touche par ce lot", () => {
    expect(ALLE_PROFILE).toHaveLength(15);
    const TAILLES = {
      master: 68, chefin: 67, teamleiter: 37, einsatzleiter: 36, unterkunft: 17,   // QCM C5 b (30.10.2026) : einsatzleiter 36 → 37 (todosall) ; G40 (Proprietaire 09.11) : 37 → 36, lohnauto retiré (l EL ne voit en aucun cas les salaires) ; fzteam (12.11.2026, PROPRIÉTAIRE, DECISIONS.md:47) : teamleiter 36 → 37
     
      fahrgemeinschaft: 19, statistiker: 20, kraftstoff: 26, fuhrpark: 26,
      verwaltung: 27, lohn: 24,   // QCM B7 b (30.10.2026) : lohn 23 → 24 (urlaubverw)
      material: 16, lnb: 17, projektmanager: 16, qm: 68,   // lnb 16 → 17 : + projekte (04.12.2026, PROPRIÉTAIRE « oui c est neccessaire », DECISIONS-PROPRIETAIRE.md ; VOIR seulement, migration 20261204400000) — la référence ne bouge que pour lnb ;   // R33 · 27.10.2026 (Koordinator b) : qm 35 → 44, neun Fuhrpark-Menüs nur lesend ; r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300 : 44 → 68
    };
    for (const [r, n] of Object.entries(TAILLES)) {
      expect(DISPO_ALLOW[r], r).toHaveLength(n);
    }
  });
});
