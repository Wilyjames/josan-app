// ------------------------------------------------------------
//  S25 « Urlaub : Antrag am Sonntag, Freigabe am Montag, Zähler am
//  Dienstag » — mesuré À L'ÉCRAN le 05.09.2026 (voie 2), rendu ROUGE.
//
//  CE QUE LE SCÉNARIO EXIGE (SZENARIEN-100-TERRAIN.md, l.1027, « les bords
//  joués », point 3) :
//    « un jour ne compte jamais deux fois — l'agent tente en plus une
//      seconde demande chevauchante 17–19.09, qui doit être REFUSÉE AVEC
//      MOTIF. »
//    Signature d'échec nommée : « le compteur qui passe à 12 ou reste à 6 ».
//
//  CE QUE LA MESURE A MONTRÉ : le compteur a tenu (genommen reste à 11 —
//  `neueUrlaubstage()` ne débite que les jours neufs), mais la seconde
//  demande a été DÉPOSÉE puis APPROUVÉE : « GENEHMIGT aussi, genommen reste
//  à 11 (pas 16), aucun message nommé capturé ». Deux lignes vertes pour une
//  seule absence, et « ✅ genehmigt » parti dans la langue du Mitarbeiter.
//  Un accord qui ne retire aucun jour est un accord qui ment ; pire, au
//  storno du premier congé `urlaubStornoPlan` TRANSFÈRE ses jours au second
//  — l'absence survivrait à son annulation.
//
//  CE QUE CE BANC TIENT — les DEUX portes que S36 n'a pas fermées :
//   ① l'ACCORD (`setStatus`, écran Anträge) : on ne rend pas « genehmigt »
//     un congé dont les jours sont déjà tenus par une absence EN VIGUEUR ;
//   ② le DÉPÔT DU TÉLÉPHONE (`submit`, coquille Mitarbeiter) : c'est la
//     porte du scénario (Ionuț, dimanche 21 h 40, en roumain).
//  La règle pure elle-même appartient au banc S36 — on ne la réécrit pas
//  ici, on tient ce qui la CONSULTE (et le cas de S25 lui-même).
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  abwesenheitUeberschneidung, ueberschneidungWort, ueberschneidungZeitraum,
  UEBERSCHNEIDUNG_TEXT,
} from "../logic.js";
// 05.09.2026, décision n°15 : le verdict est une porte PURE du module
// antraege — l'écran ne fait plus que l'appliquer.
import { ueberschneidungVerdikt } from "../../antraege/logic.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

// Le sol de S25 : l'Urlaub d'Ionuț Barbu, 14–18.09.2026 (KW38), approuvé.
const BARBU = { id: "a-1", typ: "urlaub", name: "Ionuț Barbu",
  status: "genehmigt", von: "2026-09-14", bis: "2026-09-18" };
// La seconde demande du scénario — chevauchante par la fin.
const ZWEITER = { typ: "urlaub", name: "Ionuț Barbu", von: "2026-09-17", bis: "2026-09-19" };

describe("S25 — la seconde demande sur des jours déjà posés se refuse, avec motif", () => {
  it("① 17–19.09 face à 14–18.09 : conflit vu, période nommée", () => {
    const k = abwesenheitUeberschneidung([BARBU], ZWEITER);
    expect(k, "les 17 et 18.09 sont déjà pris — le conflit doit être vu").toBeTruthy();
    expect(k.inKraft, "le premier congé est genehmigt : il est EN VIGUEUR").toBe(true);
    expect(k.konfliktVon).toBe("2026-09-17");
    expect(k.konfliktBis).toBe("2026-09-18");
    expect(ueberschneidungWort(k)).toBe(UEBERSCHNEIDUNG_TEXT.inKraft);
    const z = ueberschneidungZeitraum(k);
    expect(z, "« aucun message nommé » est la signature d'échec mesurée").toContain("17.09");
    expect(z).toContain("18.09");
  });

  it("② deux demandes encore OUVERTES ne se bloquent pas l'une l'autre", () => {
    // Sinon personne ne pourrait plus trancher : ni l'une (l'autre existe),
    // ni l'autre (la première existe). Seule une absence EN VIGUEUR arrête
    // une décision — c'est ce que la garde de l'écran lit (`k.inKraft`).
    const k = abwesenheitUeberschneidung([{ ...BARBU, status: "eingereicht" }], ZWEITER);
    expect(k).toBeTruthy();
    expect(k.inKraft, "une demande ouverte n'est pas une absence en vigueur").toBe(false);
  });

  it("③ l'ACCORD consulte la porte avant d'écrire, et ne refuse que l'EN VIGUEUR", () => {
    const i = APP.indexOf("const setStatus=async(id,status,grund)=>{");
    expect(i, "la décision des Anträge (Urlaub/Krank) doit exister").toBeGreaterThan(0);
    // Le corps jusqu'à l'écriture : la garde doit tomber AVANT elle.
    // 05.09.2026 · S36, TROISIÈME OUVERTURE — LA BORNE A BOUGÉ, ET IL FAUT LE
    // DIRE. Cette clause coupait le corps à `const ok=await setAntraege(` ;
    // l'écriture ne part plus de l'écran mais de la PORTE (bilan des cent,
    // 5.4 point 7 : la garde d'écran lit l'état React, deux postes à trois
    // secondes d'écart la franchissent tous les deux). Une borne introuvable
    // rend `indexOf` négatif et fait lire à ce banc TOUTE la queue du fichier :
    // il serait resté vert sans plus rien mesurer d'ici. On coupe donc à la
    // porte, et ⑦ mesure qu'elle est bien là.
    const bis = APP.indexOf("let tor;try{tor=await abwesenheitTor.entscheiden(", i)   /* LOT C 11.11 (P015-F1) : même appel, son refus se dit */;
    expect(bis, "l'accord doit passer par la porte — sinon ce banc ne mesure plus rien")
      .toBeGreaterThan(i);
    const corps = APP.slice(i, bis);
    expect(corps, "l'accord interroge la même règle que la saisie bureau")
      .toContain("abwesenheitUeberschneidung(antraege,");
    expect(corps, "sans se refuser à lui-même").toContain("ignoriereId:a.id");
    // 05.09.2026 — DÉCISION n°15 DE WILFRID (S36) : « Rückfrage : décision
    // suspendue, l'homme est interrogé ». Ce n'est plus un refus sec, et la
    // règle a quitté l'écran pour une porte PURE du module antraege
    // (`ueberschneidungVerdikt`) — la clause ne se desserre pas d'un cran :
    // « seul un congé DÉJÀ EN VIGUEUR arrête une décision » est mesuré ici sur
    // la porte elle-même, jouée, et non plus lue dans un `if` d'écran.
    expect(corps, "l'écran applique le verdict de la maison, il ne le rejoue pas")
      .toContain("ueberschneidungVerdikt(status,k)");
    expect(ueberschneidungVerdikt("genehmigt", { inKraft: true }),
      "un congé EN VIGUEUR suspend la décision").toEqual({ status: "rueckfrage" });
    expect(ueberschneidungVerdikt("genehmigt", { inKraft: false }),
      "une demande encore ouverte n'arrête rien").toBeNull();
    expect(ueberschneidungVerdikt("abgelehnt", { inKraft: true }),
      "et un refus n'est jamais bloqué par elle").toBeNull();
    expect(corps, "et la Rückfrage nomme la période en conflit")
      .toContain("ueberschneidungZeitraum(k)");
    expect(corps, "l'homme est INTERROGÉ — la demande reste vivante")
      .toContain("RUECKFRAGE_UEBERSCHNEIDUNG");
    expect(corps, "avec le mot de la maison, traduit").toContain("tt(ueberschneidungWort(k))");
    // La garde ne s'arme QUE pour une approbation neuve : un refus, une mise
    // « in Prüfung » ou un storno ne doivent jamais être bloqués par elle —
    // et re-genehmigt un congé déjà genehmigt ne se refuse pas non plus.
    expect(corps).toContain("status===\"genehmigt\"&&a.status!==\"genehmigt\"");
  });

  it("④ le DÉPÔT DU TÉLÉPHONE la consulte AVANT le fichier, le journal et la cloche", () => {
    const i = APP.indexOf("const submit=async(typ,payload)=>{");
    expect(i, "le dépôt du Mitarbeiter (coquille mobile) doit exister").toBeGreaterThan(0);
    // 05.09.2026 · S36, 3e ouverture — LA BORNE ÉTAIT DÉJÀ MORTE, ET PERSONNE
    // NE LE VOYAIT. Elle coupait à `const antragId="a"+Date.now();` ; S37 a
    // réécrit cette ligne le matin même (`payload.entwurfId||("a"+…)`), donc
    // `indexOf` rendait -1 et ce banc lisait toute la queue du fichier — vert,
    // et sans plus rien mesurer d'ICI. On coupe à la porte, qui existe.
    const bis = APP.indexOf("const tor=await abwesenheitTor.erfassen({neu,schreibe:setAntraege});", i);
    expect(bis, "le dépôt doit passer par la porte — sinon ce banc ne mesure plus rien")
      .toBeGreaterThan(i);
    const corps = APP.slice(i, bis);
    expect(corps, "la porte du chevauchement se pose sur le dépôt du téléphone")
      .toContain("abwesenheitUeberschneidung(antraege,");
    expect(corps, "et le refus nomme la période").toContain("ueberschneidungZeitraum(konflikt)");
    expect(corps, "avec le mot de la maison, traduit")
      .toContain("tt(ueberschneidungWort(konflikt))");
    // Un dépôt refusé ne laisse RIEN derrière lui : pas de pièce jointe
    // orpheline (`saveFile`), pas de ligne au Verlauf, pas de cloche.
    expect(corps.indexOf("abwesenheitUeberschneidung"),
      "la garde tombe avant l'enregistrement de la pièce jointe")
      .toBeLessThan(corps.indexOf("await saveFile("));
  });

  it("⑤ la garde de l'accord ne désarme pas le n°111 — Krank par-dessus Urlaub", () => {
    // Même règle partagée : un Krank n'entre jamais en conflit avec un
    // Urlaub (types différents). L'accord d'un Krank pendant un congé
    // approuvé reste donc possible — la maison PRÉVIENT (n°111), elle ne
    // refuse pas.
    expect(abwesenheitUeberschneidung([BARBU],
      { typ: "krank", name: "Ionuț Barbu", von: "2026-09-15", bis: "2026-09-16" })).toBeNull();
  });

  it("⑥ un homonyme approximatif ne bloque pas un autre homme", () => {
    expect(abwesenheitUeberschneidung([BARBU],
      { ...ZWEITER, name: "Yusuf Demir" }),
    "les jours d'un autre ne sont pas les siens").toBeNull();
  });

  it("⑦ les DEUX gardes de S25 ont maintenant leur porte — l'écran ne tranche plus seul", () => {
    // Bilan des cent, 5.4 point 7 : les gardes ③ et ④ lisent l'état REACT du
    // poste qui agit. Elles restent — elles préviennent tôt, avant le fichier
    // joint, avant le journal, avant la cloche — mais le dernier mot est à la
    // porte, qui relit le magasin juste avant d'écrire. Les deux écritures
    // concurrentes sont jouées dans son propre banc
    // (abwesenheit/__tests__/agenten-szenario-s36-die-tuer-liest-vor-dem-schreiben).
    expect(APP, "le monolithe importe la porte")
      .toContain('import { abwesenheitTor } from "../modules/abwesenheit/repository.js"');
    const stellen = [...APP.matchAll(/abwesenheitTor\.(erfassen|entscheiden)\(/g)].map((m) => m[1]);
    expect(stellen.filter((x) => x === "erfassen").length,
      "saisie bureau (S36) ET dépôt du Mitarbeiter (S25)").toBe(2);
    expect(stellen.filter((x) => x === "entscheiden").length,
      "et l'accord du décideur (décision 15)").toBe(1);
    // Le verdict reste PUR : la porte ne réécrit pas la décision 15 chez elle.
    const TOR = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(TOR, "la porte emprunte le verdict de la maison")
      .toContain('import { ueberschneidungVerdikt } from "../antraege/logic.js"');
    expect(TOR, "et la règle du chevauchement reste celle du module")
      .toContain("abwesenheitUeberschneidung(frisch");
  });
});
