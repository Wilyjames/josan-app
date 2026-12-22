// ============================================================
//  PLAN 1222 · HAND — L'OBJET D'UN BÂTIMENT (modell1222) → l'objet de la main. PUR.
//  innenObjekte(F, { kw, fenster }) → [{ schluessel, name, neben, objekt }] : un seul objet, ou, pour une Schicht, UNE ligne par place
//  (l'app écrit case par case). Le domaine peut dire lui-même son objet : F.hand = { typ, id, … }.
//  Un id que l'app ne connaît pas (Kennzeichen au lieu d'un véhicule, demande sans son numéro) → [] : aucun bouton qui échouerait.
// ============================================================
import { txt, tagIso } from "./form.js";
import { zeilenVon } from "./ausWenn.js";

const liste = (x) => (Array.isArray(x) ? x : []);
/** « 2026-W52 » → le lundi (JJJJ-MM-TT) ; "" : pas une semaine. */
export function montagVon(kw) {
  const m = /^(\d{4})-W(\d{2})$/.exec(txt(kw)); if (!m) return "";
  const j4 = new Date(Date.UTC(+m[1], 0, 4)), d = new Date(j4.getTime() + ((+m[2] - 1) * 7 - ((j4.getUTCDay() + 6) % 7)) * 86400000);
  return d.toISOString().slice(0, 10);
}
const wocheAm = (weeks, montag) => (montag ? liste(weeks).find((w) => w && tagIso(w.monday, 0) === montag) || null : null);
const eins = (objekt, name = "") => [{ schluessel: `${objekt.typ}:${objekt.id}`, name, neben: "", objekt }];

function schichtPlaetze(f, montag, block, tag) {
  const w = wocheAm(f.weeks, montag), S = w ? zeilenVon(f.weeks, `${w.tag}|${block}|${tag}`) : null;
  if (!S) return [];
  const T = liste((liste(w.blocks)[block] || {}).days)[tag];
  if (/storn|abgesagt|entf/i.test(txt(T && T.status))) return [];   // une Schicht annulée n'a plus de place à remplir
  return S.zeilen.filter((z) => z.name || z.funktion).map((z) => ({
    schluessel: `platz:${z.pi}`, name: z.name || "Freier Platz", neben: z.funktion || "",
    objekt: { typ: "schicht", id: `${w.tag}|${block}|${tag}|${z.pi}`, weekTag: w.tag, block: S.block, tag: S.tag, pi: z.pi, ...(z.name ? { person: z.name } : null) },
  }));
}
export function innenObjekte(F, { kw = "", fenster = null } = {}) {
  const f = fenster || {}, id = txt(F && F.id);
  if (!id || F.raum) return [];
  if (F.hand && F.hand.typ && F.hand.id) return eins(F.hand);
  const [art, a = "", b = ""] = id.split(":"), teile = id.split(":").length;
  if (art === "schicht" || art === "ln") {
    const m = /^(\d+)-([0-6])$/.exec(teile === 3 ? b : a), montag = teile === 3 ? a : montagVon(kw);
    if (!m) return [];
    if (art === "schicht") return schichtPlaetze(f, montag, Number(m[1]), Number(m[2]));
    const w = F.zustand === "ok" ? null : wocheAm(f.weeks, montag);
    return w ? eins({ typ: "ln", id: `${w.tag}|${m[1]}`, weekTag: w.tag, block: Number(m[1]) }) : [];
  }
  if (teile !== 2 || !a) return [];
  if (art === "mitarbeiter") { const p = liste((f.stammdaten || {}).mitarbeiter).find((x) => x && txt(x.id) === a); return p ? eins({ typ: "person", id: p.id, name: p.name }) : []; }
  if (art === "haus") return eins({ typ: "unterkunft", id: a, name: F.name });
  if (art === "artikel") return eins({ typ: "material", id: a, name: F.name });
  if (art === "projekt") return eins({ typ: "projekt", id: a, name: F.name });
  if (art === "antrag") return F.zustand === "ok" ? [] : eins({ typ: "antrag", id: a });
  if (art === "baustelle") return eins({ typ: "baustelle", id: a, name: F.name });
  return [];   // fahrzeug : l'atelier dit F.hand, la Baustelle n'a que le Kennzeichen
}
