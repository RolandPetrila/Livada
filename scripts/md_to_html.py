"""Convert species MD files to HTML tab content for Livada Dashboard.

Doua moduri:
- implicit (istoric): sectiunile A–G → scripts/html_output/<tab>.html (lipire manuala in index.html);
- `--fragmente` (AU-3-1, 2026-12-03): sectiunile I–Y ale celor 20 de specii → public/specii/<tab>.html,
  incarcate la cerere in aplicatie + versiunea lor scrisa in public/sw.js (memoria offline).
  Ruleaza: python -I scripts/md_to_html.py --fragmente  (dupa orice modificare in content/*.md).
  NU rula `npm run build` local; generatorul scrie doar public/specii/ si blocul SPECII din sw.js.
"""
import hashlib
import html as html_lib
import json
import re
import sys
import os

# Fisier content/<nume>.md → id tab in index.html (cele 20 de specii)
SPECII = {
    'Cires': 'cires',
    'Visin': 'visin',
    'Cais': 'cais',
    'Piersic': 'piersic',
    'Prun': 'prun',
    'Migdal': 'migdal',
    'Par_Clapp': 'par-clapp',
    'Par_Williams': 'par-williams',
    'Par_Hosui': 'par-hosui',
    'Par_Napoca': 'par-napoca',
    'Mar_Florina': 'mar-florina',
    'Mar_Golden_Spur': 'mar-golden',
    'Zmeur': 'zmeur',
    'Zmeur_Galben_Remontant': 'zmeur-galben',
    'Mur': 'mur',
    'Mur_Copac': 'mur-copac',
    'Afin': 'afin',
    'Alun': 'alun',
    'Rodiu': 'rodiu',
    'Kaki': 'kaki',
}
LITERE_FRAGMENTE = 'IJKLMNOPQRSTUVWXY'
MARKER = '<!--livada-iy:{tab}-->'


def md_to_html(md_text, tab_id, letters='ABCDEFG', strict=False, footer=True, collapsed=False):
    """Convert markdown content to dashboard HTML.

    strict=True: doar sectiunile `## <litera>.` din `letters` intra in rezultat (introducerea si
    celelalte titluri `## ` sunt sarite), textul e escapat HTML, `---` si `> text` sunt tratate.
    collapsed=True: sectiunile pornesc pliate (titlu + corp cu clasa `collapsed`).
    """
    lines = md_text.split('\n')
    skipping = strict
    html_parts = []
    in_section = False
    in_table = False
    in_list = False
    in_ol = False
    table_rows = []
    list_items = []
    current_section_body = []

    def flush_list():
        nonlocal in_list, in_ol, list_items
        if list_items:
            tag = 'ol' if in_ol else 'ul'
            items = ''.join(f'  <li>{format_inline(item)}</li>\n' for item in list_items)
            current_section_body.append(f'<{tag}>\n{items}</{tag}>\n')
            list_items = []
            in_list = False
            in_ol = False

    def flush_table():
        nonlocal in_table, table_rows
        if table_rows:
            html = '<div class="table-wrap"><table>\n'
            for i, row in enumerate(table_rows):
                cells = [c.strip() for c in row.split('|')[1:-1]]
                if i == 0:
                    html += '<tr>' + ''.join(f'<th>{format_inline(c)}</th>' for c in cells) + '</tr>\n'
                elif i == 1:
                    continue  # separator row
                else:
                    html += '<tr>' + ''.join(f'<td>{format_inline(c)}</td>' for c in cells) + '</tr>\n'
            html += '</table></div>\n'
            current_section_body.append(html)
            table_rows = []
            in_table = False

    def close_section():
        nonlocal in_section
        flush_list()
        flush_table()
        if in_section and current_section_body:
            html_parts.append(''.join(current_section_body))
            html_parts.append('</div>\n</div>\n\n')
            current_section_body.clear()
            in_section = False

    def format_inline(text):
        """Convert inline markdown to HTML."""
        if strict:
            text = html_lib.escape(text, quote=False)
        # Bold
        text = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', text)
        # Italic
        text = re.sub(r'\*(.+?)\*', r'<em>\1</em>', text)
        # Inline code
        text = re.sub(r'`(.+?)`', r'<code>\1</code>', text)
        return text

    for i, line in enumerate(lines):
        stripped = line.strip()

        # Skip main title (# SPECIE)
        if stripped.startswith('# ') and not stripped.startswith('## '):
            if i < 5:  # Only skip the first title
                continue

        # Section headers (## <litera>. din `letters`)
        section_match = re.match(r'^## ([A-Z])\.\s*(.*)', stripped)
        if section_match and section_match.group(1) in letters:
            close_section()
            skipping = False
            letter = section_match.group(1)
            title = section_match.group(2)
            in_section = True
            cls = ' collapsed' if collapsed else ''
            html_parts.append(f'<div class="section">\n')
            html_parts.append(f'  <h2 class="section-title{cls}">{letter}. {format_inline(title)}</h2>\n')
            html_parts.append(f'  <div class="section-body{cls}">\n')
            continue
        if strict and stripped.startswith('## '):
            # alta sectiune (A–H, Z, titluri fara litera) → sarita pana la urmatoarea din `letters`
            close_section()
            skipping = True
            continue
        if strict and skipping:
            continue
        if strict and re.match(r'^(-{3,}|\*{3,}|_{3,})$', stripped):
            flush_list()
            flush_table()
            continue
        if strict and stripped.startswith('>') and not stripped.startswith('> **') and not stripped.startswith('>**'):
            flush_list()
            flush_table()
            text = stripped.lstrip('>').strip()
            if text:
                current_section_body.append(f'<div class="alert alert-info">{format_inline(text)}</div>\n')
            continue

        # Sub-headers
        if stripped.startswith('### '):
            flush_list()
            flush_table()
            title = stripped[4:]
            current_section_body.append(f'<h3>{format_inline(title)}</h3>\n')
            continue

        if stripped.startswith('#### '):
            flush_list()
            flush_table()
            title = stripped[5:]
            current_section_body.append(f'<h4>{format_inline(title)}</h4>\n')
            continue

        # Alert boxes
        if stripped.startswith('> **') or stripped.startswith('>**'):
            flush_list()
            flush_table()
            text = stripped.lstrip('> ').strip()
            alert_type = 'info'
            lower = text.lower()
            if any(w in lower for w in ['atentie', 'atenție', 'risc', 'pericol', 'critic', 'greseal', 'greșeal', 'nu ', 'interzis', 'obligatori']):
                alert_type = 'danger'
            elif any(w in lower for w in ['important', 'sfat', 'recomand', 'tip']):
                alert_type = 'warning'
            elif any(w in lower for w in ['verdict', 'bine', 'succes', 'avantaj', 'ideal']):
                alert_type = 'success'
            current_section_body.append(f'<div class="alert alert-{alert_type}">{format_inline(text)}</div>\n')
            continue

        # Simpler alert detection for lines starting with special markers
        if stripped.startswith('⚠') or stripped.startswith('🚫') or stripped.startswith('ATENTIE') or stripped.startswith('ATENȚIE'):
            flush_list()
            flush_table()
            current_section_body.append(f'<div class="alert alert-danger">{format_inline(stripped)}</div>\n')
            continue

        if stripped.startswith('✅') or stripped.startswith('VERDICT'):
            flush_list()
            flush_table()
            current_section_body.append(f'<div class="alert alert-success">{format_inline(stripped)}</div>\n')
            continue

        # Tables
        if stripped.startswith('|') and '|' in stripped[1:]:
            flush_list()
            if stripped.replace('|', '').replace('-', '').replace(' ', '').replace(':', '') == '':
                # Separator row
                table_rows.append(stripped)
                continue
            if not in_table:
                in_table = True
            table_rows.append(stripped)
            continue
        elif in_table:
            flush_table()

        # Ordered lists
        ol_match = re.match(r'^(\d+)\.\s+(.*)', stripped)
        if ol_match:
            flush_table()
            if not in_ol:
                flush_list()
                in_ol = True
                in_list = True
            list_items.append(ol_match.group(2))
            continue

        # Unordered lists
        if stripped.startswith('- ') or stripped.startswith('* '):
            flush_table()
            if in_ol:
                flush_list()
            if not in_list:
                in_list = True
            list_items.append(stripped[2:])
            continue

        # Continuation of list item (indented)
        if (in_list or in_ol) and line.startswith('  ') and stripped:
            if list_items:
                list_items[-1] += ' ' + stripped
            continue

        # Empty line
        if not stripped:
            flush_list()
            flush_table()
            continue

        # Regular paragraph
        flush_list()
        flush_table()
        if in_section:
            current_section_body.append(f'<p>{format_inline(stripped)}</p>\n')

    close_section()

    if not footer:
        return ''.join(html_parts)

    # Add footer
    html_parts.append('<div class="section">\n')
    html_parts.append('  <p style="color:var(--text-dim);font-size:0.82rem;"><em>Consulta un specialist agronom pentru cazul tau specific. Dozele sunt orientative — citeste MEREU eticheta produsului.</em></p>\n')
    html_parts.append('</div>\n')

    return ''.join(html_parts)


def process_file(md_path, tab_id):
    """Read MD file and return HTML tab content."""
    with open(md_path, 'r', encoding='utf-8') as f:
        md_text = f.read()
    return md_to_html(md_text, tab_id)


def _lf(text):
    return text.replace(chr(13) + chr(10), chr(10))


def genereaza_fragmente(root, doar_verifica=False):
    """Scrie public/specii/<tab>.html (I–Y) pentru cele 20 de specii + blocul SPECII din sw.js.

    doar_verifica=True: nu scrie nimic; intoarce lista fisierelor care ar trebui regenerate.
    """
    invechite = []
    content_dir = os.path.join(root, 'content')
    out_dir = os.path.join(root, 'public', 'specii')
    os.makedirs(out_dir, exist_ok=True)
    h = hashlib.sha256()
    files = []
    for name, tab_id in SPECII.items():
        with open(os.path.join(content_dir, f'{name}.md'), 'r', encoding='utf-8') as f:
            md_text = f.read().replace('\r\n', '\n')
        body = md_to_html(md_text, tab_id, letters=LITERE_FRAGMENTE, strict=True,
                          footer=False, collapsed=True)
        litere = re.findall(r'<h2 class="section-title collapsed">([A-Z])\.', body)
        if not litere:
            raise SystemExit(f'EROARE: {name}.md nu are sectiuni I–Y')
        frag = MARKER.format(tab=tab_id) + '\n' + body
        path = os.path.join(out_dir, f'{tab_id}.html')
        old = open(path, encoding='utf-8').read() if os.path.exists(path) else None
        if old != frag and doar_verifica:
            invechite.append(f'public/specii/{tab_id}.html')
        elif old != frag:  # scriere doar la schimbare
            with open(path, 'w', encoding='utf-8', newline='\n') as f:
                f.write(frag)
        h.update(frag.encode('utf-8'))
        files.append(f'/specii/{tab_id}.html')
        print(f'OK: {name} -> specii/{tab_id}.html ({len(frag.encode())} B, {"".join(litere)})')

    versiune = h.hexdigest()[:12]
    sw_path = os.path.join(root, 'public', 'sw.js')
    with open(sw_path, encoding='utf-8', newline='') as f:
        sw = f.read()
    nl = '\r\n' if '\r\n' in sw else '\n'
    bloc = nl.join([
        '// SPECII:start (generat de scripts/md_to_html.py --fragmente; nu edita manual)',
        f'const SPECII_VERSION = "{versiune}";',
        f'const SPECII_FILES = {json.dumps(files)};',
        '// SPECII:end',
    ])
    nou, n = re.subn(r'// SPECII:start.*?// SPECII:end', lambda m: bloc, sw, flags=re.S)
    if n != 1:
        raise SystemExit('EROARE: blocul // SPECII:start … // SPECII:end lipseste din public/sw.js')
    if _lf(nou) != _lf(sw) and doar_verifica:
        invechite.append('public/sw.js (SPECII_VERSION)')
    elif nou != sw:
        with open(sw_path, 'w', encoding='utf-8', newline='') as f:
            f.write(nou)
    print(f'SPECII_VERSION = {versiune} ({len(files)} fisiere)')
    return invechite


# ---------- AU-3-2: sectiunile A–H din index.html generate din content/*.md ----------
# Tab-urile ale caror A–H vin din generator (`--ah` le rescrie, `--verifica` le compara).
# Celelalte 8 specii au A–H scris direct in index.html, ~95% identic cu MD (audit 2026-12) — nu se ating.
# zmeur-galben (AU-3-5): A–G identice cu MD; H diferea (tab 04-05 vs MD 04-07) → H unificat in MD, apoi generat.
AH_GENERATE = [
    'migdal', 'par-clapp', 'par-williams', 'par-hosui', 'par-napoca',
    'mar-florina', 'mar-golden', 'zmeur', 'zmeur-galben', 'mur', 'afin', 'alun',
]
LITERE_AH = 'ABCDEFGH'
_TAB_RE = re.compile(r'<div class="tab-content" id="([^"]+)">')
# litera + cifra optionala: Mar Florina avea C1/C2 ca sectiuni separate (in MD sunt ### sub C)
_SEC_AH_RE = re.compile(r'<div class="section">\s*<h2 class="section-title[^"]*">\s*([A-H])\d?\.')


def _div_end(text, start):
    """Pozitia de dupa `</div>`-ul care inchide `<div` de la `start` (numara imbricarile)."""
    depth = 0
    for m in re.finditer(r'<div\b|</div>', text[start:]):
        depth += 1 if m.group(0) != '</div>' else -1
        if depth == 0:
            return start + m.end()
    raise SystemExit(f'EROARE: div neinchis la pozitia {start}')


def inlocuieste_ah(html_text, tab_id, generated):
    """Inlocuieste sectiunile A–H ale tab-ului cu `generated`; restul tab-ului ramane neatins."""
    tabs = [(m.start(), m.group(1)) for m in _TAB_RE.finditer(html_text)]
    idx = [t for _, t in tabs].index(tab_id)
    t_start = tabs[idx][0]
    t_end = _div_end(html_text, t_start)
    region = html_text[t_start:t_end]
    spans = []
    for m in _SEC_AH_RE.finditer(region):
        spans.append((m.start(), _div_end(region, m.start()), m.group(1)))
    litere = ''.join(s[2] for s in spans)
    if not spans or list(litere) != sorted(litere):
        raise SystemExit(f'EROARE: {tab_id}: sectiuni A–H neasteptate ({litere})')
    nl = '\r\n' if '\r\n' in html_text else '\n'
    # fara randuri goale in bloc → regenerarea repetata da exact acelasi text (idempotent)
    bloc = nl.join('        ' + ln for ln in generated.split('\n') if ln.strip())
    out, pos = [], 0
    for i, (a, b, _) in enumerate(spans):
        out.append(region[pos:a])
        if i == 0:
            out.append(bloc.lstrip(' '))
        else:
            # sterge spatiile si rândurile goale ramase in locul sectiunii eliminate
            out[-1] = out[-1].rstrip(' \t\r\n')
        pos = b
    out.append(region[pos:])
    return html_text[:t_start] + ''.join(out) + html_text[t_end:]


def genereaza_ah(root, doar_verifica=False):
    """Rescrie A–H in public/index.html pentru tab-urile din AH_GENERATE (din content/*.md)."""
    path = os.path.join(root, 'public', 'index.html')
    with open(path, encoding='utf-8', newline='') as f:
        original = f.read()
    text = original
    nume = {t: n for n, t in SPECII.items()}
    for tab in AH_GENERATE:
        with open(os.path.join(root, 'content', nume[tab] + '.md'), encoding='utf-8') as f:
            md_text = f.read().replace('\r\n', '\n')
        gen = md_to_html(md_text, tab, letters=LITERE_AH, strict=True, footer=False)
        text = inlocuieste_ah(text, tab, gen)
    if doar_verifica:
        return [] if text == original else ['public/index.html (A–H: ' + ', '.join(AH_GENERATE) + ')']
    if text != original:
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(text)
    print(f'A–H regenerate: {len(AH_GENERATE)} tab-uri, index.html {len(original)} → {len(text)} caractere')
    return []


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    _root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
    if '--fragmente' in sys.argv:
        genereaza_fragmente(_root)
        sys.exit(0)
    if '--ah' in sys.argv:
        genereaza_ah(_root)
        sys.exit(0)
    if '--verifica' in sys.argv:
        # folosit de tests/specii-iy.test.js: iesire 1 daca fragmentele / A–H generate nu corespund cu content/*.md
        stale = genereaza_fragmente(_root, doar_verifica=True) + genereaza_ah(_root, doar_verifica=True)
        for x in stale:
            print('INVECHIT:', x)
        sys.exit(1 if stale else 0)

    content_dir = os.path.join(os.path.dirname(__file__), '..', 'content')
    output_dir = os.path.join(os.path.dirname(__file__), 'html_output')
    os.makedirs(output_dir, exist_ok=True)

    species = {
        'Cais': 'cais',
        'Rodiu': 'rodiu',
        'Piersic': 'piersic',
        'Prun': 'prun',
        'Cires': 'cires',
        'Visin': 'visin',
    }

    for name, tab_id in species.items():
        md_path = os.path.join(content_dir, f'{name}.md')
        if os.path.exists(md_path):
            html = process_file(md_path, tab_id)
            out_path = os.path.join(output_dir, f'{tab_id}.html')
            with open(out_path, 'w', encoding='utf-8') as f:
                f.write(html)
            print(f'OK: {name} -> {out_path} ({len(html)} bytes)')
        else:
            print(f'SKIP: {md_path} not found')
