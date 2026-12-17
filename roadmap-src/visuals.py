"""Các khối minh họa trực quan cho trang học.

Cú pháp trong file .md:
    :::phone [tiêu đề] [landscape] [solo]   mô phỏng màn hình app (nhiều bước)
    :::console [tiêu đề]                     output Logcat / println / terminal
    :::seq [tiêu đề]                         sơ đồ tuần tự: ai gọi ai
    :::pipe [tiêu đề]                        dữ liệu biến đổi qua từng bước
    :::tree [tiêu đề]                        cây (view hierarchy, JSON, thư mục…)
    :::stack [tiêu đề]                       các tầng xếp chồng
    :::bars [tiêu đề]                        biểu đồ thanh ngang đơn giản
    :::
Một khối :::phone đặt ngay sau khối code sẽ được xếp cạnh code.
"""
import html, re

_inline = None   # gán từ build.py


def E(s):
    return _inline(s)


# ---------------------------------------------------------------- phone
def _split(v):
    return [p.strip() for p in v.split('|')]


def _el(line):
    go = None
    m = re.search(r'\s@(\d+)\s*$', line)
    if m:
        go, line = m.group(1), line[:m.start()]
    k, _, v = line.partition(':')
    k, v = k.strip(), v.strip()
    p = _split(v)
    at = f' data-go="{go}" title="Bấm thử"' if go else ''
    tap = ' tap' if go else ''

    def g(i, d=''):
        return p[i] if len(p) > i else d

    if k == 'appbar':
        return 'main', f'<div class="ph-appbar{tap}"{at}><b>{E(g(0))}</b><span>{E(g(1))}</span></div>'
    if k == 'h':
        return 'main', f'<div class="ph-h{tap}"{at}>{E(v)}</div>'
    if k == 'text':
        return 'main', f'<div class="ph-text{tap}"{at}>{E(v)}</div>'
    if k == 'muted':
        return 'main', f'<div class="ph-muted{tap}"{at}>{E(v)}</div>'
    if k == 'big':
        return 'main', f'<div class="ph-big{tap}"{at}>{E(v)}</div>'
    if k == 'result':
        return 'main', f'<div class="ph-result{tap}"{at}>{E(v)}</div>'
    if k in ('input', 'password'):
        label, val, err = g(0), g(1), g(2)
        cls = 'ph-input' + (' err' if err else '') + (' filled' if val else '') + (' focus' if val.endswith('|') else '')
        val = val.rstrip('|')
        inner = f'<small>{E(label)}</small><span>{E(val) if val else ""}</span>' if val else f'<span class="ph-ph">{E(label)}</span>'
        e = f'<em>{E(err)}</em>' if err else ''
        return 'main', f'<div class="{cls}{tap}"{at}>{inner}</div>{e}'
    if k == 'inputbtn':
        val = g(0)
        ph = val.startswith('~')
        return 'main', (f'<div class="ph-row{tap}"{at}><div class="ph-input" style="flex:{0 if g(2) == "narrow" else 1};min-width:{70 if g(2) == "narrow" else 0}px">'
                        f'<span class="{"ph-ph" if ph else ""}">{E(val.lstrip("~"))}</span></div><div class="ph-btn" style="flex:none">{E(g(1))}</div></div>')
    if k == 'rbutton':
        return 'main', f'<div style="display:flex;justify-content:flex-end"><div class="ph-btn{tap}"{at}>{E(v)}</div></div>'
    if k in ('button', 'obutton', 'tbutton'):
        cls = {'button': 'ph-btn', 'obutton': 'ph-btn o', 'tbutton': 'ph-btn t'}[k]
        return 'main', f'<div class="{cls}{tap}"{at}>{E(v)}</div>'
    if k == 'buttons':
        bs = ''.join(f'<div class="ph-btn{"" if x.startswith("*") else " o"}">{E(x.lstrip("*"))}</div>' for x in p)
        return 'main', f'<div class="ph-row{tap}"{at}>{bs}</div>'
    if k == 'check':
        on = g(0).lower() in ('x', 'on', 'true')
        return 'main', f'<div class="ph-check{tap}"{at}><i class="{"on" if on else ""}">{"✓" if on else ""}</i>{E(g(1))}</div>'
    if k == 'radio':
        rs = ''.join(f'<span><i class="{"on" if x.startswith("*") else ""}"></i>{E(x.lstrip("*"))}</span>' for x in p)
        return 'main', f'<div class="ph-radio{tap}"{at}>{rs}</div>'
    if k == 'switch':
        on = g(0).lower() in ('on', 'x', 'true')
        return 'main', f'<div class="ph-switch{tap}"{at}><span>{E(g(1))}</span><i class="{"on" if on else ""}"></i></div>'
    if k == 'item':
        av = f'<span class="ph-av">{E(g(0))}</span>' if g(0) else ''
        sub = f'<small>{E(g(2))}</small>' if g(2) else ''
        tr = f'<em>{E(g(3))}</em>' if g(3) else ''
        return 'main', f'<div class="ph-item{tap}"{at}>{av}<div><b>{E(g(1))}</b>{sub}</div>{tr}</div>'
    if k == 'card':
        return 'main', (f'<div class="ph-card{tap}"{at}><div class="ph-cimg">{E(g(0))}</div>'
                        f'<b>{E(g(1))}</b><small>{E(g(2))}</small></div>')
    if k == 'grid':
        n = int(g(0, '3'))
        cells = ''.join(f'<span>{E(x)}</span>' for x in g(1).split())
        return 'main', f'<div class="ph-grid{tap}" style="grid-template-columns:repeat({n},1fr)"{at}>{cells}</div>'
    if k == 'stagger':
        hs = [86, 128, 64, 108, 146, 76, 118, 92]
        items = v.split()
        cols = ['', '']
        acc = [0, 0]
        for i2, x in enumerate(items):
            c = 0 if acc[0] <= acc[1] else 1
            h = hs[i2 % len(hs)]
            acc[c] += h
            cols[c] += f'<span style="height:{h}px">{E(x)}</span>'
        return 'main', f'<div class="ph-stagger{tap}"{at}><div>{cols[0]}</div><div>{cols[1]}</div></div>'
    if k == 'img':
        cap = f'<small>{E(g(1))}</small>' if g(1) else ''
        return 'main', f'<div class="ph-img{tap}"{at}><span>{E(g(0))}</span>{cap}</div>'
    if k == 'hscroll':
        cells = ''.join(f'<span>{E(x)}</span>' for x in p)
        return 'main', f'<div class="ph-hscroll{tap}"{at}>{cells}</div>'
    if k == 'spinner':
        return 'main', f'<div class="ph-spinner{tap}"{at}><span>{E(v)}</span><i>▾</i></div>'
    if k == 'dropdown':
        rs = ''.join(f'<span class="{"on" if x.startswith("*") else ""}">{E(x.lstrip("*"))}</span>' for x in p)
        return 'main', f'<div class="ph-dropdown{tap}"{at}>{rs}</div>'
    if k == 'chips':
        rs = ''.join(f'<span class="{"on" if x.startswith("*") else ""}">{E(x.lstrip("*"))}</span>' for x in p)
        return 'main', f'<div class="ph-chips{tap}"{at}>{rs}</div>'
    if k == 'tabs':
        rs = ''.join(f'<span class="{"on" if x.startswith("*") else ""}">{E(x.lstrip("*"))}</span>' for x in p)
        return 'main', f'<div class="ph-tabs2{tap}"{at}>{rs}</div>'
    if k == 'web':
        return 'main', f'<div class="ph-web{tap}"{at}><span>🔒</span><span>{E(v)}</span></div>'
    if k == 'row':
        return 'main', f'<div class="ph-kv{tap}"{at}><span>{E(g(0))}</span><b>{E(g(1))}</b></div>'
    if k == 'progress':
        return 'main', (f'<div class="ph-prog{tap}"{at}><small>{E(g(1))}</small>'
                        f'<div><i style="width:{int(g(0, "50"))}%"></i></div></div>')
    if k == 'divider':
        return 'main', '<hr class="ph-hr">'
    if k == 'space':
        return 'main', f'<div style="height:{int(v or 12)}px"></div>'
    if k == 'center':
        return 'main', f'<div class="ph-center{tap}"{at}>{E(v)}</div>'
    # ---- lớp phủ
    if k == 'toast':
        return 'over', f'<div class="ph-toast">{E(v)}</div>'
    if k == 'snackbar':
        return 'over', f'<div class="ph-snack{tap}"{at}><span>{E(g(0))}</span><b>{E(g(1))}</b></div>'
    if k == 'dialog':
        btns = ''.join(f'<b>{E(x.strip())}</b>' for x in g(2).split(',') if x.strip())
        body = g(1)
        if body.startswith('['):   # danh sách lựa chọn: [*A, B, C]
            body = ''.join(f'<div class="ph-dopt"><i class="{"on" if x.strip().startswith("*") else ""}"></i>{E(x.strip().lstrip("*"))}</div>'
                           for x in body.strip('[]').split(','))
        else:
            body = f'<p>{E(body)}</p>'
        return 'over', (f'<div class="ph-scrim"><div class="ph-dialog{tap}"{at}><h5>{E(g(0))}</h5>'
                        f'{body}<div class="ph-dbtn">{btns}</div></div></div>')
    if k == 'drawer':
        items = ''.join(f'<div>{E(x.strip())}</div>' for x in g(1).split(','))
        return 'over', f'<div class="ph-scrim left"><div class="ph-drawer"><h5>{E(g(0))}</h5>{items}</div></div>'
    if k == 'fab':
        return 'over', f'<div class="ph-fab{tap}"{at}>{E(v)}</div>'
    if k == 'bottomnav':
        rs = ''.join(f'<span class="{"on" if x.startswith("*") else ""}">{E(x.lstrip("*"))}</span>' for x in p)
        return 'over', f'<div class="ph-bnav{tap}"{at}>{rs}</div>'
    if k == 'keyboard':
        return 'over', '<div class="ph-kb">⌨︎ bàn phím</div>'
    raise ValueError(f'phone: không hiểu dòng "{line}"')


def phone(lines, arg):
    flags = set(arg.split())
    title = ' '.join(w for w in arg.split() if w not in ('landscape', 'solo'))
    frames, cur = [], None
    for ln in lines:
        if not ln.strip():
            continue
        m = re.match(r'^==\s*(.+?)\s*==$', ln.strip())
        if m:
            cur = {'label': m.group(1), 'els': [], 'cap': []}
            frames.append(cur)
            continue
        if cur is None:
            cur = {'label': '', 'els': [], 'cap': []}
            frames.append(cur)
        if ln.startswith('?:'):
            cur['cap'].append(E(ln[2:].strip()))
        else:
            cur['els'].append(ln)
    fh, tabs, caps = [], [], []
    for i, f in enumerate(frames):
        label = f['label']
        land = '[land]' in label
        dark = '[dark]' in label
        label = label.replace('[land]', '').replace('[dark]', '').strip()
        main, over = [], []
        for ln in f['els']:
            where, h = _el(ln)
            (main if where == 'main' else over).append(h)
        cls = 'ph-frame' + (' on' if i == 0 else '') + (' dark' if dark else '')
        fh.append(f'<div class="{cls}" data-land="{1 if land else 0}">'
                  f'<div class="ph-status"><span>9:41</span><span>▂▄▆ ▮</span></div>'
                  f'<div class="ph-main">{"".join(main)}</div>{"".join(over)}</div>')
        tabs.append(f'<button class="ph-tab{" on" if i == 0 else ""}" data-i="{i}">'
                    f'<b>{i + 1}</b>{E(label)}</button>')
        caps.append(f'<div class="ph-capi{" on" if i == 0 else ""}">' + ''.join(f'<p>{c}</p>' for c in f['cap']) + '</div>')
    first_land = frames and '[land]' in frames[0]['label']
    pcls = 'phone' + (' land' if ('landscape' in flags or first_land) else '')
    head = f'<div class="vis-title">📱 {E(title)}</div>' if title else '<div class="vis-title">📱 Kết quả khi chạy</div>'
    tabs_html = (f'<div class="ph-tabs">{"".join(tabs)}</div>' if len(frames) > 1 else '')
    hint = '<div class="ph-hint">Bấm từng bước, hoặc bấm vào chỗ đang nhấp nháy trên màn hình</div>' if len(frames) > 1 else ''
    return (f'<figure class="phone-wrap">{head}<div class="{pcls}"><div class="ph-screen">{"".join(fh)}</div></div>'
            f'{tabs_html}{hint}<figcaption>{"".join(caps)}</figcaption></figure>')


# ---------------------------------------------------------------- console
def console(lines, arg):
    title = arg or 'Logcat'
    out = []
    for ln in lines:
        s = html.escape(ln)
        if ln.startswith('$ '):
            cls = 'cmd'
        elif re.match(r'^(\S+\s+)?E[/ ]', ln) or ln.startswith('Exception') or 'FATAL' in ln:
            cls = 'err'
        elif re.match(r'^(\S+\s+)?W[/ ]', ln):
            cls = 'warn'
        elif re.match(r'^(\S+\s+)?[ID][/ ]', ln):
            cls = 'info'
        elif ln.lstrip().startswith(('//', '#')):
            cls = 'cmt'
        elif ln.startswith(('-->', '<--')):
            cls = 'info'
        else:
            cls = ''
        out.append(f'<span class="{cls}">{s or " "}</span>')
    return (f'<figure class="console"><div class="con-bar"><i></i><i></i><i></i><span>{E(title)}</span></div>'
            f'<pre>{chr(10).join(out)}</pre></figure>')


# ---------------------------------------------------------------- seq
def seq(lines, arg):
    lines = [l for l in lines if l.strip()]
    parts = _split(lines[0])
    n = len(parts)
    idx = {p: i for i, p in enumerate(parts)}
    rows = []
    for k, ln in enumerate(lines[1:], 1):
        m = re.match(r'^(.+?)\s*(-->|->)\s*(.+?)\s*:\s*(.*)$', ln)
        if not m:
            rows.append(f'<div class="sq-note" style="--n:{n}">{E(ln.lstrip("# "))}</div>')
            continue
        a, arrow, b, msg = m.groups()
        ia, ib = idx[a.strip()], idx[b.strip()]
        dashed = ' dash' if arrow == '-->' else ''
        if ia == ib:
            pos = (f'right:calc({(n - ia - .5) / n * 100}% + 8px)' if ia == n - 1 and n > 1
                   else f'left:calc({(ia + .5) / n * 100}% + 8px)')
            rows.append(f'<div class="sq-row"><div class="sq-self" style="{pos}">'
                        f'<span class="sq-num">{k}</span>{E(msg)}</div></div>')
            continue
        lo, hi = min(ia, ib), max(ia, ib)
        dirc = 'r' if ib > ia else 'l'
        rows.append(f'<div class="sq-row"><div class="sq-arrow {dirc}{dashed}" '
                    f'style="left:{(lo + .5) / n * 100}%;width:{(hi - lo) / n * 100}%">'
                    f'<span><span class="sq-num">{k}</span>{E(msg)}</span></div></div>')
    heads = ''.join(f'<div class="sq-head">{E(p)}</div>' for p in parts)
    lifel = ''.join(f'<i style="left:{(i + .5) / n * 100}%"></i>' for i in range(n))
    title = f'<div class="vis-title">🔁 {E(arg)}</div>' if arg else '<div class="vis-title">🔁 Diễn ra như thế nào</div>'
    return (f'<figure class="seq">{title}<div class="sq-scroll"><div class="sq-in" style="min-width:{max(n * 130, 300)}px">'
            f'<div class="sq-heads" style="grid-template-columns:repeat({n},1fr)">{heads}</div>'
            f'<div class="sq-body"><div class="sq-life">{lifel}</div>{"".join(rows)}</div></div></div></figure>')


# ---------------------------------------------------------------- pipe
def pipe(lines, arg):
    steps = []
    for i, ln in enumerate(l for l in lines if l.strip()):
        op, _, items = ln.partition('|')
        chips = ''.join(f'<span>{E(x.strip())}</span>' for x in items.split(',') if x.strip()) or '<span class="empty">[ ]</span>'
        steps.append(f'<div class="pp-step">{"<div class=pp-arrow>↓</div>" if i else ""}'
                     f'<div class="pp-op">{E(op.strip())}</div><div class="pp-chips">{chips}</div></div>')
    title = f'<div class="vis-title">🧪 {E(arg)}</div>' if arg else ''
    return f'<figure class="pipe">{title}{"".join(steps)}</figure>'


# ---------------------------------------------------------------- tree
def tree(lines, arg):
    items = []
    for ln in lines:
        if not ln.strip():
            continue
        depth = (len(ln) - len(ln.lstrip(' '))) // 2
        text = ln.strip()
        note = ''
        if '  ← ' in text:
            text, note = text.split('  ← ', 1)
            note = f'<em>← {E(note)}</em>'
        items.append((depth, f'<span>{E(text)}</span>{note}'))

    def build(i, depth):
        out = '<ul>'
        while i < len(items) and items[i][0] >= depth:
            d, h = items[i]
            i += 1
            sub = ''
            if i < len(items) and items[i][0] > d:
                sub, i = build(i, items[i][0])
            out += f'<li>{h}{sub}</li>'
        return out + '</ul>', i

    body, _ = build(0, 0)
    title = f'<div class="vis-title">🌳 {E(arg)}</div>' if arg else ''
    return f'<figure class="tree">{title}{body}</figure>'


# ---------------------------------------------------------------- stack
def stack(lines, arg):
    rows = []
    for ln in lines:
        if not ln.strip():
            continue
        name, _, desc = ln.partition('|')
        rows.append(f'<div class="st-layer"><b>{E(name.strip())}</b><span>{E(desc.strip())}</span></div>')
    title = f'<div class="vis-title">🧱 {E(arg)}</div>' if arg else ''
    return f'<figure class="stack">{title}{"".join(rows)}</figure>'


# ---------------------------------------------------------------- bars
def bars(lines, arg):
    data = []
    for ln in lines:
        if ln.strip():
            name, _, val = ln.partition('|')
            data.append((name.strip(), float(val.strip())))
    mx = max(v for _, v in data) or 1
    rows = ''.join(f'<div class="br-row"><span>{E(n)}</span><div><i style="width:{v / mx * 100}%"></i></div><b>{v:g}%</b></div>'
                   for n, v in data)
    title = f'<div class="vis-title">📊 {E(arg)}</div>' if arg else ''
    return f'<figure class="bars">{title}{rows}</figure>'


BLOCKS = {'phone': phone, 'console': console, 'seq': seq, 'pipe': pipe, 'tree': tree, 'stack': stack, 'bars': bars}
