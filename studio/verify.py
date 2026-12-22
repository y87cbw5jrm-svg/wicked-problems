from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile,json,csv,io,os,re,sys,xml.etree.ElementTree as ET
from zipfile import ZipFile
from build import ROOT,OUTPUT,load_cases
from dossier import LENSES
from contextlib import contextmanager
from browser_support import launch, RESULTS
@contextmanager
def offline_document(folder):
 # In-memory fixture for deterministic storage and fragment tests.
 # No test server or external requests. The release step checks ZIP contents.
 yield folder.resolve()
def artifact(p,file):
 stub='https://wicked-problems.invalid/'+file.name
 def intercept(route):
  if route.request.url==stub:
   route.fulfill(status=200,content_type='text/html; charset=utf-8',body=file.read_bytes())
  else: route.abort()
 p.route('**/*',intercept)
 p.goto(stub)
 return stub
def new(b,url,w=1440,h=900,touch=False,reduced=False):
 p=b.new_page(viewport=dict(width=w,height=h),has_touch=touch,is_mobile=touch,reduced_motion='reduce' if reduced else 'no-preference')
 p.errors=[]
 p.on('pageerror',lambda e: (p.errors.append(e),print('Error:',e,e.stack)))
 p.set_default_timeout(3700)
 artifact(p,url/'index.html');p.evaluate("document.fonts.ready");p.wait_for_timeout(170)
 return p
def download(p,sel):
 with p.expect_download() as e: p.click(sel)
 return e.value.path().read_bytes()
def finish(p):
 assert not p.errors,p.errors
 p.close()
def actions(b,url):
 print('Checking pointer, keyboard, list view, zoom and exports',flush=True)
 p=new(b,url)
 def tap(k):p.click(f'[data-node="{k}"] .factorDisc')
 assert p.locator('.factor').count()==51
 p.click('[data-depth="1"]');assert p.locator('.factor').count()==6
 p.click('[data-depth="2"]');assert p.locator('.factor').count()==21
 p.keyboard.press('3');assert p.locator('.factor').count()==51
 p.hover('[data-node="A2b"] .factorDisc')
 assert p.is_visible('#tip') and 'Grid delays' in p.inner_text('#tip')
 tap('A2b')
 assert p.inner_text('.details h2')=='Grid delays'
 assert p.locator('.chain').count()==2
 p.click('.isolate')
 assert p.locator('.factor.off').count()==45
 assert p.locator('.edge:not(.off)').count()==6
 p.click('.statline button')
 assert p.locator('.edge:not(.off)').count()==66
 p.click('.chain:first-of-type button:nth-child(2)' if p.locator('.chain:first-of-type').count() else '.chain button:nth-child(2)')
 assert p.inner_text('.details h2')=='Gas backup'
 p.keyboard.press('Escape')
 assert p.is_visible('.overview')
 p.focus('[data-node="B"]');p.keyboard.press('Enter')
 assert p.inner_text('.details h2')=='Industry'
 p.click('.back')
 p.click('[aria-label="Zoom in"]');assert p.inner_text('#scaleBtn')=='123%'
 pos=p.locator('#mapView').bounding_box();x,y=pos['x']+40,pos['y']+100
 p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+50,y+25,steps=6);p.mouse.up()
 assert p.evaluate('view.x===50&&view.y===25')
 p.click('.fit');assert p.inner_text('#scaleBtn')=='100%'
 p.click('.fullMap');assert not p.is_visible('.rail')
 p.click('.fullMap')
 p.click('.swapView');assert p.locator('.tableRow').count()==50
 p.locator('.tableRow',has_text='Grid delays').click()
 assert p.inner_text('.details h2')=='Grid delays'
 p.click('.swapView');p.click('.back')
 p.click('.railEnd button:last-child');assert not p.is_visible('.rail')
 p.click('.reopen')
 p.keyboard.press('/');p.keyboard.type('water insecurity');p.keyboard.press('Enter')
 assert p.inner_text('.overview h2')=='Water insecurity'
 p.focus('.chart');p.keyboard.press('Home');assert '2000' in p.inner_text('#chartTip')
 p.keyboard.press('End');assert '2024' in p.inner_text('#chartTip')
 p.click('.measure button');assert 'worldbank.org' in p.locator('dialog a').get_attribute('href')
 p.keyboard.press('Escape')
 p.click('.export')
 csvdata=download(p,'dialog button:has-text("All dependencies")')
 assert len(list(csv.reader(io.StringIO(csvdata.decode()))))==65
 svg=download(p,'dialog button:has-text("Dependency map")')
 ET.fromstring(svg)
 p.click('.export')
 text=download(p,'dialog button:has-text("Analysis and conclusion")').decode()
 assert 'Conclusion' in text and 'Local knowledge check' in text
 finish(p)
def reports(b,url):
 print('Checking each report and closing recommendation',flush=True)
 p=new(b,url,reduced=True)
 for j,c in enumerate(load_cases()):
  p.click(f'.rail .caseChoice[data-index="{j}"]')
  assert p.inner_text('.overview h2')==c['title']
  p.click('.caseActions .primary')
  for l in range(LENSES):
   assert p.locator('.answerRow').count()==3
   assert p.locator('.answerRow p').first.inner_text()==c['answers'][3*l]
   p.click('.reportFoot .primary')
  assert p.inner_text('.endHero h1')==c['summary'][0]
  assert 'conclusion' in p.url
  p.click('.reportFoot .primary')
  text=download(p,'dialog button:has-text("Analysis and conclusion")').decode()
  assert c['summary'][0] in text and text.rindex('Conclusion')>text.index(c['answers'][-1])
  assert c['url'] in text
  p.click('.toAtlas')
  p.click('.summaryLink');assert p.inner_text('.verdict')==c['summary'][1]
  p.click('.toAtlas')
  print(j+1,c['title'],'OK',flush=True)
 finish(p)
def editing(b,url):
 print('Checking editing, storage, reloading, case changes, old example and deletion',flush=True)
 p=new(b,url,reduced=True)
 p.click('.new');p.fill('input[name="problem"]','Strained bus routes <Transit>');p.fill('textarea[name="context"]','Local trips');p.click('#problemForm button')
 for lens in p.evaluate('lensKeys'):
  for q in range(3):p.locator('.answerRow textarea').nth(q).fill(f'{lens} response {q}')
  if lens=='tacit':assert not p.is_checked('#confirmLocal')
  p.click('.reportFoot .primary')
 assert 'Check the local' in p.inner_text('.endHero h1')
 for note in ['minority response 0','minority response 2','leverage response 2']:assert note in p.inner_text('.decision'),note
 p.click('.verifyNote');p.check('#confirmLocal')
 p.click('.reportRail .lensItem:last-child')
 assert 'Start with one' in p.inner_text('.endHero h1')
 p.fill('.personal textarea','My decision. <b>One</b>');p.reload()
 assert p.input_value('.personal textarea')=='My decision. <b>One</b>'
 p.click('.toAtlas');p.click('.caseActions .primary');p.click('.answers .link');p.locator('.answerRow textarea').first.fill('Independent observation.')
 p.reload();assert p.locator('.answerRow p').first.inner_text()=='Independent observation.'
 p.click('#header nav button:last-child')
 p.click('dialog button:has-text("Worked example")');p.click('.reportRail .lensItem:last-child')
 assert 'drainage' in p.inner_text('.endHero h1')
 p.click('#header nav button:last-child')
 p.locator('dialog button[aria-label="Remove from this browser"]').last.click()
 p.click('dialog button:has-text("Remove")')
 assert p.locator('dialog .bookRow').count()==2
 p.keyboard.press('Escape')
 finish(p)
def mobile(b,url):
 print('Checking touch and mobile navigation',flush=True)
 p=new(b,url,w=390,h=844,touch=True)
 p.tap('.switcher');p.tap('dialog .caseChoice[data-index="2"]')
 assert p.inner_text('.overview h2')=='Food insecurity'
 p.tap('.factor[data-node="A1a"] .factorDisc');p.wait_for_timeout(680)
 assert p.inner_text('.details h2')=='Heat waves'
 p.tap('.isolate');p.tap('.back');p.tap('.caseActions .primary')
 p.tap('.mobileStep .secondary');p.tap('dialog .lensItem:last-child')
 assert p.inner_text('.endHero h1')==load_cases()[2]['summary'][0]
 p.tap('.mobileStep .link')
 assert not p.evaluate('document.documentElement.scrollWidth>innerWidth')
 finish(p)
if __name__=='__main__':
 with sync_playwright() as pw,offline_document(OUTPUT) as url:
  b=launch(pw)
  todo=[actions,reports,editing,mobile]
  if len(sys.argv)>1:todo=[globals()[x] for x in sys.argv[1:]]
  for test in todo:test(b,url)
  print('All checks passed')
