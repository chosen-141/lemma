import os
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,urllib.parse as url
def issue(i,kind,**kw):
 return dict(number=i,title="[Lemma] Test <b>research</b>",body="<!-- lemma-v1 "+json.dumps(dict(kind=kind,f=0,**kw))+" -->\nAn example\n\n---\nField",labels=[],created_at='2026-12-31',user={'login':'reviewer'})
data=[issue(1,'Conjecture'),issue(2,'Approach',root='sums'),issue(3,'Grid',root='grid',n=8,points=[0,3,8]),issue(4,'Grid',root='grid',n=8,points=[1,2,3]),issue(5,'Approach',root='sums',parent='i2'),issue(6,'Project')]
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
  t.evaluate('s=>location.hash=s',s); t.wait_for_timeout(45)
  t.wait_for_function('s=>page===s',arg=s.split('/')[0])
 t.wait_for_function('posts.length===5')
 assert 'Grid challenge' not in L('body').inner_text()
 assert L('.worldFields a').count()==4
 assert t.evaluate("projectList().filter(p=>!p.kind).length")==60
 assert L('.rail .card').count()==12
 a('slide:next')
 t.wait_for_function("document.querySelector('.rail').scrollLeft>10")
 click('.rail a[href="#project/collatz"]')
 L('.sampler').wait_for()
 t.go_back()
 t.wait_for_function("document.querySelector('.rail')?.scrollLeft>10")
 a('slide:prev')
 t.wait_for_function("document.querySelector('.rail').scrollLeft<2")
 a('surprise')
 t.wait_for_function("page==='project'")
 assert L('.sampler').count()==1
 for slug in t.evaluate('collectionOrder'):
  goto('project/'+slug)
  assert L('.projectHead .cover').is_visible()
  assert L('.related .card').count()==2
  assert L('.switches button').count()==2
  first_result=L('#sampleResult h3').inner_text()
  a(f'sample:{slug}:1')
  second_result=L('#sampleResult h3').inner_text()
  assert first_result!=second_result,(slug,first_result,second_result)
  t.evaluate('sync()')
  assert L('#sampleResult h3').inner_text()==second_result
  assert L('.projectHead .solid').get_attribute('href')==f'#project/{slug}/lab/1'
  click('.editSample')
  L('#lab').wait_for()
  assert L('.output h3').inner_text()==second_result
  assert L('[data-example="1"]').get_attribute("aria-pressed")=='true'
  click('[data-example="0"]')
  assert L('.output h3').inner_text()==first_result
  assert L('.output :is(.bars,.networks,.chart)').count()==1
 t.reload()
 t.wait_for_function('!busy')
 for f in ['math','cs','ai','astronomy']:
  goto('field/'+f)
  assert L('.entry').count()==(17 if f=='math' else 15)
  assert '/lab' in L('.fieldhead .solid').get_attribute('href')
 goto('projects')
 assert L('.entry').count()==62 and not L('.entry b').count()
 L('.search input').fill('length generalization')
 assert L('.entry').count()==1
 a('filter:1');assert L('.entry').count()==0
 a('reset');a('filter:4');assert L('.entry').count()==15
 a('filter:0');goto('project/i6')
 assert 'Community' in L('main').inner_text()
 goto('project/sums');a('join:sums')
 t.reload();t.wait_for_function('!busy')
 assert 'Saved' in L('#membership').inner_text()
 goto('project/sums/discussion');click('.legacy summary');a('fork:i2')
 L('dialog textarea').fill('New line of work');click('dialog form button')
 t.wait_for_function('page==="notebook"')
 assert 'New line' in L('main').inner_text()
 def share():
  click('[data-act^="publish:"]')
  u=url.parse_qs(url.urlsplit(L('dialog a').get_attribute('href')).query)
  a('close')
  return u['body'][0]
 body=share()
 assert '"parent":"i2"' in body and 'Based on #2' in body
 goto('field/astronomy');click('a[href="#create/3"]')
 assert L('dialog select[name=field]').input_value()=='3'
 L('[name="title"]').fill('Transit observation');L('dialog textarea').fill('An example project');click('dialog form button')
 t.wait_for_function('page==="notebook"')
 body=share()
 assert '"kind":"Project"' in body and '"f":3' in body
 goto('conjectures');click('a[href="#new"]')
 L('[name="title"]').fill('A new conjecture');L('dialog textarea').fill('Example question');click('dialog form button')
 t.wait_for_function('page==="notebook"')
 t.reload();t.wait_for_function('!busy')
 assert L('.note').count()==3
 expected=dict(sorting='comparisons',length='32 percentage',sums='15 distinct',matrix='fewer multiplications',revision='+7 percentage',union='6 sets',graph='Different networks',compute='800 extra',collatz='111 steps',transit='1% dip',timing='2460324',orbits='1 AU')
 for slug,title in expected.items():
  goto('project/'+slug+'/lab')
  assert title in L('.output').inner_text(),(slug,L('.output').inner_text())
  assert L('[data-act="capture"]').is_visible()
 for slug,key in dict(sorting=1,length=1,sums=1,matrix=1,revision=0,union=1,graph=1,compute=0).items():
  goto('project/'+slug+'/lab')
  click('summary')
  a(f'answer:{slug}:{1-key}')
  assert L('#nextStep').is_hidden()
  a(f'answer:{slug}:{key}')
  assert L('#nextStep').is_visible()
  a('exampleNote:'+slug);assert L('[name="title"]').input_value()
  a('close')
 goto('project/sums/lab')
 first=L('[name=item0]')
 first.fill('2,2,4')
 assert not L('[data-act=capture]').count()
 first.fill('1,2,4,8');assert '16 distinct' in L('.output').inner_text()
 goto('project/transit/lab')
 first.fill('20');assert '4% dip' in L('.output').inner_text()
 t.evaluate('sync()')
 assert first.input_value()=='20'
 goto('project/transit/discussion');goto('project/transit/lab')
 assert first.input_value()=='20'
 a('capture')
 assert '4% dip' in L('dialog textarea').input_value()
 click('dialog form button');t.wait_for_function('page==="notebook"')
 assert '"root":"transit"' in share()
 goto('collective');click('[data-act^="task:"]')
 assert L('[name="title"]').input_value()
 a('close')
 goto('arena');a('point:0');a('point:9');a('point:18')
 assert L('.bad').count()==3
 a('undo');a('submit');assert 'Coordinates' in L('dialog').inner_text();a('close')
 for width in [320,390,768,1280]:
  t.set_viewport_size({'width':width,'height':900})
  for page in ['home','projects','field/astronomy','field/cs','fields','problem/i1','collective','arena/16','notebook','about','conjectures','project/transit','project/sums','project/graph','project/compute','project/union','project/transit/lab','project/sums/discussion','project/graph/lab','project/revision/lab','project/i6/lab']:
   goto(page)
   assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,page)
   if width==390 and page=='home':
    click('.mobile');assert L('#primary').is_visible();click('.mobile')
 t.unroute_all()
 t.route('https://api.github.com/**',lambda r:r.fulfill(status=404))
 t.reload();t.wait_for_function('!busy')
 assert 'unavailable' in L('main').inner_text().lower()
 goto('projects');assert L('.entry').count()==60
 goto('project/transit/lab');assert '1% dip' in L('.output').inner_text()
 assert not errors,errors
 print('Passed all tests')
