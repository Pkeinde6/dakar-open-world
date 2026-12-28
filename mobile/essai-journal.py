# Seulement pour l'essai dans le simulateur : ecrit dans un fichier ce que le jeu envoie.
import http.server, sys, time
T = time.time()
class H(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        t = self.rfile.read(int(self.headers.get('Content-Length', 0))).decode('utf8', 'replace').replace('\n', ' ')
        with open(sys.argv[1], 'a', encoding='utf8') as f: f.write(f'[{time.time() - T:.0f}s] {t}\n')
        self.send_response(204); self.send_header('Access-Control-Allow-Origin', '*'); self.end_headers()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 8123), H).serve_forever()
