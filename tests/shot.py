"""Browser check. Serves the repo, maps the CDN to node_modules/three, and saves screenshots.
usage: python tests/shot.py OUT_DIR [phone] view[:seconds] ..."""
import sys, pathlib, threading, http.server, functools
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent; out = pathlib.Path(sys.argv[1]); out.mkdir(exist_ok=True, parents=True)
args = sys.argv[2:]; phone = 'phone' in args; views = [a for a in args if a != 'phone']
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(root))); threading.Thread(target=srv.serve_forever, daemon=True).start()
def cdn(route):
    p = route.request.url.split('three@0.170.0/')[1]; route.fulfill(path=str(root / 'node_modules/three' / p), content_type='text/javascript')
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    c = b.new_context(viewport={'width': 390, 'height': 780} if phone else {'width': 1200, 'height': 720}, has_touch=phone, is_mobile=phone, device_scale_factor=1)
    p = c.new_page(); errs = []; p.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None); p.on('pageerror', lambda e: errs.append('PAGE ' + str(e)))
    p.route('**/three@0.170.0/**', cdn); p.route('**fonts.g**', lambda r: r.abort()); p.add_init_script('window.__hold=true')
    p.goto(f'http://127.0.0.1:{srv.server_port}/'); p.wait_for_function('window.__village', timeout=120000)
    for a in views:
        v, _, s = a.partition(':'); s = float(s or 4)
        if v == 'intro': p.evaluate("()=>{for(let i=0;i<60;i++)__village.step(.05);__village.render()}")
        else:
            p.evaluate("()=>document.body.classList.contains('intro')&&document.getElementById('quiet').click()")
            if v == 'santa': p.evaluate("()=>document.getElementById('b-santa').click()")
            elif v == 'fireworks': p.evaluate("()=>{__village.go('overview');document.getElementById('b-show').click()}")
            elif v == 'family': p.evaluate("()=>document.getElementById('b-family').click()")
            elif v == 'seated': p.evaluate("()=>{const V=__village;V.view.mode='free';for(let i=0;i<900&&V.crowd.family.some(a=>a.place?.id!=='mission'||a.state!=='ride');i++)V.step(.05);V.findFamily()}")
            elif v == 'mbs': p.evaluate("()=>{__village.view.mode='free';__village.view.fly=null;__village.cam.position.set(20,34,-60);__village.ctl.target.set(0,30,20)}")
            else: p.evaluate("v=>{__village.view.mode='free';__village.go(v)}", v)
            p.evaluate("s=>{for(let i=0;i<s*20;i++)__village.step(.05);__village.render()}", s)
        p.screenshot(path=str(out / f"{'m_' if phone else ''}{v}.jpg"), type='jpeg', quality=85)
    print('info', p.evaluate("()=>{const v=__village;v.gl.info.autoReset=false;v.gl.info.reset();v.gl.render(v.scene,v.cam);const r=v.gl.info.render;return {calls:r.calls,tris:r.triangles,points:r.points}}")); print('errors', errs)
