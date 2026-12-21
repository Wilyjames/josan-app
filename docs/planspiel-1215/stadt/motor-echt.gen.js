// GÉNÉRÉ par scripts/planspiel-1215/motor-bauen.mjs (entrée : scripts/planspiel-1215/motor-eingang.mjs), Stand 2026-12-15T14:34:17Z — ne pas éditer à la main. Le vrai code de l'app, empaqueté tel quel depuis : scripts/planspiel-1215/motor-eingang.mjs, src/lib/autopilot/autopilot.js, src/lib/hotfixLesbar1215.js, src/lib/ketten/abwesenheit.js, src/lib/ketten/auditProbe.js, src/lib/ketten/aufnahme.js, src/lib/ketten/baustellenende.js, src/lib/ketten/erneuerung.js, src/lib/ketten/kette.js, src/lib/ketten/neuerAuftrag.js, src/lib/schalterKarte.js, src/lib/zwilling/ablaufNetz.js, src/lib/zwilling/drahtLnOffenbach1208.js, src/lib/zwilling/drahtNkVerw1214.js, src/lib/zwilling/drahtResPsa1214.js, src/lib/zwilling/drahtT15.js, src/lib/zwilling/drahtT15bis.js, src/lib/zwilling/drahtVorschlaege.js, src/lib/zwilling/katalog.js, src/lib/zwilling/katalogModelle-1204.gen.json, src/lib/zwilling/katalogModelle.gen.json, src/lib/zwilling/netzBasis.js, src/lib/zwilling/netzKern.gen.json, src/lib/zwilling/verdrahtungKern.js, src/modules/tagesbericht/ablauf.js, src/modules/tagesbericht/profilEmpfang.js, src/modules/tagesbericht/wasWaere.js, src/modules/zwillingRegler/eineSeite/sollZieleRein.js, src/modules/zwillingRegler/leitstand/fristenWirken.js, src/modules/zwillingRegler/leitstand/kette.js, src/modules/zwillingRegler/leitstand/schalter.js, src/modules/zwillingRegler/leitstand/ziele.js, src/modules/zwillingRegler/messung/schaetzung.js, src/modules/zwillingRegler/q1Konzept/aktoren.js, src/modules/zwillingRegler/q1Konzept/q1Konzept.js, src/modules/zwillingRegler/q1Konzept/regelschleife.js, src/modules/zwillingRegler/q6/wirkungDatum.js, src/modules/zwillingRegler/reglerPremium/modellVoll.js, src/modules/zwillingRegler/selbst/selbst.js, src/modules/zwillingRegler/stundenKette.js, src/modules/zwillingRegler/vertretungVorschlag.js. Remplaçants (environnement) : src/data/backendFlag.js, src/supabase.js. Calendrier des jours ouvrés : pas dans le paquet. Notice : docs/planspiel-1215/stadt/MOTOR-ECHT.md
(function() {

//#region \0rolldown/runtime.js
	var __defProp = Object.defineProperty;
	var __esmMin = (fn, res, err) => () => {
		if (err) throw err[0];
		try {
			return fn && (res = fn(fn = 0)), res;
		} catch (e) {
			throw err = [e], e;
		}
	};
	var __exportAll = (all, no_symbols) => {
		let target = {};
		for (var name in all) {
			__defProp(target, name, {
				get: all[name],
				enumerable: true
			});
		}
		if (!no_symbols) {
			__defProp(target, Symbol.toStringTag, { value: "Module" });
		}
		return target;
	};

//#endregion

//#region src/lib/schalterKarte.js
	let leser$1 = null;
	/** Pose le lecteur : `() => carte` (objet clé → valeur). `null` le retire. */
	function schalterLeserSetzen(fn) {
		leser$1 = typeof fn === "function" ? fn : null;
	}
	/** Même contrat que backendFlag.readFromKarte : une carte (objet), {} si rien n'est lisible. */
	function readFromKarte$1() {
		if (!leser$1) return {};
		try {
			const k = leser$1();
			return k && typeof k === "object" ? k : {};
		} catch {
			return {};
		}
	}
	/** Même contrat que backendFlag.schalterAn : vrai seulement si la carte dit « an ». */
	function schalterAn$1(domain) {
		return readFromKarte$1()[domain] === "an";
	}

//#endregion
//#region \0zs:ersatz:src/data/backendFlag.js
	let karte = null;
	function schalterAn(domain) {
		return !!karte && karte[domain] === "an";
	}
	function readFromKarte() {
		return karte && typeof karte === "object" ? { ...karte } : {};
	}
	function _readFromFuerBank(neu) {
		karte = neu && typeof neu === "object" ? { ...neu } : null;
	}
	schalterLeserSetzen(readFromKarte);

//#endregion
//#region src/modules/zwillingRegler/q1Konzept/q1Konzept.js
	const Q1_SCHALTER = "zwilling:q1_konzept_1213";
	const q1KonzeptAn = () => {
		try {
			return schalterAn(Q1_SCHALTER) === true;
		} catch {
			return false;
		}
	};
	const num$1 = (v) => {
		const n = typeof v === "number" ? v : Number(String(v == null ? "" : v).replace(",", "."));
		return Number.isFinite(n) ? n : null;
	};
	const R1$4 = (x) => Math.round(x * 10) / 10;
	const R4 = (x) => Math.round(x * 1e4) / 1e4;
	/** Le maillon de la chaîne de l'heure que chaque règle de la file débloque (2 Geplant … 7 Bilanz). Une règle absente : aucun. */
	const REGEL_GLIED = Object.freeze({
		schicht_problem: 2,
		ma_nicht_planbar: 2,
		abwesenheit_offen: 2,
		pflicht_vor_einsatz: 2,
		nachweis_laeuft_ab: 2,
		unterkunft_fehlt: 2,
		fahrt_nach_planaenderung: 2,
		material_nicht_bereit: 2,
		fahrzeug_tuev_laeuft_ab: 2,
		fuehrerschein_laeuft_ab: 2,
		schicht_unbestaetigt: 3,
		konto_fehlt: 3,
		einweisung_fehlt: 4,
		ln_fehlt: 5,
		ln_abgelehnt: 5,
		lv_alarm: 7
	});
	/**
	* #47 (décision Z1, 13.12) · LE GOULOT = LE PLUS GRAND ÉCART AU SOLL : parmi les maillons mesurés dont le Soll est > 0, celui
	* dont l'Ist MESURÉ (jamais estimé) reste le plus loin sous « Soll × maillon 1 » (en heures). Un maillon à Soll 0 % n'est jamais le goulot ; aucun
	* maillon sous son Soll : pas de goulot.
	* @returns { engpass: nr | null, luecke_h: heures sous le Soll | null }
	*/
	function engpassNachSoll(kette, soll = {}) {
		const leer = {
			engpass: null,
			luecke_h: null
		};
		if (!kette || !Array.isArray(kette.glieder)) return leer;
		const g1 = kette.glieder[0];
		const basis = g1 && g1.gemessen ? num$1(g1.wirksam) : null;
		if (basis == null || !(basis > 0)) return leer;
		let best = null;
		for (const g of kette.glieder) {
			if (!g || g.nr === 1 || !g.gemessen || g.geschaetzt) continue;
			const s = soll && soll[g.nr] ? num$1(soll[g.nr].wert) : null;
			if (s == null || !(s > 0)) continue;
			const luecke = R1$4(basis * s - (num$1(g.wirksam) || 0));
			if (luecke > 0 && (!best || luecke > best.luecke)) best = {
				nr: g.nr,
				luecke
			};
		}
		return best ? {
			engpass: best.nr,
			luecke_h: best.luecke
		} : leer;
	}
	/** La chaîne avec le goulot du Soll (clé AN) : engpass remplacé, engpassLuecke posé. */
	const ketteMitSollEngpass = (kette, soll) => {
		const e = engpassNachSoll(kette, soll);
		return {
			...kette,
			engpass: e.engpass,
			engpassLuecke: e.luecke_h,
			sollLuecke: sollLuecken(kette, soll)
		};
	};
	/** Q1 #48 : l'écart au Soll (h) de CHAQUE maillon mesuré (jamais estimé), comme le goulot ; {} sans base mesurée. */
	function sollLuecken(kette, soll = {}) {
		const out = {};
		if (!kette || !Array.isArray(kette.glieder)) return out;
		const g1 = kette.glieder[0];
		const basis = g1 && g1.gemessen ? num$1(g1.wirksam) : null;
		if (basis == null || !(basis > 0)) return out;
		for (const g of kette.glieder) {
			if (!g || g.nr === 1 || !g.gemessen || g.geschaetzt) continue;
			const s = soll && soll[g.nr] ? num$1(soll[g.nr].wert) : null;
			if (s == null || !(s > 0)) continue;
			const l = R1$4(basis * s - (num$1(g.wirksam) || 0));
			if (l > 0) out[g.nr] = l;
		}
		return out;
	}
	const SYSTEM_REGELN = Object.freeze(["konto_fehlt"]);
	/** Les jours par défaut, si aucune Frist n'est réglée (les valeurs d'hier du FRISTEN_KATALOG). */
	const FRIST_HIER = Object.freeze({
		plan_bestaetigt: 2,
		ln_3t: 3
	});
	/**
	* #25 / #58 · Rang 4 : le Soll général DESCENDU à chaque maillon (et non plus copié sur les maillons ≥ 5).
	* Le Soll général G est la part des heures commandées qui doit arriver au bout. La perte permise (1 − G) se répartit
	* entre les maillons comme la perte des valeurs de départ (ch. 11) : le maillon nr garde 1 − (1 − G) × perte_départ(nr) / perte_départ(7),
	* jamais moins que G. Avec G = 95 % : 100 % planifiées, 97 % confirmées, 97 % effectuées, 95 % prouvées — l'exemple du concept.
	* @param g      le Soll général (part 0..1)
	* @param start  les valeurs de départ { [nr]: part } (STARTWERTE de stundenKette.js)
	* @returns { [nr 2..7]: part } | null (G illisible)
	*/
	function gesamtAbgeleitet(g, start = {}) {
		const G = num$1(g);
		if (G == null || !(G > 0) || G > 1) return null;
		const ende = num$1(start[7]);
		const total = ende != null ? 1 - ende : 0;
		const out = {};
		for (const nr of [
			2,
			3,
			4,
			5,
			6,
			7
		]) {
			const sv = num$1(start[nr]);
			const teil = total > 0 && sv != null ? Math.min(1, Math.max(0, (1 - sv) / total)) : 1;
			out[nr] = R4(Math.max(G, 1 - (1 - G) * teil));
		}
		return out;
	}
	/**
	* #5 · « Les objectifs des profils ne sont plus indépendants : ce sont les parts de chaque profil dans l'objectif général. »
	* La perte que chaque maillon a le droit de faire, en heures, descendue du Soll de la chaîne : Soll(nr − 1) − Soll(nr), × maillon 1.
	* @param soll   sollJeGliederVoll() → { [nr]: { wert } }
	* @param basis  les heures du maillon 1 (commandées) de la fenêtre
	* @returns { [nr 2..7]: heures permises } | {} (sans base)
	*/
	function verlustBudget(soll = {}, basis = null) {
		const b = num$1(basis);
		if (b == null || !(b > 0)) return {};
		const out = {};
		let vorher = 1;
		for (const nr of [
			2,
			3,
			4,
			5,
			6,
			7
		]) {
			const w = soll[nr] && num$1(soll[nr].wert) != null ? num$1(soll[nr].wert) : vorher;
			out[nr] = R1$4(Math.max(0, vorher - w) * b);
			vorher = Math.min(vorher, w);
		}
		return out;
	}
	/** #5 · Les règles du Teamleiter (ch. 11 : Abläufe, tâches) : il ne tient ni maillon ni condition (tableaux du ch. 3), ses
	*  écarts remontent en heures bloquées quand le fait porte une Schicht. */
	const TEAMLEITER_REGELN = Object.freeze([
		"kette_schritt_wartet",
		"aufgabe_blockiert",
		"aufgabe_ueberfaellig"
	]);

//#endregion
//#region src/modules/zwillingRegler/leitstand/schalter.js
	const FRISTEN_SCHALTER = "zwilling:fristen_wirken_1213";
	const fristenWirkenAn = () => {
		try {
			return schalterAn(FRISTEN_SCHALTER) === true;
		} catch {
			return false;
		}
	};

//#endregion
//#region \0zs:ersatz:src/supabase.js
	var supabase_exports = /* @__PURE__ */ __exportAll({ supabase: () => supabase });
	var supabase;
	var init_supabase = __esmMin((() => {
		supabase = { rpc: async () => ({
			data: null,
			error: {
				code: "ZS_OHNE_SERVER",
				message: ""
			}
		}) };
	}));

//#endregion
//#region src/modules/zwillingRegler/leitstand/fristenWirken.js
	const FRISTEN_HALTEN_MS = 600 * 1e3;
	let FRISTEN = null;
	let GELESEN_AM = 0;
	let LAEUFT = null;
	let VERWEIGERT = false;
	/** La session ouverte par l'onglet « Mitarbeiter » (choix rangé par AuthGate, josan:anmelde-welt) : zwilling_fristen_wirksam
	*  est une porte du bureau (zwilling_leitstand_garde) — elle y répond 403. Sans choix rangé : comme avant. */
	function maWelt() {
		try {
			const w = JSON.parse(globalThis.localStorage?.getItem("josan:anmelde-welt") || "null");
			return !!(w && w.welt === "mitarbeiter");
		} catch {
			return false;
		}
	}
	/** Pose les Fristen lues (bancs, ou après une lecture) ; null les oublie. */
	function fristenSetzen(liste, jetzt = Date.now()) {
		FRISTEN = Array.isArray(liste) ? liste.filter((f) => f && f.art && f.element) : null;
		GELESEN_AM = FRISTEN ? jetzt : 0;
	}
	const fristenStand = () => FRISTEN;
	async function lesen$1() {
		try {
			const { supabase } = await Promise.resolve().then(() => (init_supabase(), supabase_exports));
			const { data, error } = await supabase.rpc("zwilling_fristen_wirksam", {});
			if (!error && data && Array.isArray(data.fristen)) fristenSetzen(data.fristen);
			else if (error && (error.code === "42501" || Number(error.status) === 403)) VERWEIGERT = true;
		} catch {} finally {
			LAEUFT = null;
		}
	}
	/** Lance une lecture en arrière-plan si la clé est allumée et que le cache est vide ou trop vieux. */
	function fristenAuffrischen(jetzt = Date.now()) {
		if (!fristenWirkenAn() || LAEUFT || VERWEIGERT || maWelt()) return;
		if (FRISTEN && jetzt - GELESEN_AM < 6e5) return;
		if (typeof window === "undefined") return;
		LAEUFT = lesen$1();
	}
	/** La Frist réglée qui vaut, ou null. */
	function fristGefunden(art, element, { projekt = null, profil = null } = {}, liste = FRISTEN) {
		const l = (Array.isArray(liste) ? liste : []).filter((f) => f.art === art && f.element === element && f.aktiv !== false);
		const pk = (Array.isArray(projekt) ? projekt : [projekt]).map((x) => x == null ? "" : String(x).trim()).filter(Boolean);
		return profil && l.find((f) => f.portee === "profil" && f.portee_ref === profil) || pk.length && l.find((f) => f.portee === "projekt" && pk.includes(f.portee_ref)) || l.find((f) => f.portee === "firma") || null;
	}
	/**
	* @param hier   la valeur codée d'hier (rendue telle quelle clé AUS, Frist absente, unité différente)
	* @param opt    { einheit: "werktage" | "tage" | "stunden" (attendue), projekt, profil }
	*/
	function fristWirkt(art, element, hier, { einheit = "werktage", projekt = null, profil = null } = {}) {
		if (!fristenWirkenAn()) return hier;
		fristenAuffrischen();
		const f = fristGefunden(art, element, {
			projekt,
			profil
		});
		if (!f || f.einheit !== einheit) return hier;
		const w = Number(f.wert);
		return Number.isFinite(w) && w > 0 ? w : hier;
	}
	const FRISTEN_PORTEE_SCHALTER = "zwilling:fristen_portee_1213";
	/** Les Fristen connues (sorte, élément, unité attendue, valeur d'hier, où elles agissent) — l'onglet « Fristen » du Regler. */
	const FRISTEN_KATALOG = Object.freeze([
		{
			art: "schritt",
			element: "<modell>#<nr>",
			einheit: "werktage",
			hier: null,
			wo: "Abläufe: Frist eines Schritts in der App und im Netz (sonst die des Modells)"
		},
		{
			art: "vorwarnung",
			element: "abfahrt",
			einheit: "stunden",
			hier: 72,
			wo: "Entscheidungen: Dringlichkeit vor Schichtbeginn"
		},
		{
			art: "objektiv",
			element: "entscheidung_2t",
			einheit: "werktage",
			hier: 2,
			wo: "Ziel Geschäftsführung: Entscheidungen"
		},
		{
			art: "objektiv",
			element: "blockiert_2t",
			einheit: "tage",
			hier: 2,
			wo: "Ziel Teamleiter: blockierte Aufgaben"
		},
		{
			art: "objektiv",
			element: "plan_bestaetigt",
			einheit: "tage",
			hier: 2,
			wo: "Ziel Einsatzleitung: Plan vor Wochenbeginn"
		},
		{
			art: "objektiv",
			element: "abwesenheit_tag",
			einheit: "tage",
			hier: 1,
			wo: "Ziel Einsatzleitung: Abwesenheit qualifiziert"
		},
		{
			art: "objektiv",
			element: "vorschuss_2t",
			einheit: "werktage",
			hier: 2,
			wo: "Ziel Lohn: Vorschüsse"
		},
		{
			art: "objektiv",
			element: "ln_3t",
			einheit: "werktage",
			hier: 3,
			wo: "Ziel LN: Versand nach der Woche"
		},
		{
			art: "objektiv",
			element: "ruecklauf_2t",
			einheit: "werktage",
			hier: 2,
			wo: "Ziel LN: Rücklauf geprüft"
		},
		{
			art: "objektiv",
			element: "beleg_48h",
			einheit: "stunden",
			hier: 48,
			wo: "Ziel Kraftstoff: Tankbeleg geprüft"
		},
		{
			art: "objektiv",
			element: "nk_5t",
			einheit: "werktage",
			hier: 5,
			wo: "Ziel QM: Nichtkonformität bewertet"
		}
	]);
	const F2B_FRISTEN_SCHALTER = "zwilling:f2b_fristen_1213";
	const f2bFristenAn = () => {
		try {
			return schalterAn(F2B_FRISTEN_SCHALTER) === true;
		} catch {
			return false;
		}
	};
	const F2B_FRISTEN = Object.freeze([
		{
			art: "relance",
			element: "netz:erinnerung",
			einheit: "werktage",
			hier: 1,
			wo: "Netz: Erinnerung nach Fristablauf"
		},
		{
			art: "relance",
			element: "netz:vertretung",
			einheit: "werktage",
			hier: 2,
			wo: "Netz: an die Vertretung"
		},
		{
			art: "relance",
			element: "netz:leitung",
			einheit: "werktage",
			hier: 3,
			wo: "Netz: an die Leitung"
		},
		{
			art: "relance",
			element: "netz:gf",
			einheit: "werktage",
			hier: 5,
			wo: "Netz: an die Geschäftsführung"
		},
		{
			art: "relance",
			element: "aufgabe_eskalation",
			einheit: "stunden",
			hier: 24,
			wo: "Aufgaben: „Aufgabe eskaliert“ ohne Rückmeldung"
		},
		{
			art: "relance",
			element: "bestaetigung:1",
			einheit: "tage",
			hier: 1,
			wo: "Bestätigung: erste Erinnerung"
		},
		{
			art: "relance",
			element: "bestaetigung:2",
			einheit: "tage",
			hier: 3,
			wo: "Bestätigung: zweite Erinnerung"
		},
		{
			art: "relance",
			element: "bestaetigung_einsatzplanung:1",
			einheit: "tage",
			hier: 1,
			wo: "Einsatzplanung bestätigen: erste Erinnerung"
		},
		{
			art: "relance",
			element: "bestaetigung_einsatzplanung:2",
			einheit: "tage",
			hier: 3,
			wo: "Einsatzplanung bestätigen: zweite Erinnerung"
		},
		{
			art: "vorwarnung",
			element: "fahrzeug_tuev_laeuft_ab#1",
			einheit: "tage",
			hier: 60,
			wo: "Fuhrpark: TÜV, erste Vorwarnung"
		},
		{
			art: "vorwarnung",
			element: "fahrzeug_tuev_laeuft_ab#2",
			einheit: "tage",
			hier: 30,
			wo: "Fuhrpark: TÜV, zweite Vorwarnung"
		},
		{
			art: "vorwarnung",
			element: "fahrzeug_tuev_laeuft_ab#3",
			einheit: "tage",
			hier: 7,
			wo: "Fuhrpark: TÜV, letzte Vorwarnung"
		},
		{
			art: "vorwarnung",
			element: "fuehrerschein_laeuft_ab#1",
			einheit: "tage",
			hier: 60,
			wo: "Fuhrpark: Führerschein, erste Vorwarnung"
		},
		{
			art: "vorwarnung",
			element: "fuehrerschein_laeuft_ab#2",
			einheit: "tage",
			hier: 30,
			wo: "Fuhrpark: Führerschein, zweite Vorwarnung"
		},
		{
			art: "vorwarnung",
			element: "fuehrerschein_laeuft_ab#3",
			einheit: "tage",
			hier: 7,
			wo: "Fuhrpark: Führerschein, letzte Vorwarnung"
		}
	]);
	/** Le palier « dringend » de F2B : l'avance d'alerte du TÜV et du Führerschein lue par l'app (Q1 #65/#70). */
	const FUHRPARK_FRIST_ELEMENT = Object.freeze({
		tuev: "fahrzeug_tuev_laeuft_ab#2",
		fuehrerschein: "fuehrerschein_laeuft_ab#2"
	});
	/** Les Fristen connues ajoutées par Q1 (chacune a son lecteur dans l'app — nommé dans « wo »). */
	const Q1_FRISTEN = Object.freeze([
		{
			art: "vorwarnung",
			element: "nachweis",
			einheit: "tage",
			hier: 30,
			wo: "Vorschau: Nachweise vor Ablauf melden (ohne Einstellung: Stammdaten, sonst 30 Tage)"
		},
		{
			art: "relance",
			element: "nachtrag",
			einheit: "tage",
			hier: 14,
			wo: "Projekte: Nachtrag ohne Entscheidung nachfassen (ohne Einstellung im Projekt)"
		},
		{
			art: "veraltet",
			element: "messung",
			einheit: "stunden",
			hier: 24,
			wo: "Zwilling: Messung gilt als veraltet"
		}
	]);
	/** Le catalogue montré par le Regler : celui d'hier, plus les Fristen de F2B et de Q1, chacune sous sa clé (toutes
	*  éteintes : FRISTEN_KATALOG lui-même). */
	const fristenKatalog = () => {
		const f2b = f2bFristenAn(), q1 = q1KonzeptAn();
		return f2b || q1 ? [
			...FRISTEN_KATALOG,
			...f2b ? F2B_FRISTEN : [],
			...q1 ? Q1_FRISTEN : []
		] : FRISTEN_KATALOG;
	};
	/** fristWirkt, seulement sous la clé Q1 (les lecteurs ajoutés par Q1) : AUS, la valeur d'hier telle quelle. */
	function q1FristWirkt(art, element, hier, opt = {}) {
		if (!q1KonzeptAn()) return hier;
		return fristWirkt(art, element, hier, opt);
	}
	/** HF1 ligne 12 (13.12) : la Stellschraube des huit conditions — combien de jours à l'avance elles bloquent des heures.
	*  Hors de FRISTEN_KATALOG (la liste de l'onglet Fristen reste celle d'hier) ; montrée sur la page des Glieder, réglée par
	*  la même porte (l'onglet Fristen, élément libre). */
	const BEDINGUNG_FRISTEN = Object.freeze([{
		art: "vorwarnung",
		element: "bedingung_vorlauf",
		einheit: "tage",
		hier: 28,
		wo: "Bedingungen: Vorlauf der Prüfung (alle acht)"
	}]);

//#endregion
//#region src/modules/zwillingRegler/stundenKette.js
	const STUNDENKETTE_SCHALTER = "zwilling:stundenkette_1213";
	/** Les 7 maillons (concept ch. 3) : numéro, clé, libellé allemand, profil qui le tient, module. */
	const GLIEDER = Object.freeze([
		{
			nr: 1,
			key: "beauftragt",
			label: "Beauftragt",
			profil: "projektmanager",
			modul: "Projekte"
		},
		{
			nr: 2,
			key: "geplant",
			label: "Geplant",
			profil: "einsatzleiter",
			modul: "Einsatzsteuerung"
		},
		{
			nr: 3,
			key: "bestaetigt",
			label: "Bestätigt",
			profil: "einsatzleiter",
			modul: "Bestätigung"
		},
		{
			nr: 4,
			key: "durchgefuehrt",
			label: "Durchgeführt",
			profil: "einsatzleiter",
			modul: "Durchführung"
		},
		{
			nr: 5,
			key: "nachgewiesen",
			label: "Nachgewiesen",
			profil: "lnb",
			modul: "Leistungsnachweise"
		},
		{
			nr: 6,
			key: "freigegeben",
			label: "Freigegeben",
			profil: "lohn",
			modul: "Zeitbefund, Abschluss"
		},
		{
			nr: 7,
			key: "bilanz",
			label: "Bilanz",
			profil: "projektmanager",
			modul: "Projekte, Statistik"
		}
	].map(Object.freeze));
	/** Les 8 conditions (concept ch. 3) et les règles de la file qui les portent. `stunden: false` : condition de gestion. */
	const BEDINGUNGEN = Object.freeze([
		{
			key: "person_regel",
			label: "Person in Regel",
			profil: "verwaltung",
			regeln: [
				"pflicht_vor_einsatz",
				"nachweis_laeuft_ab",
				"ma_nicht_planbar"
			],
			stunden: true
		},
		{
			key: "einweisung",
			label: "Person eingewiesen",
			profil: "qm",
			regeln: ["einweisung_fehlt"],
			stunden: true
		},
		{
			key: "fahrzeug",
			label: "Fahrzeug und Fahrer",
			profil: "fuhrpark",
			regeln: [
				"fahrzeug_tuev_laeuft_ab",
				"fuehrerschein_laeuft_ab",
				"fahrzeug_bedarf"
			],
			stunden: true
		},
		{
			key: "fahrt",
			label: "Fahrt",
			profil: "fahrgemeinschaft",
			regeln: ["fahrt_nach_planaenderung"],
			stunden: true
		},
		{
			key: "unterkunft",
			label: "Unterkunft",
			profil: "unterkunft",
			regeln: ["unterkunft_fehlt"],
			stunden: true
		},
		{
			key: "material",
			label: "Material",
			profil: "material",
			regeln: [
				"material_nicht_bereit",
				"material_rueckgabe_ueberfaellig",
				"bestand_niedrig"
			],
			stunden: true
		},
		{
			key: "kraftstoff",
			label: "Kraftstoff",
			profil: "kraftstoff",
			regeln: ["kraftstoff_offen", "beleg_fehlt"],
			stunden: false
		},
		{
			key: "system",
			label: "System",
			profil: "master",
			regeln: [],
			stunden: false
		}
	].map(Object.freeze));
	const R1$3 = (x) => Math.round(x * 10) / 10;
	const zahl$1 = (x) => typeof x === "number" && Number.isFinite(x) ? x : null;
	/**
	* @param messung { glieder: { [nr]: { stunden:number|null, quelle?, stand?, geschaetzt? } } }
	* @returns { glieder:[{nr,key,label,profil,stunden,wirksam,verlust,gemessen,quelle,stand,geschaetzt}], basis, ende, luecke, engpass, vollstaendig }
	*   `wirksam` : la valeur bornée par le maillon mesuré précédent ; `verlust` : sa perte (0 si non mesuré).
	*   Invariant : luecke === Σ verlust === basis − ende (aucun double compte, rien n'échappe).
	*/
	function ketteRechnen(messung = {}) {
		const roh = messung && messung.glieder || {};
		let vorher = null;
		const glieder = GLIEDER.map((g) => {
			const m = roh[g.nr] || {};
			const h = zahl$1(m.stunden);
			const gemessen = h !== null && h >= 0;
			let wirksam = null, verlust = 0;
			if (gemessen) {
				wirksam = vorher === null ? h : Math.min(h, vorher);
				verlust = vorher === null ? 0 : R1$3(vorher - wirksam);
				vorher = wirksam;
			}
			return {
				...g,
				stunden: gemessen ? R1$3(h) : null,
				wirksam: wirksam === null ? null : R1$3(wirksam),
				verlust,
				gemessen,
				quelle: m.quelle || null,
				stand: m.stand || null,
				geschaetzt: m.geschaetzt === true
			};
		});
		const gem = glieder.filter((g) => g.gemessen);
		const basis = gem.length ? gem[0].wirksam : null;
		const ende = gem.length ? gem[gem.length - 1].wirksam : null;
		const luecke = gem.length ? R1$3(glieder.reduce((s, g) => s + g.verlust, 0)) : null;
		let engpass = null;
		for (const g of glieder) if (g.verlust > 0 && (!engpass || g.verlust > engpass.verlust)) engpass = g;
		return {
			glieder,
			basis,
			ende,
			luecke,
			engpass: engpass ? engpass.nr : null,
			vollstaendig: gem.length === GLIEDER.length
		};
	}
	/** La chaîne de plusieurs projets, additionnée maillon par maillon ; l'écart général = Σ des écarts des projets. */
	function ketteSumme(jeProjekt = {}) {
		const projekte = Object.entries(jeProjekt).map(([projekt, messung]) => ({
			projekt,
			...ketteRechnen(messung)
		}));
		const glieder = GLIEDER.map((g) => {
			const teile = projekte.map((p) => p.glieder[g.nr - 1]);
			const gemessen = teile.some((t) => t.gemessen);
			return {
				...g,
				gemessen,
				stunden: gemessen ? R1$3(teile.reduce((s, t) => s + (t.stunden || 0), 0)) : null,
				wirksam: gemessen ? R1$3(teile.reduce((s, t) => s + (t.wirksam || 0), 0)) : null,
				verlust: R1$3(teile.reduce((s, t) => s + t.verlust, 0)),
				geschaetzt: teile.some((t) => t.geschaetzt),
				stand: teile.map((t) => t.stand).filter(Boolean).sort()[0] || null,
				quelle: teile.map((t) => t.quelle).find(Boolean) || null,
				jeProjekt: projekte.filter((p) => p.glieder[g.nr - 1].verlust > 0).map((p) => ({
					projekt: p.projekt,
					verlust: p.glieder[g.nr - 1].verlust
				})).sort((a, b) => b.verlust - a.verlust)
			};
		});
		const luecke = projekte.length ? R1$3(projekte.reduce((s, p) => s + (p.luecke || 0), 0)) : null;
		let engpass = null;
		for (const g of glieder) if (g.verlust > 0 && (!engpass || g.verlust > engpass.verlust)) engpass = g;
		return {
			glieder,
			luecke,
			engpass: engpass ? engpass.nr : null,
			projekte
		};
	}
	const FRISCH_STUNDEN = 24;
	function frische(stand, jetzt = /* @__PURE__ */ new Date(), grenzeStunden = q1FristWirkt("veraltet", "messung", 24, { einheit: "stunden" })) {
		const t = stand ? Date.parse(stand) : NaN;
		const j = jetzt instanceof Date ? jetzt.getTime() : Date.parse(jetzt);
		if (!Number.isFinite(t) || !Number.isFinite(j)) return {
			stufe: "unbekannt",
			minuten: null
		};
		const min = Math.max(0, Math.round((j - t) / 6e4));
		return {
			stufe: min > grenzeStunden * 60 ? "veraltet" : "frisch",
			minuten: min
		};
	}
	function frischeText(f) {
		if (!f || f.minuten == null) return "Stand unbekannt";
		if (f.minuten < 2) return "gerade eben";
		if (f.minuten < 60) return `vor ${f.minuten} Min.`;
		const h = Math.round(f.minuten / 60);
		if (h < 48) return `vor ${h} Std.`;
		return `vor ${Math.round(h / 24)} Tagen`;
	}
	const SOLL_QUELLEN = Object.freeze([
		{
			rang: 1,
			key: "leitung",
			label: "Von der Leitung festgelegt"
		},
		{
			rang: 2,
			key: "vertrag",
			label: "Aus dem Vertrag (LV)"
		},
		{
			rang: 3,
			key: "fristen",
			label: "Aus bekannten Fristen"
		},
		{
			rang: 4,
			key: "gesamt",
			label: "Aus dem Gesamt-Soll abgeleitet"
		},
		{
			rang: 5,
			key: "historie",
			label: "Bester gehaltener Wert (Historie)"
		},
		{
			rang: 6,
			key: "start",
			label: "Startwert des Konzepts"
		}
	].map(Object.freeze));
	/** Le premier candidat présent dans l'ordre des rangs. `kandidaten` : { leitung, vertrag, fristen, gesamt, historie, start }. */
	function sollAbleiten(kandidaten = {}) {
		for (const q of SOLL_QUELLEN) {
			const c = kandidaten[q.key];
			const w = c && typeof c === "object" ? zahl$1(c.wert) : zahl$1(c);
			if (w !== null) return {
				wert: w,
				quelle: q.key,
				rang: q.rang,
				label: q.label,
				stand: c && c.stand || null,
				bestaetigt: !!(c && c.bestaetigt)
			};
		}
		return null;
	}
	/** Historie : la médiane des quatre meilleures semaines sur les douze dernières (le meilleur niveau DÉJÀ tenu). */
	function historienSoll(werte = [], { hoeherBesser = true } = {}) {
		const w = (Array.isArray(werte) ? werte : []).slice(-12).map(zahl$1).filter((x) => x !== null);
		if (w.length < 4) return null;
		const beste = w.sort((a, b) => hoeherBesser ? b - a : a - b).slice(0, 4).sort((a, b) => a - b);
		return Math.round((beste[1] + beste[2]) / 2 * 1e4) / 1e4;
	}
	/** Le Soll général descendu à un maillon : la part visée (0..1) appliquée au maillon 1 mesuré. */
	function sollJeGlied(basis, anteil) {
		const b = zahl$1(basis), a = zahl$1(anteil);
		return b === null || a === null ? null : R1$3(b * a);
	}
	/** Startwerte (concept ch. 11) : la part des heures beauftragées qui doit atteindre chaque maillon. */
	const STARTWERTE = Object.freeze({
		2: 1,
		3: .97,
		4: .97,
		5: .95,
		6: .95,
		7: .95
	});

//#endregion
//#region src/modules/zwillingRegler/messung/schaetzung.js
	const SCHAETZ_GLIEDER = Object.freeze([
		4,
		5,
		6
	]);
	const SCHAETZ_PRAEFIX = "Schätzung";
	/** Un maillon de la chaîne calculée qui n'est qu'une estimation de l'observateur (jamais compté comme mesuré). */
	const istSchaetzung = (g) => !!(g && g.geschaetzt && typeof g.quelle === "string" && g.quelle.startsWith("Schätzung"));

//#endregion
//#region src/modules/zwillingRegler/q6/wirkungDatum.js
	const WIRKUNG_DATUM_SCHALTER = "hotfix:wirkung_datum_1215";
	function wirkungDatumAn() {
		try {
			return schalterAn(WIRKUNG_DATUM_SCHALTER) === true;
		} catch {
			return false;
		}
	}
	/** Attache le lundi `montag` à la série `liste` (propriété non énumérable `wochen`, même longueur que la série). */
	function wocheMerken(liste, montag) {
		if (!Array.isArray(liste)) return liste;
		if (!Array.isArray(liste.wochen)) Object.defineProperty(liste, "wochen", {
			value: [],
			enumerable: false,
			writable: false,
			configurable: false
		});
		liste.wochen.push(String(montag));
		return liste;
	}
	/** La série datée d'un maillon : [{ montag, wert }] (anciennes d'abord) ; null si la série n'a pas ses lundis. */
	function datiert(anteile, nr) {
		const l = anteile ? anteile[nr] : null;
		if (!Array.isArray(l) || !Array.isArray(l.wochen) || l.wochen.length !== l.length) return null;
		return l.map((v, i) => ({
			montag: l.wochen[i],
			wert: Number(v)
		})).filter((x) => Number.isFinite(x.wert));
	}
	/** Jointure par lundi : { x, y, wochen } sur les semaines où les deux séries ont une valeur (anciennes d'abord). */
	function gemeinsam(a, b) {
		const by = new Map((b || []).map((p) => [p.montag, p.wert]));
		const x = [], y = [], wochen = [];
		for (const p of a || []) if (by.has(p.montag)) {
			x.push(p.wert);
			y.push(by.get(p.montag));
			wochen.push(p.montag);
		}
		return {
			x,
			y,
			wochen
		};
	}
	/** modellVoll.js#querWirkung, joint par date (les 4 dernières semaines de la source). `k` : { GLIEDER, R2 }. */
	function querWirkungDatiert(anteile, nr, k) {
		const quelle = (datiert(anteile, nr) || []).slice(-4);
		if (quelle.length < 2) return null;
		const out = [];
		for (const g of k.GLIEDER) {
			if (g.nr <= nr) continue;
			const ziel = datiert(anteile, g.nr);
			if (!ziel) continue;
			const m = gemeinsam(quelle, ziel);
			if (m.x.length < 2) continue;
			const r = m.y.reduce((s, v, i) => s + (m.x[i] > 0 ? Math.min(1, v / m.x[i]) : 0), 0) / m.x.length;
			out.push({
				nr: g.nr,
				label: g.label,
				pkt: k.R2(r),
				n: m.x.length
			});
		}
		return out.length ? out : null;
	}

//#endregion
//#region src/modules/zwillingRegler/eineSeite/sollZieleRein.js
/** La même clé que « Profil einstellen » (eineSeite.js, J2) — lue ici sans importer ses portes. */
	function eineSeiteSollAn() {
		try {
			return schalterAn("zwilling:regler_eine_seite_1213") === true;
		} catch {
			return false;
		}
	}
	const liste$7 = (v) => Array.isArray(v) ? v : [];
	/** Le Soll de la Leitung pour chaque condition (lecture zwilling_soll_lesen) → { [key]: { wert, einheit, stand } }. */
	function bedingungSollKarte(lesung) {
		const o = {};
		if (!lesung || lesung.fehler) return o;
		for (const s of liste$7(lesung.soll)) {
			const m = /^bedingung:([a-z_]+)$/.exec(String(s && s.ziel || ""));
			if (m && Number.isFinite(Number(s.wert))) o[m[1]] = {
				wert: Number(s.wert),
				einheit: s.einheit || "stunden",
				stand: s.stand || null
			};
		}
		return o;
	}

//#endregion
//#region src/modules/zwillingRegler/leitstand/kette.js
	const R1$2 = (x) => Math.round(x * 10) / 10;
	const num = (v) => {
		if (v == null || typeof v === "string" && !v.trim()) return null;
		const n = typeof v === "number" ? v : Number(String(v).replace(",", "."));
		return Number.isFinite(n) ? n : null;
	};
	const isoOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || "").slice(0, 10));
	const PROFIL_DER_REGEL = (() => {
		const m = {};
		for (const b of BEDINGUNGEN) for (const r of b.regeln) m[r] = b.profil;
		return m;
	})();
	/** Les parts hebdomadaires (maillon / maillon 1) depuis les lignes zwilling_kette_woche : { [nr]: [part…] } (anciennes d'abord). */
	function anteileAusHistorie(zeilen = []) {
		const jeWoche = /* @__PURE__ */ new Map();
		for (const z of Array.isArray(zeilen) ? zeilen : []) {
			if (!z || !isoOk(z.montag)) continue;
			const w = jeWoche.get(z.montag) || {};
			w[Number(z.glied)] = num(z.stunden);
			jeWoche.set(z.montag, w);
		}
		const out = {};
		const datum = wirkungDatumAn();
		for (const [montag, w] of [...jeWoche].sort((a, b) => a[0] < b[0] ? -1 : 1)) {
			const basis = w[1];
			if (!(basis > 0)) continue;
			for (const g of GLIEDER) if (g.nr > 1 && w[g.nr] != null) {
				(out[g.nr] ||= []).push(Math.min(1, w[g.nr] / basis));
				if (datum) wocheMerken(out[g.nr], montag);
			}
		}
		return out;
	}
	/** Le Soll de chaque maillon (part du maillon 1) dans l'ordre des 6 sources, avec l'historique et le contrat. */
	function sollJeGliederVoll(serverSoll = [], anteile = {}, { vertrag = {}, gemessen = null, fristen = null } = {}) {
		const q1 = q1KonzeptAn();
		const rang3 = fristen && q1 ? fristen : {};
		const leit = new Map((serverSoll || []).map((s) => [s.ziel, s]));
		const gesamt = leit.get("gesamt");
		const abgeleitet = q1 && gesamt && gesamt.einheit === "anteil" ? gesamtAbgeleitet(gesamt.wert, STARTWERTE) : null;
		const vertragVon = (nr) => {
			const v = vertrag ? vertrag[nr] : null;
			if (v == null) return null;
			if (typeof v === "object") return q1 && v.wert != null ? {
				wert: Number(v.wert),
				stand: v.stand || null
			} : null;
			return { wert: v };
		};
		const out = {};
		for (const g of GLIEDER) {
			if (g.nr === 1) continue;
			const l = leit.get(`glied:${g.nr}`);
			const s = sollAbleiten({
				leitung: l && l.einheit === "anteil" ? {
					wert: Number(l.wert),
					stand: l.stand,
					bestaetigt: l.art === "bestaetigt"
				} : null,
				vertrag: vertragVon(g.nr),
				fristen: rang3[g.nr] && rang3[g.nr].wert != null ? {
					wert: Number(rang3[g.nr].wert),
					stand: rang3[g.nr].stand || null
				} : null,
				gesamt: abgeleitet ? {
					wert: abgeleitet[g.nr],
					stand: gesamt.stand,
					abgeleitet: true
				} : gesamt && g.nr >= 5 && gesamt.einheit === "anteil" ? {
					wert: Number(gesamt.wert),
					stand: gesamt.stand
				} : null,
				historie: historienSoll(anteile[g.nr] || []) != null ? { wert: historienSoll(anteile[g.nr] || []) } : null,
				start: STARTWERTE[g.nr] != null ? { wert: STARTWERTE[g.nr] } : null
			});
			if (!s) continue;
			out[g.nr] = {
				...s,
				...sollBewertung(anteile[g.nr] || [], s.wert),
				messbar: gemessen ? gemessen.has(g.nr) : true
			};
		}
		if (q1) {
			let vorher = null, von = null;
			for (const g of GLIEDER) {
				const o = out[g.nr];
				if (!o) continue;
				if (vorher != null && Number(o.wert) > vorher) out[g.nr] = {
					...o,
					wert: vorher,
					gedeckelt: von,
					...sollBewertung(anteile[g.nr] || [], vorher)
				};
				vorher = Number(out[g.nr].wert);
				von = g.nr;
			}
		}
		return out;
	}
	/**
	* Ce que l'historique dit d'un Soll (parts 0..1, les plus récentes à la fin) :
	*   erreichbar  : la médiane des 4 meilleures des 12 dernières semaines (historienSoll), null sans 4 semaines ;
	*   gehalten    : le Soll tenu les 4 dernières semaines → proposition de resserrer (vers l'atteignable, au plus +2 points) ;
	*   nieErreicht : 8 semaines ou plus, jamais atteint → signal.
	*/
	function sollBewertung(werte = [], soll) {
		const w = (Array.isArray(werte) ? werte : []).map(num).filter((x) => x != null).slice(-12);
		const erreichbar = historienSoll(w);
		const s = num(soll);
		const gehalten = s != null && w.length >= 4 && w.slice(-4).every((x) => x >= s);
		const nieErreicht = s != null && w.length >= 8 && w.every((x) => x < s);
		let vorschlag = null;
		if (gehalten && erreichbar != null && erreichbar > s) vorschlag = Math.round(Math.min(1, erreichbar, s + .02) * 1e4) / 1e4;
		return {
			erreichbar,
			gehalten,
			nieErreicht,
			vorschlag,
			wochen: w.length
		};
	}
	/**
	* Le Soll des profils, descendu du Soll général : le profil qui tient le maillon nr a pour Soll « Soll(nr) × maillon 1 » (h),
	* son écart = ce qui manque à ce Soll ; son POIDS = sa perte / la Lücke générale. Les profils des conditions pèsent leurs
	* heures bloquées. → { [profil]: { soll_h, ist_h, verlust_h, gewicht, glieder:[nr…] } }
	*/
	function profilSollAusGesamt(kette, soll = {}, bedingungen = [], { leitung = null } = {}) {
		const bedSoll = leitung && eineSeiteSollAn() ? bedingungSollKarte({ soll: leitung }) : {};
		const out = {};
		if (!kette || !kette.glieder) return out;
		const basis = kette.glieder[0] && kette.glieder[0].gemessen ? kette.glieder[0].wirksam : null;
		const luecke = num(kette.luecke) || 0;
		for (const g of kette.glieder) {
			if (g.nr === 1 || !g.gemessen) continue;
			const s = soll[g.nr];
			const o = out[g.profil] ||= {
				soll_h: 0,
				ist_h: 0,
				verlust_h: 0,
				gewicht: 0,
				glieder: []
			};
			o.glieder.push(g.nr);
			if (s && basis != null) o.soll_h = sollJeGlied(basis, s.wert) || 0;
			o.ist_h = g.wirksam || 0;
			o.verlust_h = R1$2(o.verlust_h + (g.verlust || 0));
			if (istSchaetzung(g) && g.verlust > 0) o.geschaetzt = true;
		}
		for (const b of bedingungen || []) {
			if (!b || b.stunden == null || !(b.stunden > 0)) continue;
			const o = out[b.profil] ||= {
				soll_h: 0,
				ist_h: 0,
				verlust_h: 0,
				gewicht: 0,
				glieder: []
			};
			o.blockiert_h = R1$2((o.blockiert_h || 0) + b.stunden);
		}
		if (q1KonzeptAn()) {
			const budget = verlustBudget(soll, basis);
			for (const g of kette.glieder) {
				if (g.nr === 1 || !g.gemessen || !out[g.profil]) continue;
				const o = out[g.profil];
				o.budget_h = R1$2((o.budget_h || 0) + (budget[g.nr] || 0));
				if (soll[g.nr]) o.soll_quelle = soll[g.nr].quelle || null;
			}
			for (const b of bedingungen || []) {
				if (!b || !b.profil || b.gemessen === false) continue;
				const o = out[b.profil] ||= {
					soll_h: 0,
					ist_h: 0,
					verlust_h: 0,
					gewicht: 0,
					glieder: []
				};
				if (o.budget_h == null) o.budget_h = 0;
				o.blockiert_soll_h = 0;
				if (!o.soll_quelle) o.soll_quelle = "gesamt";
				if (o.blockiert_h == null) o.blockiert_h = 0;
			}
		}
		for (const b of bedingungen || []) {
			const bs = b && b.profil ? bedSoll[b.key] : null;
			if (!bs || bs.einheit !== "stunden" || !(bs.wert > 0) || !out[b.profil]) continue;
			const o = out[b.profil];
			o.blockiert_soll_h = R1$2((o.blockiert_soll_quelle === "leitung" ? o.blockiert_soll_h || 0 : 0) + bs.wert);
			o.blockiert_soll_quelle = "leitung";
		}
		const traegt = (o) => o.blockiert_soll_quelle === "leitung" ? Math.max(0, (o.blockiert_h || 0) - o.blockiert_soll_h) : o.blockiert_h || 0;
		const summe = Object.values(out).reduce((s, o) => s + o.verlust_h + traegt(o), 0) || luecke;
		for (const o of Object.values(out)) o.gewicht = summe > 0 ? Math.round((o.verlust_h + traegt(o)) / summe * 1e3) / 1e3 : 0;
		return out;
	}
	/** Les maillons mesurés (pour la garde du Soll) : un maillon sans mesure ne reçoit pas de Soll. */
	const messbareGlieder = (kette) => kette && kette.glieder ? kette.glieder.filter((g) => g.gemessen).map((g) => g.nr) : [];
	/** La ligne à écrire dans l'historique hebdomadaire : { montag, glieder: { [nr]: stunden|null } }. */
	function wochenZeile(montag, kette) {
		const g = {};
		for (const x of kette && kette.glieder || []) g[x.nr] = x.gemessen && !(x.offen > 0) ? x.wirksam : null;
		return {
			montag,
			glieder: g
		};
	}

//#endregion
//#region src/modules/zwillingRegler/reglerPremium/modellVoll.js
	const R1$1 = (x) => Math.round(x * 10) / 10;
	/**
	* Les maillons 2…7 comme objectifs : { glieder: [{ nr, key, label, profil, modul, ist, soll, quelle, erreichbar, verlauf,
	* gapPkt, stand, engpass, nieErreicht, enger }], gemessen, unter, engpass, ungemessen }.
	* `anteile` : { [nr]: [part 0..1…] } (anciennes d'abord) ; `soll` : sollJeGliederVoll().
	*/
	function gliederZiele(anteile = {}, soll = {}) {
		const glieder = GLIEDER.filter((g) => g.nr > 1).map((g) => {
			const w = (anteile && Array.isArray(anteile[g.nr]) ? anteile[g.nr] : []).filter((x) => Number.isFinite(Number(x))).map(Number);
			const s = soll ? soll[g.nr] : null;
			const ist = w.length ? w[w.length - 1] : null;
			const sw = s && Number.isFinite(Number(s.wert)) ? Number(s.wert) : null;
			const gapPkt = ist != null && sw != null ? R1$1((ist - sw) * 100) : null;
			const stand = ist == null ? "ungemessen" : gapPkt == null || gapPkt >= 0 ? "ok" : gapPkt > -5 ? "warn" : "gefahr";
			return {
				nr: g.nr,
				key: g.key,
				label: g.label,
				profil: g.profil,
				modul: g.modul,
				ist,
				soll: sw,
				quelle: s ? s.quelle : null,
				erreichbar: s && s.erreichbar != null ? Number(s.erreichbar) : null,
				verlauf: w.slice(-8),
				gapPkt,
				stand,
				engpass: false,
				nieErreicht: !!(s && s.nieErreicht),
				enger: !!(s && s.vorschlag != null),
				vorschlag: s && s.vorschlag != null ? Number(s.vorschlag) : null
			};
		});
		const gemessen = glieder.filter((g) => g.stand !== "ungemessen");
		const unter = gemessen.filter((g) => g.gapPkt != null && g.gapPkt < 0);
		const eng = unter.length ? unter.reduce((a, b) => b.gapPkt < a.gapPkt ? b : a) : null;
		if (eng) eng.engpass = true;
		return {
			glieder,
			gemessen: gemessen.length,
			unter: unter.length,
			engpass: eng ? eng.nr : null,
			ungemessen: glieder.filter((g) => g.stand === "ungemessen")
		};
	}
	/** La tendance d'un maillon en points : moyenne des 2 dernières semaines contre les 2 d'avant (null sans 4 semaines). */
	function gliedTrend(verlauf = []) {
		const w = (verlauf || []).map(Number).filter(Number.isFinite);
		if (w.length < 4) return null;
		const m = (a) => a.reduce((x, y) => x + y, 0) / a.length;
		return {
			werte: w.map((x) => x * 100),
			delta: R1$1((m(w.slice(-2)) - m(w.slice(-4, -2))) * 100)
		};
	}
	const FRIST_ARTEN = Object.freeze([
		["objektiv", "Ziel"],
		["schritt", "Schritt"],
		["relance", "Erinnerung"],
		["vorwarnung", "Vorwarnung"],
		["veraltet", "Veraltet nach"]
	]);
	const FRIST_PORTEES = Object.freeze([
		["firma", "Firma"],
		["projekt", "Projekt"],
		["profil", "Profil"]
	]);
	/**
	* Les Fristen connues, chacune avec ce qui est réglé : [{ art, element, einheit, hier, bereich, titel, eigene: [...], frei }].
	* Les réglées d'abord, puis l'ordre du catalogue. `frei` : la Frist se règle d'un geste (pas un modèle « <modell>#<nr> »).
	*/
	function fristenZeilen(liste = [], katalog = fristenKatalog()) {
		const eig = Array.isArray(liste) ? liste : [];
		return katalog.map((f, i) => {
			const [bereich, ...rest] = String(f.wo).split(": ");
			const eigene = eig.filter((x) => x && x.art === f.art && (f.element.includes("<") ? /#\d+$/.test(String(x.element)) : x.element === f.element));
			return {
				...f,
				i,
				bereich,
				titel: rest.join(": ") || f.wo,
				eigene,
				frei: !f.element.includes("<")
			};
		}).sort((a, b) => (b.eigene.length > 0) - (a.eigene.length > 0) || a.i - b.i);
	}
	const R2 = (x) => Math.round(x * 100) / 100;
	/** Effets croisés d'un point gagné sur le maillon `nr` : [{ nr, label, pkt }] (null sans 2 semaines communes mesurées). */
	function querWirkung(anteile = {}, nr) {
		if (wirkungDatumAn()) return querWirkungDatiert(anteile, nr, {
			GLIEDER,
			R2
		});
		const quelle = Array.isArray(anteile[nr]) ? anteile[nr].slice(-4) : [];
		if (quelle.length < 2) return null;
		const out = [];
		for (const g of GLIEDER) {
			if (g.nr <= nr) continue;
			const ziel = Array.isArray(anteile[g.nr]) ? anteile[g.nr].slice(-4) : [];
			const n = Math.min(quelle.length, ziel.length);
			if (n < 2) continue;
			const q = quelle.slice(-n);
			const r = ziel.slice(-n).reduce((s, x, i) => s + (q[i] > 0 ? Math.min(1, x / q[i]) : 0), 0) / n;
			out.push({
				nr: g.nr,
				label: g.label,
				pkt: R2(r)
			});
		}
		return out.length ? out : null;
	}
	/** Le Soll général comme objectif : { bis, ist, soll, quelle, erreichbar, gapPkt } ; null sans maillon mesuré. */
	function gesamtZiel(anteile = {}, serverSoll = []) {
		const mess = GLIEDER.filter((g) => g.nr > 1 && Array.isArray(anteile[g.nr]) && anteile[g.nr].length);
		if (!mess.length) return null;
		const letzte = mess[mess.length - 1];
		const w = anteile[letzte.nr].map(Number).filter(Number.isFinite);
		const ist = w[w.length - 1];
		const g = (Array.isArray(serverSoll) ? serverSoll : []).find((s) => s && s.ziel === "gesamt" && s.einheit === "anteil");
		const soll = g ? Number(g.wert) : null;
		const beste = w.slice(-12).sort((a, b) => b - a).slice(0, 4);
		const erreichbar = w.length >= 4 ? R2((beste[1] + beste[2]) / 2 * 100) / 100 : null;
		return {
			bis: letzte.nr,
			bisLabel: letzte.label,
			ist,
			soll,
			quelle: g ? "leitung" : null,
			erreichbar,
			gapPkt: soll == null ? null : Math.round((ist - soll) * 1e3) / 10
		};
	}

//#endregion
//#region src/lib/zwilling/netzBasis.js
	const text$4 = (v) => v == null ? "" : String(v).trim();
	const liste$6 = (v) => Array.isArray(v) ? v.filter(Boolean) : [];
	const istObjekt$1 = (v) => !!v && typeof v === "object" && !Array.isArray(v);
	/** Les sources que le réseau lit. Chacune peut manquer (`null`) : elle est alors nommée, jamais devinée. */
	const NETZ_QUELLEN = Object.freeze([
		"funktionen",
		"aufgaben",
		"ablaeufe",
		"signalRegeln",
		"ketten",
		"verknuepfungen"
	]);
	/** Les sortes de nœuds. */
	const KNOTEN = Object.freeze({
		FUNKTION: "funktion",
		AUFGABE: "aufgabe",
		ABLAUF: "ablauf",
		SCHRITT: "schritt",
		SIGNAL: "signal",
		KETTE: "kette"
	});
	/**
	* Les sortes de liens. Les trois premiers sont LUS dans les sources ; les deux derniers sont DÉCLARÉS
	* (`verknuepfungen`) et ne servent qu'à lire et simuler (P5).
	*  · traegt     funktion → aufgabe          la fonction porte cette Aufgabe (Stamm)
	*  · fuehrt     signal → funktion/aufgabe   la règle du signal (SIGNAL_VORSCHLAEGE)
	*  · schritt    ablauf → schritt → funktion l'étape n de l'Ablauf, portée par la fonction
	*  · startet    signal → ablauf             ce signal PROPOSE de démarrer cet Ablauf
	*  · meldet     ablauf (fin) → signal       la fin de cet Ablauf produit ce signal
	*  · ergaenzt   ablauf → kette              l'Ablauf complète une chaîne du code (« Ergänzung zur Kette »)
	*/
	const KANTE = Object.freeze({
		TRAEGT: "traegt",
		FUEHRT: "fuehrt",
		SCHRITT: "schritt",
		STARTET: "startet",
		MELDET: "meldet",
		ERGAENZT: "ergaenzt"
	});
	const VERKNUEPFUNG_ARTEN = Object.freeze([
		KANTE.STARTET,
		KANTE.MELDET,
		KANTE.ERGAENZT
	]);
	function normFunktion(f) {
		if (!istObjekt$1(f) || !text$4(f.id)) return null;
		return {
			id: text$4(f.id),
			name: text$4(f.name) || text$4(f.id),
			abteilung: text$4(f.abteilung_id || f.abteilung) || null,
			position: Number.isFinite(Number(f.position)) ? Number(f.position) : null,
			archiviert: !!(f.archiviert || f.archiviert_am)
		};
	}
	const TAG_RE = /^\d{4}-\d{2}-\d{2}$/;
	/**
	* Une Aufgabe est INACTIVE au jour `stichtag` si elle est archivée, si son `gueltig_bis` est PASSÉ (strictement
	* avant le jour : elle vaut encore le jour même, comme le filtre du serveur « gueltig_bis null ou ≥ aujourd'hui »)
	* ou si son `gueltig_ab` n'est pas encore atteint. Sans `stichtag`, les bornes de validité ne sont PAS jugées
	* (aucune horloge ici) : seule l'archive compte, et `gueltigkeit_beurteilt` le dit.
	* (Coordinateur zwab, 28.11 : 6 Aufgaben de la prod ont un `gueltig_bis` futur — des fins programmées, pas des archives.)
	*/
	function normAufgabe(a, stichtag) {
		if (!istObjekt$1(a) || !text$4(a.funktion_id) || !text$4(a.titel)) return null;
		const bis = text$4(a.gueltig_bis).slice(0, 10);
		const ab = text$4(a.gueltig_ab).slice(0, 10);
		const tag = TAG_RE.test(text$4(stichtag)) ? text$4(stichtag) : null;
		const vorbei = !!tag && TAG_RE.test(bis) && bis < tag;
		const nochNicht = !!tag && TAG_RE.test(ab) && ab > tag;
		return {
			id: text$4(a.id) || `${text$4(a.funktion_id)}|${text$4(a.titel)}`,
			funktion_id: text$4(a.funktion_id),
			titel: text$4(a.titel),
			gueltig_ab: ab || null,
			gueltig_bis: bis || null,
			gueltigkeit_beurteilt: !!tag,
			archiviert: !!(a.archiviert || a.archiviert_am) || vorbei || nochNicht
		};
	}
	function normAblauf(a) {
		if (!istObjekt$1(a) || !text$4(a.id)) return null;
		const schritte = liste$6(a.schritte).map((s, i) => ({
			nr: Number(s.nr) || i + 1,
			funktion_id: text$4(s.funktion_id),
			titel: text$4(s.titel),
			frist_werktage: Math.max(0, Math.floor(Number(s.frist_werktage) || 0)),
			aufgabe_id: text$4(s.aufgabe_id) || null
		}));
		return {
			id: text$4(a.id),
			name: text$4(a.name) || text$4(a.id),
			version: Number(a.version) || 1,
			schritte,
			archiviert: !!(a.archiviert || a.archiviert_am)
		};
	}
	function normRegel(r) {
		if (!istObjekt$1(r) || !text$4(r.typ)) return null;
		return {
			typ: text$4(r.typ),
			funktion_id: text$4(r.funktion_id) || null,
			aufgabe: text$4(r.aufgabe) || null,
			quelle: text$4(r.quelle) || null
		};
	}
	function normKette(k) {
		if (!istObjekt$1(k) || !text$4(k.code)) return null;
		return {
			code: text$4(k.code),
			schritte: liste$6(k.schritte).map((s) => text$4(s.code || s)).filter(Boolean)
		};
	}
	function normVerknuepfung(v) {
		if (!istObjekt$1(v) || !VERKNUEPFUNG_ARTEN.includes(text$4(v.art))) return null;
		return {
			art: text$4(v.art),
			von: text$4(v.von),
			nach: text$4(v.nach),
			notiz: text$4(v.notiz) || null
		};
	}
	const lesen = (q, name, norm) => Array.isArray(q && q[name]) ? q[name].map(norm).filter(Boolean) : null;
	/**
	* Le réseau à partir des sources. Rien n'est inventé : une source absente reste `null` et entre dans
	* `nichtGelesen`. Les objets archivés sont gardés (marqués) : on doit pouvoir dire « étape d'une fonction
	* archivée » au lieu de la taire. `stichtag` (AAAA-MM-JJ, Berlin) est le jour auquel on juge la validité des
	* Aufgaben ; il est toujours PASSÉ par l'appelant, jamais lu ici.
	*/
	function netzBauen(quellen = {}, { stichtag = null } = {}) {
		const q = istObjekt$1(quellen) ? quellen : {};
		const tag = TAG_RE.test(text$4(stichtag)) ? text$4(stichtag) : null;
		const funktionen = lesen(q, "funktionen", normFunktion);
		const aufgaben = Array.isArray(q.aufgaben) ? q.aufgaben.map((a) => normAufgabe(a, tag)).filter(Boolean) : null;
		const ablaeufe = lesen(q, "ablaeufe", normAblauf);
		const signalRegeln = lesen(q, "signalRegeln", normRegel);
		const ketten = lesen(q, "ketten", normKette);
		const verknuepfungen = lesen(q, "verknuepfungen", normVerknuepfung);
		const nichtGelesen = NETZ_QUELLEN.filter((n) => !Array.isArray(q[n]));
		const kanten = [];
		for (const a of aufgaben || []) kanten.push({
			art: KANTE.TRAEGT,
			von: a.funktion_id,
			nach: a.id
		});
		for (const r of signalRegeln || []) if (r.funktion_id) kanten.push({
			art: KANTE.FUEHRT,
			von: r.typ,
			nach: r.funktion_id,
			aufgabe: r.aufgabe
		});
		for (const a of ablaeufe || []) for (const s of a.schritte) kanten.push({
			art: KANTE.SCHRITT,
			von: a.id,
			nach: s.funktion_id,
			nr: s.nr
		});
		for (const v of verknuepfungen || []) kanten.push({ ...v });
		return Object.freeze({
			funktionen,
			aufgaben,
			ablaeufe,
			signalRegeln,
			ketten,
			verknuepfungen,
			kanten,
			nichtGelesen,
			stichtag: tag
		});
	}

//#endregion
//#region src/lib/zwilling/verdrahtungKern.js
	const text$3 = (v) => v == null ? "" : String(v).trim();
	const liste$5 = (v) => Array.isArray(v) ? v : [];
	/** Les niveaux d'automatisation d'un lien. */
	const STUFE = Object.freeze({
		AUS: 0,
		VORSCHLAGEN: 1,
		EINSPRUCH: 2,
		AUTOMATISCH: 3
	});
	/** Le niveau le plus haut OUVERT aujourd'hui (P5). Tout réglage au-dessus est ramené ici, et le dit. */
	const STUFE_FREIGEGEBEN = STUFE.VORSCHLAGEN;
	/** Le niveau d'un lien sans réglage. */
	const STUFE_STANDARD = STUFE.VORSCHLAGEN;
	/** Les garde-fous : un lien qui touche ce domaine ne dépasse jamais ce niveau, quel que soit le réglage. */
	const SCHUTZ = Object.freeze({
		paie: STUFE.AUS,
		person: STUFE.EINSPRUCH,
		geld: STUFE.VORSCHLAGEN,
		kunde: STUFE.VORSCHLAGEN,
		unumkehrbar: STUFE.VORSCHLAGEN
	});
	/** D'où vient un fait. Clé d'un fait : `<quelle>:<typ>`. */
	/**
	*  regel    une règle de la file des décisions (registre unique) ;
	*  glocke   un type de Glocke (client ou serveur) : presque chaque fait de l'app en émet une ;
	*  ereignis un geste qui n'émet AUCUNE Glocke aujourd'hui (clé de l'inventaire du 28.11, ex. fuhrpark:bussgeld) ;
	*  frist    une échéance du serveur (pg_cron) ;
	*  kalender une cadence (woechentlich, monatlich, quartal, halbjaehrlich, jaehrlich) ;
	*  kette    le démarrage d'une Kette du code (src/lib/ketten) ;
	*  ende     la fin d'un Ablauf (`ende:<ablauf>`) ;
	*  schritt  l'ouverture d'une étape (`schritt:<ablauf>#<nr>`) : l'étape EST un sous-Ablauf ; la fin du
	*           sous-Ablauf renseigne l'étape « erledigt » (dérivé, jamais écrit).
	*/
	const QUELLE = Object.freeze({
		REGEL: "regel",
		GLOCKE: "glocke",
		EREIGNIS: "ereignis",
		FRIST: "frist",
		KALENDER: "kalender",
		KETTE: "kette",
		ENDE: "ende",
		SCHRITT: "schritt"
	});
	const KALENDER = Object.freeze([
		"woechentlich",
		"monatlich",
		"quartal",
		"halbjaehrlich",
		"jaehrlich"
	]);
	/**
	* Ce qu'un lien fait : `startet` démarre un Ablauf ; `meldet` renseigne l'étape `nach` = `<ablauf>#<nr>` de
	* l'Ablauf ouvert pour le même objet (avancée, retard, blocage) ; `beendet` clôt l'Ablauf ouvert (le fait a
	* disparu : demande retirée, problème réglé).
	*/
	const WIRKUNG = Object.freeze({
		STARTET: "startet",
		MELDET: "meldet",
		BEENDET: "beendet"
	});
	/** Les constats du câblage (liste fermée). */
	const DRAHT_BEFUND = Object.freeze({
		signal_aufgabe_weg: {
			schwere: "fehler",
			text: "Signal: seine Aufgabe existiert nicht (mehr) oder ist archiviert"
		},
		signal_umgezogen: {
			schwere: "hinweis",
			text: "Signal: seine Aufgabe gehört jetzt einer anderen Funktion"
		},
		aufgabe_geteilt: {
			schwere: "hinweis",
			text: "Dieselbe Aufgabe bei mehreren Funktionen (geteilt): Träger laut Signal-Tabelle, sonst Stamm-Reihenfolge; alle sehen den Vorschlag"
		},
		schritt_ohne_aufgabe: {
			schwere: "luecke",
			text: "Schritt ohne verankerte Aufgabe"
		},
		schritt_anker_vorschlag: {
			schwere: "hinweis",
			text: "Schritt: Aufgabe nur vorgeschlagen (Titel ähnlich)"
		},
		schritt_aufgabe_weg: {
			schwere: "fehler",
			text: "Schritt: seine Aufgabe ist archiviert oder abgelaufen"
		},
		schritt_umgezogen: {
			schwere: "hinweis",
			text: "Schritt: seine Aufgabe gehört jetzt einer anderen Funktion"
		},
		schritt_ohne_signal: {
			schwere: "hinweis",
			text: "Schritt: kein Signal meldet Verzug oder Blockade"
		},
		ablauf_ohne_start: {
			schwere: "luecke",
			text: "Ablauf: nichts startet ihn"
		},
		draht_quelle_unbekannt: {
			schwere: "fehler",
			text: "Verbindung: unbekannte Quelle"
		},
		draht_ziel_unbekannt: {
			schwere: "fehler",
			text: "Verbindung: unbekanntes Ablauf-Ziel"
		},
		draht_kreis: {
			schwere: "fehler",
			text: "Verbindung: ein Ablauf startet sich über seine Folgen selbst"
		}
	});
	const befund$1 = (code, extra) => ({
		code,
		...DRAHT_BEFUND[code],
		...extra
	});
	const STOP = new Set("und der die das den dem des mit für von zur zum im in an auf aus bei je ein eine einer nach bis oder ab".split(" "));
	const norm = (s) => text$3(s).toLowerCase().replace(/[–—]/g, "-").replace(/\s+/g, " ");
	const woerter = (s) => [...new Set(norm(s).replace(/[^a-zäöüß0-9 ]/g, " ").split(" ").filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.slice(0, 5)))];
	/** Ressemblance de deux titres, 0..1 (cosinus sur les racines de mots). */
	function titelNaehe(a, b) {
		const A = woerter(a);
		const B = new Set(woerter(b));
		if (!A.length || !B.size) return 0;
		let gemeinsam = 0;
		for (const w of A) if (B.has(w)) gemeinsam += 1;
		return gemeinsam / Math.sqrt(A.length * B.size);
	}
	/** Seuil sous lequel une ressemblance n'est pas proposée. */
	const ANKER_SCHWELLE = .5;
	/** Seuil hors de la fonction du modèle (une Aufgabe qui a changé de fonction) : plus haut, pour ne rien inventer. */
	const ANKER_SCHWELLE_FREMD = .75;
	/** Sûreté d'un ancrage : fest (aufgabe_id), titel (titre exact, même fonction), vorschlag (ressemblance). */
	const ANKER = Object.freeze({
		FEST: "fest",
		TITEL: "titel",
		VORSCHLAG: "vorschlag"
	});
	/**
	* L'Aufgabe d'une étape. `aufgaben` : toutes, archivées comprises (normalisées par netzBauen).
	* Une ancre `fest` vers une Aufgabe archivée est GARDÉE (et dite archivée) : c'est un constat, pas un oubli.
	*/
	function schrittAnker(schritt, aufgaben) {
		const s = schritt || {};
		const alle = liste$5(aufgaben);
		if (text$3(s.aufgabe_id)) {
			const a = alle.find((x) => x.id === text$3(s.aufgabe_id));
			return a ? {
				aufgabe: a,
				sicherheit: ANKER.FEST,
				naehe: 1
			} : {
				aufgabe: null,
				sicherheit: ANKER.FEST,
				naehe: 0,
				fehlt: text$3(s.aufgabe_id)
			};
		}
		const aktivAlle = alle.filter((x) => !x.archiviert);
		const eigene = aktivAlle.filter((x) => x.funktion_id === text$3(s.funktion_id));
		const suche = (kandidaten, schwelle) => {
			const gleich = kandidaten.find((x) => norm(x.titel) === norm(s.titel));
			if (gleich) return {
				aufgabe: gleich,
				sicherheit: ANKER.TITEL,
				naehe: 1
			};
			let best = null;
			let b = 0;
			for (const x of kandidaten) {
				const v = titelNaehe(s.titel, x.titel);
				if (v > b) {
					b = v;
					best = x;
				}
			}
			return b >= schwelle ? {
				aufgabe: best,
				sicherheit: ANKER.VORSCHLAG,
				naehe: Math.round(b * 100) / 100
			} : null;
		};
		return suche(eigene, .5) || suche(aktivAlle, .75);
	}
	const quelleArt = (k) => text$3(k).split(":")[0];
	const quelleTyp = (k) => text$3(k).slice(quelleArt(k).length + 1);
	function normDraht(d, i) {
		if (!d || typeof d !== "object") return null;
		const wirkung = Object.values(WIRKUNG).includes(text$3(d.wirkung)) ? text$3(d.wirkung) : WIRKUNG.STARTET;
		const schutz = liste$5(d.schutz).map(text$3).filter((s) => s in SCHUTZ);
		const [nach, nrRoh] = text$3(d.nach).split("#");
		const nr = nrRoh ? Number(nrRoh) : null;
		return {
			id: text$3(d.id) || `d${i + 1}`,
			von: text$3(d.von),
			nach,
			nr: Number.isInteger(nr) ? nr : null,
			wirkung,
			wenn: text$3(d.wenn) || null,
			schutz,
			frage: text$3(d.frage) || null,
			...text$3(d.art) ? { art: text$3(d.art) } : {}
		};
	}
	/**
	* Le câblage, recalculé de bout en bout à partir de l'état DU JOUR :
	*  funktionen, aufgaben, ablaeufe (modèles), draehte (liens proposés/validés), stichtag (AAAA-MM-JJ, passé
	*  par l'appelant). Rend : signale (avec la fonction ACTUELLE), schritte (avec leur ancre), meldet (signal →
	*  étape, dérivé), startet (lien → Ablauf), befunde, fingerabdruck.
	*/
	function verdrahten({ funktionen = null, aufgaben = null, ablaeufe = null, draehte = [], stichtag = null, register = [] } = {}) {
		const netz = netzBauen({
			funktionen,
			aufgaben,
			ablaeufe,
			signalRegeln: [],
			ketten: [],
			verknuepfungen: []
		}, { stichtag });
		const alleAufgaben = netz.aufgaben || [];
		const aktivFn = new Set(liste$5(netz.funktionen).filter((f) => !f.archiviert).map((f) => f.id));
		const out = [];
		const proTitel = /* @__PURE__ */ new Map();
		for (const a of alleAufgaben) if (!a.archiviert) {
			const k = norm(a.titel);
			if (!proTitel.has(k)) proTitel.set(k, /* @__PURE__ */ new Set());
			proTitel.get(k).add(a.funktion_id);
		}
		const nFn = new Set(alleAufgaben.filter((a) => !a.archiviert).map((a) => a.funktion_id)).size;
		const pos = new Map(liste$5(netz.funktionen).map((f, i) => [f.id, f.position == null ? 1e3 + i : f.position]));
		const stammOrdnung = (ids) => [...ids].sort((x, y) => (pos.has(x) ? pos.get(x) : 9999) - (pos.has(y) ? pos.get(y) : 9999) || x.localeCompare(y));
		const geteilt = /* @__PURE__ */ new Map();
		for (const [k, fn] of proTitel) if (fn.size > 1 && fn.size < Math.max(3, nFn / 2)) {
			geteilt.set(k, stammOrdnung(fn));
			out.push(befund$1("aufgabe_geteilt", {
				aufgabe: k,
				funktionen: geteilt.get(k)
			}));
		}
		const signale = [];
		for (const s of liste$5(register)) {
			if (s.stand === "paie") {
				signale.push(Object.freeze({
					typ: s.typ,
					stand: "paie",
					funktion_id: null,
					aufgabe_id: null,
					aufgabe: null
				}));
				continue;
			}
			if (!s.funktion_id) {
				signale.push(Object.freeze({
					typ: s.typ,
					stand: s.stand,
					funktion_id: null,
					aufgabe_id: null,
					aufgabe: null
				}));
				continue;
			}
			let a = null;
			if (s.aufgabe && netz.aufgaben) {
				const gleiche = alleAufgaben.filter((x) => !x.archiviert && norm(x.titel) === norm(s.aufgabe));
				const reihe = stammOrdnung(gleiche.map((x) => x.funktion_id));
				a = gleiche.find((x) => x.funktion_id === s.funktion_id) || gleiche.find((x) => x.funktion_id === reihe[0]) || null;
				if (!a) out.push(befund$1("signal_aufgabe_weg", {
					signal: s.typ,
					aufgabe: s.aufgabe
				}));
			}
			const funktion_id = a ? a.funktion_id : s.funktion_id;
			if (a && a.funktion_id !== s.funktion_id) out.push(befund$1("signal_umgezogen", {
				signal: s.typ,
				von: s.funktion_id,
				nach: a.funktion_id
			}));
			const mit = a ? geteilt.get(norm(a.titel)) || null : null;
			signale.push(Object.freeze({
				typ: s.typ,
				stand: s.stand,
				funktion_id,
				tabelleFunktion: s.funktion_id,
				aufgabe_id: a ? a.id : null,
				aufgabe: s.aufgabe,
				umgezogen: !!a && a.funktion_id !== s.funktion_id,
				geteilt: mit ? Object.freeze(mit) : null
			}));
		}
		const schritte = [];
		for (const ab of liste$5(netz.ablaeufe)) {
			if (ab.archiviert) continue;
			for (const st of ab.schritte) {
				const anker = schrittAnker(st, alleAufgaben);
				const a = anker && anker.aufgabe;
				const zeile = {
					ablauf: ab.id,
					nr: st.nr,
					titel: st.titel,
					frist_werktage: st.frist_werktage,
					modellFunktion: st.funktion_id,
					aufgabe_id: a ? a.id : null,
					sicherheit: anker ? anker.sicherheit : null,
					naehe: anker ? anker.naehe : 0,
					funktion_id: a && !a.archiviert ? a.funktion_id : st.funktion_id,
					aufgabeArchiviert: !!(a && a.archiviert) || !!(anker && anker.fehlt)
				};
				zeile.umgezogen = !!a && !a.archiviert && a.funktion_id !== st.funktion_id;
				zeile.funktionAktiv = aktivFn.has(zeile.funktion_id);
				if (!anker) out.push(befund$1("schritt_ohne_aufgabe", {
					ablauf: ab.id,
					nr: st.nr
				}));
				else if (zeile.aufgabeArchiviert) out.push(befund$1("schritt_aufgabe_weg", {
					ablauf: ab.id,
					nr: st.nr,
					aufgabe: a ? a.id : anker.fehlt
				}));
				else if (anker.sicherheit === ANKER.VORSCHLAG) out.push(befund$1("schritt_anker_vorschlag", {
					ablauf: ab.id,
					nr: st.nr,
					aufgabe: a.id,
					naehe: anker.naehe
				}));
				if (zeile.umgezogen) out.push(befund$1("schritt_umgezogen", {
					ablauf: ab.id,
					nr: st.nr,
					von: st.funktion_id,
					nach: a.funktion_id
				}));
				schritte.push(Object.freeze(zeile));
			}
		}
		const aufgabeVon = new Map(alleAufgaben.map((a) => [a.id, a]));
		const schluessel = (id) => {
			const a = aufgabeVon.get(id);
			return a && geteilt.has(norm(a.titel)) ? `geteilt:${norm(a.titel)}` : id;
		};
		const meldet = [];
		const nachAufgabe = /* @__PURE__ */ new Map();
		for (const z of schritte) if (z.aufgabe_id && !z.aufgabeArchiviert) {
			const k = schluessel(z.aufgabe_id);
			if (!nachAufgabe.has(k)) nachAufgabe.set(k, []);
			nachAufgabe.get(k).push(z);
		}
		for (const s of signale) for (const z of s.aufgabe_id && nachAufgabe.get(schluessel(s.aufgabe_id)) || []) meldet.push(Object.freeze({
			signal: s.typ,
			ablauf: z.ablauf,
			nr: z.nr,
			funktion_id: z.funktion_id,
			aufgabe_id: z.aufgabe_id,
			sicherheit: z.sicherheit,
			sichtbarFuer: Object.freeze(s.geteilt || [z.funktion_id])
		}));
		const ablaufIds = new Set(liste$5(netz.ablaeufe).filter((a) => !a.archiviert).map((a) => a.id));
		const regelTypen = new Set(signale.map((s) => s.typ));
		const schrittIds = new Set(schritte.map((z) => `${z.ablauf}#${z.nr}`));
		const schrittDa = (k) => schrittIds.has(k);
		const draht = liste$5(draehte).map(normDraht).filter(Boolean);
		const startet = [];
		for (const d of draht) {
			const art = quelleArt(d.von);
			const typ = quelleTyp(d.von);
			if (!(art === QUELLE.REGEL ? regelTypen.has(typ) : art === QUELLE.ENDE ? ablaufIds.has(typ) : art === QUELLE.SCHRITT ? schrittDa(typ) : art === QUELLE.KALENDER ? KALENDER.includes(typ) : [
				QUELLE.GLOCKE,
				QUELLE.EREIGNIS,
				QUELLE.FRIST,
				QUELLE.KETTE
			].includes(art) && /^[a-z0-9_:]+$/.test(typ))) {
				out.push(befund$1("draht_quelle_unbekannt", {
					draht: d.id,
					von: d.von
				}));
				continue;
			}
			if (!(ablaufIds.has(d.nach) && (d.wirkung !== WIRKUNG.MELDET ? d.nr == null : schrittDa(`${d.nach}#${d.nr}`)))) {
				out.push(befund$1("draht_ziel_unbekannt", {
					draht: d.id,
					nach: d.nr ? `${d.nach}#${d.nr}` : d.nach
				}));
				continue;
			}
			const regelPaie = art === QUELLE.REGEL && signale.find((s) => s.typ === quelleTyp(d.von))?.stand === "paie";
			startet.push(Object.freeze({
				...d,
				schutz: Object.freeze(regelPaie ? [.../* @__PURE__ */ new Set([...d.schutz, "paie"])] : d.schutz)
			}));
		}
		const gemeldet = new Set(meldet.map((m) => `${m.ablauf}#${m.nr}`));
		for (const d of startet) {
			if (d.wirkung === WIRKUNG.MELDET) gemeldet.add(`${d.nach}#${d.nr}`);
			if (quelleArt(d.von) === QUELLE.SCHRITT) gemeldet.add(quelleTyp(d.von));
		}
		for (const z of schritte) if (!gemeldet.has(`${z.ablauf}#${z.nr}`)) out.push(befund$1("schritt_ohne_signal", {
			ablauf: z.ablauf,
			nr: z.nr
		}));
		if (netz.ablaeufe) {
			for (const id of ablaufIds) if (!startet.some((d) => d.wirkung === WIRKUNG.STARTET && d.nach === id)) out.push(befund$1("ablauf_ohne_start", { ablauf: id }));
		}
		const folgen = /* @__PURE__ */ new Map();
		for (const d of startet) if (d.wirkung === WIRKUNG.STARTET && [QUELLE.ENDE, QUELLE.SCHRITT].includes(quelleArt(d.von))) {
			const von = quelleTyp(d.von).split("#")[0];
			if (!folgen.has(von)) folgen.set(von, []);
			folgen.get(von).push(d.nach);
		}
		const gesehenKreis = /* @__PURE__ */ new Set();
		const suche = (id, pfad) => {
			for (const n of folgen.get(id) || []) {
				if (pfad.includes(n)) {
					const ring = pfad.slice(pfad.indexOf(n));
					const i0 = ring.indexOf([...ring].sort()[0]);
					const k = [
						...ring.slice(i0),
						...ring.slice(0, i0),
						ring[i0]
					].join(" → ");
					if (!gesehenKreis.has(k)) {
						gesehenKreis.add(k);
						out.push(befund$1("draht_kreis", { kreis: k }));
					}
					continue;
				}
				suche(n, [...pfad, n]);
			}
		};
		for (const id of folgen.keys()) suche(id, [id]);
		const fingerabdruck = abdruck({
			aufgaben: alleAufgaben,
			schritte,
			startet
		});
		return Object.freeze({
			signale: Object.freeze(signale),
			schritte: Object.freeze(schritte),
			meldet: Object.freeze(meldet),
			startet: Object.freeze(startet),
			befunde: Object.freeze(out),
			fingerabdruck,
			stichtag: netz.stichtag,
			nichtGelesen: netz.nichtGelesen.filter((q) => [
				"funktionen",
				"aufgaben",
				"ablaeufe"
			].includes(q))
		});
	}
	/** Empreinte stable (FNV-1a) de ce qui fait le câblage : deux câblages de même empreinte sont identiques. */
	function abdruck({ aufgaben, schritte, startet }) {
		const roh = JSON.stringify([
			aufgaben.map((a) => [
				a.id,
				a.funktion_id,
				a.titel,
				a.archiviert
			]).sort(),
			schritte.map((z) => [
				z.ablauf,
				z.nr,
				z.aufgabe_id,
				z.funktion_id
			]),
			startet.map((d) => [
				d.id,
				d.von,
				d.nach,
				d.nr,
				d.wirkung,
				d.wenn
			])
		]);
		let h = 2166136261;
		for (let i = 0; i < roh.length; i++) {
			h ^= roh.charCodeAt(i);
			h = Math.imul(h, 16777619) >>> 0;
		}
		return h.toString(16).padStart(8, "0");
	}
	/**
	* Le niveau EFFECTIF d'un lien : le réglage (ou STUFE_STANDARD), plafonné par ses garde-fous puis par
	* STUFE_FREIGEGEBEN. Rend aussi POURQUOI il est plus bas que voulu.
	*/
	function stufeVon(draht, einstellungen = {}) {
		const d = draht || {};
		const roh = einstellungen && Object.prototype.hasOwnProperty.call(einstellungen, d.id) ? Number(einstellungen[d.id]) : STUFE_STANDARD;
		const gewollt = Number.isInteger(roh) && roh >= STUFE.AUS && roh <= STUFE.AUTOMATISCH ? roh : STUFE_STANDARD;
		let stufe = gewollt;
		const gruende = [];
		for (const s of liste$5(d.schutz)) if (s in SCHUTZ && SCHUTZ[s] < stufe) {
			stufe = SCHUTZ[s];
			gruende.push(`schutz:${s}`);
		}
		if (stufe > STUFE_FREIGEGEBEN) {
			stufe = STUFE_FREIGEGEBEN;
			gruende.push("nicht_freigegeben");
		}
		return {
			gewollt,
			stufe,
			gruende
		};
	}
	/**
	* Ce que le réseau ferait pour UN fait. `fakt` : { quelle, typ, objekt } (ex. { quelle: "regel", typ: "ln_fehlt",
	* objekt: "<id>" }). `laufend` : les dossiers en cours [{ ablauf, anlass }] (pour ne jamais ouvrir deux fois le
	* même Ablauf pour le même objet). N'ÉCRIT RIEN : rend des propositions, chacune avec son niveau effectif.
	*  · « melden »  : l'étape qui porte l'Aufgabe du signal (toujours, sans réglage : renseigner n'est pas agir),
	*                 l'étape d'un lien `meldet`, et — à la fin d'un sous-Ablauf — l'étape qui l'avait ouvert ;
	*  · « starten » / « beenden » : par lien, au niveau effectif ; niveau 0 → rien.
	*/
	function reaktion(verdrahtung, fakt, { einstellungen = {}, laufend = null } = {}) {
		const v = verdrahtung || {
			meldet: [],
			startet: [],
			signale: []
		};
		const f = fakt || {};
		const quelle = text$3(f.quelle);
		const typ = text$3(f.typ);
		const objekt = text$3(f.objekt) || null;
		const schluessel = `${quelle}:${typ}`;
		const anlass = objekt ? `${typ}:${objekt}` : typ;
		const out = [];
		if (quelle === QUELLE.REGEL) {
			for (const m of v.meldet) if (m.signal === typ) out.push({
				tun: "melden",
				ablauf: m.ablauf,
				nr: m.nr,
				funktion_id: m.funktion_id,
				aufgabe_id: m.aufgabe_id,
				anlass,
				sichtbarFuer: m.sichtbarFuer || [m.funktion_id]
			});
		}
		const offen = Array.isArray(laufend) ? laufend : null;
		if (quelle === QUELLE.ENDE) {
			for (const d of v.startet) if (d.wirkung === WIRKUNG.STARTET && d.nach === typ && quelleArt(d.von) === QUELLE.SCHRITT) {
				const [ablauf, nr] = quelleTyp(d.von).split("#");
				out.push({
					tun: "melden",
					ablauf,
					nr: Number(nr),
					stand: "erledigt",
					draht: d.id,
					anlass
				});
			}
		}
		for (const d of v.startet) {
			if (d.von !== schluessel || d.art && text$3(f.art) !== d.art) continue;
			const st = stufeVon(d, einstellungen);
			if (st.stufe === STUFE.AUS) continue;
			if (d.wirkung === WIRKUNG.MELDET) {
				out.push({
					tun: "melden",
					ablauf: d.nach,
					nr: d.nr,
					draht: d.id,
					wenn: d.wenn,
					anlass
				});
				continue;
			}
			const objektVon = (k) => {
				const t = text$3(k);
				const i = t.indexOf(":");
				return i < 0 ? null : t.slice(i + 1) || null;
			};
			const laeuft = offen ? offen.some((l) => text$3(l.ablauf) === d.nach && (text$3(l.anlass) === anlass || !!objekt && objektVon(l.anlass) === objekt)) : null;
			if (d.wirkung === WIRKUNG.STARTET && laeuft === true) continue;
			out.push({
				tun: d.wirkung === WIRKUNG.STARTET ? "starten" : "beenden",
				ablauf: d.nach,
				draht: d.id,
				wenn: d.wenn,
				anlass,
				stufe: st.stufe,
				gewollt: st.gewollt,
				gruende: st.gruende,
				laufendGelesen: !!offen
			});
		}
		return Object.freeze({
			fakt: schluessel,
			anlass,
			vorschlaege: Object.freeze(out),
			schreibt: false
		});
	}

//#endregion
//#region src/lib/ketten/kette.js
/** Les cinq états d'une étape. `offen` est l'état de naissance ; les quatre
	*  autres sont exactement ceux que le §10 demande à l'écran de distinguer :
	*  « L'écran distingue les étapes terminées, échouées, bloquées et encore à
	*  approuver ». La liste est FERMÉE — un sixième état inventé ici serait un
	*  jugement que personne n'a posé. */
	const SCHRITT_STAND = Object.freeze([
		"offen",
		"zu_genehmigen",
		"erledigt",
		"fehlgeschlagen",
		"blockiert"
	]);
	/** Les quatre états que l'écran sépare, dans l'ordre où il les montre. Le
	*  `offen` n'y est pas : une étape que personne n'a encore touchée n'est pas
	*  un résultat. */
	const SCHRITT_STAND_SICHTBAR = Object.freeze([
		"erledigt",
		"fehlgeschlagen",
		"blockiert",
		"zu_genehmigen"
	]);
	/** L'état de la CHAÎNE, dérivé — jamais saisi, donc jamais menteur.
	*  `teilweise` est le mot du §10 : « Une chaîne peut être partiellement
	*  réussie. Une écriture locale ne constitue pas une transaction atomique
	*  entre tous les domaines et services externes. » */
	const KETTE_STAND = Object.freeze([
		"vorbereitet",
		"teilweise",
		"erledigt",
		"abgebrochen"
	]);
	/** Pourquoi une étape ne part pas. Chaque motif porte son texte allemand :
	*  un refus sans motif n'apprend rien (règle de la maison du 09.08). Les
	*  textes ne portent AUCUN chiffre et AUCUN nom — piège ①. */
	const SCHRITT_REFUS = Object.freeze({
		unbekannt: "Dieser Schritt gehört nicht zu dieser Kette.",
		ohne_freigabe: "Ohne ausdrückliches Ja wird dieser Schritt nicht ausgeführt.",
		falsche_rolle: "Dieses Profil darf diesen Schritt nicht freigeben.",
		vorbedingung_offen: "Eine Vorbedingung dieses Schrittes ist nicht erfüllt.",
		basis_veraendert: "Die Lage hat sich seit der Zustimmung geändert: die alte Zustimmung reicht für diesen Schritt nicht mehr.",
		vorgaenger_offen: "Ein vorhergehender Schritt ist noch nicht erledigt.",
		schon_erledigt: "Dieser Schritt ist bereits erledigt: er wird nicht zweimal ausgeführt.",
		nicht_umkehrbar: "Dieser Schritt ist nicht umkehrbar: eine gesendete Nachricht und eine geleistete Unterschrift werden nicht gelöscht.",
		nichts_zu_wiederholen: "Dieser Schritt ist nicht fehlgeschlagen: es gibt nichts zu wiederholen.",
		kette_unbekannt: "Diese Kette steht nicht im Register.",
		kette_abgebrochen: "Diese Kette ist abgebrochen."
	});
	const txt$1 = (v) => String(v == null ? "" : v).trim();
	const liste$4 = (v) => Array.isArray(v) ? v : [];
	/** 07.10.2026 · SMART v2, lot J partie 2 (clause 385) — LA PORTE QUI MANQUE.
	*  Quand aucune porte de la maison ne fait le geste d'une étape, l'étape le
	*  DIT par ce mot dans son `zielTor`, au lieu d'en nommer une qui n'existe
	*  pas : la tâche est posée chez son responsable, et la chaîne avoue qu'il
	*  devra faire le geste hors de l'app. */
	const OHNE_TUER = "ohne Tür";
	/** Vérifie et normalise la définition d'une étape. Elle lève pour une
	*  définition incomplète : une étape sans porte, sans domaine ou sans
	*  réversibilité déclarée serait une étape dont on ne peut rien promettre à
	*  l'écran AVANT le oui — et c'est précisément ce que le §10 exige
	*  (« le profil voit les étapes, les effets, les autorisations nécessaires
	*  et les actions irréversibles »). */
	function schrittDefinition(d) {
		const code = txt$1(d && d.code);
		if (!code) throw new Error("Schritt ohne Code");
		const tor = txt$1(d && d.tor);
		if (!tor) throw new Error("Schritt ohne Tor: " + code);
		const bereich = txt$1(d && d.bereich);
		if (!bereich) throw new Error("Schritt ohne Bereich: " + code);
		if (typeof (d && d.umkehrbar) !== "boolean") throw new Error("Schritt ohne Umkehrbarkeit: " + code);
		const grundOhneUmkehr = txt$1(d && d.grundOhneUmkehr);
		if (!d.umkehrbar && !grundOhneUmkehr) throw new Error("Unumkehrbarer Schritt ohne Grund: " + code);
		return Object.freeze({
			code,
			nr: Number(d.nr) || 0,
			tor,
			bereich,
			umkehrbar: !!d.umkehrbar,
			grundOhneUmkehr: grundOhneUmkehr || null,
			label: txt$1(d.label) || code,
			wirkung: txt$1(d.wirkung) || null,
			traeger: txt$1(d.traeger) || null,
			mitTraeger: Object.freeze(liste$4(d.mitTraeger).map(txt$1).filter(Boolean)),
			vorbedingungen: Object.freeze(liste$4(d.vorbedingungen).map(txt$1).filter(Boolean)),
			bedingungCode: txt$1(d.bedingungCode) || null,
			kern: !!d.kern,
			zugewiesen: !!d.zugewiesen,
			zielTor: txt$1(d.zielTor) || null,
			zielUnumkehrbar: txt$1(d.zielUnumkehrbar) || null
		});
	}
	/** Vérifie et normalise la définition d'une chaîne. */
	function ketteDefinition(d) {
		const code = txt$1(d && d.code);
		if (!code) throw new Error("Kette ohne Code");
		const schritte = liste$4(d && d.schritte).map(schrittDefinition);
		if (!schritte.length) throw new Error("Kette ohne Schritte: " + code);
		const codes = /* @__PURE__ */ new Set();
		for (const s of schritte) {
			if (codes.has(s.code)) throw new Error("Zwei Schritte mit demselben Code: " + s.code);
			codes.add(s.code);
		}
		const kerne = schritte.filter((s) => s.kern);
		if (kerne.length !== 1) throw new Error("Eine Kette hat genau einen Kernschritt: " + code);
		return Object.freeze({
			code,
			label: txt$1(d.label) || code,
			schritte: Object.freeze(schritte),
			kern: kerne[0].code,
			...d.folge === true ? { folge: true } : null
		});
	}
	/** La clé d'exécution d'une étape — déterministe, sans horloge. */
	const ausfuehrungsSchluessel = (ketteId, schrittCode) => `kette:${txt$1(ketteId)}:${txt$1(schrittCode)}`;

//#endregion
//#region src/modules/tagesbericht/profilEmpfang.js
	const PROFIL_SCHALTER = "netz:profil_empfang_1206";
	/** La clé du lot. Carte illisible : faux (AUS). */
	function profilEmpfangAn() {
		try {
			return schalterAn$1(PROFIL_SCHALTER) === true;
		} catch {
			return false;
		}
	}
	/** Les profils Cockpit qui exécutent une étape (drole) — la liste du serveur (netz_profil_liste). GF : décide, n'exécute pas. */
	const ABLAUF_PROFILE = Object.freeze([
		"einsatzleiter",
		"teamleiter",
		"lnb",
		"kraftstoff",
		"unterkunft",
		"fahrgemeinschaft",
		"fuhrpark",
		"material",
		"verwaltung",
		"lohn",
		"projektmanager",
		"qm",
		"statistiker",
		"master"
	]);
	const TEILE_SCHALTER = "netz:profil_teile_1206";
	/** La clé du lot 2 (ET celle du lot 1). Carte illisible : faux (AUS). */
	function profilTeileAn() {
		try {
			return profilEmpfangAn() && schalterAn$1("netz:profil_teile_1206") === true;
		} catch {
			return false;
		}
	}

//#endregion
//#region src/modules/tagesbericht/ablauf.js
/** Le code d'étape d'une chaîne de fonctions. */
	const folgeSchrittCode = (nr) => `folge_${Number(nr)}`;
	/** Les seules clés d'une étape de modèle (forme fermée, la même que le serveur). */
	const SCHRITT_FELDER = Object.freeze([
		"nr",
		"funktion_id",
		"titel",
		"frist_werktage",
		"aufgabe_id"
	]);
	/** Les seules clés d'un modèle envoyé au serveur. */
	const ABLAUF_FELDER = Object.freeze([
		"id",
		"name",
		"version",
		"schritte",
		"archiviert"
	]);
	/** Les champs d'une tâche de chaîne (liste FERMÉE : aucun lien, aucune vue, aucune cible — P5). */
	const FOLGE_AUFGABE_FELDER = Object.freeze([
		"id",
		"titel",
		"besitzerId",
		"besitzerRolle",
		"prioritaet",
		"status",
		"quelle",
		"gesetztVon",
		"zugewiesenVon",
		"refTabelle",
		"refId",
		"deadline",
		"abhaengigVon",
		"beschreibung"
	]);
	/** Pourquoi un modèle, un départ ou un relais est refusé. Textes sans chiffre ni nom. */
	const ABLAUF_REFUS = Object.freeze({
		ohne_modell: "Ohne Ablauf wird keine Kette gestartet.",
		id: "Die Kennung des Ablaufs ist ungültig (Kleinbuchstaben, Ziffern, Unterstrich).",
		name: "Der Ablauf braucht einen Namen.",
		leer: "Ein Ablauf hat mindestens einen Schritt.",
		zu_lang: "Ein Ablauf hat höchstens acht Schritte.",
		reihenfolge: "Die Schritte folgen der Reihe nach: kein Rücksprung.",
		unbekanntes_feld: "Ein Schritt kennt nur Funktion, Titel und Frist: kein Rücksprung, kein Ablauf im Ablauf, kein Link.",
		funktion_unbekannt: "Diese Funktion gibt es nicht.",
		funktion_archiviert: "Diese Funktion ist archiviert.",
		titel: "Jeder Schritt braucht einen Titel.",
		frist: "Die Frist ist eine ganze Zahl von Werktagen, höchstens dreißig.",
		aufgabe: "Die Aufgabe dieses Schritts ist ungültig.",
		profil: "Dieses Profil kann keinen Schritt übernehmen.",
		teile: "Die Teile eines Schritts sind ungültig: zwei bis vier, jedes mit einem anderen Profil, einem Titel und einer Frist – und dann kein Profil am Schritt selbst.",
		archiviert: "Dieser Ablauf ist archiviert.",
		ohne_anlass: "Ohne Anlass wird keine Kette gestartet.",
		rekursion: "Eine Aufgabe aus einer Kette startet keine weitere Kette.",
		nicht_besetzt: "Die Funktion ist an diesem Tag nicht besetzt.",
		mehrdeutig: "Die Funktion hat an diesem Tag mehr als einen Träger: die Geschäftsführung klärt die Zuordnung.",
		empfaenger_ungelesen: "Wer die Funktion heute trägt, konnte nicht gelesen werden.",
		nicht_traeger_heute: "Weitergeben kann nur, wer diesen Schritt heute trägt. Bitte „Erledigt melden“ – die Geschäftsführung gibt weiter.",
		kette_unbekannt: "Diese Kette ist nicht bekannt.",
		kette_abgebrochen: "Diese Kette ist abgebrochen.",
		nicht_dein_schritt: "Dieser Schritt ist nicht deine Aufgabe.",
		schon_erledigt: "Dieser Schritt ist schon erledigt.",
		vorgaenger_offen: "Ein vorhergehender Schritt ist noch nicht erledigt."
	});
	const liste$3 = (v) => Array.isArray(v) ? v : [];
	/** M3-P2 lot 2 : les parties d'une étape sont-elles recevables ? (la règle du serveur, netz_teile_pruefen) */
	const TEIL_FELDER = Object.freeze([
		"profil",
		"titel",
		"frist_werktage"
	]);
	/** M3-P2 lot 2 : les parties d'une étape (copie figée ou modèle), ou null (clé AUS, étape sans parties). */
	function schrittTeile(s) {
		return s && profilTeileAn() && Array.isArray(s.teile) && s.teile.length ? s.teile : null;
	}
	/** L'id de la tâche d'une étape : la clé d'exécution du moteur (rejouer = la même tâche). */
	const folgeAufgabeId = (ketteId, nr) => ausfuehrungsSchluessel(ketteId, folgeSchrittCode(nr));
	/** M3-P2 lot 2 : l'id de la tâche de la partie k de l'étape nr. */
	const teilAufgabeId = (ketteId, nr, k) => `${folgeAufgabeId(ketteId, nr)}:teil_${Number(k)}`;
	const FERTIG = ["erledigt", "geprueft"];
	const ABGEBROCHEN = ["storniert", "verworfen"];
	/**
	* L'état VIVANT de chaque étape, lu sur les tâches (la vérité des relais faits par geste) :
	*  erledigt (tâche faite) · offen (tâche posée, ouverte) · storniert · wartet (l'étape d'avant est faite, la
	*  tâche n'est pas posée : « wartet auf Weitergabe ») · spaeter (l'étape d'avant n'est pas faite).
	* `nachziehen` : la tâche existe mais le dossier ne la connaît pas encore (relais par geste à inscrire).
	*/
	function folgeLage(kette, todos) {
		const ss = liste$3(kette && kette.kontext && kette.kontext.folge && kette.kontext.folge.schritte);
		const nachId = new Map(liste$3(todos).filter(Boolean).map((t) => [t.id, t]));
		let vorFertig = true;
		return ss.map((s) => {
			const tt = schrittTeile(s);
			if (tt) {
				const teile = tt.map((p, i) => {
					const a = nachId.get(teilAufgabeId(kette.id, s.nr, i + 1)) || null;
					return {
						k: i + 1,
						profil: p.profil,
						titel: p.titel,
						aufgabe: a,
						stand: a ? FERTIG.includes(a.status) ? "erledigt" : ABGEBROCHEN.includes(a.status) ? "storniert" : "offen" : null
					};
				});
				const da = teile.filter((x) => x.aufgabe);
				const st0 = (liste$3(kette.schritte).find((x) => x && x.code === folgeSchrittCode(s.nr)) || {}).stand || null;
				let stand0;
				if (da.length === teile.length && teile.every((x) => x.stand === "erledigt")) stand0 = "erledigt";
				else if (da.length && da.every((x) => x.stand === "storniert")) stand0 = "storniert";
				else if (da.length) stand0 = "offen";
				else stand0 = vorFertig ? "wartet" : "spaeter";
				const a0 = da.length ? da[0].aufgabe : null;
				vorFertig = stand0 === "erledigt";
				return {
					nr: s.nr,
					funktion_id: s.funktion_id,
					funktion_name: s.funktion_name,
					titel: s.titel,
					frist_werktage: s.frist_werktage,
					stand: stand0,
					aufgabe: a0,
					dossierStand: st0,
					nachziehen: !!a0 && st0 !== "erledigt",
					teile
				};
			}
			const t = nachId.get(folgeAufgabeId(kette.id, s.nr)) || null;
			const st = (liste$3(kette.schritte).find((x) => x && x.code === folgeSchrittCode(s.nr)) || {}).stand || null;
			let stand;
			if (t && FERTIG.includes(t.status)) stand = "erledigt";
			else if (t && ABGEBROCHEN.includes(t.status)) stand = "storniert";
			else if (t) stand = "offen";
			else stand = vorFertig ? "wartet" : "spaeter";
			const zeile = {
				nr: s.nr,
				funktion_id: s.funktion_id,
				funktion_name: s.funktion_name,
				titel: s.titel,
				frist_werktage: s.frist_werktage,
				stand,
				aufgabe: t,
				dossierStand: st,
				nachziehen: !!t && st !== "erledigt"
			};
			vorFertig = stand === "erledigt";
			return zeile;
		});
	}

//#endregion
//#region src/lib/zwilling/katalogModelle.gen.json
	var katalogModelle_gen_default = {
		_quelle: "GÉNÉRÉ par scripts/netz-katalog-generieren.mjs depuis l'export prod lecture seule du 28.11 (ablaeufe-prod-20261128.json) — ids, fonctions et délais seulement ; ne pas éditer à la main",
		sha256: "10d3afec5d5745ab6e933901321b41aff755e494877c51656a37b7f2198b804c",
		modelle: [
			{
				"id": "abwesenheit_ersatz",
				"version": 2,
				"archiviert": false,
				"ergaenzung": true,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "verwaltung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "verwaltung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "arbeitsunfall",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "sicherung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "qm",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "personal_lohn",
						"frist_werktage": 5
					}
				]
			},
			{
				"id": "audit_probe",
				"version": 2,
				"archiviert": false,
				"ergaenzung": true,
				"schritte": [{
					"nr": 1,
					"funktion_id": "ln_ausgang",
					"frist_werktage": 3
				}]
			},
			{
				"id": "auslagen",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "verwaltung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "austritt",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "personal_lohn",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "material_logistik",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 3
					},
					{
						"nr": 6,
						"funktion_id": "tank_ln",
						"frist_werktage": 3
					},
					{
						"nr": 7,
						"funktion_id": "verwaltung",
						"frist_werktage": 5
					},
					{
						"nr": 8,
						"funktion_id": "personal_lohn",
						"frist_werktage": 5
					}
				]
			},
			{
				"id": "baustellenende",
				"version": 2,
				"archiviert": false,
				"ergaenzung": true,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "qm",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "eingangsrechnung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "steuer",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "einsatz_zur_rechnung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 6,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 1
					},
					{
						"nr": 7,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					},
					{
						"nr": 8,
						"funktion_id": "steuer",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "fahrgemeinschaft_ausfall",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 0
					},
					{
						"nr": 3,
						"funktion_id": "tank_ln",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "fahrzeug",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 5
					},
					{
						"nr": 2,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 6,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "fahrzeug_nehmen",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "tank_ln",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "fahrzeug_rueckgabe",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "fahrzeug_schaden",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 0
					},
					{
						"nr": 3,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "personal_lohn",
						"frist_werktage": 5
					},
					{
						"nr": 6,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 7,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "fuehrerschein_kontrolle",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "jahresabschluss",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "material_logistik",
						"frist_werktage": 5
					},
					{
						"nr": 2,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 5
					},
					{
						"nr": 3,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 10
					},
					{
						"nr": 4,
						"funktion_id": "buchhaltung",
						"frist_werktage": 10
					},
					{
						"nr": 5,
						"funktion_id": "steuer",
						"frist_werktage": 15
					}
				]
			},
			{
				"id": "ln_anforderung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "tank_ln",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "tank_ln",
						"frist_werktage": 5
					}
				]
			},
			{
				"id": "material_qr",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "material_logistik",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "material_logistik",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "material_verlust",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "material_logistik",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "material_logistik",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "qm",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "materialbestellung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "material_logistik",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "qm",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "steuer",
						"frist_werktage": 2
					},
					{
						"nr": 6,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "mietmaterial",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "material_logistik",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 5
					},
					{
						"nr": 4,
						"funktion_id": "material_logistik",
						"frist_werktage": 1
					},
					{
						"nr": 5,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 6,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "mitarbeitergespraech",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "verwaltung",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "verwaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "monatsabschluss_lohn",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					},
					{
						"nr": 6,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					},
					{
						"nr": 7,
						"funktion_id": "steuer",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "nachtrag",
				"version": 2,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 10
					},
					{
						"nr": 6,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 10
					},
					{
						"nr": 7,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "nachweis_ablauf",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "verwaltung",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "verwaltung",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "qm",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "neue_baustelle",
				"version": 2,
				"archiviert": false,
				"ergaenzung": true,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "sicherung",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "qm",
						"frist_werktage": 1
					},
					{
						"nr": 6,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "neueinstellung",
				"version": 2,
				"archiviert": false,
				"ergaenzung": true,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "personal_lohn",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "verwaltung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "personal_lohn",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "material_logistik",
						"frist_werktage": 1
					},
					{
						"nr": 5,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "nichtkonformitaet",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "qm",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "sicherung",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "qm",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "problem_baustelle",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "sicherung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "projekt_controlling",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "buchhaltung",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "prozess_verbesserung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "qm",
						"frist_werktage": 3
					},
					{
						"nr": 2,
						"funktion_id": "buchhaltung",
						"frist_werktage": 5
					},
					{
						"nr": 3,
						"funktion_id": "qm",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "qualitaet_baustelle",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "qm",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "sicherung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "qm",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "rechnung_verfolgung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "buchhaltung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "buchhaltung",
						"frist_werktage": 5
					}
				]
			},
			{
				"id": "schicht_tausch",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "sicherungsplan",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "sicherung",
						"frist_werktage": 3
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "sicherung",
						"frist_werktage": 5
					},
					{
						"nr": 4,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 5,
						"funktion_id": "qm",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "storno_ausgangsrechnung",
				"version": 2,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					},
					{
						"nr": 6,
						"funktion_id": "steuer",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "strafzettel",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "verwaltung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					},
					{
						"nr": 6,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "tank_beleg_fehlt",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "tank_ln",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "buchhaltung",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "tank_kontrolle",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "tank_ln",
						"frist_werktage": 3
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "buchhaltung",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "tankbeleg",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "tank_ln",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "buchhaltung",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "unterkunft",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "tank_ln",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 6,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 7,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 8,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "unterkunft_auszug",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 5
					},
					{
						"nr": 4,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "buchhaltung",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "unterkunft_einzug",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "unterkunft_problem",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "verwaltung",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "personal_lohn",
						"frist_werktage": 5
					}
				]
			},
			{
				"id": "unterweisung_schulung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "qm",
						"frist_werktage": 3
					},
					{
						"nr": 2,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "qm",
						"frist_werktage": 5
					}
				]
			},
			{
				"id": "urlaub_antrag",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "verwaltung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "verwaltung",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "ust_bwa",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "buchhaltung",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "steuer",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "vorschuss",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "personal_lohn",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "personal_lohn",
						"frist_werktage": 10
					}
				]
			},
			{
				"id": "wochenplan_bestaetigung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 1
					},
					{
						"nr": 5,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 0
					}
				]
			}
		],
		funktionen: [
			{
				"id": "buchhaltung",
				"abteilung": "master"
			},
			{
				"id": "ln_ausgang",
				"abteilung": "lnb"
			},
			{
				"id": "einsatzleitung",
				"abteilung": "einsatzleiter"
			},
			{
				"id": "personal_lohn",
				"abteilung": "lohn"
			},
			{
				"id": "verwaltung",
				"abteilung": "verwaltung"
			},
			{
				"id": "steuer",
				"abteilung": "verwaltung"
			},
			{
				"id": "lager_fuhrpark",
				"abteilung": "material"
			},
			{
				"id": "rechnung_unterkunft",
				"abteilung": "lnb"
			},
			{
				"id": "qm",
				"abteilung": "qm"
			},
			{
				"id": "rechnungswesen",
				"abteilung": "projektmanager"
			},
			{
				"id": "sicherung",
				"abteilung": "einsatzleiter"
			},
			{
				"id": "tank_ln",
				"abteilung": "lnb"
			},
			{
				"id": "bilanz_eingang",
				"abteilung": "verwaltung"
			},
			{
				"id": "material_logistik",
				"abteilung": "material"
			},
			{
				"id": "fuhrpark_uebergabe",
				"abteilung": "fuhrpark"
			},
			{
				"id": "projekt_altlasten_steuer",
				"abteilung": null
			},
			{
				"id": "ausschreibung_qm",
				"abteilung": null
			}
		]
	};

//#endregion
//#region src/lib/zwilling/katalogModelle-1204.gen.json
	var katalogModelle_1204_gen_default = {
		_quelle: "GÉNÉRÉ par scripts/netz-katalog-generieren.mjs --rejeu-1204 (T13, 04.12), SANS LECTURE DE LA PROD : l'export prod lecture seule du 28.11 (ablaeufe-prod-20261128.json, sha256 10d3afec5d5745ab6e933901321b41aff755e494877c51656a37b7f2198b804c) rejoué dans pglite avec les migrations datées du 28.11 et après (inventaire : scripts/lib/netz-katalog-rejeu.mjs) et le geste Q-E fait une fois en prod (netz_qe_saisie_1202 : 5 Abläufe neufs, 3 étapes ajoutées) ; sha256 = celui de l'export pglite. Les « Übernehmen » de l'app après le 28.11 : nicht gelesen (contrôle : --1204 <export prod neuf> --pruefen). Ids, fonctions et délais seulement ; ne pas éditer à la main",
		sha256: "ec5bd721c838ee6c1a6d0a089a870af26444f52c16138239f5c89bc94f4e04cf",
		modelle: [
			{
				"id": "abwesenheit_ersatz",
				"version": 2,
				"archiviert": false,
				"ergaenzung": true,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "verwaltung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "verwaltung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "altfall_klaerung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "projekt_altlasten_steuer",
						"frist_werktage": 5
					},
					{
						"nr": 2,
						"funktion_id": "projekt_altlasten_steuer",
						"frist_werktage": 5
					},
					{
						"nr": 3,
						"funktion_id": "projekt_altlasten_steuer",
						"frist_werktage": 10
					}
				]
			},
			{
				"id": "arbeitsunfall",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "sicherung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "qm",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "personal_lohn",
						"frist_werktage": 5
					}
				]
			},
			{
				"id": "audit_probe",
				"version": 2,
				"archiviert": false,
				"ergaenzung": true,
				"schritte": [{
					"nr": 1,
					"funktion_id": "ln_ausgang",
					"frist_werktage": 3
				}]
			},
			{
				"id": "auslagen",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "verwaltung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "ausschreibung_angebot",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "ausschreibung_qm",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "sicherung",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "ausschreibung_qm",
						"frist_werktage": 2
					},
					{
						"nr": 6,
						"funktion_id": "ausschreibung_qm",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "austritt",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "personal_lohn",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "material_logistik",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 3
					},
					{
						"nr": 6,
						"funktion_id": "tank_ln",
						"frist_werktage": 3
					},
					{
						"nr": 7,
						"funktion_id": "verwaltung",
						"frist_werktage": 5
					},
					{
						"nr": 8,
						"funktion_id": "personal_lohn",
						"frist_werktage": 5
					}
				]
			},
			{
				"id": "baustellenende",
				"version": 2,
				"archiviert": false,
				"ergaenzung": true,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "qm",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "eingangsrechnung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "steuer",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "einsatz_zur_rechnung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 6,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 1
					},
					{
						"nr": 7,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					},
					{
						"nr": 8,
						"funktion_id": "steuer",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "fahrgemeinschaft_ausfall",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 0
					},
					{
						"nr": 3,
						"funktion_id": "tank_ln",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "fahrzeug",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 5
					},
					{
						"nr": 2,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 6,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "fahrzeug_nehmen",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "tank_ln",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "fahrzeug_rueckgabe",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "fahrzeug_schaden",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 0
					},
					{
						"nr": 3,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "personal_lohn",
						"frist_werktage": 5
					},
					{
						"nr": 6,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 7,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "fuehrerschein_kontrolle",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "jahresabschluss",
				"version": 2,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "material_logistik",
						"frist_werktage": 5
					},
					{
						"nr": 2,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 5
					},
					{
						"nr": 3,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 10
					},
					{
						"nr": 4,
						"funktion_id": "buchhaltung",
						"frist_werktage": 10
					},
					{
						"nr": 5,
						"funktion_id": "steuer",
						"frist_werktage": 15
					},
					{
						"nr": 6,
						"funktion_id": "projekt_altlasten_steuer",
						"frist_werktage": 10
					}
				]
			},
			{
				"id": "ln_anforderung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "tank_ln",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "tank_ln",
						"frist_werktage": 5
					}
				]
			},
			{
				"id": "material_qr",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "material_logistik",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "material_logistik",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "material_verlust",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "material_logistik",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "material_logistik",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "qm",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "materialbestellung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "material_logistik",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "qm",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "steuer",
						"frist_werktage": 2
					},
					{
						"nr": 6,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "mietmaterial",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "material_logistik",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 5
					},
					{
						"nr": 4,
						"funktion_id": "material_logistik",
						"frist_werktage": 1
					},
					{
						"nr": 5,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 6,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "mitarbeitergespraech",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "verwaltung",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "verwaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "monatsabschluss_lohn",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					},
					{
						"nr": 6,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					},
					{
						"nr": 7,
						"funktion_id": "steuer",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "nachtrag",
				"version": 2,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 10
					},
					{
						"nr": 6,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 10
					},
					{
						"nr": 7,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "nachweis_ablauf",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "verwaltung",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "verwaltung",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "qm",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "neue_baustelle",
				"version": 3,
				"archiviert": false,
				"ergaenzung": true,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "sicherung",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "qm",
						"frist_werktage": 1
					},
					{
						"nr": 6,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 7,
						"funktion_id": "ausschreibung_qm",
						"frist_werktage": 5
					}
				]
			},
			{
				"id": "neueinstellung",
				"version": 2,
				"archiviert": false,
				"ergaenzung": true,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "personal_lohn",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "verwaltung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "personal_lohn",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "material_logistik",
						"frist_werktage": 1
					},
					{
						"nr": 5,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "nichtkonformitaet",
				"version": 2,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "qm",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "sicherung",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "qm",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "ausschreibung_qm",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "problem_baustelle",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "sicherung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "projekt_controlling",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "buchhaltung",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "projekt_wochenstatus",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "projekt_altlasten_steuer",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "projekt_altlasten_steuer",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "prozess_verbesserung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "qm",
						"frist_werktage": 3
					},
					{
						"nr": 2,
						"funktion_id": "buchhaltung",
						"frist_werktage": 5
					},
					{
						"nr": 3,
						"funktion_id": "qm",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "qm_jahresbewertung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "ausschreibung_qm",
						"frist_werktage": 10
					},
					{
						"nr": 2,
						"funktion_id": "qm",
						"frist_werktage": 5
					},
					{
						"nr": 3,
						"funktion_id": "ausschreibung_qm",
						"frist_werktage": 5
					},
					{
						"nr": 4,
						"funktion_id": "qm",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "qualitaet_baustelle",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "qm",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "sicherung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "qm",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "rechnung_verfolgung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "buchhaltung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "buchhaltung",
						"frist_werktage": 5
					}
				]
			},
			{
				"id": "schicht_tausch",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "sicherungsplan",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "sicherung",
						"frist_werktage": 3
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "sicherung",
						"frist_werktage": 5
					},
					{
						"nr": 4,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 5,
						"funktion_id": "qm",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "steuer_finanzamt",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "projekt_altlasten_steuer",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "buchhaltung",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "projekt_altlasten_steuer",
						"frist_werktage": 5
					},
					{
						"nr": 4,
						"funktion_id": "projekt_altlasten_steuer",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "storno_ausgangsrechnung",
				"version": 2,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "rechnungswesen",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					},
					{
						"nr": 6,
						"funktion_id": "steuer",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "strafzettel",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "verwaltung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					},
					{
						"nr": 6,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "tank_beleg_fehlt",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "tank_ln",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "buchhaltung",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "tank_kontrolle",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "tank_ln",
						"frist_werktage": 3
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "buchhaltung",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "tankbeleg",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "tank_ln",
						"frist_werktage": 0
					},
					{
						"nr": 2,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "buchhaltung",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "unterkunft",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "tank_ln",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 6,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 7,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 8,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					}
				]
			},
			{
				"id": "unterkunft_auszug",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 5
					},
					{
						"nr": 4,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 2
					},
					{
						"nr": 5,
						"funktion_id": "buchhaltung",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "unterkunft_einzug",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					}
				]
			},
			{
				"id": "unterkunft_problem",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "verwaltung",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "personal_lohn",
						"frist_werktage": 5
					}
				]
			},
			{
				"id": "unterweisung_schulung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "qm",
						"frist_werktage": 3
					},
					{
						"nr": 2,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 4,
						"funktion_id": "verwaltung",
						"frist_werktage": 3
					},
					{
						"nr": 5,
						"funktion_id": "qm",
						"frist_werktage": 5
					}
				]
			},
			{
				"id": "urlaub_antrag",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "verwaltung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "verwaltung",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "personal_lohn",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "ust_bwa",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "tank_ln",
						"frist_werktage": 2
					},
					{
						"nr": 2,
						"funktion_id": "bilanz_eingang",
						"frist_werktage": 3
					},
					{
						"nr": 3,
						"funktion_id": "buchhaltung",
						"frist_werktage": 3
					},
					{
						"nr": 4,
						"funktion_id": "steuer",
						"frist_werktage": 3
					}
				]
			},
			{
				"id": "vorschuss",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "personal_lohn",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "buchhaltung",
						"frist_werktage": 2
					},
					{
						"nr": 3,
						"funktion_id": "personal_lohn",
						"frist_werktage": 10
					}
				]
			},
			{
				"id": "wochenplan_bestaetigung",
				"version": 1,
				"archiviert": false,
				"ergaenzung": false,
				"schritte": [
					{
						"nr": 1,
						"funktion_id": "einsatzleitung",
						"frist_werktage": 1
					},
					{
						"nr": 2,
						"funktion_id": "fuhrpark_uebergabe",
						"frist_werktage": 1
					},
					{
						"nr": 3,
						"funktion_id": "rechnung_unterkunft",
						"frist_werktage": 1
					},
					{
						"nr": 4,
						"funktion_id": "lager_fuhrpark",
						"frist_werktage": 1
					},
					{
						"nr": 5,
						"funktion_id": "ln_ausgang",
						"frist_werktage": 0
					}
				]
			}
		],
		funktionen: [
			{
				"id": "buchhaltung",
				"abteilung": "master"
			},
			{
				"id": "ln_ausgang",
				"abteilung": "lnb"
			},
			{
				"id": "einsatzleitung",
				"abteilung": "einsatzleiter"
			},
			{
				"id": "personal_lohn",
				"abteilung": "lohn"
			},
			{
				"id": "verwaltung",
				"abteilung": "verwaltung"
			},
			{
				"id": "steuer",
				"abteilung": "verwaltung"
			},
			{
				"id": "lager_fuhrpark",
				"abteilung": "material"
			},
			{
				"id": "rechnung_unterkunft",
				"abteilung": "lnb"
			},
			{
				"id": "qm",
				"abteilung": "qm"
			},
			{
				"id": "rechnungswesen",
				"abteilung": "projektmanager"
			},
			{
				"id": "sicherung",
				"abteilung": "einsatzleiter"
			},
			{
				"id": "tank_ln",
				"abteilung": "lnb"
			},
			{
				"id": "bilanz_eingang",
				"abteilung": "verwaltung"
			},
			{
				"id": "material_logistik",
				"abteilung": "material"
			},
			{
				"id": "fuhrpark_uebergabe",
				"abteilung": "fuhrpark"
			},
			{
				"id": "projekt_altlasten_steuer",
				"abteilung": null
			},
			{
				"id": "ausschreibung_qm",
				"abteilung": null
			}
		]
	};

//#endregion
//#region src/lib/zwilling/drahtVorschlaege.js
	const s = (id, von, nach, extra = {}) => Object.freeze({
		id,
		von,
		nach,
		wirkung: "startet",
		...extra
	});
	const m = (id, von, nach, extra = {}) => Object.freeze({
		id,
		von,
		nach,
		wirkung: "meldet",
		...extra
	});
	const b = (id, von, nach, extra = {}) => Object.freeze({
		id,
		von,
		nach,
		wirkung: "beendet",
		...extra
	});
	/** A. Un fait démarre un Ablauf. */
	const START = [
		s("S01", "kalender:woechentlich", "wochenplan_bestaetigung", { wenn: "jede KW, sobald der Plan gesendet wird" }),
		s("S02", "regel:tausch_offen", "schicht_tausch"),
		s("S03", "glocke:ma_absage", "abwesenheit_ersatz"),
		s("S04", "kette:abwesenheit", "abwesenheit_ersatz", { frage: "Ergänzung zur Kette: mit der Kette starten?" }),
		s("S05", "glocke:antrag_neu", "abwesenheit_ersatz", {
			serverPruefbar: false,
			art: "krank",
			wenn: "Antragsart Krankmeldung",
			frage: "Krankmeldung ist ein Abwesenheits-Signal: nur als Name"
		}),
		s("S06", "glocke:krank_aus_durchfuehrung", "abwesenheit_ersatz", { schutz: ["paie"] }),
		s("S07", "glocke:arbeitsunfall", "arbeitsunfall", { schutz: ["person"] }),
		s("S08", "glocke:antrag_neu", "urlaub_antrag", {
			serverPruefbar: false,
			wenn: "Antragsart Urlaub"
		}),
		s("S09", "glocke:antrag_neu", "vorschuss", {
			serverPruefbar: false,
			art: "vorschuss",
			wenn: "Antragsart Vorschuss",
			schutz: ["geld"]
		}),
		s("S10", "glocke:antrag_neu", "mitarbeitergespraech", {
			serverPruefbar: false,
			wenn: "Antragsart Gespräch oder Sonstiges",
			schutz: ["person"]
		}),
		s("S11", "ereignis:antrag:auslagen", "auslagen", {
			schutz: ["geld"],
			frage: "Es gibt im Code KEINE Antragsart Auslagen: anlegen?"
		}),
		s("S12", "kette:aufnahme", "neueinstellung", { schutz: ["person"] }),
		s("S13", "ereignis:verwaltung:austritt", "austritt", {
			wenn: "Austritt-Geste der letzten 30 Tage (Kaskaden-Journal ; D2, M3 28.11 ; Schalter tagesbericht:netz_austritt)",
			schutz: ["person"],
			frage: "Austritt sendet heute keine Glocke"
		}),
		s("S14", "regel:nachweis_laeuft_ab", "nachweis_ablauf"),
		s("S15", "regel:pflicht_vor_einsatz", "nachweis_ablauf"),
		s("S16", "regel:ma_nicht_planbar", "nachweis_ablauf"),
		s("S17", "kette:erneuerung_nachweis", "nachweis_ablauf"),
		s("S18", "glocke:unterweisung_faellig", "unterweisung_schulung", { wenn: "14 / 3 / 0 Tage vor Ablauf (Server)" }),
		s("S20", "glocke:machbarkeit_angenommen", "neue_baustelle"),
		s("S21", "kette:neuer_auftrag", "neue_baustelle"),
		s("S22", "regel:schicht_problem", "problem_baustelle"),
		s("S23", "glocke:ma_problem", "problem_baustelle", { frage: "Gleicher Fakt wie schicht_problem? Dann nur einer" }),
		s("S24", "glocke:ma_notfall", "problem_baustelle", { wenn: "sofort (kritisch)" }),
		s("S25", "glocke:bautagebuch_behinderung", "problem_baustelle"),
		s("S26", "regel:kontrolle_offen", "qualitaet_baustelle"),
		s("S27", "regel:nk_bewertung_offen", "nichtkonformitaet"),
		s("S28", "glocke:nichtkonformitaet_qm_neu", "nichtkonformitaet", { wenn: "Abweichung von einem MA gemeldet" }),
		s("S29", "kette:audit_probe", "audit_probe"),
		s("S30", "kette:baustellenende", "baustellenende"),
		s("S31", "ereignis:plan:baustelle_abgeschlossen", "baustellenende", {
			wenn: "Baustelle auf « abgeschlossen » gesetzt, in den letzten 30 Tagen (D2, M3 28.11 ; Schalter tagesbericht:netz_baustelle_abgeschlossen)",
			frage: "Heute startet die Kette nur von Hand aus der Akte"
		}),
		s("S32", "kalender:jaehrlich", "audit_probe", { frage: "Jährliche Audit-Probe ohne Anlass?" }),
		s("S40", "regel:ln_fehlt", "ln_anforderung"),
		s("S41", "glocke:ln_akzeptiert", "einsatz_zur_rechnung", { wenn: "LN akzeptiert (auch ohne Anforderung eingegangen)" }),
		s("S42", "regel:lv_alarm", "nachtrag"),
		s("S43", "ereignis:rechnung:ausgang_ueberfaellig", "rechnung_verfolgung", {
			wenn: "Zahlungsziel seit 1 bis 60 Tagen überschritten, weder bezahlt noch storniert (D2, M3 28.11 ; Schalter tagesbericht:netz_rechnung_ueberfaellig)",
			frage: "Signal fehlt: Zahlungsziel überschritten (rechnung_bezahlt gibt es nur in der Demo)"
		}),
		s("S44", "ereignis:rechnung:storno", "storno_ausgangsrechnung", {
			wenn: "Rechnung im Register storniert, Rechnungsdatum der letzten 60 Tage (D2, M3 28.11 ; Schalter tagesbericht:netz_rechnung_storno)",
			schutz: ["kunde"],
			frage: "Storno hat heute keinen Geste/Signal"
		}),
		s("S45", "ereignis:rechnung:eingang", "eingangsrechnung", {
			wenn: "Rechnung ohne eigenes Ablauf (nicht Material, Miete, Unterkunft, Werkstatt)",
			frage: "Signal fehlt: Eingangsrechnung eingegangen"
		}),
		s("S46", "kalender:monatlich", "projekt_controlling", { wenn: "am 1. Werktag des Monats (D4, M3 28.11)" }),
		s("S47", "kalender:monatlich", "monatsabschluss_lohn"),
		s("S48", "kalender:monatlich", "ust_bwa"),
		s("S49", "kalender:jaehrlich", "jahresabschluss"),
		s("S50", "regel:fahrzeug_tuev_laeuft_ab", "fahrzeug"),
		s("S51", "kette:erneuerung_tuev", "fahrzeug"),
		s("S52", "ereignis:fuhrpark:wartung_faellig", "fahrzeug", {
			wenn: "geplante Wartung in den nächsten 30 Tagen (D2, M3 28.11 ; Schalter tagesbericht:netz_wartung)",
			frage: "Signal fehlt: Wartung (keine Frist im Code)"
		}),
		s("S53", "ereignis:fuhrpark:versicherung_faellig", "fahrzeug", {
			wenn: "aktive Police endet in 60 Tagen, ohne Folgepolice (D2, M3 28.11 ; Schalter tagesbericht:netz_versicherung)",
			frage: "Signal fehlt: Versicherung"
		}),
		s("S96", "ereignis:fuhrpark:tuev_faellig", "fahrzeug", { wenn: "HU/TÜV des Fahrzeugs fällig in den nächsten 30 Tagen (oder seit höchstens 30 Tagen abgelaufen), Fahrzeug nicht stillgelegt (D2, M3 29.11 ; Schalter tagesbericht:netz_tuev)" }),
		s("S54", "regel:fuehrerschein_laeuft_ab", "fuehrerschein_kontrolle"),
		s("S55", "kette:erneuerung_fuehrerschein", "fuehrerschein_kontrolle"),
		s("S56", "kalender:halbjaehrlich", "fuehrerschein_kontrolle", { wenn: "im Januar und Juli, am 1. Werktag (D4, M3 28.11)" }),
		s("S57", "regel:fahrzeug_bedarf", "fahrzeug_nehmen"),
		s("S58", "glocke:fz_anfrage", "fahrzeug_nehmen"),
		s("S59", "glocke:fahrzeug_entzogen", "fahrzeug_rueckgabe"),
		s("S60", "glocke:fz_panne", "fahrzeug_schaden", { wenn: "Panne, Schaden oder Unfall" }),
		s("S61", "glocke:fahrgemeinschaft_fahrzeug_problem", "fahrzeug_schaden"),
		s("S62", "glocke:fz_protokoll", "fahrzeug_schaden", {
			serverPruefbar: false,
			wenn: "Rückgabe-Protokoll mit Mangel",
			frage: "Heute nicht verdrahtet"
		}),
		s("S97", "ereignis:fuhrpark:rueckgabe_mangel", "fahrzeug_schaden", { wenn: "Rückgabe-Protokoll mit neuem Mangel (nicht aus dem letzten Protokoll übernommen), in den letzten 30 Tagen, nicht widerrufen (D2, M3 29.11 ; Schalter tagesbericht:netz_rueckgabe_mangel)" }),
		s("S63", "ereignis:fuhrpark:bussgeld", "strafzettel", {
			wenn: "Bußgeld-Ereignis der letzten 30 Tage (D2, M3 28.11 ; Schalter tagesbericht:netz_bussgeld)",
			frage: "Bußgeld sendet heute keine Glocke"
		}),
		s("S64", "regel:kraftstoff_offen", "tankbeleg"),
		s("S65", "regel:beleg_fehlt", "tank_beleg_fehlt"),
		s("S66", "glocke:tankbeleg_verloren_gemeldet", "tank_beleg_fehlt"),
		s("S67", "kalender:monatlich", "tank_kontrolle"),
		s("S68", "glocke:fahrgemeinschaft_fahrer_ausgefallen", "fahrgemeinschaft_ausfall"),
		s("S69", "glocke:fahrgemeinschaft_fahrer_fehlt", "fahrgemeinschaft_ausfall"),
		s("S70", "regel:fahrt_nach_planaenderung", "fahrgemeinschaft_ausfall", {
			wenn: "Fahrer betroffen",
			frage: "Passt nur teilweise"
		}),
		s("S80", "regel:material_nicht_bereit", "material_verlust"),
		s("S81", "glocke:material_verlust_ma", "material_verlust"),
		s("S82", "glocke:verlust_nachtraeglich", "material_verlust"),
		s("S83", "glocke:material_uebergabe_fehlgeschlagen", "material_verlust"),
		s("S84", "regel:bestand_niedrig", "materialbestellung"),
		s("S85", "kette:erneuerung_material", "materialbestellung", { frage: "Erneuerung Material = Bestellung?" }),
		s("S86", "glocke:material_mitgenommen", "material_qr", { wenn: "per QR genommen" }),
		s("S87", "glocke:material_rueckgabe_pruefung", "material_qr", { wenn: "per QR zurückgegeben" }),
		s("S88", "ereignis:projektierung:geprueft", "mietmaterial", {
			wenn: "Mietmaterial im geprüften Plan — Plan geprüft in den letzten 30 Tagen (D2, M3 28.11 ; Schalter tagesbericht:netz_projektierung_geprueft)",
			frage: "Projektierung geprüft meldet heute nichts an Material"
		}),
		s("S90", "regel:unterkunft_fehlt", "unterkunft"),
		s("S91", "glocke:unterkunft_vertrag_ablauf", "unterkunft_auszug", { wenn: "60 Tage vor Vertragsende (Server)" }),
		s("S92", "glocke:unterkunft_leerstand_warnung", "unterkunft_auszug"),
		s("S93", "glocke:unterkunft_problem", "unterkunft_problem"),
		s("S95", "glocke:qm_nachfass", "prozess_verbesserung", { frage: "Nachfassen ohne Wirkung → Prozess verbessern?" })
	];
	/** B. Une étape EST un sous-Ablauf : son ouverture le démarre, sa fin la renseigne « erledigt ». */
	const UNTER = [
		s("U01", "schritt:neue_baustelle#2", "sicherungsplan"),
		s("U02", "schritt:neue_baustelle#3", "fahrzeug_nehmen"),
		s("U03", "schritt:neue_baustelle#4", "unterkunft", { wenn: "Unterkunft nötig" }),
		s("U04", "schritt:neue_baustelle#5", "qualitaet_baustelle"),
		s("U05", "schritt:arbeitsunfall#4", "nichtkonformitaet"),
		s("U06", "schritt:austritt#3", "fahrzeug_rueckgabe", { wenn: "Fahrzeug zugeordnet" }),
		s("U07", "schritt:austritt#5", "unterkunft_auszug", { wenn: "Unterkunft belegt" }),
		s("U08", "schritt:baustellenende#2", "fahrzeug_rueckgabe"),
		s("U09", "schritt:material_verlust#5", "materialbestellung", { wenn: "Ersatz nötig" }),
		s("U10", "schritt:neueinstellung#3", "materialbestellung", { wenn: "PSA nicht auf Lager" }),
		s("U11", "schritt:neueinstellung#5", "unterkunft_einzug", { wenn: "Unterkunft nötig" }),
		s("U12", "schritt:wochenplan_bestaetigung#3", "unterkunft_einzug", { wenn: "neuer Bewohner" }),
		s("U13", "schritt:wochenplan_bestaetigung#2", "fahrzeug_nehmen", { wenn: "Fahrzeug fehlt" }),
		s("U14", "schritt:nachtrag#5", "rechnung_verfolgung", { wenn: "abgerechnet und nicht bezahlt bei Fälligkeit" }),
		s("U15", "schritt:qualitaet_baustelle#4", "unterweisung_schulung", { wenn: "Schulungsnachweis fehlt" }),
		s("U16", "schritt:projekt_controlling#4", "nachtrag", { wenn: "Mehrleistung erkannt" }),
		s("U17", "schritt:unterkunft#2", "tank_kontrolle", {
			wenn: "Fahrtkosten statt Unterkunft",
			frage: "Abwägung Tankgeld/Unterkunft: eigener Ablauf?"
		})
	];
	/** C. La fin d'un Ablauf démarre le suivant (seulement quand aucun événement ne porte déjà le fait). */
	const FOLGE = [
		s("F01", "ende:arbeitsunfall", "abwesenheit_ersatz", { wenn: "arbeitsunfähig" }),
		s("F02", "ende:urlaub_antrag", "abwesenheit_ersatz", { wenn: "genehmigt und Schichten geplant" }),
		s("F03", "ende:abwesenheit_ersatz", "fahrgemeinschaft_ausfall", { wenn: "Ausfall ist Fahrer" }),
		s("F04", "ende:abwesenheit_ersatz", "unterkunft_einzug", { wenn: "Ersatz braucht ein Bett" }),
		s("F05", "ende:neueinstellung", "unterweisung_schulung"),
		s("F06", "ende:baustellenende", "unterkunft_auszug", { wenn: "Unterkunft belegt" }),
		s("F07", "ende:baustellenende", "prozess_verbesserung", { wenn: "Lektion festgehalten (Kette: Lehren)" }),
		s("F08", "ende:einsatz_zur_rechnung", "rechnung_verfolgung", { wenn: "bei Fälligkeit nicht bezahlt" }),
		s("F09", "ende:storno_ausgangsrechnung", "einsatz_zur_rechnung", {
			wenn: "neue Rechnung nötig",
			schutz: ["kunde"]
		}),
		s("F10", "ende:qualitaet_baustelle", "nichtkonformitaet", { wenn: "Mangel festgestellt" }),
		s("F11", "ende:problem_baustelle", "nichtkonformitaet", { wenn: "Abweichung festgestellt" }),
		s("F12", "ende:unterkunft_problem", "nichtkonformitaet", { wenn: "Abweichung festgestellt" }),
		s("F13", "ende:nichtkonformitaet", "unterweisung_schulung", { wenn: "Maßnahme Schulung" }),
		s("F14", "ende:nichtkonformitaet", "prozess_verbesserung", { wenn: "Maßnahme Prozess" }),
		s("F15", "ende:nichtkonformitaet", "audit_probe", {
			wenn: "wesentlich: Meldung an den Auftraggeber",
			schutz: ["kunde"]
		}),
		s("F16", "ende:schicht_tausch", "wochenplan_bestaetigung", { wenn: "Plan geändert: neu senden" }),
		s("F17", "ende:fuehrerschein_kontrolle", "fahrzeug_rueckgabe", { wenn: "Führerschein ungültig" }),
		s("F18", "ende:fahrzeug_schaden", "strafzettel", { wenn: "Bußgeld zum Unfall" }),
		s("F19", "ende:monatsabschluss_lohn", "ust_bwa", { schutz: ["paie"] }),
		s("F20", "ende:tank_kontrolle", "fahrzeug", { wenn: "Verbrauch auffällig: Werkstatt" }),
		s("F21", "ende:neue_baustelle", "mietmaterial", { wenn: "Mietmaterial nötig" })
	];
	/** D. Un fait renseigne une étape déjà ouverte (au-delà des règles, dérivées par l'Aufgabe). */
	const MELDET = [
		m("R01", "glocke:ln_angefordert", "ln_anforderung#1"),
		m("R02", "glocke:ln_unterschrift_angefordert", "ln_anforderung#2"),
		m("R03", "glocke:ln_eingereicht", "ln_anforderung#3"),
		m("R04", "glocke:ln_abgelehnt", "ln_anforderung#4", { wenn: "Abweichung zu klären" }),
		m("R05", "glocke:ln_klaerung", "ln_anforderung#4"),
		m("R06", "regel:rechnung_fehlt", "einsatz_zur_rechnung#4"),
		m("R07", "glocke:rechnung_zuordnung_vorschlag", "einsatz_zur_rechnung#7"),
		m("R08", "glocke:rechnung_zugeordnet", "einsatz_zur_rechnung#7"),
		m("R09", "glocke:nachtrag_eingereicht", "nachtrag#4"),
		m("R10", "glocke:nachtrag_entschieden", "nachtrag#5"),
		m("R11", "glocke:nachtrag_abrechenbar", "nachtrag#6"),
		m("R12", "glocke:tankbeleg_eingereicht", "tankbeleg#2"),
		m("R13", "glocke:tankbeleg_doppelt", "tankbeleg#2", { wenn: "Doppelbeleg: blockiert" }),
		m("R14", "glocke:tankbeleg_mahnung", "tank_beleg_fehlt#1", { wenn: "3 / 7 / 14 Tage (Server)" }),
		m("R15", "glocke:kraftstoff_rueckzahlung", "tank_beleg_fehlt#3"),
		m("R16", "glocke:kraftstoff_ueber_schaetzung", "tank_kontrolle#1"),
		m("R17", "glocke:fz_protokoll", "fahrzeug_nehmen#2", { wenn: "Übernahme" }),
		m("R18", "glocke:fz_protokoll", "fahrzeug_rueckgabe#1", { wenn: "Rückgabe" }),
		m("R19", "glocke:fz_ohne_uebergabe", "fahrzeug_nehmen#2", { wenn: "blockiert: kein Protokoll" }),
		m("R20", "glocke:unterkunft_kuendigungsfrist", "unterkunft_auszug#3", { wenn: "letzter Kündigungstag" }),
		m("R21", "glocke:unterkunft_zugewiesen", "unterkunft#5"),
		m("R22", "glocke:unterkunft_zahlung_ueberfaellig", "unterkunft#8", { wenn: "Miete überfällig" }),
		m("R23", "glocke:unterkunft_kaution", "unterkunft_auszug#3"),
		m("R24", "glocke:unterkunft_problem_status", "unterkunft_problem#1"),
		m("R25", "glocke:material_ausgegeben", "material_qr#1"),
		m("R26", "glocke:material_rueckgabe_faellig", "material_qr#2"),
		m("R27", "glocke:nichtkonformitaet", "nichtkonformitaet#2"),
		m("R28", "glocke:qm_freigabe", "qualitaet_baustelle#5"),
		m("R29", "glocke:projektierung_erinnerung", "sicherungsplan#2", { wenn: "Vier-Augen-Prüfung offen" }),
		m("R30", "glocke:dokument_angefordert", "nachweis_ablauf#1"),
		m("R31", "glocke:dokument_freigegeben", "nachweis_ablauf#3"),
		m("R32", "glocke:schulung_angekuendigt", "unterweisung_schulung#2"),
		m("R33", "glocke:bestaetigung_offen", "wochenplan_bestaetigung#1", { wenn: "J+1 / J+3 (Server)" }),
		m("R34", "glocke:tausch_kollege", "schicht_tausch#1"),
		m("R35", "glocke:schicht_nicht_durchgefuehrt", "einsatz_zur_rechnung#1", { wenn: "blockiert: Präsenz rot" }),
		m("R36", "glocke:fahrgemeinschaft_empfang", "fahrgemeinschaft_ausfall#1"),
		m("R37", "glocke:au_eingegangen", "abwesenheit_ersatz#1"),
		m("R38", "glocke:einsatz_freigabe_angefordert", "urlaub_antrag#2")
	];
	/** E. Le fait a disparu : l'Ablauf ouvert pour le même objet se clôt (proposé). */
	const ENDE = [
		b("B01", "glocke:tausch_zurueckgezogen", "schicht_tausch"),
		b("B02", "glocke:tausch_umgesetzt", "schicht_tausch"),
		b("B03", "glocke:unterkunft_problem_erledigt", "unterkunft_problem"),
		b("B04", "glocke:material_nicht_erhalten_zurueckgezogen", "material_verlust"),
		b("B05", "glocke:urlaub_storniert", "urlaub_antrag"),
		b("B06", "glocke:fahrgemeinschaft_storno", "fahrgemeinschaft_ausfall"),
		b("B07", "glocke:kraftstoff_anfrage_abgelehnt", "tankbeleg"),
		b("B08", "ereignis:rechnung:bezahlt", "rechnung_verfolgung", {
			wenn: "Rechnung im Register bezahlt, nur wenn die Verfolgung dieser Rechnung läuft (D2, M3 28.11 ; Schalter tagesbericht:netz_rechnung_bezahlt)",
			frage: "Signal nur in der Demo: Zahlungseingang fehlt"
		})
	];
	const DRAHT_VORSCHLAEGE = Object.freeze([
		...START,
		...UNTER,
		...FOLGE,
		...MELDET,
		...ENDE
	]);
	/**
	* Les liens posés APRÈS le fichier de décisions D1 (draht-entscheidungen-20261128.json, 160 liens). Aucune décision
	* n'existe pour eux : ils restent « offen » et ne produisent RIEN tant que M3 n'a pas écrit la sienne
	* (tagesbericht_draht_entscheiden : ja, stufe 1). Le fichier D1 n'est pas réécrit : il garde la trace du 28.11.
	*/
	const NACH_D1 = Object.freeze(["S96", "S97"]);
	/**
	* Les faits qu'il faut CRÉER pour que le réseau tourne seul (aucune Glocke, aucune règle aujourd'hui).
	* Chaque entrée : la clé utilisée ci-dessus et ce qui manque. C'est la liste « à faire » des poses (M3).
	* `geliefert` : la migration D2 qui fournit le fait (fonction tagesbericht_netz_ereignisse_<groupe>) et sa clé AUS. `ausserhalb` (M9 P4, 30.11) : le fait vit HORS de l'app par décision de la propriétaire — aucune migration ne le fournit ; jamais avec `geliefert`.
	*/
	const FEHLENDE_SIGNALE = Object.freeze([
		{
			von: "ereignis:antrag:auslagen",
			fehlt: "Antragsart Auslagen im MA-Antrag",
			ausserhalb: "Auslagen werden außerhalb der App erfasst (Inhaberin 30.11)"
		},
		{
			von: "ereignis:verwaltung:austritt",
			fehlt: "Glocke beim Austritt (Geste existiert, ohne Glocke)",
			geliefert: {
				migration: "20261128900600",
				schalter: "tagesbericht:netz_austritt"
			}
		},
		{
			von: "ereignis:plan:baustelle_abgeschlossen",
			fehlt: "Signal Baustelle abgeschlossen (Kette startet nur von Hand)",
			geliefert: {
				migration: "20261128900800",
				schalter: "tagesbericht:netz_baustelle_abgeschlossen"
			}
		},
		{
			von: "ereignis:rechnung:ausgang_ueberfaellig",
			fehlt: "Zahlungsziel überschritten / Zahlungseingang",
			geliefert: {
				migration: "20261128900500",
				schalter: "tagesbericht:netz_rechnung_ueberfaellig"
			}
		},
		{
			von: "ereignis:rechnung:storno",
			fehlt: "Geste und Signal Storno Ausgangsrechnung",
			geliefert: {
				migration: "20261128900500",
				schalter: "tagesbericht:netz_rechnung_storno"
			}
		},
		{
			von: "ereignis:rechnung:eingang",
			fehlt: "Signal Eingangsrechnung eingegangen",
			ausserhalb: "Eingangsrechnungen werden außerhalb der App erfasst (Inhaberin 29.11)"
		},
		{
			von: "ereignis:fuhrpark:wartung_faellig",
			fehlt: "Frist Wartung",
			geliefert: {
				migration: "20261128900400",
				schalter: "tagesbericht:netz_wartung"
			}
		},
		{
			von: "ereignis:fuhrpark:versicherung_faellig",
			fehlt: "Frist Versicherung",
			geliefert: {
				migration: "20261128900400",
				schalter: "tagesbericht:netz_versicherung"
			}
		},
		{
			von: "ereignis:fuhrpark:tuev_faellig",
			fehlt: "Frist HU/TÜV als Fakt für den Server (die Regel S50 prüft nur die App)",
			geliefert: {
				migration: "20261129900200",
				schalter: "tagesbericht:netz_tuev"
			}
		},
		{
			von: "ereignis:fuhrpark:rueckgabe_mangel",
			fehlt: "Rückgabe-Protokoll mit Mangel als Fakt für den Server (die Glocke fz_protokoll sagt nicht, ob es einen Mangel gibt : S62)",
			geliefert: {
				migration: "20261129901200",
				schalter: "tagesbericht:netz_rueckgabe_mangel"
			}
		},
		{
			von: "ereignis:fuhrpark:bussgeld",
			fehlt: "Glocke beim Bußgeld (Geste existiert, ohne Glocke)",
			geliefert: {
				migration: "20261128900400",
				schalter: "tagesbericht:netz_bussgeld"
			}
		},
		{
			von: "ereignis:rechnung:bezahlt",
			fehlt: "nur in der Demo gesendet (glocke:rechnung_bezahlt) ; jetzt aus dem Register",
			geliefert: {
				migration: "20261128900500",
				schalter: "tagesbericht:netz_rechnung_bezahlt"
			}
		},
		{
			von: "ereignis:projektierung:geprueft",
			fehlt: "Signal Projektierung geprüft → Material- und Besetzungsbedarf",
			geliefert: {
				migration: "20261128900700",
				schalter: "tagesbericht:netz_projektierung_geprueft"
			}
		}
	]);
	const DRAHT_QE_SCHALTER = "netz:draht_qe_1202";
	const DRAHT_QE_1202 = Object.freeze([
		s("S98", "kalender:jaehrlich", "qm_jahresbewertung", { wenn: "im Januar, am 1. Werktag (QE1 ; Stufe 2 vorgeschlagen, Stufe 1 gesetzt ; Schalter netz:draht_qe_1202)" }),
		s("S99", "kalender:woechentlich", "projekt_wochenstatus", { wenn: "jede KW am 1. Werktag, solange das Großprojekt läuft; am Projektende ausschalten (QE2 ; Stufe 2 vorgeschlagen, Stufe 1 gesetzt ; Schalter netz:draht_qe_1202)" }),
		s("F22", "ende:qm_jahresbewertung", "prozess_verbesserung", { wenn: "Maßnahme beschlossen (QE4 ; Schalter netz:draht_qe_1202)" }),
		s("F23", "ende:projekt_wochenstatus", "nachtrag", { wenn: "Mehrleistung erkannt (QE5 ; Schalter netz:draht_qe_1202)" }),
		s("F24", "ende:altfall_klaerung", "prozess_verbesserung", { wenn: "Ursache liegt in einem Ablauf (QE6 ; Schalter netz:draht_qe_1202)" })
	]);
	const DRAHT_T45_SCHALTER = Object.freeze({
		S100: "fuhrpark:adac_frist_1204",
		S101: "material:miete_ende_server_1204",
		S102: "material:bestand_niedrig_server_1204"
	});
	const DRAHT_T45_1204 = Object.freeze([
		s("S100", "ereignis:fuhrpark:adac_faellig", "fahrzeug", {
			schutz: ["geld"],
			wenn: "ADAC-Schutz des Fahrzeugs endet in den nächsten 30 Tagen (oder ist seit höchstens 30 Tagen abgelaufen), Fahrzeug nicht stillgelegt (M10 T5a 04.12 ; Schalter fuhrpark:adac_frist_1204)"
		}),
		s("S101", "ereignis:material:miete_ende", "mietmaterial", {
			schutz: ["geld"],
			wenn: "Rückgabe von Mietmaterial an den Vermieter in den nächsten 3 Tagen fällig (oder seit höchstens 30 Tagen überfällig) (M10 T5b 04.12 ; Schalter material:miete_ende_server_1204)"
		}),
		s("S102", "ereignis:material:bestand_niedrig", "materialbestellung", {
			schutz: ["geld"],
			wenn: "Lagerbestand eines Artikels unter dem Mindestbestand (M10 T4b 04.12 ; Schalter material:bestand_niedrig_server_1204)"
		})
	]);
	/** M9 (02.12) : le catalogue selon la clé `netz:draht_qe_1202` (lue par l'appelant : `schalterAn` côté app, la carte
	*  read_from côté edge). Seul `true` ajoute les liens QE ; sinon DRAHT_VORSCHLAEGE, le même objet (hier : DRAHT_VORSCHLAEGE seul).
	*  M10 (04.12) : `t45` = { <clé>: true } (DRAHT_T45_SCHALTER) ajoute à la fin les liens dont la clé est AN ; absent, vide ou
	*  tout AUS : le MÊME objet qu'hier.
	*  M10-A1 (04.12) intégration 4 — T2 et T4+T5 avaient pris chacun le 2e paramètre : `t2` (t2Schalter : seul t2.antragArt === true
	*  change le catalogue) reste le 2e, `t45` devient le 3e et vaut par défaut le 2e (les deux cartes n'ont aucune clé commune :
	*  t2 = noms « antragArt »…, t45 = clés read_from « fuhrpark:… », « material:… ») — donc drahtKatalog(qeAn, t2) et
	*  drahtKatalog(qeAn, t45) rendent chacun ce que leur lot rendait ; l'edge passe les deux : drahtKatalog(qeAn, t2, t45). */
	function drahtKatalog(qeAn = false, t2 = null, t45 = t2) {
		const basis = qeAn === true ? DRAHT_MIT_QE : DRAHT_VORSCHLAEGE;
		const mitArt = t2 && t2.antragArt === true ? antragArtKatalog(basis) : basis;
		const an = t45 && typeof t45 === "object" ? DRAHT_T45_1204.filter((d) => t45[DRAHT_T45_SCHALTER[d.id]] === true) : [];
		return an.length ? Object.freeze([...mitArt, ...an]) : mitArt;
	}
	const DRAHT_MIT_QE = Object.freeze([...DRAHT_VORSCHLAEGE, ...DRAHT_QE_1202]);
	const T2_SCHALTER = Object.freeze({
		antragArt: "netz:antrag_art_1204",
		urlaubStornoEnde: "netz:urlaub_storno_ende_1204",
		ketteStart: "netz:kette_start_d2_1204",
		regelServer: "netz:regel_server_1204"
	});
	/** Les sortes de demande que le serveur transmet (liste FERMÉE) ; toute autre sorte = inconnue (aucun lien à `art` ne répond). */
	const T2_ANTRAG_ARTEN = Object.freeze([
		"urlaub",
		"krank",
		"vorschuss",
		"gespraech",
		"sonstige",
		"tausch"
	]);
	/** Les liens `glocke:antrag_neu` qui deviennent jugeables au serveur sous netz:antrag_art_1204, et la sorte qu'ils attendent. */
	const T2_ANTRAG_DRAEHTE = Object.freeze({
		S05: "krank",
		S08: "urlaub",
		S09: "vorschuss",
		S10: "gespraech"
	});
	/** Les Ketten du code dont le DÉPART est un fait D2 (groupe « kette ») : seulement celles dont l'Ablauf n'a aucun autre démarreur
	*  au serveur (un fait = un déclencheur ; les autres — abwesenheit, neuer_auftrag, baustellenende, audit_probe, erneuerung_tuev,
	*  erneuerung_fuehrerschein, erneuerung_material — doubleraient S03, S20, S31, S32, S96, S56 ou U09 ; TÜV et permis relèvent en plus d'une autre fenêtre : non ouverts, voir la fiche). */
	const T2_KETTEN = Object.freeze(["aufnahme", "erneuerung_nachweis"]);
	/** Les règles de la file calculées en SQL (groupe « regel »). nachweis_laeuft_ab, pflicht_vor_einsatz et ma_nicht_planbar ne
	*  se calculent pas proprement en SQL (plan, pièces, qualifications, Stamm de paie) ; ln_fehlt et kraftstoff_offen : modules
	*  interdits à ce lot (voir la fiche netz-regel-server-1204.md). */
	const T2_REGELN = Object.freeze([
		"tausch_offen",
		"nk_frist_ueberschritten",
		"nk_wirksamkeit_offen"
	]);
	/**
	* LE REGISTRE DES DÉMARREURS SERVEUR (lot T2) : chaque départ, sa source, son lien (validé D1 : « ja »), son Ablauf, sa clé et
	* la migration qui le fournit. Repris par signalRegister.js (serverStarter) et l'instantané netzKern.gen.json ; banc de
	* concordance : src/lib/zwilling/__tests__/netz-t2-starter-1204.test.js.
	*/
	const T2_STARTER = Object.freeze([
		{
			quelle: "glocke:antrag_neu",
			art: "urlaub",
			draht: "S08",
			ablauf: "urlaub_antrag",
			wirkung: "startet",
			schalter: T2_SCHALTER.antragArt,
			migration: "20261204200200",
			schutz: "paie"
		},
		{
			quelle: "glocke:antrag_neu",
			art: "krank",
			draht: "S05",
			ablauf: "abwesenheit_ersatz",
			wirkung: "startet",
			schalter: T2_SCHALTER.antragArt,
			migration: "20261204200200",
			schutz: "paie"
		},
		{
			quelle: "glocke:antrag_neu",
			art: "vorschuss",
			draht: "S09",
			ablauf: "vorschuss",
			wirkung: "startet",
			schalter: T2_SCHALTER.antragArt,
			migration: "20261204200200",
			schutz: "geld"
		},
		{
			quelle: "glocke:antrag_neu",
			art: "gespraech",
			draht: "S10",
			ablauf: "mitarbeitergespraech",
			wirkung: "startet",
			schalter: T2_SCHALTER.antragArt,
			migration: "20261204200200",
			schutz: "person"
		},
		{
			quelle: "glocke:urlaub_storniert",
			art: null,
			draht: "B05",
			ablauf: "urlaub_antrag",
			wirkung: "beendet",
			schalter: T2_SCHALTER.urlaubStornoEnde,
			migration: null,
			schutz: "paie"
		},
		{
			quelle: "kette:aufnahme",
			art: null,
			draht: "S12",
			ablauf: "neueinstellung",
			wirkung: "startet",
			schalter: T2_SCHALTER.ketteStart,
			migration: "20261204200210",
			schutz: "person"
		},
		{
			quelle: "kette:erneuerung_nachweis",
			art: null,
			draht: "S17",
			ablauf: "nachweis_ablauf",
			wirkung: "startet",
			schalter: T2_SCHALTER.ketteStart,
			migration: "20261204200210",
			schutz: null
		},
		{
			quelle: "regel:tausch_offen",
			art: null,
			draht: "S02",
			ablauf: "schicht_tausch",
			wirkung: "startet",
			schalter: T2_SCHALTER.regelServer,
			migration: "20261204200220",
			schutz: null
		}
	].map((x) => Object.freeze(x)));
	/** La carte read_from → les quatre clés du lot T2 (seul « an » allume ; toute autre forme = AUS). */
	function t2Schalter(karte) {
		const k = karte && typeof karte === "object" && !Array.isArray(karte) ? karte : {};
		return Object.freeze(Object.fromEntries(Object.entries(T2_SCHALTER).map(([name, key]) => [name, k[key] === "an"])));
	}
	const T2_ANTRAG_KATALOG = /* @__PURE__ */ new WeakMap();
	/** Sous netz:antrag_art_1204 : S05, S08, S09, S10 sans la marque G1 (`serverPruefbar: false`), avec la sorte attendue. Le reste,
	*  à l'octet (mêmes objets). Mémoïsé : le même catalogue d'entrée rend le même objet. */
	function antragArtKatalog(basis) {
		if (T2_ANTRAG_KATALOG.has(basis)) return T2_ANTRAG_KATALOG.get(basis);
		const neu = Object.freeze(basis.map((d) => {
			const art = T2_ANTRAG_DRAEHTE[d.id];
			if (!art) return d;
			const o = {
				...d,
				art
			};
			delete o.serverPruefbar;
			return Object.freeze(o);
		}));
		T2_ANTRAG_KATALOG.set(basis, neu);
		return neu;
	}
	/** M3 (08.12) · R17 / R18 — LE TYPE DU PROTOCOLE ROUTE LA GLOCKE fz_protokoll (capture de la propriétaire : la même carte dix
	*  fois). La Glocke ne porte pas le type ; la porte serveur qui écrit les propositions (tagesbericht_netz_vorschlaege_schreiben,
	*  20261208014700) le lit dans le protocole et applique CETTE table : Übernahme → fahrzeug_nehmen (R17), Rückgabe →
	*  fahrzeug_rueckgabe (R18) ; la Glocke jumelle « fz-protokoll-ma:<id> » vaut la primaire « fz-protokoll:<id> » (une
	*  proposition par protocole). Miroir exact du SQL : banc netz-vorschlag-eindeutig-1208-pglite. Les objets du catalogue ne
	*  changent pas (même `wenn`, même `id`). */
	const FZ_PROTOKOLL_ART = Object.freeze({
		fahrzeug_nehmen: "uebernahme",
		fahrzeug_rueckgabe: "rueckgabe"
	});

//#endregion
//#region src/lib/ketten/abwesenheit.js
/** Le code de la chaîne. Il entre dans l'identifiant de chaque dossier. */
	const KETTE_ABWESENHEIT = "abwesenheit";
	/** Les domaines de PAIE, nommés, pour que le garde-fou ③ puisse être mesuré
	*  au lieu d'être affirmé. Ce sont les clés de `SCHREIB_BEREICHE` (roles.js)
	*  qui touchent l'argent d'une personne. */
	const LOHN_BEREICHE = Object.freeze([
		"lohn",
		"lohn_abzuege",
		"lohn_export",
		"buero"
	]);
	/** Les six conditions OBSERVABLES que le dossier attend. Elles ne sont pas
	*  des gestes : « Accepter une proposition, envoyer une demande et résoudre
	*  un manque sont trois événements différents » (§10). */
	const BEDINGUNG = Object.freeze({
		bestaetigung_erhalten: "bestaetigung_erhalten",
		unterkunft_geprueft: "unterkunft_geprueft",
		fahrt_geprueft: "fahrt_geprueft",
		kunde_entschieden: "kunde_entschieden"
	});
	const ABWESENHEIT_KETTE = ketteDefinition({
		code: KETTE_ABWESENHEIT,
		label: "kette.abwesenheit.titel",
		schritte: [
			{
				nr: 1,
				code: "plan_ersetzen",
				label: "kette.schritt.plan_ersetzen",
				wirkung: "kette.wirkung.plan_ersetzen",
				tor: "planungRepository.writeWeekZusammengefuehrt",
				bereich: "plan",
				umkehrbar: true,
				kern: true,
				vorbedingungen: [
					"abwesenheit_belegt",
					"ersatz_planbar",
					"plan_basis_frisch"
				],
				bedingungCode: null
			},
			{
				nr: 2,
				code: "bestaetigung_anfordern",
				label: "kette.schritt.bestaetigung_anfordern",
				wirkung: "kette.wirkung.bestaetigung_anfordern",
				tor: "notificationsRepository.sende",
				bereich: "meldungen",
				umkehrbar: true,
				vorbedingungen: ["plan_geschrieben"],
				bedingungCode: BEDINGUNG.bestaetigung_erhalten
			},
			{
				nr: 3,
				code: "informationen",
				label: "kette.schritt.informationen",
				wirkung: "kette.wirkung.informationen",
				tor: "notificationsRepository.sendeAlle",
				bereich: "meldungen",
				umkehrbar: false,
				grundOhneUmkehr: "kette.unumkehrbar.nachricht",
				vorbedingungen: ["plan_geschrieben"],
				bedingungCode: null
			},
			{
				nr: 4,
				code: "dokumente_pruefen",
				label: "kette.schritt.dokumente_pruefen",
				wirkung: "kette.wirkung.dokumente_pruefen",
				tor: "dokumentAblage.nachfuehren",
				bereich: "dateien",
				umkehrbar: false,
				grundOhneUmkehr: "kette.unumkehrbar.version",
				vorbedingungen: ["plan_geschrieben"],
				bedingungCode: null
			},
			{
				nr: 5,
				code: "unterkunft_fahrt",
				label: "kette.schritt.unterkunft_fahrt",
				wirkung: "kette.wirkung.unterkunft_fahrt",
				tor: "todoRepository.todoSpeichern",
				zielTor: "unterkunftRepository.zuordnen / fahrgemeinschaft",
				bereich: "koordination",
				umkehrbar: true,
				zugewiesen: true,
				traeger: "unterkunft",
				mitTraeger: ["fahrgemeinschaft"],
				vorbedingungen: ["plan_geschrieben"],
				bedingungCode: BEDINGUNG.unterkunft_geprueft
			},
			{
				nr: 6,
				code: "kundeninformation",
				label: "kette.schritt.kundeninformation",
				wirkung: "kette.wirkung.kundeninformation",
				tor: "todoRepository.todoSpeichern",
				zielTor: "dokumentAblage.versenden",
				zielUnumkehrbar: "kette.unumkehrbar.kunde",
				bereich: "dokument-senden",
				umkehrbar: true,
				zugewiesen: true,
				traeger: "teamleiter",
				vorbedingungen: ["kundenregel_geprueft", "plan_geschrieben"],
				bedingungCode: BEDINGUNG.kunde_entschieden
			}
		]
	});
	/** Les quatre états de disponibilité. `nicht_bewertet` est le DÉFAUT : il
	*  n'existe aucun chemin qui rende `frei` sans lecture. */
	const VERFUEGBARKEIT = Object.freeze([
		"frei",
		"nicht_verfuegbar",
		"will_arbeiten",
		"nicht_bewertet"
	]);

//#endregion
//#region src/lib/ketten/baustellenende.js
	const KETTE_BAUSTELLENENDE = "baustellenende";
	/** Les cinq conditions que le dossier attend : chacune est la réponse d un
	*  responsable à SA tâche (le porteur dit `erledigt`, le poseur `geprueft`). */
	const BEDINGUNG_ENDE = Object.freeze({
		ln_abgeschlossen: "ln_abgeschlossen",
		material_zurueck: "material_zurueck",
		unterkunft_beendet: "unterkunft_beendet",
		unterlagen_vollstaendig: "unterlagen_vollstaendig",
		abschluss_vorbereitet: "abschluss_vorbereitet"
	});
	const aufgabe$4 = (nr, code, traeger, zielTor, bedingung, extra = {}) => ({
		nr,
		code,
		label: "kette.schritt." + code,
		wirkung: "kette.wirkung." + code,
		tor: "todoRepository.todoSpeichern",
		zielTor,
		bereich: "koordination",
		umkehrbar: true,
		zugewiesen: true,
		traeger,
		vorbedingungen: [],
		bedingungCode: bedingung,
		...extra
	});
	const BAUSTELLENENDE_KETTE = ketteDefinition({
		code: KETTE_BAUSTELLENENDE,
		label: "kette.baustellenende.titel",
		schritte: [
			aufgabe$4(1, "ln_abschliessen", "lnb", "LN-Postfach", BEDINGUNG_ENDE.ln_abgeschlossen, { kern: true }),
			aufgabe$4(2, "material_zuruecknehmen", "material", "materialRepository.rueckgabe", BEDINGUNG_ENDE.material_zurueck),
			aufgabe$4(3, "unterkunft_beenden", "unterkunft", "unterkunftRepository", BEDINGUNG_ENDE.unterkunft_beendet),
			aufgabe$4(4, "unterlagen_nachfordern", "verwaltung", "verwaltungRepository", BEDINGUNG_ENDE.unterlagen_vollstaendig),
			aufgabe$4(5, "abschluss_vorbereiten", "teamleiter", "Akte", BEDINGUNG_ENDE.abschluss_vorbereitet)
		]
	});
	/** Les titres des tâches, par étape : ce que le responsable lit dans sa liste. */
	const BAUSTELLENENDE_AUFGABE = Object.freeze({
		ln_abschliessen: "Leistungsnachweise der Baustelle abschließen",
		material_zuruecknehmen: "Material der Baustelle zurücknehmen",
		unterkunft_beenden: "Unterkunft der Baustelle beenden",
		unterlagen_nachfordern: "Fehlende Unterlagen der Baustelle nachfordern",
		abschluss_vorbereiten: "Abschluss der Baustelle vorbereiten"
	});

//#endregion
//#region src/lib/ketten/neuerAuftrag.js
	const KETTE_NEUER_AUFTRAG = "neuer_auftrag";
	const BEDINGUNG_AUFTRAG = Object.freeze({
		baustelle_angelegt: "baustelle_angelegt",
		machbarkeit_entschieden: "machbarkeit_entschieden",
		posten_eroeffnet: "posten_eroeffnet",
		material_geplant: "material_geplant",
		unterkunft_geprueft: "unterkunft_geprueft",
		einweisung_vorbereitet: "einweisung_vorbereitet"
	});
	const aufgabe$3 = (nr, code, traeger, zielTor, bedingung, extra = {}) => ({
		nr,
		code,
		label: "kette.schritt." + code,
		wirkung: "kette.wirkung." + code,
		tor: "todoRepository.todoSpeichern",
		zielTor,
		bereich: "koordination",
		umkehrbar: true,
		zugewiesen: true,
		traeger,
		vorbedingungen: [],
		bedingungCode: bedingung,
		...extra
	});
	const NEUER_AUFTRAG_KETTE = ketteDefinition({
		code: KETTE_NEUER_AUFTRAG,
		label: "kette.neuer_auftrag.titel",
		schritte: [
			aufgabe$3(1, "baustelle_anlegen", "einsatzleiter", "Wochenplan · Neue Baustelle", BEDINGUNG_AUFTRAG.baustelle_angelegt, { kern: true }),
			aufgabe$3(2, "machbarkeit_entscheiden", "projektmanager", "lib/zwilling/machbarkeit.js#machbarkeit", BEDINGUNG_AUFTRAG.machbarkeit_entschieden),
			aufgabe$3(3, "posten_eroeffnen", "einsatzleiter", "planungRepository.writeWeekZusammengefuehrt", BEDINGUNG_AUFTRAG.posten_eroeffnet),
			aufgabe$3(4, "material_planen", "material", "Wochenplan · Material des Kastens", BEDINGUNG_AUFTRAG.material_geplant),
			aufgabe$3(5, "unterkunft_pruefen", "unterkunft", "unterkunftRepository.kandidatHinzufuegen", BEDINGUNG_AUFTRAG.unterkunft_geprueft),
			aufgabe$3(6, "einweisung_vorbereiten", "einsatzleiter", "Schicht-Detail · Einweisung", BEDINGUNG_AUFTRAG.einweisung_vorbereitet)
		]
	});
	const NEUER_AUFTRAG_AUFGABE = Object.freeze({
		baustelle_anlegen: "Baustelle aus dem Auftrag im Wochenplan anlegen",
		machbarkeit_entscheiden: "Machbarkeit des Auftrags prüfen und entscheiden",
		posten_eroeffnen: "Offene Posten je Funktion im Plan eröffnen",
		material_planen: "Material für die neue Baustelle planen",
		unterkunft_pruefen: "Unterkunft für die neue Baustelle prüfen",
		einweisung_vorbereiten: "Einweisung für die neue Baustelle vorbereiten"
	});
	/** Les états de la lecture avant le oui. */
	const LAGE_STAND = Object.freeze({
		NICHT_GELESEN: "nicht_gelesen",
		OK: "ok",
		OFFEN: "offen"
	});
	const VARIANTE_QUELLE = Object.freeze({
		NICHT_GELESEN: "nicht_gelesen",
		OHNE_PROJEKT: "ohne_projekt",
		OHNE_VARIANTE: "ohne_variante",
		VARIANTE: "variante"
	});

//#endregion
//#region src/lib/ketten/aufnahme.js
	const KETTE_AUFNAHME = "aufnahme";
	const BEDINGUNG_AUFNAHME = Object.freeze({
		stammdaten_angelegt: "stammdaten_angelegt",
		pflichtdokumente_vollstaendig: "pflichtdokumente_vollstaendig",
		unterweisungen_zugewiesen: "unterweisungen_zugewiesen",
		konto_eingeladen: "konto_eingeladen",
		planbar: "planbar"
	});
	const aufgabe$2 = (nr, code, traeger, zielTor, bedingung, extra = {}) => ({
		nr,
		code,
		label: "kette.schritt." + code,
		wirkung: "kette.wirkung." + code,
		tor: "todoRepository.todoSpeichern",
		zielTor,
		bereich: "koordination",
		umkehrbar: true,
		zugewiesen: true,
		traeger,
		vorbedingungen: [],
		bedingungCode: bedingung,
		...extra
	});
	const AUFNAHME_KETTE = ketteDefinition({
		code: KETTE_AUFNAHME,
		label: "kette.aufnahme.titel",
		schritte: [
			aufgabe$2(1, "stammdaten_anlegen", "verwaltung", "Stammdaten · Mitarbeiter", BEDINGUNG_AUFNAHME.stammdaten_angelegt, { kern: true }),
			aufgabe$2(2, "pflichtdokumente_einholen", "verwaltung", "verwaltungRepository · Dokumente & Scheine", BEDINGUNG_AUFNAHME.pflichtdokumente_vollstaendig),
			aufgabe$2(3, "unterweisungen_zuweisen", "verwaltung", "verwaltungRepository.schulungSpeichern", BEDINGUNG_AUFNAHME.unterweisungen_zugewiesen),
			aufgabe$2(4, "konto_einladen", "master", "admin-accounts (darfMitarbeiterEinladen)", BEDINGUNG_AUFNAHME.konto_eingeladen, { zielUnumkehrbar: "kette.unumkehrbar.einladung" }),
			aufgabe$2(5, "planbar_pruefen", "einsatzleiter", "modules/verwaltung/logic.js#maPlanbar", BEDINGUNG_AUFNAHME.planbar)
		]
	});
	const AUFNAHME_AUFGABE = Object.freeze({
		stammdaten_anlegen: "Stammdaten der neuen Person anlegen",
		pflichtdokumente_einholen: "Pflichtdokumente der neuen Person einholen",
		unterweisungen_zuweisen: "Unterweisungen der neuen Person zuweisen",
		konto_einladen: "App-Zugang der neuen Person einladen",
		planbar_pruefen: "Planbarkeit der neuen Person prüfen"
	});

//#endregion
//#region src/lib/ketten/auditProbe.js
	const KETTE_AUDIT_PROBE = "audit_probe";
	const BEDINGUNG_AUDIT = Object.freeze({
		probe_gezogen: "probe_gezogen",
		luecken_geschlossen: "luecken_geschlossen",
		paket_erstellt: "paket_erstellt",
		meldung_vorbereitet: "meldung_vorbereitet"
	});
	const aufgabe$1 = (nr, code, traeger, zielTor, bedingung, extra = {}) => ({
		nr,
		code,
		label: "kette.schritt." + code,
		wirkung: "kette.wirkung." + code,
		tor: "todoRepository.todoSpeichern",
		zielTor,
		bereich: "koordination",
		umkehrbar: true,
		zugewiesen: true,
		traeger,
		vorbedingungen: [],
		bedingungCode: bedingung,
		...extra
	});
	const AUDIT_PROBE_KETTE = ketteDefinition({
		code: KETTE_AUDIT_PROBE,
		label: "kette.audit_probe.titel",
		schritte: [
			aufgabe$1(1, "probe_ziehen", "qm", "lib/audit/probe.js#auditProbe", BEDINGUNG_AUDIT.probe_gezogen, { kern: true }),
			aufgabe$1(2, "luecken_schliessen", "verwaltung", "Datencenter", BEDINGUNG_AUDIT.luecken_geschlossen),
			aufgabe$1(3, "nachweis_paket_erstellen", "qm", "lib/dokument/nachweisPaket.js#nachweisPaketErstellen", BEDINGUNG_AUDIT.paket_erstellt),
			aufgabe$1(4, "meldung_vorbereiten", "qm", OHNE_TUER, BEDINGUNG_AUDIT.meldung_vorbereitet)
		]
	});
	const AUDIT_PROBE_AUFGABE = Object.freeze({
		probe_ziehen: "Audit-Probe ziehen",
		luecken_schliessen: "Lücken der Audit-Probe schließen",
		nachweis_paket_erstellen: "Nachweis-Paket für die Audit-Probe erstellen",
		meldung_vorbereiten: "Meldung zur Audit-Probe vorbereiten"
	});

//#endregion
//#region src/lib/ketten/erneuerung.js
	const KETTE_ERNEUERUNG_NACHWEIS = "erneuerung_nachweis";
	const KETTE_ERNEUERUNG_TUEV = "erneuerung_tuev";
	const KETTE_ERNEUERUNG_FUEHRERSCHEIN = "erneuerung_fuehrerschein";
	const KETTE_ERNEUERUNG_MATERIAL = "erneuerung_material";
	const KETTE_ERSATZ_SCHICHTEN = "ersatz_schichten";
	/** La condition annoncée de chaque étape : la réponse de son responsable à SA tâche. */
	const BEDINGUNG_ERNEUERUNG = Object.freeze({
		erneuert: "erneuert",
		einsaetze_gesichert: "einsaetze_gesichert",
		ersatz_gefunden: "ersatz_gefunden",
		nachweis_geprueft: "nachweis_geprueft"
	});
	const aufgabe = (nr, code, traeger, zielTor, bedingung, extra = {}) => ({
		nr,
		code,
		label: "kette.schritt." + code,
		wirkung: "kette.wirkung." + code,
		tor: "todoRepository.todoSpeichern",
		zielTor,
		bereich: "koordination",
		umkehrbar: true,
		zugewiesen: true,
		traeger,
		vorbedingungen: [],
		bedingungCode: bedingung,
		...extra
	});
	const zweiSchritte = (code, label, erst, traeger, zielTor) => ketteDefinition({
		code,
		label,
		schritte: [aufgabe(1, erst, traeger, zielTor, BEDINGUNG_ERNEUERUNG.erneuert, { kern: true }), aufgabe(2, erst.replace(/_[a-z]+$/, "") + "_einsaetze_sichern", "einsatzleiter", "Wochenplan · Schicht", BEDINGUNG_ERNEUERUNG.einsaetze_gesichert)]
	});
	const ERNEUERUNG_NACHWEIS_KETTE = zweiSchritte(KETTE_ERNEUERUNG_NACHWEIS, "kette.erneuerung_nachweis.titel", "nachweis_erneuern", "verwaltung", "verwaltungRepository · Dokumente & Scheine");
	const ERNEUERUNG_TUEV_KETTE = zweiSchritte(KETTE_ERNEUERUNG_TUEV, "kette.erneuerung_tuev.titel", "tuev_erneuern", "fuhrpark", "Fuhrpark · TÜV & Wartung");
	const ERNEUERUNG_FUEHRERSCHEIN_KETTE = zweiSchritte(KETTE_ERNEUERUNG_FUEHRERSCHEIN, "kette.erneuerung_fuehrerschein.titel", "fuehrerschein_erneuern", "fuhrpark", "Fuhrpark · Führerscheine");
	const ERNEUERUNG_MATERIAL_KETTE = zweiSchritte(KETTE_ERNEUERUNG_MATERIAL, "kette.erneuerung_material.titel", "materialrueckgabe_erneuern", "material", "materialRepository.rueckgabe");
	const ERSATZ_SCHICHTEN_KETTE = ketteDefinition({
		code: KETTE_ERSATZ_SCHICHTEN,
		label: "kette.ersatz_schichten.titel",
		schritte: [aufgabe(1, "ersatz_schichten_suchen", "einsatzleiter", "Wochenplan · Planungsassistent", BEDINGUNG_ERNEUERUNG.ersatz_gefunden, { kern: true }), aufgabe(2, "ersatz_nachweis_pruefen", "verwaltung", "verwaltungRepository · Dokumente & Scheine", BEDINGUNG_ERNEUERUNG.nachweis_geprueft)]
	});
	const ERNEUERUNG_KETTEN = Object.freeze({
		[KETTE_ERNEUERUNG_NACHWEIS]: ERNEUERUNG_NACHWEIS_KETTE,
		[KETTE_ERNEUERUNG_TUEV]: ERNEUERUNG_TUEV_KETTE,
		[KETTE_ERNEUERUNG_FUEHRERSCHEIN]: ERNEUERUNG_FUEHRERSCHEIN_KETTE,
		[KETTE_ERNEUERUNG_MATERIAL]: ERNEUERUNG_MATERIAL_KETTE,
		[KETTE_ERSATZ_SCHICHTEN]: ERSATZ_SCHICHTEN_KETTE
	});
	/** Le titre de chaque tâche, tel que son responsable le lira. */
	const ERNEUERUNG_AUFGABE = Object.freeze({
		nachweis_erneuern: "Erneuerung des Nachweises anstoßen",
		nachweis_einsaetze_sichern: "Betroffene Schichten bis zur Erneuerung absichern",
		tuev_erneuern: "TÜV-Termin für das Fahrzeug vereinbaren",
		tuev_einsaetze_sichern: "Fahrten des Fahrzeugs bis zum TÜV absichern",
		fuehrerschein_erneuern: "Erneuerung des Führerscheins anstoßen",
		fuehrerschein_einsaetze_sichern: "Fahrer für die betroffenen Schichten absichern",
		materialrueckgabe_erneuern: "Rückgabe des Materials anfordern oder Ersatz beschaffen",
		materialrueckgabe_einsaetze_sichern: "Material für die betroffenen Schichten absichern",
		ersatz_schichten_suchen: "Ersatz für die betroffenen Schichten suchen",
		ersatz_nachweis_pruefen: "Nachweise des Ersatzes prüfen"
	});
	/** L'identifiant du dossier : la chaîne et l'objet de l'échéance (idempotent). */
	const erneuerungKetteId = (k) => String(k && k.objektId || "").trim().toLowerCase();
	const erneuerungPflicht = (k) => erneuerungKetteId(k) ? null : "ohne_objekt";
	/** Les lignes de `AUFGABEN_KETTEN` (repository.js) pour ces cinq chaînes. */
	const ERNEUERUNG_AUFGABEN_KETTEN = Object.freeze(Object.fromEntries(Object.keys(ERNEUERUNG_KETTEN).map((code) => [code, Object.freeze({
		id: erneuerungKetteId,
		pflicht: erneuerungPflicht,
		titel: ERNEUERUNG_AUFGABE
	})])));
	/** Les sources de la file que la proposition lit, et la chaîne de chacune. */
	const ERNEUERUNG_QUELLEN = Object.freeze([
		{
			quelle: "nachweisLaeuftAb",
			kette: KETTE_ERNEUERUNG_NACHWEIS,
			verantwortlich: "verwaltung"
		},
		{
			quelle: "fahrzeugTuevLaeuftAb",
			kette: KETTE_ERNEUERUNG_TUEV,
			verantwortlich: "fuhrpark"
		},
		{
			quelle: "fuehrerscheinLaeuftAb",
			kette: KETTE_ERNEUERUNG_FUEHRERSCHEIN,
			verantwortlich: "fuhrpark"
		},
		{
			quelle: "materialRueckgabeUeberfaellig",
			kette: KETTE_ERNEUERUNG_MATERIAL,
			verantwortlich: "material"
		}
	]);

//#endregion
//#region src/lib/zwilling/katalog.js
/** Les chaînes du code, par code — les MÊMES objets que `KETTEN_DEFINITIONEN` (repository.js), sans la couche I/O. */
	const KATALOG_KETTEN = Object.freeze(Object.fromEntries([...[
		ABWESENHEIT_KETTE,
		BAUSTELLENENDE_KETTE,
		NEUER_AUFTRAG_KETTE,
		AUFNAHME_KETTE,
		AUDIT_PROBE_KETTE
	].map((d) => [d.code, d]), ...Object.entries(ERNEUERUNG_KETTEN)]));
	/** Les gestes automatiques du moteur et leur niveau par défaut (Q-A). Liste FERMÉE. */
	const AKTION = Object.freeze({
		erinnern: 3,
		schliessen: 3,
		starten: 2,
		weitergeben: 2,
		vorbereiten: 1
	});
	/** Les garde-fous du §7. Liste FERMÉE ; un seul suffit à plafonner au niveau 1. */
	const SCHUTZ_ARTEN = Object.freeze([
		"paie",
		"person",
		"signatur",
		"kunde",
		"geld",
		"unumkehrbar"
	]);
	const text$2 = (v) => v == null ? "" : String(v).trim();
	const liste$2 = (v) => Array.isArray(v) ? v : [];
	const OHNE_KETTE = "flux du module, sans code de chaîne dans KETTEN_DEFINITIONEN";
	const GEMEINSAME_KETTEN = /* @__PURE__ */ new Set(["ersatz_schichten"]);
	const FUSION = {
		abwesenheit_ersatz: {
			ketten: ["abwesenheit"],
			zu: {
				"abwesenheit.dokumente_pruefen": 2,
				"abwesenheit.kundeninformation": 3
			}
		},
		neue_baustelle: {
			ketten: ["neuer_auftrag"],
			zu: {
				"neuer_auftrag.machbarkeit_entscheiden": 1,
				"neuer_auftrag.unterkunft_pruefen": 4
			}
		},
		neueinstellung: {
			ketten: ["aufnahme"],
			zu: { "aufnahme.stammdaten_anlegen": 2 }
		},
		baustellenende: {
			ketten: ["baustellenende"],
			zu: {}
		},
		audit_probe: {
			ketten: ["audit_probe"],
			zu: {}
		},
		nachweis_ablauf: {
			ketten: ["erneuerung_nachweis", "ersatz_schichten"],
			zu: {
				"erneuerung_nachweis.nachweis_erneuern": 1,
				"erneuerung_nachweis.nachweis_einsaetze_sichern": 2
			}
		},
		fuehrerschein_kontrolle: {
			ketten: ["erneuerung_fuehrerschein", "ersatz_schichten"],
			zu: {
				"erneuerung_fuehrerschein.fuehrerschein_erneuern": 1,
				"erneuerung_fuehrerschein.fuehrerschein_einsaetze_sichern": 3
			}
		},
		fahrzeug: {
			ketten: ["erneuerung_tuev", "ersatz_schichten"],
			zu: {
				"erneuerung_tuev.tuev_erneuern": 1,
				"erneuerung_tuev.tuev_einsaetze_sichern": 3
			}
		},
		material_qr: {
			ketten: null,
			motiv: "flux du module, sans code de chaîne dans KETTEN_DEFINITIONEN (§5 : Material M2 à M10, sans chaîne ; la chaîne erneuerung_material n'est rattachée à aucun modèle tant que la propriétaire ne l'a pas décidé — réserve M3 du 01.12)",
			fluss: "src/modules/material/repository.js"
		},
		wochenplan_bestaetigung: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/bestaetigung/wochenplanBestaetigen.js"
		},
		schicht_tausch: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/antraege/repository.js"
		},
		urlaub_antrag: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/verwaltung/repository.js"
		},
		nichtkonformitaet: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/lib/audit/nichtkonformitaeten.js"
		},
		nachtrag: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/projekte/nachtragAutor.js"
		},
		ln_anforderung: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/ln/anfrageRepository.js"
		},
		arbeitsunfall: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/arbeitsunfall/logic.js"
		},
		tankbeleg: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/kraftstoff/repository.js"
		},
		tank_beleg_fehlt: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/kraftstoff/maNachtraeglich.js"
		},
		material_verlust: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/material/repository.js"
		},
		materialbestellung: {
			ketten: null,
			motiv: "flux du module, sans code de chaîne dans KETTEN_DEFINITIONEN (le lien S85 kette:erneuerung_material → materialbestellung reste une question ouverte)",
			fluss: "src/modules/material/repository.js"
		},
		mietmaterial: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/material/repository.js"
		},
		fahrzeug_nehmen: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/fuhrpark/repository.js"
		},
		fahrzeug_rueckgabe: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/fuhrpark/repository.js"
		},
		fahrzeug_schaden: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/fuhrpark/repository.js"
		},
		strafzettel: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/fuhrpark/repository.js"
		},
		unterkunft: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/unterkunft/repository.js"
		},
		unterkunft_einzug: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/unterkunft/repository.js"
		},
		unterkunft_auszug: {
			ketten: null,
			motiv: OHNE_KETTE,
			fluss: "src/modules/unterkunft/repository.js"
		},
		monatsabschluss_lohn: {
			ketten: null,
			motiv: "flux du module, sans code de chaîne dans KETTEN_DEFINITIONEN (paie : boîte noire, le réseau ne lit pas ses tables)",
			fluss: "src/modules/abschluss/logic.js"
		}
	};
	const NICHT_IM_PARAGRAPH5 = "hors du tableau §5 : aucune chaîne du code ne fait ce travail";
	/** Les modèles que le §5 rattache à une chaîne ou un flux du code (l'ensemble « Ergänzung zur Kette » de Q-F). */
	const KATALOG_FUSION_IDS = Object.freeze(Object.keys(FUSION).sort());
	const ENDE_FAKT = {
		"abwesenheit_ersatz#1": "glocke:au_eingegangen",
		"einsatz_zur_rechnung#7": "glocke:rechnung_zugeordnet",
		"fahrzeug_nehmen#2": "glocke:fz_protokoll",
		"fahrzeug_rueckgabe#1": "glocke:fz_protokoll",
		"ln_anforderung#1": "glocke:ln_angefordert",
		"nachtrag#4": "glocke:nachtrag_eingereicht",
		"nachtrag#5": "glocke:nachtrag_entschieden",
		"nachweis_ablauf#1": "glocke:dokument_angefordert",
		"nachweis_ablauf#3": "glocke:dokument_freigegeben",
		"tank_beleg_fehlt#3": "glocke:kraftstoff_rueckzahlung",
		"unterkunft#5": "glocke:unterkunft_zugewiesen",
		"unterweisung_schulung#2": "glocke:schulung_angekuendigt"
	};
	const SCHUTZ_ABLAUF = {
		monatsabschluss_lohn: ["paie"],
		urlaub_antrag: ["paie"]
	};
	const SCHUTZ_FUNKTION = { personal_lohn: ["paie"] };
	const SCHUTZ_SCHRITT = {
		"abwesenheit_ersatz#1": ["paie"],
		"abwesenheit_ersatz#3": ["kunde"],
		"arbeitsunfall#3": ["unumkehrbar"],
		"auslagen#3": ["geld"],
		"auslagen#5": ["geld"],
		"austritt#1": ["person", "unumkehrbar"],
		"austritt#2": ["person"],
		"austritt#6": ["geld"],
		"austritt#7": ["person", "unumkehrbar"],
		"baustellenende#3": ["kunde"],
		"eingangsrechnung#3": ["geld"],
		"einsatz_zur_rechnung#4": ["kunde"],
		"einsatz_zur_rechnung#8": ["unumkehrbar"],
		"fahrzeug#6": ["geld"],
		"fahrzeug_schaden#3": ["geld"],
		"fahrzeug_schaden#4": ["person"],
		"fahrzeug_schaden#5": ["person"],
		"fahrzeug_schaden#7": ["geld"],
		"jahresabschluss#5": ["unumkehrbar"],
		"ln_anforderung#1": ["kunde"],
		"ln_anforderung#2": ["kunde", "signatur"],
		"material_qr#2": ["person"],
		"material_verlust#4": ["person"],
		"material_verlust#5": ["geld"],
		"materialbestellung#2": ["geld"],
		"materialbestellung#6": ["geld"],
		"mietmaterial#2": ["geld"],
		"mietmaterial#3": ["unumkehrbar"],
		"mietmaterial#6": ["geld"],
		"mitarbeitergespraech#3": ["person"],
		"monatsabschluss_lohn#3": ["geld", "person"],
		"monatsabschluss_lohn#6": ["geld"],
		"monatsabschluss_lohn#7": ["unumkehrbar"],
		"nachtrag#4": ["kunde"],
		"nachtrag#5": ["kunde"],
		"neue_baustelle#1": ["kunde"],
		"neue_baustelle#4": ["geld"],
		"neueinstellung#1": ["signatur"],
		"neueinstellung#2": ["unumkehrbar"],
		"neueinstellung#3": ["geld"],
		"rechnung_verfolgung#2": ["kunde"],
		"rechnung_verfolgung#3": ["kunde", "signatur"],
		"rechnung_verfolgung#4": ["kunde"],
		"sicherungsplan#3": ["unumkehrbar"],
		"storno_ausgangsrechnung#1": ["kunde", "unumkehrbar"],
		"storno_ausgangsrechnung#4": ["kunde"],
		"storno_ausgangsrechnung#6": ["unumkehrbar"],
		"strafzettel#2": ["person"],
		"strafzettel#3": ["person"],
		"strafzettel#4": [
			"person",
			"signatur",
			"unumkehrbar"
		],
		"strafzettel#5": ["geld", "person"],
		"strafzettel#6": ["geld"],
		"tank_beleg_fehlt#3": [
			"paie",
			"geld",
			"person"
		],
		"tank_beleg_fehlt#4": ["person"],
		"tank_beleg_fehlt#5": ["geld"],
		"tankbeleg#4": ["geld"],
		"unterkunft#3": ["geld"],
		"unterkunft#4": ["geld", "signatur"],
		"unterkunft#8": ["geld"],
		"unterkunft_auszug#3": [
			"geld",
			"signatur",
			"unumkehrbar"
		],
		"unterkunft_auszug#5": ["geld"],
		"unterkunft_problem#5": ["person"],
		"urlaub_antrag#1": ["person"],
		"urlaub_antrag#3": ["person"],
		"ust_bwa#4": ["unumkehrbar"],
		"vorschuss#1": ["person"],
		"vorschuss#2": ["geld"],
		"wochenplan_bestaetigung#1": ["unumkehrbar"],
		"ausschreibung_angebot#1": ["kunde"],
		"ausschreibung_angebot#2": ["kunde"],
		"ausschreibung_angebot#3": ["kunde"],
		"ausschreibung_angebot#4": ["kunde"],
		"ausschreibung_angebot#5": ["kunde"],
		"ausschreibung_angebot#6": ["kunde"],
		"qm_jahresbewertung#1": ["kunde"],
		"qm_jahresbewertung#3": ["kunde"],
		"qm_jahresbewertung#4": ["signatur"],
		"steuer_finanzamt#1": ["geld"],
		"steuer_finanzamt#2": ["geld"],
		"steuer_finanzamt#3": ["geld"],
		"steuer_finanzamt#4": ["geld"],
		"steuer_finanzamt#5": ["geld"],
		"altfall_klaerung#1": ["geld", "unumkehrbar"],
		"altfall_klaerung#2": ["geld", "unumkehrbar"],
		"altfall_klaerung#3": ["geld", "unumkehrbar"],
		"projekt_wochenstatus#1": ["kunde", "geld"],
		"projekt_wochenstatus#2": ["kunde", "geld"],
		"projekt_wochenstatus#3": ["kunde"],
		"neue_baustelle#7": ["kunde"],
		"jahresabschluss#6": ["signatur", "geld"],
		"nichtkonformitaet#5": ["kunde"]
	};
	/** Garde-fous propres à une étape de chaîne (en plus de : non réversible ou « ohne Tür » ⇒ unumkehrbar ; ceux de
	*  l'étape du modèle qu'elle exécute). */
	const SCHUTZ_KETTE = {
		"abwesenheit.kundeninformation": ["kunde"],
		"audit_probe.meldung_vorbereiten": ["kunde"],
		"aufnahme.konto_einladen": ["unumkehrbar"]
	};
	const ROLLE_FUNKTION = Object.freeze({
		einsatzleiter: "einsatzleitung",
		teamleiter: "einsatzleitung",
		plan: "einsatzleitung",
		meldungen: "einsatzleitung",
		verwaltung: "verwaltung",
		dateien: "verwaltung",
		unterkunft: "rechnung_unterkunft",
		lnb: "ln_ausgang",
		material: "material_logistik",
		fuhrpark: "fuhrpark_uebergabe",
		qm: "qm",
		projektmanager: "rechnungswesen",
		master: "buchhaltung"
	});
	const vereinigt = (...xs) => SCHUTZ_ARTEN.filter((a) => xs.some((x) => liste$2(x).includes(a)));
	const unterStarts = new Set(DRAHT_VORSCHLAEGE.filter((d) => d.wirkung === "startet" && text$2(d.von).startsWith("schritt:")).map((d) => text$2(d.von).slice(8)));
	function aktionVon({ schutz, ende, startet }) {
		if (schutz.length) return "vorbereiten";
		if (ende) return "schliessen";
		if (startet) return "starten";
		return "weitergeben";
	}
	function bauen(modelle) {
		const zeilen = modelle.map((m) => {
			const f = FUSION[m.id] || null;
			const ketten = f && Array.isArray(f.ketten) ? [...f.ketten] : null;
			const zu = f && f.zu || {};
			const zuRueck = new Map(Object.entries(zu).map(([k, nr]) => [nr, k]));
			const letzte = Math.max(0, ...m.schritte.map((s) => s.nr));
			const schritte = m.schritte.map((s) => {
				const key = `${m.id}#${s.nr}`;
				const ks = zuRueck.get(s.nr) || null;
				const [kc, sc] = ks ? ks.split(".") : [null, null];
				const kdef = kc ? KATALOG_KETTEN[kc] : null;
				const kschritt = kdef ? liste$2(kdef.schritte).find((x) => x.code === sc) : null;
				const bedingung = kschritt && kschritt.bedingungCode ? kschritt.bedingungCode : null;
				const ende = ENDE_FAKT[key] || (bedingung ? `bedingung:${kc}.${bedingung}` : null);
				const schutz = vereinigt(SCHUTZ_ABLAUF[m.id], SCHUTZ_FUNKTION[s.funktion_id], SCHUTZ_SCHRITT[key]);
				return Object.freeze({
					seite: "modell",
					ablauf: m.id,
					nr: s.nr,
					funktion: s.funktion_id,
					frist: s.frist_werktage,
					ende,
					aktion: aktionVon({
						schutz,
						ende,
						startet: unterStarts.has(key)
					}),
					endSignal: s.nr === letzte ? `ende:${m.id}` : `schritt:${m.id}#${s.nr + 1}`,
					schutz: Object.freeze(schutz),
					kette: kc,
					ketteSchritt: sc,
					bedingung,
					zu: null
				});
			});
			const kettenSchritte = [];
			for (const kc of ketten || []) {
				if (GEMEINSAME_KETTEN.has(kc)) continue;
				const kdef = KATALOG_KETTEN[kc];
				liste$2(kdef && kdef.schritte).forEach((x, i) => {
					const nrZu = Object.prototype.hasOwnProperty.call(zu, `${kc}.${x.code}`) ? zu[`${kc}.${x.code}`] : null;
					const ms = nrZu != null ? schritte.find((s) => s.nr === nrZu) : null;
					const rolle = text$2(x.traeger) || text$2(x.bereich);
					const schutz = vereinigt(ms && ms.schutz, SCHUTZ_KETTE[`${kc}.${x.code}`], x.umkehrbar === false || x.zielTor === "ohne Tür" || text$2(x.zielUnumkehrbar) ? ["unumkehrbar"] : []);
					const ende = x.bedingungCode ? `bedingung:${kc}.${x.bedingungCode}` : null;
					kettenSchritte.push(Object.freeze({
						seite: "kette",
						ablauf: m.id,
						nr: Number(x.nr) || i + 1,
						funktion: ms ? ms.funktion : ROLLE_FUNKTION[rolle] || null,
						frist: ms ? ms.frist : null,
						ende,
						aktion: aktionVon({
							schutz,
							ende,
							startet: false
						}),
						endSignal: null,
						schutz: Object.freeze(schutz),
						kette: kc,
						ketteSchritt: x.code,
						bedingung: x.bedingungCode || null,
						zu: nrZu,
						rolle
					}));
				});
			}
			return Object.freeze({
				id: m.id,
				modell: m.id,
				version: m.version,
				archiviert: m.archiviert,
				ergaenzung: m.ergaenzung,
				kette: ketten ? Object.freeze(ketten) : null,
				motiv: ketten ? null : f ? f.motiv : NICHT_IM_PARAGRAPH5,
				fluss: f && f.fluss || null,
				imParagraph5: !!f,
				schritte: Object.freeze(schritte),
				kettenSchritte: Object.freeze(kettenSchritte)
			});
		});
		return Object.freeze(zeilen);
	}
	/** Le catalogue : une ligne par Abläuf modèle (48), dans l'ordre des ids. */
	const KATALOG = bauen(liste$2(katalogModelle_gen_default.modelle));
	const gemeinsamBauen = (katalog) => Object.freeze([...GEMEINSAME_KETTEN].map((kc) => {
		const kdef = KATALOG_KETTEN[kc];
		const von = katalog.filter((z) => liste$2(z.kette).includes(kc)).map((z) => z.id);
		return Object.freeze({
			kette: kc,
			geteiltVon: Object.freeze(von),
			schritte: Object.freeze(liste$2(kdef && kdef.schritte).map((x, i) => {
				const rolle = text$2(x.traeger) || text$2(x.bereich);
				const schutz = vereinigt(SCHUTZ_KETTE[`${kc}.${x.code}`], x.umkehrbar === false || x.zielTor === "ohne Tür" || text$2(x.zielUnumkehrbar) ? ["unumkehrbar"] : []);
				const ende = x.bedingungCode ? `bedingung:${kc}.${x.bedingungCode}` : null;
				return Object.freeze({
					seite: "kette",
					ablauf: null,
					nr: Number(x.nr) || i + 1,
					funktion: ROLLE_FUNKTION[rolle] || null,
					frist: null,
					ende,
					aktion: aktionVon({
						schutz,
						ende,
						startet: false
					}),
					endSignal: null,
					schutz: Object.freeze(schutz),
					kette: kc,
					ketteSchritt: x.code,
					bedingung: x.bedingungCode || null,
					zu: null,
					rolle,
					geteilt: true
				});
			}))
		});
	}));
	const KATALOG_GEMEINSAM = gemeinsamBauen(KATALOG);
	const NACH_ID = new Map(KATALOG.map((z) => [z.id, z]));
	const KATALOG_1204_SCHALTER = "zwilling:katalog_1204";
	/** La clé : seul « an » allume (absente, « aus », « AN », carte illisible : l'instantané du 28.11). */
	function katalog1204An() {
		try {
			return schalterAn$1(KATALOG_1204_SCHALTER) === true;
		} catch {
			return false;
		}
	}
	const STAND_2811 = Object.freeze({
		quelle: "2811",
		katalog: KATALOG,
		gemeinsam: KATALOG_GEMEINSAM,
		nachId: NACH_ID,
		modelle: katalogModelle_gen_default.modelle,
		funktionen: katalogModelle_gen_default.funktionen
	});
	let stand1204 = null;
	function stand1204Bauen() {
		if (!stand1204) {
			const katalog = bauen(liste$2(katalogModelle_1204_gen_default.modelle));
			stand1204 = Object.freeze({
				quelle: "1204",
				katalog,
				gemeinsam: gemeinsamBauen(katalog),
				nachId: new Map(katalog.map((z) => [z.id, z])),
				modelle: katalogModelle_1204_gen_default.modelle,
				funktionen: katalogModelle_1204_gen_default.funktionen
			});
		}
		return stand1204;
	}
	const stand = () => katalog1204An() ? stand1204Bauen() : STAND_2811;
	/** D'où vient le catalogue lu : « 2811 » ou « 1204 ». */
	function katalogQuelle() {
		return stand().quelle;
	}
	/** La ligne du catalogue d'un Ablauf modèle, ou null. */
	function katalogEintrag(id) {
		return stand().nachId.get(text$2(id)) || null;
	}
	/** Toutes les étapes d'une ligne dans la forme unique : celles du modèle, puis celles de ses chaînes. [] si inconnue. */
	function katalogSchritte(id) {
		const z = katalogEintrag(id);
		return z ? [...z.schritte, ...z.kettenSchritte] : [];
	}
	/** Les chaînes qui exécutent un Ablauf (lecture seule) : { ketten, motiv } ; ketten null quand aucune. */
	function katalogKette(id) {
		const z = katalogEintrag(id);
		if (!z) return {
			ketten: null,
			motiv: "unbekannt"
		};
		return {
			ketten: z.kette ? [...z.kette] : null,
			motiv: z.motiv
		};
	}
	/** Les liens « ergaenzt » (Ablauf → chaîne) du catalogue, dans la forme des `verknuepfungen` de netzBauen. */
	function katalogVerknuepfungen() {
		return stand().katalog.flatMap((z) => (z.kette || []).map((k) => ({
			art: "ergaenzt",
			von: z.id,
			nach: k,
			notiz: "katalog"
		})));
	}

//#endregion
//#region src/lib/zwilling/ablaufNetz.js
	const text$1 = (v) => v == null ? "" : String(v).trim();
	const liste$1 = (v) => Array.isArray(v) ? v.filter(Boolean) : [];
	const istObjekt = (v) => !!v && typeof v === "object" && !Array.isArray(v);
	/** Ce que le contrôle du réseau peut trouver. Liste FERMÉE ; chaque code a son texte et sa gravité. */
	const BEFUND = Object.freeze({
		nicht_gelesen: {
			schwere: "hinweis",
			text: "Quelle nicht gelesen"
		},
		schritt_funktion_fehlt: {
			schwere: "fehler",
			text: "Schritt einer unbekannten oder archivierten Funktion"
		},
		signal_funktion_fehlt: {
			schwere: "fehler",
			text: "Signal führt zu einer unbekannten Funktion"
		},
		signal_aufgabe_fehlt: {
			schwere: "luecke",
			text: "Signal führt zu einer Aufgabe, die die Funktion nicht trägt"
		},
		signal_ohne_aufgabe: {
			schwere: "hinweis",
			text: "Signal ohne feste Aufgabe"
		},
		signal_ohne_ablauf: {
			schwere: "hinweis",
			text: "Signal startet keinen Ablauf"
		},
		ablauf_ohne_ausloeser: {
			schwere: "luecke",
			text: "Ablauf wird von keinem Signal vorgeschlagen"
		},
		ablauf_ohne_folge: {
			schwere: "hinweis",
			text: "Ablauf meldet am Ende kein Signal"
		},
		verknuepfung_ungueltig: {
			schwere: "fehler",
			text: "Verknüpfung mit unbekanntem Ziel"
		},
		kreislauf: {
			schwere: "fehler",
			text: "Abläufe lösen sich im Kreis aus"
		},
		funktion_ohne_aufgabe: {
			schwere: "hinweis",
			text: "Funktion ohne Aufgabe"
		},
		funktion_ungenutzt: {
			schwere: "hinweis",
			text: "Funktion in keinem Ablauf und von keinem Signal erreicht"
		}
	});
	const befund = (code, ref = {}) => Object.freeze({
		code,
		schwere: BEFUND[code].schwere,
		text: BEFUND[code].text,
		...ref
	});
	const nachId = (xs) => new Map((xs || []).map((x) => [x.id, x]));
	const startetVon = (netz, signalTyp) => liste$1(netz.verknuepfungen).filter((v) => v.art === KANTE.STARTET && v.von === signalTyp).map((v) => v.nach);
	const meldetVon = (netz, ablaufId) => liste$1(netz.verknuepfungen).filter((v) => v.art === KANTE.MELDET && v.von === ablaufId).map((v) => v.nach);
	/** Les cycles du graphe Ablauf → (meldet) signal → (startet) Ablauf. Chaque cycle une fois, en partant du plus petit id. */
	function kreislaeufe(netz) {
		const ids = (netz.ablaeufe || []).filter((a) => !a.archiviert).map((a) => a.id).sort();
		const folge = (id) => [...new Set(meldetVon(netz, id).flatMap((sig) => startetVon(netz, sig)))].sort();
		const gefunden = /* @__PURE__ */ new Map();
		const tief = (start, id, pfad) => {
			for (const n of folge(id)) if (n === start) {
				const k = [...pfad];
				const key = [...k].sort().join(">");
				if (!gefunden.has(key)) gefunden.set(key, k);
			} else if (!pfad.includes(n) && n > start) tief(start, n, [...pfad, n]);
		};
		for (const id of ids) tief(id, id, [id]);
		return [...gefunden.values()];
	}
	/**
	* Tout ce qui n'est pas relié, dans un ordre stable : erreurs, puis lacunes, puis indications.
	* `verknuepfungen` absente : les contrôles de liens disent `nicht_gelesen`, ils ne disent pas « aucun lien ».
	*/
	function netzPruefen(netz) {
		const out = [];
		for (const q of netz.nichtGelesen) out.push(befund("nicht_gelesen", { quelle: q }));
		const fn = nachId(netz.funktionen);
		const aktivFn = (id) => fn.has(id) && !fn.get(id).archiviert;
		const ablaufIds = new Set((netz.ablaeufe || []).map((a) => a.id));
		const signalTypen = new Set((netz.signalRegeln || []).map((r) => r.typ));
		const kettenCodes = new Set((netz.ketten || []).map((k) => k.code));
		if (netz.funktionen && netz.ablaeufe) {
			for (const a of netz.ablaeufe) if (!a.archiviert) {
				for (const s of a.schritte) if (!aktivFn(s.funktion_id)) out.push(befund("schritt_funktion_fehlt", {
					ablauf: a.id,
					nr: s.nr,
					funktion: s.funktion_id
				}));
			}
		}
		if (netz.funktionen && netz.signalRegeln) for (const r of netz.signalRegeln) {
			if (!r.funktion_id || !aktivFn(r.funktion_id)) {
				out.push(befund("signal_funktion_fehlt", {
					signal: r.typ,
					funktion: r.funktion_id
				}));
				continue;
			}
			if (!r.aufgabe) {
				out.push(befund("signal_ohne_aufgabe", {
					signal: r.typ,
					funktion: r.funktion_id
				}));
				continue;
			}
			if (netz.aufgaben && !netz.aufgaben.some((a) => !a.archiviert && a.funktion_id === r.funktion_id && a.titel === r.aufgabe)) out.push(befund("signal_aufgabe_fehlt", {
				signal: r.typ,
				funktion: r.funktion_id,
				aufgabe: r.aufgabe
			}));
		}
		if (netz.verknuepfungen) {
			for (const v of netz.verknuepfungen) if (!(v.art === KANTE.STARTET ? signalTypen.has(v.von) && ablaufIds.has(v.nach) : v.art === KANTE.MELDET ? ablaufIds.has(v.von) && signalTypen.has(v.nach) : ablaufIds.has(v.von) && (netz.ketten ? kettenCodes.has(v.nach) : true))) out.push(befund("verknuepfung_ungueltig", {
				art: v.art,
				von: v.von,
				nach: v.nach
			}));
			for (const a of netz.ablaeufe || []) if (!a.archiviert) {
				if (!netz.verknuepfungen.some((v) => v.art === KANTE.STARTET && v.nach === a.id)) out.push(befund("ablauf_ohne_ausloeser", { ablauf: a.id }));
				if (!meldetVon(netz, a.id).length) out.push(befund("ablauf_ohne_folge", { ablauf: a.id }));
			}
			for (const r of netz.signalRegeln || []) if (!startetVon(netz, r.typ).length) out.push(befund("signal_ohne_ablauf", { signal: r.typ }));
			for (const k of kreislaeufe(netz)) out.push(befund("kreislauf", { ablaeufe: k }));
		}
		if (netz.funktionen && netz.aufgaben && netz.ablaeufe && netz.signalRegeln) {
			for (const f of netz.funktionen) if (!f.archiviert) {
				if (!netz.aufgaben.some((a) => !a.archiviert && a.funktion_id === f.id)) out.push(befund("funktion_ohne_aufgabe", { funktion: f.id }));
				const imAblauf = netz.ablaeufe.some((a) => !a.archiviert && a.schritte.some((s) => s.funktion_id === f.id));
				const vomSignal = netz.signalRegeln.some((r) => r.funktion_id === f.id);
				if (!imAblauf && !vomSignal) out.push(befund("funktion_ungenutzt", { funktion: f.id }));
			}
		}
		const rang = {
			fehler: 0,
			luecke: 1,
			hinweis: 2
		};
		return out.map((b, i) => [b, i]).sort((x, y) => rang[x[0].schwere] - rang[y[0].schwere] || x[1] - y[1]).map((x) => x[0]);
	}
	/** L'état d'un Ablauf en cours, dérivé — jamais saisi. */
	const LAUF_STAND = Object.freeze([
		"laeuft",
		"wartet",
		"ueberfaellig",
		"erledigt",
		"abgebrochen"
	]);
	/**
	* L'état de chaque Ablauf en cours et la charge de chaque fonction.
	*  · `dossiers` : les dossiers `funktion_folge` de state:ketten (null = non lu) ;
	*  · `todos`    : les tâches de state:koordination (null = non lu : aucun état d'étape n'est alors affirmé) ;
	*  · `heute`    : la date du jour (Berlin, AAAA-MM-JJ), toujours passée — jamais lue ici.
	* L'état d'étape vient de `folgeLage` (le juge de l'écran Abläufe) : une seule réponse par question.
	*/
	function netzStand(netz, { dossiers = null, todos = null, heute } = {}) {
		if (!Array.isArray(dossiers) || !Array.isArray(todos)) return {
			gelesen: false,
			quelle: !Array.isArray(dossiers) ? "dossiers" : "todos",
			laeufe: [],
			jeFunktion: {}
		};
		const tag = text$1(heute);
		const fn = nachId(netz.funktionen);
		const laeufe = [];
		const jeFunktion = {};
		const zaehle = (fid, feld) => {
			const z = jeFunktion[fid] = jeFunktion[fid] || {
				offen: 0,
				ueberfaellig: 0,
				wartet: 0
			};
			z[feld] += 1;
		};
		for (const k of dossiers) {
			if (!istObjekt(k) || !istObjekt(k.kontext) || !istObjekt(k.kontext.folge)) continue;
			const zeilen = folgeLage(k, todos);
			const aktuell = zeilen.find((z) => z.stand !== "erledigt" && z.stand !== "storniert") || null;
			let stand;
			if (k.abgebrochen || zeilen.some((z) => z.stand === "storniert")) stand = "abgebrochen";
			else if (!aktuell) stand = "erledigt";
			else if (aktuell.stand === "wartet") stand = "wartet";
			else {
				const frist = text$1(aktuell.aufgabe && aktuell.aufgabe.deadline).slice(0, 10);
				stand = frist && tag && frist < tag ? "ueberfaellig" : "laeuft";
			}
			if (aktuell && stand !== "abgebrochen") zaehle(aktuell.funktion_id, stand === "ueberfaellig" ? "ueberfaellig" : stand === "wartet" ? "wartet" : "offen");
			laeufe.push({
				dossier: text$1(k.id),
				ablauf: text$1(k.kontext.folge.modell && k.kontext.folge.modell.id),
				anlass: text$1(k.kontext.anlass) || null,
				stand,
				aktuell: aktuell ? {
					nr: aktuell.nr,
					funktion_id: aktuell.funktion_id,
					funktion_bekannt: fn.has(aktuell.funktion_id),
					titel: aktuell.titel,
					frist: text$1(aktuell.aufgabe && aktuell.aufgabe.deadline).slice(0, 10) || null
				} : null,
				schritte: zeilen.map((z) => ({
					nr: z.nr,
					funktion_id: z.funktion_id,
					stand: z.stand
				}))
			});
		}
		const ordnung = {
			ueberfaellig: 0,
			wartet: 1,
			laeuft: 2,
			erledigt: 3,
			abgebrochen: 4
		};
		laeufe.sort((a, b) => ordnung[a.stand] - ordnung[b.stand] || a.dossier.localeCompare(b.dossier));
		return {
			gelesen: true,
			laeufe,
			jeFunktion
		};
	}
	/**
	* « Que se passe-t-il si cette fonction manque ? » : pour chaque Ablauf actif, l'étape qui bloquerait la
	* première et ce qu'elle retient derrière elle. Lecture seule du réseau ; aucune date n'est nécessaire.
	*/
	function ausfallWirkung(netz, funktionId) {
		const fid = text$1(funktionId);
		if (!netz.ablaeufe) return {
			gelesen: false,
			quelle: "ablaeufe",
			betroffen: []
		};
		const betroffen = [];
		for (const a of netz.ablaeufe) {
			if (a.archiviert) continue;
			const i = a.schritte.findIndex((s) => s.funktion_id === fid);
			if (i < 0) continue;
			betroffen.push({
				ablauf: a.id,
				nr: a.schritte[i].nr,
				dahinter: a.schritte.length - i - 1,
				folgeSignale: netz.verknuepfungen ? meldetVon(netz, a.id) : null
			});
		}
		return {
			gelesen: true,
			funktion: fid,
			betroffen,
			signale: (netz.signalRegeln || []).filter((r) => r.funktion_id === fid).map((r) => r.typ)
		};
	}
	function ausfuehrendeKette(netz, ablaufId) {
		const id = text$1(ablaufId);
		const deklariert = liste$1(netz && netz.verknuepfungen).filter((v) => v.art === KANTE.ERGAENZT && v.von === id).map((v) => v.nach);
		const kat = katalogKette(id);
		const ketten = deklariert.length ? deklariert : kat.ketten;
		const quelle = deklariert.length ? "verknuepfung" : kat.ketten ? "katalog" : null;
		const codes = netz && Array.isArray(netz.ketten) ? new Set(netz.ketten.map((k) => k.code)) : null;
		return {
			ablauf: id,
			ketten,
			quelle,
			motiv: ketten ? null : kat.motiv,
			bekannt: codes && ketten ? ketten.filter((k) => codes.has(k)) : null
		};
	}

//#endregion
//#region src/lib/zwilling/drahtT15.js
/** La clé serveur du lien (read_from). Seul « an » allume. */
	const DRAHT_T15_SCHALTER = Object.freeze({ S103: "fuhrpark:fuehrerschein_d2_1204" });
	const T15_FAKT = "fuehrerschein:laeuft_ab";
	/** Le lien neuf. Aucune marque `schutz` (ni paie ni argent), comme S54 ; « offen » tant que la Leitung n'a pas dit
	*  « Ja » (tagesbericht_draht_entscheiden) ; le niveau vient du classement du serveur (un lien neuf : 1 au plus). */
	const DRAHT_T15_1204 = Object.freeze([Object.freeze({
		id: "S103",
		von: `ereignis:${T15_FAKT}`,
		nach: "fuehrerschein_kontrolle",
		wirkung: "startet",
		wenn: "Führerschein eines Mitarbeiters läuft in den nächsten 30 Tagen ab (oder ist seit höchstens 30 Tagen abgelaufen) (M10 T15 04.12 ; Schalter fuhrpark:fuehrerschein_d2_1204)"
	})]);
	/** Le fait que ce lot fournit au serveur (même forme que FEHLENDE_SIGNALE de drahtVorschlaege.js, non réécrit). */
	const T15_FEHLENDES_SIGNAL = Object.freeze({
		von: `ereignis:${T15_FAKT}`,
		fehlt: "Ablauf des Führerscheins als Fakt für den Server (die Regel S54 prüft nur die App, und nur eingeplante Fahrer)",
		geliefert: Object.freeze({
			migration: "20261204201300",
			schalter: DRAHT_T15_SCHALTER.S103
		})
	});
	/**
	* { <clé>: true|false }. `lesen` : la carte read_from (edge : un objet, seul "an" allume) OU un lecteur
	* (app : (k) => schalterAn(k) === true). Absent, illisible, toute erreur : AUS.
	*/
	function t15Schalter(lesen) {
		return Object.freeze(Object.fromEntries(Object.values(DRAHT_T15_SCHALTER).map((k) => {
			try {
				if (typeof lesen === "function") return [k, lesen(k) === true];
				return [k, !!lesen && typeof lesen === "object" && !Array.isArray(lesen) && lesen[k] === "an"];
			} catch {
				return [k, false];
			}
		})));
	}
	const an$1 = (t15) => t15 && typeof t15 === "object" ? DRAHT_T15_1204.filter((d) => t15[DRAHT_T15_SCHALTER[d.id]] === true) : [];
	/** Le catalogue `basis` (drahtKatalog(…)) plus, À LA FIN, les liens T15 dont la clé est AN. Tout AUS : `basis`, le
	*  même objet. Un id déjà présent n'est jamais ajouté une seconde fois. */
	function drahtKatalogT15(basis, t15 = null) {
		const neu = an$1(t15);
		if (!neu.length || !Array.isArray(basis)) return basis;
		const da = new Set(basis.map((d) => d && d.id));
		const dazu = neu.filter((d) => !da.has(d.id));
		return dazu.length ? Object.freeze([...basis, ...dazu]) : basis;
	}
	const n = (id, von, nach, grund, warum, extra = {}) => Object.freeze({
		id,
		von,
		nach,
		grund,
		warum,
		...extra
	});
	const T15_NICHT_PORTIERT = Object.freeze([
		n("S14", "regel:nachweis_laeuft_ab", "nachweis_ablauf", "doublon", "Le renouvellement d'un Nachweis arrive au serveur par la Kette (S17, kette:erneuerung_nachweis, lot T2) ; la règle lit en plus les qualifications et les pièces du Stamm, que le Netz ne lit pas."),
		n("S15", "regel:pflicht_vor_einsatz", "nachweis_ablauf", "plan", "Pflicht VOR Einsatz : croise les Einsätze du plan et la couverture des pièces (lib/pflichten/deckung.js) ; juge JavaScript, plan non lu par le serveur du Netz."),
		n("S16", "regel:ma_nicht_planbar", "nachweis_ablauf", "juge", "« nicht planbar » est jugé en JavaScript sur le Stamm, les pièces, leurs types et les fonctions (verwaltung/radarSchale.js) ; le Stamm porte aussi la paie : aucune lecture serveur n'en est faite ici."),
		n("S22", "regel:schicht_problem", "problem_baustelle", "plan", "Les Schichten au statut « Problem » de la semaine OUVERTE dans le navigateur (lib/woche.js) : une lecture du plan."),
		n("S26", "regel:kontrolle_offen", "qualitaet_baustelle", "juge", "La source est un NOMBRE (lib/smart/qmQuellen.js) tiré de la chaîne des versions des documents de contrôle : aucun objet à nommer, et le juge des versions n'existe qu'en JavaScript."),
		n("S27", "regel:nk_bewertung_offen", "nichtkonformitaet", "doublon", "Chaque Abweichung neuve sonne déjà au QM par le serveur (cloche nichtkonformitaet_qm_neu) et démarre le même Ablauf par S28 : un second lien ferait deux dossiers pour le même cas."),
		n("S54", "regel:fuehrerschein_laeuft_ab", "fuehrerschein_kontrolle", "jumeau", "La règle vise le Fahrer EINGEPLANT (plan × attribution × permis) et reste au navigateur ; son jumeau serveur S103 lit la seule carte des permis.", { zwilling: "S103" }),
		n("S57", "regel:fahrzeug_bedarf", "fahrzeug_nehmen", "plan", "Besoin de véhicule = Einsätze du plan × attributions × permis (fuhrpark/planBedarf.js) : une lecture du plan."),
		n("S70", "regel:fahrt_nach_planaenderung", "fahrgemeinschaft_ausfall", "plan", "Trajet devenu faux après un changement de plan (fahrgemeinschaft/menue.js) : plan × covoiturages."),
		n("S80", "regel:material_nicht_bereit", "material_verlust", "plan", "Matériel non prêt = besoin du plan × stock, plus les Meldungen « nicht erhalten » (material/nichterhalten.js) : une lecture du plan."),
		n("S90", "regel:unterkunft_fehlt", "unterkunft", "plan", "Logement manquant = Einsätze du plan × logements × règles de distance (unterkunft/menue.js) : une lecture du plan.")
	]);

//#endregion
//#region src/lib/zwilling/drahtT15bis.js
/** La clé serveur du lot (read_from). Seul « an » allume. */
	const T15BIS_SCHALTER = "netz:signale_server_plan_1204";
	/** Les faits du plan que le serveur rend sous la clé (groupe « plan », 20261204202100). */
	const T15BIS_FAKTEN = Object.freeze({
		S22: "plan:schicht_problem",
		S57: "plan:fahrzeug_bedarf",
		S90: "plan:unterkunft_fehlt",
		S70: "plan:fahrt_nach_planaenderung",
		S80: "plan:material_nicht_bereit"
	});
	/** Les liens neufs : le jumeau serveur de chaque règle portée. « offen » tant que la Leitung n'a pas dit « Ja ». */
	const DRAHT_T15BIS_1204 = Object.freeze([
		Object.freeze({
			id: "S104",
			von: `ereignis:${T15BIS_FAKTEN.S22}`,
			nach: "problem_baustelle",
			wirkung: "startet",
			zwilling: "S22",
			wenn: "Schicht der laufenden Woche steht auf Problem-Status (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)"
		}),
		Object.freeze({
			id: "S105",
			von: `ereignis:${T15BIS_FAKTEN.S57}`,
			nach: "fahrzeug_nehmen",
			wirkung: "startet",
			zwilling: "S57",
			wenn: "Für einen Einsatz mit Auto im Plan ist kein passendes Fahrzeug zugeordnet (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)"
		}),
		Object.freeze({
			id: "S106",
			von: `ereignis:${T15BIS_FAKTEN.S90}`,
			nach: "unterkunft",
			wirkung: "startet",
			zwilling: "S90",
			wenn: "Für die geplante Schicht ist das Bett auf einer anderen Baustelle (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)"
		}),
		Object.freeze({
			id: "S107",
			von: `ereignis:${T15BIS_FAKTEN.S70}`,
			nach: "fahrgemeinschaft_ausfall",
			wirkung: "startet",
			zwilling: "S70",
			wenn: "Fahrer betroffen (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)"
		}),
		Object.freeze({
			id: "S108",
			von: `ereignis:${T15BIS_FAKTEN.S80}`,
			nach: "material_verlust",
			wirkung: "startet",
			zwilling: "S80",
			wenn: "Material als nicht erhalten gemeldet und noch nicht übergeben; ob Fremdfirma, Eigentümer offen oder Eigentum nicht gelesen, wird mit der Meldung mitgelesen (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)"
		})
	]);
	/** true | false. `lesen` : la carte read_from (edge : un objet, seul "an" allume) OU un lecteur (app :
	*  (k) => schalterAn(k) === true). Absent, illisible, toute erreur : AUS. */
	function t15bisSchalter(lesen) {
		try {
			if (typeof lesen === "function") return lesen(T15BIS_SCHALTER) === true;
			return !!lesen && typeof lesen === "object" && !Array.isArray(lesen) && lesen["netz:signale_server_plan_1204"] === "an";
		} catch {
			return false;
		}
	}
	/** Le catalogue `basis` plus, À LA FIN, les liens T15-bis quand la clé est AN. AUS : `basis`, le même objet. Un id
	*  déjà présent n'est jamais ajouté une seconde fois. */
	function drahtKatalogT15bis(basis, an = false) {
		if (an !== true || !Array.isArray(basis)) return basis;
		const da = new Set(basis.map((d) => d && d.id));
		const dazu = DRAHT_T15BIS_1204.filter((d) => !da.has(d.id));
		return dazu.length ? Object.freeze([...basis, ...dazu]) : basis;
	}

//#endregion
//#region src/lib/zwilling/drahtLnOffenbach1208.js
/** La clé (serveur ET client). Seul « an » allume. */
	const LN_OFFENBACH_SIGNAL_SCHALTER = "ln:offenbach_signal_1208";
	/** Le type de Glocke du fait (migration 20261208003400) et la forme de son objet. */
	const LN_RUECKLAUF_FAKT = "glocke:ln_ruecklauf_bestaetigt";
	/** Les deux liens proposés. */
	const DRAHT_LN_OFFENBACH_1208 = Object.freeze([Object.freeze({
		id: "R39",
		von: LN_RUECKLAUF_FAKT,
		nach: "ln_anforderung#3",
		wirkung: "meldet",
		zwilling: "R03",
		wenn: "Unterschriebener Rücklauf eines Büro-LN (Offenbach) im LN-Versand bestätigt (Schalter ln:offenbach_signal_1208)"
	}), Object.freeze({
		id: "S109",
		von: LN_RUECKLAUF_FAKT,
		nach: "einsatz_zur_rechnung",
		wirkung: "startet",
		zwilling: "S41",
		wenn: "Unterschriebener Rücklauf bestätigt — Einsatz zur Rechnung vorschlagen; die Geschäftsführung entscheidet (Schalter ln:offenbach_signal_1208)"
	})]);
	/** true | false. `lesen` : la carte read_from (un objet : seul "an" allume) OU un lecteur ((k) => schalterAn(k) === true). */
	function lnOffenbachSchalter(lesen) {
		try {
			if (typeof lesen === "function") return lesen(LN_OFFENBACH_SIGNAL_SCHALTER) === true;
			return !!lesen && typeof lesen === "object" && !Array.isArray(lesen) && lesen["ln:offenbach_signal_1208"] === "an";
		} catch {
			return false;
		}
	}
	/** Le catalogue `basis` plus, À LA FIN, les deux liens quand la clé est AN. AUS : `basis`, le même objet. Un id déjà
	*  présent n'est jamais ajouté une seconde fois. */
	function drahtKatalogLnOffenbach(basis, an = false) {
		if (an !== true || !Array.isArray(basis)) return basis;
		const da = new Set(basis.map((d) => d && d.id));
		const dazu = DRAHT_LN_OFFENBACH_1208.filter((d) => !da.has(d.id));
		return dazu.length ? Object.freeze([...basis, ...dazu]) : basis;
	}

//#endregion
//#region src/lib/zwilling/drahtNkVerw1214.js
	const NK_VERW_SCHALTER = Object.freeze(["zwilling:autopilot_1214", "autopilot:verw_1214"]);
	const NK_REGELN = Object.freeze(["nk_frist_ueberschritten", "nk_wirksamkeit_offen"]);
	const DRAHT_NK_VERW_1214 = Object.freeze([
		Object.freeze({
			id: "R40",
			von: "regel:nk_frist_ueberschritten",
			nach: "nichtkonformitaet#2",
			wirkung: "meldet",
			wenn: "Relance : die Maßnahme ist überfällig — Schritt « Maßnahme umsetzen und melden » des laufenden Ablaufs (Schalter autopilot:verw_1214)"
		}),
		Object.freeze({
			id: "R41",
			von: "regel:nk_wirksamkeit_offen",
			nach: "nichtkonformitaet#3",
			wirkung: "meldet",
			wenn: "Relance : Maßnahmen gemeldet, Wirksamkeit offen — Schritt « Wirksamkeit prüfen » des laufenden Ablaufs (Schalter autopilot:verw_1214)"
		}),
		Object.freeze({
			id: "S110",
			von: "regel:nk_frist_ueberschritten",
			nach: "nichtkonformitaet",
			wirkung: "startet",
			wenn: "Eine Maßnahme zu einem Mangel ist überfällig und nicht als erledigt gemeldet (Schalter autopilot:verw_1214)"
		}),
		Object.freeze({
			id: "S111",
			von: "regel:nk_wirksamkeit_offen",
			nach: "nichtkonformitaet",
			wirkung: "startet",
			wenn: "Alle Maßnahmen zu einem Mangel sind gemeldet, die Wirksamkeit ist noch nicht geprüft (Schalter autopilot:verw_1214)"
		})
	]);
	/** true | false. `lesen` : la carte read_from (objet : seul "an" allume) OU un lecteur ((k) => schalterAn(k) === true). */
	function nkVerwSchalter(lesen) {
		try {
			if (typeof lesen === "function") return NK_VERW_SCHALTER.every((k) => lesen(k) === true);
			return !!lesen && typeof lesen === "object" && !Array.isArray(lesen) && NK_VERW_SCHALTER.every((k) => lesen[k] === "an");
		} catch {
			return false;
		}
	}
	/** Le catalogue `basis` plus, À LA FIN, les deux liens quand la clé est AN. AUS : `basis`, le même objet. Un id déjà présent
	*  n'est jamais ajouté une seconde fois. */
	function drahtKatalogNkVerw(basis, an = false) {
		if (an !== true || !Array.isArray(basis)) return basis;
		const da = new Set(basis.map((d) => d && d.id));
		const dazu = DRAHT_NK_VERW_1214.filter((d) => !da.has(d.id));
		return dazu.length ? Object.freeze([...basis, ...dazu]) : basis;
	}

//#endregion
//#region src/lib/zwilling/drahtResPsa1214.js
/** Les deux clés (clé maîtresse d'AUTO, clé du domaine « res »). */
	const RES_PSA_SCHALTER = Object.freeze(["zwilling:autopilot_1214", "autopilot:res_1214"]);
	const RES_PSA_FAKT = "psa:unter_mindest";
	/** Le lien proposé. */
	const DRAHT_RES_PSA_1214 = Object.freeze([Object.freeze({
		id: "S112",
		von: `ereignis:${RES_PSA_FAKT}`,
		nach: "materialbestellung",
		wirkung: "startet",
		schutz: Object.freeze(["geld"]),
		wenn: "PSA-Artikel unter dem Mindestbestand, ohne offene Bestellung (AUTO-RES 14.12 ; Schalter autopilot:res_1214)"
	})]);
	/** true | false. `lesen` : la carte read_from (un objet : seul "an" allume) OU un lecteur ((k) => schalterAn(k) === true).
	*  Absent, illisible, toute erreur : AUS. */
	function resPsaSchalter(lesen) {
		try {
			if (typeof lesen === "function") return RES_PSA_SCHALTER.every((k) => lesen(k) === true);
			return !!lesen && typeof lesen === "object" && !Array.isArray(lesen) && RES_PSA_SCHALTER.every((k) => lesen[k] === "an");
		} catch {
			return false;
		}
	}
	/** Le catalogue `basis` plus, À LA FIN, le lien S112 quand la clé est AN. AUS : `basis`, le même objet. Un id déjà présent
	*  n'est jamais ajouté une seconde fois. */
	function drahtKatalogResPsa(basis, an = false) {
		if (an !== true || !Array.isArray(basis)) return basis;
		const da = new Set(basis.map((d) => d && d.id));
		const dazu = DRAHT_RES_PSA_1214.filter((d) => !da.has(d.id));
		return dazu.length ? Object.freeze([...basis, ...dazu]) : basis;
	}

//#endregion
//#region src/modules/tagesbericht/wasWaere.js
	const WAS_WAERE_MAX_FRIST = 365;
	const text = (v) => v == null ? "" : String(v).trim();
	const liste = (v) => Array.isArray(v) ? v.filter(Boolean) : [];
	/** W-2 R5 : la Frist d'une étape, bornée 0..365 jours ouvrés (vide, négatif, texte : 0). */
	const fristBegrenzt = (v) => {
		const n = Math.floor(Number(v));
		return Number.isFinite(n) && n > 0 ? Math.min(n, 365) : 0;
	};
	/** W-2 R5 : les modèles avec des Fristen bornées (copie ; l'original n'est pas touché). */
	const modelleBegrenzt = (modelle) => liste(modelle).map((m) => m && Array.isArray(m.schritte) ? {
		...m,
		schritte: m.schritte.map((s) => s ? {
			...s,
			frist_werktage: fristBegrenzt(s.frist_werktage)
		} : s)
	} : m);
	const WAS_WAERE_TEXT = Object.freeze({
		titel: "Was wäre, wenn?",
		was: "Spielt eine Lage durch, ohne etwas zu ändern. Nichts wird gespeichert oder gestartet.",
		ausfall: {
			ic: "🤒",
			text: "Jemand fällt aus",
			unter: "Eine Funktion ist für ein paar Tage nicht da."
		},
		ereignis: {
			ic: "⚡",
			text: "Ein Ereignis passiert",
			unter: "Zum Beispiel ein Unfall oder ein Termin, der fällig wird."
		},
		mehr: {
			ic: "📈",
			text: "Mehr Arbeit",
			unter: "Mehrere Abläufe kommen dazu."
		},
		rechnen: "Durchspielen",
		zu: "Schließen",
		nicht_gelesen: "nicht gelesen",
		kein_ereignis: "Für diese Abläufe ist noch kein Ereignis verdrahtet.",
		weitere: "und weitere",
		annahme: "Annahme: jeder Schritt dauert so lange wie seine Frist (Werktage, Feiertage RP)."
	});
	const QUELLEN_EREIGNIS = [
		"glocke",
		"ereignis",
		"regel",
		"frist"
	];
	const T2_KETTE_VON = new Set(T2_STARTER.filter((s) => s.quelle.startsWith("kette:")).map((s) => s.quelle));
	const istEreignis = (von, ketteStart) => QUELLEN_EREIGNIS.includes(von.split(":")[0]) || ketteStart === true && T2_KETTE_VON.has(von);
	/** Le réseau de simulation : un fait choisi démarre SON Ablauf seulement (« draht:<id> ») ; la fin d'un Ablauf démarre la suite
	*  du câblage (« ende:<ablauf> ») ; aucun lien de paie. Fristen bornées (R5). Exporté pour le banc (W-2 B1). */
	function simNetz(modelle, draehte = DRAHT_VORSCHLAEGE, { unter = false, ketteStart = false } = {}) {
		const v = [];
		const gemeldet = /* @__PURE__ */ new Set();
		for (const d of liste(draehte)) {
			if (d.wirkung !== "startet" || liste(d.schutz).includes("paie")) continue;
			const von = text(d.von);
			if (istEreignis(von, ketteStart)) v.push({
				art: "startet",
				von: `draht:${d.id}`,
				nach: d.nach
			});
			else if (von.startsWith("ende:")) {
				if (!gemeldet.has(von)) {
					gemeldet.add(von);
					v.push({
						art: "meldet",
						von: von.slice(5),
						nach: von
					});
				}
				v.push({
					art: "startet",
					von,
					nach: d.nach
				});
			} else if (unter === true && /^schritt:[a-z0-9_]+#\d+$/.test(von)) v.push({
				art: "startet",
				von,
				nach: d.nach
			});
		}
		return netzBauen({
			ablaeufe: modelleBegrenzt(modelle),
			verknuepfungen: v
		});
	}

//#endregion
//#region src/lib/zwilling/netzKern.gen.json
	var register = [
		{
			"typ": "schicht_problem",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "einsatzleitung",
			"aufgabe": "Baustelle verfolgen"
		},
		{
			"typ": "ln_fehlt",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "ln_ausgang",
			"aufgabe": "LN-Anforderungen senden und anmahnen"
		},
		{
			"typ": "ln_abgelehnt",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "ln_ausgang",
			"aufgabe": "LN pflegen"
		},
		{
			"typ": "schicht_unbestaetigt",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "einsatzleitung",
			"aufgabe": "Wochenplan senden und Bestätigungen nachhalten"
		},
		{
			"typ": "kraftstoff_offen",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "tank_ln",
			"aufgabe": "Tankanfragen bearbeiten und freigeben"
		},
		{
			"typ": "beleg_fehlt",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "tank_ln",
			"aufgabe": "Fehlende Belege anmahnen und Belegverlust erfassen"
		},
		{
			"typ": "ma_nicht_planbar",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "verwaltung",
			"aufgabe": "Ablauf von Nachweisen überwachen und Dokumente anfordern"
		},
		{
			"typ": "aufgabe_ueberfaellig",
			"familie": "file",
			"stand": "ohne_funktion",
			"funktion_id": null,
			"aufgabe": null
		},
		{
			"typ": "einweisung_fehlt",
			"familie": "file",
			"stand": "ohne_aufgabe",
			"funktion_id": "einsatzleitung",
			"aufgabe": null
		},
		{
			"typ": "kontrolle_offen",
			"familie": "file",
			"stand": "ohne_aufgabe",
			"funktion_id": "verwaltung",
			"aufgabe": null
		},
		{
			"typ": "abwesenheit_offen",
			"familie": "file",
			"stand": "paie",
			"funktion_id": null,
			"aufgabe": null
		},
		{
			"typ": "material_nicht_bereit",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "material_logistik",
			"aufgabe": "Nicht erhalten, Verlust und Defekt bearbeiten"
		},
		{
			"typ": "unterkunft_fehlt",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "rechnung_unterkunft",
			"aufgabe": "Unterkünfte suchen und buchen"
		},
		{
			"typ": "lohn_ist_abweichung",
			"familie": "file",
			"stand": "paie",
			"funktion_id": null,
			"aufgabe": null
		},
		{
			"typ": "fahrt_nach_planaenderung",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "einsatzleitung",
			"aufgabe": "Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen"
		},
		{
			"typ": "bericht_kritisch",
			"familie": "file",
			"stand": "ohne_funktion",
			"funktion_id": null,
			"aufgabe": null
		},
		{
			"typ": "aufgabe_blockiert",
			"familie": "file",
			"stand": "ohne_funktion",
			"funktion_id": null,
			"aufgabe": null
		},
		{
			"typ": "lohn_abrechnung_ungesehen",
			"familie": "file",
			"stand": "paie",
			"funktion_id": null,
			"aufgabe": null
		},
		{
			"typ": "ln_scan_ohne_zuordnung",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "ln_ausgang",
			"aufgabe": "LN pflegen"
		},
		{
			"typ": "ln_freigabe_ohne_empfaenger",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "ln_ausgang",
			"aufgabe": "LN pflegen"
		},
		{
			"typ": "ln_unterschrift_fehlt",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "ln_ausgang",
			"aufgabe": "LN pflegen"
		},
		{
			"typ": "ln_ruecklauf_zu_pruefen",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "ln_ausgang",
			"aufgabe": "LN pflegen"
		},
		{
			"typ": "ln_zuordnung_abweichung",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "ln_ausgang",
			"aufgabe": "LN pflegen"
		},
		{
			"typ": "pflicht_vor_einsatz",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "verwaltung",
			"aufgabe": "Ablauf von Nachweisen überwachen und Dokumente anfordern"
		},
		{
			"typ": "ln_korrektur_angefordert",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "ln_ausgang",
			"aufgabe": "LN pflegen"
		},
		{
			"typ": "nachweis_laeuft_ab",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "verwaltung",
			"aufgabe": "Ablauf von Nachweisen überwachen und Dokumente anfordern"
		},
		{
			"typ": "fahrzeug_tuev_laeuft_ab",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "lager_fuhrpark",
			"aufgabe": "Fuhrpark — Anmeldung, TÜV, Wartung"
		},
		{
			"typ": "fuehrerschein_laeuft_ab",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "fuhrpark_uebergabe",
			"aufgabe": "Führerscheine der Fahrer kontrollieren"
		},
		{
			"typ": "material_rueckgabe_ueberfaellig",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "material_logistik",
			"aufgabe": "Ausgabe & Rücknahme Baustellen"
		},
		{
			"typ": "monat_nicht_abschliessbar",
			"familie": "file",
			"stand": "paie",
			"funktion_id": null,
			"aufgabe": null
		},
		{
			"typ": "nk_wirksamkeit_offen",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "qm",
			"aufgabe": "Nichtkonformitäten bewerten und Maßnahmen verfolgen"
		},
		{
			"typ": "nk_frist_ueberschritten",
			"familie": "file",
			"stand": "zugeordnet",
			"funktion_id": "qm",
			"aufgabe": "Nichtkonformitäten bewerten und Maßnahmen verfolgen"
		},
		{
			"typ": "dokument_auffaelligkeit",
			"familie": "file",
			"stand": "ohne_aufgabe",
			"funktion_id": "verwaltung",
			"aufgabe": null
		},
		{
			"typ": "kette_schritt_wartet",
			"familie": "schalter",
			"stand": "ohne_funktion",
			"funktion_id": null,
			"aufgabe": null
		},
		{
			"typ": "nk_bewertung_offen",
			"familie": "schalter",
			"stand": "zugeordnet",
			"funktion_id": "qm",
			"aufgabe": "Nichtkonformitäten bewerten und Maßnahmen verfolgen"
		},
		{
			"typ": "anforderung_ueberfaellig_bestaetigung",
			"familie": "c2",
			"stand": "zugeordnet",
			"funktion_id": "einsatzleitung",
			"aufgabe": "Wochenplan senden und Bestätigungen nachhalten"
		},
		{
			"typ": "anforderung_ueberfaellig_ln",
			"familie": "c2",
			"stand": "zugeordnet",
			"funktion_id": "ln_ausgang",
			"aufgabe": "LN-Anforderungen senden und anmahnen"
		},
		{
			"typ": "anforderung_ueberfaellig_kraftstoff",
			"familie": "c2",
			"stand": "zugeordnet",
			"funktion_id": "tank_ln",
			"aufgabe": "Fehlende Belege anmahnen und Belegverlust erfassen"
		},
		{
			"typ": "anforderung_ueberfaellig_verfuegbarkeit",
			"familie": "c2",
			"stand": "ohne_aufgabe",
			"funktion_id": "einsatzleitung",
			"aufgabe": null
		},
		{
			"typ": "anforderung_ueberfaellig_anschlaege",
			"familie": "c2",
			"stand": "ohne_aufgabe",
			"funktion_id": "einsatzleitung",
			"aufgabe": null
		},
		{
			"typ": "anforderung_ueberfaellig_checkliste",
			"familie": "c2",
			"stand": "zugeordnet",
			"funktion_id": "sicherung",
			"aufgabe": "Baustellencheck"
		},
		{
			"typ": "tausch_offen",
			"familie": "c2",
			"stand": "zugeordnet",
			"funktion_id": "einsatzleitung",
			"aufgabe": "Abwesenheiten und Ersatz einplanen"
		},
		{
			"typ": "lv_alarm",
			"familie": "c2",
			"stand": "zugeordnet",
			"funktion_id": "rechnungswesen",
			"aufgabe": "Nachträge erfassen, prüfen und beim Kunden einreichen"
		},
		{
			"typ": "bestand_niedrig",
			"familie": "c2",
			"stand": "zugeordnet",
			"funktion_id": "material_logistik",
			"aufgabe": "Lagerbestand verfolgen"
		},
		{
			"typ": "fahrzeug_bedarf",
			"familie": "c2",
			"stand": "zugeordnet",
			"funktion_id": "fuhrpark_uebergabe",
			"aufgabe": "Fahrzeugbedarf aus dem Wochenplan decken"
		},
		{
			"typ": "rechnung_fehlt",
			"familie": "c2",
			"stand": "zugeordnet",
			"funktion_id": "ln_ausgang",
			"aufgabe": "Rechnung der Baustelle im Plan bestätigen (RE-Haken)"
		}
	];

//#endregion
//#region src/lib/autopilot/autopilot.js
	const AUTOPILOT_SCHALTER = "zwilling:autopilot_1214";
	const AUTOPILOT_DOMAENEN = Object.freeze([
		"netz",
		"plan",
		"terrain",
		"ln",
		"geld",
		"res",
		"verw",
		"komm"
	]);
	const autopilotDomaeneSchalter = (domaene) => `autopilot:${domaene}_1214`;
	let leser = (k) => schalterAn$1(k);
	function an(k) {
		try {
			return leser(k) === true;
		} catch {
			return false;
		}
	}
	/** La clé maîtresse seule (le Netz et les Abläufe, l'autonomie du Zwilling, le Cockpit). */
	function autopilotMeisterAn() {
		return an(AUTOPILOT_SCHALTER);
	}
	/** Maîtresse AN et domaine AN. Domaine inconnu (ou « lohn », « paie ») → faux, toujours. */
	function autopilotAn(domaene) {
		if (!AUTOPILOT_DOMAENEN.includes(domaene)) return false;
		if (domaene === "netz") return autopilotMeisterAn();
		return autopilotMeisterAn() && an(autopilotDomaeneSchalter(domaene));
	}
	const AUTOPILOT_REGEL = Object.freeze({
		VORSCHLAG: 2,
		NACH_JA: 3,
		ALLEIN: 4
	});
	let stufen = null;
	/** Bancs et scènes : pose les niveaux lus (null = non lus). */
	function autopilotStufenSetzen(s) {
		stufen = s && typeof s === "object" && !Array.isArray(s) ? { ...s } : null;
	}
	/** Le niveau 1–5 du domaine, ou null (clé AUS, domaine inconnu, niveaux non lus). */
	function autopilotStufe(domaene) {
		if (!autopilotAn(domaene) || !stufen) return null;
		const n = stufen[domaene];
		return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
	}
	/** Vrai si le domaine peut faire ce geste qui exige `noetig` (3 = préparer et attendre un Ja, 4 = agir seul). */
	function autopilotDarf(domaene, noetig = AUTOPILOT_REGEL.ALLEIN) {
		const n = autopilotStufe(domaene);
		return n != null && Number.isInteger(noetig) && noetig >= 1 && noetig <= 5 && n >= noetig;
	}

//#endregion
//#region src/lib/hotfixLesbar1215.js
	const HF_LESBAR_SCHALTER = "hotfix:lesbar_1215";
	/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
	function lesbarAn() {
		try {
			return schalterAn$1(HF_LESBAR_SCHALTER) === true;
		} catch {
			return false;
		}
	}
	const NF1 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
	/** (e) Le niveau d'autonomie : une configuration, pas une exécution. */
	const AUTONOMIE_WORT = Object.freeze({
		eingestellt: "eingestellt",
		ausgefuehrt: "ausgeführt",
		hinweis: "Eingestellt heißt: erlaubt. Ausgeführt ist nur, was eine Spur im Protokoll hat."
	});

//#endregion
//#region src/modules/zwillingRegler/selbst/selbst.js
	const selbstAn = () => autopilotMeisterAn();
	/** Les cinq niveaux, une phrase simple chacun (ordre de la propriétaire, 14.12). */
	const SELBST_STUFEN = Object.freeze([
		{
			n: 1,
			satz: "Ich informiere"
		},
		{
			n: 2,
			satz: "Ich schlage vor"
		},
		{
			n: 3,
			satz: "Ich mache es nach deinem Ja"
		},
		{
			n: 4,
			satz: "Ich mache es selbst, du kannst widersprechen"
		},
		{
			n: 5,
			satz: "Ich passe auch meine Schwellen an"
		}
	]);
	/** Les bereiche réglables, dans l'ordre de la page (Lohn n'en est pas un : immer Stufe 1). */
	const SELBST_BEREICHE = Object.freeze({
		planung: "Planung",
		terrain: "Mitarbeiter & Baustelle",
		leistung: "Leistungsnachweise",
		projekte: "Projekte",
		geld: "Geld",
		ressourcen: "Ressourcen",
		konformitaet: "Verwaltung & Nachweise",
		kommunikation: "Kommunikation",
		ablaeufe: "Abläufe & Netz",
		zentral: "Zentrale"
	});
	const SELBST_TEXT = Object.freeze({
		marke: "Selbstständigkeit",
		titel: "Wie selbstständig arbeitet dein Zwilling?",
		satz: "Ein Schritt genügt: wähle die Stufe und sag Ja. Lohn bleibt immer bei dir.",
		ja: "Ja, so einstellen",
		bereich: "Für einen Bereich anders",
		bereichZu: "Bereiche schließen",
		wieGlobal: "Wie überall",
		lohn: "Lohn",
		lohnFest: "immer Stufe 1",
		experte: "Für Fachleute: jede Zeile einzeln",
		gespeichert: "Eingestellt.",
		nurGf: "Nur die Geschäftsführung stellt das ein."
	});
	const GRUND = {
		lohn: "Lohn",
		projekte: "Projekte",
		eigene: "deine Zeilen",
		zeilen: "einzeln eingestellte Zeilen",
		bereich: "Bereiche",
		stufe: "deine Stufe"
	};
	/** « 661 Aktionen laufen von allein · 104 bleiben bei dir: Lohn, Projekte, deine Zeilen » — pur. */
	function vorschauSatz(v) {
		if (!v || typeof v !== "object" || !Number.isFinite(v.allein)) return "";
		const gruende = Object.entries(v.warum || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([k]) => GRUND[k] || k);
		const allein = lesbarAn() ? `${v.allein} ${v.allein === 1 ? "Aktion darf" : "Aktionen dürfen"} von allein laufen (${AUTONOMIE_WORT.eingestellt})` : `${v.allein} ${v.allein === 1 ? "Aktion läuft" : "Aktionen laufen"} von allein`;
		const bleiben = v.bleiben ? ` · ${v.bleiben} ${v.bleiben === 1 ? "bleibt" : "bleiben"} bei dir${gruende.length ? `: ${gruende.join(", ")}` : ""}` : "";
		return `${allein}${v.nach_ja ? ` · ${v.nach_ja} nach deinem Ja` : ""}${bleiben}`;
	}

//#endregion
//#region src/modules/zwillingRegler/vertretungVorschlag.js
	const VERTRETUNG_VORSCHLAG = Object.freeze({
		master: "chefin",
		chefin: "teamleiter",
		teamleiter: "einsatzleiter",
		einsatzleiter: "teamleiter",
		statistiker: "projektmanager",
		kraftstoff: "fuhrpark",
		fuhrpark: "kraftstoff",
		verwaltung: "qm",
		lohn: "chefin",
		material: "fuhrpark",
		lnb: "projektmanager",
		projektmanager: "lnb",
		unterkunft: "fahrgemeinschaft",
		fahrgemeinschaft: "unterkunft",
		qm: "verwaltung"
	});
	/** La proposition pour une ligne de l'écran ({ profil, vertretung }) : seulement quand rien n'est réglé. */
	function vorschlagFuer(x) {
		if (!x || x.vertretung) return null;
		const v = VERTRETUNG_VORSCHLAG[x.profil];
		return v && v !== x.profil ? v : null;
	}
	/** Les propositions encore ouvertes, dans l'ordre de l'écran : [{ profil, vorschlag }]. */
	function offeneVorschlaege(liste) {
		return (Array.isArray(liste) ? liste : []).map((x) => ({
			profil: x && x.profil,
			vorschlag: vorschlagFuer(x)
		})).filter((x) => x.vorschlag);
	}

//#endregion
//#region \0zs:schnitt:src/modules/zwillingRegler/leitstand/quellenF2b.js
	const schnitt$1 = (n) => function abgeschnitten() {
		throw new Error("ZS_ECHT: " + n + " ist nicht im Paket (abgeschnitten)");
	};
	const QUELLE_ZIELE_F2B = /*#__PURE__*/ schnitt$1("src/modules/zwillingRegler/leitstand/quellenF2b.js#QUELLE_ZIELE_F2B");
	const QUELLEN_F2B = /*#__PURE__*/ schnitt$1("src/modules/zwillingRegler/leitstand/quellenF2b.js#QUELLEN_F2B");

//#endregion
//#region \0zs:schnitt:src/modules/verwaltung/kontoOhneAkte1214.js
	const schnitt = (n) => function abgeschnitten() {
		throw new Error("ZS_ECHT: " + n + " ist nicht im Paket (abgeschnitten)");
	};
	const kontoOhneAkteMessen = /*#__PURE__*/ schnitt("src/modules/verwaltung/kontoOhneAkte1214.js#kontoOhneAkteMessen");

//#endregion
//#region src/modules/zwillingRegler/q1Konzept/aktoren.js
/** regel → texte de l'option → id de la ligne du catalogue (action / entscheidung). */
	const OPTION_ZEILE = Object.freeze({
		schicht_problem: {
			"Ersatz vorschlagen": "7b53b1dddf",
			"Schicht umplanen": "fcc3ef068a",
			"Kunde informieren": "6671fab705"
		},
		ma_nicht_planbar: {
			"Akte vervollständigen": "7366d95638",
			"Ersatz einplanen": "0903859721"
		},
		schicht_unbestaetigt: {
			"Bestätigung nachfassen": "0f78b2a649",
			"Ersatz vorschlagen": "7b53b1dddf"
		},
		abwesenheit_offen: {
			"Abwesenheit klären": "7844a79b37",
			"Ersatz einplanen": "0903859721"
		},
		einweisung_fehlt: {
			"Einweisung festhalten": "991b283ab2",
			"Person tauschen": "7b53b1dddf"
		},
		pflicht_vor_einsatz: {
			"Nachweis erneuern": "7366d95638",
			"Person tauschen": "7b53b1dddf"
		},
		nachweis_laeuft_ab: {
			"Nachweis erneuern": "7366d95638",
			"Einsatz prüfen": "8edaba26d8"
		},
		unterkunft_fehlt: {
			"Unterkunft entscheiden": "fd63bfef84",
			"Tankgeld statt Bett": "fd63bfef84"
		},
		fahrt_nach_planaenderung: {
			"Gruppe neu bilden": "8a0bd763f2",
			"Plan prüfen": "7e4e2400c6"
		},
		material_nicht_bereit: {
			"Bereitstellung klären": "c31efc3c4f",
			"Schicht verschieben": "fcc3ef068a"
		},
		ln_fehlt: {
			"LN vorbereiten": "f4cbdba847",
			"Sakra erinnern": "ad821d01a3"
		},
		ln_abgelehnt: {
			"Korrektur anfordern": "08099938b4",
			"Projekt informieren": null
		},
		lv_alarm: {
			"Nachtrag erfassen": "b1f574de96",
			"Machbarkeit prüfen": "b87759d370"
		},
		kraftstoff_offen: {
			"Anfrage entscheiden": "6c57baae85",
			"Rückfrage stellen": null
		},
		aufgabe_ueberfaellig: {
			"Aufgabe übernehmen": "d2ce10573c",
			"Neu zuweisen": "9963932999"
		},
		aufgabe_blockiert: {
			"Blockade lösen": "96b4f57ba1",
			"Neu zuweisen": "9963932999"
		},
		konto_fehlt: {
			"Konto anlegen": "069dfd0446",
			"Ersatz einplanen": "0903859721"
		}
	});
	/** Les leviers « meldung » → le geste (ancienne ligne → ligne d'action / de décision qui va au même profil). */
	const HEBEL_GESTE = Object.freeze({
		d89f26f139: "0b216c7c90",
		"945965b688": "6c57baae85",
		cd6faebfd4: "5bef0563d6",
		e7d22331bf: "bb8cac2e06"
	});
	/** Les leviers d'un profil, chacun vers un geste. */
	function hebelMitGeste(liste = []) {
		return (Array.isArray(liste) ? liste : []).map((x) => x && HEBEL_GESTE[x.katalog] ? Object.freeze({
			...x,
			katalog: HEBEL_GESTE[x.katalog]
		}) : x);
	}
	const L = (text, katalog) => Object.freeze({
		text,
		katalog
	});
	const ZIEL_HEBEL = Object.freeze({
		"chefin:entscheidung_2t": ["Urlaubsantrag genehmigen / ablehnen", "Vorschuss genehmigen / ablehnen"],
		"chefin:lv_takt": ["Wochenkontingent freigeben"],
		"chefin:kreise_gruen": ["Planungs-Strategie wählen"],
		"teamleiter:ablauf_frist": ["Aufgabe zuweisen", "Fakt: Delegieren / Übernehmen"],
		"teamleiter:blockiert_2t": ["Aufgabe zuweisen", "Abschließen (geprüft) / Unzureichend"],
		"teamleiter:ziele_zu": ["Ziel anlegen", "Abschließen (geprüft) / Unzureichend"],
		"master:konto_akte": ["Rechte und Rollen setzen"],
		"master:diagnose": [L("Befund reparieren", "2589afa624")],
		"master:schalter_fiche": [],
		"einsatzleiter:unbesetzt": ["Ersatz vorschlagen / Ersetzen"],
		"einsatzleiter:plan_bestaetigt": ["Plan senden"],
		"einsatzleiter:abwesenheit_tag": ["Krankmeldung bestätigen / ablehnen", "Anwesenheit qualifizieren"],
		"einsatzleiter:einweisung_nachweis": ["Ersatz vorschlagen / Ersetzen"],
		"lohn:monatsabschluss": ["Ist-Zeit „Freigeben“", L("Monat schließen", "53ae828569")],
		"lohn:ist_freigabe": ["Ist-Zeit „Freigeben“"],
		"lohn:au_3t": [L("AU-Bescheinigung für den Mitarbeiter hochladen", "9225f958e5")],
		"lohn:vorschuss_2t": ["Vorschuss genehmigen / ablehnen", "Genehmigten Vorschuss vom Lohn abziehen"],
		"verwaltung:nachweis_schicht": ["Nachweis erneuern"],
		"verwaltung:nicht_planbar": ["Nachweis erneuern", "Mitarbeiter anlegen / ändern"],
		"verwaltung:stammdaten": ["Mitarbeiter anlegen / ändern"],
		"lnb:ln_3t": ["LN freigeben", "LN versenden (Vorschau, Senden)"],
		"lnb:ln_unterschrift": ["Rücklauf prüfen / Korrektur anfordern", "Nachweis-Vorlage wählen"],
		"lnb:ruecklauf_2t": ["Rücklauf prüfen / Korrektur anfordern"],
		"projektmanager:lv_verbrauch": ["Soll je Funktion setzen", "Machbarkeit prüfen und entscheiden"],
		"projektmanager:nachtrag_frueh": ["Nachtrag erfassen / einreichen"],
		"projektmanager:ausser_lv": ["Mehrleistung bestätigen", "Nachtrag erfassen / einreichen"],
		"kraftstoff:beleg_48h": ["Tankbeleg prüfen", "Zuordnung freigeben / verwerfen"],
		"kraftstoff:lexoffice": ["An Lexoffice senden"],
		"kraftstoff:anfrage": ["Tankgeld-Anfrage entscheiden"],
		"fuhrpark:tuev": [L("TÜV-Termin für das Fahrzeug vereinbaren", "61ad65acb2"), "Fahrzeug zuordnen / entziehen"],
		"fuhrpark:fuehrerschein": [L("Erneuerung des Führerscheins anstoßen", "cb5490dc9a")],
		"fuhrpark:schaden": ["Schaden bearbeiten", "Arbeitsunfall als bearbeitet markieren"],
		"material:bereit": ["Bereitstellung bestätigen", "Nachbestellen prüfen"],
		"material:rueckgabe": ["Rückgabe buchen"],
		"material:rueckgabe_ende": ["Rückgabe buchen"],
		"material:miete": ["Rückgabe buchen"],
		"unterkunft:entscheidung": ["Entscheidung festhalten (Unterkunft oder Tankgeld)"],
		"unterkunft:anpassung": ["Belegung ändern"],
		"unterkunft:leer": ["Vertrag beenden / stornieren"],
		"fahrgemeinschaft:fahrt": ["Vorschlag bestätigen (Fahrer, Fahrzeug, Treffpunkt)", "Gruppe neu bilden nach Planänderung"],
		"fahrgemeinschaft:fahrt_person": ["Vorschlag bestätigen (Fahrer, Fahrzeug, Treffpunkt)"],
		"fahrgemeinschaft:gruppe_fahrer": ["Gruppe neu bilden nach Planänderung"],
		"qm:nk_5t": ["Nichtkonformität bewerten"],
		"qm:massnahme": ["Abschließen (geprüft) / Unzureichend"],
		"qm:wirksamkeit": ["Wirksamkeit prüfen"],
		"qm:einweisung": ["Einweisung Pflicht setzen", "Kontrolle vervollständigen"],
		"statistiker:wirtschaft": [L("Befund anlegen und den Eigentümer benachrichtigen", "58342655ef")],
		"statistiker:befund": ["Befund abschließen"]
	});

//#endregion
//#region src/modules/zwillingRegler/leitstand/ziele.js
	const txt = (v) => (v == null ? "" : String(v)).trim();
	const isoTag = (s) => {
		const t = txt(s).slice(0, 10);
		return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null;
	};
	/** Les seuils du concept (ch. 11). art : « alter » (âge du cas), « vor_woche » (n jours avant le lundi de la Schicht),
	*  « nach_woche » (n jours ouvrés après la fin de la semaine), « wochenende » (la semaine de la Schicht est finie). */
	const SCHWELLEN = Object.freeze({
		"chefin:entscheidung_2t": {
			art: "alter",
			wert: 2,
			einheit: "werktage"
		},
		"teamleiter:blockiert_2t": {
			art: "alter",
			wert: 2,
			einheit: "tage"
		},
		"einsatzleiter:plan_bestaetigt": {
			art: "vor_woche",
			wert: 2,
			einheit: "tage"
		},
		"einsatzleiter:abwesenheit_tag": {
			art: "alter",
			wert: 1,
			einheit: "tage"
		},
		"lohn:ist_freigabe": {
			art: "wochenende",
			wert: 0,
			einheit: "tage"
		},
		"lohn:vorschuss_2t": {
			art: "alter",
			wert: 2,
			einheit: "werktage"
		},
		"lnb:ln_3t": {
			art: "nach_woche",
			wert: 3,
			einheit: "werktage"
		},
		"lnb:ruecklauf_2t": {
			art: "alter",
			wert: 2,
			einheit: "werktage"
		},
		"kraftstoff:beleg_48h": {
			art: "alter",
			wert: 48,
			einheit: "stunden"
		},
		"qm:nk_5t": {
			art: "alter",
			wert: 5,
			einheit: "werktage"
		}
	});
	/** Les objectifs mesurés par une source hors file (le chargeur la lit ; absente = « nicht gemessen »). */
	const QUELLE_ZIELE = Object.freeze({
		"teamleiter:ziele_zu": "ziele",
		"statistiker:befund": "befunde",
		"lohn:vorschuss_2t": "vorschuss",
		"chefin:entscheidung_2t": "vorschuss",
		"projektmanager:nachtrag_frueh": "lv_erschoepft",
		...QUELLE_ZIELE_F2B,
		"master:konto_akte": "konto_akte",
		"verwaltung:stammdaten": "konto_akte"
	});
	/** Pourquoi un objectif reste sans mesure (dit à l'écran, jamais « erreicht »). */
	const OHNE_QUELLE = Object.freeze({ "lohn:au_3t": "Gesundheitsdaten werden vom Zwilling nicht gelesen." });
	/** Les paires fusionnées, séparées : l'objectif d'hier → ses deux objectifs. */
	const GETRENNT = Object.freeze({
		"material:rueckgabe": [{
			id: "rueckgabe_ende",
			text: "Rückgaben nach jedem Baustellenende",
			regeln: ["material_rueckgabe_ueberfaellig"]
		}, {
			id: "miete",
			text: "Kein Mietmaterial verspätet zurückgegeben",
			regeln: []
		}],
		"fahrgemeinschaft:fahrt": [{
			id: "fahrt_person",
			text: "Jede geplante Person mit bestätigter Fahrt",
			regeln: []
		}, {
			id: "gruppe_fahrer",
			text: "Keine Gruppe ohne Fahrer nach einer Änderung",
			regeln: ["fahrt_nach_planaenderung"]
		}]
	});
	/** Les leviers du ch. 11 et leur ligne du catalogue (null : le catalogue n'a pas de ligne propre pour ce geste). */
	const h = (text, katalog = null) => Object.freeze({
		text,
		katalog
	});
	const HEBEL = Object.freeze({
		chefin: [
			h("Urlaubsantrag genehmigen / ablehnen", "6b630ac89e"),
			h("Vorschuss genehmigen / ablehnen", "3924ddaa8a"),
			h("Wochenkontingent freigeben", "68f3fca140"),
			h("Planungs-Strategie wählen", "31bfacc2ca"),
			h("Abweichende Abrechnung „Gesehen“", "1b8ada00c9")
		],
		teamleiter: [
			h("Aufgabe zuweisen", "9963932999"),
			h("Abschließen (geprüft) / Unzureichend", "fa27fd2776"),
			h("Fakt: Delegieren / Übernehmen", "d2ce10573c"),
			h("Ziel anlegen", "642aecef4b"),
			h("Organisation akzeptieren", "76cd42bd15")
		],
		master: [
			h("Rechte und Rollen setzen", "d985d643d9"),
			h("Aufgabe löschen (mit Grund)", "0f402c4f19"),
			h("Wiederherstellen aus dem Papierkorb", "a048c593f9"),
			h("Planungs-Strategie wählen", "31bfacc2ca")
		],
		einsatzleiter: [
			h("Ersatz vorschlagen / Ersetzen", "7b53b1dddf"),
			h("Plan senden", "75626bf8d8"),
			h("Krankmeldung bestätigen / ablehnen", "5366475675"),
			h("Anwesenheit qualifizieren", "c6e5ffb5a7"),
			h("Kasten durchgeführt", "7e1c2c2aad")
		],
		lohn: [
			h("Ist-Zeit „Freigeben“", "5bae7798e1"),
			h("Vorschuss genehmigen / ablehnen", "3924ddaa8a"),
			h("Genehmigten Vorschuss vom Lohn abziehen", "33e0ec36bd"),
			h("Urlaubskonto prüfen", "d89f26f139")
		],
		verwaltung: [
			h("Nachweis erneuern", "7366d95638"),
			h("Mitarbeiter anlegen / ändern", "e460ad06d3"),
			h("BG-Unfallanzeige erstattet", "c6b52e6016"),
			h("AU-Bescheinigung hochladen", "9225f958e5")
		],
		lnb: [
			h("LN freigeben", "4e1eddfe3c"),
			h("LN versenden (Vorschau, Senden)", "adfcb2da0e"),
			h("Rücklauf prüfen / Korrektur anfordern", "08099938b4"),
			h("Nachweis-Vorlage wählen", "172629f8a7")
		],
		projektmanager: [
			h("Nachtrag erfassen / einreichen", "f56da55361"),
			h("Mehrleistung bestätigen", "81f3da902f"),
			h("Machbarkeit prüfen und entscheiden", "37130478e9"),
			h("Soll je Funktion setzen", "b610deae35")
		],
		kraftstoff: [
			h("Tankbeleg prüfen", "e53e959e43"),
			h("Tankgeld-Anfrage entscheiden", "945965b688"),
			h("Zuordnung freigeben / verwerfen", "4b8f44ef66"),
			h("An Lexoffice senden", "8045d199e3")
		],
		fuhrpark: [
			h("Fahrzeug zuordnen / entziehen", "0cbe5a38d1"),
			h("Übergabe dokumentieren", "b61c552329"),
			h("Schaden bearbeiten", "67512fcd0e"),
			h("Arbeitsunfall als bearbeitet markieren", "825ae083a4")
		],
		material: [
			h("Bereitstellung bestätigen", "c31efc3c4f"),
			h("Rückgabe buchen", "db4cd05d4f"),
			h("Nachbestellen prüfen", "cd6faebfd4"),
			h("Material einem Einsatz zuordnen", "a0d27986e5")
		],
		unterkunft: [
			h("Entscheidung festhalten (Unterkunft oder Tankgeld)", "fd63bfef84"),
			h("Belegung ändern", "40c54061b6"),
			h("Vertrag beenden / stornieren", "f86fbda479"),
			h("Parameter bearbeiten", "718e82e51d")
		],
		fahrgemeinschaft: [
			h("Vorschlag bestätigen (Fahrer, Fahrzeug, Treffpunkt)", "a0de82e8b3"),
			h("Vorschlag ablehnen", "efea7caf12"),
			h("Gruppe neu bilden nach Planänderung", "8a0bd763f2")
		],
		qm: [
			h("Nichtkonformität bewerten", "9ded7270dc"),
			h("Wirksamkeit prüfen", "a366317ea7"),
			h("Abschließen (geprüft) / Unzureichend", "fa27fd2776"),
			h("Kontrolle vervollständigen", "e7d22331bf"),
			h("Einweisung Pflicht setzen", "7d9537485f")
		],
		statistiker: [
			h("Befund abschließen", "b7dec4297d"),
			h("Pauschale setzen / entfernen", "74db4028cb"),
			h("Rechnung bezahlt / offen markieren", "9b719d8893")
		]
	});
	const montag = (iso) => {
		const d = /* @__PURE__ */ new Date(`${iso}T12:00:00Z`);
		d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
		return d.toISOString().slice(0, 10);
	};
	const plus = (iso, n) => {
		const d = /* @__PURE__ */ new Date(`${iso}T12:00:00Z`);
		d.setUTCDate(d.getUTCDate() + n);
		return d.toISOString().slice(0, 10);
	};
	const QUELLEN_MESSEN = Object.freeze({
		/** Ziele du jour / de la semaine dont la période est finie et qui ne sont ni « erreicht » ni « verfehlt ». */
		ziele(ziele, { heute }) {
			if (!Array.isArray(ziele)) return null;
			return { faelle: ziele.filter((z) => z && !z.deletedAt && (z.status === "offen" || z.status === "gemeldet" || !z.status) && isoTag(z.datum) && (z.periode === "woche" ? plus(montag(isoTag(z.datum)), 6) < heute : isoTag(z.datum) < heute)).map((z) => ({
				id: `ziel:${z.id}`,
				text: txt(z.titel) || "Ziel",
				tag: isoTag(z.datum)
			})) };
		},
		/** Befunde ouverts ou clos sans résultat mesuré (le montant n'est jamais lu). */
		befunde(befunde) {
			if (!Array.isArray(befunde)) return null;
			return { faelle: befunde.filter((b) => b && (b.status === "offen" || b.status === "abgeschlossen" && !b.wirkung)).map((b) => ({
				id: `befund:${b.id}`,
				text: txt(b.titel) || "Befund",
				seit: txt(b.ts)
			})) };
		},
		/** Vorschuss-Anträge qui attendent une décision : statut et date seuls. */
		vorschuss(antraege) {
			if (!Array.isArray(antraege)) return null;
			const wartet = (s) => [
				"offen",
				"eingereicht",
				"beantragt",
				"neu",
				"pending",
				""
			].includes(txt(s).toLowerCase());
			return { faelle: antraege.filter((a) => a && a.typ === "vorschuss" && !a.deletedAt && wartet(a.status)).map((a) => ({
				id: `vorschuss:${a.id}`,
				text: "Vorschuss-Antrag",
				seit: txt(a.createdAt)
			})) };
		},
		/** Enveloppes LV épuisées sans Nachtrag en cours (cloches « jetzt-erschoepft » du Tracker). */
		lv_erschoepft(meldungen) {
			if (!Array.isArray(meldungen)) return null;
			const ids = /* @__PURE__ */ new Set();
			for (const m of meldungen) {
				const id = txt(m && m.id);
				if (/:jetzt-erschoepft:/.test(id)) ids.add(id.replace(/:[^:]+$/, ""));
			}
			return { faelle: [...ids].map((id) => ({
				id: `lv:${id}`,
				text: "LV-Position erschöpft ohne Nachtrag"
			})) };
		},
		...QUELLEN_F2B,
		konto_akte: kontoOhneAkteMessen
	});

//#endregion
//#region src/modules/zwillingRegler/q1Konzept/regelschleife.js
	const R1 = (x) => Math.round(x * 10) / 10;
	const MESS_ABSTAND_MS = 20 * 3600 * 1e3;
	const zahl = (x) => typeof x === "number" && Number.isFinite(x) ? x : null;
	/** Le meilleur levier pour le maillon `nr` : l'option (hors « Jetzt lösen ») qui l'aide avec le plus grand poids. */
	function besterHebel(aus = [], nr, versucht = []) {
		const weg = new Set(versucht);
		let best = null;
		for (const a of Array.isArray(aus) ? aus : []) for (const o of (a.optionen || []).slice(1)) {
			const w = o.wirkung;
			if (!w || !o.katalog || weg.has(`${a.regel}|${o.text}`)) continue;
			if (!(w.direkt.includes(nr) || w.quer.some((q) => q.glied === nr && q.art === "hilft"))) continue;
			if (!best || (o.gewicht || 0) > best.gewicht) best = {
				regel: a.regel,
				text: o.text,
				view: o.view,
				anker: o.anker || null,
				katalog: o.katalog,
				gewicht: o.gewicht || 0
			};
		}
		return best || gliedHebel(nr, weg);
	}
	/** #10 · chaque maillon agit : sans exception qui l'aide, le levier du ch. 11 du profil qui tient le maillon, ouvert dans sa vue. */
	const GLIED_VIEW = Object.freeze({
		1: "projekte",
		2: "plan",
		3: "unbest",
		4: "durchfuehrung",
		5: "ln",
		6: "lohnmonat",
		7: "bilanz"
	});
	function gliedHebel(nr, weg = /* @__PURE__ */ new Set()) {
		const g = GLIEDER[nr - 1];
		if (!g || !GLIED_VIEW[nr]) return null;
		for (const x of hebelMitGeste(HEBEL[g.profil] || [])) {
			if (!x.katalog || weg.has(`glied:${nr}|${x.text}`)) continue;
			return {
				regel: `glied:${nr}`,
				text: x.text,
				view: GLIED_VIEW[nr],
				anker: null,
				katalog: x.katalog,
				gewicht: 0,
				profil: g.profil
			};
		}
		return null;
	}
	/**
	* Un pas de la boucle. `vorher` : l'état précédent (ou null) ; `kette` : la chaîne clé AN ; `aus` : les exceptions (#48).
	* @returns { stand: ruhig|vorschlag|laeuft|wirkt|wirkt_nicht|geschlossen|ohne_hebel, glied, luecke, start_luecke, hebel, gestartet, versucht, messungen }
	*/
	function schleifeSchritt(vorher, { kette = null, aus = [], jetzt = /* @__PURE__ */ new Date() } = {}) {
		const t = new Date(jetzt).toISOString();
		const e = kette && Number.isInteger(kette.engpass) ? kette.engpass : null;
		const l = kette ? zahl(kette.engpassLuecke) : null;
		const v = vorher && typeof vorher === "object" ? vorher : null;
		if (!e || !(l > 0)) {
			if (v && v.gestartet && v.stand !== "geschlossen") return {
				...v,
				stand: "geschlossen",
				luecke: 0,
				messungen: [...v.messungen || [], {
					zeit: t,
					luecke: 0
				}],
				ende: t
			};
			return v && v.stand === "geschlossen" ? v : {
				stand: "ruhig",
				glied: null,
				luecke: null,
				hebel: null,
				gestartet: null,
				versucht: [],
				messungen: []
			};
		}
		if (v && v.glied === e && v.hebel && v.gestartet) {
			const alt = v.messungen || [];
			const letzte = alt[alt.length - 1];
			const messungen = !letzte || letzte.luecke !== R1(l) || Date.parse(t) - Date.parse(letzte.zeit) >= 72e6 ? [...alt, {
				zeit: t,
				luecke: R1(l)
			}] : alt;
			const seit = messungen.filter((m) => m.zeit >= v.gestartet);
			if (l < v.start_luecke) return {
				...v,
				stand: "wirkt",
				luecke: R1(l),
				messungen
			};
			if (seit.length >= 3) {
				const versucht = [...v.versucht || [], `${v.hebel.regel}|${v.hebel.text}`];
				const naechster = besterHebel(aus, e, versucht);
				return {
					stand: naechster ? "wirkt_nicht" : "ohne_hebel",
					glied: e,
					luecke: R1(l),
					start_luecke: R1(l),
					hebel: naechster,
					vorheriger: v.hebel,
					gestartet: null,
					versucht,
					messungen
				};
			}
			return {
				...v,
				stand: "laeuft",
				luecke: R1(l),
				messungen
			};
		}
		const versucht = v && v.glied === e ? v.versucht || [] : [];
		const hebel = besterHebel(aus, e, versucht);
		return {
			stand: hebel ? v && v.glied === e && v.stand === "wirkt_nicht" ? "wirkt_nicht" : "vorschlag" : "ohne_hebel",
			glied: e,
			luecke: R1(l),
			start_luecke: R1(l),
			hebel,
			vorheriger: v && v.glied === e ? v.vorheriger || null : null,
			gestartet: null,
			versucht,
			messungen: [{
				zeit: t,
				luecke: R1(l)
			}]
		};
	}
	/** La personne lance le levier : l'écart au départ est celui de maintenant. */
	function schleifeStarten(s, jetzt = /* @__PURE__ */ new Date()) {
		if (!s || !s.hebel) return s;
		const t = new Date(jetzt).toISOString();
		return {
			...s,
			stand: "laeuft",
			gestartet: t,
			start_luecke: s.luecke,
			messungen: [...(s.messungen || []).filter((m) => m.zeit < t), {
				zeit: t,
				luecke: s.luecke
			}]
		};
	}

//#endregion
//#region scripts/planspiel-1215/motor-eingang.mjs
/** Une clé de la table : true → « an » ; false / null → retirée (AUS) ; un texte → ce texte. Rend la table. */
	function schalterSetzen(name, an) {
		const k = { ...readFromKarte() };
		if (an === true) k[String(name)] = "an";
		else if (typeof an === "string" && an) k[String(name)] = an;
		else delete k[String(name)];
		_readFromFuerBank(k);
		return { ...readFromKarte() };
	}
	/** Les modèles et les fonctions de l'instantané que lit katalog.js (clé zwilling:katalog_1204 : AUS = 28.11, AN = 04.12). */
	const modelleStand = () => katalogQuelle() === "1204" ? katalogModelle_1204_gen_default : katalogModelle_gen_default;
	/** Les liens proposés, composés depuis la table des clés EXACTEMENT comme la fonction edge netz-vorschlaege (index.ts, lignes 68–74 et 100). */
	function draehte() {
		const karte = readFromKarte();
		const qeAn = karte[DRAHT_QE_SCHALTER] === "an";
		const t2 = t2Schalter(karte);
		const t45 = Object.fromEntries(Object.values(DRAHT_T45_SCHALTER).map((k) => [k, karte[k] === "an"]));
		const lnOffenbach = lnOffenbachSchalter(karte);
		const resPsa = resPsaSchalter(karte);
		const t15bis = t15bisSchalter(karte);
		const t15 = t15Schalter(karte);
		return drahtKatalogResPsa(drahtKatalogNkVerw(drahtKatalogLnOffenbach(drahtKatalogT15bis(drahtKatalogT15(drahtKatalog(qeAn, t2, t45), t15), t15bis), lnOffenbach), nkVerwSchalter(karte)), resPsa);
	}
	/** Les règles signal → fonction → Aufgabe : la ligne de signalRegister.js#netzSignalRegeln, appliquée à l'instantané (seuls les signaux routés, jamais la paie). */
	const signalRegeln = () => register.filter((s) => s.funktion_id).map((s) => ({
		typ: s.typ,
		funktion_id: s.funktion_id,
		aufgabe: s.aufgabe,
		quelle: s.familie
	}));
	/** Le réseau lisible hors ligne. `aufgaben` (table du serveur) reste null = « nicht gelesen » tant que l'appelant ne la passe pas.
	*  Les liens viennent du câblage par la fonction de l'app wasWaere.js#simNetz, plus ceux du catalogue (Ablauf → chaîne). */
	function netzOffline({ stichtag = null, aufgaben = null, unter = false, ketteStart = false, quellen = null } = {}) {
		const st = modelleStand();
		return netzBauen({
			funktionen: st.funktionen,
			aufgaben,
			ablaeufe: st.modelle,
			signalRegeln: signalRegeln(),
			ketten: Object.values(KATALOG_KETTEN),
			verknuepfungen: [...simNetz(st.modelle, draehte(), {
				unter,
				ketteStart
			}).verknuepfungen, ...katalogVerknuepfungen()],
			...quellen && typeof quellen === "object" ? quellen : {}
		}, { stichtag });
	}
	/** Le câblage du jour, comme le banc netz-t2-starter-1204 : modèles et fonctions de l'instantané, registre de l'instantané. */
	function verdrahtenOffline({ stichtag = null, aufgaben = null, funktionen = null, ablaeufe = null, draehte: d = null } = {}) {
		const st = modelleStand();
		return verdrahten({
			funktionen: funktionen || st.funktionen,
			aufgaben,
			ablaeufe: ablaeufe || st.modelle,
			draehte: d || draehte(),
			stichtag,
			register
		});
	}
	const ZS_ECHT = {
		schalter: {
			setzen: schalterSetzen,
			an: (name) => schalterAn(name),
			alle: () => ({ ...readFromKarte() }),
			NAMEN: {
				kette: STUNDENKETTE_SCHALTER,
				q1: Q1_SCHALTER,
				fristenWirken: FRISTEN_SCHALTER,
				fristenPortee: FRISTEN_PORTEE_SCHALTER,
				fristenF2b: F2B_FRISTEN_SCHALTER,
				katalog1204: KATALOG_1204_SCHALTER,
				drahtQe: DRAHT_QE_SCHALTER,
				starter: T2_SCHALTER,
				autopilot: AUTOPILOT_SCHALTER
			}
		},
		kette: {
			GLIEDER,
			BEDINGUNGEN,
			STARTWERTE,
			SOLL_QUELLEN,
			summe: ketteSumme,
			rechnen: ketteRechnen,
			sollJeGlied,
			sollAbleiten,
			historienSoll,
			sollBewertung,
			sollJeGliederVoll,
			wochenZeile,
			anteileAusHistorie,
			messbareGlieder,
			gliederZiele,
			gesamtZiel,
			querWirkung,
			gliedTrend,
			profilGewichte: profilSollAusGesamt,
			engpassNachSoll,
			mitSollEngpass: ketteMitSollEngpass,
			sollLuecken,
			gesamtAbgeleitet,
			verlustBudget,
			frische,
			frischeText
		},
		fristen: {
			ARTEN: FRIST_ARTEN,
			PORTEES: FRIST_PORTEES,
			KATALOG_HIER: FRISTEN_KATALOG,
			katalog: fristenKatalog,
			zeilen: fristenZeilen,
			setzen: fristenSetzen,
			stand: fristenStand,
			gefunden: fristGefunden,
			wirkt: fristWirkt
		},
		netz: {
			STUFE,
			STUFE_FREIGEGEBEN,
			STUFE_STANDARD,
			SCHUTZ,
			WIRKUNG,
			QUELLE,
			bauen: netzOffline,
			pruefen: netzPruefen,
			stand: netzStand,
			verdrahten: verdrahtenOffline,
			reaktion,
			stufeVon,
			ausfallWirkung,
			ausfuehrendeKette,
			signalRegister: () => register,
			starter: () => T2_STARTER,
			draehte,
			katalogQuelle,
			katalogSchritte,
			katalogKette,
			modelle: () => modelleStand().modelle,
			funktionen: () => modelleStand().funktionen,
			simNetz: ({ unter = false, ketteStart = false } = {}) => simNetz(modelleStand().modelle, draehte(), {
				unter,
				ketteStart
			})
		},
		selbst: {
			STUFEN: SELBST_STUFEN,
			BEREICHE: SELBST_BEREICHE,
			TEXT: SELBST_TEXT,
			an: selbstAn,
			vorschauSatz,
			DOMAENEN: AUTOPILOT_DOMAENEN,
			REGEL: AUTOPILOT_REGEL,
			domaeneSchalter: autopilotDomaeneSchalter,
			domaeneAn: autopilotAn,
			stufenSetzen: autopilotStufenSetzen,
			stufe: autopilotStufe,
			darf: autopilotDarf
		},
		vertretung: {
			vorschlag: vorschlagFuer,
			offene: offeneVorschlaege
		},
		regelschleife: {
			schritt: schleifeSchritt,
			starten: schleifeStarten,
			besterHebel,
			gliedHebel,
			GLIED_VIEW,
			MESS_ABSTAND_MS
		},
		version: {
			stand: "2026-12-15T14:34:17Z",
			kalender: false,
			quellen: ["scripts/planspiel-1215/motor-eingang.mjs","src/lib/autopilot/autopilot.js","src/lib/hotfixLesbar1215.js","src/lib/ketten/abwesenheit.js","src/lib/ketten/auditProbe.js","src/lib/ketten/aufnahme.js","src/lib/ketten/baustellenende.js","src/lib/ketten/erneuerung.js","src/lib/ketten/kette.js","src/lib/ketten/neuerAuftrag.js","src/lib/schalterKarte.js","src/lib/zwilling/ablaufNetz.js","src/lib/zwilling/drahtLnOffenbach1208.js","src/lib/zwilling/drahtNkVerw1214.js","src/lib/zwilling/drahtResPsa1214.js","src/lib/zwilling/drahtT15.js","src/lib/zwilling/drahtT15bis.js","src/lib/zwilling/drahtVorschlaege.js","src/lib/zwilling/katalog.js","src/lib/zwilling/katalogModelle-1204.gen.json","src/lib/zwilling/katalogModelle.gen.json","src/lib/zwilling/netzBasis.js","src/lib/zwilling/netzKern.gen.json","src/lib/zwilling/verdrahtungKern.js","src/modules/tagesbericht/ablauf.js","src/modules/tagesbericht/profilEmpfang.js","src/modules/tagesbericht/wasWaere.js","src/modules/zwillingRegler/eineSeite/sollZieleRein.js","src/modules/zwillingRegler/leitstand/fristenWirken.js","src/modules/zwillingRegler/leitstand/kette.js","src/modules/zwillingRegler/leitstand/schalter.js","src/modules/zwillingRegler/leitstand/ziele.js","src/modules/zwillingRegler/messung/schaetzung.js","src/modules/zwillingRegler/q1Konzept/aktoren.js","src/modules/zwillingRegler/q1Konzept/q1Konzept.js","src/modules/zwillingRegler/q1Konzept/regelschleife.js","src/modules/zwillingRegler/q6/wirkungDatum.js","src/modules/zwillingRegler/reglerPremium/modellVoll.js","src/modules/zwillingRegler/selbst/selbst.js","src/modules/zwillingRegler/stundenKette.js","src/modules/zwillingRegler/vertretungVorschlag.js"]
		}
	};
	if (typeof window !== "undefined") window.ZS_ECHT = ZS_ECHT;

//#endregion
})();