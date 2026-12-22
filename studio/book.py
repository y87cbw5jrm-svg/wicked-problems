from verify import *
import fitz
# A map, a flow, an indicator, the research, one page per lens, the alternatives and a conclusion.
CASE_PAGES=LENSES+6
PAGES=2+10*CASE_PAGES
def make_pdf(b,url):
 p=new(b,url,reduced=True)
 p.emulate_media(media='print')
 p.evaluate('document.body.append(makeBook())')
 p.evaluate('document.fonts.ready')
 metrics=p.evaluate("""()=>$$('.book .leaf').map((el,i)=>[i+1,el.className,el.getBoundingClientRect().height,$('.bottomLine',el)?.getBoundingClientRect().top-$('.leafBody',el)?.getBoundingClientRect().bottom])""")
 print('Oversized pages', [x[:3] for x in metrics if x[2]>1122][:20],flush=True)
 (RESULTS / 'bookmetrics.json').write_text(json.dumps(metrics))
 print('Smallest gaps',sorted(metrics[1:],key=lambda x:x[3])[:8])
 path=OUTPUT/'Wicked-Problems-field-guide.pdf'
 data=p.pdf(prefer_css_page_size=True,print_background=True,tagged=True,outline=True)
 doc=fitz.open(stream=data,filetype='pdf')
 print('Length',len(doc),'pages')
 for idx in range(2+CASE_PAGES):
  doc[idx].get_pixmap(matrix=fitz.Matrix(.94,.94)).save(str(RESULTS / f'page{idx}.png'))
 if len(doc)==PAGES:
  cases=load_cases()
  toc=[[1,'Wicked Problems',1],[1,'Explore the cases',2]]
  for n,c in enumerate(cases):
   start=3+CASE_PAGES*n
   toc.append([1,c['title'],start])
   for j,title in enumerate(['Dependency map','Dependency flow','Indicator and guided path','Research and limits']+p.evaluate('lenses.map(l=>l[1])')+['Compare explanations','Conclusion']): toc.append([2,title,start+j])
  doc.set_toc(toc)
  doc.set_metadata({'title':'Wicked Problems · Ten global case studies','author':'Wicked Problems','subject':'Dependency maps, nine analytical lenses and conclusions'})
  doc.save(str(path),deflate=True,garbage=4)
 else:
  (RESULTS / 'draft.pdf').write_bytes(data)
  raise ValueError(f'Expected {PAGES} pages, got {len(doc)}. Inspect test-results/draft.pdf.')
 finish(p)
if __name__=='__main__':
 with sync_playwright() as pw,offline_document(OUTPUT) as url:make_pdf(launch(pw),url)
