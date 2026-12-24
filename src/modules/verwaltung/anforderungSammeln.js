// ============================================================
//  JUMEAU-2 (24.12.2026, constat de COORD2 : 94 ordres dans une soirée, jusqu'à 8 cloches pour une personne) — UNE CLOCHE PAR PERSONNE ET PAR PASSAGE.
//
//  Le Zwilling réclame plusieurs papiers à la même personne : elle reçoit UNE demande qui les nomme tous. Chaque pièce garde sa ligne au Verlauf
//  (« dokument_angefordert », comme avant) et chaque ordre garde son résultat (lib/vernetzung/sammeln.js).
//
//  LA FORME. L'id reste celui d'une demande simple, `dokument-angefordert:<ma>:<type>`, avec UN des types de la liste ; les pièces sont dans `stuecke`
//  ([{ typ, dok, bis }]). ART. 9 DSGVO : s'il y a une pièce médicale, c'est SON type qui est dans l'id : le serveur (glocke_med_verdeckt,
//  notifv2_ohne_stueck) cache alors toute la cloche à qui ne voit pas le médical, comme pour une demande simple ; le texte ne la nomme jamais, il la compte.
//  La demande reste tant qu'une pièce manque ; elle part avec la dernière (geregelteSammlungen), sans sonner une deuxième fois entre-temps.
//  PUR, sauf `dokumenteAnfordernGesammelt`, qui reçoit ses portes. Module à part : repository.js est cité par numéro de ligne.
// ============================================================
import { clean } from "../../lib/format.js";
import { istMedizinisch } from "./logic.js";

const L = (x) => (Array.isArray(x) ? x : []);
const VOR = "dokument-angefordert:";
export const ANFORDERUNG_TYP = "dokument_angefordert";

/** Les types qu'une demande couvre : celui de l'id, et ceux de la liste. */
export function typenDerAnforderung(n) {
  const id = String((n && n.id) || ""); if (!id.startsWith(VOR)) return [];
  return [...new Set([id.split(":").slice(2).join(":"), ...L(n.stuecke).map((s) => s && clean(s.typ))].filter(Boolean))];
}
/** « <ma>:<type> » de tout ce qui est déjà demandé, demandes simples et listes. */
export function schonAngefordert(glocken) {
  const s = new Set(); for (const n of L(glocken)) { const ma = String((n && n.id) || "").split(":")[1]; for (const t of typenDerAnforderung(n)) s.add(`${ma}:${t}`); }
  return s;
}
const und = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l.at(-1)}`);
/** « Führerschein, SiPo-Schein und ein weiteres Dokument » : le médical est compté, jamais nommé. */
export function stueckWorte(stuecke, typVon) {
  const namen = [], still = []; for (const s of L(stuecke)) { const t = typVon(s.typ); if (t && t.name && !istMedizinisch(t.kategorie)) { if (!namen.includes(t.name)) namen.push(t.name); } else still.push(s); }
  if (!namen.length) return "";
  return und([...namen, ...(still.length ? [still.length === 1 ? "ein weiteres Dokument" : `${still.length} weitere Dokumente`] : [])]);
}
export function sammelText(stuecke, typVon, grund = "") {
  const w = stueckWorte(stuecke, typVon), n = L(stuecke).length;
  return `Die Verwaltung erwartet ${n === 1 ? "ein Dokument" : `${n} Dokumente`}${w ? `: ${w}` : ""}. ${clean(grund) || "Bitte in deiner Personalakte hochladen."}`;
}
/** La cloche d'une liste (au moins deux pièces). */
export function sammelGlocke(maId, stuecke, typVon, grund = "") {
  const heikel = (s) => { const t = typVon(s.typ); return !t || istMedizinisch(t.kategorie); }, l = [...stuecke].sort((a, b) => Number(heikel(b)) - Number(heikel(a)) || a.typ.localeCompare(b.typ));
  return { an: "ma:" + maId, typ: ANFORDERUNG_TYP, prioritaet: "wichtig", id: `${VOR}${maId}:${l[0].typ}`, titel: "Dokument angefordert", text: sammelText(l, typVon, grund), stuecke: l, ziel: { view: "konto" } };
}
/** Une pièce demandée est-elle là ? Une autre pièce du type, entrée après la demande, ou la même avec une autre date. */
const istDa = (s, maId, seit, docs) => L(docs).some((d) => d && !d.deletedAt && d.mitarbeiterId === maId && d.typId === s.typ && (s.dok && d.id === s.dok ? (d.ablaufAm || "") !== (s.bis || "") : String(d.createdAt || "") > String(seit || "")));
/** Ce qui manque encore d'une liste, d'après le dossier ; dossier pas lu : tout. */
export const offeneStuecke = (n, docs) => L(n && n.stuecke).filter((s) => !istDa(s, String(n.id).split(":")[1], n.created_at, docs));
/** La pièce `neu` règle-t-elle des listes ? → { weg : ids dont tout est là, bleibt : ids à garder } ; les demandes simples ne sont pas ici. Pur. */
export function geregelteSammlungen(glocken, neu, liste = []) {
  const docs = [neu, ...L(liste).filter((d) => d && neu && d.id !== neu.id)], aus = { weg: [], bleibt: [] };
  for (const n of L(glocken)) if (n && L(n.stuecke).length && neu && String(n.id).startsWith(`${VOR}${neu.mitarbeiterId}:`) && typenDerAnforderung(n).includes(neu.typId)) aus[offeneStuecke(n, docs).length ? "bleibt" : "weg"].push(n.id);
  return aus;
}

/**
 * Demande plusieurs pièces à UNE personne : une cloche, une ligne de Verlauf par pièce.
 * @param o { mitarbeiterId, stuecke: [{ typId, dokumentId }], akteur?, notiz? }
 * @param t { stand: () => state:verwaltung, glocken: () => les demandes ouvertes, melde: (n) => { ok }, spure, einzeln: (a) => dokumentAnfordern, fertig? }
 * @returns un résultat par pièce, dans l'ordre reçu : { angefordert, an, typId, unveraendert? } ou une Error (type disparu)
 */
export async function dokumenteAnfordernGesammelt({ mitarbeiterId, stuecke, akteur = null, notiz = "" } = {}, t) {
  const maId = clean(mitarbeiterId); if (!maId) throw new Error("Mitarbeiter wählen");
  const S = await t.stand(), typVon = (id) => L(S.dokumentTypen).find((x) => x && x.id === id && !x.deletedAt) || null, da = schonAngefordert(await t.glocken()), aus = [], neu = [];
  L(stuecke).forEach((s, i) => {
    const typ = clean(s && s.typId), dok = clean(s && s.dokumentId) || null;
    if (!typVon(typ)) { aus[i] = new Error("Diesen Dokumenttyp gibt es nicht mehr"); return; }   // une pièce que le catalogue ne connaît plus n'arrête pas les autres
    aus[i] = { angefordert: true, an: maId, typId: typ };
    if (da.has(`${maId}:${typ}`)) { aus[i].unveraendert = true; return; }   // déjà demandé, seul ou dans une liste : ni cloche ni ligne de plus
    da.add(`${maId}:${typ}`); const d = L(S.maDokumente).find((x) => x && dok && x.id === dok); neu.push({ typ, dok, bis: (d && d.ablaufAm) || null, name: typVon(typ).name });
  });
  if (neu.length === 1) { await t.einzeln({ mitarbeiterId: maId, typId: neu[0].typ, dokumentId: neu[0].dok, akteur, notiz }); return aus; }
  if (!neu.length) return aus;
  const grund = clean(notiz), r = await t.melde(sammelGlocke(maId, neu.map(({ typ, dok, bis }) => ({ typ, dok, bis })), typVon, grund));
  if (r && r.ok === false) throw new Error("Die Anforderung konnte nicht zugestellt werden");   // pas de cloche : aucun ordre ne doit se dire fait
  for (const x of neu) await t.spure({ aktion: ANFORDERUNG_TYP, akteur: akteur || null, vorher: x.dok ? "vorhanden" : "fehlt", nachher: "angefordert", grund: grund || null,
    ref: { mitarbeiterId: maId, typId: x.typ, ...(x.dok ? { dokumentId: x.dok } : {}) }, details: { mitarbeiterId: maId, typId: x.typ, typName: x.name, ...(x.dok ? { dokumentId: x.dok } : {}), ...(grund ? { notiz: grund } : {}) } });
  if (t.fertig) t.fertig();
  return aus;
}
