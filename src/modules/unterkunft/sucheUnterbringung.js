import { tt } from "../../i18n.js";
import { frage } from "../../lib/frage.js";
import { unterkunftZuordnen } from "../../lib/befehle.metier.js";
import { hausKonflikte, hausKonfliktSatz } from "./logic.js";

// ============================================================
//  RETEST 3.5 · B1 (Staging 28.10) — « Haus zuordnen » posait un SECOND
//  séjour, sans un mot, pour Andrei Popescu déjà logé ces nuits-là ; la
//  marque « ⚠ AUCH … » et la cloche « Zweimal Miete » ne venaient qu'APRÈS.
//  Décision du coordinateur (#20) : la MÊME autorité que la marque
//  (`hausKonflikte`) parle AVANT le geste ; on n'écrit qu'après « trotzdem
//  zuordnen », raison obligatoire, portée au Verlauf. Règle 15 tenue : on
//  avertit, on ne bloque pas, on ne déplace rien. La ligne ne disparaît
//  pas ; elle se marque « untergebracht » quand chaque nuit est déjà
//  couverte (elle ne se ferme toujours qu'à « gebucht », planFreigabe.js).
// ============================================================
const tagPlus1 = (t) => { const d = new Date(t + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };

/** La tête de la ligne dort-elle déjà ailleurs ? `konflikte` : les séjours
 *  qui chevauchent ; `voll` : CHAQUE nuit de la ligne est couverte. Pur. */
export function sucheUnterbringung(haeuser = [], belegung = null) {
  if (!belegung || !belegung.von) return { konflikte: [], voll: false };
  const konflikte = hausKonflikte(haeuser, belegung);
  if (!konflikte.length) return { konflikte, voll: false };
  const ende = String(belegung.bis || belegung.von).slice(0, 10);
  let voll = true;
  for (let t = String(belegung.von).slice(0, 10), n = 0; t <= ende && n < 400; t = tagPlus1(t), n++)
    if (!hausKonflikte(haeuser, { ...belegung, von: t, bis: t }).length) { voll = false; break; }
  return { konflikte, voll };
}

/** « schon untergebracht in Haus (von–bis) » — le texte du bouton. */
export const schonUntergebrachtText = (konflikte = []) =>
  `${tt("schon untergebracht in")} ${konflikte.map((k) => `${k.haus} (${k.von}–${k.bis || tt("offen")})`).join(" · ")}`;

/** Le geste, sans écran : avertit et demande AVANT d'écrire quand la tête
 *  dort déjà ailleurs ces nuits-là (hors la maison choisie : la même porte
 *  que `belegen`). Refus ou raison vide : rien n'est écrit. */
export async function hausZuordnenAblauf({ suche, haus, haeuser = [], akteur, drole, ruf,
  fragen = frage, zuordnen = unterkunftZuordnen }) {
  // AUDIT 1111 · aup-uk-06 (M1.ba-06) : chaque nuit déjà posée DANS la maison choisie — c'est
  // le second clic après un succès (la ligne reste jusqu'à « gebucht ») : rien n'est réécrit,
  // pas de second séjour identique (capacité comptée double, deux cloches).
  if (sucheUnterbringung((haeuser || []).filter((u) => u && u.id === haus), suche.belegung).voll)
    return { zugeordnet: false, schonImHaus: true, konflikte: [] };
  const konflikte = hausKonflikte(haeuser, suche.belegung, { ausserHaus: haus });
  let grund = "";
  if (konflikte.length) {
    const a = await fragen({ titel: tt("Schon untergebracht — trotzdem zuordnen?"),
      text: hausKonfliktSatz(konflikte), okLabel: tt("Trotzdem zuordnen"),
      eingabe: { label: tt("Grund (Pflicht, bleibt im Verlauf)"), pflicht: true } });
    const text = String((a && a.text) || "").trim();
    if (!a || !a.ok || !text) return { zugeordnet: false, konflikte };
    grund = `trotzdem zuordnen · ${schonUntergebrachtText(konflikte)} · ${text}`;
  }
  const ergebnis = await zuordnen({ unterkunftId: haus, akteur, drole,
    belegung: { ...suche.belegung, bett: "", clientRequestId: ruf, ...(grund ? { grund } : {}) } });
  return { zugeordnet: true, konflikte, ergebnis };
}

/** REV-1111 — LA CLEF DU GESTE NE S'EFFACE QU'AU SUCCÈS. L'écran l'effaçait
 *  aussi sur ÉCHEC : une réponse perdue (réseau coupé APRÈS l'écriture) puis
 *  un second clic partaient avec une clef NEUVE, et le serveur posait un
 *  second séjour identique. Même règle que la carte de la maison (26.10) :
 *  le geste repris après une panne reste LE MÊME geste. */
export async function hausZuordnenMitRuf({ rufHalter, neuerRuf, ...rest }) {
  if (!rufHalter.current) rufHalter.current = neuerRuf();
  const r = await hausZuordnenAblauf({ ...rest, ruf: rufHalter.current });
  if (r.zugeordnet) rufHalter.current = "";
  return r;
}
