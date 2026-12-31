"""Run with Chromium and Python Playwright. Uses no public writes."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

base = (Path(__file__).resolve().parents[1] / 'index.html').as_uri()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), args=['--no-sandbox'])
    page = browser.new_page(reduced_motion='no-preference', viewport={"width":1280, "height":900})
    page.set_default_timeout(4500)
    page.route('https://api.github.com/**', lambda r: r.fulfill(json=[]))
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base)
    L = page.locator
    page.wait_for_function('!busy')
    assert L('.front').is_visible() and page.evaluate('getComputedStyle(document.body).backgroundColor') == 'rgb(255, 255, 255)'
    L('#toolToggle').click()
    L('#lookup').click()
    L('#finder').fill('competitions')
    L('#finder').press('ArrowDown')
    assert L('#matches [data-picked]').inner_text() == 'Competitions'
    page.keyboard.press('Escape')
    L('dialog').wait_for(state='hidden')
    L('.picks .card').first.click()
    L('.briefLayout').wait_for()
    page.wait_for_function("!moving")
    assert L('.projectTabs a').count()==4
    with page.expect_download() as download:
        L('[data-act^="brief:"]').click()
    text=download.value.path().read_text()
    assert "Square peg problem" in text and "SquareInscribing.html" in text
    page.go_back()
    L('.front').wait_for()
    page.wait_for_function("!moving")
    assert L('.picks .card').first.evaluate('a=>a===document.activeElement')
    L('.picks a[href="#project/a-radius-valley"]').click()
    L('.projectHead .solid').click()
    L('.workItem').first.wait_for()
    assert "Kepler" in L('.taskBoard').inner_text()
    page.evaluate("location.hash='project/transit/lab'")
    L('.pinControl').click()
    L('.scrubber').first.press('ArrowRight')
    assert '10 → 10.1' in L('.baseline').inner_text(), L('.baseline').inner_text()
    L('#restoreInputs').click()
    assert L('#lab input[name=item0]').input_value() == '10'
    L('.pinControl').click()
    assert not L('.baseline').count()
    page.emulate_media(reduced_motion="reduce")
    for slug in page.evaluate('collectionOrder'):
        page.evaluate('id=>location.hash="project/"+id+"/lab"',slug)
        page.wait_for_function('id=>location.hash.endsWith(id+"/lab")&&labReport.root===id',arg=slug)
        L('[data-example="0"]').click()
        L('.pinControl').click()
        L('[data-example="1"]').click()
        L('#restoreInputs').click()
        assert L('.baseline').is_visible()
        L('.pinControl').click()
    page.set_viewport_size({"width":390,"height":860})
    L('.projectTabs a').first.click()
    L('.briefLayout a[href$="/results"]').click()
    L('[data-act^="result:"]').wait_for()
    assert L('.projectTabs a').last.evaluate('a=>a.getBoundingClientRect().right<=innerWidth')
    page.emulate_media(reduced_motion='reduce')
    L('header .brand').click()
    L('.front').wait_for()
    assert page.evaluate("getComputedStyle(document.querySelector('.front img')).animationName==='none'")
    assert not errors, errors
    print('Research briefs, keyboard, transitions, chart reader, all project comparisons and mobile tabs passed')

