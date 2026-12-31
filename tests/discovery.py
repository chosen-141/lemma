"""Local-only tests for the project picker, short exercises and notebook."""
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
    assert L(".picks .card").count()==4
    assert page.evaluate("guides.length===12 && prompts.length===48")
    assert page.evaluate("prompts.every(p=>insights[p.id]?.length===5)")
    assert page.evaluate("projectList().every(p=>projectName(p)===p.title)")
    assert page.evaluate("briefs.length===80 && new Set(projectList().map(p=>p.id)).size===140 && fields.every((_,f)=>projectList().filter(p=>p.f===f).length===35)")
    assert page.evaluate("briefs.every(p=>markdownBrief(p).includes(p.url)&&markdownBrief(p).includes(p.output.slice(1)))")
    L('[data-act=match]').click()
    L("#matchField").select_option("3")
    L("#matchMode").select_option("Guided project")
    L("#shuffle").click()
    assert "Astronomy" in L("#matchPick").inner_text()
    L("#matchPick .solid").click()
    L(".optionalCheck summary").wait_for()
    for slug in page.evaluate("prompts.map(p=>p.id)"):
        page.evaluate('s=>location.hash="project/"+s',slug)
        page.wait_for_function('s=>document.querySelector(".projectHead h1")?.textContent===find(s).title',arg=slug)
        assert "field-" in L(".projectHead .plate").evaluate("e=>getComputedStyle(e,'::before').backgroundImage")
        L(".optionalCheck summary").click()
        L('[data-guess=false]').click()
        assert "The answer is" in L("#why").inner_text()
        L('[data-guess=true]').click()
        assert L("#why").inner_text().startswith("Correct.")
    go("projects")
    L("#scope").select_option("Guided project")
    assert L(".entry").count()==48
    L('[data-layout=list]').click()
    assert L(".listView .entry").count()==48
    L(".listView .entry").first.click()
    L(".projectHead .solid").click()
    L("#planNote").click()
    assert "## Observations" in L("#quickNote").input_value()
    L("#quickNote").fill("A private test")
    L("[data-task]").first.select_option("Done")
    assert "1 of 3" in L("#taskProgress").inner_text()
    page.reload()
    page.wait_for_function("!busy && loaded")
    assert page.evaluate("!!club.me")
    assert L("#quickNote").input_value()=="A private test"
    L("#toDraft").click()
    assert L("textarea[name=body]").input_value()=="A private test"
    L("#articlePlan").click()
    assert "## Evidence" in L("textarea[name=body]").input_value()
    go("library")
    assert L(".publication").count()==12
    for width in [320,390,801,820,945,1024,1280]:
        page.set_viewport_size(dict(width=width,height=900))
        for route in ["home","projects","project/moon","project/moon/tasks","library","notebook"]:
            go(route)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,route)
            assert page.evaluate("""()=>{const children=[...document.querySelector('.bar').children].filter(n=>n.offsetWidth);return children.every((el,i)=>!i||el.getBoundingClientRect().left>=children[i-1].getBoundingClientRect().right-1)}"""),width
    assert not errors, errors
    browser.close()
    print("Passed all guided checks, project picker, list, task, local note, editor, guide and navigation tests.")

