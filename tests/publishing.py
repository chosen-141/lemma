"""Exercise the Pages client on an intercepted test origin. No network writes."""
import os,json,urllib.parse as url
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 t=b.new_page(reduced_motion="reduce")
 t.set_default_timeout(4000)
 errors=[]
 t.on("pageerror",lambda e: errors.append(str(e)))
 club=dict(signed=False,guest=True,me=dict(handle='author',bio='My bio'),people=[dict(handle='author',bio='My bio',followers=0)],works=[],marks=[])
 work=dict(kind='Code',title='A small check',body='print("hello")',summary='Test',author='author',created=1,updated=1,version=1,id='abc',project='packing',field=0,url='',language='Python',replies=0,stars=0)
 def mock(r):
  u=url.urlsplit(r.request.url)
  if u.netloc!='lemma.test':
   return r.fulfill(json=[])
  if u.path=='/api/community':
   assert len(r.request.headers['x-lemma-edit'])==64
   if r.request.method=='POST':
    assert b'A small check' in r.request.post_data_buffer
    club['works']=[work]
    return r.fulfill(json={'id':'abc'})
   if u.query: return r.fulfill(json=dict(item=work,latest=1,comments=[]))
   return r.fulfill(json=club)
  return r.fulfill(path=str(root/(u.path.lstrip('/') or 'index.html')))
 t.route("**/*",mock)
 t.goto('https://lemma.test/#project/packing/publications')
 L=t.locator
 t.wait_for_function('loaded')
 assert not errors,errors
 L('a[href="#write/packing/Code"]').click()
 L('#compose input[name=title]').fill('A small check')
 L('textarea[name=body]').fill('print("hello")')
 L('#preview').click()
 assert 'hello' in L('#paperPreview').inner_text()
 assert L('select[name=project]').input_value()=='packing'
 t.screenshot(path='/tmp/publisher.jpg',quality=80)
 L('#compose button.pill.solid').click()
 assert 'Clearing' in L('dialog').inner_text()
 L('#release').click()
 L('#citation').click()
 assert 'A small check' in L('#citationText').inner_text()
 t.keyboard.press("Escape")
 L('header a[href="#library"]').click()
 L('#libQuery').fill("check")
 assert L('.publication').count()==1
 L('.publication .pubHeadline').click()
 assert L('.manuscript pre').inner_text()=='print("hello")'
 for w in [320,390,820,1080,1440]:
  t.set_viewport_size({'width':w,'height':900})
  for route in ['library','author/author','read/abc','account','write//Project','write/packing/Paper','project/packing/publications','project/packing','people','discuss']:
   t.evaluate('s=>location.hash=s',route)
   t.wait_for_timeout(90)
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),(route,w)
 t.evaluate("location.hash='project/transit/lab'")
 L('#lab input[name=item0]').fill("20")
 L('#writeResult').click()
 assert '4% dip' in L('textarea[name=body]').input_value()
 assert L('select[name=project]').input_value()=='transit'
 t.reload()
 L('#compose').wait_for()
 assert '4% dip' in L('textarea[name=body]').input_value()
 t.evaluate("location.hash='credits'")
 L('.photoList').wait_for()
 assert L('.photoList a').count()==64
 assert not errors,errors
 print('Passed writing, preview, publication, search, citation and responsive layout checks')

