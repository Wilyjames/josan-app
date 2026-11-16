// ============================================================
//  LAUF 4 · P2 B9 (train 42) — CE QUI SORT DE L'APPAREIL DANS UN RAPPORT
//  D'ERREUR : LES URL RELATIVES GARDENT LEURS PARAMÈTRES, ET UN JWT PASSE EN
//  ENTIER.
//
//  LE REGISTRE (TRAIN-42.txt:33) :
//    « P2 B9 | Jetons dans les erreurs : errorLog coupe aussi les URL relatives
//      à paramètres et masque les JWT (eyJ…) »
//  Relevé « JAMAIS FAIT » (travail/M3/couverture/lnp3.md:87).
//
//  CE QUE FAIT `fehlerBereinigen` AUJOURD'HUI (errorLog.js:117-129). Il nettoie
//  un texte AVANT qu'il quitte l'appareil, et c'est le seul filtre : les trois
//  champs envoyés au serveur (`kategorie`, `quelle`, `message`, dans `anServer`)
//  passent tous par lui. Il coupe : les UUID, les adresses e-mail, les nombres
//  de quatre chiffres et plus, et la query d'une URL.
//
//  LES DEUX TROUS.
//
//  ① LES URL RELATIVES. `URL_PARAM_RE` exige un schéma :
//       /([a-z][a-z0-9+.-]*:\/\/[^\s?#]*)[?#][^\s]*/gi
//     Le `://` est obligatoire. Or une application à page unique ne fabrique
//     presque jamais d'URL absolue : ses appels sont `/rest/v1/…?apikey=…`,
//     `/auth/v1/token?grant_type=…`, et c'est exactement ce que porte le message
//     d'un `fetch` qui échoue. La partie qui compte — ce qui suit le `?` — part
//     donc telle quelle.
//
//  ② LES JETONS. Rien ne masque un JWT. On pourrait croire que `ZAHL_RE`
//     (quatre chiffres ou plus) en abîme assez pour le rendre inutile : non.
//     Un JWT est du base64url, surtout des lettres ; des suites de quatre
//     chiffres y sont rares. Il arrive donc au serveur quasiment entier — et un
//     jeton entier, c'est une session que quelqu'un peut reprendre.
//
//  POURQUOI ÇA COMPTE PLUS QUE « UNE FUITE DE PLUS ». Ce fichier est écrit pour
//  être le dernier filet : son en-tête dit « Nettoie un texte avant qu'il quitte
//  l'appareil ». Un filet qui laisse passer précisément les deux choses qui
//  ouvrent une porte — l'adresse appelée avec ses paramètres, et le jeton qui
//  l'autorise — ne protège que ce qui n'avait pas besoin de l'être.
//
//  CE BANC EST ÉCRIT AVANT LE CORRECTIF ET DOIT ÊTRE ROUGE.
//  Les essais « TÉMOIN » tiennent ce qui marche déjà et ne doit pas bouger.
// ============================================================
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { fehlerBereinigen } from "../../modules/diagnose/errorLog.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

//  T44 (reprise, ordre M3 jfoh du 16.11) — LE CORRECTIF EST DERRIÈRE UNE CLÉ,
//  LIVRÉE ÉTEINTE : `diagnose:fehlerlog_maske`. Les essais ci-dessous décrivent
//  le comportement ALLUMÉ ; aucune assertion n'a été retirée. Le dernier
//  describe du fichier tient l'autre moitié du contrat : ÉTEINT, rien ne bouge.
beforeEach(() => schalterLeserSetzen(() => ({ "diagnose:fehlerlog_maske": "an" })));
afterEach(() => schalterLeserSetzen(null));

//  Un JWT de forme réaliste, entièrement inventé (aucune donnée réelle).
const JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhYmMiLCJyb2xlIjoiYW5vbiJ9.QmFuY1NpZ25hdHVyZU51ckZ1ZXJEZW5CYW5j";

describe("B9 · ① les URL RELATIVES perdent aussi leurs paramètres", () => {
  it("un appel REST relatif ne part pas avec sa query", () => {
    const t = fehlerBereinigen("Failed to fetch /rest/v1/mitarbeiter?select=*&apikey=geheim123");
    expect(t, "ce qui suit le ? ne doit pas sortir").not.toContain("apikey=");
    expect(t, "ni la valeur").not.toContain("geheim123");
    expect(t, "mais le chemin reste lisible — un rapport doit rester utile").toContain("/rest/v1/mitarbeiter");
  });

  it("le fragment relatif aussi (une route d'app peut porter un jeton)", () => {
    const t = fehlerBereinigen("navigation /app/profil#token=geheim123 fehlgeschlagen");
    expect(t).not.toContain("token=");
    expect(t).not.toContain("geheim123");
    expect(t, "le chemin reste").toContain("/app/profil");
  });

  it("TÉMOIN · une URL ABSOLUE est toujours coupée, exactement comme avant", () => {
    const t = fehlerBereinigen("POST https://exemple.test/auth/v1/token?grant_type=password fehlgeschlagen");
    expect(t).toContain("https://exemple.test/auth/v1/token");
    expect(t).not.toContain("grant_type");
  });

  it("TÉMOIN · un texte SANS URL n'est pas mutilé par la règle neuve", () => {
    //  Le piège d'un filtre trop large : « Wo ist die Schicht? Sie fehlt »
    //  ne doit pas perdre sa fin sous prétexte qu'il y a un point d'interrogation.
    const t = fehlerBereinigen("Wo ist die Schicht? Sie fehlt im Plan");
    expect(t).toContain("Sie fehlt im Plan");
  });
});

describe("B9 · ① bis — réserve de la relecture DIAG : le chemin COLLÉ à un séparateur", () => {
  //  Relevé par DIAG (…t7ap) sur la première version : la frontière ne
  //  connaissait que l'espace, le guillemet, la parenthèse et le chevron. Un
  //  chemin collé à « = », « : », « [ », « , » gardait donc sa query.
  //
  //  LE CAS QUI COÛTE LE PLUS CHER est le deuxième ci-dessous : un refresh
  //  token n'est PAS un JWT — c'est un jeton opaque — donc `JWT_RE` ne le voit
  //  pas. Sans cette correction il sortait ENTIER, et un refresh token vaut
  //  une session reconductible.
  it("après « = » : une URL passée en paramètre perd sa query", () => {
    const t = fehlerBereinigen("(url=/rest/v1/x?apikey=abc&id=7)");
    expect(t).toContain("url=/rest/v1/x");
    expect(t).not.toContain("apikey");
    expect(t, "la parenthèse fermante reste à sa place").toContain(")");
  });

  it("après « : » : un refresh_token opaque ne sort pas (il n'est PAS un JWT)", () => {
    const t = fehlerBereinigen("GET:/auth/v1/token?grant_type=refresh_token&refresh_token=A1b2C3d4E5f6G7h8");
    expect(t).toContain("GET:/auth/v1/token");
    expect(t, "ni le nom du paramètre").not.toContain("refresh_token");
    expect(t, "ni sa valeur").not.toContain("A1b2C3d4E5f6G7h8");
  });

  it("entre crochets : la query part, le crochet fermant reste", () => {
    const t = fehlerBereinigen("[/rest/v1/plan?select=*&ma=eq.12]");
    expect(t).toContain("[/rest/v1/plan");
    expect(t).not.toContain("select=");
    expect(t, "le ] n'est pas emporté avec la query").toContain("]");
  });

  it("TÉMOIN · la frontière élargie ne mord toujours pas la prose", () => {
    //  C'est le risque de cette correction : « : » et « = » sont partout dans
    //  des messages ordinaires. Ils ne déclenchent rien sans un « / » collé.
    expect(fehlerBereinigen("Plan / Ist? Beide fehlen")).toBe("Plan / Ist? Beide fehlen");
    expect(fehlerBereinigen("Status: offen? Bitte prüfen")).toBe("Status: offen? Bitte prüfen");
    expect(fehlerBereinigen("Urlaub und/oder Krankheit? Bitte prüfen")).toBe("Urlaub und/oder Krankheit? Bitte prüfen");
  });
});

describe("B9 · ② un JWT est masqué", () => {
  it("un jeton nu ne sort pas", () => {
    const t = fehlerBereinigen(`Authorization Bearer ${JWT} abgelehnt`);
    expect(t, "aucun morceau du jeton").not.toContain("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9");
    expect(t, "ni sa charge utile").not.toContain("eyJzdWIiOiJhYmMiLCJyb2xlIjoiYW5vbiJ9");
    expect(t, "le reste du message survit").toContain("abgelehnt");
  });

  it("un jeton glissé dans une query relative ne sort pas non plus", () => {
    const t = fehlerBereinigen(`GET /rest/v1/woche?access_token=${JWT}`);
    expect(t).not.toContain("eyJ");
  });

  it("TÉMOIN · un mot qui commence par « eyJ » sans être un jeton reste lisible", () => {
    //  Un masque qui mordrait sur n'importe quoi rendrait les rapports illisibles.
    //  Un JWT a trois parties séparées par des points ; « eyJardin » n'en est pas un.
    const t = fehlerBereinigen("eyJardin konnte nicht geladen werden");
    expect(t).toContain("eyJardin");
  });
});

describe("B9 · TÉMOINS de terrain — des messages réels, sondés après le correctif", () => {
  //  Trois cas pris dans la vraie vie de cette app, épinglés pour que la
  //  prochaine personne n'ait pas à les re-dériver. Le risque d'un filtre
  //  d'URL, c'est de mordre sur de la prose ; celui d'un masque de jeton, de
  //  manger un chemin utile. Les deux sont tenus ici.
  it("une phrase allemande avec « / » collé à une lettre ne bouge pas", () => {
    expect(fehlerBereinigen("Urlaub und/oder Krankheit? Bitte prüfen"))
      .toBe("Urlaub und/oder Krankheit? Bitte prüfen");
  });

  it("un chemin SANS query reste entier — c'est ce qui rend le rapport utile", () => {
    expect(fehlerBereinigen("Modul /src/modules/lohn/logic.js konnte nicht geladen werden"))
      .toBe("Modul /src/modules/lohn/logic.js konnte nicht geladen werden");
  });

  it("une URL de fichier signée perd son jeton mais garde le fichier", () => {
    const t = fehlerBereinigen("GET /storage/v1/object/sign/plaene/KW47.pdf?token=eyJhbGciOiJIUzI1NiJ9.eyJhIjoiYiJ9.Zm9vYmFyYmF6 403");
    expect(t, "on sait QUEL fichier a échoué").toContain("/storage/v1/object/sign/plaene/KW47.pdf");
    expect(t, "et le code de retour, qui est le plus utile").toContain("403");
    expect(t, "mais rien du jeton").not.toContain("eyJ");
  });
});

describe("B9 · TÉMOINS — les nettoyages d'avant ne bougent pas", () => {
  it("UUID, e-mail, nombres longs : inchangés", () => {
    const t = fehlerBereinigen("ma 123e4567-e89b-42d3-a456-426614174000 kontakt a@b.test nr 123456");
    expect(t).toContain("{uuid}");
    expect(t).toContain("{email}");
    expect(t).not.toContain("123456");
  });

  it("la coupe à la longueur maximale tient toujours", () => {
    expect(fehlerBereinigen("x".repeat(500)).length).toBeLessThanOrEqual(300);
    expect(fehlerBereinigen("x".repeat(500), 40).length).toBeLessThanOrEqual(40);
  });
});

describe("B9 · T44 — ÉTEINT (défaut) : le texte sort exactement comme avant B9", () => {
  //  La clé est livrée AUS. Sous AUS, `fehlerBereinigen` doit rendre MOT POUR
  //  MOT ce que rendait la version en prod (8b2c35a640) : les quatre chaînes
  //  ci-dessous ont été mesurées sur cette version-là et sont épinglées ici.
  //  Si une seule bouge, c'est que le correctif fuit sous AUS.
  const JWT_AUS = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhYmMiLCJyb2xlIjoiYW5vbiJ9.QmFuY1NpZ25hdHVyZU51ckZ1ZXJEZW5CYW5j";
  const aus = () => schalterLeserSetzen(() => ({}));

  it("clé absente : l'URL relative garde sa query, comme en prod", () => {
    aus();
    expect(fehlerBereinigen("Failed to fetch /rest/v1/mitarbeiter?select=*&apikey=geheim123"))
      .toBe("Failed to fetch /rest/v1/mitarbeiter?select=*&apikey=geheim123");
  });

  it("clé absente : le refresh_token opaque sort entier, comme en prod", () => {
    aus();
    expect(fehlerBereinigen("GET:/auth/v1/token?grant_type=refresh_token&refresh_token=A1b2C3d4E5f6G7h8"))
      .toBe("GET:/auth/v1/token?grant_type=refresh_token&refresh_token=A1b2C3d4E5f6G7h8");
  });

  it("clé absente : le JWT n'est pas masqué, comme en prod", () => {
    aus();
    expect(fehlerBereinigen(`Authorization Bearer ${JWT_AUS} abgelehnt`))
      .toBe(`Authorization Bearer ${JWT_AUS} abgelehnt`);
  });

  it("clé absente : l'URL ABSOLUE est coupée et les vieux masques tiennent", () => {
    aus();
    expect(fehlerBereinigen("POST https://exemple.test/auth/v1/token?grant_type=password fehlgeschlagen"))
      .toBe("POST https://exemple.test/auth/v1/token fehlgeschlagen");
    const t = fehlerBereinigen("ma 123e4567-e89b-42d3-a456-426614174000 kontakt a@b.test nr 123456");
    expect(t).toContain("{uuid}");
    expect(t).toContain("{email}");
    expect(t).not.toContain("123456");
  });

  it("clé à une autre valeur que « an » : toujours ÉTEINT", () => {
    schalterLeserSetzen(() => ({ "diagnose:fehlerlog_maske": "aus" }));
    expect(fehlerBereinigen("Failed to fetch /rest/v1/x?apikey=geheim123")).toContain("apikey=geheim123");
    schalterLeserSetzen(() => ({ "diagnose:fehlerlog_maske": true }));
    expect(fehlerBereinigen("Failed to fetch /rest/v1/x?apikey=geheim123")).toContain("apikey=geheim123");
  });

  it("le lecteur de la carte jette : on reste ÉTEINT, le filet ne tombe pas", () => {
    schalterLeserSetzen(() => { throw new Error("carte injoignable"); });
    expect(() => fehlerBereinigen("Failed to fetch /rest/v1/x?apikey=geheim123")).not.toThrow();
    expect(fehlerBereinigen("Failed to fetch /rest/v1/x?apikey=geheim123")).toContain("apikey=geheim123");
  });
});
