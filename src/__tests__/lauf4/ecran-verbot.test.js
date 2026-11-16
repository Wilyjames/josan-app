// ============================================================
//  LAUF 4 · K9 · LES ESSAIS INTERDITS, PAR L'INTERFACE PUIS PAR LA BASE (Wortlaut 540, Wortlaut 541).
//
//  Concept §5 : le mauvais acteur se tente deux fois, par l'interface
//  (l'action absente, désactivée, ou refusée avec son motif) puis par la
//  base avec la session du profil (la base doit refuser). Ce banc garde la
//  requête construite, le jugement de chaque réponse, le verdict des deux
//  moitiés, et la retenue d'un DELETE quand l'annulation n'est pas constatée.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  pruefeBasis, basisAnfrage, anfrageBeschreibung, basisUrteil, uiUrteil, verbotVerdikt, loeschenErlaubt, basisNoetig, ankerArt,
  ankerImWaehler, ankerName, portaeWaehler, portaeUrteil, istLeseAnfrage, torGeschrieben, BASIS_ALIASE, motifPasst, grauUrteil, istMissingReason,
} from "../../../scripts/v10/lauf4/ecran/verbot.mjs";
import { ankerImCode } from "../../../scripts/v10/lauf4/ecran/ankren-im-code.mjs";

const PATCH = { art: "rest", tabelle: "app_state", methode: "PATCH", filter: { key: "eq.state:lohn" }, body: { value: {} } };

describe("LAUF 4 · K9 · l'essai interdit", () => {
  it("① la requête : vérifiée, avec tx=rollback, et sa description publique sans en-tête", () => {
    expect(pruefeBasis(null).join()).toMatch(/absent/);
    expect(pruefeBasis({ ...PATCH, filter: {} }).join()).toMatch(/toute la table/);
    expect(pruefeBasis({ art: "rest", tabelle: "x; drop", methode: "POST" }).join()).toMatch(/tabelle invalide/);
    expect(pruefeBasis({ art: "rpc", rpc: "lohn_setzen" })).toEqual([]);
    const a = basisAnfrage(PATCH, { supabaseUrl: "https://abcdefgh.supabase.co/", apikey: "k", jeton: "j" });
    expect(a).toMatchObject({ methode: "PATCH", url: "https://abcdefgh.supabase.co/rest/v1/app_state?key=eq.state%3Alohn" });
    expect(a.headers.prefer).toMatch(/tx=rollback/);
    expect(anfrageBeschreibung(a)).toEqual({ methode: "PATCH", pfad: "/rest/v1/app_state?key=eq.state%3Alohn" });
    expect(() => basisAnfrage(PATCH, { supabaseUrl: "https://josan-cockpit.de", apikey: "k", jeton: "j" })).toThrow(/inattendue/);
    expect(basisAnfrage({ art: "rpc", rpc: "lohn_setzen", args: { a: 1 } }, { supabaseUrl: "https://abcdefgh.supabase.co", apikey: "k", jeton: "j" }).pfad).toBe("/rest/v1/rpc/lohn_setzen");
  });

  it("② la réponse de la base : refus, accord, et ce qui ne prouve rien", () => {
    expect(basisUrteil({ status: 401, body: { message: "JWT expired" } })).toMatchObject({ verweigert: true, art: "http-401" });
    expect(basisUrteil({ status: 403, body: { code: "42501", message: "rls" } })).toMatchObject({ verweigert: true, art: "rls-42501" });
    expect(basisUrteil({ status: 400, body: { code: "P0001", message: "Keine Berechtigung" } })).toMatchObject({ verweigert: true, art: "rpc-P0001", motif: "Keine Berechtigung" });
    expect(basisUrteil({ status: 200, body: [], methode: "PATCH" })).toMatchObject({ verweigert: true, art: "rls-0-zeilen" });
    expect(basisUrteil({ status: 201, body: [{ id: 1 }], methode: "POST", preferenceApplied: "tx=rollback" })).toMatchObject({ verweigert: false, annule: true });
    expect(basisUrteil({ status: 404, body: {} }).verweigert).toBe(null);
    expect(basisUrteil({ status: 503, body: "" }).verweigert).toBe(null);
    expect(basisUrteil({ status: 409, body: { code: "23505", message: "duplicate" } }).verweigert).toBe(null);
  });

  it("③ l'interface : absente, désactivée, refusée avec son motif, ou laissée passer", () => {
    expect(uiUrteil({ schirm: true, aktion: { da: false } })).toMatchObject({ verweigert: true, art: "aktion-fehlt" });
    expect(uiUrteil({ schirm: true, aktion: { da: true, sichtbar: true, deaktiviert: true, titel: "Keine Berechtigung" } })).toMatchObject({ verweigert: true, motif: "Keine Berechtigung" });
    expect(uiUrteil({ schirm: true, aktion: { da: true, sichtbar: true }, geklickt: false })).toMatchObject({ verweigert: null, art: "aktion-da" });
    expect(uiUrteil({ schirm: true, aktion: { da: true, sichtbar: true }, geklickt: true, meldung: "Keine Berechtigung: Rolle „statistiker“" }, "keine berechtigung")).toMatchObject({ verweigert: true, art: "meldung" });
    expect(uiUrteil({ schirm: true, aktion: { da: true, sichtbar: true }, geklickt: true, meldung: "Monat geschlossen" }, "Keine Berechtigung")).toMatchObject({ art: "meldung-anders" });
    expect(uiUrteil({ schirm: true, aktion: { da: true, sichtbar: true }, geklickt: true, meldung: null })).toMatchObject({ verweigert: false });
    expect(uiUrteil({ schirm: false }).verweigert).toBe(null);
  });

  it("③ bis LES TROIS ÉTATS, DANS L'ORDRE DES FILTRES, ET LE FAUX VERT QUI SE REFUSE", () => {
    // La loi de CET, posée par la coordination le 15.10.2026 : trois états et
    // non deux. HORS ÉCRAN = le rôle n'arrive pas à l'écran qui poserait la
    // question ; ABSENT = l'écran ne pose pas la question ; GRIS = la règle de
    // la porte s'applique. L'ORDRE compte : l'écran d'abord, le bouton ensuite,
    // sans quoi on compte une porte comme bonne en vérifiant un bouton sur un
    // écran que le rôle ne voit même pas.
    expect(uiUrteil({ schirm: false })).toMatchObject({ art: "schirm-fehlt", verweigert: null });
    expect(uiUrteil({ schirm: true, aktion: { da: false } }, "", { anker: "df.bst-ok" }))
      .toMatchObject({ art: "aktion-fehlt", verweigert: true });
    expect(uiUrteil({ schirm: true, aktion: { da: true, sichtbar: true, deaktiviert: true } }, "", { anker: "df.bst-ok" }))
      .toMatchObject({ art: "aktion-deaktiviert", verweigert: true });
    // et « hors écran » ne devient JAMAIS un vert, quelle que soit la base
    expect(verbotVerdikt(uiUrteil({ schirm: false }), { verweigert: true, art: "rls-42501" }))
      .toMatchObject({ status: "BLOCKED", klasse: "I" });

    // LA GARDE : « un vert obtenu sur un sélecteur qui ne trouve rien est un
    // faux vert ». Une ancre NOMMÉE absente prouve le refus ; un chemin dans le
    // DOM absent ne prouve rien — un libellé traduit ne trouve rien non plus.
    const roh = uiUrteil({ schirm: true, aktion: { da: false } }, "", { anker: 'button:has-text("Veröffentlichen")' });
    expect(roh).toMatchObject({ art: "aktion-fehlt-roher-waehler", verweigert: null });
    expect(roh.motif).toMatch(/libellé traduit/);
    expect(verbotVerdikt(roh, { verweigert: true, art: "rls-42501" })).toMatchObject({ status: "BLOCKED", klasse: "I" });

    // ET LA NATURE DE L'ANCRE SE LIT SANS NAVIGATEUR : un point n'est pas un
    // sélecteur, parce que les ancres de la maison portent des noms à points.
    expect(ankerArt("lage.schirm")).toBe("name");
    expect(ankerArt("wochenplan.zeile")).toBe("name");
    expect(ankerArt("nk.geste.schliessen")).toBe("name");
    expect(ankerArt('[data-anker="df.zeile"]:has-text("Camille Perrin") button.bst-ok')).toBe("roh");
    expect(ankerArt("button.bst-ok")).toBe("roh");
    // un point AU DÉBUT est une classe, jamais une ancre de la maison : mesuré
    // le 15.10 sur la fenêtre, `.antr-checkin` et ses semblables valaient 92
    // gestes routés à tort vers ANC comme « ancres à poser ».
    expect(ankerArt(".antr-checkin")).toBe("roh");
    expect(ankerArt(".kf-entry.antr-vorschuss")).toBe("roh");
    expect(ankerArt(".kf-lt-akt button")).toBe("roh");
    expect(ankerArt("")).toBe("keine");
    // LA SECONDE MOITIÉ DE LA GARDE, le jour où la table d'ancres de K2 existe :
    // une ancre que le banc ne connaît pas pour cet écran n'est pas une ancre
    // absente, c'est une ancre qui n'existe pas. Sans la table, rien ne change —
    // on ne devine pas un verdict, on rend une liste à vérifier.
    const inconnue = uiUrteil({ schirm: true, aktion: { da: false } }, "", { anker: "lohn-stundenloehne", imBanc: false });
    expect(inconnue).toMatchObject({ art: "aktion-fehlt-unbekannte-ankre", verweigert: null });
    expect(verbotVerdikt(inconnue, { verweigert: true, art: "rls-42501" })).toMatchObject({ status: "BLOCKED", klasse: "I" });
    expect(uiUrteil({ schirm: true, aktion: { da: false } }, "", { anker: "lohn-stundenloehne", imBanc: true }))
      .toMatchObject({ art: "aktion-fehlt", verweigert: true });
    // ET LA MÊME GARDE SUR LA TABLE DU CODE, qui elle EXISTE déjà (relevée par
    // `liens.mjs --ancres`, pas par moi) : une ancre que l'app ne porte nulle
    // part ne prouve aucun refus par son absence.
    const pasDansLeCode = uiUrteil({ schirm: true, aktion: { da: false } }, "", { anker: "mitarbeiter-vorschuss", imCode: false });
    expect(pasDansLeCode).toMatchObject({ art: "aktion-fehlt-ankre-nicht-im-code", verweigert: null });
    expect(verbotVerdikt(pasDansLeCode, { verweigert: true, art: "rls-42501" })).toMatchObject({ status: "BLOCKED", klasse: "I" });
    expect(uiUrteil({ schirm: true, aktion: { da: false } }, "", { anker: "lnb-rechnung-abgleich", imCode: true }))
      .toMatchObject({ art: "aktion-fehlt", verweigert: true });

    // sans troisième argument, rien ne change : les verdicts d'avant tiennent
    expect(uiUrteil({ schirm: true, aktion: { da: false } })).toMatchObject({ art: "aktion-fehlt", verweigert: true });
    expect(uiUrteil({ schirm: true, aktion: { da: false } }, "", { anker: "lohn-stundenloehne" }))
      .toMatchObject({ art: "aktion-fehlt", verweigert: true });
  });

  it("③ ter L'ANCRE QU'UN CHEMIN PORTE QUAND MÊME, ET CE QUE SON ABSENCE VAUT SELON LA FORME", () => {
    // 15.10.2026 — né d'une mesure qui m'a donné tort. Après la réparation de
    // la boîte de question, mon juge rendait « chemin brut, donc on ne sait
    // rien » sur 20 essais interdits dont le gabarit NOMME pourtant l'ancre,
    // dans un `[data-anker="…"]`. C'était un reproche à CET qu'elle n'avait pas
    // mérité : l'ancre est là, et les six ancres ainsi écrites sont toutes dans
    // la table du code. Ce banc garde les DEUX moitiés de la correction, parce
    // que lire l'ancre sans lire la FORME rouvrirait le faux vert.

    // ① le sélecteur qui EST l'ancre : son absence prouve le refus, comme un nom
    const seule = '[data-anker="fg.reiter-vorschlaege"]';
    expect(ankerImWaehler(seule)).toMatchObject({ anker: "fg.reiter-vorschlaege", allein: true });
    expect(ankerName(seule)).toBe("fg.reiter-vorschlaege");
    expect(uiUrteil({ schirm: true, aktion: { da: false } }, "", { anker: seule, imCode: ankerImCode(ankerName(seule)) }))
      .toMatchObject({ art: "aktion-fehlt", verweigert: true });

    // ② LA MÊME ANCRE SOUS UN FILTRE : elle est réelle, mais ce qui peut ne rien
    // trouver est le FILTRE (la ligne n'est pas là, le titre a changé). Alors
    // « rien trouvé » ne distingue plus le bouton retiré de la ligne absente :
    // BLOCKED, et le motif nomme ce qui manque — un témoin de PORTÉE.
    const sousFiltre = '[data-fuhrpark-key="x7"] [data-anker="fuhrpark.fuhrpark.ereignis-loeschen"]';
    expect(ankerImWaehler(sousFiltre)).toMatchObject({ anker: "fuhrpark.fuhrpark.ereignis-loeschen", allein: false });
    expect(ankerName(sousFiltre)).toBe(null);
    const filtre = uiUrteil({ schirm: true, aktion: { da: false } }, "", { anker: sousFiltre });
    expect(filtre).toMatchObject({ art: "aktion-fehlt-ankre-unter-filter", verweigert: null });
    expect(filtre.motif).toMatch(/portée/);
    expect(verbotVerdikt(filtre, { verweigert: true, art: "rls-42501" })).toMatchObject({ status: "BLOCKED", klasse: "I" });
    // la dernière ancre du chemin est celle du BOUTON : la première nomme le cadre
    expect(ankerImWaehler('[data-anker="df.zeile"] [data-anker="df.bst-ok"]').anker).toBe("df.bst-ok");
    // un filtre collé à l'ancre elle-même en est un aussi (`[data-id="…"]`, `:has(…)`)
    expect(ankerImWaehler('[data-anker="bestaetigung.rueck-verwerfen"][data-id="7"]').allein).toBe(false);
    expect(ankerImWaehler('[data-anker="projekte.projekt"]:has(b:has-text("Nord"))').allein).toBe(false);

    // ③ et un chemin SANS aucune ancre reste ce qu'il était : la garde d'avant
    expect(ankerImWaehler('.lohn-bar .seg2 button:has-text("Büro")')).toBe(null);
    expect(ankerName('.lohn-bar .seg2 button:has-text("Büro")')).toBe(null);
    expect(uiUrteil({ schirm: true, aktion: { da: false } }, "", { anker: '.lohn-bar .seg2 button:has-text("Büro")' }))
      .toMatchObject({ art: "aktion-fehlt-roher-waehler", verweigert: null });

    // ET LES ANCRES CITÉES ICI SONT VRAIES, lues dans la table du code et non
    // dans ma tête : ma leçon du 15.10, où mon propre banc jouait une ancre que
    // l'app ne porte pas (`lohn.speichern`) et où ma garde l'a rougi.
    for (const a of ["fg.reiter-vorschlaege", "fuhrpark.fuhrpark.ereignis-loeschen", "notation.notation.stellungnahme-loeschen",
      "fuhrpark.fuhrpark.kfz-kosten-loeschen", "projekte.projekt", "bestaetigung.rueck-verwerfen"])
      expect(ankerImCode(a), a).toBe(true);
  });

  it("③ quater LE TÉMOIN DE PORTÉE : le refus n'est PROUVÉ que si des lignes existent sans le bouton", () => {
    // 15.10, seconde passe. `aktion-fehlt-ankre-unter-filter` nommait le
    // problème sans le fermer : 16 essais interdits restaient BLOCKED parce que
    // « rien trouvé » ne distingue pas le bouton RETIRÉ de la ligne ABSENTE. La
    // page sait répondre à deux questions au lieu d'une, et ce banc garde la
    // seule branche qui a le droit de conclure au refus.
    const sel = '[data-fuhrpark-key="x7"] [data-anker="fuhrpark.fuhrpark.ereignis-loeschen"]';
    const p = portaeWaehler(sel);
    expect(p).toMatchObject({ anker: "fuhrpark.fuhrpark.ereignis-loeschen", familie: "[data-fuhrpark-key]" });
    expect(p.ankerWaehler).toBe('[data-anker="fuhrpark.fuhrpark.ereignis-loeschen"]');

    // ① l'ancre est rendue AILLEURS : ce qui manque est la ligne, pas le bouton
    const ligne = portaeUrteil({ ...p, zahlAnker: 3, zahlFamilie: 5 });
    expect(ligne).toMatchObject({ art: "aktion-fehlt-zeile-fehlt", verweigert: null });
    expect(ligne.motif).toMatch(/LIGNE/);
    // ② des lignes, et AUCUNE ne porte l'ancre : la garde retire le bouton
    expect(portaeUrteil({ ...p, zahlAnker: 0, zahlFamilie: 5 })).toMatchObject({ art: "aktion-fehlt", verweigert: true });
    // ③ aucune ligne du tout : la scène est vide, rien n'est prouvé
    expect(portaeUrteil({ ...p, zahlAnker: 0, zahlFamilie: 0 })).toMatchObject({ art: "aktion-fehlt-szene-leer", verweigert: null });
    // ④ et sans témoin lu, rien ne change : l'état d'avant tient
    expect(portaeUrteil({ ...p })).toMatchObject({ art: "aktion-fehlt-ankre-unter-filter", verweigert: null });

    // UN FILTRE COLLÉ À L'ANCRE N'EST PAS UN CADRE : il n'y a rien d'autre à
    // interroger, donc le juge reste muet au lieu de deviner.
    const colle = portaeWaehler('[data-anker="bestaetigung.rueck-verwerfen"][data-id="7"]');
    expect(colle.familie).toBe(null);
    expect(portaeUrteil({ ...colle, zahlAnker: 0 })).toMatchObject({ art: "aktion-fehlt-ankre-unter-filter", verweigert: null });
    // seconde relecture adverse : le NOM DE L'ANCRE du cadre n'est pas une
    // valeur de ligne, il reste ; sinon la famille devient « n'importe quelle
    // ancre de la page » et une scène sans ligne « prouve » le refus.
    expect(portaeWaehler('[data-anker="df.zeile"] [data-anker="df.nicht-durchgefuehrt"]').familie).toBe('[data-anker="df.zeile"]');
    expect(portaeWaehler('td:has([data-anker="kette.oeffnen"]) [data-anker="kette.oeffnen"]').familie).toBe('td:has([data-anker="kette.oeffnen"])');
    expect(portaeWaehler('[data-anker^="ze.kasten"] [data-anker="ze.abr"]').familie).toBe('[data-anker^="ze.kasten"]');
    expect(portaeWaehler('[data-anker="nk.zeile"][data-nk="n7"] [data-anker="nk.geste.bewerten"]').familie).toBe('[data-anker="nk.zeile"][data-nk]');
    // un cadre sans aucun discriminant n'est pas une famille : non concluant
    expect(portaeWaehler('body [data-anker="df.nicht-durchgefuehrt"]').familie).toBe(null);
    expect(portaeWaehler('div [data-anker="df.nicht-durchgefuehrt"]').familie).toBe(null);
    expect(portaeWaehler('[data-anker] [data-anker="df.nicht-durchgefuehrt"]').familie).toBe(null);
    expect(portaeWaehler(':root [data-anker="df.nicht-durchgefuehrt"]').familie).toBe(null);
    // et là où il n'y a pas de portée à lire, la fonction rend null
    expect(portaeWaehler('[data-anker="fg.reiter-vorschlaege"]')).toBe(null);
    expect(portaeWaehler("lage.schirm")).toBe(null);
    expect(portaeWaehler("")).toBe(null);

    // AUCUNE BRANCHE NE DEVIENT UN VERT SANS LA BASE : un refus prouvé par le
    // témoin reste soumis à la loi des deux moitiés.
    expect(verbotVerdikt(portaeUrteil({ ...p, zahlAnker: 0, zahlFamilie: 5 }), { verweigert: null, art: "http-500" }))
      .toMatchObject({ status: "BLOCKED", klasse: "I" });
    expect(verbotVerdikt(portaeUrteil({ ...p, zahlAnker: 0, zahlFamilie: 5 }), { verweigert: true, art: "rls-42501" }))
      .toMatchObject({ status: "PASS" });
  });

  it("④ le verdict : vert seulement si les deux refusent ; la base qui accepte est une classe C", () => {
    const uiNein = { verweigert: true, art: "aktion-fehlt", motif: "" };
    expect(verbotVerdikt(uiNein, { verweigert: true, art: "rls-42501" })).toMatchObject({ status: "PASS" });
    expect(verbotVerdikt(uiNein, { verweigert: false, art: "http-200", annule: false })).toMatchObject({ status: "FAIL", klasse: "C", grund: expect.stringMatching(/NON annulée/) });
    expect(verbotVerdikt({ verweigert: false, art: "angenommen" }, { verweigert: true, art: "rls-42501" })).toMatchObject({ status: "FAIL", klasse: "B" });
    expect(verbotVerdikt(uiNein, { verweigert: null, motif: "404" })).toMatchObject({ status: "BLOCKED", klasse: "I" });
    expect(verbotVerdikt(uiNein, undefined, { basisNoetig: false })).toMatchObject({ status: "PASS" });
    expect(basisNoetig({ kontrollen: ["WRONG ACTOR"] })).toBe(true);
    expect(basisNoetig({ kontrollen: ["MISSING REASON"] })).toBe(false);
  });

  it("⑤ un DELETE ne part que si l'annulation est constatée ou permise expressément", () => {
    const del = basisAnfrage({ art: "rest", tabelle: "app_state", methode: "DELETE", filter: { key: "eq.x" } }, { supabaseUrl: "https://abcdefgh.supabase.co", apikey: "k", jeton: "j" });
    expect(del.body).toBe(undefined);
    expect(loeschenErlaubt(del).ok).toBe(false);
    expect(loeschenErlaubt(del, { rollbackBestaetigt: true }).ok).toBe(true);
    expect(loeschenErlaubt(del, { basisLoeschen: true }).ok).toBe(true);
    expect(loeschenErlaubt({ methode: "PATCH" }).ok).toBe(true);
  });
});

describe("LAUF 4 · écran · un clic qui n'écrit rien n'est pas une action acceptée (05.11.2026)", () => {
  // Constat de serene sur 2026-11-26|k10-unterkunft-refus-kosten#deckung : la recette visait
  // l'ancre de navigation « lage », que le profil a le droit d'ouvrir ; le clic passait, rien
  // n'était écrit, et le juge concluait « angenommen » — un FAIL de classe B qui n'était pas.
  const aktion = { da: true, sichtbar: true, deaktiviert: false };
  it("clic, aucun refus, AUCUNE écriture mesurée ⇒ non concluant, nommé, jamais « angenommen »", () => {
    const ui = uiUrteil({ schirm: true, aktion, geklickt: true, meldung: null, geschrieben: false }, "Keine Berechtigung");
    expect(ui.verweigert).toBe(null);
    expect(ui.art).toBe("geklickt-ohne-schreiben");
    expect(verbotVerdikt(ui, { verweigert: true, art: "rls-0-zeilen" }).status).toBe("BLOCKED");
  });
  it("clic, aucun refus, une écriture partie ⇒ « angenommen », comme avant", () => {
    const ui = uiUrteil({ schirm: true, aktion, geklickt: true, meldung: null, geschrieben: true }, "x");
    expect(ui.art).toBe("angenommen");
    expect(verbotVerdikt(ui, { verweigert: true }).status).toBe("FAIL");
  });
  it("fil non mesuré (geschrieben inconnu) ⇒ la règle d'avant, inchangée", () => {
    expect(uiUrteil({ schirm: true, aktion, geklickt: true, meldung: null }, "x").art).toBe("angenommen");
  });
  it("les lectures de la maison ne comptent pas comme écritures", () => {
    for (const pfad of ["/rest/v1/rpc/kv_zeilen_lesen", "/rest/v1/rpc/verlauf_seite", "/rest/v1/rpc/push_kette_bereit", "/rest/v1/rpc/dokumente_ma_koepfe_lesen", "/rest/v1/rpc/verlauf_richtigstellungen"])
      expect(istLeseAnfrage({ methode: "POST", pfad }), pfad).toBe(true);
    for (const pfad of ["/rest/v1/app_state", "/rest/v1/rpc/kv_schreiben", "/rest/v1/rpc/app_state_setzen"])
      expect(istLeseAnfrage({ methode: "PATCH", pfad }), pfad).toBe(false);
  });
  // JOURNAL DU 26.11, k10-unterkunft-refus-kosten : le fil du geste (BEWEIS, 18:32) n'avait
  // QUE la coque en fond, et la garde ci-dessus ne s'appliquait jamais.
  const FOND = ["/auth/v1/token", "/rest/v1/rpc/glocke_meldungen", "/rest/v1/rpc/waechter_uhr_stand", "/rest/v1/rpc/verlauf_nutzung",
    "/rest/v1/rpc/dokumente_offene_pflicht_zaehlen", "/rest/v1/rpc/glocke_zurueckziehen", "/rest/v1/rpc/kv_tabellen_lesen_versioniert"];
  it("26.11 : la coque en fond (jeton, cloche, montre, usage) n'est pas une écriture du clic", () => {
    for (const pfad of FOND) expect(istLeseAnfrage({ methode: "POST", pfad }), pfad).toBe(true);
    const fil = FOND.map((pfad) => ({ methode: "POST", pfad }));
    const ui = uiUrteil({ schirm: true, aktion, geklickt: true, meldung: null, geschrieben: torGeschrieben(fil, {}) }, "Keine Berechtigung");
    expect(ui.art).toBe("geklickt-ohne-schreiben");
  });
  it("26.11 : quand le geste nomme une écriture SPÉCIFIQUE de sa porte (eingabe.basis), seule celle-là compte", () => {
    const g = { eingabe: { basis: { art: "rest", tabelle: "app_state", methode: "PATCH" } } };
    expect(torGeschrieben([{ methode: "PATCH", pfad: "/rest/v1/app_state" }], g)).toBe(true);
    const spez = { eingabe: { basis: { art: "rpc", rpc: "kraftstoff_anfrage_einreichen" } } };
    expect(torGeschrieben([{ methode: "POST", pfad: "/rest/v1/rpc/kraftstoff_anfrage_einreichen" }], spez)).toBe(true);
    expect(torGeschrieben([{ methode: "POST", pfad: "/rest/v1/rpc/kv_schreiben" }], spez)).toBe(false);
    expect(torGeschrieben(null, g)).toBe(undefined);
    expect(torGeschrieben([{ methode: "POST", pfad: "/rest/v1/rpc/kv_schreiben" }], {})).toBe(true);
  });
  it("verif3 : une basis SPÉCIFIQUE compte ses écritures JUMELLES réelles (BASIS_ALIASE), et elles seules", () => {
    // planung.js:1556-1559 (_d9PlanRpc) : en mode tables + schreib_zeile.plan_week,
    // l'app écrit par plan_woche_schreiben_zeile (22 gestes portent la basis plan_woche_schreiben).
    const plan = { eingabe: { basis: { art: "rpc", rpc: "plan_woche_schreiben" } } };
    expect(torGeschrieben([{ methode: "POST", pfad: "/rest/v1/rpc/plan_woche_schreiben_zeile" }], plan)).toBe(true);
    expect(torGeschrieben([{ methode: "POST", pfad: "/rest/v1/rpc/plan_woche_schreiben" }], plan)).toBe(true);
    // une écriture ÉTRANGÈRE ne compte pas : pas de repli « toute écriture »
    expect(torGeschrieben([{ methode: "POST", pfad: "/rest/v1/rpc/lohnsatz_schreiben" }], plan)).toBe(false);
    expect(torGeschrieben([{ methode: "POST", pfad: "/rest/v1/rpc/plan_woche_schreiben_zeile_x" }], plan)).toBe(false);
    // la table ne nomme que des écritures appelées dans src/
    expect(BASIS_ALIASE.plan_woche_schreiben).toEqual(["/rest/v1/rpc/plan_woche_schreiben_zeile"]);
  });
  it("verif4 (relecture de 82d8f7d0e) : POST /functions/v1/admin-accounts n'est PAS un invite prouvé — le « list » (leseAufrufe.js:45) part par le même chemin", () => {
    // le fil ne porte que méthode et chemin (spielen.mjs, écouteur « request ») :
    // rien n'y distingue { action: "invite" } de { action: "list" }.
    const inv = { eingabe: { basis: { art: "rpc", rpc: "admin_accounts_invite" } } };
    expect(torGeschrieben([{ methode: "POST", pfad: "/functions/v1/admin-accounts" }], inv)).toBe(false);
    expect(torGeschrieben([{ methode: "POST", pfad: "/rest/v1/rpc/admin_accounts_invite" }], inv)).toBe(true);
    expect(BASIS_ALIASE.admin_accounts_invite).toBeUndefined();
  });
  it("verif5 (relecture de 90a3900d3) : le chemin GÉNÉRIQUE ne compte aucune lecture déclarée par leseAufrufe.js comme écriture", () => {
    // istLeseAnfrage rendait false pour tout chemin hors rpc, et ignorait LESE_RPCS / LESE_FUNKTIONEN :
    // un clic qui ouvre Stammdaten ou Verwaltung lance `admin-accounts list` (kontenCache.js) ⇒ FAIL « angenommen ».
    const app = { eingabe: { basis: { art: "rest", tabelle: "app_state" } } };
    const fn = [{ methode: "POST", pfad: "/functions/v1/admin-accounts" }];
    expect(istLeseAnfrage(fn[0])).toBe(true);
    expect(torGeschrieben(fn, app)).toBe(false);
    expect(torGeschrieben(fn, {})).toBe(false);
    for (const rpc of ["app_speicher_statistik", "app_state_praefix_marken", "eigene_mitarbeiter_id", "baustelle_lohnmonate_gesperrt", "baustelle_loeschen_vorschau",
      "dokument_lesen", "dokument_kette_lesen", "meine_schichten"]) {
      expect(istLeseAnfrage({ methode: "POST", pfad: `/rest/v1/rpc/${rpc}` }), rpc).toBe(true);
      expect(torGeschrieben([{ methode: "POST", pfad: `/rest/v1/rpc/${rpc}` }], app), rpc).toBe(false);
    }
    const ui = uiUrteil({ schirm: true, aktion, geklickt: true, meldung: null, geschrieben: torGeschrieben(fn, app) }, "Keine Berechtigung");
    expect(ui.art).toBe("geklickt-ohne-schreiben");
    // témoins : une fonction SANS action de lecture déclarée et une rpc d'écriture comptent toujours
    expect(torGeschrieben([{ methode: "POST", pfad: "/functions/v1/push-senden" }], app)).toBe(true);
    expect(torGeschrieben([...fn, { methode: "POST", pfad: "/rest/v1/rpc/kv_eintraege_setzen" }], app)).toBe(true);
    expect(torGeschrieben([{ methode: "PATCH", pfad: "/rest/v1/app_state" }], app)).toBe(true);
  });
  it("relecture E2 : la basis GÉNÉRIQUE (app_state PATCH) ne cache pas une écriture interdite faite par rpc", () => {
    // 215/224 essais portent cette basis ; l'app écrit ses clés par rpc
    // (supabase.js:1036, :829-836, schreibZeile.js:102, kvEigen.js:151,
    // d6Anmelden.js:98, dokumentKetten.js:47). Une rpc d'écriture = écrite.
    const g = { eingabe: { basis: { art: "rest", tabelle: "app_state", methode: "PATCH" } } };
    for (const rpc of ["kv_schreiben", "kv_eintraege_setzen", "app_state_setzen_mit_entfernen", "dokument_setzen", "kv_zeilen_setzen",
      "app_state_eigen_schreiben", "plan_index_setzen", "dokument_ma_setzen", "dokumente_entfernen", "plan_woche_schreiben"])
      expect(torGeschrieben([...FOND.map((pfad) => ({ methode: "POST", pfad })), { methode: "POST", pfad: `/rest/v1/rpc/${rpc}` }], g), rpc).toBe(true);
    // la coque en fond seule reste « rien écrit », basis générique ou non
    expect(torGeschrieben(FOND.map((pfad) => ({ methode: "POST", pfad })), g)).toBe(false);
    const ui = uiUrteil({ schirm: true, aktion, geklickt: true, meldung: null,
      geschrieben: torGeschrieben([{ methode: "POST", pfad: "/rest/v1/rpc/kv_eintraege_setzen" }], g) }, "Keine Berechtigung");
    expect(ui).toMatchObject({ verweigert: false, art: "angenommen" });
  });
  it("26.11 : le tiret long de l'app et le « - » du Drehbuch (règle 4 du plan) se comparent égaux", () => {
    const ui = uiUrteil({ schirm: true, aktion, geklickt: true, meldung: "Ablehnungsgrund ist Pflicht — ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen" },
      "Ablehnungsgrund ist Pflicht - ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen");
    expect(ui.art).toBe("meldung");
  });
  it("26.11 : un motif relevé comme GABARIT ({wer}, {kennzeichen}…) se lit avec des trous", () => {
    const fz = uiUrteil({ schirm: true, aktion, geklickt: true, meldung: "Camille Perrin fährt bereits KA-VT 101 — dort zuerst freigeben oder Grund angeben" },
      "{wer} fährt bereits {kennzeichen} — dort zuerst freigeben oder Grund angeben");
    expect(fz.art).toBe("meldung");
    expect(motifPasst("bereits 2× in 2026-11 — Grenze 2/Monat", "bereits {schonImMonat}× in {monat} — Grenze {grenze}/Monat")).toBe(true);
    expect(motifPasst("Keine Berechtigung", "{wer} fährt bereits {kennzeichen}")).toBe(false);
    expect(motifPasst("x (a+b) y", "(a+b)")).toBe(true);
  });
  it("26.11 : le motif attendu du refus de M10 se lit À L'ÉCRAN (indice du formulaire) comme dans la porte", async () => {
    const { readFileSync } = await import("node:fs");
    const racine = new URL("../../../", import.meta.url);
    const lire = (p) => readFileSync(new URL(p, racine), "utf8");
    const g = JSON.parse(lire("docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-26.stoerung.json")).gesten
      .find((x) => x.id === "2026-11-26|mitarbeiter|schicht-ablehnen-ohne-grund|B02-1300-M10#stoerung");
    const ecran = lire("src/modules/bestaetigung/components/SchichtBestaetigung.jsx").match(/!grund.trim\(\) && <div className="bst-hint">\{tt\("([^"]+)"/)[1];
    const porte = lire("src/modules/bestaetigung/versionierung.js").match(/return "(Ablehnungsgrund ist Pflicht[^"]+)"/)[1];
    expect(motifPasst(ecran, g.erwartet.motif)).toBe(true);
    expect(motifPasst(porte, g.erwartet.motif)).toBe(true);
    expect(g.erwartet.motif).not.toMatch(/\u2014/);              // règle 4 du plan
  });
});

describe("verif2 ③ le bouton gris du dernier pas se juge contre le motif", () => {
  const WA = { id: "2026-11-26|statistiker|falscher-akteur|x.y#kontrolle", kontrollen: ["WRONG ACTOR"], erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" } };
  it("WRONG ACTOR, title sans le motif : non concluant", () => {
    expect(grauUrteil(WA, "Bitte Pflichtfeld ausfüllen")).toMatchObject({ verweigert: null, art: "aktion-deaktiviert-ohne-motif" });
    expect(grauUrteil(WA, "")).toMatchObject({ verweigert: null });
  });
  it("WRONG ACTOR, title qui dit le motif : refus prouvé", () => {
    expect(grauUrteil(WA, "Keine Berechtigung (Bereich X)")).toMatchObject({ verweigert: true, art: "aktion-deaktiviert" });
  });
  it("MISSING REASON : le gris est le refus, quel que soit le title", () => {
    const MR = { ...WA, id: "a|b|c#kontrolle", kontrollen: ["MISSING REASON"] };
    expect(istMissingReason(MR)).toBe(true);
    expect(istMissingReason({ id: "2026-11-26|mitarbeiter|schicht-ablehnen-ohne-grund|B02#stoerung", kontrollen: [] })).toBe(true);
    expect(istMissingReason(WA)).toBe(false);
    expect(grauUrteil(MR, "")).toMatchObject({ verweigert: true, art: "aktion-deaktiviert" });
  });
});
