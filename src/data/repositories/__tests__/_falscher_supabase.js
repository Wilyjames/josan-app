// ============================================================
//  28.09.2026 · F3 — LE FAUX SUPABASE DES BANCS DE `stammdatenTabellen`.
//
//  IL EST AUSSI AVARE QUE LE VRAI, et c'est la leçon du n°447 (24.09) reprise
//  telle quelle : « le faux du banc était plus généreux que le vrai, donc le
//  piège était invisible au banc et certain à l'écran ». Trois avarices, et
//  chacune répare un mensonge possible.
//
//   ① LES CONSTRUCTEURS SONT DES THENABLES NUS. `supabase.from(…).upsert(…)`
//      ne rend pas une promesse : il rend un `PostgrestFilterBuilder`, qui
//      porte `then` et rien d'autre. Tout code qui y enchaîne `.catch` ou
//      `.finally` casse ici comme il casse dans un navigateur.
//
//   ② LES COLONNES `not null` REFUSENT. `mitarbeiter.name` n'a pas de défaut,
//      `funktionen`, `aktiv` et `gesperrte_funktionen` en ont un. Y envoyer
//      `null` doit produire un refus (23502) et non une ligne mutilée : c'est
//      exactement ce que `maZeileBauen` existe pour éviter, et sans ce refus
//      le banc ne mesurerait rien.
//
//   ③ `select` NE REND QUE LES COLONNES DEMANDEES. Rendre la ligne entière
//      laisserait passer un code qui lit une colonne qu'il n'a pas demandée —
//      le vrai, lui, rendrait `undefined`.
// ============================================================

const SPALTEN = {
  mitarbeiter: ["id", "source_key", "name", "tel", "email", "start_adresse", "geo",
    "funktionen", "eintritt", "austritt", "aktiv", "gesperrte_funktionen"],
  ma_funktionen: ["mitarbeiter_id", "funktion"],
  fuehrerscheine: ["mitarbeiter_id", "nummer", "klasse", "gueltig_bis", "geprueft_am",
    "geprueft_von", "privat_auto"],
  ansprechpartner: ["id", "baustelle_id", "name", "tel", "email", "funktion"],
  lohn_stundensaetze: ["id", "source_key", "mitarbeiter_ref", "art", "funktion", "satz", "gueltig_ab"],
  lohn_funktionszusaetze: ["id", "source_key", "funktion", "zusatz", "gueltig_ab"],
};

/** Les défauts que la base pose elle-même quand la colonne est OMISE. */
const DEFAULTS = {
  mitarbeiter: { funktionen: [], aktiv: true, gesperrte_funktionen: [] },
  fuehrerscheine: { klasse: "B", privat_auto: false },
  lohn_stundensaetze: { gueltig_ab: "1970-01-01" },
  lohn_funktionszusaetze: { gueltig_ab: "1970-01-01" },
};

/** Colonne `not null` : y poser explicitement `null` est un refus. */
const NICHT_NULL = {
  mitarbeiter: ["name", "funktionen", "aktiv", "gesperrte_funktionen"],
  ma_funktionen: ["mitarbeiter_id", "funktion"],
  fuehrerscheine: ["mitarbeiter_id", "klasse", "privat_auto"],
  ansprechpartner: ["baustelle_id", "name"],
  lohn_stundensaetze: ["mitarbeiter_ref", "art", "satz", "gueltig_ab"],
  lohn_funktionszusaetze: ["funktion", "zusatz", "gueltig_ab"],
};

let zaehler = 0;
const neueId = () => "uuid-" + String(++zaehler).padStart(8, "0");

/** Un thenable NU : `then` et rien d'autre. */
const bauwerk = (lauf) => ({
  then(aufloesen, ablehnen) { return Promise.resolve().then(lauf).then(aufloesen, ablehnen); },
});

/** Le même, mais filtrable : `.eq()` accumule avant que `then` n'exécute. */
function filterBau(lauf) {
  const filter = [];
  const obj = {
    eq(spalte, wert) { filter.push([spalte, wert]); return obj; },
    then(aufloesen, ablehnen) {
      return Promise.resolve().then(() => lauf(filter)).then(aufloesen, ablehnen);
    },
  };
  return obj;
}

export function falscherSupabase(anfang = {}) {
  const welt = {};
  for (const t of Object.keys(SPALTEN)) welt[t] = (anfang[t] || []).map((r) => ({ ...r }));
  const protokoll = [];

  const passt = (row, filter) => filter.every(([s, w]) => row[s] === w);
  const sicht = (row, spalten) => {
    const out = {};
    for (const s of spalten) out[s] = Object.prototype.hasOwnProperty.call(row, s) ? row[s] : null;
    return out;
  };
  const pruefe = (tabelle, row) => {
    for (const s of NICHT_NULL[tabelle] || [])
      if (row[s] === null || row[s] === undefined)
        return { message: '23502 null value in column "' + s + '" of relation "' + tabelle + '"' };
    return null;
  };
  const mitDefaults = (tabelle, row) => {
    const out = { ...(DEFAULTS[tabelle] || {}) };
    for (const [k, v] of Object.entries(row)) if (v !== undefined) out[k] = v;
    return out;
  };

  return {
    protokoll,
    welt,
    from(tabelle) {
      const spaltenListe = SPALTEN[tabelle];
      if (!spaltenListe) throw new Error("Tabelle unbekannt im Banc: " + tabelle);
      return {
        select(spalten) {
          const wunsch = String(spalten || "").split(",").map((s) => s.trim()).filter(Boolean);
          return filterBau((filter) => {
            protokoll.push({ tabelle, tat: "select", filter });
            return { data: welt[tabelle].filter((r) => passt(r, filter)).map((r) => sicht(r, wunsch)), error: null };
          });
        },
        upsert(row, opts) {
          return bauwerk(() => {
            const konflikt = String((opts && opts.onConflict) || "id").split(",").map((s) => s.trim());
            const voll = mitDefaults(tabelle, row);
            const fehler = pruefe(tabelle, voll);
            if (fehler) { protokoll.push({ tabelle, tat: "upsert", refus: fehler.message }); return { error: fehler }; }
            const alt = welt[tabelle].find((r) => konflikt.every((k) => r[k] === voll[k]));
            protokoll.push({ tabelle, tat: "upsert", schluessel: konflikt.map((k) => voll[k]).join("|") });
            // `on conflict do update` ne touche PAS une colonne absente de la
            // ligne proposée : c'est ce que fait Postgres, et le module s'y
            // appuie pour ne jamais effacer une valeur qu'il n'écrit pas.
            if (alt) { Object.assign(alt, row); return { error: null }; }
            welt[tabelle].push(spaltenListe.includes("id") ? { id: neueId(), ...voll } : voll);
            return { error: null };
          });
        },
        insert(row) {
          return bauwerk(() => {
            const voll = mitDefaults(tabelle, row);
            const fehler = pruefe(tabelle, voll);
            if (fehler) return { error: fehler };
            protokoll.push({ tabelle, tat: "insert" });
            welt[tabelle].push(spaltenListe.includes("id") ? { id: neueId(), ...voll } : voll);
            return { error: null };
          });
        },
        update(row) {
          return filterBau((filter) => {
            protokoll.push({ tabelle, tat: "update", filter });
            for (const r of welt[tabelle]) if (passt(r, filter)) Object.assign(r, row);
            return { error: null };
          });
        },
        delete() {
          return filterBau((filter) => {
            protokoll.push({ tabelle, tat: "delete", filter });
            welt[tabelle] = welt[tabelle].filter((r) => !passt(r, filter));
            return { error: null };
          });
        },
      };
    },
  };
}
