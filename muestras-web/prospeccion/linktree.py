# Lee páginas públicas de Linktree y muestra WhatsApp, web propia y última edición.
# Uso: python3 -I muestras-web/prospeccion/linktree.py carpeta_temporal usuario1 usuario2 ...
import json, re, sys, os, subprocess, datetime
carpeta = sys.argv[1]
os.makedirs(carpeta, exist_ok=True)
NO_WEB = ('instagram.com','facebook.com','fb.com','tiktok.com','youtube.com','youtu.be','wa.me','whatsapp.com','wa.link',
  'maps.app.goo.gl','goo.gl','google.com/maps','maps.google','linktr.ee','page.link','modatex','distritomoda','mercadolibre',
  't.me','twitter.com','x.com','threads.net','spotify','forms.gle','docs.google','drive.google','canva','pedix.app','bit.ly',
  'wa.msg','walink','api.whatsapp','chat.whatsapp','mercadopago','mpago','calendly','pinterest','catalogo','g.page','beacons.ai','waze')
def curl(url, extra=()):
    r = subprocess.run(['curl','-s','-m','20','-A','Mozilla/5.0']+list(extra)+[url], capture_output=True, text=True, errors='ignore')
    return r.stdout
def resolver(url):
    out = curl(url, ['-o','/dev/null','-w','%{redirect_url}'])
    return out.strip()
def revisar_web(url):
    tmp = subprocess.run(['curl','-sL','-m','20','-A','Mozilla/5.0','-w','\n__%{http_code}__%{url_effective}',url],capture_output=True,text=True,errors='ignore').stdout
    m = re.search(r'\n__(\d+)__(\S*)$', tmp); code = m.group(1) if m else '?'; final = m.group(2) if m else ''
    body = tmp[:m.start()] if m else tmp
    t = re.search(r'<title[^>]*>(.*?)</title>', body, re.S|re.I)
    t = re.sub(r'\s+',' ',t.group(1)).strip()[:60] if t else ''
    flag = ''
    for s in ('momentaneamente desactivada','momentáneamente suspendida','temporariamente fora','Coming Soon','En construcción','dominio','domain','for sale','parked','Suspended','suspendida'):
        if s.lower() in body.lower(): flag += '['+s+']'
    return f'{code} {len(body)}B "{t}" {flag} -> {final[:60]}'
for u in sys.argv[2:]:
    f = os.path.join(carpeta, u + '.html')
    if not os.path.exists(f) or os.path.getsize(f) < 1000:
        open(f,'w').write(curl('https://linktr.ee/' + u, ['-L']))
    s = open(f, encoding='utf-8', errors='ignore').read()
    m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', s, re.S)
    if not m: print('##', u, 'SIN DATOS'); continue
    pp = json.loads(m.group(1)).get('props',{}).get('pageProps',{})
    acc = pp.get('account') or {}
    if not acc: print('##', u, 'SIN CUENTA'); continue
    upd = acc.get('updatedAt'); cre = acc.get('createdAt')
    fmt = lambda x: datetime.datetime.fromtimestamp(x/1000, datetime.timezone.utc).strftime('%Y-%m-%d') if x else '?'
    urls = [(l.get('title') or '', l.get('url') or '') for l in (pp.get('links') or [])]
    urls += [('social:'+(l.get('type') or ''), l.get('url') or '') for l in (pp.get('socialLinks') or [])]
    print('##', u, '|', (acc.get('pageTitle') or '')[:40], '|', (acc.get('description') or '').replace('\n',' ')[:140], '| creada', fmt(cre), 'tocada', fmt(upd))
    tels=set(); webs=[]; igs=set()
    for t,url in urls:
        if not url: continue
        low=url.lower()
        if 'wa.link' in low or 'wa.me/message' in low or 'api.whatsapp.com/message' in low or 'bit.ly' in low or 'walink' in low:
            r = resolver(url)
            if r and ('wa.me/message' in r or 'api.whatsapp.com/message' in r) and 'phone=' not in r:
                r2 = resolver(r); r = r2 or r
            low2 = (r or '').lower(); url_r = r
        else:
            low2 = low; url_r = url
        for pat in (r"wa\.me/c/\+?(\d{8,15})", r"wa\.me/\+(\d{8,15})", r'wa\.me/(\d{8,15})', r'phone=\+?(\d{8,15})', r'whatsapp\.com/send/?\?phone=\+?(\d{8,15})'):
            for n in re.findall(pat, low2): tels.add(n)
        mi = re.search(r'instagram\.com/([A-Za-z0-9_.]+)', url)
        if mi: igs.add(mi.group(1).lower().rstrip('.'))
        if not any(d in low for d in NO_WEB) and low.startswith('http'):
            webs.append((t[:30], url))
        print('    ', t[:40], '->', url[:90], ('=> '+url_r[:80]) if url_r!=url else '')
    print('   TEL:', sorted(tels), ' IG:', sorted(igs))
    for t,w in webs:
        print('   WEB:', t, w[:70], '::', revisar_web(w))
