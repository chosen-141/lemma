import os
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,urllib.parse as url
def issue(i,kind,**kw):
 return dict(number=i,title="[Lemma] Test <b>research</b>",body="<!-- lemma-v1 "+json.dumps(dict(kind=kind,f=0,**kw))+" -->\nAn example\n\n---\nField",labels=[],created_at='2026-12-31',user={'login':'reviewer'})
data=[issue(1,'Conjecture'),issue(2,'Approach',root='grid'),issue(3,'Grid',root='grid',n=8,points=[0,3,8]),issue(4,'Grid',root='grid',n=8,points=[1,2,3]),issue(5,'Approach',root='grid',parent='i2')]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(6000)
 t.emulate_media(reduced_motion="reduce")
 t.route('https://api.github.com/**',lambda r:r.fulfill(json=data))
 base=(Path(__file__).resolve().parents[1]/'index.html').resolve().as_uri()
 t.goto(base)
 L=t.locator
 def click(s): L(s).first.click()
 def a(s): click('[data-act="'+s+'"]')
 def goto(s):
  t.goto(base+'#'+s)
  t.wait_for_function('s=>page===s',arg=s.split('/')[0])
 t.wait_for_function('posts.length===4')
 click('#pause');click('[data-rotate="1"]')
 assert 'Trefoil' in L('#fig').inner_text()
 click('a[href="#explore"]')
 t.wait_for_function('page==="explore"')
 L('.search input').fill('count beyond')
 assert L('.entry').count()==1
 a('filter:1');assert L('.entry').count()==0
 L('.search input').fill('');assert L('.entry').count()==4
 goto('problem/grid');a('save:grid');a('fork:i2')
 L('textarea').fill('New line of work');click('form button')
 t.wait_for_function('page==="notebook"')
 L('.note').first.wait_for()
 assert 'New line' in L('main').inner_text()
 click('[data-act^="publish:"]')
 u=url.parse_qs(url.urlsplit(L('dialog a').get_attribute('href')).query)
 assert '"parent":"i2"' in u['body'][0] and 'Based on #2' in u['body'][0]
 a('close')
 goto('conjectures');click('a[href="#new"]')
 L('[name="title"]').fill('A new conjecture');L('textarea').fill('Example question');click('form button')
 t.wait_for_function('page==="notebook"')
 t.reload()
 assert L('.note').count()==2
 goto('arena')
 assert L('[data-act^="load:"]').count()==1
 a('point:0');a('point:9');a('point:18')
 assert L('.bad').count()==3 and L('.hit line').count()==1
 a('hint');assert L('.suggest').count()==1
 assert L('[data-act="submit"]').is_disabled()
 a('undo');a('submit');assert 'Coordinates' in L('dialog').inner_text()
 a('close');a('size:12');assert L('.board button').count()==144
 a('size:8');assert L('.board [aria-pressed=true]').count()==2
 goto('about')
 a('demo:10');assert 'diagonal' in L('#feedback').inner_text()
 a('demo:3');assert L('#nextStep').is_visible()
 goto('problem/grid')
 a('demo:1');t.evaluate('sync()')
 assert L('#nextStep').is_visible()
 for id_,key in dict(sorting=1,length=1,sums=1,matrix=1,revision=0,union=1,graph=1,compute=0).items():
  goto('problem/'+id_)
  a(f'answer:{id_}:{1-key}')
  assert L('#nextStep').is_hidden()
  a(f'answer:{id_}:{key}')
  assert L('#nextStep').is_visible()
  a('exampleNote:'+id_);assert L('[name="title"]').input_value()
  a('close')
 goto('explore')
 a("filter:1");goto("problem/grid");goto("explore")
 assert L('[data-act="filter:1"]').get_attribute("aria-pressed")=="true"
 L('.search input').fill('no results please')
 a('reset');assert L('.entry').count()==10
 goto('collective')
 click('[data-act^="task:"]')
 assert L('[name="title"]').input_value()=='Small case'
 a('close')
 for width in [320,390,768,1280]:
  t.set_viewport_size({'width':width,'height':900})
  for page in ['home','explore','problem/i1','collective','arena/16','notebook','about','conjectures','problem/grid']:
   goto(page)
   assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,page)
   if width==390 and page=='home':
    click('.mobile');assert L('nav').is_visible();click('.mobile')
 t.unroute_all()
 t.route('https://api.github.com/**',lambda r:r.fulfill(status=404))
 t.reload()
 t.wait_for_function('!busy')
 assert 'unavailable' in L('main').inner_text()
 assert not errors,errors
 print('Passed all tests')
