// ============================================================
//  06.09.2026 (nuit) · S03 — KONF2 · « 0 LIGNE .vlf-e, QUATRE PASSAGES DE SUITE ».
//
//  D'OÙ VIENT CE BANC. La confirmation KONF2 de S03 est revenue ROUGE avec
//  deux lignes non lues et un geste qui, lui, avait parfaitement fonctionné :
//  « le champ affiche la nouvelle valeur a chaque lauf (4/4) ». Le mesureur a
//  cherché la ligne de Verlauf par la recherche texte sur la nouvelle heure et
//  n'a rien trouvé ; il a lu le code et nommé la précondition (`meldeAenderung`
//  sort quand personne n'a confirmé). C'était exact — et incomplet.
//
//  CE QUE LA SONDE A JOUÉ, ET CE QUE LE CODE EN FAISAIT. La sonde tape
//  `page.keyboard.type("14:00-22:00", {delay:35})` après un Ctrl+A : ONZE
//  événements `input`. Le champ est un `StabilesFeld` branché en `onChange` —
//  il rappelle `setDay` à chaque caractère. `setDay` lisait la valeur d'avant
//  dans le magasin, qui portait déjà le caractère précédent, et appelait
//  `meldeAenderung({alt, neu})` dès le premier : `alt` = « 06:00-16:00 »,
//  `neu` = « 1 ». La dédup de session fermait ensuite la porte pour de bon.
//  Autrement dit : même avec le sol complet — un Einsatz confirmé sur ce jour —
//  la cloche promise par S03 aurait annoncé « Uhrzeit: 06:00-16:00 → 1 » et le
//  Verlauf aurait écrit `nachher: "1"`. La recherche du mesureur sur
//  « 14:00-22:00 » n'aurait toujours rendu AUCUNE ligne.
//
//  DEUX DÉFAUTS, DONC, ET CE BANC LES JOUE TOUS LES DEUX :
//   ① le journal mourait avec la cloche (`if(!betroffen.length)return;` et la
//      dédup 1×/session tenaient AUSSI le `logEreignis`) ;
//   ② la valeur d'avant était celle de la lettre précédente, pas celle d'avant
//      la frappe.
//
//  CE BANC NE JOUE PAS UN GESTE QUE PERSONNE NE FAIT (leçon S18) : il tape
//  caractère par caractère, comme la sonde et comme une main, et il compte ce
//  que la cloche et le journal reçoivent — une fois, avec les DEUX valeurs
//  entières.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { zeitAenderungsFakt, zeitWaechter, schichtAenderungsPlan, ZEIT_FELDER }
  from "../schichtZeit.js";
import { schichtAenderungNotif } from "../../notifications/ereignisse.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HIER, "../../..");
const APP = fs.readFileSync(path.join(SRC, "legacy", "App.jsx"), "utf8");

const ALT = "06:00-16:00";
const NEU = "13:00-23:00";

/** LE CHAMP, TEL QU'IL EST BRANCHÉ. `StabilesFeld` émet `onChange` à chaque
 *  frappe ; `setDay` écrit la semaine à chaque frappe ; la sonde fait Ctrl+A
 *  puis tape. Le magasin du plan est une simple variable — ce qu'on compte
 *  ici, ce n'est pas ce que le plan retient (il retient bien, mesuré 4/4),
 *  c'est ce que la CLOCHE et le JOURNAL reçoivent. */
function tippen({ start = ALT, text = NEU, schluessel = "KW37:0:0:uhrzeit", wache }) {
  const w = wache || zeitWaechter();
  let imPlan = start;
  const proFrappe = [];                     // ce que l'ancienne porte aurait annoncé
  w.fokus(schluessel, imPlan);              // ① la main entre
  [...text].forEach((c, i) => {             // ② Ctrl+A : la 1re frappe remplace tout
    const alt = imPlan;
    imPlan = i === 0 ? c : imPlan + c;
    proFrappe.push({ alt, neu: imPlan });   // l'appel que faisait `setDay`
  });
  const fakt = w.blur(schluessel, imPlan, "uhrzeit"); // ③ Tab : la main sort
  return { fakt, imPlan, proFrappe };
}

describe("S03 KONF2 ① — la valeur d'avant est celle d'avant la frappe", () => {
  it("un mot tapé lettre par lettre ne fait QU'UN fait, entier des deux côtés", () => {
    const { fakt, imPlan, proFrappe } = tippen({});
    expect(imPlan).toBe(NEU);                       // le plan a bien tout pris
    expect(proFrappe).toHaveLength(NEU.length);     // onze passages de `setDay`
    expect(fakt).toEqual({ feld: "uhrzeit", alt: ALT, neu: NEU });
  });

  it("LE DÉFAUT MESURÉ : la porte d'avant annonçait « 06:00-16:00 → 1 »", () => {
    const { proFrappe, fakt } = tippen({});
    // Ce que l'ancien code envoyait à la cloche : le PREMIER appel, puis plus
    // rien (dédup). La sonde cherchait « 14:00-22:00 » dans le Verlauf ; elle
    // aurait trouvé « 1 » — c'est-à-dire rien.
    const ersterAnruf = proFrappe[0];
    expect(ersterAnruf).toEqual({ alt: ALT, neu: NEU[0] });
    expect(ersterAnruf.neu).not.toBe(NEU);
    // Et le texte que l'homme aurait lu dans sa cloche :
    const alteGlocke = schichtAenderungNotif("ma-1", "BS-KETTE-NORD", {},
      { feld: "uhrzeit", ...ersterAnruf });
    expect(alteGlocke.text).toContain(`${ALT} → ${NEU[0]}`);
    expect(alteGlocke.text).not.toContain(NEU);
    // Ce que la porte réparée envoie, à partir du même geste :
    const neueGlocke = schichtAenderungNotif("ma-1", "BS-KETTE-NORD", {}, fakt);
    expect(neueGlocke.text).toContain(`${ALT} → ${NEU}`);
    expect(neueGlocke.text).not.toContain("Zeit/Ort/Datum");
  });

  it("retaper la MÊME heure n'est pas un acte — rien à sonner, rien à écrire", () => {
    const { fakt } = tippen({ start: NEU, text: NEU });
    expect(fakt).toBeNull();
  });

  it("effacer l'heure EST un acte (une Schicht sans heure compte 0 h à la paie)", () => {
    const w = zeitWaechter();
    w.fokus("KW37:0:0:uhrzeit", ALT);
    expect(w.blur("KW37:0:0:uhrzeit", "", "uhrzeit"))
      .toEqual({ feld: "uhrzeit", alt: ALT, neu: "" });
  });

  it("un blur sans focus, un second blur, un autre jour : rien d'inventé", () => {
    const w = zeitWaechter();
    expect(w.blur("KW37:0:1:uhrzeit", NEU, "uhrzeit")).toBeNull();   // ① jamais entré
    w.fokus("KW37:0:1:uhrzeit", ALT);
    expect(w.blur("KW37:0:2:uhrzeit", NEU, "uhrzeit")).toBeNull();   // ② autre jour
    expect(w.offen).toBe(1);                                        // sa mémoire tient
    expect(w.blur("KW37:0:1:uhrzeit", NEU, "uhrzeit"))
      .toEqual({ feld: "uhrzeit", alt: ALT, neu: NEU });
    expect(w.blur("KW37:0:1:uhrzeit", "07:00-15:00", "uhrzeit")).toBeNull(); // ③ dépensée
  });

  it("sans nom de champ, aucun fait — « Zeit/Ort/Datum » ne s'invente pas", () => {
    expect(zeitAenderungsFakt({ alt: ALT, neu: NEU })).toBeNull();
    expect(ZEIT_FELDER).toEqual(["uhrzeit", "tp"]);
  });
});

describe("S03 KONF2 ② — le journal ne meurt plus avec la cloche", () => {
  const fakt = { feld: "uhrzeit", alt: ALT, neu: NEU };

  it("PERSONNE N'A CONFIRMÉ : pas de cloche, MAIS une ligne de Verlauf", () => {
    // C'est exactement le sol du passage KONF2 : « 0 ligne .vlf-e », parce que
    // `betroffen` était vide. n°158 / décision 38 : l'acte laisse sa trace.
    expect(schichtAenderungsPlan({ fakt, bestaetigte: 0, schonGeglockt: false }))
      .toEqual({ glocke: false, verlauf: true });
  });

  it("QUATRE CONFIRMÉS : cloche ET ligne (le cas du cahier)", () => {
    expect(schichtAenderungsPlan({ fakt, bestaetigte: 4, schonGeglockt: false }))
      .toEqual({ glocke: true, verlauf: true });
  });

  it("DEUXIÈME correction du même jour : la cloche se tait, le journal écrit", () => {
    // La dédup 1×/Schicht/session (Wortlaut 18.07) décide À QUI ON SONNE ;
    // elle n'a jamais eu vocation à effacer la deuxième correction du journal —
    // c'est justement l'enchaînement des corrections qu'on relit après coup.
    // R34 · B5 (Inhaber, 27.10) — SAUF pour l'heure seule : elle ne se re-signe
    // plus (ordre du 22.10) et chaque changement a SA cloche d'information,
    // dédupliquée par son identifiant (Schicht + nouvelle heure), pas par la
    // session. Le Treffpunkt garde la règle d'avant.
    expect(schichtAenderungsPlan({ fakt, bestaetigte: 4, schonGeglockt: true }))
      .toEqual({ glocke: fakt.feld === "uhrzeit", verlauf: true });
    expect(schichtAenderungsPlan({ fakt: { ...fakt, feld: "tp" }, bestaetigte: 4, schonGeglockt: true }))
      .toEqual({ glocke: false, verlauf: true });
    expect(schichtAenderungsPlan({ fakt, bestaetigte: 0, schonGeglockt: true }))
      .toEqual({ glocke: false, verlauf: true });
  });

  it("l'appelant qui ne sait PAS ce qui a bougé garde le comportement d'avant", () => {
    // `setTitle` (renommage d'une Baustelle) appelle sans fait, à chaque
    // frappe et pour les sept jours : il doit rester exactement où il était,
    // sinon un baptême de vingt lettres écrit cent quarante lignes.
    expect(schichtAenderungsPlan({ fakt: null, bestaetigte: 0, schonGeglockt: false }))
      .toEqual({ glocke: false, verlauf: false });
    expect(schichtAenderungsPlan({ fakt: null, bestaetigte: 3, schonGeglockt: false }))
      .toEqual({ glocke: true, verlauf: true });
    expect(schichtAenderungsPlan({ fakt: null, bestaetigte: 3, schonGeglockt: true }))
      .toEqual({ glocke: false, verlauf: false });
  });
});

describe("S03 KONF2 ③ — le branchement de l'écran", () => {
  it("le champ Uhrzeit et le champ Treffpunkt ont leurs deux bouts", () => {
    expect(APP).toMatch(/onFocus=\{e=>zeitFokus\(bi,d,"uhrzeit",e\)\}/);
    expect(APP).toMatch(/onBlur=\{\(\)=>zeitSitzt\(bi,d,"uhrzeit"\)\}/);
    expect(APP).toMatch(/onFocus=\{e=>zeitFokus\(bi,d,"tp",e\)\}/);
    expect(APP).toMatch(/onBlur=\{\(\)=>zeitSitzt\(bi,d,"tp"\)\}/);
  });

  it("plus une seule cloche d'heure partie d'un `onChange`", () => {
    // La signature du défaut ② : `setDay` (branché onChange) appelait
    // `meldeAenderung` avec la valeur en cours de frappe.
    expect(APP).not.toMatch(/meldeAenderung\(bi,d,\{feld:f,alt:altWert/);
    expect(APP).not.toMatch(/\baltWert\b\s*=/);
  });

  it("la porte lit la décision du module, elle ne la refait pas", () => {
    expect(APP).toContain("schichtAenderungsPlan({fakt:aenderung,bestaetigte:betroffen.length");
    // Le `return` sec qui tenait le journal en otage n'existe plus.
    expect(APP).not.toMatch(/if\(!betroffen\.length\)return;\s*\n\s*aendNotifiziert/);
  });
});
