// ============================================================
//  14.10.2026 · n°487 — LA CLOCHE PORTAIT LE NOM DU COMPTE, PAS SA VALEUR.
//
//  LE FAIT MESURÉ (lecture du code, tête 03fb995a8) :
//   · `AuthGate` lit le profil par
//       .select("role,drole,mitarbeiter_id,email,aktiv").eq("id", session.user.id)
//     — `id` N'EST PAS demandé. L'objet rendu part tel quel dans
//     `<App account={profile}>`, donc `account.id` valait `undefined`.
//   · `App.jsx` construit l'adresse de sa cloche ainsi :
//       kontoId:(props.account&&props.account.id)||null
//     → `kontoId` valait TOUJOURS `null`.
//   · `passtZuWho` (5e forme, Q21 du 03.09) exige l'inverse :
//       if (istKontoZiel(n.an)) return !!who.kontoId && …
//     → AUCUN avis `konto:<uuid>` (« Dein Recht wurde geändert »,
//       « Dein Zugang wurde deaktiviert/gelöscht ») n'atteignait personne.
//
//  C'est exactement le défaut que le Wortlaut 477 (08.10) annonce avoir
//  fermé — « LA CLOCHE PORTE ENFIN LE COMPTE ». Il avait câblé le NOM.
//
//  POURQUOI AUCUN BANC NE LE VOYAIT. `wortlaut-477-notifikationen.test.js`
//  l.241 vérifie le TEXTE de la source (`expect(app).toMatch(/…glockeWer…/)`)
//  et les bancs de `passtZuWho` passent un `kontoId` en dur. Un banc qui lit
//  un nom reste vert quand la valeur est indéfinie.
//
//  CE BANC MESURE LA VALEUR, D'UN BOUT À L'AUTRE. Il part de ce que les
//  TROIS portes du compte produisent — le select, l'appareil qui se souvient,
//  le harnais — applique la formule de la cloche, et exige qu'un avis
//  `konto:<uuid>` fabriqué par `rechtEntzogenNotif` arrive chez son
//  destinataire. Le banc 477 tient le nom dans la source ; celui-ci tient la
//  valeur. Les deux ensemble ferment la boucle.
//
//  ⑤ est le garde-fou du banc lui-même : un compte SANS identifiant ne doit
//  joindre personne. Sans lui, un `kontoId` rempli de n'importe quoi ferait
//  passer les quatre autres.
//
//  ⚠ LE VOISIN. `App.jsx` passe AUSSI un `kontoId` aux écrans Todo
//  (`<AufgabeSchirm>`, `<TodoEcke>`) — mais c'est le COURRIEL, pas l'uuid, et
//  c'est lui qui fait foi là-bas : `todo.besitzerId` et l'`akteur` d'un
//  Bericht portent déjà cette valeur. Deux identités, un seul nom ; ⑦ tient
//  la frontière pour qu'une future « harmonisation » ne les confonde pas.
//  Le détail est écrit dans `lib/profil-laden.js`, chez l'autorité.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kontoAusProfil, gemerktesProfil } from "../profil-laden.js";
import { harnischKonto } from "../dev-harnisch.js";
import { emLow } from "../format.js";
import { aufgabenFiltern } from "../../modules/todo/aufgabe.js";
import { passtZuWho, wirdGeliefert, kontoAdresse } from "../../modules/notifications/logic.js";
import { rechtEntzogenNotif } from "../../modules/notifications/ereignisse.js";

//  Le compte de la personne : `profiles.id`, qui EST `auth.users.id`
//  (APPLY-ALL-v2.sql §4 : « id uuid primary key references auth.users (id) »).
const UID = "6f1d9b2e-3c44-4f8a-9e21-7a0b5c8d1234";

/** La ligne `profiles` complète, telle qu'elle existe en base. */
const ZEILE = {
  id: UID, email: "nya@josan.de", role: "disposition", drole: "lohn",
  mitarbeiter_id: "MA-17", aktiv: true, created_at: "2026-01-04T08:00:00Z",
};

/** La liste que `AuthGate` passe à `.select(…)`. Elle n'est pas exportée par
 *  l'écran : la garde R06/A12
 *  (`agenten-r06-das-entzogene-recht-wartet-auf-morgen`) l'épingle mot pour
 *  mot dans la source, et c'est elle qui tient ce fait-là. Ici on s'en sert
 *  pour fabriquer une réponse serveur FIDÈLE ; ce que ce banc prouve ne
 *  dépend de toute façon pas de son contenu, puisque l'identifiant du compte
 *  ne vient PAS du select. */
const PROFIL_SPALTEN = "role,drole,mitarbeiter_id,email,aktiv";

/** PostgREST ne rend QUE les colonnes demandées : on projette la ligne à
 *  travers cette liste pour obtenir exactement ce qu'`AuthGate` reçoit. */
function wieDerServerAntwortet(zeile, spalten) {
  const aus = {};
  for (const s of String(spalten).split(",")) {
    const k = s.trim();
    if (k && Object.prototype.hasOwnProperty.call(zeile, k)) aus[k] = zeile[k];
  }
  return aus;
}

/** La formule de la cloche de la Disposition, mot pour mot comme
 *  `App.jsx#glockeWer`. Le banc 477 prouve que l'écran l'écrit ainsi ; ici on
 *  mesure ce qu'elle VAUT. */
const glockeWer = (account, drole) => ({ art: "dispo", drole, kontoId: (account && account.id) || null });

/** L'avis que la Disposition envoie en retirant un droit (App.jsx `saveRollen`
 *  → `rechtEntzogenNotif({kontoId: ziel.id, …})`, où `ziel` vient de
 *  `admin.from("profiles").select("*")` : un vrai uuid de `profiles`). */
const AVIS = rechtEntzogenNotif({ kontoId: UID, name: "Nya", drole: "Lohn", bereich: "Lohn", wer: "Proprietaire" });

describe("n°487 · le compte arrive jusqu'à la cloche — par ses trois portes", () => {
  it("l'avis part bien vers UN compte nommé", () => {
    expect(AVIS, "sans kontoId, rechtEntzogenNotif rend null").not.toBe(null);
    expect(AVIS.an).toBe(kontoAdresse(UID));
  });

  it("① porte du select : ce que le serveur rend n'a pas d'`id`, le compte en a un quand même", () => {
    const data = wieDerServerAntwortet(ZEILE, PROFIL_SPALTEN);
    expect(data.role, "le select rapporte bien le rôle").toBe("disposition");
    expect(data.id, "la liste de colonnes ne demande toujours pas `id` — c'est le fait de départ").toBeUndefined();

    //  L'AUTORITÉ EST LA SESSION, PAS LA LIGNE : la ligne a été choisie par
    //  `.eq("id", session.user.id)`, et `profiles.id` référence
    //  `auth.users(id)`. Les deux sont le même uuid par construction, et
    //  celui de la session ne dépend d'aucun droit de lecture de colonne.
    const konto = kontoAusProfil(UID, data);
    expect(konto.id, "le compte remis à <App> doit porter son identifiant").toBe(UID);
    expect(konto.role, "et ne rien perdre au passage").toBe("disposition");

    const wer = glockeWer(konto, "lohn");
    expect(wer.kontoId, "la cloche doit porter une VALEUR, pas null").toBe(UID);
    expect(passtZuWho(AVIS, wer), "l'avis konto:<uuid> atteint enfin son destinataire").toBe(true);
    expect(wirdGeliefert(AVIS, wer), "et il est livré — ciblage par compte = livraison garantie").toBe(true);
  });

  it("② porte de l'appareil qui se souvient (S57, hors ligne) : le profil relu porte le compte", () => {
    //  Ce qui dort dans l'appareil : `{uid, profil}` — l'uid y est DÉJÀ,
    //  `merkbaresProfil` l'écrit. Il n'était simplement jamais rendu au profil.
    //  Le reposer À LA LECTURE répare aussi les appareils qui ont rangé leur
    //  profil AVANT ce correctif : rien à migrer.
    const range = { uid: UID, profil: { role: "disposition", drole: "lohn", email: "nya@josan.de", aktiv: true } };
    const konto = gemerktesProfil(range, UID);
    expect(konto, "le profil rangé se relit pour ce compte").not.toBe(null);
    expect(konto.id, "et il porte l'identifiant du compte qui l'a écrit").toBe(UID);

    const wer = glockeWer(konto, "lohn");
    expect(passtZuWho(AVIS, wer), "six heures sous terre ne coupent pas la cloche du compte").toBe(true);
  });

  it("③ porte du harnais (?dev=dispo) : la démo peut montrer le geste, pas seulement le décrire", () => {
    const konto = harnischKonto("?dev=dispo", true);
    expect(konto, "le harnais rend bien un compte en développement").not.toBe(null);
    expect(konto.id, "sans identifiant, la démo tairait justement l'avis qu'on veut montrer").toBeTruthy();

    const avisDemo = rechtEntzogenNotif({ kontoId: konto.id, name: "Demo", drole: "Lohn", wer: "Proprietaire" });
    const wer = glockeWer(konto, "master");
    expect(passtZuWho(avisDemo, wer), "en démo aussi, l'avis arrive").toBe(true);
  });

  it("④ l'avis d'un AUTRE compte ne vient pas chez soi", () => {
    const konto = kontoAusProfil(UID, wieDerServerAntwortet(ZEILE, PROFIL_SPALTEN));
    const autre = rechtEntzogenNotif({ kontoId: "aaaaaaaa-1111-4111-8111-bbbbbbbbbbbb", name: "X", wer: "W" });
    expect(passtZuWho(autre, glockeWer(konto, "lohn")), "konto:<id> est personnelle — un id n'est pas un autre").toBe(false);
  });

  it("⑤ garde-fou : un compte SANS identifiant n'atteint toujours personne", () => {
    //  C'est l'état d'avant, gardé exprès : si ce cas passait au vert, le banc
    //  ne mesurerait plus une valeur mais un nom.
    const sansId = { role: "disposition", drole: "lohn", email: "nya@josan.de" };
    const wer = glockeWer(sansId, "lohn");
    expect(wer.kontoId).toBe(null);
    expect(passtZuWho(AVIS, wer), "jamais un « à peu près » : sans compte, pas d'adresse").toBe(false);

    //  Et sans compte à viser, l'émetteur ne fabrique même pas de cloche.
    expect(rechtEntzogenNotif({ kontoId: "", name: "Nya", wer: "W" })).toBe(null);
  });

  it("⑦ la frontière des deux `kontoId` : l'uuid pour la cloche, le courriel pour les Todo", () => {
    const konto = kontoAusProfil(UID, wieDerServerAntwortet(ZEILE, PROFIL_SPALTEN));

    //  Côté CLOCHE, l'identité Todo ne livre rien : le courriel n'est pas une
    //  adresse de cloche. « Harmoniser » les deux noms sur le courriel
    //  rouvrirait exactement le défaut n°487.
    expect(passtZuWho(AVIS, { art: "dispo", drole: "lohn", kontoId: emLow(konto.email) }),
      "konto:<uuid> ne se lit pas avec un courriel").toBe(false);

    //  Côté TODO, l'uuid ne retrouve rien : les tâches déjà rangées portent le
    //  courriel en `besitzerId`. Les y remplacer par l'uuid les orphelinerait.
    const meine = [{ id: "t1", titel: "Prüfung", status: "offen", besitzerId: emLow(konto.email) }];
    const wahl = { meine: true };
    expect(aufgabenFiltern(meine, wahl, { id: emLow(konto.email) }),
      "le courriel fait foi chez les Todo").toHaveLength(1);
    expect(aufgabenFiltern(meine, wahl, { id: konto.id }),
      "l'uuid n'y désigne personne — les deux identités ne se substituent pas").toHaveLength(0);
  });

  it("⑧ la cloche du MITARBEITER porte le compte aussi — et la vue EMPRUNTÉE ne le porte pas", () => {
    //  14.10.2026, ordre de Proprietaire. `<NotificationBell who={{art:"ma",id:me.id}}>`
    //  n'avait AUCUN `kontoId` : `me.id` est un id de FICHE, jamais
    //  `profiles.id`. Un compte salarié — et un compte Disposition entré dans
    //  SA vue salarié par la double casquette du 13.10 — ne pouvait donc pas
    //  recevoir un avis `konto:<uuid>`.
    //
    //  RIEN À CHANGER DANS LA LOI : `passtZuWho` teste `istKontoZiel` AVANT de
    //  regarder `who.art`. La cinquième forme était déjà ouverte aux deux
    //  mondes ; c'est l'écran qui ne lui donnait pas de quoi se reconnaître.
    const salarie = { art: "ma", id: "MA-17", kontoId: UID };
    expect(passtZuWho(AVIS, salarie), "le salarié reçoit l'avis de SON compte").toBe(true);
    expect(wirdGeliefert(AVIS, salarie), "et il lui est livré").toBe(true);

    //  L'état d'avant, gardé en négatif.
    expect(passtZuWho(AVIS, { art: "ma", id: "MA-17" }),
      "sans kontoId, l'avis n'atteignait personne — c'est le défaut").toBe(false);

    //  LA VUE EMPRUNTÉE NE REÇOIT RIEN DE PERSONNEL. La Disposition qui
    //  regarde la fiche d'un autre garde `kontoId` à null (App.jsx ne le passe
    //  qu'au vrai écran salarié) : une adresse `konto:` appartient à la
    //  personne, pas au service — même règle que le n°302.
    expect(passtZuWho(AVIS, { art: "ma", id: "MA-17", kontoId: null }),
      "en vue empruntée, aucun avis personnel ne s'affiche").toBe(false);

    //  AUCUNE RÉGRESSION : les adresses de fiche continuent de marcher, et un
    //  avis de compte ne fuit pas chez un autre salarié.
    expect(passtZuWho({ an: "ma:MA-17" }, salarie), "ma:<id> marche encore").toBe(true);
    expect(passtZuWho({ an: "ma:*" }, salarie), "ma:* aussi").toBe(true);
    expect(passtZuWho(AVIS, { art: "ma", id: "MA-99", kontoId: "autre-uuid" }),
      "l'avis d'un compte ne va pas chez un autre").toBe(false);
  });

  it("⑨ l'écran passe bien la valeur — les trois gestes du câblage", () => {
    //  Ce cas lit la SOURCE, et il le dit : le reste du banc mesure la valeur,
    //  mais la liaison React ne s'exerce pas sans rendu (le dépôt rend en
    //  `renderToStaticMarkup`, qui ne joue aucun effet). Comme le banc 477
    //  pour la cloche Dispo, on épingle ici les trois gestes — sans eux, ⑧
    //  resterait vrai en théorie et faux à l'écran.
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    //  r363.7.2 : la signature (fix/r3637-signatur, merge f046eb676) ajoute
    //  `konto=null` APRÈS `kontoId=null` — l'épingle suit la liste exacte.
    expect(app, "la coquille MA reçoit le compte, null par défaut")
      .toMatch(/onProfilwahl=null,kontoId=null,konto=null\}\)\{/);
    //  konto-fix 1208 G2 (00452f902d) : le nom est celui de la fiche ACTUELLE de la session (repli session.name) —
    //  le compte, lui, passe toujours par kontoId.
    expect(app, "le VRAI écran salarié le reçoit (double casquette comprise)")
      .toMatch(/\{screen==="ma"&&data&&<MA \{\.\.\.shared\} name=\{\(\(\(data\.stammdaten&&data\.stammdaten\.mitarbeiter\)\|\|\[\]\)\.find\(x=>x&&session\.maId&&x\.id===session\.maId\)\|\|\{\}\)\.name\|\|session\.name\/\*[^*]*\*\/\} kontoId=\{\(account&&account\.id\)\|\|null\}/);
    expect(app, "et la cloche le porte")
      .toMatch(/<NotificationBell who=\{\{art:"ma",id:me\.id,kontoId\}\}/);
    //  La vue empruntée, elle, n'en passe pas — c'est une absence VOULUE.
    expect(app, "la vue empruntée ne passe pas de kontoId")
      .toMatch(/\{screen==="dispo"&&viewAsMa&&data&&<MA \{\.\.\.shared\} name=\{viewAsMa\} viewAs\n/);
  });

  it("⑥ le compte sans session ne s'invente pas d'identifiant", () => {
    const data = wieDerServerAntwortet(ZEILE, PROFIL_SPALTEN);
    expect(kontoAusProfil("", data).id, "pas de session, pas d'adresse").toBeUndefined();
    expect(kontoAusProfil(null, data).id).toBeUndefined();
    expect(kontoAusProfil(UID, null), "rien à estampiller : on ne fabrique pas un compte").toBe(null);
  });
});
