// ============================================================
//  PLANSPIEL 1215 — les données de la ville dans l'app (lectures, droits, « Du bist dran », gestes, O5 Einstellen).
//  Chargé PAR import() depuis PlanspielTor.jsx, seulement clé AN et à l'ouverture de l'onglet : clé AUS, rien de ce module
//  (ni quellen.js, ni les lecteurs, ni le pont des gestes) n'entre dans les morceaux de l'app (build du 15.12 : +560 ko évités
//  dans « geteilt »).
// ============================================================
import { neuMalen } from "./neuMalen.js"; import { quellenNachSicht, namenNachSicht, innenStammNachSicht } from "./baustelleSicht1222.js";   /* C2-KONZEPT-RECHTE P1 (§16.5) */ import { heuteBereit } from "./plan1222/heute/platz.js"; import { heuteBauen } from "./plan1222/heute/einbauen.js"; heuteBereit(heuteBauen);   /* PLAN 1222 : seulement déposé ; calculé clé fix:planspiel_stand_heute_1222 AN */
export { quellenLesen } from "./quellen.js";
import { werteAus } from "./werte.js";
import { quellenLesen, rechteAus, schritteAus, LESER } from "./quellen.js";
import { alleLesen, ficheLeser } from "./leser.js";
import { projekteDerWoche, ketteAus } from "./quellenLeser.js";
import { baustellenQuellen, baustellenNamenLesen, lesezeit } from "./baustellenQuelle.js"; import { lesenBaustellen } from "../lesen/baustellen.js";   // BAUSTELLEN 1218 (AUS : rien)
import { einstellenBauen, eingabeAus, einstellenZusatz, autonomieWert, sollZusatz, sollGestenAn, sollGestenWert } from "./gestenBruecke.js";
import { autopilotNetzAn, autopilotZusatz, netzZusatz, a3Wert } from "./gestenBruecke.js";
import { tor, torDirekt, quellenHaltenAnlegen, stammHalten } from "./plan1222/quellen/anlegen.js";
import { PLANSPIEL_LEITUNG, PLANSPIEL_PROFILE, jumeauLiveAn, baustellenAn, ohneFakezahlenAn } from "./schalter.js"; import { namenNachRecht } from "./namenRecht.js"; import { schalterAn as namenSchalterAn } from "../../../lib/schalterKarte.js";   /* A39 (AUS : la liste d'avant) */ import { pulsRelesenBauen } from "./pulsLesen.js"; import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";   /* fix:rollen_recht_1219 (AUS : PLANSPIEL_LEITUNG.includes) */   /* JUMEAU LIVE 1218 · E2 (AUS : rien) */ import { chiffresC1217An, heuteBerlin } from "../../../lib/hotfixChiffresC1217.js"; import { ficheSaeubernPlanen } from "./saeubernSpaet1219.js";
import { spiegelAn, spiegelAus, brueckenAus, spiegelZeilen } from "./spiegel.js";
import { zustandStand } from "../../zwillingZustand/zustand.js";
import { createRoot } from "react-dom/client";
import Einstellen from "./einstellen/Einstellen.jsx"; import { o5Erhalten, o5Gemerkt } from "./einstellen/erhalten1219.js"; import { lesbarAn, lesbarStammLesen, lesbarElement, lesbarWert } from "./einstellen/lesbar1219.js";   // O5 : l'onglet « Einstellen » d'une fiche (étape 2)
import { innenMotorAn, innenQuellen, innenStammdatenLesen } from "./innen.js"; import { innenMotorBauen } from "./innenMotor.jsx"; import { listeAn } from "../liste/tor.js"; import { schalterAn } from "../../../lib/schalterKarte.js";   // INTÉRIEURS 1218 (AUS : rien) · H6 LISTE 1218 : la clé de la couche Liste
import { zeitAn } from "./zeit.js"; import { schnellAn, vorabStarten, vorabNehmen } from "./schnell1222.js"; import { readFromKarte } from "../../../lib/schalterKarte.js";   // ZEIT 1218 (AUS : rien n'est chargé ; l'hôte du Zeitregler arrive par import(), host/zeitHost.jsx)
import { seitBlickAn } from "../seit/schalter.js";   // E3 1218 « Seit deinem letzten Blick » (AUS : rien n'est chargé ; host/seitHost.jsx arrive par import())
// les vues des intérieurs (PLANSPIEL-2 / PLANSPIEL-3) : un morceau à part, chargé à la première ouverture d'un intérieur
const innenAnsichtLaden = (domaene) => import("./innenAnsichten.js").then((m) => m.ansichtFuer(domaene));

// « Du bist dran » : les entrées « dran » du lecteur des Abläufe ; null = pas lu (« nicht gelesen »), jamais une liste inventée.
// « Du bist dran » : d'abord le lecteur O1 (dossiers en cours, { art: "dran", name, nr, von, schritt, frist }) ; s'il n'a pas pu
// lire les dossiers, la lecture de « Mein Zwilling » (la même que l'écran) ; sinon null (« nicht gelesen »), jamais inventé.
const ungelesen = (r, id) => !r || (r.nichtGemessen || []).some((x) => x === id || (x && x.id === id));
export function schritteAusLesen(ablaeufe, meinZwilling = null) {
  if (!ungelesen(ablaeufe, "dran") && !ungelesen(ablaeufe, "verteilung")) {
    return (ablaeufe.eintraege || []).filter((e) => e && e.art === "dran").map((e) => ({ name: e.name || "", nr: e.nr || null, anzahl: e.von ?? e.anzahl ?? null, titel: e.schritt || e.titel || "", frist: e.frist || null }));
  }
  return schritteAus(meinZwilling);
}
const heuteIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/** C2-VITESSE 1222 (perf:planspiel_schnell_1222) : les lectures d'après la première vague, avec leurs gardes d'hier, mot pour mot. */
function vorabLesungen(app, profil) {
  const leitung = rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG);
  let karte = null; try { karte = readFromKarte(); } catch { karte = null; }
  import("../lesen/fiche.js").catch(() => {}); if (zeitAn()) import("./zeitHost.jsx").catch(() => {});   // leur code aussi, pendant que le serveur répond
  return {
    autopilot: autopilotNetzAn(karte) && leitung && (() => torDirekt("autopilot_stufen_lesen", {})),
    einstellenStamm: lesbarAn() && leitung && (() => lesbarStammLesen()),
    fil: seitBlickAn() && rechtOderListe1219("verlauf.alle_lesen", profil, PLANSPIEL_PROFILE) && (() => import("./seitHost.jsx").then((m) => m.seitLesen(app, profil))),
    baustellenNamen: baustellenAn() && (() => baustellenNamenLesen()),
    innenStamm: innenMotorAn() && (() => innenStammdatenLesen()),
  };
}

/** Tout ce que la ville reçoit, depuis les lectures existantes (pur sauf l'appel de `laden`). */
export async function appDatenLaden(app, profil, laden = quellenLesen) {
  if (app && app._innenZuerst) { const z = app._innenZuerst; await z.da; if (app._innenZuerst === z) delete app._innenZuerst; }   // retour d'un écran : le bâtiment ouvert d'abord (host/rueckweg1222.js ; clé AUS : champ absent)
  const heute = chiffresC1217An() ? heuteBerlin() || heuteIso() : heuteIso();   // C8 17.12 C7 (hotfix:chiffres_c_1217) : « heute » à Berlin ; AUS : l'heure de l'appareil
  if (ohneFakezahlenAn()) { if (app.ohneFakezahlen !== true) { app.ohneFakezahlen = true; neuMalen(); } } else if (app.ohneFakezahlen) delete app.ohneFakezahlen;   const vorab = schnellAn() && !(laden && (laden.voll || laden.filPorten)) ? vorabStarten(vorabLesungen(app, profil)) : null; let quellen = null; try { quellen = await laden({ profil, heute }); } catch { quellen = null; }   // HOTFIX 19.12. fix:planspiel_keine_fakezahlen_1219 : la clé AVANT les lectures (la ville est déjà peinte) ; AUS : rien
  const q = quellenNachSicht(quellen || {});   /* concept:v2_baustelle_rechte_1222 (AUS, ou compte sans restriction : le même objet) */
  // PLANSPIEL A3 17.12. (clé planspiel:autopilot_netz_1217, AUS : rien n'est lu) : les niveaux de l'Autopilot, Leitung seulement
  const teil = q._teil instanceof Set ? q._teil : null; if (teil) delete q._teil;   // JUMEAU LIVE 1218 · E2 : relecture ciblée (AUS : jamais posé)
  if (autopilotNetzAn(q.karte) && rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) && (!teil || teil.has("autopilotStufen"))) { try { const s = await tor("autopilot_stufen_lesen", {}, (n, a) => vorabNehmen(vorab, "autopilot", () => torDirekt(n, a))); q.autopilotStufen = s && !s.fehler ? s : null; } catch { q.autopilotStufen = null; } }   if (lesbarAn() && rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG)) q.einstellenStamm = teil && !teil.has("einstellenStamm") ? (app._q && app._q.einstellenStamm) || null : teil && q.einstellenStamm ? q.einstellenStamm : await stammHalten("einstellenStamm", () => vorabNehmen(vorab, "einstellenStamm", lesbarStammLesen));   // ROUGES 19.12 (fix:planspiel_einstellen_lesbar_1219, AUS : rien n'est lu)
  // PLANSPIEL A5 17.12. (clé planspiel:spiegel_1217, AUS : rien n'est posé) : envois de signaux (Verlauf du Netz, déjà lu) et
  //  file du Kompass (état unique déjà tenu, zustandStand) en lecture seule, Leitung seulement — aucune lecture neuve ; relu à
  //  chaque accès (la file change sans que la ville relise) → les ponts et la fiche d'un signal ou d'un pont
  if (spiegelAn(q.karte)) {
    const sp = () => (rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) ? spiegelAus({ stand: zustandStand(), verlauf: (app._q || q).netzVerlauf || null, jetzt: Date.now() }) : null);
    Object.defineProperty(app, "bruecken", { configurable: true, enumerable: true, get: () => { try { return brueckenAus(sp()); } catch { return null; } } });
    app.spiegelZeilen = (id) => { try { return spiegelZeilen(id, sp()); } catch { return null; } };
  }
  // JUMEAU LIVE 1218 · E3 (planspiel:seit_blick_1218) : le Verlauf, par la porte de l'app tabelleLesen, depuis la dernière heure lue — à
  // l'ouverture, à chaque relecture complète et à chaque réveil du pouls (« fil » dans _teil) ; AUS : rien n'est lu, q.fil n'existe pas ;
  // qui : le droit verlauf.alle_lesen (fix:rollen_recht_1219 ; AUS : le bureau, PLANSPIEL_PROFILE, à l'octet)
  if (seitBlickAn() && rechtOderListe1219("verlauf.alle_lesen", profil, PLANSPIEL_PROFILE) && (!teil || teil.has("fil"))) { if (laden && laden.filPorten) app._filPorten = laden.filPorten;   /* les portes de la scène de banc ; l'app : celles de seitHost */ try { const { seitLesen } = await import("./seitHost.jsx"); q.fil = await vorabNehmen(vorab, "fil", () => seitLesen(app, profil)); } catch { q.fil = { verlauf: null }; } }
  const lesen = alleLesen(q, { profil, heute });
  const rechte = rechteAus(q, profil);
  const w = werteAus({ soll: q.soll, regler: q.regler, selbst: q.selbst });
  app.werte = Object.keys(w).length ? w : null;
  app.meineSchritte = schritteAusLesen(lesen.ablaeufe, q.meinZwilling);
  // HOTFIX 16.12 : les vrais projets de la semaine (au plus 3) à la place des chantiers inventés ; null = pas lu
  try { app.projekte = projekteDerWoche(q.leitstand || null, heute); } catch { app.projekte = null; }
  // BAUSTELLEN 1218 (planspiel:baustellen_1218) : toutes les Baustellen réelles, KW par KW, sans aucun nom de personne ; le carnet
  // des Stammdaten (noms seulement) est relu à chaque lecture complète, gardé lors d'une relecture ciblée. AUS : rien n'est lu, aucun champ.
  if (baustellenAn()) {
    if (!teil || !Object.prototype.hasOwnProperty.call(q, "baustellenNamen")) { q.baustellenNamen = namenNachSicht(await stammHalten("baustellenNamen", () => vorabNehmen(vorab, "baustellenNamen", baustellenNamenLesen))); q.baustellenNamenAm = new Date().toISOString(); }
    try {
      const v = ketteAus(q.leitstand || null, heute);
      app.baustellen = lesenBaustellen({ baustellen: baustellenQuellen({ leitstand: q.leitstand || null, namenBuch: q.baustellenNamen, standard: v && v.fenster ? v.fenster.montag : null, gelesenAm: lesezeit(q.leitstand), namen: namenNachRecht(profil, { an: namenSchalterAn }) ?? PLANSPIEL_PROFILE.includes(profil) /* le bureau voit les noms (le Chef, 18.12. 19:23) */ }) }, { profil, heute });
      app.baustellen.adressbuchAm = Array.isArray(q.baustellenNamen) ? q.baustellenNamenAm || null : null;
    } catch { app.baustellen = null; }
  }
  app.lesen = lesen;
  if (app._seit && seitBlickAn()) { try { const { seitZeigen } = await import("./seitHost.jsx"); seitZeigen(app); } catch { /* ville pas prête : la lecture suivante montera le journal */ } }   // E3 : le journal dans l'en-tête de la ville
  // O7 : un chunk à part (fiche.js + son relevé, ≈ 140 ko gz), attendu à l'ouverture de l'onglet. KORREKTUR 16.12 (lot 3) : le
  // chargement « à la demande » du lot 1 est retiré — tant que la fiche n'était pas là, la ville retombait sur le nom de la
  // maquette (« Sakra vor Ort », « Übungswelt » : banc planspiel-1215-sicherheit rouge). La fiche est là avant le premier clic.
  let lesenFiche = null, ficheVorwaermen = null; try { ({ lesenFiche, ficheVorwaermen } = await import("../lesen/fiche.js")); } catch { lesenFiche = null; } ficheSaeubernPlanen(ficheVorwaermen);
  app.fiche = ficheLeser(lesenFiche, q, { profil, heute });
  app.rechte = rechte;
  // FIDÉLITÉ 16.12 : la relecture des dossiers en cours (la même lecture, ablaufRepository.liste) toutes les 60 s, seulement
  // quand la ville est à l'écran et l'onglet visible ; elle s'arrête d'elle-même quand la ville n'existe plus. Aucun canal neuf.
  app._q = q; app._profil = profil; app._heute = heute; quellenHaltenAnlegen(app, { profil, laden, nachladen: appDatenLaden });
  if (!app._relesen && typeof window !== "undefined") {
    const tick = async () => {
      if (!document.querySelector(".ps1215")) { app._relesen = null; return; }
      app._relesen = setTimeout(tick, 60000);
      if (document.hidden || !document.querySelector(".ps1215 .pl-svg")) return;
      const puls = jumeauLiveAn() ? window.PL_PULS || null : null; if (puls && puls.lebt()) { puls.zeigen(); return; }   // JUMEAU LIVE 1218 · E2 : canal vivant = les sonnettes suffisent ; sinon ce battement est le filet (AUS : null)
      try { const d = await LESER.dossiers({ profil: app._profil, heute: app._heute }); if (d && !d.fehler) { app._q = { ...app._q, dossiers: d }; const l = alleLesen(app._q, { profil: app._profil, heute: app._heute }); if (app.zeit && app.zeit.jetzt === false && app._jetzt) app._jetzt.lesen = l; else app.lesen = l; neuMalen();   /* ZEIT 1218 : hors « Jetzt », la lecture fraîche attend dans « Jetzt » (AUS : app.zeit absent) */ if (puls) puls.gelesen(); } } catch { /* lecture tombée : rien ne bouge */ }
      if (app._seit && seitBlickAn()) { try { const { seitLesen, seitZeigen } = await import("./seitHost.jsx"); app._q = { ...app._q, fil: await seitLesen(app, app._profil) }; const l = alleLesen(app._q, { profil: app._profil, heute: app._heute }); if (app.zeit && app.zeit.jetzt === false && app._jetzt) app._jetzt.lesen = l; else app.lesen = l; seitZeigen(app); } catch { /* lecture tombée : la dernière image reste */ } }   // E3 : le filet de 60 s relit aussi le Verlauf
    };
    app._relesen = setTimeout(tick, 60000);
  }
  const nachher = () => appDatenLaden(app, profil, (laden && laden.voll) || laden).then(neuMalen);   // JUMEAU LIVE 1218 · E2 : après une relecture ciblée, « Ja » relit toujours TOUT (AUS : laden.voll n'existe pas)
  if (jumeauLiveAn()) {   // JUMEAU LIVE 1218 · E2 (planspiel:jumeau_live_1218) : la relecture ciblée que le pouls demande ; AUS : rien
    const voll = (laden && laden.voll) || laden;
    app.pulsRelesen = pulsRelesenBauen({ app, leser: LESER, voll: nachher, teil: (qq) => appDatenLaden(app, profil, Object.assign(async () => qq, { voll })).then(neuMalen), fil: seitBlickAn() && rechtOderListe1219("verlauf.alle_lesen", profil, PLANSPIEL_PROFILE) });
    try { if (typeof window !== "undefined" && window.PL_PULS) window.PL_PULS.gelesen(); } catch { /* pouls arrêté */ }
  }
  app.einstellen = einstellenBauen({ profil, quellen: q, rechte, nachher });
  // O5 : la ville pose un conteneur dans l'onglet « Einstellen » d'une fiche ; l'hôte y monte <Einstellen/> (un seul à la fois)
  const d = q.leitstand || null;
  const porten = {
    quellen: { soll: { soll: q.soll && Array.isArray(q.soll.soll) ? q.soll.soll : [], historie: d && d.historie && Array.isArray(d.historie.zeilen) ? d.historie.zeilen : [], gemessen: null },
      selbst: { lesen: q.selbst || null }, fristen: { fristen: q.regler && Array.isArray(q.regler.fristen) ? q.regler.fristen : [] },
      vertretung: { matrix: q.regler && Array.isArray(q.regler.matrix) ? q.regler.matrix : [] }, netz: { verlauf: q.netzVerlauf || null },
      // REPRISE 16.12. : la lecture zwilling_autonomie_lesen, toujours la DERNIÈRE (après un « Ja », nachher relit tout)
      get autonomie() { return (app._q && app._q.autonomie) || null; } },
    eingabeAus: (k, v) => eingabeAus(k, v, app._q || q), get einstellenStamm() { return (app._q || q).einstellenStamm || null; },
    // la valeur d'aujourd'hui : relue à chaque rendu (après « Ja », la Stufe lue de nouveau s'affiche)
    wert: (k) => { const lw = lesbarWert(k, (app._q || q).einstellenStamm); if (lw !== undefined) return lw; const a = autonomieWert(k, app._q && app._q.autonomie); if (a !== undefined) return a; const s = sollGestenAn(q.karte) ? sollGestenWert(k, app._q || q) : undefined; if (s !== undefined) return s; const a3 = autopilotNetzAn(q.karte) ? a3Wert(k, { stufen: (app._q || q).autopilotStufen, verlauf: (app._q || q).netzVerlauf }) : undefined; if (a3 !== undefined) return a3; return app.werte && Object.prototype.hasOwnProperty.call(app.werte, k) ? app.werte[k] : undefined; },
    nachher,
  };
  // REPRISE 16.12. (Chefin) : sur la fiche d'un signal (« sig.<regel> ») ou d'une ligne du catalogue (« kat.<id> »), la ligne
  // « Wie selbstständig bei diesem Signal » (geste autonomie). Les autres éléments : rien de plus.
  app.einstellenZusatz = (id, o = {}) => {
    let z; try { z = einstellenZusatz(id, { lesen: app.lesen, autonomie: app._q && app._q.autonomie, lohn: !!(o && o.lohn) }); } catch { return []; }
    // PLANSPIEL A3 17.12. (clé planspiel:autopilot_netz_1217, AUS : rien) : « Netz-Stufe bei diesem Signal » sur la fiche sig.*
    if (autopilotNetzAn(q.karte) && !(o && o.lohn)) { try { const n = netzZusatz(id, { verlauf: (app._q || q).netzVerlauf, an: true }); if (n.length) z = [...z, ...n]; } catch { /* rien de plus */ } }
    return z;
  };
  app.einstellenMontieren = (el, element) => {
    try { if (app._o5 && !o5Erhalten(app, el, element)) { app._o5.unmount(); app._o5 = null; } } catch { app._o5 = null; }   // ROUGES 19.12 : même élément → même racine (clé AUS : unmount comme avant)
    if (!el) return;
    if (app.zeit && app.zeit.jetzt === false) return;   // ZEIT 1218 : hors « Jetzt », aucun geste monté — la ville dit « Nur lesen » (p4-blatt.js) (AUS : app.zeit absent)
    let zusatz = app.einstellenZusatz(element && element.id, { lohn: element && element.lohn });
    // PLANSPIEL A2 17.12. (clé planspiel:soll_gesten_1217, AUS : []) : bestätigen / zurück / alle sur les Bahnhöfe
    try { const s = sollZusatz(element, app._q || q, { an: sollGestenAn(q.karte) }); if (s.length) zusatz = [...zusatz, ...s]; } catch { /* rien de plus */ }
    // PLANSPIEL A3 17.12. (clé planspiel:autopilot_netz_1217, AUS : []) : « Autopilot · <Domaine> · Stufe »
    try { const a = autopilotZusatz(element, { stufen: (app._q || q).autopilotStufen, an: autopilotNetzAn(q.karte) }); if (a.length) zusatz = [...zusatz, ...a]; } catch { /* rien de plus */ }
    const el2 = lesbarElement(zusatz.length ? { ...element, einstellungen: [...((element && element.einstellungen) || []), ...zusatz] } : element, (app._q || q).einstellenStamm);
    try { if (!app._o5) app._o5 = createRoot(el); o5Gemerkt(app, el, element); app._o5.render(<Einstellen element={el2} profil={profil} rechte={rechte} porten={porten} />); } catch (e) { console.error(e); }
  };
  // INTÉRIEURS 1218 (planspiel:innen_ansicht_1218, AUS : rien n'est lu ni posé) : un clic sur un élément de la ville → son univers.
  // Une lecture de plus, le carnet des Stammdaten (noms des Baustellen, [{ id, name }] des Mitarbeiter ; la même que la ville),
  // gardée lors d'une relecture ciblée ; les autres sources sont celles déjà lues (q). Une couche ouverte se relit (E2).
  if (innenMotorAn()) {
    if (!teil || !Object.prototype.hasOwnProperty.call(q, "innenStamm")) q.innenStamm = innenStammNachSicht(await stammHalten("innenStamm", () => vorabNehmen(vorab, "innenStamm", innenStammdatenLesen)));
    const st = q.innenStamm || {};
    app._innenQ = innenQuellen(q, { stammdatenMitarbeiter: st.mitarbeiter || null, baustellenNamen: st.carnet || null });
    app._innenMinute = Math.floor(Date.now() / 60000);   // MONTAGES · QUELLEN : la minute de cette lecture, celle des tampons (jamais inventée)
    app.innen = innenMotorBauen({ app, profil, heute, ansichtLaden: innenAnsichtLaden });
    if (app._innenSchicht) app.innen.neu();
  }  if (listeAn(schalterAn) && typeof document !== "undefined") { const s = document.querySelector(".ps1215"); if (app._liste && !app._liste.el.isConnected) { app._liste.abbauen(); app._liste = null; } if (s && s.parentNode && !app._liste) import("../liste/schicht.js").then((m) => { if (!app._liste && s.isConnected) app._liste = m.listeSchichtSetzen(s.parentNode, { profil, stadt: s }); }, () => {}); }   // H6 LISTE 1218 (planspiel:liste_1218, AUS : rien n'est chargé ni posé) : la bascule Karte | Liste devant la ville ; un onglet refermé démonte l'ancienne couche
  // ZEIT 1218 (planspiel:zeit_1218, avec zwilling:q6_konzept_1213 ; AUS : rien n'est chargé ni posé) : le Zeitregler du Leitstand
  // pour toute la ville — « Jetzt » = ce qui vient d'être lu ; une autre semaine = les mêmes lecteurs, la chaîne par la fonction du
  // Leitstand pour cette semaine, en lecture seule (host/zeit.js, host/zeitHost.jsx). La semaine choisie reste d'une lecture à l'autre.
  if (zeitAn()) { try { const { zeitBauen } = await import("./zeitHost.jsx"); zeitBauen(app, { profil, heute, lesenFiche }); } catch (e) { console.error(e); } }
  return app;
}
