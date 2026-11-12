// ============================================================
//  07.11.2026 · HOTFIX « PLAN SENDEN » — LA COPIE ENVOYÉE RESTE VALIDE,
//  ET LE JUGE EST PAR PERSONNE.
//
//  WORTLAUT (le propriétaire, 07.11) : « la modification ne doit pas effacer ce qui
//  avait deja ete envoyer anterieurement...tant que la modification n es pas
//  envoyer...ce qui a ete envoyer anterieurement reste valide...et le plan
//  senden n envoie que la modification » ; « un änderung sans plan senden
//  n enleve pas la visibilite de ce qui etait deja la au prealable. ce n est
//  que le änderung qui ne sera dans ce cas pas encore visible ».
//
//  LE CAS DE PROD (KW46, rejoué avec des noms inventés) : MA-1 reçoit son
//  plan (4 Schichten), confirme ; l'Einsatzleitung retire ensuite UN COLLÈGUE
//  du même Kasten. Le tampon `stand` étant par Kasten-jour, les quatre cases
//  de MA-1 passaient pour « changées après l'envoi » : semaine vide chez lui,
//  et tout le Kasten compté « veraltet ».
//
//  ROUGE sur coord/hotfix-accueil c97397817 : ①②③(×2)⑥(×2)⑦⑧ — la copie
//  n'existe pas, le juge lit le tampon du Kasten-jour. Témoins verts des deux
//  côtés : ④ (case ajoutée invisible), ⑤ (nurNeue). ⑦ : transition alignée
//  sur le hotfix provisoire 822355e74 (rien ne disparaît, lecture seule).
//  DONNÉES INVENTÉES (MA-1, Kollege, MA-2) — aucune donnée de prod.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { planStandStempeln, ohneStand } from "../../lib/planStand.js";
import { packWeek, unpackWeek, setBestaetigungsTor } from "../../lib/woche.js";
import { weltFuerMa, planSendenLage, planAnAlleSenden, zelleSichtbar } from "../../modules/einsatzsteuerung/planSenden.js";
import { wKey, wochenStatus, optimistischeAntwort } from "../../modules/bestaetigung/logic.js";
import { weekEinsaetze } from "../../lib/woche.js";

//  La copie est le moyen du hotfix ; sur la base, le module n'existe pas :
//  le banc doit y être ROUGE par ses assertions, pas par un import cassé.
const K = await import("../../lib/planKopie.js").catch(() => ({}));
const kopieStempeln = K.kopieStempeln || ((w) => w);
const kopieTragen = K.kopieTragen || ((_b, w) => w);

const MA1 = "MA-1 Test";
const KOLL = "Kollege Test";
const MA2 = "MA-2 Test";
const STAMM = { mitarbeiter: [{ id: "ma-1", name: MA1 }, { id: "ma-k", name: KOLL }, { id: "ma-2", name: MA2 }] };
const TAG = "09.11-15.11.26";
const MONTAG = "2026-11-08T23:00:00.000Z";
const HEUTE = "2026-11-07";
//  L'envoi part à l'heure réelle (planAnAlleSenden lit l'horloge) : la
//  modification est datée APRÈS lui, comme les 6 minutes de la prod.
const T_SENDEN = "2026-11-06T16:30:00.000Z";
const T_AENDERUNG = new Date(Date.now() + 6 * 60000).toISOString();
const kopie = (x) => JSON.parse(JSON.stringify(x));

//  Un Kasten, quatre jours (lun–jeu) : le collègue en ligne 0, MA-1 en ligne 1.
function woche() {
  const tage = [0, 1, 2, 3];
  const zelle = (name) => ({ perDay: Array(7).fill(null).map((_, d) => (tage.includes(d)
    ? { funktion: "SAS", gemeldet: name, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  return {
    tag: TAG, monday: MONTAG,
    blocks: [{
      addr: "Musterweg 1", rechnr: "", titles: Array(7).fill(null).map((_, d) => (tage.includes(d) ? "Baustelle Muster" : "")),
      days: Array(7).fill(null).map((_, d) => ({ sid: `s${d}`, uhrzeit: tage.includes(d) ? "07:00-15:00" : "", kunde: "Kunde X", tp: "Tor 1",
        stand: { am: "2026-11-05T09:00:00.000Z", von: "EL" } })),
      pers: [zelle(KOLL), zelle(MA1)], mat: [],
    }],
  };
}
//  Le magasin, réduit à ce que la porte fait : emballer, déballer, dater
//  (planStandStempeln contre la semaine d'avant) et garder la copie (kopieTragen).
const ablegen = (vorher, roh, jetzt, von = "EL") =>
  unpackWeek(packWeek(kopieTragen(vorher, planStandStempeln(vorher, roh, { jetzt, von }).woche)));

async function senden(store, waState, nurNeue = true) {
  let ws = { ...waState };
  let w = store;
  await planAnAlleSenden({ week: store, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [store],
    setMsgs: () => {}, setWaState: (f) => { ws = f(ws); }, toast: () => {}, bestaetigen: () => true,
    nurNeue, waState, meldeAlle: async () => {}, antraege: [], freigaben: null, statusMap: new Map(),
    kopieSchreiben: async (tag, namen, am) => { w = ablegen(w, kopieStempeln(w, namen, am), am); } });
  return { store: w, ws };
}
const meineZellen = (welt, name) => {
  const b = welt.weeks[0].blocks[0];
  const pi = b.pers.findIndex((p) => p.perDay.some((z) => z && z.gemeldet === name));
  return pi < 0 ? [] : b.pers[pi].perDay.map((z, d) => ({ d, z, D: b.days[d], t: b.titles[d] })).filter((x) => x.z && x.z.gemeldet === name);
};
const ohneKollege = (w) => { const n = kopie(w); n.blocks[0].pers.splice(0, 1); return n; };

afterEach(() => setBestaetigungsTor(null));

describe("① retirer un collègue du Kasten ne cache rien et ne rend personne veraltet", () => {
  it("MA-1 voit ses 4 Schichten et n'est pas à renvoyer", async () => {
    const vorher = unpackWeek(packWeek(woche()));
    const { store, ws } = await senden(vorher, {});
    expect(Object.keys(ws).sort()).toEqual([wKey(TAG, KOLL), wKey(TAG, MA1)].sort());
    //  16:36:09 : l'Einsatzleitung retire le collègue (schicht_entfernt).
    const nachher = ablegen(store, ohneKollege(store), T_AENDERUNG);
    expect(nachher.blocks[0].days[0].stand.am, "le Kasten-jour est bien re-daté (clause 410)").toBe(T_AENDERUNG);
    const welt = weltFuerMa({ stammdaten: STAMM, weeks: [nachher] }, MA1, ws, HEUTE);
    expect(meineZellen(welt, MA1).map((x) => x.d), "ses quatre cases restent").toEqual([0, 1, 2, 3]);
    expect(meineZellen(welt, MA1).every((x) => x.D.uhrzeit === "07:00-15:00")).toBe(true);
    const lage = planSendenLage({ week: nachher, waState: ws, stammdaten: STAMM, statusMap: new Map() });
    expect(lage.veraltet, "personne n'est veraltet : MA-1 n'a rien de changé").toEqual([]);
    expect(lage.zuSenden).toEqual([]);
  });
});

describe("② cas Frank : envoi, confirmation, puis retrait d'une autre personne", () => {
  it("la semaine reste visible, la confirmation reste « bestätigt », rien à renvoyer", async () => {
    const vorher = unpackWeek(packWeek(woche()));
    const { store, ws } = await senden(vorher, {});
    //  MA-1 confirme ses quatre Schichten (le geste de l'écran Bestätigung).
    let daten = { conf: {}, conf2: {} };
    for (const e of weekEinsaetze(store).filter((x) => x.name === MA1)) daten = optimistischeAntwort(daten, store, e, "bestaetigt");
    //  Retrait du collègue : sa ligne part, celle de MA-1 remonte en p0 ; la
    //  réindexation r1 (conf2 suit la personne) a lieu à l'écriture.
    const nachher = ablegen(store, ohneKollege(store), T_AENDERUNG);
    const conf2 = kopie(daten.conf2);
    const sch = conf2[wKey(TAG, MA1)].schichten;
    for (const k of Object.keys(sch)) { const n = k.replace(/:p1$/, ":p0"); if (n !== k) { sch[n] = sch[k]; delete sch[k]; } }
    const st = wochenStatus(nachher, {}, conf2);
    const meine = weekEinsaetze(nachher).filter((e) => e.name === MA1);
    expect(meine.map((e) => (st.get(e.id) || {}).st), "« geändert » est par personne").toEqual(["bestaetigt", "bestaetigt", "bestaetigt", "bestaetigt"]);
    setBestaetigungsTor({ conf: {}, conf2 });
    const welt = weltFuerMa({ stammdaten: STAMM, weeks: [nachher] }, MA1, ws, HEUTE);
    expect(meineZellen(welt, MA1).map((x) => x.d)).toEqual([0, 1, 2, 3]);
    expect(planSendenLage({ week: nachher, waState: ws, stammdaten: STAMM }).veraltet).toEqual([]);
  });
});

describe("③ une case changée montre la COPIE ENVOYÉE ; seule la modification attend", () => {
  it("l'heure de MA-1 change mardi : il voit l'ancienne heure, il est seul veraltet ; le renvoi la montre", async () => {
    const vorher = unpackWeek(packWeek(woche()));
    const { store, ws } = await senden(vorher, {});
    const neu = kopie(store); neu.blocks[0].days[1].uhrzeit = "09:00-17:00";
    const nachher = ablegen(store, neu, T_AENDERUNG);
    const welt = weltFuerMa({ stammdaten: STAMM, weeks: [nachher] }, MA1, ws, HEUTE);
    const z = meineZellen(welt, MA1);
    expect(z.map((x) => x.d), "rien n'est effacé").toEqual([0, 1, 2, 3]);
    expect(z.find((x) => x.d === 1).D.uhrzeit, "ce qui a été envoyé reste valide").toBe("07:00-15:00");
    const lage = planSendenLage({ week: nachher, waState: ws, stammdaten: STAMM, statusMap: new Map() });
    expect(lage.veraltet.sort(), "le collègue est sur la même case : la même heure change pour lui").toEqual([KOLL, MA1].sort());
    //  Plan senden n'envoie qu'à eux, et la copie suit.
    const r2 = await senden(nachher, ws);
    const welt2 = weltFuerMa({ stammdaten: STAMM, weeks: [r2.store] }, MA1, r2.ws, HEUTE);
    expect(meineZellen(welt2, MA1).find((x) => x.d === 1).D.uhrzeit).toBe("09:00-17:00");
    expect(planSendenLage({ week: r2.store, waState: r2.ws, stammdaten: STAMM, statusMap: new Map() }).veraltet).toEqual([]);
  });

  it("la fonction du COLLÈGUE change : lui seul est veraltet, MA-1 voit sa case telle quelle", async () => {
    const vorher = unpackWeek(packWeek(woche()));
    const { store, ws } = await senden(vorher, {});
    const neu = kopie(store); neu.blocks[0].pers[0].perDay[2].funktion = "BÜP";
    const nachher = ablegen(store, neu, T_AENDERUNG);
    const lage = planSendenLage({ week: nachher, waState: ws, stammdaten: STAMM, statusMap: new Map() });
    expect(lage.veraltet).toEqual([KOLL]);
    expect(zelleSichtbar({ week: nachher, block: nachher.blocks[0], d: 2, zellName: MA1, waState: ws, heute: HEUTE })).toBe(true);
  });
});

describe("③ bis une case QUITTÉE depuis l'envoi rend son homme veraltet", () => {
  it("MA-1 retiré du mardi : il est à renvoyer (le collègue non)", async () => {
    const { store, ws } = await senden(unpackWeek(packWeek(woche())), {});
    const neu = kopie(store); neu.blocks[0].pers[1].perDay[1] = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
    const nachher = ablegen(store, neu, T_AENDERUNG);
    expect(planSendenLage({ week: nachher, waState: ws, stammdaten: STAMM, statusMap: new Map() }).veraltet).toEqual([MA1]);
  });
});

describe("④ une case ajoutée après l'envoi reste invisible jusqu'au renvoi", () => {
  it("vendredi ajouté pour MA-1 : invisible, MA-1 veraltet ; les autres cases restent", async () => {
    const vorher = unpackWeek(packWeek(woche()));
    const { store, ws } = await senden(vorher, {});
    const neu = kopie(store);
    neu.blocks[0].days[4].uhrzeit = "07:00-15:00"; neu.blocks[0].titles[4] = "Baustelle Muster";
    neu.blocks[0].pers[1].perDay[4] = { funktion: "SAS", gemeldet: MA1, abgerechnet: "", auto: "" };
    const nachher = ablegen(store, neu, T_AENDERUNG);
    const welt = weltFuerMa({ stammdaten: STAMM, weeks: [nachher] }, MA1, ws, HEUTE);
    expect(meineZellen(welt, MA1).map((x) => x.d)).toEqual([0, 1, 2, 3]);
    expect(planSendenLage({ week: nachher, waState: ws, stammdaten: STAMM, statusMap: new Map() }).veraltet).toEqual([MA1]);
  });
});

describe("⑤ Plan senden n'envoie que la modification ; les confirmations non touchées restent valides", () => {
  it("MA-2 ajouté dans un autre Kasten : seul MA-2 reçoit ; la copie de MA-1 ne bouge pas", async () => {
    const vorher = unpackWeek(packWeek(woche()));
    const { store, ws } = await senden(vorher, {});
    const kopieMa1 = JSON.stringify(store.blocks[0].days.map((D) => D.gesendet && D.gesendet[MA1.toLowerCase()]));
    const neu = kopie(store);
    const b2 = kopie(neu.blocks[0]); b2.days = b2.days.map((D, d) => ({ ...D, sid: `t${d}`, gesendet: D.gesendet }));
    b2.pers = [b2.pers[0]]; b2.pers[0].perDay = b2.pers[0].perDay.map((z) => (z.gemeldet ? { ...z, gemeldet: MA2 } : z));
    neu.blocks.push(b2);
    const nachher = ablegen(store, neu, T_AENDERUNG);
    expect(nachher.blocks[1].days.every((D) => !D.gesendet), "un jour recopié (autre sid) ne porte aucune copie").toBe(true);
    let genannt = null;
    let ws2 = { ...ws };
    await planAnAlleSenden({ week: nachher, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [nachher],
      setMsgs: () => {}, setWaState: (f) => { ws2 = f(ws2); }, toast: () => {}, bestaetigen: (b) => { genannt = b.details; return true; },
      nurNeue: true, waState: ws, meldeAlle: async () => {}, antraege: [], freigaben: null, statusMap: new Map(),
      kopieSchreiben: async () => {} });
    expect(genannt).toBe(MA2);
    expect(ws2[wKey(TAG, MA1)], "l'envoi de MA-1 n'est pas réécrit").toBe(ws[wKey(TAG, MA1)]);
    expect(JSON.stringify(nachher.blocks[0].days.map((D) => D.gesendet && D.gesendet[MA1.toLowerCase()]))).toBe(kopieMa1);
  });
});

describe("⑥ la copie ne vient jamais d'un écran en retard", () => {
  it("une écriture sans copie (écran chargé avant l'envoi) garde la copie de la base", async () => {
    const vorher = unpackWeek(packWeek(woche()));
    const { store } = await senden(vorher, {});
    const schirm = ohneStand(kopie(vorher));   //  l'écran d'avant l'envoi : ni copie ni date
    schirm.blocks[0].days[3].kunde = "Kunde Y";
    const nachher = ablegen(store, schirm, T_AENDERUNG);
    expect(Object.keys(nachher.blocks[0].days[0].gesendet || {}).sort()).toEqual([KOLL, MA1].map((x) => x.toLowerCase()).sort());
  });
  it("ohneStand ôte aussi la copie (ni conflit, ni colonne écrite)", async () => {
    const { store } = await senden(unpackWeek(packWeek(woche())), {});
    expect(store.blocks[0].days[0].gesendet).toBeTruthy();
    expect(ohneStand(store).blocks[0].days[0].gesendet).toBeUndefined();
  });
});

describe("⑦ transition : envoi d'avant le hotfix (sans copie)", () => {
  //  Ce que la prod porte pour KW46 : state:wa à 16:30, aucune copie, stand
  //  re-daté à 16:36:09 par le retrait du collègue.
  const prod = () => ablegen(unpackWeek(packWeek(woche())), ohneKollege(unpackWeek(packWeek(woche()))), T_AENDERUNG);
  const ws = { [wKey(TAG, MA1)]: T_SENDEN, [wKey(TAG, KOLL)]: T_SENDEN };
  it("sans confirmation : rien ne disparaît (822355e74), mais la case datée après l'envoi est en lecture seule et MA-1 est à renvoyer", () => {
    const w = prod();
    const welt = weltFuerMa({ stammdaten: STAMM, weeks: [w] }, MA1, ws, HEUTE);
    expect(meineZellen(welt, MA1).map((x) => x.d)).toEqual([0, 1, 2, 3]);
    expect(welt.weeks[0].nurLesenIds).toEqual([0, 1, 2, 3].map((d) => `${TAG}_0_${d}_0`));
    expect(planSendenLage({ week: w, waState: ws, stammdaten: STAMM, statusMap: new Map() }).veraltet).toEqual([MA1]);
  });
  it("cases CONFIRMÉES et dont la confirmation vaut encore : visibles, et MA-1 n'est pas veraltet", () => {
    const w0 = unpackWeek(packWeek(woche()));
    let daten = { conf: {}, conf2: {} };
    for (const e of weekEinsaetze(w0).filter((x) => x.name === MA1)) daten = optimistischeAntwort(daten, w0, e, "bestaetigt");
    const conf2 = kopie(daten.conf2); const sch = conf2[wKey(TAG, MA1)].schichten;
    for (const k of Object.keys(sch)) { sch[k.replace(/:p1$/, ":p0")] = sch[k]; delete sch[k]; }
    setBestaetigungsTor({ conf: {}, conf2 });
    const w = prod();
    const welt = weltFuerMa({ stammdaten: STAMM, weeks: [w] }, MA1, ws, HEUTE);
    expect(meineZellen(welt, MA1).map((x) => x.d)).toEqual([0, 1, 2, 3]);
    expect(planSendenLage({ week: w, waState: ws, stammdaten: STAMM }).veraltet, "confirmées et valides : rien à lui renvoyer").toEqual([]);
  });
});

describe("⑧ la copie traverse le magasin (packWeek / unpackWeek)", () => {
  it("aller-retour sans perte, et rien pour une semaine qui n'en a pas", async () => {
    const { store } = await senden(unpackWeek(packWeek(woche())), {});
    const rt = unpackWeek(packWeek(store));
    expect(rt.blocks[0].days[0].gesendet).toEqual(store.blocks[0].days[0].gesendet);
    expect(packWeek(store).blocks[0].d[0].length).toBe(18);
    //  Un jour recopié garde l'objet mais pas le sid : l'emballage seul l'ôte.
    const recopie = JSON.parse(JSON.stringify(store)); recopie.blocks[0].days[0].sid = "autre";
    expect(packWeek(recopie).blocks[0].d[0].length, "emballage : copie d'un autre sid ôtée").toBe(17);
    const sans = packWeek(unpackWeek(packWeek(woche())));
    expect(sans.blocks[0].d[0].length, "une semaine sans copie garde son volume").toBe(17);
  });
});
