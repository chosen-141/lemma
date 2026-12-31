"""Exercise the centered home layout, navigation and animation preferences."""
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
    def check_center(width):
        page.set_viewport_size({"width":width,"height":860})
        page.evaluate('document.fonts.ready')
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),width
        for sel in [".front h1",".front p",".front .actions",".featureImage"]:
            box=L(sel).bounding_box()
            assert abs(box["x"]+box["width"]/2-width/2)<1,(sel,box)
        assert L(".front h1").evaluate("e=>getComputedStyle(e).textAlign==='center'")
        assert L(".featureImage").bounding_box()["y"]>L(".welcome").bounding_box()["y"]+L(".welcome").bounding_box()["height"]
        assert L(".front .actions").bounding_box()["height"]<65,width
    for width in (320,360,390,430,570,600,760,768,801,980,1210,1440,1920):
        check_center(width)
    check_center(1360)
    assert L('.featureImage').evaluate("e=>!e.getAnimations({subtree:true}).length")
    page.screenshot(path="/tmp/check-all.jpg",quality=88,full_page=True)
    L('.featureImage').press('ArrowLeft')
    assert L('.featureImage').get_attribute("href")=="#field/astronomy"
    L('.featureImage').press('ArrowRight')
    assert L('.featureImage img').count()==1
    L('.sceneTabs button').nth(2).click()
    assert L('.featureImage').get_attribute("href")=="#field/cs"
    L('.sceneTabs [aria-pressed=true]').press('Home')
    assert L('.featureImage img').count()==1
    for i in [2,1,0]:
        L('[data-step-view]').nth(i).click()
        assert L('#stepExample a').get_attribute('href')==['#project/order','#project/order/tasks','#project/order/discussion'][i]
    L('[data-step-view]').nth(1).click()
    L('#stepExample a').click()
    L('.workItem.currentStep').wait_for()
    L('[data-task]').first.select_option('Done')
    L('[data-desk=nextStep]').click()
    assert L('[data-task]').nth(1).evaluate("e=>e===document.activeElement")
    for task in L('[data-task]').all():
        task.select_option("Done")
    assert L('.planCheck.finished').count() and L('[data-desk=nextStep]').is_hidden()
    page.emulate_media(reduced_motion='no-preference')
    go('home')
    L('.featureImage img').wait_for()
    assert L('.featureImage').evaluate("e=>e.getAnimations({subtree:true}).length>0")
    for i in range(4):
        L('[data-desk=photo]').last.click()
    page.wait_for_function("document.querySelectorAll('.scene').length===1")
    assert L('.featureImage').get_attribute('href')=='#field/astronomy'
    page.screenshot(path='/tmp/check-normal.jpg',quality=86)
    L('#toolToggle').click()
    L('#motionToggle').click()
    page.reload()
    page.wait_for_function("!busy && loaded")
    assert page.evaluate("document.documentElement.classList.contains('still')")
    assert L('.featureImage').evaluate("e=>!e.getAnimations({subtree:true}).length")
    L('#toolToggle').click()
    L('#motionToggle').click()
    assert page.evaluate("!document.documentElement.classList.contains('still')")
    L('[data-act=match]').click()
    L('#matchField').select_option('3')
    L('#matchMode').select_option('Guided project')
    L('#allMatches').click()
    L('#results .card').first.wait_for()
    assert L('#results .card').count()==12
    L('.search input').fill('DefinitelyMissing123')
    L('.noResults button').first.click()
    assert L('#results .card').count()==140
    assert not errors, errors
    print("Centering, motion preferences, carousel, example links, task navigation and completion passed.")
    browser.close()
