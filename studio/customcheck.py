from verify import *
import fitz
with sync_playwright() as pw,offline_document(OUTPUT) as url:
 b=launch(pw)
 for mob in [False,True]:
  p=new(b,url,w=390 if mob else 1380,h=865,touch=mob,reduced=True)
  click=p.tap if mob else p.click
  click('.new')
  p.fill('input[name="problem"]','Rush hour traffic')
  click('form button')
  click('.caseBar button:has-text("Map dependencies")')
  routes=[['Driving','Long commutes','Low density'],['Transit gaps','Few routes','Low density'],['Transit gaps','Budget cuts','Falling revenue']]
  for j,route in enumerate(routes):
   if j: click('button:has-text("Add path")')
   for k,v in enumerate(route):p.fill(f'input[name=p{k}]',v)
   click('#pathForm .primary')
   assert p.locator('.personalPathList button').count()==j+1
  click('.personalPathList button:first-child')
  assert 'Driving' in p.inner_text('.userRoute')
  assert p.evaluate("mergePaths(current.paths).rings[2].size")==2
  p.screenshot(path=RESULTS / f'paths{mob}.png')
  assert p.evaluate("document.querySelector('#dialog').scrollWidth<=document.querySelector('#dialog').clientWidth")
  click('.myPathInfo .primary')
  p.reload()
  if mob:click('.mobileStep .secondary');click('dialog .lensItem:last-child')
  else:click('.reportRail .lensItem:last-child')
  assert 'appears on 2 of your 3 paths' in p.inner_text('.decision')
  click('.export')
  text=download(p,'dialog button:has-text("Analysis and conclusion")').decode()
  assert 'Low density → Long commutes → Driving → Rush hour traffic' in text
  p.evaluate('window.print=()=>{};printReport()')
  assert p.locator('#printSheet .userGraph').count()==1
  p.evaluate("document.querySelector('#printSheet').remove()")
  click('.caseBar button:has-text("Map dependencies")')
  click('dialog button:has-text("Edit path")')
  p.fill('[name=p2]','Far suburbs')
  click('#pathForm .primary')
  assert 'Far suburbs' in p.inner_text('.userRoute')
  click('.remove')
  click('dialog button:has-text("Remove")')
  assert p.locator('.personalPathList button').count()==2
  finish(p)
  print('Custom graph check passed',mob)
