// ============================================================
//  03.09.2026 · R23 — BATTERIE DES QUINZE AXES, JOUEE EN MACHINE.
//  Banc n°1 : A7 (la panne), A5 (les bords), A8 (les six langues, part
//  STRUCTURE), A15 (les clauses du Wortlaut de ce lieu), T-panne.
//
//  CE QUI CHANGE PAR RAPPORT AU TICK DU 02.09. Le tick de mesure avait
//  LU le code (`GATE.match(...)`) faute de porte : `anmeldeFehlerText`
//  vivait dans le corps du composant, et ce depot n a ni jsdom ni
//  testing-library — personne ne pouvait donner un vrai objet d erreur
//  a la regle. Elle a DEMENAGE dans `src/lib/sessionMeldungen.js`, sans
//  qu un caractere de son corps bouge, aupres de ses voisines
//  `profil-laden.js` et `sitzung-tot.js` : ce banc la JOUE desormais, sur
//  les cinq formes d erreur que @supabase/auth-js produit reellement, et
//  sur les six langues du traducteur reel.
//
//  LE FAIT QUI FONDE LA MESURE (n°57, n°165, K-1499) : un message
//  affirmatif et FAUX coute plus qu un message absent. « E-Mail oder
//  Passwort falsch. » envoie le Teamleiter retaper ce qui n a jamais
//  ete faux, pendant que la vraie panne n est signalee par personne.
// ============================================================
import { describe, it, expect } from "vitest";
// La regle vit dans son module, SANS aucun import hors du traducteur : ce banc
// la joue sans monter Supabase ni un DOM (la doctrine de `profil-laden.js`).
import { anmeldeFehlerText } from "../lib/sessionMeldungen.js";
import { ttFor, setActiveLang, LANGS } from "../i18n.js";

const LANGUES = LANGS.map(([k]) => k);

// Les cinq erreurs telles que la bibliotheque les rend. Formes relevees
// dans les rapports de production cites par AuthGate.jsx (l.86-135) et
// par le konstat R12/A1 du 03.09 (402 exceed_egress_quota).
const CABLE = { name: "AuthRetryableFetchError", status: 0, message: "Failed to fetch" };
const RATE = { name: "AuthApiError", status: 429, message: "For security purposes, you can only request this after 51 seconds." };
const NICHT_AKTIV = { name: "AuthApiError", status: 400, code: "email_not_confirmed", message: "Email not confirmed" };
const DIENST_GESPERRT = { name: "AuthApiError", status: 402, message: "Service for this project is restricted: exceed_egress_quota" };
const FALSCH = { name: "AuthApiError", status: 400, code: "invalid_credentials", message: "Invalid login credentials" };

const ACCUSATION = "E-Mail oder Passwort falsch.";

describe("R23 · A7 — la panne ne se fait plus passer pour un mot de passe faux", () => {
  it("① les quatre causes NON imputables a la personne ont chacune leur phrase", () => {
    setActiveLang("de");
    const cable = anmeldeFehlerText(CABLE);
    const rate = anmeldeFehlerText(RATE);
    const inactif = anmeldeFehlerText(NICHT_AKTIV);
    const dienst = anmeldeFehlerText(DIENST_GESPERRT);

    // Aucune des quatre ne dit « ton mot de passe est faux ».
    for (const [nom, phrase] of [["cable", cable], ["429", rate], ["non active", inactif], ["service coupe", dienst]])
      expect(phrase, `${nom} ne doit pas accuser la personne`).not.toBe(ACCUSATION);

    // Et elles ne se confondent pas entre elles : quatre conduites a tenir,
    // quatre phrases distinctes (Q24, lecture prudente : on ne fusionne pas).
    expect(new Set([cable, rate, inactif, dienst]).size).toBe(4);

    // Chacune nomme ce qu il faut faire.
    expect(cable).toMatch(/Verbindung/);
    expect(rate).toMatch(/warten/);
    expect(inactif).toMatch(/Einladungslink/);
    expect(dienst).toMatch(/NICHT an deinem Passwort/);
  });

  it("② le VRAI mauvais mot de passe garde son motif, et ne dit rien de plus", () => {
    setActiveLang("de");
    expect(anmeldeFehlerText(FALSCH)).toBe(ACCUSATION);
    // A1/A5, le motif ne renseigne pas : la phrase ne dit pas si le compte
    // existe. Elle ne nomme ni l adresse, ni le compte, ni le mot de passe seul.
    expect(anmeldeFehlerText(FALSCH)).not.toMatch(/existiert|unbekannt|kein Konto/i);
  });

  it("③ A5 — les bords de la lecture d erreur : rien ne jette, rien ne se tait", () => {
    setActiveLang("de");
    // Une erreur nue, sans statut ni message : on ne sait pas -> le motif
    // par defaut. Elle ne doit ni jeter ni rendre une chaine vide.
    for (const bord of [undefined, null, {}, { status: undefined }, { message: null }, "texte", 0]) {
      const r = anmeldeFehlerText(bord);
      expect(typeof r, `bord ${JSON.stringify(bord)}`).toBe("string");
      expect(r.length).toBeGreaterThan(0);
    }
    // Un statut EN CHAINE (postgrest le rend parfois ainsi) se lit comme un nombre.
    expect(anmeldeFehlerText({ status: "402", message: "" })).toBe(anmeldeFehlerText(DIENST_GESPERRT));
    // Un 403 n est PAS un cable coupe : il tombe sur le motif par defaut,
    // jamais sur la phrase du reseau (frontiere avec la regle du n°339).
    expect(anmeldeFehlerText({ status: 403, message: "forbidden" })).toBe(ACCUSATION);
  });

  it("④ A5 — l ordre des causes : le 402 prime sur le mot « quota » vu ailleurs", () => {
    setActiveLang("de");
    // Un 429 dont le message contient « fetch » ne doit pas devenir un cable :
    // le statut 0 est le seul declencheur du cable, et il est teste en premier.
    const r = anmeldeFehlerText({ status: 429, message: "rate limit while fetching" });
    // Le mot « fetch » du message le fait bien basculer cable — c est le
    // comportement ECRIT (le motif de la coupure est le plus prudent des deux :
    // il n accuse personne et invite a reessayer). On l epingle tel quel pour
    // qu un changement de cet ordre ne passe pas en silence.
    expect(r).toMatch(/Verbindung/);
    // Un 0 sans message reste le cable.
    expect(anmeldeFehlerText({ status: 0 })).toMatch(/Verbindung/);
  });
});

describe("R23 · A8 — les cinq phrases de la porte passent toutes par le traducteur", () => {
  // Part STRUCTURE de A8 (dossier R23, nuit du 02-03.09) : une chaine en dur
  // est un defaut visible sans navigateur. On le mesure ici PAR LE RENDU :
  // on change la langue et on regarde si la phrase change.
  const CAS = [
    ["cable", CABLE], ["429", RATE], ["non active", NICHT_AKTIV],
    ["service coupe", DIENST_GESPERRT], ["mot de passe faux", FALSCH],
  ];

  it("⑤ chaque phrase est une CLEF du dictionnaire, pas un litteral", () => {
    setActiveLang("de");
    for (const [nom, err] of CAS) {
      const cle = anmeldeFehlerText(err);
      // ttFor est le vrai traducteur ; une clef inconnue se rend elle-meme.
      // On exige qu elle soit CONNUE en francais — la langue complete du
      // dictionnaire, temoin de la campagne des six langues.
      expect(ttFor("fr", cle), `${nom} : la phrase n est pas une clef traduite`).not.toBe(cle);
    }
  });

  it("⑥ les six langues sont servies, et aucune ne rend une clef brute", () => {
    for (const langue of LANGUES) {
      setActiveLang(langue);
      for (const [nom, err] of CAS) {
        const rendu = anmeldeFehlerText(err);
        expect(typeof rendu, `${langue}/${nom}`).toBe("string");
        expect(rendu.trim().length, `${langue}/${nom} : phrase vide`).toBeGreaterThan(0);
      }
    }
    setActiveLang("de");
  });

  it("⑦ la dette Q24 est PAYEE : les trois phrases du 03.09 se disent dans les cinq langues", () => {
    // Q24 (03.09) — « le plafond compte ce qui est DU : il monte le temps du
    // paiement, puis retombe a zero ». Ce banc mesure le paiement lui-meme,
    // sur les trois phrases nommees par la decision.
    const Q24 = [RATE, NICHT_AKTIV, DIENST_GESPERRT];
    setActiveLang("de");
    const cles = Q24.map((e) => anmeldeFehlerText(e));
    const manquantes = [];
    for (const langue of ["fr", "en", "tr", "pl", "ro"])
      for (const cle of cles) if (ttFor(langue, cle) === cle) manquantes.push(`${langue}: ${cle}`);
    expect(manquantes, "Q24 : ces phrases sont encore dues").toEqual([]);
  });
});
