// ============================================================
//  DÉFAUT n°463 — L'INVITATION N'AVAIT PAS DE CHEMIN DE RETOUR, ET LA
//  VERWALTUNG TENAIT LE DOSSIER SANS LA CLÉ.
//
//  Wortlaut 390 (07.10.2026, Proprietaire) : « tu update les droit du profil
//  verwaltung .. il doit avoir la possibilité d inviter les mitarbeiter ...
//  seleulement les mitarbeiters..pas les gerants des profils ».
//  Wortlaut 391, le même jour : « ca c est bloquer parceque j ai invité
//  plusieurs mitarbeiter a la fois .. ca doit etre de nouveau disponible .. il
//  doit avoir un bouton qui permet d inviter tout ceux qui sont invitable en
//  meme temps egalemnt ».
//
//  TROIS FAITS, UNE SEULE HISTOIRE.
//
//  ① LE DOSSIER SANS LA CLÉ. La colonne « Konto » de la table des Mitarbeiter,
//  et avec elle le bouton « Einladen », étaient suspendus à `istAdmin(drole)`.
//  La Verwaltung tient pourtant la fiche entière de l'homme — nom, e-mail,
//  langue, congés, documents, fonctions — et devait aller chercher la
//  Geschäftsführung pour lui ouvrir son accès.
//
//  ② LE BLOCAGE. Inviter dix hommes voulait dire dix clics, dix envois de
//  suite, et la limite d'envoi d'Auth tombe au milieu. L'échec revenait en
//  400 avec une phrase anglaise, pendant que le compte, lui, pouvait déjà
//  exister : la ligne passait à « ⏳ Eingel. », le bouton « Einladen »
//  disparaissait, et il ne restait que « Reset » et « Löschen ». Pour
//  renvoyer un courriel perdu il fallait DÉTRUIRE l'accès et le recréer.
//  Rien n'était cassé — il n'y avait simplement plus aucun chemin de retour.
//
//  ③ LE MOTIF JETÉ. Trois causes très différentes passaient par le même 400 :
//  la limite d'envoi (temporaire), l'adresse déjà inscrite (il faut renvoyer,
//  pas recréer) et le reste. Confondues, l'écran ne pouvait ni conseiller
//  d'attendre, ni proposer le renvoi, ni savoir qu'il devait ARRÊTER une
//  série au lieu de brûler la file. C'est le défaut du n°339 et de S32,
//  troisième fois : « le statut HTTP est le fait, et il était jeté ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { istAdmin, darfMitarbeiterEinladen, einladeRollen, DROLE_ORDER } from "../roles.js";
import { kontenFehlerText } from "../kontenFehler.js";
import { quelle } from "../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
const TUER = readFileSync(
  new URL("../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8");

describe("n°463 · qui peut ouvrir un accès à un Mitarbeiter", () => {
  it("①  la Verwaltung le peut — et elle ne pouvait pas", () => {
    expect(darfMitarbeiterEinladen("verwaltung"), "Wortlaut 390").toBe(true);
    expect(istAdmin("verwaltung"), "…sans devenir administratrice pour autant").toBe(false);
  });

  it("②  et personne d'autre : le droit est ÉTROIT, pas un élargissement d'`istAdmin`", () => {
    expect(darfMitarbeiterEinladen("master")).toBe(true);
    expect(darfMitarbeiterEinladen("chefin")).toBe(true);
    // Les onze autres profils de la maison, nommés un par un à partir de
    // l'ordre officiel : aucun ne gagne ce droit par surprise.
    const sonst = DROLE_ORDER.filter((r) => !["master", "chefin", "verwaltung"].includes(r));
    expect(sonst.length, "l'inventaire des profils est bien parcouru").toBeGreaterThan(8);
    for (const r of sonst)
      expect(darfMitarbeiterEinladen(r), `${r} n'invite pas`).toBe(false);
    expect(darfMitarbeiterEinladen(""), "ni un profil vide").toBe(false);
    expect(darfMitarbeiterEinladen("kein_profil"), "ni le repli sans profil").toBe(false);
  });

  it("③  les DEUX bouts lisent la même liste — sinon l'app promet ce que le serveur refuse", () => {
    // La porte serveur ne peut pas lire la surcharge Schreibrechte (elle vit
    // dans le magasin de l'application, pas dans `profiles`) : c'est pourquoi
    // le client l'ignore aussi. Les deux listes doivent donc coïncider, à la
    // lettre — c'est la sixième liste de rôles écrite à la main dans ce
    // fichier, et les trois précédentes ont toutes été trouvées en retard.
    const m = TUER.match(/const EINLADE_ROLLEN = \[([^\]]*)\]/);
    expect(m, "la porte nomme ses rôles").toBeTruthy();
    const serveur = m[1].split(",").map((s) => s.trim().replace(/^"|"$/g, "")).filter(Boolean);
    expect(serveur.sort()).toEqual([...einladeRollen()].sort());
  });

  it("④  ce profil-là n'invite QUE des Mitarbeiter, et le refus le DIT", () => {
    expect(TUER).toMatch(/action === "invite" && body\.role !== "mitarbeiter"/);
    expect(TUER, "le refus nomme sa limite au lieu de rendre un 403 nu")
      .toMatch(/darf nur Mitarbeiter einladen/);
    // Les gestes qui touchent au POUVOIR restent aux administrateurs : ils ne
    // figurent pas dans la liste des actions ouvertes.
    const a = TUER.match(/const EINLADE_AKTIONEN = \[([^\]]*)\]/);
    const aktionen = a[1].split(",").map((s) => s.trim().replace(/^"|"$/g, "")).filter(Boolean);
    expect(aktionen.sort()).toEqual(["invite", "list", "reinvite"]);
    for (const verboten of ["setRole", "setDroles", "resetPassword", "setActive", "delete"])
      expect(aktionen, `${verboten} reste Master/Chefin`).not.toContain(verboten);
  });
});

describe("n°463 · le chemin de retour", () => {
  it("⑤  la porte sait renvoyer une invitation restée sans réponse", () => {
    expect(TUER).toMatch(/if \(action === "reinvite"\)/);
    // Jamais sur un compte déjà actif : ce serait une réinitialisation
    // déguisée, et la maison en a une, qui demande confirmation.
    expect(TUER).toMatch(/vorhanden\.email_confirmed_at/);
    expect(TUER).toMatch(/schon_aktiv/);
    // Jamais sur une adresse sans compte : celle-là s'invite normalement.
    expect(TUER).toMatch(/kein_konto/);
  });

  it("⑥  l'écran le propose là où l'état le réclame, et il NOMME ce qui part", () => {
    expect(APP).toMatch(/const reinviteMA=async\(m\)=>/);
    expect(APP, "le bouton vit sur la ligne « ⏳ Eingel. »")
      .toMatch(/stand\.st==="erneut"&&<button/);
    // On ne promet pas « une nouvelle invitation » : ce qui part est un lien
    // de mot de passe, et c'est ce que la personne lira.
    expect(APP).toMatch(/Link zum Passwort-Setzen an/);
  });
});

describe("n°463 · la limite d'envoi est un fait, pas une panne", () => {
  it("⑦  la porte sépare les trois causes au lieu de rendre 400 pour tout", () => {
    expect(TUER).toMatch(/grund: "versand_limit".*?\}, 429\)/s);
    expect(TUER).toMatch(/grund: "konto_besteht".*?\}, 409\)/s);
    // RÉÉCRITURE DÉCLARÉE (M2, 12.11, wagon zero-aus-02-edge / AUS-03) : le reste
    // garde son 400 et son grund « unbekannt », mais le mot brut du service
    // d'authentification ne sort PLUS vers le client (il va au journal serveur).
    expect(TUER, "et le reste garde son 400, sans le mot brut")
      .toMatch(/grund: "unbekannt" \}, 400\)/);
    expect(TUER, "l'ancien renvoi du mot brut est interdit")
      .not.toMatch(/grund: "unbekannt", roh \}/);
    expect(TUER, "et le reste garde son 400 ; le mot brut va au journal du serveur, pas au client (T23 12.11)")
      .toMatch(/grund: "unbekannt" \}, 400\)/); expect(TUER).toMatch(/console\.error\("admin-accounts: invite abgelehnt", status, roh\)/);
  });

  it("⑧  quand la porte a rédigé sa phrase, l'écran la garde", () => {
    const phrase = "Das Versand-Limit für Einladungs-E-Mails ist erreicht.";
    // AVANT : un 429 devenait « Zu viele Versuche — bitte einen Moment warten »,
    // qui invite à recommencer tout de suite. Or la limite se compte en heures,
    // les invitations déjà remises SONT parties, et il ne faut reprendre que
    // les autres. Trois renseignements, et pas un ne tenait.
    expect(kontenFehlerText(429, phrase, "versand_limit")).toBe(phrase);
    // Sans `grund`, rien ne change : un 429 anonyme garde la phrase de la maison.
    expect(kontenFehlerText(429, "email rate limit exceeded", ""))
      .not.toBe("email rate limit exceeded");
    // Et `unbekannt` n'est pas une rédaction : il ne donne aucun passe-droit.
    expect(kontenFehlerText(403, "Keine Berechtigung (role=null…)", "unbekannt"))
      .not.toMatch(/role=null/);
  });

  it("⑨  l'envoi groupé s'ARRÊTE sur la limite au lieu de brûler la file", () => {
    expect(APP).toMatch(/const alleEinladen=async\(\)=>/);
    expect(APP, "le `break` est la décision : ne pas continuer")
      .toMatch(/if\(e&&e\.grund==="versand_limit"\)\{limit=true;break;\}/);
    expect(APP, "et le compte-rendu NOMME ce qui reste")
      .toMatch(/Versand-Limit erreicht/);
  });

  it("⑩  il ne propose QUE ce qui reste à envoyer — jamais un compte actif", () => {
    // 255c03855e (stammdaten:ma_anlage_1218, AUS) : la clé ON écarte en plus la fiche pas encore écrite (einladenSperre) ; AUS = la ligne d'avant.
    expect(APP).toMatch(/const einladbare=\(sd\.mitarbeiter\|\|\[\]\)\.filter\(m=>\["einladbar","erneut"\]\.includes\(einladeStand\(m\)\.st\)&&!\(maAnlage&&einladenSperre\(m\)\)\);/);
    // S32 : tant que la liste des comptes n'a pas été LUE, on ne propose rien.
    // `unbekannt` n'est pas `einladbar` — un échec de lecture ne se lit pas
    // comme « personne n'a de compte ».
    expect(APP).toMatch(/if\(kontenFehler\|\|konten===null\)return\{st:"unbekannt"/);
  });

  it("⑪  le monde de démo peut MONTRER le blocage, sinon rien ne se vérifie", () => {
    expect(APP).toMatch(/const DEMO_VERSAND_LIMIT=\d+;/);
    expect(APP, "la démo refuse avec le même statut et le même motif que la vraie porte")
      .toMatch(/e\.status=429;e\.grund="versand_limit";throw e;/);
    expect(APP, "…et elle sait renvoyer, sinon la reprise ne se montre pas")
      .toMatch(/if\(a==="reinvite"\)\{/);
  });
});

describe("n°463 · ce que la trace garde", () => {
  it("⑫  chaque envoi laisse sa ligne, et dit s'il venait d'une série", () => {
    // n°169 — « kein Zugang ohne Spur » : même acte, même trace. L'envoi
    // groupé n'est pas une exception, et `sammel:true` distingue au Verlauf
    // le geste d'un seul clic de celui qui en a fait vingt.
    const von = APP.indexOf("const alleEinladen=async");
    expect(von, "l'envoi groupé existe").toBeGreaterThan(0);
    const bloc = APP.slice(von, APP.indexOf("const resetPw=async", von));
    // 04.11.2026 · AUD-D01-G1-009 : la ligne est écrite par le SERVEUR
    // (admin-accounts) — la trace client la doublait. La série passe dans
    // l'appel (`sammel:true`) et le serveur la garde dans `details`.
    const SRV = readFileSync(new URL("../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8");
    expect(bloc).not.toMatch(/logEreignis\(\{domaene:"zugaenge"/);
    expect(bloc).toMatch(/action:"invite",[^}]*sammel:true\}/);
    expect(bloc).toMatch(/action:"reinvite",[^}]*sammel:true\}/);
    expect(SRV).toMatch(/await spur\("invite"[\s\S]{0,300}body\.sammel === true \? \{ sammel: true \}/);
    expect(SRV).toMatch(/await spur\("reinvite"[^\n]*body\.sammel === true \? \{ sammel: true \}/);
    expect(SRV, "et le renvoi ne se confond pas avec une première invitation")
      .toMatch(/invite: "zugang_eingeladen",\s*reinvite: "einladung_erneut_gesendet"/);
  });
});
