// ============================================================
//  05.09.2026 (nuit) · KONF2 · S17 — « LA CLOCHE QUI EST PARTIE ET N'EST
//  JAMAIS ARRIVÉE ». Confirmation d'écran REJUGÉE une seconde fois.
//
//  CE QUE LE MESUREUR A RENDU (S17.confirm.json, voie1, 2e passage) —
//  verdikt ROUGE, `ecran_manquant:false`, DEUX constructions de plus (5e et
//  6e du jour), et surtout DEUX corrections d'instrument RÉELLES qui
//  éliminent deux hypothèses au lieu d'en ajouter :
//    1. la cloche est enfin lue par LA BONNE PORTE — « Mitarbeiter-Ansicht >
//       P-R01-VOLLZEIT » (viewAsMa, App.jsx : <MA name={viewAsMa} viewAs/>,
//       cloche `who={{art:"ma",id:me.id}}` avec `me=maByName(sd,name)`), et
//       non « Profil wechseln > Mitarbeiter » qui bascule le drôle GÉNÉRIQUE
//       du compte connecté. La boîte lue est bien PERSONNELLE : elle porte
//       des avances sur salaire et des remises de véhicule ;
//    2. le TOAST est lu juste après chaque bascule, dans la fenêtre des
//       2600 ms de `toast()`.
//
//  RÉSULTAT, IDENTIQUE AUX DEUX BASCULES ET AUX DEUX CONSTRUCTIONS :
//    · AUCUN toast — donc `stornoMeldungen.length > 0` : la liste composée
//      n'était PAS vide, la branche « famille (ii) » que j'avais réparée à
//      21 h n'est PAS le cas rencontré ;
//    · AUCUNE trace de P-KETTE-KONF2-V1-S17 dans la VRAIE boîte du témoin.
//
//  COMPOSÉE, JAMAIS ARRIVÉE. Et l'écran n'en disait rien.
//
//  LE DÉFAUT — MA PROPRE RÉPARATION DE 21 H COMPTAIT LA MAUVAISE CHOSE.
//  Elle comptait les cloches ÉCRITES (`stornoMeldungen.length`), jamais les
//  cloches POSÉES. La promesse « l'écran le dit dès que zéro cloche part »
//  était donc FAUSSE : il ne le disait que si zéro cloche était COMPOSÉE. Une
//  cloche composée et perdue en route laissait l'écran parfaitement muet —
//  c'est exactement ce que le mesureur a lu, deux fois. C'est la MÊME faute
//  que celle que je réparais, d'un cran plus loin : une valeur que personne
//  ne lit — ici la valeur de retour de l'émission elle-même.
//
//  Le geste était :  `const melde=(n)=>{sende(n).catch(e=>console.warn(…));}`
//  Un `console.warn` n'est ni un écran, ni une cellule, ni une ligne de
//  Verlauf. Un envoi perdu n'existait nulle part pour l'Einsatzleitung : elle
//  repartait persuadée d'avoir prévenu son homme, et l'homme se déplaçait.
//
//  LA RÉPARATION, À LA PORTE PUIS À L'ÉCRAN (src/legacy/App.jsx) :
//    · `melde` REND `true`/`false` — posée / perdue. Non bloquant comme
//      avant (leçon du 06.08 : un effet de bord ne mange jamais la saisie) ;
//    · une cloche perdue laisse sa ligne au Verlauf (n°158) —
//      `notification_nicht_zugestellt`, avec l'id, le typ, le destinataire et
//      l'erreur. Le toast dure 2600 ms ; le Verlauf reste, et c'est la seule
//      trace durable qu'un homme n'a PAS été prévenu ;
//    · `meldeStorno` retient le résultat de son émission (`zustellung`) et le
//      DIT à l'écran dès qu'une seule cloche manque à l'appel :
//      « Die Nachricht konnte nicht gesendet werden. » (err) — phrase DÉJÀ au
//      dictionnaire dans les cinq langues, aucun mot muet n'entre (n°163).
//
//  LE SEUIL EST LA PERTE, PAS LE ZÉRO : trois hommes prévus, deux prévenus,
//  c'est UN homme qui se déplace pour rien. La porte le dit.
//
//  TROIS ÉTAGES, comme le premier banc de ce scénario :
//   PORTE  — les VRAIS modules et la VRAIE forme de la porte, rejouée avec un
//            dépôt qui échoue : ce que l'ancien geste laissait passer en
//            silence, ce que le nouveau rend.
//   SOURCE — le dépôt n'a ni jsdom ni testing-library : le branchement de
//            l'écran se prouve sur la source (comme n°297/302/303, S07).
//   MOTS   — aucune clef muette (n°163).
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { weekEinsaetze } from "../../../lib/woche.js";
import { maByName } from "../../../lib/lohn.js";
import { stornoNotifikationen } from "../ereignisse.js";
import { setActiveLang } from "../../../i18n.js";

afterAll(() => setActiveLang("de"));

const APP = readFileSync("src/legacy/App.jsx", "utf8");

const KASTEN = "P-KETTE-KONF2-V1-S17";
const ZEUGE = "P-R01-VOLLZEIT";
const ZEUGE_ID = "p-r01-vollzeit";
const ZWEITER = "P-R01-TEILZEIT";
const ZWEITER_ID = "p-r01-teilzeit";
const TAG = 1;
const WEEKTAG = "2026-KW37";
const GRUND = "Kunde hat den Tag abgesagt";
const VERLOREN = "Die Nachricht konnte nicht gesendet werden.";

const SD = { mitarbeiter: [{ id: ZEUGE_ID, name: ZEUGE }, { id: ZWEITER_ID, name: ZWEITER }] };

const leererTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "",
  status: "", kritisch: "", tp: "", ap: "" });
const leereZelle = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });

/** Le sol du mesureur : un Kasten d'UN jour actif, une ligne par nom donné. */
function woche(namen, status = "") {
  const days = Array.from({ length: 7 }, leererTag);
  days[TAG] = { ...leererTag(), uhrzeit: "07:00-15:00", status };
  const titles = Array(7).fill("");
  titles[TAG] = KASTEN;
  const pers = namen.map((nm) => {
    const perDay = Array.from({ length: 7 }, leereZelle);
    perDay[TAG] = { ...leereZelle(), funktion: "100 SI", gemeldet: nm };
    return { perDay };
  });
  return { tag: WEEKTAG, monday: new Date(2026, 8, 7),
    blocks: [{ addr: "", rechnr: "", titles, days, pers, mat: [] }] };
}

// ------------------------------------------------------------
//  LA PORTE, DANS SES DEUX ÂGES — même composition (les VRAIS modules), deux
//  façons de traiter le résultat de l'émission. `depot.sende` joue le dépôt
//  réel : il rend, ou il rejette. C'est tout ce qui sépare une cloche posée
//  d'une cloche perdue, et c'est cela que l'ancien geste ne regardait pas.
// ------------------------------------------------------------
const komponieren = (week, status) => {
  const eins = weekEinsaetze(week).filter((e) => e.block === 0 && e.tag === TAG);
  const meldungen = stornoNotifikationen(eins, status,
    (name) => maByName(SD, name)?.id, null,
    { wi: 0, weekTag: week.tag, block: 0, tag: TAG }, GRUND);
  return { eins, meldungen };
};

/** L'ANCIEN geste, mot pour mot : `sende(n).catch(console.warn)` — la valeur
 *  de retour est jetée, la boucle est un `forEach`, et le compte est celui de
 *  la LISTE. C'est la forme qui a produit les six constructions muettes. */
async function porteAlt(week, status, depot) {
  const bildschirm = [];
  const { eins, meldungen } = komponieren(week, status);
  const melde = (n) => { depot.sende(n).catch(() => {}); };
  meldungen.forEach(melde);
  if (!meldungen.length) bildschirm.push(eins.length ? "err" : "warn");
  await new Promise((r) => setTimeout(r, 0));
  return { bildschirm, gemeldet: meldungen.length };
}

/** LE NOUVEAU geste, mot pour mot celui d'App.jsx : `melde` rend `true`/`false`
 *  et laisse sa ligne au Verlauf quand il perd ; la porte retient le compte
 *  RÉEL et le porte à l'écran dès qu'une cloche manque. */
async function porteNeu(week, status, depot, verlauf = []) {
  const bildschirm = [];
  const toast = (text, art) => bildschirm.push({ text, art });
  const { eins, meldungen } = komponieren(week, status);
  const melde = (n) => depot.sende(n).then(() => true, (e) => {
    verlauf.push({ domaene: "plan", aktion: "notification_nicht_zugestellt",
      ref: (n && n.id) || null, vorher: (n && n.titel) || null, nachher: null,
      details: { typ: (n && n.typ) || null, an: (n && n.an) || null,
        fehler: String((e && e.message) || e) } });
    return false;
  });
  const zustellung = Promise.all(meldungen.map((n) => melde(n))).then((rs) => rs.filter(Boolean).length);
  zustellung.then((zu) => { if (zu < meldungen.length) toast(`⚠ ${VERLOREN}`, "err"); });
  if (!meldungen.length) toast("⚠ …", eins.length ? "err" : "warn");
  const zugestellt = await zustellung;
  await new Promise((r) => setTimeout(r, 0));
  return { bildschirm, verlauf, geplant: eins.length, gemeldet: meldungen.length, zustellung: zugestellt };
}

const depotDasFaellt = (fehler = "state:notifv2 zu gross") =>
  ({ sende: () => Promise.reject(new Error(fehler)) });
const depotDasHaelt = () => ({ sende: (n) => Promise.resolve(n) });
/** Le dépôt qui n'en perd qu'UNE : c'est le cas le plus traître — l'écran
 *  paraît normal, et un seul homme n'est pas prévenu. */
const depotDasEineVerliert = (verloreneId) =>
  ({ sende: (n) => (n.id === verloreneId ? Promise.reject(new Error("weg")) : Promise.resolve(n)) });

describe("KONF2 · S17 · PORTE — composée, jamais arrivée", () => {
  it("① LE DÉFAUT MESURÉ, REPRODUIT : l'ancien geste, un envoi perdu, ZÉRO signal", async () => {
    const r = await porteAlt(woche([ZEUGE]), "Ausfallschicht bezahlt", depotDasFaellt());
    expect(r.gemeldet, "la liste composée n'est PAS vide — d'où l'absence de toast lue à l'écran").toBe(1);
    expect(r.bildschirm, "signature exacte du mesureur : aucun toast, aux deux bascules").toEqual([]);
    // …et la cloche n'est nulle part : ni écran, ni boîte, ni Verlauf. Six
    // constructions du même scénario n'avaient donc RIEN à lire.
  });

  it("② LA RÉPARATION : la même perte, et l'écran le DIT — une fois, en clair", async () => {
    const r = await porteNeu(woche([ZEUGE]), "Ausfallschicht bezahlt", depotDasFaellt());
    expect(r.gemeldet, "toujours une cloche composée").toBe(1);
    expect(r.zustellung, "et zéro posée — c'est CE chiffre qui dit si l'homme est prévenu").toBe(0);
    expect(r.bildschirm).toHaveLength(1);
    expect(r.bildschirm[0].art).toBe("err");
    expect(r.bildschirm[0].text).toContain(VERLOREN);
  });

  it("③ …et la perte laisse sa LIGNE AU VERLAUF — le toast dure 2600 ms, elle reste", async () => {
    const r = await porteNeu(woche([ZEUGE]), "Storniert", depotDasFaellt("RLS denied"));
    expect(r.verlauf).toHaveLength(1);
    const [l] = r.verlauf;
    expect(l.aktion).toBe("notification_nicht_zugestellt");
    expect(l.ref, "l'id déterministe du n°077 — on sait QUELLE cloche est perdue")
      .toBe(`baustelle-storniert:${ZEUGE_ID}:${WEEKTAG}:0:${TAG}`);
    expect(l.details.an, "et POUR QUI elle l'était").toBe("ma:" + ZEUGE_ID);
    expect(l.details.typ).toBe("baustelle_storniert");
    expect(l.details.fehler, "et pourquoi elle s'est perdue").toContain("RLS denied");
  });

  it("④ LE SEUIL EST LA PERTE, PAS LE ZÉRO : deux hommes, un prévenu, l'écran parle", async () => {
    const perdue = `baustelle-storniert:${ZWEITER_ID}:${WEEKTAG}:0:${TAG}`;
    const r = await porteNeu(woche([ZEUGE, ZWEITER]), "Storniert", depotDasEineVerliert(perdue));
    expect(r.gemeldet, "deux cloches composées").toBe(2);
    expect(r.zustellung, "une seule posée").toBe(1);
    expect(r.bildschirm, "un homme non prévenu suffit à faire parler la porte").toHaveLength(1);
    expect(r.bildschirm[0].art).toBe("err");
    expect(r.verlauf[0].details.an, "et le Verlauf nomme CELUI qui n'a rien reçu")
      .toBe("ma:" + ZWEITER_ID);
    // L'ANCIEN geste, sur le même sol : rien du tout.
    const alt = await porteAlt(woche([ZEUGE, ZWEITER]), "Storniert", depotDasEineVerliert(perdue));
    expect(alt.bildschirm).toEqual([]);
  });

  it("⑤ …et QUAND TOUT ARRIVE, la porte se tait — pas de fausse alerte", async () => {
    const r = await porteNeu(woche([ZEUGE, ZWEITER]), "Storniert", depotDasHaelt());
    expect(r.zustellung).toBe(2);
    expect(r.bildschirm, "le silence reste la marque du travail bien fait").toEqual([]);
    expect(r.verlauf).toEqual([]);
  });

  it("⑥ …et les DEUX zéros du premier banc ne parlent toujours qu'UNE fois", async () => {
    // Personne sur le jour : un CONSTAT (warn), et pas de second toast de perte.
    const vide = await porteNeu(woche([""]), "Storniert", depotDasFaellt());
    expect(vide.gemeldet).toBe(0);
    expect(vide.bildschirm).toHaveLength(1);
    expect(vide.bildschirm[0].art).toBe("warn");
    // Un nom qui ne désigne personne : une FAUTE (err), une seule aussi.
    const inconnu = await porteNeu(woche(["P-KETTE-NIEMAND"]), "Storniert", depotDasFaellt());
    expect(inconnu.geplant, "il y avait bien quelqu'un dans la cellule").toBe(1);
    expect(inconnu.gemeldet).toBe(0);
    expect(inconnu.bildschirm).toHaveLength(1);
    expect(inconnu.bildschirm[0].art).toBe("err");
  });
});

describe("KONF2 · S17 · SOURCE — la porte lit son propre résultat", () => {
  it("⑦ `melde` REND ce qu'il a fait, et n'avale plus l'échec", () => {
    // 16.10.2026 : la bulle du Zwilling a donné un corps à `melde` (les avis
    // du périmètre simulé se comptent au lieu de partir) — la propriété ne
    // bouge pas : l'émission REND sa chaîne, `then(()=>true, …)` la lit.
    expect(APP, "la valeur de retour de l'émission cesse d'être jetée")
      .toContain('return notificationsRepository.sende(n).then(()=>true,e=>{console.warn("[plan] notification",e);');
    expect(APP, "et la perte laisse sa ligne au Verlauf (n°158)")
      .toContain('logEreignis({domaene:"plan",aktion:"notification_nicht_zugestellt",ref:(n&&n.id)||null,');
    expect(APP, "best-effort jusqu'au bout : le Verlauf ne mange pas la saisie non plus")
      .toContain('fehler:String((e&&e.message)||e)}}).catch(()=>{});');
    expect(APP, "l'échec rend false — c'est le seul chiffre qui compte en aval")
      .toContain("    return false;});");
    expect(APP, "l'ancien geste, qui avalait tout, ne doit plus exister")
      .not.toContain('const melde=(n)=>{notificationsRepository.sende(n).catch(');
  });

  it("⑧ `meldeStorno` compte ce qui est ARRIVÉ et le porte à l'écran", () => {
    expect(APP, "l'émission ne change pas : un `melde` par cloche, même ordre")
      .toContain("const zustellung=Promise.all(stornoMeldungen.map((n)=>melde(n))).then((rs)=>rs.filter(Boolean).length);");
    expect(APP, "le seuil est la PERTE, pas le zéro")
      .toContain("zustellung.then((zu)=>{if(zu<stornoMeldungen.length)");
    expect(APP).toContain('toast(`⚠ ${tt("Die Nachricht konnte nicht gesendet werden.")}`,"err");});');
    expect(APP, "et le bilan de la porte porte enfin le chiffre qui vaut")
      .toContain("return {geplant:eins.length,gemeldet:stornoMeldungen.length,zustellung};");
  });

  it("⑨ les deux gardes voisines tiennent : la première réparation reste entière", () => {
    // Le constat / la faute du fix de 21 h ne bougent pas d'un caractère…
    expect(APP).toContain("if(!stornoMeldungen.length)toast(");
    expect(APP).toContain('eins.length?"err":"warn"');
    // …et `setDay` n'a toujours pas grossi : sa garde (agenten-bau7 ④) veut la
    // cascade des Anträge G8 ① dans les 1800 signes qui suivent `wirdStorniert`.
    expect(APP).toContain('try{meldeStorno(bi,d,v,grund);}catch(err){console.warn("[plan] Storno-Notif",err);}');
    const bloc = APP.slice(APP.indexOf("if(wirdStorniert){"), APP.indexOf("if(wirdStorniert){") + 1800);
    expect(bloc).toContain("sonstigeAntraegeRepository.schichtStorniert({tag:week.tag,");
  });
});

describe("KONF2 · S17 · SONDE — ce que ce banc élimine pour la main suivante", () => {
  it("⑫ HYPOTHÈSE (b) ÉLIMINÉE : l'adresse de la porte et la boîte de viewAsMa sont LE MÊME id", () => {
    // Le mesureur laissait ouverte l'hypothèse d'un écart d'identifiant entre
    // le `ma:<id>` de l'émission et l'id sur lequel la vue empruntée filtre
    // SA liste. Les deux chemins sortent de LA MÊME fonction, sur LES MÊMES
    // Stammdaten, avec LE MÊME nom : il ne peut pas y avoir d'écart.
    expect(APP, "la vue empruntée passe le NOM choisi au menu")
      .toContain("<MA {...shared} name={viewAsMa} viewAs");
    // LAUF 4 · ma-erreichbarkeit (tour 2, bloquant 2) : `me` passe par meineFiche — le maId de la
    // SESSION d'abord, mais JAMAIS sous viewAs. 14.11 · P3 P44 : T-08 se greffe DEVANT, sous sa propre clé (AUS = la ligne d'hier, mot pour mot).
    expect(APP, "et la vue MA résout ce nom par maByName, comme la porte (viewAs : pas de maId de session)")
      .toContain("const me=(!viewAs&&authSchalterAn(\"auth:ma_sitzung_id\")&&maId&&((data.stammdaten&&data.stammdaten.mitarbeiter)||[]).find(x=>x.id===maId))||(maeClientAn()?meineFiche(data.stammdaten,name,!viewAs&&konto&&konto.mitarbeiter_id):maByName(data.stammdaten,name));");   // D5 (39) sous mae:client + T-08 (41) sous auth:ma_sitzung_id
    // 14.10.2026 (n°487 suite) : kontoId s'ajoute à côté, l'id lu reste me.id.
    expect(APP, "la cloche lue est donc celle de CET id")
      .toContain('<NotificationBell who={{art:"ma",id:me.id,kontoId}}');
    expect(APP, "et la porte adresse par la même résolution")
      .toContain("(name)=>maByName(data.stammdaten,name)?.id");
    // …et la preuve par les modules, sur le sol exact du mesureur.
    const { meldungen } = komponieren(woche([ZEUGE]), "Storniert");
    expect(meldungen[0].an).toBe("ma:" + maByName(SD, ZEUGE).id);
    // Reste donc, pour expliquer le silence mesuré : l'émission qui échoue —
    // et c'est précisément ce que la porte DIT maintenant.
  });
});

describe("KONF2 · S17 · MOTS — aucune clef muette n'entre (n°163)", () => {
  
  it("⑪ …et l'aktion du Verlauf reste de la famille déjà en place", () => {
    // `notification_gesendet` / `notification_geaendert` / `notification_zurueckgezogen`
    // sont écrites par le dépôt depuis le 03.09 ; la perte rejoint la famille,
    // même préfixe, même écran (PROTOKOLL > Verlauf, sous ADMINISTRATOR).
    const dep = readFileSync("src/modules/notifications/repository.js", "utf8");
    for (const a of ["notification_gesendet", "notification_geaendert", "notification_zurueckgezogen"])
      expect(dep, `la famille ${a} doit exister pour que la perte y entre`).toContain(a);
    expect(APP).toContain("notification_nicht_zugestellt");
  });
});
