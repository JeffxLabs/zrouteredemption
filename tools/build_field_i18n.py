#!/usr/bin/env python3
"""Build the per-language dictionaries in data/i18n_field/<lang>.json for all 11 non-English languages.

Usage:
  python3 tools/build_field_i18n.py [ARCHIVE_DIR]

Sources, later ones win: the client's own language files, the rows in i18n.js, data/ui_i18n/<page>.json, CHROME_ROWS
below, and data/ui_i18n/curated/*.json. tools/prune_i18n.mjs then keeps the entries that the text on the pages
(data/ui_i18n/site_text.json, see tools/crawl_text.py) and in data/*.json needs. Keys are described in assets/i18n-core.mjs.
"""
import json
import re
import subprocess
import sys
import tempfile
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from simplified_chinese import mainland, simplify

ROOT = Path(__file__).resolve().parent.parent
ARCHIVE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "backups/zroute-post-launch-V202612221423"
LIVE_JSON = ARCHIVE / "extracted-live/Json"
UI = ROOT / "data/ui_i18n"
LANGS = ["fr", "ru", "tr", "pl", "es", "pt", "de", "ko", "ja", "zh", "th"]  # the column order of CHROME_ROWS
I18N_JS = ["fr", "ru", "tr", "pl", "es", "pt", "de", "ko", "ja", "zh"]

TAG_RE = re.compile(r"<[^<>]*>")
TOKEN_RE = re.compile(r"\{\d+\}|(?<!<)\d+(?:[.,:]\d+)*")  # not the 0 of <0/>
ROMAN_MAP = str.maketrans({chr(0x2160 + i): r for i, r in enumerate("I II III IV V VI VII VIII IX X XI XII".split())})
TRAD_ONLY = set("體臺發現國學車馬門萬與為這樣說話裏後點數據戰龍風長時開關東業無會來從經過對問題書務線愛聲頭號飛單買滿觀廣場圖寶貝報導選擇結業質驗邊進隊員帶據傳轉總讓壓權類觀聽歡樂區處張並變難強職斷還選認負產種術際館顯寫戶條費軍連華陽陰語勝盡遠尋過聯斬")

def clean(value):
    return " ".join(TAG_RE.sub("", str(value or "").translate(ROMAN_MAP).replace("\\n", " ")).split())


def client_text(suffix):
    """All client strings of one language; the hot-update file is applied last, as in the client."""
    out = {}
    for path in sorted(LIVE_JSON.glob(f"lang_*_{suffix}.json"), key=lambda p: ("hotUpdate" in p.name, p.name)):
        for row in json.loads(path.read_text(encoding="utf-8")).get("datas", []):
            if isinstance(row, dict) and row.get("id") and row.get(suffix):
                out[str(row["id"])] = str(row[suffix])
    return out


def with_lines(english, translated):
    """Both languages cleaned. Texts of several lines are also offered line by line, without their "1." numbers."""
    pairs = {}
    for key, source in english.items():
        if key not in translated:
            continue
        pairs[key] = clean(source), clean(translated[key])
        lines = [[clean(re.sub(r"^\s*\d+[.、．]\s*", "", x)) for x in re.split(r"\\n|\n", t) if x.strip()] for t in (source, translated[key])]
        if 1 < len(lines[0]) == len(lines[1]):
            pairs.update({f"{key}#{i}": pair for i, pair in enumerate(zip(*lines))})
    return {k: a for k, (a, _) in pairs.items()}, {k: b for k, (_, b) in pairs.items()}


def as_template(english, translated):
    """Number both texts the way the site does; None when the translation words a number differently."""
    tokens = TOKEN_RE.findall(english)
    if not tokens:
        return english, translated
    count = iter(range(len(tokens)))
    key = TOKEN_RE.sub(lambda m: f"{{{next(count)}}}", english)
    free = defaultdict(list)
    for i, token in enumerate(tokens):
        free[token].append(i)
    left = set(range(len(tokens)))

    def swap(match):
        slots = free.get(match[0])
        if not slots:
            return match[0]
        slot = slots.pop(0) if len(slots) > 1 else slots[0]
        left.discard(slot)
        return f"{{{slot}}}"
    value = TOKEN_RE.sub(swap, translated)
    return None if left else (key, value)


def official_pairs(english, translated):
    votes = defaultdict(Counter)
    for key, source in english.items():
        target = translated.get(key)
        if not target or not re.search(r"[A-Za-z]{2}", source):
            continue
        pair = as_template(source, target)
        if pair:
            votes[pair[0]][pair[1]] += 1
            words = re.sub(r"\{\d+\}", " ", pair[0]).split()
            names = re.findall(r"\{\d+\}", source)
            if len(words) >= 4 and 0 < len(set(names)) <= 5 and len(TOKEN_RE.findall(source)) == len(names):
                # The client also puts names in these slots, so offer the phrase with text slots as well.
                slot = {n: f"{{{'abcde'[i]}}}" for i, n in enumerate(dict.fromkeys(names))}
                votes[re.sub(r"\{\d+\}", lambda m: slot[m[0]], source)][re.sub(r"\{\d+\}", lambda m: slot.get(m[0], m[0]), target)] += 1
    return {key: counter.most_common(1)[0][0] for key, counter in votes.items()}


def page_rows():
    """The rows of i18n.js, which only the older pages could use before."""
    text = (ROOT / "i18n.js").read_text(encoding="utf-8")
    block = text[text.index("const ROWS = [") + 13:]
    lines = (line.strip().rstrip(",") for line in block[:block.index("\n  ];")].splitlines())
    rows = [json.loads(line) for line in lines if line.startswith("[") and line.endswith("]")]
    return {row[0]: dict(zip(I18N_JS, row[1:])) for row in rows}


def curated():
    """(English, {language: text}) from the older page dictionaries and data/ui_i18n/curated."""
    yield from page_rows().items()
    for path in sorted(UI.glob("*.json")):
        strings = json.loads(path.read_text(encoding="utf-8"))
        if "strings" in strings:
            yield from strings["strings"].items()
    for english, row in CHROME_ROWS.items():
        yield english, dict(zip(LANGS, row))
    for path in sorted((UI / "curated").glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        for word in data.get("same", []):
            yield word, dict.fromkeys(LANGS, word)
        for english, row in data["rows"].items():
            if len(row) != len(LANGS):
                raise ValueError(f"{path.name}: {english!r} has {len(row)} translations, not {len(LANGS)}")
            yield english, dict(zip(LANGS, row))


# Curated shared UI chrome, tool navigation, profile drawer, Command Palette, maps & calculators
# Order: [fr, ru, tr, pl, es, pt, de, ko, ja, zh, th]
CHROME_ROWS = {
    "Search": ["Rechercher", "Поиск", "Ara", "Szukaj", "Buscar", "Pesquisar", "Suchen", "검색", "検索", "搜索", "ค้นหา"],
    "Search tools, heroes, cities, formulas…": ["Rechercher outils, héros, villes, formules…", "Поиск инструментов, героев, городов, формул…", "Araçları, kahramanları, şehirleri, formülleri ara…", "Szukaj narzędzi, bohaterów, miast, formuł…", "Buscar herramientas, héroes, ciudades, fórmulas…", "Pesquisar ferramentas, heróis, cidades, fórmulas…", "Tools, Helden, Städte, Formeln suchen…", "도구, 영웅, 도시, 공식 검색…", "ツール、ヒーロー、都市、数式を検索…", "搜索工具、英雄、城市、公式…", "ค้นหาเครื่องมือ ฮีโร่ เมือง สูตรคำนวณ…"],
    "Commander Profile": ["Profil du Commandant", "Профиль командира", "Komutan Profili", "Profil Dowódcy", "Perfil de Comandante", "Perfil do Comandante", "Kommandantenprofil", "사령관 프로필", "指揮官プロフィール", "指挥官档案", "โปรไฟล์ผู้บัญชาการ"],
    "Syncs automatically across all calculators on this device.": ["Synchronisé automatiquement sur tous les calculateurs de cet appareil.", "Автоматически синхронизируется со всеми калькуляторами на устройстве.", "Bu cihazdaki tüm hesaplayıcılarla otomatik olarak senkronize edilir.", "Automatycznie synchronizuje się we wszystkich kalkulatorach na tym urządzeniu.", "Se sincroniza automáticamente con todas las calculadoras en este dispositivo.", "Sincroniza automaticamente com todas as calculadoras neste dispositivo.", "Wird automatisch über alle Rechner auf diesem Gerät synchronisiert.", "이 기기의 모든 계산기에 자동으로 동기화됩니다.", "この端末のすべての計算機に自動同期されます。", "在此设备上的所有计算器之间自动同步。", "ซิงค์อัตโนมัติกับเครื่องคำนวณทั้งหมดบนอุปกรณ์นี้"],
    "HQ Level": ["Niveau du QG", "Уровень штаба", "Karargah Seviyesi", "Poziom Bazy", "Nivel de Cuartel", "Nível do QG", "HQ-Level", "본부 레벨", "本部レベル", "总部等级", "เลเวลฐานบัญชาการ"],
    "Troop Tier": ["Palier de troupes", "Уровень войск", "Birlik Kademesi", "Poziom wojsk", "Nivel de tropa", "Nível de tropa", "Truppenstufe", "병력 티어", "兵士ティア", "士兵等级", "ระดับกองทัพ"],
    "Main Squad Power (M)": ["Puissance escouade (M)", "Мощь отряда (M)", "Ana Manga Gücü (M)", "Moc oddziału (M)", "Poder de escuadrón (M)", "Poder do esquadrão (M)", "Truppstärke (M)", "주력 부대 전투력 (M)", "主力部隊戦力 (M)", "主力编队战力 (M)", "พลังกองทัพหลัก (M)"],
    "VIP Level": ["Niveau VIP", "Уровень VIP", "VIP Seviyesi", "Poziom VIP", "Nivel VIP", "Nível VIP", "VIP-Level", "VIP 레벨", "VIPレベル", "VIP 等级", "เลเวล VIP"],
    "Alliance Gift Level": ["Niveau cadeau d'alliance", "Уровень подарка альянса", "İttifak Hediye Seviyesi", "Poziom daru sojuszu", "Nivel de regalo de alianza", "Nível de presente da aliança", "Allianzgeschenk-Level", "연맹 선물 레벨", "同盟ギフトレベル", "联盟礼物等级", "เลเวลของขวัญพันธมิตร"],
    "Server Age (Days)": ["Âge du serveur (jours)", "Возраст сервера (дней)", "Sunucu Yaşı (Gün)", "Wiek serwera (dni)", "Antigüedad del servidor (días)", "Idade do servidor (dias)", "Serveralter (Tage)", "서버 일차 (일)", "サーバー経過日数 (日)", "开服天数", "อายุเซิร์ฟเวอร์ (วัน)"],
    "Active Season": ["Saison active", "Текущий сезон", "Aktif Sezon", "Aktywny sezon", "Temporada activa", "Temporada ativa", "Aktive Saison", "현재 시즌", "現在のシーズン", "当前赛季", "ซีซันปัจจุบัน"],
    "Close": ["Fermer", "Закрыть", "Kapat", "Zamknij", "Cerrar", "Fechar", "Schließen", "닫기", "閉じる", "关闭", "ปิด"],
    "Reset": ["Réinitialiser", "Сбросить", "Sıfırla", "Resetuj", "Restablecer", "Redefinir", "Zurücksetzen", "초기화", "リセット", "重置", "รีเซ็ต"],
    "Copy Share Link": ["Copier le lien", "Копировать ссылку", "Paylaşım Bağlantısını Kopyala", "Kopiuj link", "Copiar enlace", "Copiar link", "Link kopieren", "공유 링크 복사", "共有リンクをコピー", "复制分享链接", "คัดลอกลิงก์แชร์"],
    "Export JSON": ["Exporter JSON", "Экспорт JSON", "JSON Dışa Aktar", "Eksportuj JSON", "Exportar JSON", "Exportar JSON", "JSON exportieren", "JSON 내보내기", "JSONエクスポート", "导出 JSON", "ส่งออก JSON"],
    "Import JSON": ["Importer JSON", "Импорт JSON", "JSON İçe Aktar", "Importuj JSON", "Importar JSON", "Importar JSON", "JSON importieren", "JSON 가져오기", "JSONインポート", "导入 JSON", "นำเข้า JSON"],
    "All tools": ["Tous les outils", "Все инструменты", "Tüm araçlar", "Wszystkie narzędzia", "Todas las herramientas", "Todas as ferramentas", "Alle Tools", "모든 도구", "すべてのツール", "所有工具", "เครื่องมือทั้งหมด"],
    "Language": ["Langue", "Язык", "Dil", "Język", "Idioma", "Idioma", "Sprache", "언어", "言語", "语言", "ภาษา"],
    "Heroes": ["Héros", "Герои", "Kahramanlar", "Bohaterowie", "Héroes", "Heróis", "Helden", "영웅", "ヒーロー", "英雄", "ฮีโร่"],
    "Base": ["Base", "База", "Üs", "Baza", "Base", "Base", "Basis", "기지", "基地", "基地", "ฐาน"],
    "Fighter": ["Chasseur", "Истребитель", "Savaş Uçağı", "Myśliwiec", "Caza", "Caça", "Kampfflugzeug", "전투기", "戦闘機", "战斗机", "เครื่องบินรบ"],
    "Survivors": ["Survivants", "Выжившие", "Hayatta Kalanlar", "Ocalali", "Supervivientes", "Sobreviventes", "Überlebende", "생존자", "生存者", "幸存者", "ผู้รอดชีวิต"],
    "Research": ["Recherches", "Исследования", "Araştırma", "Badania", "Investigación", "Pesquisa", "Forschung", "연구", "研究", "研究", "วิจัย"],
    "Season 1": ["Saison 1", "Сезон 1", "1. Sezon", "Sezon 1", "Temporada 1", "Temporada 1", "Saison 1", "시즌 1", "シーズン1", "第1赛季", "ซีซัน 1"],
    "Season 2": ["Saison 2", "Сезон 2", "2. Sezon", "Sezon 2", "Temporada 2", "Temporada 2", "Saison 2", "시즌 2", "シーズン2", "第2赛季", "ซีซัน 2"],
    "Normal Map (S0)": ["Carte normale (S0)", "Обычная карта (S0)", "Normal Harita (S0)", "Zwykła mapa (S0)", "Mapa normal (S0)", "Mapa normal (S0)", "Normale Karte (S0)", "일반 지도 (S0)", "通常マップ (S0)", "常规地图 (S0)", "แผนที่ปกติ (S0)"],
    "Season 1 Map (S1)": ["Carte Saison 1 (S1)", "Карта Сезона 1 (S1)", "1. Sezon Haritası (S1)", "Mapa Sezonu 1 (S1)", "Mapa Temporada 1 (S1)", "Mapa Temporada 1 (S1)", "Saison-1-Karte (S1)", "시즌 1 지도 (S1)", "シーズン1マップ (S1)", "S1 赛季地图", "แผนที่ซีซัน 1 (S1)"],
    "All Levels": ["Tous niveaux", "Все уровни", "Tüm Seviyeler", "Wszystkie poziomy", "Todos los niveles", "Todos os níveis", "Alle Level", "모든 레벨", "全レベル", "全部等级", "ทุกระดับ"],
    "Highlight 8 Nerfed Cities": ["Surligner les 8 villes affaiblies", "Выделить 8 ослабленных городов", "Zayıflatılan 8 Şehri Vurgula", "Wyróżnij 8 osłabionych miast", "Resaltar 8 ciudades debilitadas", "Destacar 8 cidades nerfadas", "8 geschwächte Städte hervorheben", "너프된 8개 도시 강조", "弱体化された8都市を強調", "高亮 8 座削弱城市", "ไฮไลต์ 8 เมืองที่ถูกลดพลัง"],
    "Show Adjacency Graph": ["Afficher le graphe de routes", "Показать граф маршрутов", "Bağlantı Grafiğini Göster", "Pokaż graf połączeń", "Mostrar grafo de adyacencia", "Mostrar grafo de adjacência", "Nachbarschaftsgraph anzeigen", "인접 경로 표시", "隣接ルートを表示", "显示相邻连线", "แสดงเส้นทางเชื่อมต่อ"],
    "Color by My Squad Power": ["Couleur selon ma puissance", "Цвет по моей мощи", "Manga Gücüme Göre Renklendir", "Koloruj według mocy", "Colorear por mi poder", "Colorir pelo meu poder", "Nach eigener Stärke färben", "내 전투력 기준 색상", "戦力で色分け", "按我的战力着色", "ลงสีตามพลังกองทัพของฉัน"],
    "Interactive 486 Mech Cities World Map": ["Carte interactive des 486 Villes Méca", "Интерактивная карта 486 меха-городов", "Etkileşimli 486 Meka Şehri Dünya Haritası", "Interaktywna mapa 486 miast mecha", "Mapa mundial interactivo de 486 Ciudades Meca", "Mapa mundial interativo das 486 Cidades Meca", "Interaktive Weltkarte der 486 Mech-Städte", "486개 메카 도시 대화형 월드맵", "486メカ都市インタラクティブ世界地図", "486 座机甲城市交互式世界地图", "แผนที่โลกเมืองจักรกล 486 แห่งแบบโต้ตอบ"],
    "Click any city on the map to inspect its coordinates, HP, territory buff, recommended power, and garrison squad profile.": ["Cliquez sur une ville pour voir ses coordonnées, PV, bonus, puissance requise et garnison.", "Нажмите на город, чтобы увидеть координаты, ОЗ, бонус, требуемую мощь и гарнизон.", "Koordinatlarını, canını, bölge bonusunu ve garnizonunu görmek için bir şehre tıklayın.", "Kliknij miasto na mapie, aby zobaczyć współrzędne, PŻ, premię i garnizon.", "Haz clic en cualquier ciudad para inspeccionar coordenadas, PV, bonificación y guarnición.", "Clique em qualquer cidade para ver coordenadas, PV, bónus e guarnição.", "Klicke auf eine Stadt, um Koordinaten, LP, Gebietsbonus und Garnison zu prüfen.", "지도에서 도시를 클릭해 좌표, HP, 영토 버프, 권장 전투력, 수비대를 확인하세요.", "都市をクリックすると座標、HP、領地バフ、推奨戦力、駐屯部隊を確認できます。", "点击地图上的任意城市，查看坐标、生命值、领地增益、推荐战力及守军配置。", "คลิกที่เมืองใดก็ได้บนแผนที่เพื่อดูพิกัด HP บัฟพื้นที่ พลังที่แนะนำ และกองกำลังรักษาการณ์"],
    "Alliance Gift Chest Drop-Rate Odds": ["Probabilités des coffres d'alliance", "Шансы дропа подарков альянса", "İttifak Hediye Sandığı Oranları", "Szanse dropu skrzyń sojuszu", "Probabilidades de cofres de alianza", "Probabilidades de baús da aliança", "Allianzgeschenk-Dropchancen", "연맹 선물 상자 드롭 확률", "同盟ギフト宝箱ドロップ率", "联盟礼物宝箱掉落概率", "อัตราการดรอปกล่องของขวัญพันธมิตร"],
    "Alliance Ambush Lv.1–12 Calculator": ["Calculateur Embuscade Lv.1–12", "Калькулятор засады Ур.1–12", "İttifak Pususu Sv.1–12 Hesaplayıcı", "Kalkulator Zasadzki Poz.1–12", "Calculadora de Emboscada Nv.1–12", "Calculadora de Emboscada Nv.1–12", "Allianz-Hinterhalt Lv.1–12 Rechner", "연맹 매복 Lv.1–12 계산기", "同盟アンブッシュ Lv.1–12 計算機", "联盟伏击 Lv.1–12 计算器", "เครื่องคำนวณบอสพันธมิตร Lv.1–12"],
    "HQ 1–30 Feature & Building Unlock Roadmap": ["Feuille de route QG 1–30", "Дорожная карта штаба 1–30", "Karargah 1–30 Kilit Açma Yol Haritası", "Plan odblokowań Bazy 1–30", "Hoja de ruta de Cuartel 1–30", "Roteiro de desbloqueios QG 1–30", "HQ 1–30 Freischalt-Roadmap", "본부 1–30 해금 로드맵", "本部 1–30 解放ロードマップ", "总部 1–30 建筑与功能解锁路线图", "แผนผังปลดล็อกฟีเจอร์และสิ่งก่อสร้าง ฐาน 1–30"],
    "Complete 63 Client Formulas & Live Calculators": ["63 formules client et calculateurs", "Все 63 формулы клиента и калькуляторы", "63 İstemci Formülü ve Canlı Hesaplayıcılar", "63 formuły klienta i kalkulatory", "63 fórmulas del cliente y calculadoras", "63 fórmulas do cliente e calculadoras", "Alle 63 Client-Formeln & Live-Rechner", "63개 클라이언트 공식 및 실시간 계산기", "全63クライアント数式＆ライブ計算機", "全部 63 个客户端公式与在线计算器", "สูตรไคลเอนต์ทั้งหมด 63 สูตรและเครื่องคำนวณสด"],
    "Live Hotfix Diff (V202611261500 to V202612130146)": ["Diff correctif en direct", "Патч-дифф в реальном времени", "Canlı Düzeltme Farkları", "Zmiany łatki na żywo", "Diferencias del parche en vivo", "Alterações do hotfix ao vivo", "Live-Hotfix-Diff", "실시간 핫픽스 변경 내역", "ライブホットフィックス差分", "线上热更新差异追踪", "ความเปลี่ยนแปลงแพตช์สด"],
    "Live Hotfix Diff (V202612130146 -> V202612161817)": ["Diff correctif en direct", "Патч-дифф в реальном времени", "Canlı Düzeltme Farkları", "Zmiany łatki na żywo", "Diferencias del parche en vivo", "Alterações do hotfix ao vivo", "Live-Hotfix-Diff", "실시간 핫픽스 변경 내역", "ライブホットフィックス差分", "线上热更新差异追踪", "ความเปลี่ยนแปลงแพตช์สด"],
    "Battle Pass Explorer (64 Passes)": ["Explorateur de Passe de combat (64)", "Боевые пропуски (64)", "Savaş Bileti Gezgini (64)", "Przeglądarka Przepustek (64)", "Explorador de Pases de Batalla (64)", "Explorador de Passes de Batalha (64)", "Kampfpass-Explorer (64)", "배틀패스 탐색기 (64개)", "バトルパス探索 (64種)", "战令通行证浏览器 (64期)", "สำรวจแบทเทิลพาส (64 พาส)"],
    "Casino, FlipCard & Lucky Board Odds": ["Cotes Casino, Cartes et Plateau", "Шансы Казино, Карт и Монополии", "Kumarhane, Kart Çevirme ve Şans Tahtası", "Szanse Kasyna, Kart i Planszy", "Probabilidades de Casino, Cartas y Tablero", "Probabilidades de Casino, Cartas e Tabuleiro", "Casino-, Karten- & Brettspiel-Chancen", "카지노, 카드 뒤집기 및 행운 보드 확률", "スロット・カード・ボード確率", "老虎机、翻牌与大富翁概率", "โอกาสคาสิโน พลิกการ์ด และกระดานนำโชค"],
    "Trigger Packs & Return Gifts": ["Packs déclenchés et cadeaux de retour", "Триггер-наборы и подарки возврата", "Tetiklenen Paketler ve Dönüş Hediyeleri", "Pakiety wyzwalane i prezenty powrotne", "Paquetes activados y regalos de regreso", "Pacotes acionados e presentes de retorno", "Trigger-Pakete & Rückkehrer-Geschenke", "트리거 패키지 및 복귀 선물", "トリガーパック＆復帰ギフト", "触发礼包与回归好礼", "แพ็กเกจกระตุ้นและของขวัญผู้เล่นกลับมา"],
    "Doomsday Expedition Power Curve (360 Stages)": ["Courbe de puissance Expédition Apocalypse (360)", "Кривая мощи Экспедиции Судного дня (360)", "Kıyamet Seferi Güç Eğrisi (360)", "Krzywa mocy Ekspedycji Zagłady (360)", "Curva de poder de Expedición del Juicio (360)", "Curva de poder da Expedição do Juízo (360)", "Weltuntergangs-Expedition Kraftkurve (360)", "종말 원정 전투력 곡선 (360스테이지)", "終末遠征 戦力カーブ (360ステージ)", "末日远征战力曲线 (360关)", "เส้นโค้งพลังสำรวจวันสิ้นโลก (360 ด่าน)"],
    "AFK Idle Loot & 8h Cap Calculator": ["Calculateur de butin AFK et plafond 8h", "Калькулятор АФК-добычи и лимита 8ч", "AFK Ganimet ve 8s Sınır Hesaplayıcı", "Kalkulator łupów AFK i limitu 8h", "Calculadora de botín AFK y límite de 8h", "Calculadora de saque AFK e limite de 8h", "AFK-Beute & 8h-Limit-Rechner", "방치 보상 및 8시간 상한 계산기", "放置報酬＆8時間上限計算機", "挂机收益与 8 小时上限计算器", "เครื่องคำนวณของรางวัล AFK และขีดจำกัด 8 ชม."],
    "Season 2 Frostforge Legion (180 Waves)": ["Légion Forgegivre Saison 2 (180 vagues)", "Легион Морозной Кузни Сезона 2 (180 волн)", "2. Sezon Buzocağı Lejyonu (180 Dalga)", "Legion Mroźnej Kuźni Sezon 2 (180 fal)", "Legión Forjaescarcha Temporada 2 (180 oleadas)", "Legião Forja Gélida Temporada 2 (180 ondas)", "Saison 2 Frostschmiede-Legion (180 Wellen)", "시즌 2 서리대장간 군단 (180웨이브)", "シーズン2 霜鍛軍団 (180ウェーブ)", "S2 冰霜熔炉军团 (180 波)", "กองทัพหลอมเยือกแข็ง ซีซัน 2 (180 เวฟ)"],
    "Unreleased Weapons, UR Promotion & Pet Intel": ["Armes à venir, promotion UR et familier", "Невышедшее оружие, UR-повышение и питомец", "Gelecek Silahlar, UR Yükseltme ve Evcil Hayvan", "Nadchodząca broń, awans UR i zwierzak", "Armas futuras, ascenso UR y mascota", "Armas futuras, promoção UR e mascote", "Unveröffentlichte Waffen, UR-Aufstieg & Haustier", "미출시 무기, UR 승급 및 펫 정보", "未実装武器・UR昇格・ペット情報", "未实装专武、UR 晋升与宠物情报", "ข้อมูลอาวุธใหม่ การเลื่อนขั้น UR และสัตว์เลี้ยง"],
    "SvS & War Events": ["SvS & Guerres Inter-États", "Межсерверные войны (SvS)", "SvS ve Eyalet Savaşları", "Wojny SvS i Międzyserwerowe", "SvS y Guerras entre Estados", "SvS e Guerras entre Estados", "SvS & Staatenkriege", "SvS 및 서버전 이벤트", "SvS＆サーバー戦イベント", "跨服战与大型战争活动", "สงครามข้ามเซิร์ฟเวอร์ (SvS)"],
    "Tactical Maps": ["Cartes tactiques", "Тактические карты", "Taktik Haritalar", "Mapy taktyczne", "Mapas tácticos", "Mapas táticos", "Taktische Karten", "전술 지도", "戦術マップ", "战术地图", "แผนที่ยุทธวิธี"],
    "Calculator": ["Calculateur", "Калькулятор", "Hesaplayıcı", "Kalkulator", "Calculadora", "Calculadora", "Rechner", "계산기", "計算機", "计算器", "เครื่องคำนวณ"],
    "Interactive 486-city coordinate map, power gates & nerfs": ["Carte interactive des 486 villes et seuils de puissance", "Интерактивная карта 486 городов и пороги мощи", "486 şehirli etkileşimli harita ve güç eşikleri", "Interaktywna mapa 486 miast i progi mocy", "Mapa interactivo de 486 ciudades, umbrales de poder y ajustes", "Mapa interativo de 486 cidades, níveis de poder e ajustes", "Interaktive 486-Städte-Karte, Kraftschwellen & Nerfs", "486개 도시 대화형 지도, 권장 전투력 및 밸런스", "486都市インタラクティブ地図・推奨戦力・弱体化", "486 座城市交互地图、推荐战力与削弱详情", "แผนที่โต้ตอบ 486 เมือง เกณฑ์พลัง และการปรับลด"],
    "Jutium yields, 9 milestone chests & 30-minute wave timeline": ["Rendements de Jutium, 9 coffres et chronologie de 30 min", "Добыча джутиума, 9 сундуков и волны за 30 минут", "Jutium verimi, 9 sandık ve 30 dakikalık dalga takvimi", "Zyski Jutium, 9 skrzyń i 30-minutowa oś fal", "Rendimientos de Jutium, 9 cofres y cronología de 30 min", "Rendimentos de Jutium, 9 baús e cronologia de 30 min", "Jutium-Erträge, 9 Meilensteintruhen & 30-Minuten-Wellen", "주튬 획득량, 9단계 상자 및 30분 웨이브 일정", "ジュティウム収益・9段階宝箱・30分ウェーブ表", "朱提矿产量、9 档宝箱与 30 分钟波次时间表", "ผลผลิตจูเทียม กล่อง 9 ขั้น และตารางคลื่น 30 นาที"],
    "Slot combos, FlipCard (200 floors) & Monopoly board tiles": ["Combos Slot, Cartes (200 étages) et plateau Monopoly", "Комбо слотов, Карты (200 этажей) и плитки Монополии", "Slot komboları, Kart Çevirme (200 kat) ve Monopoly tahtası", "Kombinacje slotów, Karty (200 pięter) i plansza Monopoly", "Combos de tragaperras, Cartas (200 pisos) y tablero Monopoly", "Combos de slots, Cartas (200 andares) e tabuleiro Monopoly", "Slot-Kombos, Kartenflip (200 Etagen) & Monopoly-Felder", "슬롯 콤보, 카드 뒤집기(200층) 및 모노폴리 보드", "スロット役・カード(200階層)・モノポリーマス", "老虎机组合、翻牌(200层)与大富翁棋盘格子", "คอมโบสล็อต พลิกการ์ด (200 ชั้น) และช่องกระดาน"],
    "Expedition Power Curve, FrontLine Push & AFK Idle Loot": ["Courbe d’expédition, FrontLine Push et butin AFK", "Кривая экспедиции, Прорыв фронта и АФК-добыча", "Sefer Güç Eğrisi, Cephe İlerlemesi ve AFK Ganimet", "Krzywa ekspedycji, Natarcie Frontu i łupy AFK", "Curva de expedición, Empuje de frente y botín AFK", "Curva de expedição, Avanço de frente e saque AFK", "Expeditions-Kraftkurve, FrontLine-Push & AFK-Beute", "원정 전투력 곡선, 전선 돌파 및 방치 보상", "遠征戦力カーブ・前線突破・放置報酬", "远征战力曲线、前线推进与挂机收益", "โค้งพลังสำรวจ แนวรบ และของรางวัล AFK"],
    "All": ["Tout", "Все", "Tümü", "Wszystko", "Todo", "Tudo", "Alle", "전체", "すべて", "全部", "ทั้งหมด"],
    "Unlocked": ["Débloqué", "Открыто", "Açık", "Odblokowane", "Desbloqueado", "Desbloqueado", "Freigeschaltet", "해금됨", "解放済み", "已解锁", "ปลดล็อกแล้ว"],
    "Locked": ["Verrouillé", "Закрыто", "Kilitli", "Zablokowane", "Bloqueado", "Bloqueado", "Gesperrt", "잠김", "未解放", "未解锁", "ล็อกอยู่"],
    "Account Sync & Scanner": ["Synchro & Scanner de compte", "Синхронизация и сканер аккаунта", "Hesap Eşitleme ve Tarayıcı", "Synchronizacja i Skaner konta", "Sincronización y Escáner", "Sincronização e Scanner", "Konto-Sync & Scanner", "계정 동기화 및 스캐너", "アカウント同期＆スキャナー", "账号同步与截图识别", "ซิงค์และสแกนบัญชี"],
    "Account Sync & Scanner →": ["Synchro & Scanner →", "Синхронизация и сканер →", "Hesap Eşitleme ve Tarayıcı →", "Synchronizacja i Skaner →", "Sincronización y Escáner →", "Sincronização e Scanner →", "Konto-Sync & Scanner →", "계정 동기화 및 스캐너 →", "アカウント同期＆スキャナー →", "账号同步与识别 →", "ซิงค์และสแกนบัญชี →"],
    "Preview Diff & Apply": ["Prévisualiser et appliquer", "Предпросмотр и применить", "Farkları Gör ve Uygula", "Podgląd zmian i zastosuj", "Previsualizar y aplicar", "Visualizar e aplicar", "Vorschau & Anwenden", "변경 비교 및 적용", "差分確認＆適用", "预览差异并应用", "ดูความเปลี่ยนแปลงและใช้งาน"],
}


def main():
    english = client_text("en")
    rows = list(curated())
    with tempfile.TemporaryDirectory() as folder:
        for code in LANGS:
            if code == "zh":
                source = client_text("zh_tw")
                translated = {k: mainland(v) for k, v in zip(source, simplify(source.values()))}
            else:
                translated = client_text(code)
            merged = official_pairs(*with_lines(english, translated))
            for key, row in rows:
                value = clean(row.get(code)) if "<" not in key else " ".join((row.get(code) or "").split())
                if not value or (value == key and code not in row):
                    continue
                pair = as_template(" ".join(key.split()), value)
                merged.update([pair] if pair else [(key, value)])
            if code == "zh":
                bad = {k: v for k, v in merged.items() if TRAD_ONLY & set(v)}
                if bad:
                    raise ValueError(f"Traditional characters in zh: {list(bad.items())[:5]}")
            Path(folder, f"{code}.json").write_text(json.dumps(merged, ensure_ascii=False), encoding="utf-8")
        prune = lambda code: subprocess.run(["node", str(ROOT / "tools/prune_i18n.mjs"), f"{folder}/{code}.json"], check=True)
        with ThreadPoolExecutor(5) as pool:
            list(pool.map(prune, LANGS))


if __name__ == "__main__":
    main()
