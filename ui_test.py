from playwright.sync_api import sync_playwright
import pathlib
if pathlib.Path('upload').exists():
 raise SystemExit('Run UI tests in a clean demo checkout')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-software-rasterizer','--disable-gpu-compositing'])
 page=b.new_page(viewport={'width':390,'height':820})
 errors=[]
 page.on("pageerror",lambda e:errors.append(str(e)))
 page.add_init_script("window.Native={speak:t=>window.spoken=t,stop:()=>{},listen:()=>{}}")
 page.goto(pathlib.Path('Neota.html').resolve().as_uri())
 page.set_default_timeout(2000)
 def voice(s):
  page.locator('.mic').click()
  page.evaluate("s=>window.heard(s)",s)
  page.wait_for_timeout(80)
 def body():return page.locator('body').inner_text()
 def home():page.locator('.brand').click()
 voice('आरव सिंह का नेवता कितना है')
 assert page.locator('.option').count()==2
 voice('दूसरा वाला')
 assert '₹321' in body() and 'फूल' in body()
 home()
 voice('काव्या सिंह')
 voice('आदर्शपुर वाले')
 assert page.locator('.option').count()==2
 voice('पहला')
 assert 'रकम दर्ज नहीं' in body()
 home()
 page.locator('input').fill('नामनहींमिलेगा')
 page.locator('.submit').click()
 assert 'पूरी सूची देखें' in body()
 home()
 for w in (320,360,412,768):
  page.set_viewport_size({'width':w,'height':740})
  def check():assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  check()
  page.locator('.date').first.click()
  check()
  page.locator('.option').first.click()
  check()
  home()
 assert not errors,errors
 assert 'दादी की पुण्यतिथि' in body() and 'दादा की पुण्यतिथि' in body()
 for reason in ['permission','network','language','service','timeout']:
  page.locator('.mic').click()
  page.evaluate("window.micReady()")
  page.wait_for_timeout(60)
  assert 'अब बोलिए' in body()
  page.evaluate('r=>window.failed(r)',reason)
  page.wait_for_timeout(60)
  assert ('सेटिंग्स खोलें' if reason=='permission' else 'दूसरा माइक') in body()
 for who,amt in [('दादी','पुस्तक'),('दादा','फूल')]:
  voice('आरव सिंह')
  assert 'दादी की पुण्यतिथि' in page.evaluate('spoken') and 'दादा की पुण्यतिथि' in page.evaluate('spoken')
  voice(who+' वाली')
  assert who+' की पुण्यतिथि' in page.locator('article').inner_text() and amt in page.evaluate('spoken')
  home()
 assert not errors,errors
