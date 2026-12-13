from verify import *
with sync_playwright() as pw,offline_document(OUTPUT) as url:
 b=launch(pw)
 for mob in [False,True]:
  p=new(b,url,w=390 if mob else 1370,h=840,touch=mob,reduced=True)
  click=p.tap if mob else p.click
  for n in range(10):
   p.evaluate('pickProblem('+str(n)+')')
   click('.tourButton')
   for k in range(3):
    assert p.evaluate('walk')==k
    assert p.locator('.edge.lit').count()==1
    assert p.locator('.factor.lit').count()==2
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),n
    click('#walkNext')
   assert p.locator('.endHero').count()==1
   assert p.inner_text('.endHero h1')==p.evaluate('cases[active].summary[0]')
   click('.mapPrompt')
   assert p.evaluate('walk')==0
   click('.tourButton')
   assert p.is_visible('.overview')
   print('mobile' if mob else 'desktop', n,'ok',flush=True)
  finish(p)
