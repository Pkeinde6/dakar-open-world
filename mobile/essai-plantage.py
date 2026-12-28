# Seulement pour l'essai dans le simulateur : resume les rapports de plantage de macOS.
import glob, json, os
for f in sorted(glob.glob(os.path.expanduser('~/Library/Logs/DiagnosticReports/*WebKit*.ips')))[:3]:
    print(f); j = json.loads(open(f, errors='replace').read().split('\n', 1)[1])
    print('  termine par', j.get('termination'), 'message', json.dumps(j.get('asi'))[:900])
    fils = j.get('lastExceptionBacktrace'); t = j.get('threads', [])[j.get('faultingThread', 0)]
    for nom, F in (('exception', fils), ('fil ' + str(t.get('name') or t.get('queue')), t.get('frames'))):
        for x in (F or [])[:22]: print('  ', nom, j['usedImages'][x['imageIndex']].get('name'), x.get('symbol', x.get('imageOffset')))
