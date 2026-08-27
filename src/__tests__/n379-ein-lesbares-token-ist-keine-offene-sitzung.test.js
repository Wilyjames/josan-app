// ============================================================
//  28.08 · DÉFAUT n°379 — UN JETON LISIBLE N'EST PAS UNE SESSION OUVERTE.
//
//  MESURÉ EN PRODUCTION (K-0041), même profil, même minute : le coffre
//  (`scripts/v10/oeil/sitzung-coffre.mjs`) rendait « VERT · session déjà
//  vivante, rien à faire » et fermait sa fenêtre, pendant qu'une fenêtre
//  réelle sur josan-cockpit.de montrait le formulaire de connexion — lu
//  quatre fois, à 3 s, 8 s, 15 s et 25 s. Le jeton SURVIT à la session :
//  il reste sur le disque du profil quand l'app ne peut plus s'en servir.
//  La seule porte automatique de reconnexion du moteur (Wortlaut 181,
//  Q19 : « le moteur doit se connecter seul ») était donc bloquée par le
//  garde qui devait la commander.
//
//  TROISIÈME FOIS QUE LA QUESTION SE POSE, PREMIÈRE FOIS QU'ON CHANGE DE
//  TÉMOIN : le n°364 lisait la PRÉSENCE du jeton, le n°368 y a ajouté sa
//  DATE et son `refresh_token` — deux resserrements de la même lecture,
//  et aucun des deux n'est allé demander à l'ÉCRAN. Le disque dit ce
//  qu'il PORTE, l'app seule dit ce qu'elle PEUT.
//
//  TROIS ASSERTIONS, ET UNE GARDE.
//  ① LA LECTURE DE L'ÉCRAN, pure : chaque état rendu par l'app reçoit son
//     nom, et l'ordre est un ordre de preuve — ce qui ne peut se rendre
//     sans session passe avant ce qui peut se rendre sans elle.
//  ② CE QU'UN ÉTAT DIT D'UNE SESSION : « posé » n'est pas « vivant », et
//     un écran qui n'a pas fini de décider ne dit RIEN (le trou du 28.08 :
//     la même instance lue à 5 s disait « connecté », à 25 s « formulaire »).
//  ③ LE JETON RESTE LISIBLE, ET NE DÉCIDE PLUS : `sitzungBefund` garde son
//     emploi (le n°368 exige un sujet et une date au rapport) — c'est le
//     coffre qui ne lui obéit plus.
//  ④ LA GARDE — que le coffre ne redemande jamais son avis au stockage.
//     Le défaut n'est pas né d'une règle fausse mais d'une décision prise
//     par le mauvais témoin : ce test lit le coffre et exige qu'il tranche
//     à l'écran, et qu'il colle les identifiants dès que le formulaire est
//     là, quoi que porte le disque.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { schirmDeutung, schirmUrteil, sitzungBefund } from "../../scripts/v10/gemeinsam.mjs";

const COFFRE = readFileSync(new URL("../../scripts/v10/oeil/sitzung-coffre.mjs", import.meta.url), "utf8");
const GESTE = readFileSync(new URL("../../scripts/v10/oeil/anmeldung-im-fenster.mjs", import.meta.url), "utf8");

const vide = {
  seitenleiste: false, profilwahl: false, anmeldeformular: false,
  neuesPasswort: false, keinZugang: false, keinNetz: false, titel: "",
};

describe("n°379 · le garde de session interroge l'écran, plus le stockage", () => {
  it("① chaque écran de l'app reçoit son nom", () => {
    expect(schirmDeutung({ ...vide, seitenleiste: true })).toBe("angemeldet");
    expect(schirmDeutung({ ...vide, anmeldeformular: true })).toBe("anmeldeformular");
    expect(schirmDeutung({ ...vide, profilwahl: true })).toBe("profilwahl");
    expect(schirmDeutung({ ...vide, neuesPasswort: true })).toBe("neues_passwort");
    expect(schirmDeutung({ ...vide, keinZugang: true })).toBe("kein_zugang");
    expect(schirmDeutung({ ...vide, keinNetz: true })).toBe("kein_netz");
    // « Lädt … » : l'app n'a pas fini de décider. Elle ne dit rien, et on
    // ne lui fait pas dire « déconnecté » — c'est exactement le trou de 5 s.
    expect(schirmDeutung(vide)).toBe("unentschieden");
    expect(schirmDeutung(null)).toBe("unentschieden");
    // L'ordre de preuve : la porte du profil se rend AVEC le fond de l'app
    // sur certains écrans intermédiaires ; elle prouve la session tout autant.
    expect(schirmDeutung({ ...vide, profilwahl: true, seitenleiste: true })).toBe("profilwahl");
    // Un formulaire de connexion rendu par-dessus une coquille encore
    // montée : la coquille ne se rend pas sans session, elle l'emporte.
    expect(schirmDeutung({ ...vide, seitenleiste: true, anmeldeformular: true })).toBe("angemeldet");
  });

  it("② « posé » n'est pas « vivant », et l'indécis ne dit rien", () => {
    expect(schirmUrteil("angemeldet")).toMatchObject({ gesetzt: true, lebt: true });
    expect(schirmUrteil("profilwahl")).toMatchObject({ gesetzt: true, lebt: true });
    expect(schirmUrteil("anmeldeformular")).toMatchObject({ gesetzt: true, lebt: false });
    // Connecté SANS rôle : la session existe, l'écran de travail non — et
    // recoller les identifiants n'y changerait rien. Un refus, avec son motif.
    expect(schirmUrteil("kein_zugang")).toMatchObject({ gesetzt: true, lebt: false });
    expect(schirmUrteil("kein_netz")).toMatchObject({ gesetzt: true, lebt: false });
    expect(schirmUrteil("unentschieden")).toMatchObject({ gesetzt: false, lebt: false });
    for (const z of ["angemeldet", "profilwahl", "anmeldeformular", "neues_passwort", "kein_zugang", "kein_netz", "unentschieden"])
      expect(schirmUrteil(z).grund.length).toBeGreaterThan(20);   // un refus exige son motif
  });

  it("③ le jeton du disque reste lisible, et ne décide plus", () => {
    // Le cas du n°379, tel qu'il s'est présenté : un jeton parfaitement
    // lisible et non périmé, devant un écran qui montre le formulaire.
    const dans1h = Math.floor(Date.now() / 1000) + 3600;
    const b = sitzungBefund([{ cle: "sb-uvtruhrykxkvjutbzkup-auth-token", wert: JSON.stringify({ access_token: "eyJhb.zzz", expires_at: dans1h, refresh_token: "r" }) }]);
    expect(b.lebt).toBe(true);            // le disque PORTE un jeton : c'est vrai, et ce n'est pas la question
    expect(b.echeance).toBeTruthy();      // n°368 : jamais un mot sans sa date
    // … et l'écran, lui, tranche dans l'autre sens sans le consulter.
    expect(schirmUrteil(schirmDeutung({ ...vide, anmeldeformular: true })).lebt).toBe(false);
  });

  it("④ le coffre tranche à l'écran, et colle quoi que porte le disque", () => {
    // Rouge-avant : sur le fichier d'AVANT, ces deux lignes existaient et
    // arrêtaient tout — `const dejaVivante = sitzungImSpeicher(...)` puis
    // « VERT · session deja vivante, rien a faire ».
    expect(COFFRE).not.toMatch(/sitzungImSpeicher|speicherSchluessel/);
    expect(GESTE).not.toMatch(/sitzungImSpeicher|sitzungBefund|localStorage/);
    // Ce sur quoi il tranche désormais.
    expect(GESTE).toMatch(/sitzungAmSchirm/);
    // Le geste que le défaut empêchait : les identifiants collés dès que
    // le formulaire est là.
    expect(GESTE).toMatch(/colleEtVide\(page, "form input\[type=email\]", "Username"\)/);
    expect(GESTE).toMatch(/colleEtVide\(page, "form input\[type=password\]", "Password"\)/);
    // Les gardes du secret, reprises mot pour mot du coffre v6 : le
    // presse-papiers vidé aussitôt, et rien du secret jamais imprimé.
    expect(GESTE).toMatch(/videPressePapiersMaintenant/);
    expect(GESTE).not.toMatch(/console\.log/);
    // La série (serie.ps1) reconnaît une session RÉPARÉE à ces mots-là.
    expect(COFFRE).toMatch(/session nee par le coffre/);
  });
});
