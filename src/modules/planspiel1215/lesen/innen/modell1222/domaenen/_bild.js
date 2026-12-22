// C2-PS-INNEN-W3 · 22.12.2026 — LE PASSAGE d'un modèle à pièces (achse.stufen[].raum, tuer, ausgang, inhalte) au dessin du socle (../_vertrag.js,
// ../bild/). PUR et générique : tout domaine qui rend cette forme s'en sert tel quel. Rien n'est ajouté : les mêmes objets, les mots du dessin.
import { zahlWort } from "../_vertrag.js";
import { kwGrenzen } from "../../kw.js";
import { isoTag } from "../../_innen.js";

/** Le meuble de mes pièces → celui que le dessin sait poser. */
const MOEBEL = Object.freeze({ schreibtisch: "buero", besprechung: "bank", postfach: "telefon", tresor: "akten", pult: "buero", regal: "regal", schalter: "schalter", tafel: "tafel" });
const WEG = Object.freeze({ ok: "ja", offen: "offen", blockiert: "nein", ohne: "ng" });
const WEG_WORT = Object.freeze({ ok: "erledigt", offen: "fehlt noch", blockiert: "gesperrt", ohne: "nicht gelesen" });
/** L'univers propre d'un objet lié : la Baustelle d'abord, sinon la personne (les deux adresses que la ville sait ouvrir). */
const innenVon = (links) => { const b = links.find((l) => /^baustelle:/.test(l)), p = links.find((l) => /^mitarbeiter:/.test(l)); return b ? { ziel: b, titel: "Baustelle von innen" } : p ? { ziel: p, titel: "Person von innen" } : null; };

/** « 3 von 12 Einträgen kommen nicht weiter ». Sans rien de lu : la source le dit, jamais « nichts ». */
export function antwortVon(m) {
  const O = m.objekte, n = (z) => O.filter((o) => o.zustand === z).length, b = n("blockiert"), of = n("offen"), ohne = n("ohne"), ein = (x) => (x === 1 ? "1 Eintrag" : `${x} Einträge`);
  if (!O.length) return m.nichtGelesen.length ? "Hier ist noch nicht alles gelesen" : "Gerade wartet hier nichts";
  if (b) return `${b} von ${O.length} ${O.length === 1 ? "Eintrag" : "Einträgen"} ${b === 1 ? "kommt" : "kommen"} nicht weiter`;
  return of ? `${ein(of)} noch offen, nichts ist gesperrt` : ohne ? `${ein(ohne)} ohne gelesenen Stand` : `Alles in Ordnung, ${ein(O.length)}`;
}

/** Le modèle du dessin. */
export function bildModell(m, { kw = null, heute = null } = {}) {
  const inhalte = Array.isArray(m.inhalte) ? m.inhalte : [];
  const g = kwGrenzen(isoTag(kw) || kw) || kwGrenzen(isoTag(heute));   // l'hôte passe la KW, son lundi, ou seulement le jour
  return {
    frage: m.frage, antwort: antwortVon(m), kw: g ? g.kw : null, nichtGelesen: m.nichtGelesen,
    achse: { art: m.achse.art, stufen: m.achse.stufen.map((s) => {
      const n = inhalte.filter((x) => x.stufe === s.id).length;
      return { id: s.id, name: s.raum ? s.raum.name : s.name, moebel: s.raum ? MOEBEL[s.raum.moebel] || "buero" : undefined, leer: "hier wartet nichts",
        text: [`${s.name}.`, n > 0 && `Dazu ${n === 1 ? "1 bisherige Angabe" : `${n} bisherige Angaben`} zu diesem Ort.`].filter(Boolean).join(" ") };
    }) },
    objekte: m.objekte.map((o) => {
      const teile = String(o.grund || "").split(" · ").filter(Boolean), tuer = o.tuer && o.tuer.name;
      return { ...o, innen: innenVon(o.links), kurz: teile[0] || null, unter: [zahlWort(1, o.art).slice(2), o.frist && `bis ${o.frist}`].filter(Boolean).join(", "),
        punkte: o.zustand === "ok" || !teile.length ? [] : [{ id: "grund", titel: teile[0], ursache: [...teile.slice(1), tuer && `Steht vor: ${tuer}`].filter(Boolean).join(". ") || null, zustaendig: o.verantwortlich, frist: o.frist, stunden: o.stunden, schwere: o.zustand }],
        // une pièce reçue a un vrai chemin, étape après étape ; ailleurs, les conditions restent des conditions
        weg: /^beleg:/.test(o.id) && o.bedingungen.length > 1 ? o.bedingungen.map((b) => ({ name: b.name, text: WEG_WORT[b.zustand], zustand: WEG[b.zustand] })) : null };
    }),
  };
}

/** Le voisin de sortie, dans l'adresse de la ville. */
export const ausgangOrt = (a) => (a && a.name ? { titel: a.name, ziel: /^profil\//.test(a.domaene) ? a.domaene.replace("/", ":") : `innen:${a.domaene}` } : null);
