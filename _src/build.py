"""DS플래닛 사이트 페이지 조립 (2026-11-21 멀티페이지 전환).
문구 수정은 _src/parts/*.html, 디자인은 assets/site.css, 동작은 assets/site.js에서 한다.
실행: python -I _src/build.py  → index.html, lookup/, reports/, pricing/, about/ 의 index.html
(_src 폴더는 GitHub Pages가 공개하지 않는다 — 밑줄로 시작하는 폴더)
"""
import os, sys, hashlib, json, html as html_lib
sys.stdout.reconfigure(encoding='utf-8')
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = f'{R}/_src/parts'
def part(n): return open(f'{P}/{n}.html', encoding='utf-8').read()

# 하위 페이지 배너 영상 (2026-11-24 리디자인) — slug: (파일, 영상 설명)
BANNERS = {
 'services':     ('gimje-wide-2026-09.jpg', '전북 김제 평야 · Sentinel-2 · 2026-09-08'),
 'lookup':       ('gimje-ndvi-2026-09.jpg', '김제 평야 식생지수(NDVI) · Sentinel-2 · 2026-09-08'),
 'reports':      ('gimje-2026-03.jpg', '김제 평야 3월 · Sentinel-2 · 2026-03-17'),
 'pricing':      ('gimje-2026-09.jpg', '김제 평야 · Sentinel-2 · 2026-09-08'),
 'about':        ('gimje-wide-2026-09.jpg', '전북 김제 평야 · Sentinel-2 · 2026-09-08'),
 'road':         ('gimje-road-2026-09.jpg', '전북 김제 농지와 도로 · Sentinel-2 · 2026-09-08'),
 'construction': ('pyeongtaek-wide-2026-11.jpg', '경기 평택 일대 · Sentinel-2 · 2026-11-07'),
 'apartments':   ('pyeongtaek-wide-2026-11.jpg', '경기 평택 일대 · Sentinel-2 · 2026-11-07'),
 'apartments/yongin-prugio-onecluster': ('yongin-namdong-2026-10.jpg', '경기 용인 처인구 남동 · Sentinel-2 · 2026-10-08'),
 'apartments/doosan-weve-central-yongin': ('yongin-samga-2026-10.jpg', '경기 용인 처인구 삼가동 · Sentinel-2 · 2026-10-08'),
 'apartments/anseong-ayang-yemizi': ('anseong-ayang-2026-10.jpg', '경기 안성 옥산동 아양지구 · Sentinel-2 · 2026-10-08'),
 'apartments/yongin-dunjeon-efete': ('yongin-dunjeon-2026-10.jpg', '경기 용인 처인구 포곡읍 · Sentinel-2 · 2026-10-08'),
 'privacy':      ('gimje-2026-03.jpg', '김제 평야 3월 · Sentinel-2 · 2026-03-17'),
 'terms':        ('gimje-2026-03.jpg', '김제 평야 3월 · Sentinel-2 · 2026-03-17'),
}
def intro(label, title, desc):
    """하위 페이지 맨 위 머리말 — 주제별 위성 영상 배너"""
    return f'''
<!-- PAGE INTRO (satellite banner) -->
<section class="hero page-hero" style="--banner:url(/assets/img/sat/__BANNER_IMG__);">
  <div class="page-hero-shade" aria-hidden="true"></div>
  <div class="inner">
    <div class="section-label">{label}</div>
    <h1>{title}</h1>
    <p>{desc}</p>
  </div>
  <div class="page-hero-tag">__BANNER_TAG__</div>
</section>
'''

# Chart.js + Leaflet은 조회 페이지에서만 필요
LOOKUP_LIBS = '''<script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js"></script>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
'''

PAGES = {
 '': ('DS플래닛 — 지번 하나로 내 땅 10년을 봅니다',
      ['hero', 'seasons', 'services', 'faq', 'cta']),
 'services': ('서비스 소개 — DS플래닛',
      [intro('서비스 영역', '위성 데이터로 답하는 세 가지 영역',
             'DS플래닛은 토지·도로·건물, 세 가지 영역에서 위성 관측 데이터를 분석하여 세금·투자·관리의 객관적 근거를 제공합니다.'),
       'services-overview', 'cta']),
 'lookup': ('농지전수조사 대응 — DS플래닛',
      [intro('농지 조사 대응', '농지전수조사, 위성 경작이력으로 대비하세요',
             '농사지은 사실을 설명할 자료가 필요할 때가 있습니다. 위성이 10년 동안 찍어 둔 경작 기록으로 미리 준비하세요.'),
       'lookup', 'why', 'service-detail', 'usecases']),
 'reports': ('리포트 소개 — DS플래닛',
      [intro('리포트', '분석 리포트',
             '위성 관측 데이터와 항공영상을 바탕으로, 대상 필지의 경작이력·건물 유무·토지 변화를 정리한 보고서를 제공합니다.'),
       'sample', 'howit', 'cta']),
 'pricing': ('요금 안내 — DS플래닛',
      [intro('요금 안내', '요금 안내',
             '간편 조회는 무료입니다. 정밀 리포트는 분석 범위에 따라 세 가지 패키지를 제공합니다.'),
       'pricing', 'cta']),
 'about': ('회사 소개 — DS플래닛',
      [intro('회사 소개', '회사 소개',
             'DS플래닛은 위성 데이터로 토지의 과거를 읽는 부동산 분석 서비스입니다. 동산건설주식회사의 위성 분석 사업 법인입니다.'),
       'faq', 'contact']),
 'road': ('도로 점용 진단 — DS플래닛',
      [intro('도로 점용 진단', '내 땅이 도로가 됐는데, 세금은 그대로?',
             '보상 없이 도로에 편입된 토지는 재산세 비과세 대상입니다. 위성으로 도로화 시점을 특정하고, 세무사를 연결합니다.'),
       'road-lookup', 'road', 'cta']),
 'construction': ('건설현장 모니터링 — DS플래닛',
      [intro('건설 모니터링', '건설 현장을 위성으로 감시합니다',
             '접근 허가 없이, 날씨와 무관하게, 전국·해외 어느 현장이든 정기적으로 공정률을 측정합니다. PF 대출 관리, 시공 검증, 경쟁사 벤치마킹까지.'),
       'const-lookup', 'const-ba', 'construction', 'cta']),
 'apartments': ('반도체 벨트 아파트 공정 지도 — DS플래닛',
      [intro('아파트 공정', '분양받은 아파트, 지금 몇 층까지 올라갔을까',
             '수원·용인·화성·평택·오산·안성·이천의 입주 예정 아파트를 위성으로 매달 점검합니다. 현장에 가지 않아도 공사 단계를 확인하세요.'),
       'apt-map', 'cta']),
 'apartments/yongin-prugio-onecluster': ('용인 푸르지오 원클러스터 1단지 공사 현황 (위성 사진) — DS플래닛',
      [intro('아파트 공정', '용인 푸르지오 원클러스터 1단지 공사 현황',
             '2027년 8월 입주 예정인 1단지가 어디까지 지어졌는지, 3년 치 위성 영상으로 정리했습니다. 2·3단지도 함께 봅니다.'),
       'apt-onecluster', 'cx-cta', 'cx-script']),
 'apartments/doosan-weve-central-yongin': ('두산위브더제니스 센트럴 용인 공사 현황 (위성 사진) — DS플래닛',
      [intro('아파트 공정', '두산위브더제니스 센트럴 용인<br>공사 현황',
             '2027년 3월 입주 예정인 삼가동 단지가 어디까지 지어졌는지, 3년 치 위성 영상으로 정리했습니다.'),
       'apt-doosan-central-yongin', 'cx-cta', 'cx-script']),
 'apartments/anseong-ayang-yemizi': ('안성 아양지구 금성백조 예미지 공사 현황 (위성 사진) — DS플래닛',
      [intro('아파트 공정', '안성 아양지구 금성백조 예미지<br>공사 현황',
             '2028년 6월 입주 예정인 안성 옥산동 단지가 어디까지 지어졌는지, 3년 치 위성 영상으로 정리했습니다.'),
       'apt-anseong-ayang-yemizi', 'cx-cta', 'cx-script']),
 'apartments/yongin-dunjeon-efete': ('용인 둔전역 에피트 공사 현황 (위성 사진) — DS플래닛',
      [intro('아파트 공정', '용인 둔전역 에피트<br>공사 현황',
             '2027년 7월 입주 예정인 포곡읍 금어리 단지가 어디까지 지어졌는지, 3년 치 위성 영상으로 정리했습니다.'),
       'apt-dunjeon-efete', 'cx-cta', 'cx-script']),
 'privacy': ('개인정보 처리방침 — DS플래닛',
      [intro('개인정보', '개인정보 처리방침',
             'DS플래닛이 어떤 정보를 왜 받고, 얼마나 보관하며, 어떻게 지우는지 알려 드립니다.'),
       'privacy']),
 'terms': ('이용약관 — DS플래닛',
      [intro('이용약관', '이용약관',
             'DS플래닛 무료 조회와 유료 리포트의 이용 조건, 분석 결과의 한계, 취소·환불 기준입니다.'),
       'terms']),
}

# 검색 결과에 나오는 페이지별 설명문 (2026-12-17, 전에는 모든 페이지가 같았다)
DESCS = {
 '': 'DS플래닛은 위성 데이터로 농지 경작이력, 토지 이용변화, 건설현장 모니터링을 제공합니다. 매수 전 원격 스크리닝으로 토지의 과거와 현재를 확인하세요.',
 'services': '건설·도로·토지 세 영역을 위성 10년 기록으로 분석합니다. 공사 진척 점검, 도로 편입 시점 확인, 농지 경작이력 리포트를 한눈에 비교하세요.',
 'lookup': '농지전수조사에 대비해 지번으로 내 농지의 10년 경작이력을 무료로 조회하세요. 자경 증명과 양도세 소명에 쓸 보조 자료를 위성 영상으로 정리합니다.',
 'reports': '위성과 항공영상으로 만든 토지 분석 리포트를 소개합니다. 농지 경작이력 샘플 리포트(PDF)를 바로 볼 수 있습니다.',
 'pricing': 'DS플래닛 요금 안내. 위성 간편 조회는 무료이고, 정밀 리포트는 분석 범위에 따라 세 가지 패키지로 제공합니다.',
 'about': 'DS플래닛 회사 소개와 자주 묻는 질문, 문의 안내입니다. 위성 데이터로 토지의 과거를 읽는 부동산 분석 서비스입니다.',
 'road': '보상 없이 도로가 된 내 땅, 재산세를 계속 내고 있나요? 위성 기록으로 도로가 된 시점을 추정하고 재산세 비과세 검토에 쓸 자료를 준비하세요.',
 'construction': '건설현장 공사 진행 상황을 위성으로 정기 점검합니다. 현장에 가지 않고도 부지 정리, 토공, 구조물 출현 시점을 지도에서 조회하세요.',
 'apartments/yongin-prugio-onecluster': '용인 푸르지오 원클러스터 1단지(2027년 8월 입주 예정) 공사 현황을 위성 사진으로 정리했습니다. 착공 전부터 골조까지 3년의 변화와 2·3단지 비교, 무료 리포트를 보세요.',
 'apartments/doosan-weve-central-yongin': '두산위브더제니스 센트럴 용인(삼가동, 2027년 3월 입주 예정) 공사 현황을 위성 사진으로 정리했습니다. 부지 조성부터 골조, 마감까지 3년의 변화를 확인하세요.',
 'apartments/anseong-ayang-yemizi': '안성 아양지구 B-2블록 금성백조 예미지(옥산동, 2028년 6월 입주 예정) 공사 현황을 위성 사진으로 정리했습니다. 빈 땅에서 골조가 올라가기까지 3년의 변화를 확인하세요.',
 'apartments/yongin-dunjeon-efete': '용인 둔전역 에피트(처인구 포곡읍 금어리, 2027년 7월 입주 예정) 공사 현황을 위성 사진으로 정리했습니다. 빈 땅에서 골조가 서기까지 3년의 변화를 확인하세요.',
 'privacy': 'DS플래닛이 어떤 정보를 왜 받고, 얼마나 보관하며, 어떻게 지우는지 알려 드리는 개인정보 처리방침입니다.',
 'terms': 'DS플래닛 무료 조회와 유료 리포트의 이용 조건, 분석 결과의 한계, 취소·환불 기준을 담은 이용약관입니다.',
}

# 아파트 단지 표를 본문에 미리 넣는다 — 검색엔진이 단지 이름을 읽게 (2026-12-17).
# 화면에서는 assets/apt.js가 같은 내용으로 다시 그린다. 단계 이름·색은 apt.js의 STAGE와 맞출 것.
APT = json.load(open(f'{R}/assets/data/apt-belt.json', encoding='utf-8'))
STAGE = {'base': ('기초·터파기', '#F59E0B'), 'rise': ('골조 상승', '#F46D43'), 'top': ('골조 완료', '#3B82F6'),
         'finish': ('마감 단계', '#22A55B'), 'hold': ('판독 보류', '#94A3B8')}
def apt_rows():
    e, out = html_lib.escape, []
    for it in sorted(APT['items'], key=lambda i: i['movein']):
        label, color = STAGE[it['stage']]
        out.append(f'<tr><td><a href="javascript:void(0)" data-id="{e(it["id"])}">{e(it["name"])}</a></td><td>{e(it["city"])}</td>'
                   f'<td>{it["units"]:,}</td><td>{it["movein"].replace("-", ".")}</td>'
                   f'<td><span class="apt-dot" style="background:{color}"></span>{label}</td><td>{e(it["rise_start"] or "-")}</td></tr>')
    return '\n'.join(out)
DESCS['apartments'] = (f'{"·".join(APT["cities"])} 입주 예정 아파트 {len(APT["items"])}개 단지의 공사 현황을 위성으로 점검합니다. '
                       '용인 푸르지오 원클러스터, 두산위브더제니스 센트럴 용인 등 단지별 골조 단계와 입주 예정월을 확인하세요.')

# 단지별 페이지: 주소 → (그래프 자료, 공유 그림이 있는 폴더). 새 단지는 BANNERS·PAGES·DESCS·CX·apt.js의 PAGE·sitemap.xml에 더한다.
CX = {'apartments/yongin-prugio-onecluster': ('apt-yongin-onecluster.json', 'onecluster'),
      'apartments/doosan-weve-central-yongin': ('apt-doosan-central-yongin.json', 'doosan-central-yongin'),
      'apartments/anseong-ayang-yemizi': ('apt-anseong-ayang-yemizi.json', 'anseong-ayang-yemizi'),
      'apartments/yongin-dunjeon-efete': ('apt-yongin-dunjeon-efete.json', 'yongin-dunjeon-efete')}
# 단지별 페이지의 레이더 그래프·표 (2026-12-17) — 자료는 assets/data/apt-<단지>.json
def cx_chart(d, w, h, cls, every):
    L, R_, T, B = 34, 62, 12, 30; n = len(d['quarters'])
    X = lambda i: L + (w - L - R_) * i / (n - 1); Y = lambda v: T + (h - T - B) * (1 - v / 100)
    o = [f'<svg class="{cls}" viewBox="0 0 {w} {h}" role="img" aria-label="{d["aria"]}">']
    for v in (0, 25, 50, 75, 100):
        o.append(f'<line x1="{L}" x2="{w - R_}" y1="{Y(v):.1f}" y2="{Y(v):.1f}" stroke="{"#9AA89C" if v == 0 else "#E6ECE4"}"/><text x="{L - 7}" y="{Y(v) + 4:.1f}" text-anchor="end">{v}</text>')
    for i, q in enumerate(d['quarters']):
        if i % every == 0: o.append(f'<text x="{X(i):.1f}" y="{h - 8}" text-anchor="middle">{q}</text>')
    o.append(f'<line class="cx-cross" y1="{T}" y2="{h - B}" stroke="#5A7260" stroke-dasharray="3 3" style="display:none"/>')
    for s in d['series']:
        pts = ' '.join(f'{X(i):.1f},{Y(v):.1f}' for i, v in enumerate(s['v']))
        o.append(f'<polyline points="{pts}" fill="none" stroke="{s["color"]}" stroke-width="2" stroke-linejoin="round"/>'
                 f'<circle cx="{X(n - 1):.1f}" cy="{Y(s["v"][-1]):.1f}" r="4.5" fill="{s["color"]}" stroke="#fff" stroke-width="2"/>'
                 + (f'<text class="end" x="{X(n - 1) + 9:.1f}" y="{Y(s["v"][-1]) + 4:.1f}">{s["name"]}</text>' if len(d['series']) > 1 else ''))
    step = (w - L - R_) / (n - 1)
    o += [f'<rect class="cx-hit" data-x="{X(i):.1f}" x="{X(i) - step / 2:.1f}" y="{T}" width="{step:.1f}" height="{h - T - B}" fill="transparent"/>' for i in range(n)]
    return ''.join(o) + '</svg>'
def cx_fill(body, f):
    d = json.load(open(f'{R}/assets/data/{f}', encoding='utf-8'))
    assert all(len(s['v']) == len(d['quarters']) for s in d['series'])
    table = ('<table class="apt-table cx-info"><thead><tr><th>시기</th>' + ''.join(f'<th>{s["name"]} (%)</th>' for s in d['series']) + '</tr></thead><tbody>'
             + ''.join(f'<tr><th scope="row">{q}</th>' + ''.join(f'<td>{s["v"][i]}</td>' for s in d['series']) + '</tr>' for i, q in enumerate(d['quarters'])) + '</tbody></table>')
    for k, v in {'{{LEGEND}}': ('<div class="cx-legend">' + ''.join(f'<span><i style="background:{s["color"]}"></i>{s["name"]}</span>' for s in d['series']) + '</div>') if len(d['series']) > 1 else '',
                 '{{CHART}}': cx_chart(d, 940, 340, 'cx-svg-d', 1) + cx_chart(d, 360, 260, 'cx-svg-m', 4),
                 '{{TABLE}}': table, '{{DATA}}': json.dumps({k: d[k] for k in ('quarters', 'series')}, ensure_ascii=False)}.items():
        assert body.count(k) == 1, k
        body = body.replace(k, v)
    return body

head, nav, footer = part('head'), part('nav'), part('footer')  # 로그인 창은 assets/auth.js가 그린다(옛 auth-modal.html은 쓰지 않음)
def ver(f): return hashlib.md5(open(f'{R}/assets/{f}', 'rb').read()).hexdigest()[:8]
head = head.replace('/assets/site.css"', f'/assets/site.css?v={ver("site.css")}"')
js_ver = ver('site.js')
auth = f'<script src="/assets/auth.js?v={ver("auth.js")}"></script>\n'

for slug, (title, blocks) in PAGES.items():
    path = f'/{slug}/' if slug else '/'
    body = ''.join(b if b.lstrip().startswith('<') else part(b) for b in blocks)
    libs = LOOKUP_LIBS if slug in ('lookup', 'road', 'construction') else ''
    if slug == 'apartments':
        libs = LOOKUP_LIBS.split('\n', 1)[1] + f'<script src="/assets/apt.js?v={ver("apt.js")}"></script>\n'
    if slug == 'apartments':
        assert body.count('<tbody></tbody>') == 1
        body = body.replace('<tbody></tbody>', '<tbody>' + apt_rows() + '</tbody>')
    if slug in CX: body = cx_fill(body, CX[slug][0])
    html = (head.replace('{TITLE}', title).replace('{PATH}', path).replace('{DESC}', DESCS[slug])
            + '</head>\n<body>\n' + nav + body + footer + auth
            + libs
            + f'<script src="/assets/site.js?v={js_ver}"></script>\n</body>\n</html>\n')
    if slug in CX:  # 단지 페이지는 공유했을 때 단지 이름과 영상이 보이게
        html = html.replace('content="DS플래닛 — 위성으로 보는 토지의 진실"', f'content="{title}"')
        html = html.replace('https://dssat.co.kr/og-image.png', f'https://dssat.co.kr/assets/img/apt/{CX[slug][1]}/og.jpg')
    img, tag = BANNERS.get(slug, ('gimje-2026-09.jpg', 'Sentinel-2'))
    html = html.replace('__BANNER_IMG__', img).replace('__BANNER_TAG__', tag)
    d = f'{R}/{slug}' if slug else R; os.makedirs(d, exist_ok=True)
    open(f'{d}/index.html', 'w', encoding='utf-8', newline='\n').write(html)
    print(f'  {"/" + slug if slug else "/":<12} {len(html) // 1024:>3} KB')
# 404 페이지 (GitHub Pages는 루트의 404.html을 쓴다, 2026-12-08)
NF_LINKS = [('/', '홈'), ('/lookup/', '무료 간편 조회'), ('/pricing/', '요금 안내'), ('/about/#contact', '문의하기')]
nf = (intro('404', '페이지를 찾을 수 없습니다',
            '주소가 바뀌었거나 없는 페이지입니다. 아래에서 원하는 서비스로 이동하세요.')
      + '<section class="section"><div class="inner" style="display:flex;gap:12px;flex-wrap:wrap;">'
      + ''.join(f'<a class="btn {"btn-primary" if i == 0 else "btn-outline"}" href="{h}">{t}</a>'
                for i, (h, t) in enumerate(NF_LINKS))
      + '</div></section>')
html = (head.replace('{TITLE}', '페이지를 찾을 수 없습니다 — DS플래닛').replace('{PATH}', '/').replace('{DESC}', DESCS[''])
        + '<meta name="robots" content="noindex">\n</head>\n<body>\n' + nav + nf + footer + auth
        + f'<script src="/assets/site.js?v={js_ver}"></script>\n</body>\n</html>\n')
html = html.replace('__BANNER_IMG__', 'gimje-2026-03.jpg').replace('__BANNER_TAG__', '김제 평야 · Sentinel-2')
open(f'{R}/404.html', 'w', encoding='utf-8', newline='\n').write(html)
print('  /404.html')
print('Done.')
