// ============================================================
//  M3-P2 (07.12) — LOT 2 « PARTIES PARALLÈLES » : LES LIGNES « -- lot P2 » DES CORPS EN VIGUEUR.
//  Clé netz:profil_teile_1206 (absente = AUS). Même méthode que le lot 1 (_profil-empfang-zeilen.js) : chaque ligne est posée
//  sur le corps EN VIGUEUR (prosrc, lignes « -- lot P1 » comprises) de la fonction, après / avant / à la place d'une ancre
//  trouvée EXACTEMENT une fois. La migration 20261207070500 porte ces corps (générés par scripts/profil-lot2-gen.mjs) ; son
//  inverse porte les corps d'avant (ceux du lot 1), à l'octet. Le banc refait le calcul et compare au fichier.
//  Toute ligne neuve ou changée porte « -- lot P2 » ; une ligne changée dit ce qu'elle était (« hier : … »).
//  Clé AUS : chaque ligne est sans effet (les fonctions netz_teile_* rendent null / false / l'entrée telle quelle).
// ============================================================
import { P1_ZEILEN } from "./_profil-empfang-zeilen.js";

export const P2_FUNKTIONEN = Object.freeze({
  tagesbericht_ablauf_schreiben: "public.tagesbericht_ablauf_schreiben(jsonb)",
  tagesbericht_ablauf_empfaenger: "public.tagesbericht_ablauf_empfaenger(text,date)",
  tagesbericht_ablauf_weitergabe_eintragen: "public.tagesbericht_ablauf_weitergabe_eintragen(text,integer)",
  netz_motor_ticken: "public.netz_motor_ticken()",
  netz_motor_ausfuehren: "public.netz_motor_ausfuehren(uuid,text)",
});

const P1 = (funktion, beginn) => {
  const z = P1_ZEILEN.filter((x) => x.funktion === funktion && x.zeile.trimStart().startsWith(beginn));
  if (z.length !== 1) throw new Error(`lot P2 : ligne P1 introuvable (${funktion} · ${beginn})`);
  return z[0].zeile;
};

/** Le moteur : après chaque ligne P1 « netz_profil_empfaenger », la même avec netz_teile_empfaenger (un destinataire par partie). */
const motorZeilen = P1_ZEILEN.filter((z) => z.zeile.includes("public.netz_profil_empfaenger(")).map((z) => {
  const ruf = z.zeile.slice(0, z.zeile.indexOf("   -- lot P1")).replace("public.netz_profil_empfaenger(", "public.netz_teile_empfaenger(");
  return { funktion: z.funktion, wo: "nach", anker: z.zeile,
    zeile: `${ruf}   -- lot P2 : étape à parties → les destinataires de CHAQUE partie (profil vide : la Leitung) ; clé AUS : tel quel (hier : —)` };
});

/** wo : "nach" (ligne insérée après l'ancre), "vor" (avant), "statt" (l'ancre remplacée). `anker` : la ligne ENTIÈRE. */
export const P2_ZEILEN = Object.freeze([
  // ---- tagesbericht_ablauf_schreiben : `teile` accepté (clé AN), vérifié, gardé ----
  { funktion: "tagesbericht_ablauf_schreiben", wo: "nach", anker: P1("tagesbericht_ablauf_schreiben", "v_profil text;"),
    zeile: "  v_teile jsonb;   -- lot P2 : les parties parallèles de l'étape (clé netz:profil_teile_1206 ; AUS : toujours null)" },
  { funktion: "tagesbericht_ablauf_schreiben", wo: "statt", anker: P1("tagesbericht_ablauf_schreiben", "if k not in"),
    zeile: "      if k not in ('nr', 'funktion_id', 'titel', 'frist_werktage', 'aufgabe_id') and not (k = 'profil' and public.netz_profil_empfang_an()) and not (k = 'teile' and public.netz_teile_an()) then   -- lot P2 : « teile » seulement clé AN (hier : sans « and not (k = 'teile' …) »)" },
  { funktion: "tagesbericht_ablauf_schreiben", wo: "nach", anker: P1("tagesbericht_ablauf_schreiben", "v_profil := public.netz_profil_pruefen"),
    zeile: "    v_teile := public.netz_teile_pruefen(v_id, v_i, v_s, v_profil);   -- lot P2 : forme, profils, garde Lohn par partie (22023) ; clé AUS ou sans parties : null (hier : —)" },
  { funktion: "tagesbericht_ablauf_schreiben", wo: "statt", anker: P1("tagesbericht_ablauf_schreiben", "else jsonb_build_object('aufgabe_id'"),
    zeile: "                                                          else jsonb_build_object('aufgabe_id', v_aufgabe::text) end || case when v_profil is null then '{}'::jsonb else jsonb_build_object('profil', v_profil) end || case when v_teile is null then '{}'::jsonb else jsonb_build_object('teile', v_teile) end);   -- lot P2 : sans parties, l'étape d'avant à l'octet (hier : « … jsonb_build_object('profil', v_profil) end); »)" },

  // ---- tagesbericht_ablauf_empfaenger : R3, un membre du profil d'une PARTIE de l'étape n la transmet ----
  { funktion: "tagesbericht_ablauf_empfaenger", wo: "statt", anker: P1("tagesbericht_ablauf_empfaenger", "and (public.netz_profil_traegt(n.s"),
    zeile: "         and (public.netz_profil_traegt(n.s, auth.uid()) or public.netz_teile_traegt(n.s, auth.uid()) or exists (select 1 from public.tagesbericht_ablauf_traeger(n.s ->> 'funktion_id', v_heute) t   -- lot P2 : ou membre du profil d'une partie de l'étape n (hier : sans « netz_teile_traegt … or »)" },

  // ---- tagesbericht_ablauf_weitergabe_eintragen : l'étape n à parties est faite quand TOUTES ses parties le sont ----
  { funktion: "tagesbericht_ablauf_weitergabe_eintragen", wo: "statt", anker: P1("tagesbericht_ablauf_weitergabe_eintragen", "if not exists (select 1 from public.tagesbericht_ablauf_traeger(v_funktion"),
    zeile: "  if not exists (select 1 from public.tagesbericht_ablauf_traeger(v_funktion, v_heute) t where t.profil_id = auth.uid()) and not public.netz_profil_traegt((select s.value from jsonb_array_elements(v_folge) s(value) where s.value -> 'nr' = to_jsonb(p_nr) limit 1), auth.uid()) and not public.netz_teile_traegt((select s.value from jsonb_array_elements(v_folge) s(value) where s.value -> 'nr' = to_jsonb(p_nr) limit 1), auth.uid()) then   -- lot P2 : ou membre du profil d'une partie (hier : sans « and not public.netz_teile_traegt … »)" },
  { funktion: "tagesbericht_ablauf_weitergabe_eintragen", wo: "nach",
    anker: "  select t.value into v_t from jsonb_array_elements(v_koord) t(value) where t.value ->> 'id' = v_auf_n limit 1;",
    zeile: "  v_t := public.netz_teile_fertig(v_folge, p_nr, v_auf_n, v_koord, v_t);   -- lot P2 : étape à parties → « erledigt » seulement quand TOUTES les parties le sont ; clé AUS ou sans parties : v_t tel quel (hier : —)" },
  { funktion: "tagesbericht_ablauf_weitergabe_eintragen", wo: "nach",
    anker: "  select t.value into v_m from jsonb_array_elements(v_koord) t(value) where t.value ->> 'id' = v_auf_m limit 1;",
    zeile: "  v_m := public.netz_teile_aufgabe(v_folge, p_nr + 1, v_auf_m, v_koord, v_m);   -- lot P2 : l'étape n + 1 à parties → la tâche de sa partie 1 ; clé AUS ou sans parties : v_m tel quel (hier : —)" },
  { funktion: "tagesbericht_ablauf_weitergabe_eintragen", wo: "nach",
    anker: "  v_m := public.netz_teile_aufgabe(v_folge, p_nr + 1, v_auf_m, v_koord, v_m);   -- lot P2 : l'étape n + 1 à parties → la tâche de sa partie 1 ; clé AUS ou sans parties : v_m tel quel (hier : —)",
    zeile: "  if public.netz_teile_von(v_folge, p_nr, v_m ->> 'abhaengigVon', v_auf_n) then v_auf_n := v_m ->> 'abhaengigVon'; end if;   -- lot P2 : relais posé depuis une partie de l'étape n ; clé AUS : jamais (hier : —)" },

  // ---- moteur (ticken, ausfuehren) : un destinataire par partie ----
  ...motorZeilen,
]);

/** Un corps (prosrc) + les lignes du lot P2 de cette fonction. Chaque ancre : exactement une fois, sinon une erreur. */
export function mitP2Zeilen(funktion, prosrc) {
  let zeilen = String(prosrc).split("\n");
  for (const z of P2_ZEILEN.filter((x) => x.funktion === funktion)) {
    const treffer = zeilen.map((l, i) => (l === z.anker ? i : -1)).filter((i) => i >= 0);
    if (treffer.length !== 1) throw new Error(`lot P2 : l'ancre de ${funktion} est trouvée ${treffer.length} fois (attendu : 1) — ${z.anker.trim().slice(0, 80)}`);
    const i = treffer[0];
    if (z.wo === "nach") zeilen = [...zeilen.slice(0, i + 1), z.zeile, ...zeilen.slice(i + 1)];
    else if (z.wo === "vor") zeilen = [...zeilen.slice(0, i), z.zeile, ...zeilen.slice(i)];
    else zeilen = [...zeilen.slice(0, i), z.zeile, ...zeilen.slice(i + 1)];
  }
  return zeilen.join("\n");
}
