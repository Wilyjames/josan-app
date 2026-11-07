p = 'src/modules/notifications/nichtStoeren.js'
s = open(p).read()
a = 'export async function nichtStoerenLesen() {\n  if (DEMO) return null;'
assert s.count(a) == 1
open(p, 'w').write(s.replace(a, 'export async function nichtStoerenLesen() {\n  if (DEMO) return { an: false, moeglich: true };   // SONDE responsive (arbre jetable)'))
p = 'src/modules/notifications/push.js'
s = open(p).read()
a = '  if (DEMO) {\n    return (await notificationsRepository.hatPushSubscription(DEMO_ENDPOINT)) ? "aktiv" : "inaktiv";'
assert s.count(a) == 1
open(p, 'w').write(s.replace(a, '  if (DEMO) {\n    return "aktiv";   // SONDE responsive'))
