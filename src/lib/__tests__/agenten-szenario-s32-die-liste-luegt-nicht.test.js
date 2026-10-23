// ============================================================
//  S32 — « KEIN_PROFIL : der Unbekannte an der Tür, und der Master, der
//  immer noch alles hat ».  BANC DU CORRECTEUR, 04.09.2026.
//
//  CE QUE LA MESURE A RENDU (rendu du mesureur, docs/AUTOPILOT/
//  SZENARIEN-100-LAUF/2026-09-04/32.json, sonde SCHIRM, profil
//  « Administrator », vraie fenêtre Chrome sur la base d'exploitation) :
//
//      « Failed to load resource: the server responded with a status of
//        401 () @ …/functions/v1/admin-accounts — 1 occurrence par sonde »
//
//  pendant que la MÊME session lit et écrit `app_state` sans une faute.
//  La session est vivante ; c'est la porte des comptes qui refuse le jeton.
//
//  LE DÉFAUT QUE CE REFUS A RÉVÉLÉ — et que ce banc tient fermé :
//  `callAdmin` jetait le STATUT et ne gardait que le corps ; `loadKonten`
//  posait `setKonten([])` ; l'écran « Mein Konto → TEAM & ROLLEN » affichait
//  alors sa ligne de maison « Noch keine Rollen-Zugänge. » — il AFFIRMAIT
//  qu'aucun accès Disposition n'existe, à la seconde où il venait d'échouer
//  à les lire. Et dans les Stammdaten, la même liste vide rendait un bouton
//  « Einladen » sur chaque ligne : l'écran menait à un acte faux.
//
//  C'est S32 exactement à l'envers : le scénario demande que l'écran où la
//  Verwaltung INSCRIT un accès inconnu dise la vérité sur les accès.
//
//  CE QUE CE BANC NE REJOUE PAS, PARCE QUE C'EST DÉJÀ PROUVÉ AILLEURS —
//  la doctrine du brief (« ce qu'un banc vert prouve déjà ne se réécrit
//  pas ») :
//    · `ansichtenVon(KEIN_PROFIL) === []`, `darfSchreiben(b, KEIN_PROFIL)`
//      faux sur les 15 SCHREIB_BEREICHE, `startAnsicht(KEIN_PROFIL) === "konto"`
//      → agenten-axe-r06-a3-a5-a6-a7-a8-a12-leben-und-quer.test.js (l.102-105)
//      et agenten-r06-das-entzogene-recht-wartet-auf-morgen.test.js (l.357-360) ;
//    · KEIN_PROFIL_TEXT rendu dans les SIX langues (bord (5) de S32)
//      → même banc r06/a3, « les mots que l'écran des rôles dit à
//      l'utilisateur parlent les six langues ».
// ============================================================
import { describe, expect, it } from "vitest";
import { bisElementende } from "../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { ttFor } from "../../i18n.js";
import {
  kontenStatus, kontenGelesen, kontenFehlerText, adminAntwortFehler,
} from "../kontenFehler.js";

const APP = fs.readFileSync(
  path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");

/** La forme exacte que rend `supabase.functions.invoke` : un
 *  `FunctionsHttpError` qui porte la Response entière sous `context`. */
const httpFehler = (status, corps) => ({
  name: "FunctionsHttpError",
  message: "Edge Function returned a non-2xx status code",
  context: { status, json: async () => corps },
});

/** Et la forme quand le serveur n'a JAMAIS parlé (câble coupé). */
const netzFehler = () => ({ name: "FunctionsFetchError", message: "Failed to fetch" });

describe("S32 ① le statut HTTP est le fait — il ne se jette plus", () => {
  it("le statut se lit sur la réponse (context.status), là où personne ne le lisait", () => {
    expect(kontenStatus(httpFehler(401, { error: "Nicht angemeldet" }))).toBe(401);
    expect(kontenStatus(httpFehler(403, { error: "Keine Berechtigung (role=…)" }))).toBe(403);
    expect(kontenStatus(httpFehler(400, { error: "Unbekannte Rolle" }))).toBe(400);
  });

  it("un câble coupé n'est PAS un refus : absence de statut, pas statut zéro déguisé", () => {
    expect(kontenStatus(netzFehler())).toBe(0);
    expect(kontenStatus(null)).toBe(0);
    expect(kontenStatus("boum")).toBe(0);
  });

  it("l'erreur levée par la porte porte désormais son statut ET le mot du serveur", async () => {
    const e = await adminAntwortFehler(httpFehler(401, { error: "Nicht angemeldet" }));
    expect(e).toBeInstanceOf(Error);
    expect(e.status).toBe(401);
    expect(e.serverWortlaut).toBe("Nicht angemeldet");
    expect(String(e.message).trim().length).toBeGreaterThan(10);
  });

  it("un corps illisible ne fait pas perdre le statut", async () => {
    const e = await adminAntwortFehler({
      name: "FunctionsHttpError", message: "boum",
      context: { status: 502, json: async () => { throw new Error("kein JSON"); } },
    });
    expect(e.status).toBe(502);
    expect(e.serverWortlaut).toBe("boum");
  });
});

describe("S32 ② trois faits, trois phrases — « échec ≠ absence »", () => {
  it("seul un 200 autorise l'écran à dire quoi que ce soit sur le NOMBRE d'accès", () => {
    expect(kontenGelesen(200)).toBe(true);
    for (const st of [0, 400, 401, 403, 429, 500]) expect(kontenGelesen(st), String(st)).toBe(false);
  });

  it("401, 403 et le refus de service ne se disent pas de la même façon", () => {
    const a = kontenFehlerText(401, "Nicht angemeldet");
    const b = kontenFehlerText(403, "Keine Berechtigung (role=disposition, drole=lohn, uid=8f2…)");
    const c = kontenFehlerText(0, "Failed to fetch");
    expect(new Set([a, b, c]).size).toBe(3);
    // aucune des trois ne peut être confondue avec « il n'y en a aucun »
    for (const m of [a, b, c]) expect(m).not.toMatch(/Noch keine Rollen-Zug/);
  });

  it("le 401 nomme le fait mesuré le 04.09 sans accuser la personne", () => {
    const m = kontenFehlerText(401, "Nicht angemeldet");
    expect(m).toContain("401");
    // il ne prétend PAS que la session est morte : la mesure du 04.09 montre
    // une session vivante refusée par cette seule porte, et `sitzung-tot.js`
    // a déjà payé le défaut symétrique.
    expect(m).not.toMatch(/abgelaufen|expiré|expired/i);
  });

  it("le 403 ne recrache pas l'identifiant interne du serveur à l'écran", () => {
    const m = kontenFehlerText(403, "Keine Berechtigung (role=disposition, drole=lohn, uid=8f2a1b3c)");
    expect(m).not.toContain("uid=");
    expect(m).not.toContain("8f2a1b3c");
  });

  it("un 400 GARDE la phrase du serveur : c'est la seule qui dit quoi faire", () => {
    expect(kontenFehlerText(400, "Unbekannte Rolle: controlling")).toBe("Unbekannte Rolle: controlling");
    expect(kontenFehlerText(400, "email und role erforderlich")).toBe("email und role erforderlich");
  });

  it("service coupé et rate-limit reprennent les phrases déjà écrites de la maison", () => {
    expect(kontenFehlerText(402, "exceed_egress_quota")).toMatch(/gesperrt/);
    expect(kontenFehlerText(429, "rate limit")).toMatch(/Zu viele Versuche/);
  });
});

describe("S32 ③ aucune dette muette : les six langues, ou rien", () => {
  const LANGUES = ["fr", "en", "tr", "pl", "ro"];
  // Toutes les phrases que le module peut rendre, hors mot brut du serveur.
  const PHRASES = [
    kontenFehlerText(0, ""),
    kontenFehlerText(403, ""),
    kontenFehlerText(402, ""),
    kontenFehlerText(429, ""),
  ];

  it("chaque phrase de la porte des comptes existe déjà dans les cinq autres langues", () => {
    for (const p of PHRASES) {
      for (const l of LANGUES) {
        expect(ttFor(l, p), `${p} / ${l}`).not.toBe(p);
      }
    }
  });

  it("la phrase du 401 s'appuie sur une clef traduite (le « (HTTP 401) » n'est pas un mot)", () => {
    const stamm = kontenFehlerText(401, "").replace(" (HTTP 401)", "");
    for (const l of LANGUES) expect(ttFor(l, stamm), l).not.toBe(stamm);
  });
});

describe("S32 ④ l'écran lui-même — la ligne qui mentait, le bouton qui menait à l'acte", () => {
  it("plus aucun `callAdmin` ne lève une erreur sans son statut", () => {
    expect(APP).not.toContain('let msg=error.message||"Serverfehler"');
    expect(APP.match(/if\(error\)throw await adminAntwortFehler\(error\);/g) || []).toHaveLength(2);
  });

  it("« Noch keine Rollen-Zugänge. » ne se dit plus que quand la liste A ÉTÉ lue", () => {
    expect(APP).toContain('{kontenFehler||tt("Noch keine Rollen-Zugänge.")}');
  });

  it("le bouton « Einladen » des Stammdaten est inerte tant que la liste est inconnue", () => {
    // ------------------------------------------------------------
    //  07.10.2026 (n°463) — LA RÈGLE N'A PAS BOUGÉ, SON ÉCRITURE SI.
    //
    //  Ce cas épinglait la condition en toutes lettres :
    //      disabled={!m.email||busyK===m.id||!!kontenFehler}
    //  Elle portait DEUX faits dans un même `||` : « on ne sait pas » et
    //  « il n'y a pas d'adresse » — exactement les deux que S32 sépare
    //  partout ailleurs. Le Wortlaut 391 a fait entrer trois états de plus
    //  (einladbar, erneut, gesperrt) et un envoi groupé qui doit DÉCIDER à
    //  partir d'eux : une condition ne décide pas, elle grise.
    //
    //  L'état est donc nommé une fois, dans `einladeStand`, et c'est lui que
    //  ce cas garde. Le fait que S32 défend — un échec de lecture ne se lit
    //  jamais comme « personne n'a de compte » — est vérifié ici sur le
    //  nom, `unbekannt`, et non plus sur une suite de `||`.
    // ------------------------------------------------------------
    expect(APP, "l'état d'accès a un seul fabricant").toContain("const einladeStand=(m)=>{");
    expect(APP, "« on ne sait pas » est un état nommé, pas un vide")
      .toContain('if(kontenFehler||konten===null)return{st:"unbekannt"');
    // Le bouton reste EN PLACE et inerte : un vide se lit comme une panne, pas
    // comme un refus (S38). On garde le `disabled`, pas la forme exacte du
    // gestionnaire — un `onClick` vide a disparu depuis, et c'est mieux ainsi :
    // un bouton désactivé n'a pas besoin d'un geste qui ne fait rien.
    // Écrit en `toContain` et non en expression régulière : la version
    // précédente de ce cas portait un motif dont les antislashs avaient été
    // perdus à l'écriture — il contenait une alternative VIDE et matchait
    // n'importe quoi. Il est resté vert en ne mesurant rien. Une chaîne
    // littérale ne peut pas se décomposer ainsi.
    const inert = APP.indexOf('if(stand.st==="unbekannt"||stand.st==="ohne_mail")');
    expect(inert, "l'état inerte existe dans l'écran").toBeGreaterThan(0);
    expect(bisElementende(APP, inert), "et dans cet état le bouton reste en place, inerte")
      .toContain("disabled");
    expect(APP, "l'ancienne condition fourre-tout a disparu")
      .not.toContain("disabled={!m.email||busyK===m.id||!!kontenFehler}");
  });

  it("les deux écrans jumeaux tiennent le même troisième état", () => {
    expect(APP.match(/const\[kontenFehler,setKontenFehler\]=useState\(""\);/g) || []).toHaveLength(2);
    expect(APP.match(/setKontenFehler\(""\);/g) || []).toHaveLength(2);
  });
});
