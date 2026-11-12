// ============================================================
//  V10 · BLOC BE · L EXCEPTION AU §1.3 : « Profil › Passwort ändern »
//  (decision de le propriétaire, 24.09.2026 : « corrige et fait selon ton vorschlag »).
//
//  CE QUE CE BANC TIENT, HORS LIGNE (faux coffre, faux ecran, faux DOM ;
//  aucun navigateur, aucun staging, aucun coffre reel) :
//   ① la porte : sans JOSAN_BE_PASSWORT_AUSNAHME=1, BLOCKED et RIEN ne se
//     touche ; hors du staging (josan-cockpit.de et ses sosies), BLOCKED
//     avant tout clic ; un journal de debogage arme (NODE_DEBUG ou DEBUG,
//     toute valeur), BLOCKED, pour la recette comme pour --zurueck ; un
//     compte hors campagne ou une session d un autre compte, BLOCKED ;
//   ② l ordre : ecrire au coffre → changer → prouver le nouveau → remettre
//     l ancien → prouver l ancien → effacer l entree ; et l entree ne
//     s efface JAMAIS sans la preuve de l ancien, refus compris, ni tant
//     qu une requete de changement est en vol (bouton occupe) ;
//   ③ aucun secret dans aucune sortie : le verdict (`lu`, `grund`), les
//     mesures (`o.mesure`), la console ; et sur le faux DOM, aucun
//     page.evaluate ne recoit ni ne rend un secret (la frappe passe par la
//     poignee, au clavier) ;
//   ④ reauthentication_needed : BLOCKED, rien de change ; le retour rate :
//     FAIL qui nomme l entree du coffre et la commande de retablissement.
//
//  CE QU IL NE PROUVE PAS (« un banc n est pas un navigateur ») : que
//  Supabase accepte le changement, ni que l ecran du staging le relise. Cela,
//  seul le lauf sous la variable le dit.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import {
  ausnahmeTor, debugJournal, kontoPruefen, meldungArt, antwortDeuten, anmeldungDeuten, geheimnisErzeugen, rettungsText,
  passwortWechselProbe, puppeteerSchirm, AUSNAHME_VAR, TEMP_PRAEFIX, STAGING_URL, KONTO_MUSTER,
} from "../../scripts/v10/oeil/vt2609-passwort-ausnahme.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const lies = (...t) => readFileSync(join(RACINE, ...t), "utf8");

const ALT = "Pv10-ANCIEN-secret-FACTICE-00001";
const KONTO = "p-vt2609-m01@josan-test.invalid";
const KARTE = { konto: KONTO, kurz: "m01", art: "mitarbeiter" };
const ENV_AN = { [AUSNAHME_VAR]: "1" };
const SEITE_STAGING = `${STAGING_URL}/`;

// ------------------------------------------------------------
//  Les faux : un coffre en memoire, un monde (le serveur et l ecran), un
//  journal COMMUN pour juger l ordre d un bout a l autre.
// ------------------------------------------------------------
function fauxCoffre(journal, { schreibenScheitert = false, leseAnders = false, restant = false } = {}) {
  const temp = new Map();
  if (restant) temp.set("m01", { konto: KONTO, g: "Pv10-reste-d-un-tour-precedent" });
  return {
    temp, geschrieben: null,
    vorhanden: () => ({ da: true, datei: "C:/faux/JosanV10/rollen-konten.credential.xml" }),
    altLesen() { journal.push("coffre-alt-lesen"); return ALT; },
    tempPfad: (k) => `C:/faux/JosanV10/${TEMP_PRAEFIX}${k}.credential.xml`,
    tempVorhanden: (k) => temp.has(k),
    tempSchreiben(k, konto, g) {
      journal.push("coffre-schreiben");
      if (schreibenScheitert) throw new Error("le coffre refuse l'ecriture (simule)");
      this.geschrieben = g;
      temp.set(k, { konto, g });
    },
    tempLesen(k) { journal.push("coffre-lesen"); const e = temp.get(k); return e ? (leseAnders ? `${e.g}x` : e.g) : ""; },
    tempLoeschen(k) { journal.push("coffre-loeschen"); temp.delete(k); },
  };
}

/** Le serveur et l ecran. `modus` choisit ce que le monde fait :
 *  reauth, zurueckScheitert, scheinbar (l ecran dit ok, le serveur n a pas
 *  change), stumm (le serveur change, l ecran ne dit rien), sektionKaputt,
 *  anderesKonto, altFalsch (le compte ne porte pas le secret du coffre),
 *  wurfBeiNeu / wurfBeimSetzen / wurfImmer / wurfNachWechsel (exceptions),
 *  haengt (la requete du changement reste EN VOL, bouton occupe, et
 *  n atterrit qu apres la connexion neuve suivante, comme un updateUser pris
 *  dans le verrou d auth-js), langsam (la meme requete atterrit pendant
 *  l attente du repos, avant la remise). */
function fauxMonde(journal, coffre, modus = {}) {
  const w = { passwort: modus.altFalsch ? "Pv10-un-autre-secret-inconnu" : ALT, sitzungen: 0, gesetzt: 0, imFlug: null };
  const landen = () => { w.passwort = w.imFlug; w.imFlug = null; journal.push("gelandet"); };
  const etikett = (g) => (g === ALT ? "alt" : g === coffre.geschrieben ? "neu" : "autre");
  const schirm = {
    async sitzungsKonto() { return { email: modus.anderesKonto ? "p-vt2609-m02@josan-test.invalid" : KONTO }; },
    async sektionPruefen() {
      if (modus.sektionKaputt) return { ok: false, grund: "la section « ✱ Passwort ändern » n'est pas rendue (0 section(s) ✱)", felder: [] };
      return { ok: true, grund: "", felder: [{ typ: "password", laenge: 0, aus: false }, { typ: "password", laenge: 0, aus: false }],
        speichern: { da: true, aus: false }, auge: { da: true, picto: "👁" } };
    },
    async passwortSetzen(_page, g) {
      const e = etikett(g);
      journal.push(`setzen:${e}`);
      w.gesetzt += 1;
      //  Une bibliotheque qui recopierait la valeur dans son message : le
      //  module doit le noircir avant qu il atteigne un motif.
      if (modus.wurfBeimSetzen && e === "neu") throw new Error(`Eingabe abgelehnt : ${g}`);
      //  Une requete en vol : le bouton reste desactive, rien ne part.
      if (w.imFlug) return { ergebnis: "nicht_gesendet", grund: "le bouton « Passwort speichern » est desactive", geleert: { ok: true, laengen: [0, 0] } };
      if ((modus.haengt || modus.langsam) && e === "neu") { w.imFlug = g; return { ergebnis: "unklar", busy: true, grund: "aucune reponse tranchee de l'ecran en 60 s", toasts: [] }; }
      if (modus.nichtsGeschieht) return { ergebnis: "unklar", grund: "aucune reponse tranchee de l'ecran en 60 s", toasts: [] };
      if (modus.reauth) return { ergebnis: "abgelehnt", art: "reauth", meldung: "Password update requires reauthentication", toasts: [{ typ: "warn", text: "Password update requires reauthentication" }], geleert: { ok: true, laengen: [0, 0] } };
      if (modus.zurueckScheitert && e === "alt") return { ergebnis: "abgelehnt", art: "sonst", meldung: "Auth session missing!", toasts: [{ typ: "warn", text: "Auth session missing!" }], geleert: { ok: true, laengen: [0, 0] } };
      if (modus.scheinbar && e === "neu") return { ergebnis: "gesetzt", meldung: "Passwort geändert", toasts: [{ typ: "ok", text: "Passwort geändert" }] };
      if (modus.stumm && e === "neu") { w.passwort = g; return { ergebnis: "unklar", grund: "aucune reponse tranchee de l'ecran en 60 s", toasts: [] }; }
      w.passwort = g;
      return { ergebnis: "gesetzt", meldung: "Passwort geändert", toasts: [{ typ: "ok", text: "Passwort geändert" }], sekunden: 1.2 };
    },
    async felderLeeren() { journal.push("felder-leeren"); return { ok: true, laengen: [0, 0] }; },
    async ruhe() {
      if (w.imFlug && modus.langsam) { landen(); return { ruhig: true, sekunden: 70 }; }
      return w.imFlug ? { ruhig: false, sekunden: 120, grund: "le bouton « Passwort speichern » reste occupe 120 s : une requete de changement est encore en vol" }
        : { ruhig: true, sekunden: 0 };
    },
    async frischAnmelden(_page, { base, konto, geheimnis }) {
      const e = etikett(geheimnis);
      if ((modus.wurfBeiNeu && e === "neu") || modus.wurfImmer || (modus.wurfNachWechsel && w.gesetzt > 0)) throw new Error("Target closed (simule)");
      const ok = geheimnis === w.passwort && konto === KONTO && base === STAGING_URL;
      journal.push(`anmelden:${e}:${ok ? "angenommen" : "abgewiesen"}`);
      //  La requete pendante atterrit JUSTE APRES cette preuve : elle pose
      //  son secret derriere elle.
      if (w.imFlug) landen();
      if (ok) w.sitzungen += 1;
      return ok ? { ergebnis: "angenommen", zustand: "angemeldet_ma", konto_gleich: true, sekunden: 3.1 }
        : { ergebnis: "abgewiesen", zustand: "anmeldeformular", fehler: "E-Mail oder Passwort ist falsch.", sekunden: 2.4 };
    },
  };
  return { w, schirm };
}

/** Une page qui ne doit JAMAIS etre touchee par la sequence : l ecran est
 *  simule, toute lecture directe serait une fuite de l instrument. */
const seiteOhneDom = (url = SEITE_STAGING) => {
  const zugriffe = [];
  return {
    zugriffe,
    url: () => url,
    evaluate: async () => { zugriffe.push("evaluate"); throw new Error("aucun page.evaluate attendu ici"); },
    evaluateHandle: async () => { zugriffe.push("evaluateHandle"); throw new Error("aucun evaluateHandle attendu ici"); },
    click: async () => { zugriffe.push("click"); throw new Error("aucun clic attendu ici"); },
  };
};

const fauxO = () => ({ mesures: [], mesure(k, v) { this.mesures.push([k, v]); }, ok() {} });

/** La console, entiere, pendant un appel. */
let spione = [];
function konsoleFangen() {
  const gefangen = [];
  spione = ["log", "info", "warn", "error", "debug"].map((m) => vi.spyOn(console, m).mockImplementation((...a) => { gefangen.push(a.map(String).join(" ")); }));
  return gefangen;
}
afterEach(() => { for (const s of spione) s.mockRestore(); spione = []; });

/** Aucun des secrets, ni entier ni en morceau reconnaissable, dans les sorties. */
function keinGeheimnis(sorties, secrets) {
  const texte = sorties.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join("\n");
  for (const g of secrets.filter(Boolean)) {
    expect(texte.includes(g), "un secret entier dans une sortie").toBe(false);
    expect(texte.includes(g.slice(5, 17)), "un morceau de secret dans une sortie").toBe(false);
  }
}

async function spielen({ modus = {}, coffreOpts = {}, env = ENV_AN, url = SEITE_STAGING, karte = KARTE } = {}) {
  const journal = [];
  const coffre = fauxCoffre(journal, coffreOpts);
  const { w, schirm } = fauxMonde(journal, coffre, modus);
  const page = seiteOhneDom(url);
  const o = fauxO();
  const konsole = konsoleFangen();
  const r = await passwortWechselProbe(page, { o, env, karte, coffre, schirm, pauseMs: 0, jetzt: () => "2026-09-24T12:00:00.000Z" });
  return { r, journal, coffre, w, page, o, konsole };
}

// ============================================================
describe("① la porte de l'exception", () => {
  it("sans la variable (ou avec autre chose que 1) : §1.3 tient", () => {
    for (const env of [{}, { [AUSNAHME_VAR]: "0" }, { [AUSNAHME_VAR]: "true" }, { [AUSNAHME_VAR]: "oui" }, { [AUSNAHME_VAR]: "" }]) {
      const t = ausnahmeTor({ env, url: SEITE_STAGING });
      expect(t.offen).toBe(false);
      expect(t.code).toBe("keine_variable");
      expect(t.grund).toMatch(/§1\.3/);
    }
  });

  it("la garde d'hote refuse josan-cockpit.de, ses variantes et ses sosies", () => {
    for (const url of ["https://josan-cockpit.de/", "https://www.josan-cockpit.de/app", "http://josan-cockpit.de",
      `https://${new URL(STAGING_URL).host}.evil.example/`, "https://josan-app-staging.josan-cockpit.workers.dev.josan-cockpit.de/",
      "about:blank", "", "pas une adresse"]) {
      const t = ausnahmeTor({ env: ENV_AN, url });
      expect(t.offen, url).toBe(false);
      expect(t.code, url).toBe("hote");
      expect(t.grund).toMatch(/jamais pour josan-cockpit\.de/);
    }
  });

  it("le staging ouvre la porte ; TOUT journal NODE_DEBUG / DEBUG la ferme (le protocole imprimerait la frappe)", () => {
    expect(ausnahmeTor({ env: ENV_AN, url: SEITE_STAGING })).toMatchObject({ offen: true, code: "offen" });
    //  puppeteer-core 25 journalise par util.debuglog : c est NODE_DEBUG qui
    //  ouvre « puppeteer:protocol:SEND ► », jokers compris ; child_process
    //  imprime l entree standard remise au coffre.
    for (const journal of [{ NODE_DEBUG: "puppeteer*" }, { NODE_DEBUG: "*" }, { NODE_DEBUG: "PUPPETEER:protocol*" },
      { NODE_DEBUG: "http,puppeteer:protocol:SEND ►" }, { NODE_DEBUG: "child_process" },
      { DEBUG: "puppeteer:*" }, { DEBUG: "*" }, { DEBUG: "pupp*" }]) {
      const t = ausnahmeTor({ env: { ...ENV_AN, ...journal }, url: SEITE_STAGING });
      expect(t, JSON.stringify(journal)).toMatchObject({ offen: false, code: "debug" });
      expect(t.grund).toMatch(/Rien n'a ete touche/);
      expect(debugJournal(journal).offen, JSON.stringify(journal)).toBe(false);
    }
    expect(ausnahmeTor({ env: { ...ENV_AN, NODE_DEBUG: "  ", DEBUG: "" }, url: SEITE_STAGING }).offen, "une valeur blanche n'arme aucun journal").toBe(true);
    expect(debugJournal({}).offen).toBe(true);
    //  Sans la variable, la porte dit d abord §1.3 : le chemin par defaut ne
    //  change pas, journal ou non.
    expect(ausnahmeTor({ env: { NODE_DEBUG: "*" }, url: SEITE_STAGING }).code).toBe("keine_variable");
  });

  it("le staging en http n'ouvre pas la porte (le secret ne se tape que dans une page https)", () => {
    const t = ausnahmeTor({ env: ENV_AN, url: `http://${new URL(STAGING_URL).host}/` });
    expect(t).toMatchObject({ offen: false, code: "hote" });
    expect(t.grund).toMatch(/jamais pour josan-cockpit\.de/);
  });

  it("seuls les quinze Mitarbeiter de la campagne", () => {
    expect(kontoPruefen(KARTE)).toEqual({ ok: true, konto: KONTO, kurz: "m01" });
    expect(kontoPruefen({ konto: "P-VT2609-M15@josan-test.invalid" })).toMatchObject({ ok: true, kurz: "m15" });
    for (const konto of ["p-rolle-master@josan-test.invalid", "p-rolle-mitarbeiter@josan-test.invalid", "proprietaire@example.com",
      "p-vt2609-m01@josan-test.invalid.evil", "p-vt2609-m1@josan-test.invalid"]) {
      expect(kontoPruefen({ konto }).ok, konto).toBe(false);
    }
    expect(kontoPruefen(null)).toMatchObject({ ok: false, code: "keine_karte" });
    expect(KONTO_MUSTER.test(KONTO)).toBe(true);
  });
});

// ============================================================
describe("② les lectures pures", () => {
  it("le genre d'un refus", () => {
    expect(meldungArt("Password update requires reauthentication")).toBe("reauth");
    expect(meldungArt("reauthentication_needed")).toBe("reauth");
    expect(meldungArt("Secure password change requires a recent login")).toBe("reauth");
    expect(meldungArt("For security purposes, you can only request this after 60 seconds.")).toBe("rate");
    expect(meldungArt("Request rate limit reached")).toBe("rate");
    expect(meldungArt("Failed to fetch")).toBe("netz");
    expect(meldungArt("New password should be different from the old password.")).toBe("sonst");
  });

  it("la reponse de « Passwort speichern » : champs vides ET toast ok ; refus = toast warn, champs pleins, bouton rendu", () => {
    const ok = { typ: "ok", text: "Passwort geändert" };
    const warn = { typ: "warn", text: "Password update requires reauthentication" };
    expect(antwortDeuten({ da: true, laengen: [0, 0], busy: false, toasts: [ok] })).toMatchObject({ ergebnis: "gesetzt" });
    expect(antwortDeuten({ da: true, laengen: [0, 0], busy: false, toasts: [] }).ergebnis, "champs vides sans toast : rien n'est tranche").toBe(null);
    expect(antwortDeuten({ da: true, laengen: [29, 29], busy: true, toasts: [warn] }).ergebnis, "bouton encore occupe").toBe(null);
    expect(antwortDeuten({ da: true, laengen: [29, 29], busy: false, toasts: [warn] })).toMatchObject({ ergebnis: "abgelehnt", art: "reauth" });
    expect(antwortDeuten({ da: false, laengen: [], busy: false, toasts: [ok] }).ergebnis).toBe(null);
  });

  it("la connexion neuve : une maison rendue, meme sans role, prouve le mot de passe", () => {
    for (const zustand of ["angemeldet", "angemeldet_ma", "profilwahl", "ma_ohne_akte", "kein_zugang"]) {
      expect(anmeldungDeuten({ zustand }).ergebnis, zustand).toBe("angenommen");
    }
    expect(anmeldungDeuten({ zustand: "anmeldeformular", formular: true, busy: false, fehler: "E-Mail oder Passwort ist falsch." })).toMatchObject({ ergebnis: "abgewiesen" });
    expect(anmeldungDeuten({ zustand: "anmeldeformular", formular: true, busy: true, fehler: "" }).ergebnis).toBe(null);
    expect(anmeldungDeuten({ zustand: "anmeldeformular", formular: true, busy: false, fehler: "", seit_ms: 25000 }).ergebnis).toBe("abgewiesen");
    expect(anmeldungDeuten({ zustand: "neues_passwort" }).ergebnis).toBe(null);
  });

  it("un secret neuf, jamais l'ancien, et jamais deux fois le meme", () => {
    const a = geheimnisErzeugen(ALT), b = geheimnisErzeugen(ALT);
    expect(a).toMatch(/^Pv10-[A-Za-z0-9_-]{24}$/);
    expect(a).not.toBe(ALT);
    expect(a).not.toBe(b);
  });

  it("le texte de retablissement nomme l'entree, le fichier et la commande", () => {
    const t = rettungsText({ kurz: "m01", konto: KONTO, pfad: "C:/faux/JosanV10/passwort-probe-m01.credential.xml" });
    expect(t).toContain("« passwort-probe-m01 »");
    expect(t).toContain("C:/faux/JosanV10/passwort-probe-m01.credential.xml");
    expect(t).toContain("node scripts/v10/oeil/vt2609-passwort-ausnahme.mjs --zurueck m01");
  });
});

// ============================================================
describe("③ la sequence (faux coffre, faux ecran)", () => {
  it("sans la variable : BLOCKED, et ni le coffre ni l'ecran ne sont touches", async () => {
    const { r, journal, page, konsole } = await spielen({ env: {} });
    expect(r.statut).toBe("BLOCKED");
    expect(r.grund).toMatch(/§1\.3/);
    expect(journal).toEqual([]);
    expect(page.zugriffe).toEqual([]);
    expect(konsole).toEqual([]);
  });

  it("sur josan-cockpit.de : BLOCKED avant tout, rien n'est touche", async () => {
    const { r, journal, page } = await spielen({ url: "https://josan-cockpit.de/" });
    expect(r.statut).toBe("BLOCKED");
    expect(r.grund).toMatch(/garde d'hote/);
    expect(journal).toEqual([]);
    expect(page.zugriffe).toEqual([]);
  });

  it("un compte de role, ou une session d'un autre compte : BLOCKED, le coffre n'est pas ouvert", async () => {
    const a = await spielen({ karte: { konto: "p-rolle-master@josan-test.invalid" } });
    expect(a.r.statut).toBe("BLOCKED");
    expect(a.journal).toEqual([]);
    const b = await spielen({ modus: { anderesKonto: true } });
    expect(b.r.statut).toBe("BLOCKED");
    expect(b.r.grund).toMatch(/session de la page/);
    expect(b.journal).toEqual([]);
  });

  it("une entree temporaire restante : BLOCKED, la commande de retablissement est nommee, rien ne se tape", async () => {
    const { r, journal, coffre } = await spielen({ coffreOpts: { restant: true } });
    expect(r.statut).toBe("BLOCKED");
    expect(r.grund).toContain("--zurueck m01");
    expect(journal.filter((x) => x.startsWith("setzen") || x.startsWith("anmelden") || x.startsWith("coffre"))).toEqual([]);
    expect(coffre.temp.has("m01")).toBe(true);
  });

  it("la section absente : BLOCKED avant le coffre", async () => {
    const { r, journal } = await spielen({ modus: { sektionKaputt: true } });
    expect(r.statut).toBe("BLOCKED");
    expect(journal).toEqual([]);
  });

  //  Avant tout changement : l ancien lu au coffre, prouve par une connexion
  //  neuve, puis le nouveau ecrit au coffre et relu.
  const VOR = ["coffre-alt-lesen", "anmelden:alt:angenommen", "coffre-schreiben", "coffre-lesen"];

  it("LE GESTE ENTIER : PASS, dans l'ordre ecrire → changer → prouver → remettre → prouver → effacer", async () => {
    const { r, journal, coffre, w, o, konsole } = await spielen();
    expect(r.statut, r.grund).toBe("PASS");
    expect(journal).toEqual([
      ...VOR,
      "setzen:neu", "anmelden:neu:angenommen",
      "setzen:alt", "anmelden:alt:angenommen",
      "coffre-loeschen",
    ]);
    expect(r.lu.schritte.map((s) => s.schritt)).toEqual([
      "alt_vorher_bewiesen", "coffre_temp_geschrieben", "neu_gesetzt", "neu_bewiesen", "alt_gesetzt", "alt_bewiesen", "coffre_temp_geloescht"]);
    expect(w.passwort, "le compte porte de nouveau l'ancien secret").toBe(ALT);
    expect(coffre.temp.has("m01"), "l'entree temporaire est partie").toBe(false);
    expect(r.lu.coffre_temp_geloescht).toBe(true);
    expect(o.mesures.map(([k]) => k)).toEqual(["passwort_ausnahme"]);
    keinGeheimnis([r, o.mesures, ...konsole], [ALT, coffre.geschrieben]);
  });

  it("l'instrument de preuve ne tient pas (ou l'ancien n'est pas le vrai) : BLOCKED avant le coffre, rien n'est touche", async () => {
    const a = await spielen({ modus: { wurfImmer: true } });
    expect(a.r.statut).toBe("BLOCKED");
    expect(a.r.grund).toMatch(/avant tout changement/);
    expect(a.journal).toEqual(["coffre-alt-lesen"]);
    const b = await spielen({ modus: { altFalsch: true } });
    expect(b.r.statut).toBe("BLOCKED");
    expect(b.journal).toEqual(["coffre-alt-lesen", "anmelden:alt:abgewiesen"]);
    expect(b.coffre.temp.size).toBe(0);
  });

  it("reauthentication_needed : BLOCKED, rien n'est remis, l'ancien est prouve AVANT d'effacer l'entree", async () => {
    const { r, journal, coffre, w, o, konsole } = await spielen({ modus: { reauth: true } });
    expect(r.statut).toBe("BLOCKED");
    expect(r.grund).toMatch(/reauthentication/);
    expect(r.grund).toMatch(/Rien n'a change/);
    expect(journal).toEqual([...VOR, "setzen:neu", "anmelden:alt:angenommen", "coffre-loeschen"]);
    expect(journal).not.toContain("setzen:alt");
    expect(w.passwort).toBe(ALT);
    expect(coffre.temp.has("m01")).toBe(false);
    keinGeheimnis([r, o.mesures, ...konsole], [ALT, coffre.geschrieben]);
  });

  it("le retour rate : FAIL qui nomme l'entree du coffre et quoi faire ; l'entree reste", async () => {
    const { r, journal, coffre, w, o, konsole } = await spielen({ modus: { zurueckScheitert: true } });
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toContain(`« ${TEMP_PRAEFIX}m01 »`);
    expect(r.grund).toContain(`C:/faux/JosanV10/${TEMP_PRAEFIX}m01.credential.xml`);
    expect(r.grund).toContain("node scripts/v10/oeil/vt2609-passwort-ausnahme.mjs --zurueck m01");
    expect(r.grund).toMatch(/GARDEE/);
    expect(journal).not.toContain("coffre-loeschen");
    expect(coffre.temp.has("m01"), "l'entree temporaire est la seule voie de retour").toBe(true);
    expect(coffre.temp.get("m01").g).toBe(w.passwort);
    keinGeheimnis([r, o.mesures, ...konsole], [ALT, coffre.geschrieben]);
  });

  it("le coffre refuse l'ecriture, ou la relecture differe : BLOCKED, l'ecran n'est jamais touche", async () => {
    for (const coffreOpts of [{ schreibenScheitert: true }, { leseAnders: true }]) {
      const x = await spielen({ coffreOpts });
      expect(x.r.statut).toBe("BLOCKED");
      expect(x.journal.some((j) => j.startsWith("setzen")), JSON.stringify(coffreOpts)).toBe(false);
      expect(x.journal.filter((j) => j.startsWith("anmelden")), "seule la preuve d'avant").toEqual(["anmelden:alt:angenommen"]);
      expect(x.coffre.temp.has("m01")).toBe(false);
    }
  });

  it("l'ecran dit « geändert » mais le nouveau secret n'ouvre rien : FAIL, et l'ancien est quand meme remis et prouve", async () => {
    const { r, journal, coffre, w } = await spielen({ modus: { scheinbar: true } });
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toMatch(/NOUVEAU secret n'a pas ouvert/);
    expect(journal).toEqual([...VOR, "setzen:neu", "anmelden:neu:abgewiesen", "setzen:alt", "anmelden:alt:angenommen", "coffre-loeschen"]);
    expect(w.passwort).toBe(ALT);
    expect(coffre.temp.has("m01")).toBe(false);
  });

  it("un changement fait sans que l'ecran le dise : l'ancien est remis par precaution, prouve, puis l'entree part", async () => {
    const { r, journal, coffre, w } = await spielen({ modus: { stumm: true } });
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toMatch(/n'a pas confirme le changement/);
    expect(journal).toEqual([...VOR, "setzen:neu", "setzen:alt", "anmelden:alt:angenommen", "coffre-loeschen"]);
    expect(w.passwort).toBe(ALT);
    expect(coffre.temp.has("m01")).toBe(false);
  });

  it("une exception a la preuve du nouveau : la remise se joue quand meme, l'ancien est prouve, l'entree part", async () => {
    const { r, journal, coffre, w, o, konsole } = await spielen({ modus: { wurfBeiNeu: true } });
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toMatch(/NOUVEAU secret n'a pas ouvert/);
    expect(journal).toEqual([...VOR, "setzen:neu", "setzen:alt", "anmelden:alt:angenommen", "coffre-loeschen"]);
    expect(w.passwort).toBe(ALT);
    expect(coffre.temp.has("m01")).toBe(false);
    keinGeheimnis([r, o.mesures, ...konsole], [ALT, coffre.geschrieben]);
  });

  it("une exception pendant la saisie, message qui recopie la valeur : noirci, champs vides, ancien remis et prouve", async () => {
    const { r, journal, coffre, w, o, konsole } = await spielen({ modus: { wurfBeimSetzen: true } });
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toMatch(/n'a pas confirme le changement/);
    expect(r.lu.wechsel.grund).toContain("[secret]");
    expect(journal).toEqual([...VOR, "setzen:neu", "felder-leeren", "setzen:alt", "anmelden:alt:angenommen", "coffre-loeschen"]);
    expect(w.passwort).toBe(ALT);
    expect(coffre.temp.has("m01")).toBe(false);
    keinGeheimnis([r, o.mesures, ...konsole], [ALT, coffre.geschrieben]);
  });

  it("plus aucune connexion neuve ne repond apres le changement : FAIL, l'entree RESTE et la commande est nommee", async () => {
    const { r, journal, coffre, w, o, konsole } = await spielen({ modus: { wurfNachWechsel: true } });
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toContain("--zurueck m01");
    expect(r.grund).toMatch(/GARDEE/);
    expect(journal).toEqual([...VOR, "setzen:neu", "setzen:alt"]);
    expect(coffre.temp.has("m01")).toBe(true);
    expect(w.passwort, "la remise a eu lieu, elle n'est seulement pas prouvee").toBe(ALT);
    keinGeheimnis([r, o.mesures, ...konsole], [ALT, coffre.geschrieben]);
  });

  it("une requete de changement encore EN VOL (bouton occupe) : aucune preuve, l'entree RESTE, FAIL qui nomme la commande", async () => {
    const { r, journal, coffre, w, o, konsole } = await spielen({ modus: { haengt: true } });
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toMatch(/en vol/);
    expect(r.grund).toContain("--zurueck m01");
    expect(r.grund).toMatch(/GARDEE/);
    expect(r.grund, "le verdict ne pretend pas le compte intact").not.toMatch(/compte est intact/);
    expect(journal, "la remise se tente, le bouton occupe la refuse").toEqual([...VOR, "setzen:neu", "setzen:alt", "setzen:alt"]);
    expect(journal.slice(VOR.length).some((j) => j.startsWith("anmelden:")), "aucune preuve apres le changement tant que la fenetre n'est pas au repos").toBe(false);
    expect(journal).not.toContain("coffre-loeschen");
    expect(coffre.temp.get("m01").g, "la requete pendante pose le secret de l'entree : il reste recuperable").toBe(coffre.geschrieben);
    expect(w.imFlug, "la requete n'a pas encore atterri").toBe(coffre.geschrieben);
    expect(r.lu.schritte.map((s) => s.schritt)).toContain("fenster_nicht_ruhig");
    expect(r.lu.ruhe_vor_zurueck).toEqual({ ruhig: false, sekunden: 120 });
    keinGeheimnis([r, o.mesures, ...konsole], [ALT, coffre.geschrieben]);
  });

  it("une requete lente qui atterrit pendant l'attente du repos : la remise la SUIT, l'ancien est prouve, l'entree part", async () => {
    const { r, journal, coffre, w, o, konsole } = await spielen({ modus: { langsam: true } });
    expect(journal, "le nouveau atterrit AVANT la remise, jamais apres").toEqual([...VOR, "setzen:neu", "gelandet", "setzen:alt", "anmelden:alt:angenommen", "coffre-loeschen"]);
    expect(w.passwort, "le compte porte de nouveau l'ancien secret").toBe(ALT);
    expect(coffre.temp.has("m01")).toBe(false);
    expect(r.statut, "l'ecran n'a pas tranche le changement : FAIL honnete").toBe("FAIL");
    expect(r.grund).toMatch(/L'ancien secret a ete remis par precaution/);
    expect(r.lu.ruhe_vor_zurueck).toEqual({ ruhig: true, sekunden: 70 });
    keinGeheimnis([r, o.mesures, ...konsole], [ALT, coffre.geschrieben]);
  });

  it("ni le changement ni la remise ne sont confirmes : le verdict ne pretend pas une remise qui n'a pas eu lieu", async () => {
    const { r, journal, coffre, w } = await spielen({ modus: { nichtsGeschieht: true } });
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toMatch(/La remise de l'ancien n'a pas ete confirmee \(unklar\)/);
    expect(r.grund).not.toMatch(/remis par precaution/);
    expect(r.grund).toMatch(/fenetre au repos/);
    expect(journal).toEqual([...VOR, "setzen:neu", "setzen:alt", "setzen:alt", "anmelden:alt:angenommen", "coffre-loeschen"]);
    expect(w.passwort).toBe(ALT);
    expect(coffre.temp.has("m01")).toBe(false);
  });

  it("un instrument qui ne sait pas dire le repos n'efface jamais l'entree", async () => {
    const journal = [];
    const coffre = fauxCoffre(journal);
    const { schirm } = fauxMonde(journal, coffre, {});
    delete schirm.ruhe;
    const r = await passwortWechselProbe(seiteOhneDom(), { o: fauxO(), env: ENV_AN, karte: KARTE, coffre, schirm, pauseMs: 0 });
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toMatch(/GARDEE/);
    expect(journal).not.toContain("coffre-loeschen");
    expect(coffre.temp.has("m01")).toBe(true);
  });

  it("dans TOUTES les issues, l'entree ne s'efface qu'apres une preuve de l'ancien POSTERIEURE au dernier changement", async () => {
    for (const modus of [{}, { reauth: true }, { scheinbar: true }, { stumm: true }, { zurueckScheitert: true },
      { wurfBeiNeu: true }, { wurfBeimSetzen: true }, { wurfNachWechsel: true }, { haengt: true }, { langsam: true }, { nichtsGeschieht: true }]) {
      const { journal } = await spielen({ modus });
      const loeschen = journal.indexOf("coffre-loeschen");
      if (loeschen < 0) continue;
      //  Un changement, c est une saisie envoyee OU une requete qui atterrit.
      const letzterWechsel = journal.map((j, i) => (j.startsWith("setzen:") || j === "gelandet" ? i : -1)).reduce((a, b) => Math.max(a, b), -1);
      expect(letzterWechsel, JSON.stringify(modus)).toBeGreaterThan(-1);
      expect(journal.slice(letzterWechsel + 1, loeschen), JSON.stringify(modus)).toContain("anmelden:alt:angenommen");
    }
  });
});


// ============================================================
//  ④ LE FAUX DOM : les fonctions d ecran REELLES (puppeteerSchirm), jouees
//     sur un DOM minimal. Aucune ne recoit ni ne rend un secret.
// ============================================================
class FEl {
  constructor(welt, tag, { cls = [], attrs = {}, text = "", kinder = [] } = {}) {
    this.welt = welt; this.tagName = tag.toUpperCase(); this.cls = cls; this.attrs = { ...attrs };
    this.text = text; this.kinder = []; this.value = attrs.value || ""; this.type = attrs.type || "";
    this.disabled = !!attrs.disabled; this.alles = false; this.onclick = null;
    for (const k of kinder) this.anhaengen(k);
  }
  anhaengen(k) { this.kinder.push(k); return k; }
  entfernen(k) { this.kinder = this.kinder.filter((x) => x !== k); }
  get className() { return this.cls.join(" "); }
  get innerText() { return [this.text, ...this.kinder.map((k) => k.innerText)].filter(Boolean).join(" "); }
  getAttribute(n) { return n in this.attrs ? String(this.attrs[n]) : null; }
  setAttribute(n, v) { this.attrs[n] = String(v); }
  matches(sel) {
    return String(sel).split(",").map((x) => x.trim()).some((teil) => {
      const m = /^([a-z]+)?((?:\.[\w-]+)*)(?:\[([\w-]+)=([^\]]+)\])?$/.exec(teil);
      if (!m) return false;
      if (m[1] && m[1].toUpperCase() !== this.tagName) return false;
      const klassen = (m[2] || "").split(".").filter(Boolean);
      if (klassen.some((c) => !this.cls.includes(c))) return false;
      if (m[3]) {
        const v = m[3] === "type" ? this.type : this.getAttribute(m[3]);
        if (String(v) !== m[4].replace(/^["']|["']$/g, "")) return false;
      }
      return true;
    });
  }
  querySelectorAll(sel) { const aus = []; const gehen = (e) => { for (const k of e.kinder) { if (k.matches(sel)) aus.push(k); gehen(k); } }; gehen(this); return aus; }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  scrollIntoView() {}
  focus() { this.welt.fokus = this; }
  select() { this.alles = true; }
  click() { if (!this.disabled && this.onclick) this.onclick(); }
}

/** L ecran Profil du Mitarbeiter, reduit a la section ✱ et a la pile des
 *  toasts, avec le comportement de savePassword (App.jsx) : moins de six
 *  signes ou deux saisies differentes → warn ; sinon la requete part, et au
 *  releve suivant le serveur repond (ok : champs vides + toast ok ; refus :
 *  toast warn, champs pleins). */
function fauxEcran({ antwort = "ok", augeOffen = false, vorbelegt = "" } = {}) {
  const welt = { fokus: null, anfrage: null, gesendet: [] };
  const E = (tag, o) => new FEl(welt, tag, o);
  const p1 = E("input", { cls: ["inp"], attrs: { type: augeOffen ? "text" : "password", value: vorbelegt } });
  const p2 = E("input", { cls: ["inp"], attrs: { type: augeOffen ? "text" : "password", value: vorbelegt } });
  const auge = E("button", { cls: ["linkbtn"], attrs: { type: "button" }, text: augeOffen ? "🙈 verbergen" : "👁 Passwort anzeigen" });
  const prim = E("button", { cls: ["btn-prim"], text: "Passwort speichern" });
  const sec = E("section", { cls: ["sec"], kinder: [E("div", { cls: ["sec-n"], text: "✱" }), E("div", { cls: ["sec-t"], text: "PASSWORT ÄNDERN" }),
    E("label", { cls: ["lbl"], text: "Neues Passwort", kinder: [p1] }), E("label", { cls: ["lbl"], text: "Wiederholen", kinder: [p2] }), auge, prim,
    E("div", { cls: ["hint"], text: "Mindestens 6 Zeichen. Ändert dein Login-Passwort." })] });
  const andere = E("section", { cls: ["sec"], kinder: [E("div", { cls: ["sec-n"], text: "☰" }), E("input", { cls: ["inp"], attrs: { type: "text", value: "Musterstraße 1" } })] });
  const toasts = E("div", { cls: ["toasts"], attrs: { "data-testid": "toasts" } });
  const body = E("body", { kinder: [andere, sec, toasts] });
  const toast = (typ, text) => toasts.anhaengen(E("div", { cls: ["toast", typ], attrs: { "data-testid": "toast", "data-typ": typ }, text }));
  toast("ok", "✓ Gespeichert");   // un toast d AVANT : il ne compte pas
  auge.onclick = () => { const zu = p1.type === "text"; p1.type = p2.type = zu ? "password" : "text"; auge.text = zu ? "👁 Passwort anzeigen" : "🙈 verbergen"; };
  prim.onclick = () => {
    if (p1.value.length < 6) return toast("warn", "Passwort: mindestens 6 Zeichen");
    if (p1.value !== p2.value) return toast("warn", "Passwörter stimmen nicht überein");
    prim.disabled = true;
    welt.gesendet.push(p1.value.length);
    welt.anfrage = { wert: p1.value };
  };
  welt.tick = () => {
    if (!welt.anfrage) return;
    welt.anfrage = null;
    prim.disabled = false;
    if (antwort === "ok") { p1.value = ""; p2.value = ""; toast("ok", "Passwort geändert"); }
    else toast("warn", "Password update requires reauthentication");
  };
  const speicher = new Map([["sb-abcd-auth-token", JSON.stringify({ access_token: "JETON-D-ACCES-FACTICE-XYZ", refresh_token: "JETON-REFRESH-FACTICE", user: { email: "P-VT2609-M01@josan-test.invalid" } })], ["josan:anzeige", "{}"]]);
  welt.localStorage = { get length() { return speicher.size; }, key: (i) => [...speicher.keys()][i] || null, getItem: (k) => (speicher.has(k) ? speicher.get(k) : null) };
  welt.document = { body, querySelectorAll: (s) => body.querySelectorAll(s), querySelector: (s) => body.querySelector(s) };
  return { welt, p1, p2, prim, auge, sec };
}

/** Une page puppeteer factice sur ce DOM : chaque page.evaluate est
 *  enregistre (arguments ET retour) ; la frappe ne passe que par la poignee. */
function fauxePage(ecran) {
  const { welt } = ecran;
  const protokoll = { args: [], rueck: [], getippt: [], gedrueckt: [] };
  const fenster = {};
  const setzen = (n, v) => Object.defineProperty(globalThis, n, { value: v, configurable: true, writable: true });
  const imDom = (fn, ...a) => {
    const alt = ["document", "window", "localStorage"].map((n) => [n, Object.getOwnPropertyDescriptor(globalThis, n)]);
    setzen("document", welt.document); setzen("window", fenster); setzen("localStorage", welt.localStorage);
    try { return fn(...a); } finally {
      for (const [n, d] of alt) { if (d) Object.defineProperty(globalThis, n, d); else delete globalThis[n]; }
    }
  };
  const griff = (el) => ({
    asElement() { return el ? this : null; },
    async dispose() {},
    async evaluate(fn) { return imDom(fn, el); },
    async type(text) { protokoll.getippt.push(text.length); el.value = (el.alles ? "" : el.value) + text; el.alles = false; },
    async press(key) { protokoll.gedrueckt.push(key); if (key === "Backspace") { el.value = el.alles ? "" : el.value.slice(0, -1); el.alles = false; } },
  });
  return {
    protokoll,
    url: () => SEITE_STAGING,
    async evaluate(fn, arg) {
      welt.tick();
      protokoll.args.push(arg === undefined ? null : arg);
      const r = imDom(fn, arg);
      protokoll.rueck.push(JSON.stringify(r === undefined ? null : r));
      return r;
    },
    async evaluateHandle(fn, arg) {
      protokoll.args.push(arg === undefined ? null : arg);
      const el = imDom(fn, arg);
      return griff(el);
    },
  };
}

describe("④ le faux DOM : les fonctions d'ecran reelles", () => {
  const GEHEIM = "Pv10-NOUVEAU-secret-FACTICE-777";

  it("la section se lit en LONGUEURS : un champ plein ne rend jamais sa valeur", async () => {
    const e = fauxEcran({ vorbelegt: GEHEIM });
    const page = fauxePage(e);
    const s = await puppeteerSchirm({ takt: 5 }).sektionPruefen(page);
    expect(s.ok).toBe(false);
    expect(s.grund).toMatch(/pas vides/);
    expect(s.felder).toEqual([{ typ: "password", laenge: GEHEIM.length, aus: false }, { typ: "password", laenge: GEHEIM.length, aus: false }]);
    keinGeheimnis([s, ...page.protokoll.rueck, ...page.protokoll.args], [GEHEIM]);
  });

  it("l'oeil ouvert se referme AVANT toute frappe", async () => {
    const e = fauxEcran({ augeOffen: true });
    const s = await puppeteerSchirm({ takt: 5 }).sektionPruefen(fauxePage(e));
    expect(s.ok, s.grund).toBe(true);
    expect(s.auge_geschlossen).toBe(true);
    expect([e.p1.type, e.p2.type]).toEqual(["password", "password"]);
  });

  it("« Passwort speichern » accepte : la frappe passe au clavier, aucun evaluate ne voit le secret", async () => {
    const e = fauxEcran({ antwort: "ok" });
    const page = fauxePage(e);
    const schirm = puppeteerSchirm({ takt: 5 });
    expect((await schirm.sektionPruefen(page)).ok).toBe(true);
    const r = await schirm.passwortSetzen(page, GEHEIM, { sekunden: 5 });
    expect(r.ergebnis).toBe("gesetzt");
    expect(r.toasts.map((t) => t.text), "le toast d'avant ne compte pas").toEqual(["Passwort geändert"]);
    expect(page.protokoll.getippt).toEqual([GEHEIM.length, GEHEIM.length]);
    expect(e.welt.gesendet).toEqual([GEHEIM.length]);
    expect([e.p1.value, e.p2.value]).toEqual(["", ""]);
    keinGeheimnis([r, ...page.protokoll.rueck, ...page.protokoll.args], [GEHEIM]);
  });

  it("refus reauthentication_needed : abgelehnt/reauth, et les champs se vident au clavier", async () => {
    const e = fauxEcran({ antwort: "reauth" });
    const page = fauxePage(e);
    const r = await puppeteerSchirm({ takt: 5 }).passwortSetzen(page, GEHEIM, { sekunden: 5 });
    expect(r).toMatchObject({ ergebnis: "abgelehnt", art: "reauth" });
    expect(r.geleert).toEqual({ ok: true, laengen: [0, 0] });
    expect([e.p1.value, e.p2.value]).toEqual(["", ""]);
    expect(page.protokoll.gedrueckt).toEqual(["Backspace", "Backspace"]);
    keinGeheimnis([r, ...page.protokoll.rueck, ...page.protokoll.args], [GEHEIM]);
  });

  it("le repos de la fenetre se lit au bouton : occupe = une requete en vol, section illisible = jamais un repos", async () => {
    const e = fauxEcran();
    const page = fauxePage(e);
    const schirm = puppeteerSchirm({ takt: 5 });
    expect((await schirm.ruhe(page, { sekunden: 1 })).ruhig).toBe(true);
    e.prim.disabled = true;
    const q = await schirm.ruhe(page, { sekunden: 0.05 });
    expect(q.ruhig).toBe(false);
    expect(q.grund).toMatch(/en vol/);
    e.sec.kinder = [];
    const q2 = await schirm.ruhe(page, { sekunden: 0.05 });
    expect(q2.ruhig, "une section illisible n'est pas un repos").toBe(false);
    expect(q2.grund).toMatch(/ne se lit plus/);
  });

  it("une requete qui atterrit pendant l'attente : le bouton rendu est lu comme un repos", async () => {
    const e = fauxEcran({ antwort: "ok" });
    const page = fauxePage(e);
    const schirm = puppeteerSchirm({ takt: 5 });
    e.p1.value = e.p2.value = "Pv10-NOUVEAU-secret-FACTICE-777";
    e.prim.click();
    expect(e.prim.disabled, "la requete est partie, le bouton est occupe").toBe(true);
    const q = await schirm.ruhe(page, { sekunden: 1 });
    expect(q.ruhig).toBe(true);
    keinGeheimnis([q, ...page.protokoll.rueck, ...page.protokoll.args], ["Pv10-NOUVEAU-secret-FACTICE-777"]);
  });

  it("le compte de la session sort seul : ni le jeton d'acces ni celui de renouvellement", async () => {
    const page = fauxePage(fauxEcran());
    const k = await puppeteerSchirm().sitzungsKonto(page);
    expect(k).toEqual({ email: KONTO });
    expect(page.protokoll.rueck.join("")).not.toMatch(/JETON-/);
  });
});

// ============================================================
describe("⑤ la recette et les sources", () => {
  const LOT = lies("scripts", "v10", "schirm", "proben", "be", "mitarbeiter-4.mjs");
  const MODUL = lies("scripts", "v10", "oeil", "vt2609-passwort-ausnahme.mjs");
  const koerper = (() => {
    const i = LOT.indexOf('"mitarbeiter-passwort": async');
    const j = LOT.indexOf("\n  },\n", i);
    return LOT.slice(i, j);
  })();

  it("le corps de la recette ne voit aucun secret : il ouvre la porte et rend le verdict du module", () => {
    expect(koerper.length).toBeGreaterThan(200);
    for (const mot of ["geheimnis", "altLesen", "dpapi", "tempSchreiben", ".type(", "credential"]) {
      expect(koerper.includes(mot), mot).toBe(false);
    }
    const tor = koerper.indexOf("ausnahmeTor(");
    const erster = Math.min(...["zumProfil(", "am(page"].map((m) => koerper.indexOf(m)).filter((x) => x >= 0));
    expect(tor, "la porte passe avant le premier geste d'ecran").toBeGreaterThan(0);
    expect(tor).toBeLessThan(erster);
  });

  it("sur josan-cockpit.de, la recette s'arrete a la porte, sans toucher la page", async () => {
    const { GESTE } = await import("../../scripts/v10/schirm/proben/be/mitarbeiter-4.mjs");
    const avant = process.env[AUSNAHME_VAR];
    process.env[AUSNAHME_VAR] = "1";
    try {
      const page = seiteOhneDom("https://josan-cockpit.de/");
      const r = await GESTE["mitarbeiter-passwort"](page, fauxO());
      expect(r.statut).toBe("BLOCKED");
      expect(r.grund).toMatch(/garde d'hote/);
      expect(page.zugriffe).toEqual([]);
    } finally {
      if (avant === undefined) delete process.env[AUSNAHME_VAR]; else process.env[AUSNAHME_VAR] = avant;
    }
  });

  it("sous un journal de debogage (NODE_DEBUG), la recette s'arrete a la porte, sans toucher la page", async () => {
    const { GESTE } = await import("../../scripts/v10/schirm/proben/be/mitarbeiter-4.mjs");
    const avant = { v: process.env[AUSNAHME_VAR], n: process.env.NODE_DEBUG };
    process.env[AUSNAHME_VAR] = "1";
    process.env.NODE_DEBUG = "puppeteer*";
    try {
      const page = seiteOhneDom(SEITE_STAGING);
      const r = await GESTE["mitarbeiter-passwort"](page, fauxO());
      expect(r.statut).toBe("BLOCKED");
      expect(r.grund).toMatch(/journal de debogage/);
      expect(page.zugriffe).toEqual([]);
    } finally {
      if (avant.v === undefined) delete process.env[AUSNAHME_VAR]; else process.env[AUSNAHME_VAR] = avant.v;
      if (avant.n === undefined) delete process.env.NODE_DEBUG; else process.env.NODE_DEBUG = avant.n;
    }
  });

  it("le retablissement refuse le journal de debogage AVANT d'ouvrir le coffre ou un navigateur", () => {
    const zurueck = MODUL.slice(MODUL.indexOf("async function zurueckHolen"));
    const tor = zurueck.indexOf("debugJournal(process.env)");
    expect(tor, "--zurueck passe par la porte du journal").toBeGreaterThan(0);
    for (const spaeter of ["kontoPruefen(", "dpapiCoffre(", "puppeteer", "tempLesen(", "altLesen("]) {
      expect(zurueck.indexOf(spaeter), spaeter).toBeGreaterThan(tor);
    }
  });

  it("le coffre recoit le secret par l'entree standard, jamais par un argument ni l'environnement", () => {
    const schreiben = MODUL.slice(MODUL.indexOf("export function dpapiSchreiben"), MODUL.indexOf("export function dpapiLesen"));
    expect(schreiben).toContain("[Console]::In.ReadToEnd()");
    expect(schreiben).toContain("input: geheimnis");
    expect(schreiben).not.toMatch(/JOSAN_PW_TMP|\$\{geheimnis\}|env: \{[^}]*geheimnis/);
  });

  it("le module n'agit pas a l'import, et le retablissement ne vise que le staging", () => {
    expect(MODUL).toContain("import.meta.url === pathToFileURL(process.argv[1]).href");
    expect(MODUL).not.toMatch(/josan-cockpit\.de["'`/]/);
    expect(MODUL).not.toMatch(/console\.log\([^)]*\b(alt|neu|temp|geheimnis)\b\s*[,)]/);
    expect(STAGING_URL).toBe("https://josan-app-staging.josan-cockpit.workers.dev");
  });

  it("REZEPTE §1.3 porte l'exception, sa date, la decision et ses garde-fous", () => {
    const r = lies("docs", "AUTOPILOT", "VT2609", "REZEPTE.md");
    const teil = r.slice(r.indexOf("## 1. Le cadre"), r.indexOf("## 2."));
    expect(teil).toContain("Exception du 24.09.2026");
    expect(teil).toContain("corrige et fait selon ton vorschlag");
    expect(teil).toContain(AUSNAHME_VAR);
    expect(teil).toContain("passwort-probe-<kurz>");
    expect(teil).toContain("--zurueck <kurz>");
    expect(teil).toContain("reauthentication_needed");
    expect(teil.includes("—"), "pas de tiret cadratin dans un document rendu a le propriétaire").toBe(false);
  });
});
