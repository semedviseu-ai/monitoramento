/* Service worker do Monitoramento: guarda o sistema no aparelho (funciona sem internet) e traz as versões novas.
   AO PUBLICAR UMA VERSÃO NOVA: mude o número abaixo (o mesmo da VERSAO do index.html). */
const VERSAO = 'monitoramento-v2.97';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png', './diagnostico45.html', './logos.js','./clique.js', './lista.js', './documentos.js', './declaracoes.js', './doc45.js', './doceja.js', './doc69.js', './docei.js', './faltas.js', './lote.js', './rede.js', './relatorios.js', './saude.js', './fechamento.js', './bolsa.js', './painel.js', './acesso.js', './transferencias.js', './modulo.js', './contatos.js', './professores.js', './censoescola.js', './reconecta.js', './calendario.js', './horarios.js', './treino.js', './visual.js', './visual.css'];

self.addEventListener('install', e => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('monitoramento-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'ativar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // central (Apps Script) vai direto à rede
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(resp => {
      if (resp.ok && new URL(req.url).pathname.indexOf('/monitoramento/') >= 0) { const cp = resp.clone(); caches.open(VERSAO).then(c => c.put(req, cp)); }
      return resp;
    }).catch(() => caches.match('./index.html')))
  );
});
