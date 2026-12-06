// ============================================================
//  PROFIL-DEV (06.12) — LOT 1 « DESTINATAIRES PAR PROFIL COCKPIT » : LES LIGNES « -- lot P1 » DES CORPS EN VIGUEUR.
//  Clé netz:profil_empfang_1206 (absente = AUS). Même méthode que le lot T17 (src/lib/zwilling/__tests__/_verantwortung-motor.js) :
//  chaque ligne est posée sur le corps EN VIGUEUR (prosrc) de la fonction, après / avant / à la place d'une ancre trouvée
//  EXACTEMENT une fois. La migration 20261206120500 porte ces corps (générés par scripts/profil-lot1-gen.mjs) ; son inverse
//  porte les corps d'avant, à l'octet. Le banc refait le calcul et compare au fichier.
//  Toute ligne neuve ou changée porte « -- lot P1 » ; une ligne changée dit ce qu'elle était (« hier : … »).
//  Clé AUS : chaque ligne est sans effet (les fonctions netz_profil_* rendent null / false / l'entrée telle quelle).
// ============================================================

export const P1_FUNKTIONEN = Object.freeze({
  tagesbericht_ablauf_schreiben: "public.tagesbericht_ablauf_schreiben(jsonb)",
  tagesbericht_ablauf_empfaenger: "public.tagesbericht_ablauf_empfaenger(text,date)",
  tagesbericht_ablauf_weitergabe_eintragen: "public.tagesbericht_ablauf_weitergabe_eintragen(text,integer)",
  netz_motor_ticken: "public.netz_motor_ticken()",
  netz_motor_ausfuehren: "public.netz_motor_ausfuehren(uuid,text)",
});

/** wo : "nach" (ligne insérée après l'ancre), "vor" (avant), "statt" (l'ancre remplacée). `anker` : la ligne ENTIÈRE, sauf
 *  `praefix: true` (la ligne qui COMMENCE par l'ancre). */
export const P1_ZEILEN = Object.freeze([
  // ---- tagesbericht_ablauf_schreiben (corps de 20261128900100) ----
  { funktion: "tagesbericht_ablauf_schreiben", wo: "nach", anker: "  v_aufgabe uuid;",
    zeile: "  v_profil text;   -- lot P1 : le profil Cockpit de l'étape (clé netz:profil_empfang_1206 ; AUS : toujours null)" },
  { funktion: "tagesbericht_ablauf_schreiben", wo: "statt",
    anker: "      if k not in ('nr', 'funktion_id', 'titel', 'frist_werktage', 'aufgabe_id') then",
    zeile: "      if k not in ('nr', 'funktion_id', 'titel', 'frist_werktage', 'aufgabe_id') and not (k = 'profil' and public.netz_profil_empfang_an()) then   -- lot P1 : « profil » seulement clé AN (hier : sans « and not (…) »)" },
  { funktion: "tagesbericht_ablauf_schreiben", wo: "nach", anker: "    v_frist := (v_s ->> 'frist_werktage')::numeric::int;",
    zeile: "    v_profil := public.netz_profil_pruefen(v_id, v_i, v_s);   -- lot P1 : liste fermée des profils, garde Lohn (22023) ; clé AUS ou sans profil : null (hier : —)" },
  { funktion: "tagesbericht_ablauf_schreiben", wo: "statt",
    anker: "                                                          else jsonb_build_object('aufgabe_id', v_aufgabe::text) end);",
    zeile: "                                                          else jsonb_build_object('aufgabe_id', v_aufgabe::text) end || case when v_profil is null then '{}'::jsonb else jsonb_build_object('profil', v_profil) end);   -- lot P1 : sans profil, l'étape d'hier à l'octet (hier : « … end); »)" },

  // ---- tagesbericht_ablauf_empfaenger (corps de 20261128140000) : DSGVO R3, un membre du profil de l'étape n la transmet ----
  { funktion: "tagesbericht_ablauf_empfaenger", wo: "statt",
    anker: "         and exists (select 1 from public.tagesbericht_ablauf_traeger(n.s ->> 'funktion_id', v_heute) t",
    zeile: "         and (public.netz_profil_traegt(n.s, auth.uid()) or exists (select 1 from public.tagesbericht_ablauf_traeger(n.s ->> 'funktion_id', v_heute) t   -- lot P1 : ou membre du profil de l'étape n (hier : « and exists (… »)" },
  { funktion: "tagesbericht_ablauf_empfaenger", wo: "statt",
    anker: "                      where t.profil_id = auth.uid())) then",
    zeile: "                      where t.profil_id = auth.uid()))) then   -- lot P1 (hier : « … auth.uid())) then »)" },

  // ---- tagesbericht_ablauf_weitergabe_eintragen (corps de 20261125270000) ----
  { funktion: "tagesbericht_ablauf_weitergabe_eintragen", wo: "statt",
    anker: "  if not exists (select 1 from public.tagesbericht_ablauf_traeger(v_funktion, v_heute) t where t.profil_id = auth.uid()) then",
    zeile: "  if not exists (select 1 from public.tagesbericht_ablauf_traeger(v_funktion, v_heute) t where t.profil_id = auth.uid()) and not public.netz_profil_traegt((select s.value from jsonb_array_elements(v_folge) s(value) where s.value -> 'nr' = to_jsonb(p_nr) limit 1), auth.uid()) then   -- lot P1 : ou membre du profil de l'étape n (hier : sans « and not … »)" },

  // ---- netz_motor_ticken (corps de 20261204201990) : paliers 1–2 = membres du profil ; profil sans membre = Leitung ----
  { funktion: "netz_motor_ticken", wo: "nach",
    anker: "              v_vorab := public.netz_motor_empfaenger(1, v_folge ->> 'funktion_id', v_heute);",
    zeile: "              v_vorab := public.netz_profil_empfaenger(1, r.ablauf_id, r.nr + 1, v_heute, v_vorab);   -- lot P1 : étape à profil → ses membres (sans membre : la Leitung) ; clé AUS : v_vorab tel quel (hier : —)" },
  { funktion: "netz_motor_ticken", wo: "nach",
    anker: "      v_vorab := public.netz_motor_empfaenger(v_palier, r.funktion_id, v_heute);",
    zeile: "      v_vorab := public.netz_profil_empfaenger(v_palier, r.ablauf_id, r.nr, v_heute, v_vorab);   -- lot P1 : paliers 1–2 d'une étape à profil → ses membres ; clé AUS : v_vorab tel quel (hier : —)" },
  { funktion: "netz_motor_ticken", wo: "vor", praefix: true,
    anker: "          if r.aktion = 'erinnern' and r.palier = 3 then v_vorab := public.netz_verantwortung_empfaenger(",
    zeile: "          v_vorab := public.netz_profil_empfaenger(coalesce(r.palier, 1), r.ablauf_id, case when r.aktion = 'erinnern' then (select x.nr from public.netz_motor_vorgaenge x where x.id = r.vorgang_id) else coalesce(r.nr, 1) end, v_heute, v_vorab);   -- lot P1 : comptés avant de sonner ; clé AUS : v_vorab tel quel (hier : —)" },

  // ---- netz_motor_ausfuehren (corps de 20261204201950) ----
  { funktion: "netz_motor_ausfuehren", wo: "nach",
    anker: "        v_empf := public.netz_motor_empfaenger(1, (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute);",
    zeile: "        v_empf := public.netz_profil_empfaenger(1, a.ablauf_id, (select x.nr from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute, v_empf);   -- lot P1 : starten (hier : —)" },
  { funktion: "netz_motor_ausfuehren", wo: "nach",
    anker: "      v_empf := public.netz_motor_empfaenger(1, (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute);",
    zeile: "      v_empf := public.netz_profil_empfaenger(1, a.ablauf_id, (select x.nr from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute, v_empf);   -- lot P1 : weitergeben (hier : —)" },
  { funktion: "netz_motor_ausfuehren", wo: "nach",
    anker: "      v_empf := public.netz_motor_empfaenger(a.palier, v.funktion_id, v_heute);",
    zeile: "      v_empf := public.netz_profil_empfaenger(a.palier, a.ablauf_id, v.nr, v_heute, v_empf);   -- lot P1 : erinnern, paliers 1–2 (hier : —)" },
]);

/** Un corps (prosrc) + les lignes du lot P1 de cette fonction. Chaque ancre : exactement une fois, sinon une erreur. */
export function mitP1Zeilen(funktion, prosrc) {
  let zeilen = String(prosrc).split("\n");
  for (const z of P1_ZEILEN.filter((x) => x.funktion === funktion)) {
    const treffer = zeilen.map((l, i) => ((z.praefix ? l.startsWith(z.anker) : l === z.anker) ? i : -1)).filter((i) => i >= 0);
    if (treffer.length !== 1) throw new Error(`lot P1 : l'ancre de ${funktion} est trouvée ${treffer.length} fois (attendu : 1) — ${z.anker.trim().slice(0, 80)}`);
    const i = treffer[0];
    if (z.wo === "nach") zeilen = [...zeilen.slice(0, i + 1), z.zeile, ...zeilen.slice(i + 1)];
    else if (z.wo === "vor") zeilen = [...zeilen.slice(0, i), z.zeile, ...zeilen.slice(i)];
    else zeilen = [...zeilen.slice(0, i), z.zeile, ...zeilen.slice(i + 1)];
  }
  return zeilen.join("\n");
}

/** Le texte « create or replace » d'une fonction (pg_get_functiondef) dont le corps est remplacé par `body`. */
export function mitKoerper(def, alt, body) {
  const t = String(def);
  const i = t.indexOf(alt);
  if (i < 0 || t.indexOf(alt, i + 1) >= 0) throw new Error("lot P1 : corps introuvable dans la définition");
  return t.slice(0, i) + body + t.slice(i + alt.length);
}
