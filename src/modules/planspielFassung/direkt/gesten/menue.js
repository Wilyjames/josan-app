// Die Bildschirme, die ein Profil in der App öffnen kann: dasselbe Menü wie dort (go) ; die beiden Tagesbericht-Bildschirme und die Zwilling-Steuerung kommen dort erst dazu (tagesbericht/schalter.js#tagesberichtMenue).
import { ansichtenVon, istAdmin } from '../../../../lib/roles.js'
import { rechtOderStandard } from '../../../../lib/rechteSpeicher.js'
import { reglerMenueAn } from '../../../tagesbericht/schalter.js'
export const menueVon = (wer) => new Set([...ansichtenVon(wer), 'mein_zwilling', ...(istAdmin(wer) ? ['tagesberichte_team', 'tagesbericht_stand'] : rechtOderStandard('sonder.tagesbericht_stand', wer, ['chefin', 'qm']) ? ['tagesbericht_stand'] : []), ...(reglerMenueAn(wer) ? ['zwilling_regler'] : [])])
