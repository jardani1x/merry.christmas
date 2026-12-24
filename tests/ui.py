"""Clicks every control in a real browser and checks that it did something."""
import pathlib, sys, threading, http.server, functools
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent; out = pathlib.Path(sys.argv[1]); phone = 'phone' in sys.argv; bad = 0
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(root))); threading.Thread(target=srv.serve_forever, daemon=True).start()
def ok(n, c, x=''):
    global bad; bad += not c; print('ok  ' if c else 'FAIL', n, x)
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 390, 'height': 780} if phone else {'width': 1200, 'height': 720}, has_touch=phone, is_mobile=phone); p = c.new_page(); errs = []
    p.on('pageerror', lambda e: errs.append(str(e))); p.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
    p.route('**/three@0.170.0/**', lambda r: r.fulfill(path=str(root / 'node_modules/three' / r.request.url.split('three@0.170.0/')[1]), content_type='text/javascript')); p.route('**fonts.g**', lambda r: r.abort()); p.add_init_script('window.__hold=true')
    p.goto(f'http://127.0.0.1:{srv.server_port}/'); p.wait_for_function('window.__village', timeout=90000); E = p.evaluate
    run = lambda s=1: E('s=>{for(let i=0;i<s*20;i++)__village.step(.05)}', s); shot = lambda n: (E('()=>__village.render()'), p.screenshot(path=str(out / f"{'m_' if phone else ''}{n}.jpg"), type='jpeg', quality=85))
    p.click('#enter'); p.wait_for_function('Object.keys(__village.sound.buf).length===10', timeout=20000); ok('all 10 sounds decode', True); ok('sound context is running', E('__village.sound.ctx.state') == 'running'); ok('sound button lit', p.get_attribute('#b-sound', 'aria-pressed') == 'true')
    # measure what really comes out of the speakers when Santa calls
    E("()=>{const s=__village.sound,a=s.ctx.createAnalyser();a.fftSize=2048;s.bus.voice.connect(a);window.__peak=0;const d=new Float32Array(2048);setInterval(()=>{a.getFloatTimeDomainData(d);for(const v of d)window.__peak=Math.max(window.__peak,Math.abs(v))},20)}"); E('()=>__village.call(__village.now,1)'); p.wait_for_timeout(1500); ok("Santa's voice reaches the output", E('__peak') > .1, f"peak {E('__peak'):.2f}"); ok('speech bubble matches', p.inner_text('#bubble') == 'Ho ho ho! Merry Christmas!')
    run(4); shot('entered'); p.click('#b-places'); run(1); shot('places'); n = p.locator('#place-list button').count(); ok('13 places listed', n == 13, n)
    for i in range(n):
        if not p.is_visible('#places'): p.click('#b-places')
        x = E('()=>__village.cam.position.toArray()'); k = p.locator('#place-list button').nth(i).get_attribute('data-k'); p.locator('#place-list button').nth(i).click(); run(3); y = E('()=>__village.cam.position.toArray()'); want = E('k=>__village.spot(k)[0].toArray()', k); ok(f'camera reaches {k}', sum((a - b) ** 2 for a, b in zip(y, want)) < 9)
        if p.is_visible('#places'): p.click('[data-close=places]')
    p.locator('[data-close=card]').click() if p.is_visible('#card') else None
    E("()=>{__village.go('market')}"); run(3); look = "()=>{const v=__village;v.cam.updateMatrixWorld();for(const a of v.crowd.people){const q=v.cam.position.clone().set(a.x,a.y+1.1,a.z),d=q.distanceTo(v.cam.position);q.project(v.cam);const x=(q.x*.5+.5)*innerWidth,y=(-q.y*.5+.5)*innerHeight;if(q.z<1&&d<30&&d>6&&x>40&&x<innerWidth-40&&y>150&&y<innerHeight-150)return[x,y]}}"
    hit = None
    for _ in range(40):                                    # wait for someone to walk through the middle of the picture
        hit = E(look)
        if hit: break
        run(.5)
    p.mouse.click(*hit); run(1); ok('tapping a visitor opens their card', p.is_visible('#card') and ' is ' in p.inner_text('#card-text'), p.inner_text('#card-text')); p.click('#card-go'); run(4); ok('camera follows them', E("()=>{const v=__village,a=v.view.who;return v.view.mode==='person'&&Math.hypot(v.ctl.target.x-a.x,v.ctl.target.z-a.z)<1.5}")); shot('follow'); p.click('[data-close=card]')
    p.click('#b-santa'); run(5); ok('rides with Santa', E("()=>__village.view.mode==='santa'&&__village.cam.position.distanceTo(__village.santa.pos)<62")); shot('ride'); p.click('#b-santa'); p.click('#b-tour'); a = E('()=>__village.cam.position.toArray()'); run(16); ok('tour moves on', a != E('()=>__village.cam.position.toArray()')); p.click('#b-tour')
    p.click('#b-show'); run(3); ok('fireworks burst', E('()=>__village.bursts.l.filter(v=>v>0).length') > 100); p.click('#b-settings'); shot('settings')
    for i, v, q in (('crowd', '60', '__village.crowd.people.length===60'), ('snow', '100', '__village.set.snow===100'), ('night', '100', '__village.set.night===100')): p.evaluate("([i,v])=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input'))}", [i, v]); ok(f'{i} slider works', E('()=>' + q))
    p.click('#glow'); ok('glow toggles', not E('__village.set.glow')); ok('settings saved', '"crowd":60' in E("()=>localStorage.getItem('gardens-christmas-v1')")); p.click('[data-close=settings]'); run(2); shot('night'); p.click('#b-settings'); p.click('#reset'); ok('reset restores', E('__village.set.crowd') in (128, 192)); p.click('[data-close=settings]')
    p.click('#b-sound'); ok('sound mutes', p.get_attribute('#b-sound', 'aria-pressed') == 'false'); ok('page does not scroll sideways', E('document.documentElement.scrollWidth<=innerWidth'))
    small = E("()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&(b.offsetHeight<44||b.offsetWidth<44)).map(b=>b.id||b.textContent)"); ok('touch targets are 44px or more', not small, small)
    ms = E("()=>{__village.crowd.resize(192);const t=performance.now();for(let i=0;i<200;i++)__village.step(.016);return (performance.now()-t)/200}"); ok('logic per frame is cheap', ms < 8, f'{ms:.1f} ms on this CPU'); ok('no script errors', not errs, errs[:4]); b.close()
sys.exit(bad > 0)
