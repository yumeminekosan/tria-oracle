"""Run with Playwright for Python and Chromium, optionally using CHROMIUM_BIN."""
import os
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else (Path(__file__).resolve().parents[1] / 'index.html').as_uri()
local_key = 'tria-oracle.local.v02'
errors, external = [], []
sample = '04U-16R-20U'
book = json.loads((Path(__file__).resolve().parents[1] / 'data/citadel-v0.1.json').read_text())

def trial(page, width, height):
    page.set_default_timeout(3500)
    page.set_viewport_size(dict(width=width, height=height))
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append(msg.text[:240]) if msg.type == 'error' else None)
    page.on('request', lambda q: external.append(q.url[:80]) if not q.url.startswith(('data:',base.split('#')[0])) else None)
    page.goto(base)
    page.evaluate('document.fonts.ready')
    def sel(act, key=None):
        return page.locator(f'[data-act="{act}"]'+('' if key is None else f'[data-key="{key}"]'))
    def click(act, key=None):
        sel(act, key).first.click()
    def close():
        page.keyboard.press('Escape')
        page.locator('#sheet').wait_for(state='hidden')
    def fits():
        overflow=page.evaluate("""() => Array.from(document.querySelectorAll('html,dialog[open],.reader,.origin,.chooser,.chain,.sheet-body,.top,.result-controls,.state-set,.action-row,.tag-row')).filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.tagName,e.className,e.scrollWidth,e.clientWidth])""")
        assert not overflow,(width,page.title(),overflow)
    def current():
        return page.evaluate('location.hash.slice(1)')
    def persisted():
        return page.evaluate('(key)=>JSON.parse(localStorage.getItem(key))',local_key)
    page.evaluate('localStorage.setItem("unrelated-app", "intact")')
    assert page.locator('.spread .tarot').count()==3,(page.locator('.spread .tarot').count(),errors[:3])
    fits()
    assert sel('mode','all').get_attribute('aria-pressed')=='true'
    click('sea')
    assert current()=='18U-15R-06U' and '不肯退潮的锁链' in page.title()
    assert '我不要自由，请让我留在这里。' in page.locator('.oracle-text').inner_text()
    fits()
    click('length')
    assert '这一回，是我伸手留住你。' in page.locator('.oracle-text').inner_text()
    click('length')
    click('flip')
    assert '海这么大' in page.locator('.oracle-text').inner_text()
    click('currentBook')
    assert current()=='book-06-15-18'
    click('groups')
    page.locator('#volumeSearch').fill('星星 月亮 太阳')
    assert sel('group').filter(has_text='星星 · 月亮 · 太阳').count()==1
    sel('group').filter(has_text='星星 · 月亮 · 太阳').click()
    assert current()=='book-17-18-19'
    page.reload()
    assert page.locator('.folio').count()==81
    fits()
    with page.expect_download() as dl:
        click('saveBook')
    assert '日出前的两座灯塔' in Path(dl.value.path()).read_text('utf-8-sig')
    click('nextBook')
    click('prevBook')
    assert current()=='book-17-18-19'
    if width==393:
        click('fullText')
        page.locator('#fullQuery').fill('如果自由意味着失去你')
        page.locator('#searchAll button').click()
        sel('hit','18U-15R-06U').wait_for(state='visible',timeout=40000)
        click('hit','18U-15R-06U')
        assert current()=='18U-15R-06U'
        click('back')
    click('groups')
    sel('group').filter(has_text='圣城卷').click()
    assert current()=='book-04-16-20'
    click('home')
    click('sample')
    assert '不落的毁灭圣城' in page.title() and current()==sample
    fits()
    click('scenes')
    assert page.locator('.scene p').count()==9
    close()
    diagram = page.locator('.diagram').inner_html()
    click('flip')
    assert current()=='20U-16R-04U' and '不落的毁灭圣城' in page.title()
    assert page.locator('.diagram').inner_html()==diagram
    assert book['oracles'][9]['readings'][1]['text'] in page.locator('.oracle-text').inner_text()
    click('original')
    click('allSix')
    assert sel('turn').count()==6
    fits()
    click('turn','16R-04U-20U')
    assert current()=='16R-04U-20U'
    click('original')
    click('details')
    assert sel('turn').count()==8
    fits()
    click('turn','04U-16X-20U')
    assert '清风徐来的残垣' in page.title()
    click('original')
    click('edit')
    fits()
    page.locator('#pick0').select_option('16')
    assert page.locator('#pick1').input_value()=='4'
    assert sel('setState','0R').get_attribute('aria-pressed')=='true'
    click('resetHand')
    click('setState','1U')
    click('confirmHand')
    assert '折断的叹息之壁' in page.title()
    click('back')
    click('help')
    click('lexicon')
    assert page.locator('details.lex').count()==22
    page.locator('details.lex summary').last.click()
    fits()
    close()
    click('catalog')
    assert page.locator('.folio').count()==81
    click('filter','16')
    assert page.locator('.folio').count()==27
    search=page.locator('input[type=search]')
    search.fill('没有这张牌')
    click('clearSearch')
    search.fill('不落的毁灭圣城')
    assert page.locator('.folio').count()==1
    click('openCard','10')
    click('back')
    assert search.input_value()=='不落的毁灭圣城'
    click('home')
    click('mode','all')
    click('setup')
    click('confirmHand')
    assert '向雨借火的人' in page.title()
    click('edit')
    page.locator('#pick1').select_option('10')
    click('setState','2X')
    click('confirmHand')
    assert current()=='09U-10X-17X'
    assert '三牌合成' in page.locator('.eyebrow').inner_text()
    fits()
    click('back')
    click('question')
    secret='本次问题<img src=x onerror=alert(5)>'
    page.locator('#ask-input').fill(secret)
    page.locator('#question-form button').click()
    page.evaluate("""() => { Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>window.copied=t}}); Math.random=()=>0; }""")
    page.locator('.action-row .draw').click()
    page.locator('.reader').wait_for()
    assert page.locator('.own-q').inner_text()=='「'+secret+'」'
    assert not page.locator('img').count()
    key=current()
    assert key=='00U-01U-02U'
    assert persisted()['history'][0]['key']==key
    click('copy')
    assert secret not in page.evaluate('window.copied') and page.evaluate('window.copied')
    click('flip')
    back=current()
    click('bookmark')
    click('edit')
    page.locator('#pick1').select_option('10')
    click('confirmHand')
    assert persisted()['history'][0]['key']==key and persisted()['saved'][0]['key']==back
    assert '本次问题' not in str(persisted()) and persisted()['last']==key
    click('original')
    assert current()==key
    click('journal')
    assert page.locator('.journal-row').count()==1
    click('shelf','saved')
    click('openJournal')
    assert current()==back
    page.reload()
    assert current()==back and not page.locator('.own-q').count()
    click('journal')
    click('clean')
    click('close')
    assert len(persisted()['history'])==1
    click('clean')
    click('confirmClean')
    assert not persisted()['history'] and len(persisted()['saved'])==1 and persisted()['last'] is None
    click('shelf','saved')
    click('clean')
    click('confirmClean')
    assert not persisted()['saved']
    assert page.evaluate('localStorage.getItem("unrelated-app")')=='intact'
    click('home')
    click('mode','citadel')
    page.evaluate("""() => {Math.random=()=>0;}""")
    page.locator('.action-row .draw').click()
    page.locator('.reader').wait_for()
    assert current()=='04U-16U-20U'
    click('flip')
    click('drawAgain')
    assert current()=='04U-16U-20U' and len(persisted()['history'])==2
    page.evaluate('location.hash="broken"')
    page.locator('.landing').wait_for()
    assert not current()
    page.evaluate('(k)=>localStorage.setItem(k,"{invalid")',local_key)
    page.reload()
    page.locator('.landing').wait_for()
    page.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw new Error("storage denied")}}); Object.defineProperty(navigator,'clipboard',{value:undefined});""")
    page.reload()
    page.locator('.action-row .draw').click()
    page.locator('.reader').wait_for()
    click('copy')
    assert page.locator('#copybox').input_value()
    close()
    click('journal')
    assert '仅本次' in page.locator('.list-intro').inner_text()
    assert not errors,errors[:4]
    assert not external,external[:4]
    print(f'PASS {width}x{height} · reader, gallery, history, offline storage, malformed input and copy')
    page.close()

with sync_playwright() as api:
    b=api.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),headless=True,args=['--disable-dev-shm-usage'])
    for w,h in [(393,852),(1380,900),(320,640),(768,1024)]:
        trial(b.new_page(reduced_motion='no-preference' if w==393 else 'reduce'),w,h)
    b.close()
