// ============================================================
//  24.09.2026 · DÉFAUT n°453 (né n°452, renuméroté : le n°452 est au banc de Dokumentation) — LA RELANCE QUI RENAISSAIT CHAQUE MATIN.
//
//  MESURÉ DANS LA SOURCE, ligne à ligne ; aucun navigateur n'a été ouvert.
//  Trois sentinelles composaient leur message avec un COMPTE DE JOURS calculé
//  sur l'horloge, alors que leur identifiant déterministe ne porte, lui,
//  qu'un PALIER (3 / 7 / 14 jours) — ou rien du tout :
//    · KraftstoffWaechter    « (7 Tage offen) », « 7 Tage ohne Beleg »
//    · AbwesenheitWaechter   « (2026-08-03 – 2026-08-07 · 9 Tage) »
//    · UnterkunftUebersicht  « Vertrag endet in 28 Tagen », « … 3 Tage »
//
//  Le lendemain, le MÊME fait revient sous le MÊME id avec un texte
//  DIFFÉRENT : `meldungUnveraendert` (notifications/repository.js l.295)
//  répond « changé », `sendeAlle` (l.883) réécrit toute la liste
//  `state:notifv2`, et l'entrée repart avec un `created_at` NEUF (l.869).
//  La garde du 08.08 est contournée par le contenu même du message qu'elle
//  devait protéger — et la famille citée en exemple dans son commentaire
//  (« Tankbeleg fehlt », l.287-289) est l'une des trois.
//
//  CE QUE ÇA COÛTE, au-delà de l'écriture : la cloche s'affiche
//  « gerade eben » pour toujours, elle ne peut plus vieillir, et `spure`
//  (repository.js l.889) ajoute sa ligne `notifications_gesendet` — donc
//  `state:eventlog` renaît avec elle, au premier chargement du jour nouveau,
//  sans un geste. C'est le test ③.
//
//  CE QUE CE BANC N'AFFIRME PAS. `sendeAlle` n'appelle PAS `statusVergessen`
//  (cet appel-là vit dans `sende`, l.822) : l'accusé de lecture n'était pas
//  effacé. On ne l'écrit donc nulle part.
//
//  LA RÈGLE EXISTAIT DÉJÀ, appliquée à la Verwaltung le 03.09 (R07/A12) :
//  « le texte dit la DATE, jamais un compte à rebours »
//  (verwaltung/repository.js l.2240). Généralisée ici : UN MESSAGE NE PORTE
//  QUE DES FAITS AUSSI STABLES QUE SON IDENTIFIANT.
//
//  CE QUE CE BANC JOUE, ET CE QU'IL NE JOUE PAS. Le dépôt n'a ni jsdom ni
//  testing-library (package.json), et `renderToStaticMarkup` ne fait pas
//  partir un `useEffect` : le MONTAGE React ne peut pas être joué ici. La
//  chaîne jouée est donc tout ce qui vient après, à l'identique :
//    la Sentinelle armée comme dans main.jsx l.151-152
//      → les FABRIQUES des modules (`tankbelegMahnungen`, `auMahnungen`,
//        `vertragGlockeTitel`) — l'autorité que les trois écrans appellent,
//        jamais une copie de leur gabarit
//      → `notificationsRepository.sendeAlle` puis `raeumeAuf`, comme l'effet
//      → `storage.sSet` → le crochet → `beobachteSchreiben`.
//  Le test ⑦ referme la dernière maille : il relit la SOURCE des trois
//  écrans et atteste que ce sont bien CES fabriques-là qu'ils appellent.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, setzeSchreibBeobachter } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { berlinDatum } from "../../../lib/dates.js";
import { notificationsRepository, KV_NOTIF_V2_KEY, _resetDemo } from "../repository.js";
import { belegFehltSeit, belegFehltSeitTagen, tankbelegMahnungen } from "../../kraftstoff/logic.js";
import { auMahnungen } from "../../abwesenheit/logic.js";
import { vertragGlockeTitel, kuendigungsDeadline } from "../../unterkunft/logic.js";

const SRC = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const KS_ECRAN = SRC("../../kraftstoff/components/KraftstoffWaechter.jsx");
const AB_ECRAN = SRC("../../abwesenheit/components/AbwesenheitWaechter.jsx");
const UK_ECRAN = SRC("../../unterkunft/components/UnterkunftUebersicht.jsx");
const KS_REGEL = SRC("../../kraftstoff/logic.js");
const AB_REGEL = SRC("../../abwesenheit/logic.js");

const JOUR = 86400000;
const J1 = new Date("2026-10-07T09:00:00+02:00");   // le tour du 07.10
const J2 = new Date("2026-10-08T09:00:00+02:00");   // celui du lendemain
const J4 = new Date("2026-10-10T09:00:00+02:00");   // huit jours : l'étage 7
const DEPUIS = new Date(J1.getTime() - 5 * JOUR).toISOString();

/** Une demande de carburant dont le justificatif manque depuis cinq jours. */
const anfrage = () => ({ id: "ks-1", maId: "m01", name: "Jonas Weber",
  status: "genehmigt", transaktion: { gesendetAm: DEPUIS }, beleg: null });
/** Une Krankmeldung approuvée sans AU — même âge, même étage. */
const ANTRAEGE = [{ id: "kr-1", name: "Jonas Weber", typ: "krank",
  status: "genehmigt", fileId: null, von: "2026-10-02", bis: "2026-10-04" }];
/** Le même dossier, mais vieux de plus de quatorze jours : c'est lui qui fait
 *  partir l'escalade vers la Verwaltung et le Lohn (AU_ESKALATION_EMPFAENGER). */
const ANTRAEGE_14 = [{ id: "kr-2", name: "Jonas Weber", typ: "krank",
  status: "genehmigt", fileId: null, von: "2026-09-20", bis: "2026-09-22" }];
const MITARBEITER = [{ id: "m01", name: "Jonas Weber" }];

/** Un contrat d'Unterkunft qui se termine dans la fenêtre d'avertissement.
 *  `tage` est ce que l'écran recalcule à chaque rendu ; c'est l'ENTRÉE dont
 *  le titre devait cesser de dépendre. */
const VERTRAG = { id: "v-1", bis: "2026-11-04", partner: "Hausverwaltung Speyer",
  unterkunftId: "uk-1", kuendigungsfristTage: 30 };
const HAUS = { id: "uk-1", name: "P-TEST51-FRIST-NAH" };
const ablaufAlarm = (tage) => ({ v: VERTRAG, haus: HAUS, art: "ablauf", tage });
const kuendigungsAlarm = (tage) => ({ v: VERTRAG, haus: HAUS, art: "kuendigung",
  tage, deadline: kuendigungsDeadline(VERTRAG) });

// ------------------------------------------------------------
//  LE CONTRE-ESSAI. On ne recopie PAS l'ancien gabarit — une copie qui dérive
//  rend un PASS qui commente le désastre. On remet simplement dans le message
//  RÉEL ce qui en a été retiré : UN NOMBRE QUI SUIT L'HORLOGE. C'est le
//  mécanisme du défaut, pas son orthographe ; le test ⑦ atteste, lui, que les
//  gabarits livrés n'en portent plus.
// ------------------------------------------------------------
const mitLebendemZaehler = (m, tage) => ({ ...m, text: `${m.text} (${tage} Tage offen)` });

// ------------------------------------------------------------
//  UN CHARGEMENT DE PAGE. Le dédoublonnage de la Sentinelle et sa fenêtre
//  vivent PAR ONGLET (sentinelle.js l.40 et l.85) : un module neuf est un
//  onglet neuf. Le procédé est celui de la maison (`interaktion.kollision-cas`
//  simule chaque onglet par `import("…/storage.js?kollision=" + …)`).
// ------------------------------------------------------------
let onglet = 0;
const konstateZahl = async (s) => (await s.liesKonstate())
  .filter((k) => k.art === "schreiben_beim_laden" && k.schluessel === KV_NOTIF_V2_KEY).length;

async function seiteLaedt() {
  // La concaténation, pas le gabarit : c'est la seule forme que l'analyseur
  // de Vite accepte pour un import dynamique paramétré (« Unknown variable
  // dynamic import » sinon), et c'est déjà celle d'`interaktion.kollision-cas`.
  const s = await import("../../../lib/sentinelle.js?onglet=" + (++onglet));
  s.bewaffneLadewache(null);        // sans DOM : aucun geste ne peut fermer la fenêtre
  const geschrieben = [];
  // Le crochet EXACT de main.jsx l.151-152 — plus un carnet, pour lire ce qui passe.
  setzeSchreibBeobachter((k) => { geschrieben.push(String(k)); s.beobachteSchreiben(k); });
  return { s, geschrieben, vorher: await konstateZahl(s) };
}

/** Ce que CE chargement-ci a écrit, et ce que la Sentinelle en a dit. Le
 *  journal, lui, accumule d'un onglet à l'autre : on en prend la DIFFÉRENCE. */
async function bilanz(l) {
  await new Promise((r) => setTimeout(r, 50));   // le témoin écrit en différé
  return {
    notifv2: l.geschrieben.filter((k) => k === KV_NOTIF_V2_KEY).length,
    eventlog: l.geschrieben.filter((k) => k === "state:eventlog").length,
    konstate: (await konstateZahl(l.s)) - l.vorher,
  };
}

/** Le geste de la sentinelle du Tankbeleg, dans l'ordre de son effet. */
async function kraftstoffWaechter(jetzt, { defekt = false } = {}) {
  const { meldungen, soll } = tankbelegMahnungen([anfrage()], jetzt);
  const tage = belegFehltSeitTagen(anfrage(), jetzt);
  const lot = defekt ? meldungen.map((m) => mitLebendemZaehler(m, tage)) : meldungen;
  if (lot.length) await notificationsRepository.sendeAlle(lot);
  await notificationsRepository.raeumeAuf({ praefix: "ks-beleg-mahnung:",
    typen: ["tankbeleg_mahnung"], sollIds: soll });
}

/** Celui de la sentinelle de l'AU. */
async function abwesenheitWaechter(jetzt) {
  const { meldungen, soll } = auMahnungen(ANTRAEGE, MITARBEITER, jetzt);
  if (meldungen.length) await notificationsRepository.sendeAlle(meldungen);
  await notificationsRepository.raeumeAuf({ praefix: "au-fehlt:",
    typen: ["au_fehlt"], sollIds: soll });
}

/** Celui de l'écran Unterkunft, pour la SEULE famille des contrats. Le titre
 *  vient de l'autorité du module ; l'id, le type, la priorité et le texte
 *  sont ceux de l'écran (test ⑦), et aucun des quatre ne dépend de
 *  l'horloge — sauf la priorité, qui bascule une fois : c'est le test ⑥. */
async function unterkunftUebersicht(alarme) {
  const lot = [], soll = [];
  for (const a of alarme) {
    const id = `uk-vertrag:verwaltung:${a.art}:${a.v.id}`;
    soll.push(id);
    lot.push({ id, an: "dispo:verwaltung",
      typ: a.art === "ablauf" ? "unterkunft_vertrag_ablauf" : "unterkunft_kuendigungsfrist",
      prioritaet: a.tage <= 14 ? "wichtig" : "info",
      titel: vertragGlockeTitel(a),
      text: `${a.haus.name} · ${a.v.partner} · bis ${a.v.bis}`,
      ziel: { view: "unterkunft" } });
  }
  if (lot.length) await notificationsRepository.sendeAlle(lot);
  await notificationsRepository.raeumeAuf({ praefix: "uk-vertrag:",
    typen: ["unterkunft_vertrag_ablauf", "unterkunft_kuendigungsfrist"], sollIds: soll });
}

const glocke = async (id) => (await sGet(KV_NOTIF_V2_KEY, []))
  .find((n) => n && n.id === id) || null;
const geburt = async (id) => ((await glocke(id)) || {}).created_at;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);                   // le chemin KV, celui de la production
  _resetDemo && _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setzeSchreibBeobachter(null); setVerlaufAkteur(null); vi.useRealTimers(); });
// 04.11.2026 · AUD-D19-G1-004 — la Sentinelle ne réécrit plus un constat de
// même art, même clé, même JOUR DE BERLIN (42 recharges = 42 doublons). Les
// deux chargements de ce banc sont « le 07.10 » puis « le lendemain » : leur
// horloge l'est aussi désormais, sinon le second constat serait absorbé par
// le premier du même jour réel et ③ ne mesurerait plus rien. Seul `Date`.
const horlogeAu = (t) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(t); };

describe("n°453 · un message ne porte que ce que son identifiant porte", () => {
  it("① UNIT — l'étage bouge avec le temps, le JOUR du fait ne bouge pas", () => {
    const a = anfrage();
    expect(belegFehltSeitTagen(a, J1), "cinq jours au premier matin").toBe(5);
    expect(belegFehltSeitTagen(a, J2), "six au lendemain — c'est sa raison d'être").toBe(6);
    expect(belegFehltSeit(a).toISOString(), "le fait, lui, a UNE date").toBe(DEPUIS);
    expect(berlinDatum(belegFehltSeit(a)), "et elle se lit en allemand").toBe("02.10.2026");
    // Et le message livré porte l'une, jamais l'autre.
    const t1 = tankbelegMahnungen([a], J1).meldungen.find((m) => m.an === "ma:m01").text;
    const t2 = tankbelegMahnungen([a], J2).meldungen.find((m) => m.an === "ma:m01").text;
    expect(t2, "le texte du lendemain est celui de la veille").toBe(t1);
    expect(t1).toContain("02.10.2026");
    // `belegFehltSeitTagen` n'a PAS changé de comportement : c'est le témoin
    // de non-régression de cette réparation.
    expect(belegFehltSeitTagen({ id: "x" }, J1), "sans transaktion : rien à compter").toBe(null);
    expect(belegFehltSeitTagen({ transaktion: { gesendetAm: "pas une date" } }, J1),
      "une date illisible ne devient pas zéro").toBe(null);
    expect(belegFehltSeitTagen({ transaktion: { gesendetAm: DEPUIS }, belegVerlust: {} }, J1),
      "un Belegverlust enregistré clôt la chasse (§7)").toBe(null);
  });

  it("② KETTE Kraftstoff — deuxième chargement, un jour plus tard : AUCUNE écriture, AUCUN constat", async () => {
    horlogeAu(J1);
    const tag1 = await seiteLaedt();
    await kraftstoffWaechter(J1);
    const b1 = await bilanz(tag1);
    expect(b1.notifv2, "la première émission écrit — c'est son travail").toBe(1);
    expect(b1.konstate, "et elle naît bien du chargement").toBe(1);
    const ne = await geburt("ks-beleg-mahnung:ks-1:3");
    expect(ne, "la cloche est posée").toBeTruthy();

    horlogeAu(J2);
    const tag2 = await seiteLaedt();
    await kraftstoffWaechter(J2);
    const b2 = await bilanz(tag2);
    expect(b2.notifv2, "le lendemain, le même fait a RÉÉCRIT la liste").toBe(0);
    expect(b2.konstate, "et la Sentinelle l'aurait constaté au chargement").toBe(0);
    expect(await geburt("ks-beleg-mahnung:ks-1:3"),
      "la cloche a rajeuni : elle dirait « gerade eben » indéfiniment").toBe(ne);
  });

  it("③ CONTRE-ESSAI — un compte vivant dans le texte, et la même chaîne écrit, se fait constater, et traîne le Verlauf", async () => {
    horlogeAu(J1);
    const tag1 = await seiteLaedt();
    await kraftstoffWaechter(J1, { defekt: true });
    await bilanz(tag1);
    const ne = await geburt("ks-beleg-mahnung:ks-1:3");

    horlogeAu(J2);
    const tag2 = await seiteLaedt();
    await kraftstoffWaechter(J2, { defekt: true });
    const b2 = await bilanz(tag2);
    expect(b2.notifv2, "LE DÉFAUT : le nombre qui suit l'horloge").toBe(1);
    expect(b2.konstate, "une écriture née du chargement, famille i").toBe(1);
    expect(b2.eventlog, "et son SILLAGE : `spure` écrit le Verlauf au chargement")
      .toBeGreaterThan(0);
    expect(await geburt("ks-beleg-mahnung:ks-1:3"),
      "la relance a repris un `created_at` neuf").not.toBe(ne);
  });

  it("④ TÉMOIN — franchir un étage écrit bien une cloche NEUVE, et retire la précédente", async () => {
    const tag1 = await seiteLaedt();
    await kraftstoffWaechter(J1);        // cinq jours → étage 3
    await bilanz(tag1);
    expect(await glocke("ks-beleg-mahnung:ks-1:3"), "étage 3 posé").toBeTruthy();

    const tag2 = await seiteLaedt();
    await kraftstoffWaechter(J4);        // huit jours → étage 7
    const b2 = await bilanz(tag2);
    expect(b2.notifv2, "un étage franchi DOIT écrire — sinon la relance n'escalade plus")
      .toBeGreaterThan(0);
    expect(await glocke("ks-beleg-mahnung:ks-1:7"), "étage 7 posé").toBeTruthy();
    expect(await glocke("ks-beleg-mahnung:ks-1:3"),
      "n°266 — l'étage franchi REMPLACE le précédent, il ne s'y ajoute pas").toBe(null);
  });

  it("⑤ KETTE Abwesenheit — même fait, même étage, même message d'un matin à l'autre", async () => {
    const tag1 = await seiteLaedt();
    await abwesenheitWaechter(J1);
    const b1 = await bilanz(tag1);
    expect(b1.notifv2, "l'AU manquante appelle — c'est le n°112").toBe(1);
    const ne = await geburt("au-fehlt:kr-1:3");
    expect(ne, "la relance est posée").toBeTruthy();

    const tag2 = await seiteLaedt();
    await abwesenheitWaechter(J2);
    const b2 = await bilanz(tag2);
    expect(b2.notifv2, "le lendemain n'écrit plus rien").toBe(0);
    expect(b2.konstate, "donc plus rien à constater").toBe(0);
    expect(await geburt("au-fehlt:kr-1:3"), "et la relance vieillit enfin").toBe(ne);

    // Le message dit le Zeitraum, jamais l'âge : il est le même les deux matins.
    const m1 = auMahnungen(ANTRAEGE, MITARBEITER, J1).meldungen[0];
    const m2 = auMahnungen(ANTRAEGE, MITARBEITER, J2).meldungen[0];
    expect(m2.text).toBe(m1.text);
    // 24.09.2026 (relecture) — et elles se lisent en allemand, comme chez le
    // Tankbeleg : une cloche ne montre pas d'ISO brut (R07/A12).
    expect(m1.text).toContain("02.10.2026 – 04.10.2026");
    expect(m1.text, "aucune date ISO nue dans une cloche").not.toMatch(/\d{4}-\d{2}-\d{2}/);
    const esk = auMahnungen(ANTRAEGE_14, MITARBEITER, J1).meldungen
      .filter((m) => String(m.an).startsWith("dispo:"));
    expect(esk.length, "l'escalade part aux deux rôles au 14ᵉ jour").toBe(2);
    expect(esk[0].text, "l'escalade aussi").not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(esk[0].text, "et elle nomme l'ÉTAGE, pas l'âge").toContain("seit über 14 Tagen ohne AU");
  });

  it("⑥ KETTE Unterkunft — le contrat dit sa DATE, et seule la bascule de priorité écrit encore", async () => {
    // UNIT : vingt-huit jours ou vingt-sept, le titre ne bouge pas.
    expect(vertragGlockeTitel(ablaufAlarm(27)))
      .toBe(vertragGlockeTitel(ablaufAlarm(28)));
    expect(vertragGlockeTitel(ablaufAlarm(28))).toContain("04.11.2026");
    expect(vertragGlockeTitel(kuendigungsAlarm(3)))
      .toBe(vertragGlockeTitel(kuendigungsAlarm(4)));
    expect(vertragGlockeTitel(kuendigungsAlarm(3)), "la deadline, pas le compte")
      .toContain("05.10.2026");

    const tag1 = await seiteLaedt();
    await unterkunftUebersicht([ablaufAlarm(28)]);
    const b1 = await bilanz(tag1);
    expect(b1.notifv2, "la première émission écrit").toBe(1);
    const ne = await geburt("uk-vertrag:verwaltung:ablauf:v-1");
    expect(ne, "la cloche est posée").toBeTruthy();

    const tag2 = await seiteLaedt();
    await unterkunftUebersicht([ablaufAlarm(27)]);
    const b2 = await bilanz(tag2);
    expect(b2.notifv2, "le lendemain : le titre est le même, rien n'est réécrit").toBe(0);
    expect(b2.konstate, "et rien à constater au chargement").toBe(0);
    expect(await geburt("uk-vertrag:verwaltung:ablauf:v-1"),
      "la cloche vieillit enfin").toBe(ne);

    // CE QUI RESTE, ET QUI EST UNE DÉCISION DE LE PROPRIÉTAIRE : l'identifiant de
    // cette famille ne porte AUCUN palier (ses trois sœurs en ont un). La
    // priorité bascule donc UNE fois, au 14ᵉ jour, et réécrit la cloche ce
    // jour-là. Une fois, pas soixante — mais on le mesure plutôt que de le
    // taire, pour que le jour où des marches seront décidées ce banc le dise.
    const tag3 = await seiteLaedt();
    await unterkunftUebersicht([ablaufAlarm(14)]);
    const b3 = await bilanz(tag3);
    expect(b3.notifv2, "info → wichtig : un vrai changement d'état, une écriture").toBe(1);
    expect((await glocke("uk-vertrag:verwaltung:ablauf:v-1")).prioritaet).toBe("wichtig");
  });

  it("⑦ LA FAMILLE — les trois écrans appellent l'autorité, et aucun gabarit ne porte un compte vivant", () => {
    // Kraftstoff : la fabrique vit dans le module, l'écran l'appelle.
    expect(KS_REGEL, "Tankbeleg, au Mitarbeiter")
      .toContain("text: seitWort ? `${stufe.text} (offen seit ${seitWort})` : stufe.text,");
    expect(KS_REGEL, "Tankbeleg, au Kraftstoff-Manager")
      .toContain("ohne Beleg seit ${seitWort} — bitte klären.");
    expect(KS_REGEL, "le compte de jours a quitté les messages du Tankbeleg")
      .not.toMatch(/text:[^\n]*\$\{tage\}/);
    expect(KS_ECRAN, "l'écran appelle la fabrique, il ne la recopie pas")
      .toContain("tankbelegMahnungen(lt.anfragen, new Date())");
    expect(KS_ECRAN, "et il ne compose plus aucun message").not.toMatch(/text:/);

    // Abwesenheit : même partage.
    expect(AB_REGEL, "AU, au Mitarbeiter").toContain("text: `${f.stufe.text} (${zeitraum})`,");
    expect(AB_REGEL, "l'escalade nomme l'ÉTAGE, qui vit dans l'identifiant")
      .toContain("seit über ${f.stufe.tage} Tagen ohne AU");
    expect(AB_REGEL, "le compte de jours a quitté les messages de l'AU")
      .not.toMatch(/text:[^\n]*\$\{f\.tage\}/);
    expect(AB_ECRAN, "l'écran appelle la fabrique").toContain("auMahnungen(antraege, mitarbeiter)");
    expect(AB_ECRAN, "et il ne compose plus aucun message").not.toMatch(/text:/);

    // Unterkunft : la règle du titre vit dans le module, l'écran l'appelle.
    expect(UK_ECRAN, "le titre vient de l'autorité").toContain("titel: vertragGlockeTitel(a),");
    expect(UK_ECRAN, "plus aucun compte à rebours dans le titre de la cloche")
      .not.toContain('tt("Vertrag endet in")');
    expect(UK_ECRAN, "ni dans celui de la Kündigungsfrist")
      .not.toContain('${a.tage} ${tt("Tage")} (${a.deadline})');
    // NON-RÉGRESSION : le PANNEAU, lui, garde son compte à rebours. C'est un
    // écran — il se recalcule à chaque rendu et n'écrit rien. Le confondre
    // avec la cloche serait corriger ce qui n'était pas cassé.
    expect(UK_ECRAN, "le panneau garde son « endet in N Tagen »")
      .toContain('${tt("endet in")} ${a.tage} ${tt("Tagen")}');
    // et le soll reste composé DANS la boucle du message (n°316 ⑨) : cette
    // réparation-ci n'a pas déplacé l'émission.
    expect(UK_ECRAN).toMatch(/const id = `uk-vertrag:\$\{drole\}:\$\{a\.art\}:\$\{a\.v\.id\}`;\s*\n\s*vertragSoll\.push\(id\);\s*\n\s*lot\.push\(\{ id,/);
  });
});
