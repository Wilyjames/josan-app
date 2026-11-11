// ROUGE VOULU : la Lohnbuchhaltung qui accorde un Urlaub dans un mois clos (ou illisible, hors ligne) reçoit la boîte « Monat abgeschlossen — Korrektur mit Grund » ; elle tape un motif, « Korrigieren »… et le refus revient (« dieses Profil darf eine abgeschlossene Schicht nicht ändern ») : un motif demandé pour rien — à verdir par la correction dans src/legacy/App.jsx:13408 (setStatus, bloc catch de abwesenheitMonatsWache)
// ============================================================
//  PARCOURS 055 · Lohnbuchhaltung · /antr › Urlaub « Genehmigen » › « Ja,
//  genehmigen », réseau coupé (le magasin du Monatsabschluss illisible vaut
//  « clos », décision H3 du 06.11 — voulu).
//  JOUÉ À L'ÉCRAN : boîte « Monat abgeschlossen — Korrektur mit Grund »,
//  texte « … nicht lesbar — wie geschlossen behandelt: dieses Profil darf
//  eine abgeschlossene Schicht nicht ändern · … nicht lesbar — wie
//  geschlossen behandelt: Grund ist Pflicht … », champ « Grund der
//  Korrektur * ». Motif saisi → « Korrigieren » → toast : « … dieses Profil
//  darf eine abgeschlossene Schicht nicht ändern ». Aucune issue ; le motif
//  tapé est perdu. Même boîte pour un mois réellement clos (octobre simulé).
//  CAUSE : App.jsx:13408 — `if(!clean(grund)){ frage({eingabe:{pflicht}}) }`
//  demande un motif dès que la garde refuse, sans regarder si le PROFIL est
//  refusé (`korrekturPruefen`, durchfuehrung/abschluss.js:113 : seul
//  `sonder.schicht_nachbearbeiten` — standard einsatzleiter/master/chefin/
//  teamleiter — corrige un mois clos ; la paie n'y est pas).
//  CORRECTION PROPOSÉE (même ligne, remplacement dans la ligne) :
//    catch(e){if(!clean(grund)&&korrekturPruefen({rolle:drole,grund:"x"}).erlaubt){…frage…}
//    toast(tt(e.message),"err");return;}
//  (korrekturPruefen n'est pas encore importé dans App.jsx : l'ajouter à
//  l'import de la ligne 403 sans nouvelle ligne.) Le toast seul dit alors
//  le refus, sans faire taper un motif inutile.
//  Ce banc EXÉCUTE le bloc catch tel qu'il est livré.
// ============================================================
import { describe, it, expect } from "vitest";
import { quelle, ausschnitt, auswerten } from "./p055-_quelle.js";
import { korrekturPruefen } from "../../modules/durchfuehrung/abschluss.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";
import { clean } from "../../lib/format.js";

const APP = quelle("legacy/App.jsx");
// Le bloc `catch(e){…}` qui entoure la boîte « Monat abgeschlossen — Korrektur mit Grund ».
const BOX = APP.indexOf('titel:tt("Monat abgeschlossen — Korrektur mit Grund")');
const roh = ausschnitt(APP.slice(APP.lastIndexOf("catch(e){", BOX)), "catch(e){", 'toast(tt(e.message),"err");return;}');
const code = "async(e)=>" + roh.slice("catch(e)".length);

/** Le refus que la garde lève pour ce profil, dans un mois clos, sans motif. */
const refus = (drole) => new Error(korrekturPruefen({ rolle: drole, grund: "", schichtDatum: "2026-10-28",
  monatsabschlussBis: "2026-10-31" }).fehler.join(" · "));

function spielen(drole) {
  const fragen = []; const toasts = []; const status = [];
  const fn = auswerten(code, {
    clean, tt: (s) => s, grund: "", id: "u-1", status: "genehmigt", drole, korrekturPruefen, rechtOderStandard,
    frage: async (o) => { fragen.push(o); return { ok: true, text: "Netz weg, trotzdem" }; },
    setStatus: async (...a) => { status.push(a); },
    toast: (t, art) => toasts.push([t, art]),
  });
  return { fragen, toasts, status, lauf: fn(refus(drole)) };
}

describe("parcours 055 · F3 — pas de motif demandé à un profil que le mois clos refuse", () => {
  it("témoin : l'Einsatzleitung (qui corrige un mois clos) reçoit la boîte du motif", async () => {
    const s = spielen("einsatzleiter"); await s.lauf;
    expect(s.fragen).toHaveLength(1);
    expect(s.fragen[0].eingabe.pflicht).toBe(true);
    expect(s.status).toEqual([["u-1", "genehmigt", "Netz weg, trotzdem"]]);
  });

  it("la Lohnbuchhaltung : pas de boîte « Korrektur mit Grund », le refus est dit tout de suite", async () => {
    expect(korrekturPruefen({ rolle: "lohn", grund: "x" }).erlaubt).toBe(false);   // témoin du droit livré
    const s = spielen("lohn"); await s.lauf;
    expect(s.fragen).toHaveLength(0);   // ROUGE : la boîte s'ouvre et réclame un motif inutile
    expect(s.status).toHaveLength(0);
    expect(s.toasts).toHaveLength(1);
  });
});
