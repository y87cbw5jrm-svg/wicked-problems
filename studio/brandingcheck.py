"""Test visible and accessible naming, downloads and fit across the breakpoints."""
from verify import sync_playwright,offline_document,launch,new,finish,OUTPUT

with sync_playwright() as pw, offline_document(OUTPUT) as folder:
    browser=launch(pw)
    page=new(browser,folder,reduced=True)
    windows=[320,355,356,357,360,375,380,381,390,400,430,450,451,480,600,760,761,768,820,858,859,940,1024,1090,1091,1100,1280,1440,1600,1920]
    for action in ['atlas(0)','openCase(1,0)','goStep(lensAt.end)']:
        page.evaluate(action)
        assert page.title().endswith(' · Wicked Problems'),page.title()
        assert page.locator('#header .brand').inner_text()=='Wicked Problems'
        assert page.locator('#header .brand').get_attribute('aria-label')=='Wicked Problems home'
        for width in windows:
            page.set_viewport_size(dict(width=width,height=820))
            result=page.evaluate("""()=>{
              const header=document.querySelector('#header')
              const boxes=[...header.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).filter(r=>r.width)
              return {
                overflow:header.scrollWidth>innerWidth || boxes.at(-1).right>innerWidth,
                overlap:boxes.some((b,i)=>i>0 && boxes[i-1].right>b.left),
                wrapped:boxes.some(b=>b.bottom>header.getBoundingClientRect().bottom+1 || b.top<0),
                clipped:[...header.querySelectorAll('button')].some(b=>b.scrollWidth>b.clientWidth+1)
              }
            }""")
            assert not any(result.values()),(action,width,result)
    page.set_viewport_size(dict(width=390,height=844))
    page.get_by_role('button',name='Wicked Problems home').click()
    page.get_by_role('button',name='Navigation',exact=True).click()
    assert 'Wicked Problems' in page.inner_text('dialog')
    page.keyboard.press('Escape')
    page.get_by_role('button',name='Export',exact=True).click()
    assert page.locator('dialog a[download]').evaluate_all('(links)=>links.map(a=>a.getAttribute("href"))')==['Wicked-Problems-field-guide.pdf','Wicked-Problems.zip']
    page.keyboard.press('Escape')
    page.get_by_role('button',name='New analysis',exact=True).click()
    assert 'New analysis' in page.inner_text('dialog')
    finish(page)
    print(f'Brand, titles, mobile navigation, actions, downloads and header fit at {len(windows)} widths verified.')
