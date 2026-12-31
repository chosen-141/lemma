"""Public reads use fixtures. No issue is ever created by these tests."""
import json
import os
import subprocess
import urllib.parse as url
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
server = subprocess.Popen(["node", str(root / "lemma-mcp.cjs")], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)


def request(method, **params):
    server.stdin.write(json.dumps(dict(jsonrpc="2.0", id=1, method=method, params=params)) + "\n")
    server.stdin.flush()
    return json.loads(server.stdout.readline())["result"]


def call(name, **args):
    data = request("tools/call", name=name, arguments=args)
    assert not data.get("isError"), (name, args, data)
    return json.loads(data["content"][0]["text"])


assert request("initialize", protocolVersion="2025-06-18")["protocolVersion"] == "2025-06-18"
assert len(request("tools/list")["tools"]) == 5
projects = call("list_projects")
assert len(projects) == 140 and sum(p["interactive"] for p in projects)==12
for project in projects:
    slug = project["id"]
    assert len(call("project_brief", project=slug)["tasks"]) == 3
    if project["interactive"]:
        assert call("run_experiment", project=slug)["result"]
    else:
        assert request("tools/call", name="run_experiment", arguments=dict(project=slug))["isError"]
assert call("score_entry", project="sums", answer="1,2,4,8,16,32")["score"] == 32
assert request("tools/call", name="score_entry", arguments=dict(project="sums", answer="1,1"))["isError"]
assert call("draft_note", project="sums", title="Check", body="Verify")["body"].startswith("Verify")
server.stdin.close()
assert server.wait(5) == 0
print("All five MCP tools passed")


def issue(n, kind, author="alex", **metadata):
    body = "<!-- lemma-v1 " + json.dumps(dict(kind=kind, f=0, **metadata)) + " -->\nA note <script>"
    return dict(number=n, title="[Lemma] Test " + str(n), body=body, labels=[], comments=1,
                user={"login": author}, created_at="2026-12-31", state="open")


fixtures = [issue(1, "Thread"), issue(2, "Member", root="sums"), issue(3, "Task", root="sums"),
            issue(4, "Entry", root="sums", answer="1,2,4,8,16,32"),
            issue(5, "Entry", "sam", root="sums", answer="1,2,3,4,5,6"),
            issue(6, "Entry", root="sums", answer="1,2,4,8,16,33"),
            issue(7, "Result", root="sums"), issue(8, "Project"), issue(9, "Project")]
fixtures[-1]["state"] = "closed"
replies = [dict(body="Follow-up <b>literally</b>", user={"login": "alex"}, created_at="2026-12-31")]

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), args=["--no-sandbox"])
    t = browser.new_page(reduced_motion="reduce")
    errors = []
    t.on("pageerror", lambda e: errors.append(str(e)))
    t.set_default_timeout(3500)
    t.route("https://api.github.com/**", lambda r: r.fulfill(json=replies if "/comments?" in r.request.url else fixtures))
    t.goto((root / "index.html").as_uri())
    L = t.locator

    def goto(route):
        t.evaluate("s=>location.hash=s", route)
        t.wait_for_timeout(45)
        assert t.evaluate("page") == route.split("/")[0], (route, errors)

    def act(button):
        L('[data-act="'+button+'"]').first.click()

    def share():
        L('[data-act^="publish:"]').first.click()
        link = L("dialog a").get_attribute("href")
        assert link.startswith("https://github.com/chosen-141/lemma/issues/new?")
        act("close")
        return url.parse_qs(url.urlsplit(link).query)["body"][0]

    t.wait_for_function("!busy")
    L("#toolToggle").click()
    act("mode")
    t.reload()
    t.wait_for_function("!busy")
    assert L("body.night").count()
    L("#toolToggle").click()
    act("mode")
    t.keyboard.press("Control+k")
    L("#finder").fill("exoplanet detection")
    L("#finder").press("Enter")
    L('[data-act="star:transit"]').wait_for()
    act("star:transit")
    goto("projects")
    L("#scope").select_option("starred")
    assert L(".entry").count() == 1
    L("#scope").select_option("Community")
    assert L(".entry").count() == 1
    L("#scope").select_option("all")
    L("#sort").select_option("popular")
    assert L(".entry").count() == 141
    goto("project/sums/tasks")
    assert L(".workItem").count() == 4
    act("addTask:sums")
    L("#personal input").fill("Check a small example")
    L("#personal button").click()
    L("[data-task]").last.select_option(label="Done")
    fixtures.append(issue(10, "Task", root="sums"))
    t.reload()
    t.wait_for_function("!busy")
    assert L(".workItem").count() == 6
    assert L("[data-task]").last.input_value() == "Done"
    goto("notebook")
    assert "Done · Check a small example" in L("main").inner_text()
    for kind, tab, button in [("Member", "team", "introduce"), ("Task", "tasks", "plan"), ("Result", "results", "result")]:
        goto("project/sums/" + tab)
        act(button + ":sums")
        L("dialog input").fill("Checking")
        L("dialog textarea").fill("A private note")
        L("dialog form button").click()
        t.wait_for_function("page==='notebook'")
        assert '"kind":"'+kind+'"' in share()
    goto("discuss/Thread")
    assert L(".post").count() == 1
    L('.post a[href="#thread/i1"]').click()
    assert "literally" in L("#replies article").inner_text()
    assert not L("#replies b").count()
    goto("people")
    assert L(".person").count() == 1
    goto("contest/sums")
    assert L(".ranking").count() == 1 and "Score 32" in L(".ranking").inner_text()
    L("#attempt button").first.click()
    assert "Score 32" in L("#scored").inner_text()
    L("#scored button").click()
    assert '"kind":"Entry"' in url.unquote_plus(L("dialog a").get_attribute("href"))
    act("close")
    L("#attempt input").fill("1,2,3,4,5,6")
    L("#attempt button").first.click()
    assert "same sum" in L("#scored").inner_text()
    goto("contest/sorting")
    L("#attempt button").first.click()
    assert "Score" in L("#scored").inner_text()
    goto("watch")
    act("nextTerm")
    assert L("#trace strong").inner_text() == "82"
    act("lastTerm")
    assert "111 of 111" in L("#trace").inner_text()
    goto("project/transit/lab")
    L('input[name="item0"]').fill("20")
    act("permalink")
    link = L("#runLink").inner_text()
    act("close")
    L('input[name="item0"]').fill("10")
    goto(link.split("#")[1])
    assert "4% dip" in L(".output").inner_text()
    goto("project/sums/tasks")
    L(".workItem a").last.click()
    assert "Check a small example" in L("#prompt").inner_text()
    goto("agents")
    L("#briefproject").select_option("sums")
    L("#briefTask").select_option(index=1)
    assert "run_experiment for sums" in L("#prompt").inner_text()
    act("agent:1")
    assert "claude mcp add" in L("#cmd").inner_text()
    act("agent:2")
    assert "ChatGPT" in L("#snippet").inner_text()
    act("agentNote")
    assert "AI assistance" in L("dialog textarea").input_value()
    act("close")
    for width in [320, 390, 768, 1024, 1280]:
        t.set_viewport_size(dict(width=width, height=850))
        if width <= 768:
            L(".mobile").click()
            L('#primary a[href="#people"]').click()
            L(".person").wait_for()
        for route in ["home","projects","agents","project/sums/agents","project/sums/tasks","project/sums/results",
                      "project/sums/team","people","people/alex","results","discuss","thread/i1","competitions",
                      "contest/sums","watch","notebook"]:
            goto(route)
            assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"), (route, width)
    assert not errors, errors
    print("Research workflows passed")

