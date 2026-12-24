// A1 · 24.12.2026 — EIN BLOCK AM ENDE DER SEITE (ordre COORD2 01:59 ; clé seite:ein_block_1224, AUS par défaut : rien n'est inscrit, chaque pièce reste où elle était).
// Le magasin des pièces : la carte d'une page (GanzUnten), la ligne du Zwilling (ZwillingBefund), la bande du module et « Im Digitalen Zwilling zeigen » s'inscrivent ;
// EinBlock.jsx les range sous UNE ligne fermée. Une pièce garde son arbre React et ses gestes : elle se dessine par un portail dans son propre nœud.
import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { schalterAn } from "../../lib/schalterKarte.js";
import { zeilenFaelle } from "../../components/zeilenWorte.js";

export const EIN_BLOCK = "seite:ein_block_1224";
export const einBlockAn = () => { try { return schalterAn(EIN_BLOCK) === true; } catch { return false; } };
/** Ces pages SONT la liste ou la ville : rien à ranger dessous. */
const OHNE = new Set(["lage", "mein_zwilling", "showroom"]);
export const einBlockFuer = (view) => !OHNE.has(view) && einBlockAn();

let aktiv = false, teile = [];
const hoerer = new Set(), sagen = () => { for (const h of [...hoerer]) h(); };
const abo = (h) => { hoerer.add(h); return () => { hoerer.delete(h); }; };
export function aktivSetzen(v) { if (aktiv !== v) { aktiv = v; sagen(); } }
export const useBlockAktiv = () => useSyncExternalStore(abo, () => aktiv, () => false);
export const useBlockTeile = () => useSyncExternalStore(abo, () => teile, () => teile);

/** « Später » et « Dossier öffnen » de Josan, pour les cas que la bande dit déjà. Les fonctions changent à chaque rendu : seule la liste des cas réveille. */
let gesten = { ids: "", von: () => null };
const gestenJetzt = { von: null };
export function gestenSetzen(ids, von) { gestenJetzt.von = von; if (gesten.ids !== ids) { gesten = { ids, von: (f) => (gestenJetzt.von ? gestenJetzt.von(f) : null) }; sagen(); } }
export const useJosanGesten = () => useSyncExternalStore(abo, () => gesten, () => gesten);

/** S'inscrit sous `id` avec ce que la ligne fermée doit savoir ; rend le nœud où se dessiner, ou null (pas de bloc, rien à dire). `meta` : données simples seulement. */
export function useBlockTeil(id, meta) {
  const an = useBlockAktiv() && !!meta, [el] = useState(() => (typeof document === "undefined" ? null : document.createElement("div"))), roh = an ? JSON.stringify(meta) : "";
  useLayoutEffect(() => {
    if (!roh) return;
    const neu = { ...JSON.parse(roh), id, el }, i = teile.findIndex((t) => t.el === el);
    teile = i < 0 ? [...teile, neu] : teile.map((t, j) => (j === i ? neu : t)); sagen();
  }, [id, roh, el]);
  useLayoutEffect(() => (an ? () => { teile = teile.filter((t) => t.el !== el); sagen(); } : undefined), [an, el]);
  return an ? el : null;
}

/** Le même cas dit par la carte de la page et par la liste commune : la carte le dit mieux. Seulement si c'est sûr :
 *  · la même Schicht (`sids`) ; · le même objet (`ids` : l'identifiant du fait après sa règle, ou son début s'il finit par « : ») ;
 *  · le compte de la semaine ouverte (« règle:gesamt », sans Schicht) quand la carte en compte au moins autant (`n`).
 *  Dans le doute, les deux restent : jamais un cas perdu. */
export function istGedeckt(liste, f) {
  const objekt = String(f.id).slice(String(f.regel).length + 1).toLowerCase();
  return liste.some((t) => {
    const d = t.deckt && t.deckt[f.regel]; if (!d) return false;
    if ((d.ids || []).some((x) => { const y = String(x).toLowerCase(); return y.endsWith(":") ? objekt.startsWith(y) : objekt === y; })) return true;
    return f.sid ? (d.sids || []).includes(f.sid) : String(f.id).endsWith(":gesamt") && (f.n || 1) <= (d.n || 0);
  });
}
/** Le rouge d'abord ; à gravité égale, l'ordre reçu. */
const RANG = { rot: 0, orange: 1 };
export const nachSchwere = (l) => l.map((f, i) => [f, i]).sort(([a, i], [b, j]) => (RANG[a.schwere] ?? 2) - (RANG[b.schwere] ?? 2) || i - j).map(([f]) => f);
/** Ces lignes du Zwilling comptent, à leur façon, les mêmes cas que la carte de la page : elles restent, fermées, sous elle. */
const DIESELBEN = { "projekte.lage": ["zwilling.projekte"], "ln.lage-zuerst": ["zwilling.ln", "zwilling.ln-postfach"], "df.lage-zuerst": ["zwilling.durchfuehrung-abgleich"], "personal.lage": ["zwilling.nachweise", "zwilling.unterweisungen", "zwilling.vorsorge", "zwilling.urlaub"] };
export const unterDerKarte = (id, liste) => liste.some((t) => t.art === "karte" && t.zahl > 0 && (DIESELBEN[t.id] || []).includes(id));

/** Pur : ce qui attend, dans l'ordre où le bloc ouvert le montre : ce qui est rouge dans la liste, la carte de la page, le reste de la liste, les autres lignes. La ligne fermée annonce le premier.
 *  `josan` : les phrases de Josan qu'aucune autre pièce ne dit déjà. */
export function wartetFolge(liste, josan = []) {
  const band = liste.find((t) => t.art === "faelle"), faelle = nachSchwere(band ? band.faelle.filter((f) => !istGedeckt(liste, f)) : []), saetze = nachSchwere(josan);
  const gruppe = (art, l, teil) => (l.length ? [{ art, zahl: l.length, faelle: l.reduce((n, f) => n + (f.faelle || f.n || f.anzahl || 1), 0), text: l[0].text, rot: l[0].schwere === "rot", teil }] : []);
  const listen = [...gruppe("faelle", faelle, band), ...gruppe("josan", saetze, null)];
  const karten = liste.filter((t) => t.art === "karte" && t.zahl > 0), befunde = liste.filter((t) => t.art === "befund" && t.zahl > 0 && !unterDerKarte(t.id, liste));
  const stueck = (t) => ({ art: t.art, zahl: t.zahl, faelle: Math.max(t.faelle || 0, t.zahl), text: t.zuerst || t.satz, rot: false, teil: t });
  const rest = listen.filter((x) => !x.rot);
  return [...listen.filter((x) => x.rot), ...karten.map(stueck), ...rest.filter((x) => x.art === "faelle"), ...befunde.map(stueck), ...rest.filter((x) => x.art === "josan")];
}
/** Pur : ce que dit la ligne fermée : des lignes et les cas derrière elles, avec les mots de tout le monde (Wortlaut 294 ; zeilenWorte.js). */
/** « 7 Fälle wie im Menü · 10 weitere: Nachweise zu entscheiden, ohne Rechnung » ; seulement si les deux nombres diffèrent et si la carte sait ce que sont les autres. */
function wieImMenue(liste, faelle, menue) {
  const k = liste.find((t) => t.art === "karte" && t.menue && t.zahl > 0), n = menue, m = k && n > 0 && n < faelle ? k.menue.find((x) => x.n === n && x.dazu.length) : null;
  if (!m) return "";
  return `${n} ${n === 1 ? "Fall" : "Fälle"} wie im Menü · ${faelle - n} weitere: ${[...m.dazu, ...(faelle > (k.faelle || 0) ? ["andere Punkte dieser Seite"] : [])].join(", ")} · `;
}
export function kopfZeile(liste, josan = [], menue = null) {
  const band = liste.find((t) => t.art === "faelle"), folge = wartetFolge(liste, josan), zahl = folge.reduce((n, x) => n + x.zahl, 0), text = folge.length ? folge[0].text : "";
  const faelle = folge.reduce((n, x) => n + x.faelle, 0);
  if (zahl) return { zahl, titel: `Hier wartet: ${zeilenFaelle(zahl, faelle)}`, text: `${wieImMenue(liste, faelle, menue)}Zuerst: ${text}` };
  if (band && band.laedt) return { zahl: null, titel: "Was hier wartet", text: band.laedt === "fehler" ? "Nicht alles ist gelesen." : "Wird noch gelesen …" };
  // La page a sa propre liste au-dessus : on ne dit pas « rien n'attend ici », seulement que rien ne s'y ajoute.
  const stand = liste.find((t) => t.art === "karte" && t.satz) || liste.find((t) => t.art === "befund" && t.satz) || liste.find((t) => t.satz);
  // Des panneaux avec leurs boutons (Matrix füllen, Ist-Zeiten anfordern) ne se rangent pas sous « rien » (COORD4, 24.12) : la ligne les nomme.
  const mehr = liste.filter((t) => t.art === "mehr").sort((a, b) => a.rang - b.rang), namen = mehr.map((t) => t.titel).filter(Boolean);
  if (mehr.length) return { zahl: 0, titel: "Mehr zu dieser Seite", text: namen.slice(0, 4).join(" · ") + (namen.length > 4 ? ` · +${namen.length - 4}` : "") };
  return { zahl: 0, titel: "Keine weiteren Punkte", text: stand ? stand.satz : "" };
}

/** Combien attendent dans un Befund du Zwilling : ses lignes ; aucune ligne à montrer (un profil sans la liste) mais un nombre en alerte : la phrase elle-même est un point, jamais « nichts ». */
const ruhigTon = (x) => ["ok", "info"].includes(x.ton || "orange");
export function zahlWartet(r) {
  if (r.ruhig) return 0;
  const zeilen = r.zeilen || [];
  return zeilen.length ? zeilen.filter((z) => !ruhigTon(z)).length : (r.zahlen || []).some((z) => z && z.n && !ruhigTon(z)) ? 1 : 0;
}

/** D'une phrase d'explication, seulement ce qui manque aujourd'hui (« Nicht gelesen: … ») ; le reste dit comment on compte et va sous « Woher kommt das? ».
 *  Sans lookbehind : un Safari d'avant iOS 16.4 refuserait le fichier entier. */
export const luecken = (sub) => String(sub || "").replace(/([.!?])\s+/g, "$1\u0000").split("\u0000").filter((s) => /^Nicht (gelesen|gemessen):|ist teilweise gemessen|konnte nicht gelesen|gerade nicht gelesen/.test(s)).join(" ");
