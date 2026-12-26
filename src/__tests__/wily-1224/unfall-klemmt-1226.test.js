// COORD, 26.12.2026 — « mit dem Finger im Türschloss eingeklemmt » ist ein Unfall (Züge 65 und 66 sagten : harmlos) ; ein Schloss, das nur klemmt, bleibt harmlos. Namen erfunden.
import { expect, it } from "vitest"; import { notfallStufe } from "../../modules/assistent/notfall1225.js";
it.each(["Linus ist mit dem Finger im Türschloss eingeklemmt", "Alba hat sich die Hand in der Schublade eingeklemmt", "ich hab mir den Daumen im Türschloss eingeklemmt"])("Unfall : %s", (q) => expect(notfallStufe(q)).toBeGreaterThan(0));
it.each(["Das Türschloss klemmt", "die Schublade ist verklemmt", "das Schloss vom Container klemmt schon wieder", "der Reißverschluss klemmt"])("kein Unfall : %s", (q) => expect(notfallStufe(q)).toBe(0));
