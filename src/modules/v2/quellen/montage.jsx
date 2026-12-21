// ============================================================
//  V2 · QUELLEN · montage.jsx (fenêtre QUELLEN, montage dans les écrans V2) — le voisin par lequel chaque écran V2
//  pose le tampon « Stand hh:mm · Quelle » sur ses éléments, en UNE ligne, sans logique dans l'écran.
//  Clé concept:v2_quellen_1218 AUS → chaque fonction rend `null` (ou `alt`) : l'écran est identique à l'octet.
//  Heure de lecture : celle du relais (anschluss/appStand.js `appStandZeiten`, champ par source = quellenZeit.js
//  `FELD_JE_QUELLE`), réutilisés tels quels ; une source sans heure → « Stand nicht gemessen ».
//  Données de COPIE (concept:v2_echte_daten_1217 AUS : verdicts inventés) : aucune source réelle n'est lue → le tampon
//  le dit (« Kopie · keine echte Quelle gelesen »), jamais une heure.
// ============================================================
import { QuellStempel } from "./QuellStempel.jsx";
import { quellStempel, stempelVereinen, v2QuellenAn } from "./stempel.js";
import { appStandZeiten } from "../anschluss/appStand.js";
import { FELD_JE_QUELLE } from "../anschluss/quellenZeit.js";
import { v2EchteDatenAn } from "../anschluss/schalter.js";

const jetztMinute = () => Math.floor(Date.now() / 60000);
const zeiten = () => { try { return appStandZeiten() || {}; } catch { return {}; } };

/** La minute de lecture d'une source du registre (la plus ancienne de ses champs) ; inconnue → null. */
export function leseMinute(quelle, z = zeiten()) {
  const um = (FELD_JE_QUELLE[quelle] || []).map((f) => z[f]).filter(Number.isInteger);
  return um.length ? Math.min(...um) : null;
}

/** L'état d'une source tel que l'écran le tient (« gelesen », « nicht gelesen », « teilweise », « nicht erlaubt »…) → entrée de quellStempel. */
function eintrag(quelle, s, z) {
  const w = String(s == null ? "" : s);
  return { quelle, gelesen: w === "gelesen" || w === "teilweise", vollstaendig: w === "teilweise" ? false : undefined,
    erlaubt: !(w === "nicht erlaubt" || w === "verweigert"), um: leseMinute(quelle, z) };
}

/** Les sources d'un élément, sous les formes des écrans V2 : { name: état } · [{ k, s }] · [{ quelle, stand }]. */
function paare(quellen) {
  if (Array.isArray(quellen)) return quellen.map((x) => (x && typeof x === "object" ? [x.k ?? x.quelle ?? x.name, x.s ?? x.stand ?? x.zustand] : [x, "nicht gelesen"]));
  return quellen && typeof quellen === "object" ? Object.entries(quellen) : [];
}

export const KOPIE_STEMPEL = Object.freeze({ quelle: "Kopie", zustand: "nicht gelesen", schluss: "Daten der Kopie, keine echte Quelle",
  verhalten: "nichts daraus schließen", um: null, text: "Kopie · keine echte Quelle gelesen", neuLesen: false, lohn: false });

/** Le tampon (objet) d'un élément ; `kopie` par défaut = données réelles AUS. Pur hors horloge et relais. */
export function elementStempel(quellen, { kopie = !v2EchteDatenAn(), jetzt = jetztMinute() } = {}) {
  if (kopie) return KOPIE_STEMPEL;
  const z = zeiten();
  return stempelVereinen(paare(quellen).map(([k, s]) => quellStempel(eintrag(String(k || ""), s, z), { jetzt })), { jetzt });
}

/** Une ligne dans l'écran : le tampon d'un élément (verdict, carte…). AUS → null. */
export function stempelDazu(quellen, { kopie, an = v2QuellenAn } = {}) {
  if (!an()) return null;
  return <QuellStempel an={an} stempel={elementStempel(quellen, kopie === undefined ? {} : { kopie })} />;
}

/** Une source seule (lue par l'écran lui-même) : { quelle, gelesen, um? (minute ; absente → relais) }. AUS → null. */
export function stempelEinzeln({ quelle, gelesen, um, vollstaendig, kopie = false } = {}, { an = v2QuellenAn } = {}) {
  if (!an()) return null;
  if (kopie) return <QuellStempel an={an} stempel={KOPIE_STEMPEL} />;
  const t = Number.isInteger(um) ? um : leseMinute(quelle);
  return <QuellStempel an={an} stempel={quellStempel({ quelle, gelesen: gelesen === true, um: t, vollstaendig }, { jetzt: jetztMinute() })} />;
}

/** À la place d'un « Stand … » existant : AUS → l'ancien élément tel quel (`alt`) ; AN → le tampon. */
export function standOder(alt, q, o) { return (o && o.an ? o.an : v2QuellenAn)() ? stempelEinzeln(q, o) : alt; }

/**
 * L'« État des sources » de l'en-tête (concept 10.2 : « JOSAN / Lage … État des sources ») : le compte par état, replié ;
 * déplié : le tampon de chaque source. Copie → la phrase de la copie. AUS → null.
 * @returns { zaehlung: { [zustand]: n }, satz, stempel[] } (pur, hors horloge et relais)
 */
export function quellenKopf(quellen, { kopie = !v2EchteDatenAn(), jetzt = jetztMinute() } = {}) {
  if (kopie) return { zaehlung: {}, satz: KOPIE_STEMPEL.text, stempel: [] };
  const z = zeiten();
  const stempel = paare(quellen).map(([k, s]) => quellStempel(eintrag(String(k || ""), s, z), { jetzt }));
  if (!stempel.length) return { zaehlung: {}, satz: "Quellen: nicht gelesen", stempel: [] };
  const zaehlung = {};
  for (const s of stempel) zaehlung[s.zustand] = (zaehlung[s.zustand] || 0) + 1;
  const satz = `Quellen: ${Object.entries(zaehlung).map(([k, n]) => `${n} ${k}`).join(" · ")}`;
  return { zaehlung, satz, stempel };
}

export function quellenKopfDazu(quellen, { kopie, an = v2QuellenAn } = {}) {
  if (!an()) return null;
  const k = quellenKopf(quellen, kopie === undefined ? {} : { kopie });
  if (!k.stempel.length) return <span data-v2-quellen-kopf="">{k.satz}</span>;
  return (
    <details data-v2-quellen-kopf="">
      <summary>{k.satz}</summary>
      <span className="v2e-quellen">{k.stempel.map((s) => <QuellStempel key={s.quelle} an={an} stempel={s} />)}</span>
    </details>
  );
}
