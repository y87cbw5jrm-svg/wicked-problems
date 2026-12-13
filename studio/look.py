from playwright.sync_api import sync_playwright
from pathlib import Path
from browser_support import launch, RESULTS
import sys
with sync_playwright() as pw:
 b=launch(pw)
 p=b.new_page(device_scale_factor=1)
 p.on('pageerror',lambda e: print(e,e.stack))
 for spec in (sys.argv[1:] or ['1440x900','1280x720','390x844']):
  tup=spec.split('@')
  w,h=map(int,tup[0].split('x'))
  p.set_viewport_size(dict(width=w,height=h))
  p.goto('about:blank')
  p.set_content((Path(__file__).parent.parent/'app/index.html').read_text(encoding='utf-8'))
  if len(tup)>1:p.evaluate('location.hash='+repr(tup[1]))
  p.evaluate("document.fonts.ready");p.wait_for_timeout(450)
  p.screenshot(path=RESULTS / ('studio'+spec.replace('/','_').replace('?','-')+'.png'),full_page=False)
