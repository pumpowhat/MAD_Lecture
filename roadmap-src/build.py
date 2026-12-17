#!/usr/bin/env python3
"""Gộp shell.html + các file nội dung (*.md) thành một index.html duy nhất."""
import html, json, re, sys, pathlib

HERE = pathlib.Path(__file__).parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent / "index.html"

def inline(s):
    parts = re.split(r'(`[^`]+`)', s)
    out = []
    for p in parts:
        if p.startswith('`') and p.endswith('`') and len(p) > 1:
            out.append('<code>' + html.escape(p[1:-1]) + '</code>')
        else:
            p = html.escape(p, quote=False)
            p = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', p)
            p = re.sub(r'\[([^\]]+)\]\((#[^)]+)\)', r'<a href="\2">\1</a>', p)
            p = re.sub(r'\[([^\]]+)\]\(([^)#][^)]*)\)', r'<a href="\2" target="_blank" rel="noopener">\1</a>', p)
            out.append(p)
    return ''.join(out)

import visuals
visuals._inline = inline

def md(text):
    lines = text.split('\n')
    out, i = [], 0
    while i < len(lines):
        ln = lines[i]
        m = re.match(r'^:::(\w+)\s*(.*)$', ln)
        if m:
            kind, arg = m.group(1), m.group(2).strip()
            buf = []; i += 1
            while i < len(lines) and lines[i].strip() != ':::':
                buf.append(lines[i]); i += 1
            i += 1
            block = visuals.BLOCKS[kind](buf, arg)
            if kind == 'phone' and 'solo' not in arg.split() and out and out[-1].startswith('<pre'):
                out[-1] = '<div class="side">' + out[-1] + block + '</div>'
            else:
                out.append(block)
            continue
        if ln.startswith('```'):
            lang = ln[3:].strip() or 'none'
            buf = []; i += 1
            while i < len(lines) and not lines[i].startswith('```'):
                buf.append(lines[i]); i += 1
            i += 1
            out.append(f'<pre><code class="language-{lang}">' + html.escape('\n'.join(buf)) + '</code></pre>')
            continue
        if not ln.strip():
            i += 1; continue
        if ln.startswith('### '):
            out.append('<h3>' + inline(ln[4:]) + '</h3>'); i += 1; continue
        if ln.startswith('## '):
            out.append('<h2>' + inline(ln[3:]) + '</h2>'); i += 1; continue
        if ln.startswith('~ '):  # flow: ~ A > B > C
            steps = [inline(x.strip()) for x in ln[2:].split(' > ')]
            out.append('<div class="flow">' + '<em>→</em>'.join(f'<span>{s}</span>' for s in steps) + '</div>')
            i += 1; continue
        if ln.startswith('<'):
            buf = []
            while i < len(lines) and lines[i].strip():
                buf.append(lines[i]); i += 1
            out.append('\n'.join(buf)); continue
        if ln.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')]); i += 1
            head, body = rows[0], [r for r in rows[1:] if not re.match(r'^:?-+:?$', r[0])]
            t = '<table><thead><tr>' + ''.join(f'<th>{inline(c)}</th>' for c in head) + '</tr></thead><tbody>'
            t += ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in body)
            out.append(t + '</tbody></table>'); continue
        for pfx, cls in (('> ', 'note'), ('! ', 'warn')):
            if ln.startswith(pfx):
                buf = []
                while i < len(lines) and lines[i].startswith(pfx):
                    buf.append(lines[i][2:]); i += 1
                out.append(f'<div class="{cls}">' + ''.join(f'<p>{inline(b)}</p>' for b in buf) + '</div>')
                break
        else:
            m = re.match(r'^(- |\d+\. )', ln)
            if m:
                tag = 'ul' if m.group(1) == '- ' else 'ol'
                items = []
                while i < len(lines) and re.match(r'^(- |\d+\. )', lines[i]):
                    items.append(re.sub(r'^(- |\d+\. )', '', lines[i])); i += 1
                start = '' if tag == 'ul' else f' start="{m.group(1).rstrip(". ")}"'
                out.append(f'<{tag}{start}>' + ''.join(f'<li>{inline(x)}</li>' for x in items) + f'</{tag}>')
                continue
            buf = []
            while i < len(lines) and lines[i].strip() and not re.match(r'^(#|```|:::|- |\d+\. |> |! |\||<|~ )', lines[i]):
                buf.append(lines[i]); i += 1
            out.append('<p>' + inline(' '.join(buf)) + '</p>')
            continue
    return '\n'.join(out)

sections, topics = [], []
for f in sorted(HERE.glob('[0-9]*.md')):
    for block in re.split(r'^@@\s*', f.read_text(encoding='utf8'), flags=re.M)[1:]:
        head, _, rest = block.partition('\n---\n')
        meta = {'src': [], 'deep': []}
        for ln in head.strip().split('\n'):
            k, _, v = ln.partition(':')
            k, v = k.strip(), v.strip()
            if k == 'src':
                p = [x.strip() for x in v.split('|')]
                meta['src'].append({'label': p[0], 'path': p[1], **({'page': int(p[2])} if len(p) > 2 else {})})
            elif k == 'deep':
                p = [x.strip() for x in v.split('|')]
                meta['deep'].append({'label': p[0], 'href': p[1]})
            else:
                meta[k] = v
        if meta.get('kind') == 'section':
            sections.append({k: meta[k] for k in ('id', 'title', 'week', 'desc')})
            continue
        body, _, quiz = rest.partition('\n???\n')
        meta['body'] = md(body)
        meta['quiz'] = []
        for qa in re.split(r'^Q:\s*', quiz, flags=re.M)[1:]:
            q, _, a = qa.partition('\nA:')
            meta['quiz'].append([inline(q.strip()), inline(a.strip())])
        topics.append(meta)

# kiểm tra đường dẫn tới slide / trang có sẵn
root = OUT.parent
missing = []
for t in topics:
    for s in t['src']:
        if not (root / s['path']).exists(): missing.append((t['id'], s['path']))
    for d in t['deep']:
        if not (root / d['href'].split('#')[0]).exists(): missing.append((t['id'], d['href']))
    if t['sec'] not in {s['id'] for s in sections}: missing.append((t['id'], 'section ' + t['sec']))
if missing:
    print('MISSING:', *missing, sep='\n  ')

data = 'SECTIONS.push(...' + json.dumps(sections, ensure_ascii=False) + ');\nTOPICS.push(...' + json.dumps(topics, ensure_ascii=False) + ');'
data = data.replace('</', '<\\/')
shell = (HERE / 'shell.html').read_text(encoding='utf8')
OUT.write_text(shell.replace('<!--DATA-->', '<script>\n' + data + '\n</script>'), encoding='utf8')
print(f'{len(sections)} sections, {len(topics)} topics -> {OUT} ({OUT.stat().st_size//1024} KB)')
