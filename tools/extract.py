#!/usr/bin/env python3
"""Extrait la page Eco de tazzdel (HTML autonome) en 3 morceaux pour la carte :
   src/tazzdel/eco.js (script), src/tazzdel/eco.css (styles), src/tazzdel/body.html (scène et tuiles).
   Usage : python3 tools/extract.py Eco_zendure_46.html"""
import re, sys, pathlib
src = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')
out = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'tazzdel'
out.mkdir(parents=True, exist_ok=True)
css = '\n'.join(re.findall(r'<style[^>]*>(.*?)</style>', src, re.S))
m = re.search(r'<script[^>]*>(.*)</script>', src, re.S)
js = m.group(1)
body = src[src.find('<body'):m.start()]
body = body[body.find('>') + 1:]
tail = src[m.end():]
tail = tail[:tail.find('</body>')] if '</body>' in tail else ''
(out / 'eco.js').write_text(js, encoding='utf-8')
(out / 'eco.css').write_text(css, encoding='utf-8')
(out / 'body.html').write_text(body + tail, encoding='utf-8')
print('js', len(js) // 1024, 'Ko · css', len(css) // 1024, 'Ko · body', len(body + tail) // 1024, 'Ko')
