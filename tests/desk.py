"""Local browser checks for the research desk and published content interfaces."""
import os
from urllib.parse import urlsplit
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), args=["--no-sandbox"])
    page = browser.new_page(reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(6000)
    page.route("https://lemma.test/**",lambda r:r.fulfill(path=str(root/(urlsplit(r.request.url).path.lstrip("/") or "index.html"))))
    page.route("https://api.github.com/**", lambda r:r.fulfill(json=[]))
    page.route("**/api/community*",lambda r:r.fulfill(json=dict(works=[],people=[],marks=[],me=dict(handle="author",bio=""),signed=True)))
    page.goto("https://lemma.test/")
    page.wait_for_function("!busy && loaded")
    assert page.evaluate("!!club.me")
    L=page.locator
    def go(route):
        page.evaluate("r=>location.hash=r",route)
        page.wait_for_function("r=>page===r.split('/')[0]",arg=route)
    assert page.evaluate("prompts.every(p=>p.url.startsWith('https:') && p.source && p.tip && p.output && markdownBrief(p).includes(p.tip))")
    assert page.evaluate("projectList().every(p=>p.url&&p.start&&qualityCheck(p))")
    def snap(name,width=1360):
        page.set_viewport_size(dict(width=width,height=970))
        page.wait_for_timeout(130)
        page.screenshot(path='/tmp/check-'+name+'.jpg',quality=86)
    snap('home')
    snap('small',390)
    L('[data-desk=photo]').last.click()
    assert L('.featureImage').get_attribute("href")=="#field/math"
    L('[data-desk=picks]').last.click()
    assert all("Astronomy" in l.inner_text() for l in L('.picks .card').all())
    L('[data-desk=more]').click()
    L('[data-desk=preview]').first.click()
    L('dialog .saveMini').click()
    assert L('.picks .saveMini').first.get_attribute("aria-pressed")=='true'
    L('dialog .solid').click()
    L('.projectHead').wait_for()
    go('projects')
    snap('projects')
    L(".search input").fill("order answer")
    L('[data-desk=preview][data-value="order"]').click()
    L('dialog a[href="#project/order/tasks"]').click()
    L(".stepEntry summary").first.click()
    L("[data-step-note]").first.fill("<b>an order check</b>")
    L("[data-task]").first.select_option("Done")
    snap('plan')
    snap('step',360)
    with page.expect_download() as d:
        L('[data-desk=download]').click()
    assert 'an order check' in d.value.path().read_text()
    page.reload()
    page.wait_for_function("!busy && loaded")
    assert L("[data-step-note]").first.input_value()=="<b>an order check</b>"
    go('notebook')
    L('.comparison summary').click()
    assert L('.comparison select').count()==2
    assert L('.compareBody a').count()==4
    L('.comparison summary').click()
    L('#bookQuery').fill("check order")
    assert L('.bookRow').count()==1 and not L('.bookRow b').count()
    L('[data-desk=book][data-value=notes]').click()
    snap('notebook')
    go('library/Guide')
    L('.guideSave').first.click()
    L('[href="#library/saved"]').click()
    page.wait_for_function("document.querySelectorAll('.publication').length===1")
    L('.pubHeadline').click()
    L('#citation').click()
    with page.expect_download() as d:
        L('#bib').click()
    assert '@misc{lemma-' in d.value.path().read_text()
    page.keyboard.press('Escape')
    go('discuss')
    L('[data-desk=forum]').last.click()
    L('.starter').first.click()
    L('#writingRef summary').click()
    L('#writingRef button').click()
    L('textarea[name=body]').press('Control+b')
    L('[data-insert=list]').click()
    assert L('.paperTitle').evaluate('e=>e.scrollHeight<=e.clientHeight+1')
    L('#preview').click()
    assert L('#paperPreview li strong').count() and "https://" in L("#paperPreview").inner_text()
    snap('editor')
    page.reload()
    L("#compose").wait_for()
    assert "https://" in L("textarea[name=body]").input_value()
    assert page.evaluate('Object.keys(manuscripts()).length')==1
    for w in [320,390,768,1100]:
        page.set_viewport_size(dict(width=w,height=840))
        for route in ["home","notebook","discuss","projects","project/order/tasks","library","write/order/Article"]:
            go(route)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(w,route)
    assert not errors,errors
    print("Project previews, 48 guided sources, notes, exports, reading list, forum, editor and layouts passed")
    browser.close()
