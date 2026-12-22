"""Rebuild, validate and package the standalone atlas, guide, and case files."""
import csv
import hashlib
import io
import json
import re
import shutil
import sys
import tempfile
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

import fitz
from playwright.sync_api import sync_playwright
from build import ROOT,OUTPUT,HERE,load_cases,bundle
from book import make_pdf,CASE_PAGES,PAGES
from verify import offline_document,artifact,launch,new,finish,LENSES

README='''Wicked Problems

Open Wicked-Problems.html in a modern browser. All ten maps, charts and case analyses are included in the file. Only links to the original data sites need a network connection.

Choose a problem and select Levels 1, 2 or 3. Read the diagram from an outer pressure toward the center. Select a factor to explore its connections, isolate the paths or record local evidence. Trace a path walks you through an example. Switch to Flow beside Levels to compare route counts or List to read every label.

Use / to search, 1, 2 and 3 to switch levels, and Escape to clear a selection. Use the zoom buttons or drag the canvas. You can also use Tab and Enter to inspect a node.

Explore analysis walks through nine lenses. Select bubbles or streams to inspect an explanation. In Minority Rule, change the example share of people who won’t bend, then compare them spread out and kept together. In Strategic Leverage, change the example upfront cost, new annual cost and old spending that must continue. The model uses a ten-year horizon without discounting.

Open Studies or a numbered reference for the setting, findings and limits of each study. The cited papers include trials, reviews, observational studies and modeling. Study numbers restart for each case. The results chart in each list comes from the cited research.

View conclusion opens the recommendation. Select an assumed finding or Compare all to see when each action would be justified. Read When several causes fit before treating a single constraint as decisive. These scenarios do not verify a cause locally. To investigate your own problem, choose New analysis and use Map dependencies to add paths.

Work is saved locally when your browser allows it. Storage belongs to the browser and location where you opened the app. Use Export to keep a separate copy of your work. The original cases and their recommendations are starting points for investigation. The relationships on the maps are proposed mechanisms, not measured effects or predictions.

Wicked-Problems-field-guide.pdf includes all ten cases, with linked research, competing explanations and conclusions. The Case studies folder contains the full text, indicator data, dependency tables, study notes and the three conditional decisions per case.

Fonts are DM Sans and Manrope. Icons come from Lucide. License notices are included in the HTML file. The chart sources and limits are provided beside the indicators in the app, in the guide, and in the case files.
'''
def csv_bytes(rows):
    out=io.StringIO()
    csv.writer(out).writerows(rows)
    return out.getvalue().encode('utf-8-sig')

def check_pdf(path,cases):
    pdf=fitz.open(path)
    assert len(pdf)==PAGES
    assert {x.get('page') for x in pdf[1].get_links()}=={2+CASE_PAGES*j for j in range(10)}
    assert len(pdf.get_toc())==2+10*(CASE_PAGES+1)
    for j,c in enumerate(cases):
        pages=[pdf[2+CASE_PAGES*j+i] for i in range(CASE_PAGES)]
        assert any(row.get('uri')==c['url'] for row in pages[2].get_links())
        for ref in c['sources']:
            assert any(row.get('uri')=='https://doi.org/'+ref['doi'] for row in pages[3].get_links()), ref['title']
        assert all(' '.join(t['label'].split()) in ' '.join(pages[-2].get_text().split()) for t in c['options'])
        text=' '.join(pages[-1].get_text().split())
        assert 'CONCLUSION' in text.replace(' ','') and 'Local knowledge check' in text
        assert ' '.join(c['summary'][0].split()) in text
        for p in pages:
            t=p.get_text()
            assert len(t)>540 and 'undefined' not in t and 'NaN' not in t
            assert 'Wicked Problems' in t
        for p in pages[4:4+LENSES]:assert p.get_text().count('?')>=3
    pdf.close()

def main():
    bundle()
    cases=load_cases()
    pdf=OUTPUT/'Wicked-Problems-field-guide.pdf'
    shared=ROOT/'shared'
    shared.mkdir(exist_ok=True)
    with sync_playwright() as pw,offline_document(OUTPUT) as url:
        browser=launch(pw)
        make_pdf(browser,url)
        check_pdf(pdf,cases)
        page=new(browser,url)
        page.wait_for_timeout(270)
        page.screenshot(path=str(shared/'Wicked-Problems-preview.png'))
        texts=page.evaluate('cases.map((c,i)=>txtReport(newCase(i)))')
        assert len(texts)==len(cases)
        finish(page)
        with tempfile.TemporaryDirectory() as temp:
            path=Path(temp)/'Wicked-Problems.zip'
            with ZipFile(path,'w',ZIP_DEFLATED,compresslevel=9) as z:
                z.write(OUTPUT/'index.html','Wicked-Problems.html')
                z.write(pdf,pdf.name)
                z.writestr('Read me.txt',README)
                for i,(c,t) in enumerate(zip(cases,texts)):
                    assert t.index('Conclusion')>t.index(c['answers'][-1])
                    assert c['summary'][0] in t and c['summary'][-1] in t
                    assert 'undefined' not in t
                    prefix=f"Case studies/{i+1:02d} {c['title']}/"
                    z.writestr(prefix+c['title']+'.txt',t)
                    graph=c['network']
                    deps=[['Level','Factor','Influences','Possible mechanism']]+[[len(x),graph['nodes'][x][0],c['title'] if y=='root' else graph['nodes'][y][0],s] for x,y,s in graph['links']]
                    z.writestr(prefix+'Dependencies.csv',csv_bytes(deps))
                    z.writestr(prefix+'Indicator.csv',csv_bytes([['Year',c['metric']+' ('+c['unit']+')','Source']]+[[year,v,c['url']] for year,v in c['series']]))
                    refs=[['Reference','Authors','Year','Title','Published in','Design and scope','Finding','Limit','DOI link','Related summary']]
                    for j,r in enumerate(c['sources']):
                        refs.append([j+1,r['authors'],r['year'],r['title'],r['journal'],r['design'],r['finding'],r['caveat'],'https://doi.org/'+r['doi'],r.get('companion','')])
                        assert r['finding'] in t and r['caveat'] in t and r['doi'] in t
                    z.writestr(prefix+'Research.csv',csv_bytes(refs))
                    options=[['Condition','What to look for','Conditional decision','Reason','First test','When to reconsider','Related level 3 factor','If several causes fit']]
                    for j,o in enumerate(c['options']):
                        options.append([o[k] for k in ('label','observed','title','why','test','reverse')]+[graph['nodes'][c['system']['keys'][j]][0],c['system']['overlap']])
                        assert o['why'] in t and o['test'] in t and o['reverse'] in t
                    z.writestr(prefix+'Alternative explanations.csv',csv_bytes(options))
            extracted=Path(temp)/'extract'
            with ZipFile(path) as z:
                assert len(z.namelist())==53
                assert z.testzip() is None
                z.extractall(extracted)
            assert (extracted/'Wicked-Problems.html').read_bytes()==(OUTPUT/'index.html').read_bytes()
            # Open the extracted file directly from the ZIP contents. Verify its first visit works without any external requests.
            with offline_document(extracted) as offline:
                p=browser.new_page(viewport={'width':1366,'height':768})
                requests=[]
                p.on('request',lambda r:requests.append(r.url))
                stub=artifact(p,offline/'Wicked-Problems.html')
                p.wait_for_timeout(350)
                assert p.locator('.factor').count()==51
                p.click('.tourButton')
                for i in range(3):p.click('#walkNext')
                assert p.locator('.endHero h1').inner_text()==cases[0]['summary'][0]
                assert all(x==stub for x in requests),requests
                p.close()
            shutil.copyfile(path,OUTPUT/path.name)
    for name in ['Wicked-Problems.zip',pdf.name]:
        shutil.copyfile(OUTPUT/name,shared/name)
    shutil.copyfile(OUTPUT/'index.html',shared/'Wicked-Problems.html')
    print('Verified guide, offline app, all 10 reports and 40 CSV tables.')
if __name__=='__main__':main()
