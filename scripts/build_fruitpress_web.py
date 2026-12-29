"""
Builds an isolated, WebGL2-optimized HTML5 playable export of FruitPress · 切果解压室
into `kaorumiyagawa.github.io/vendor-bundles/fruitpress/` without modifying the desktop
Forward+ project at `d:/Projects/游戏/FruitPress`.

Features:
- Copies only the 69 actually referenced runtime assets + 9 blade/micro PNGs
- Downsamples 2K PolyHaven PBR textures to crisp 1024px JPGs & 1024x512 Radiance HDRI
- Subsets open-source Noto Sans SC (weight 550) into a tiny ~50KB TTF so Chinese & English
  HUD text renders razor-sharp in WebAssembly with zero tofu boxes
- Replaces hardcoded desktop paths (`Image.load_from_file("d:/...")`) with portable `load("res://...")`
- Tunes WebGL2 Compatibility studio fill light so shadows stay warm & soft without Forward+ SSAO
- Supports automatic bilingual HUD (`?lang=en` / `?lang=zh`) & clean emoji-free editorial pills
- Exports single-threaded WebGL2 HTML5 (`nothreads`, works natively on GitHub Pages with zero COOP/COEP)
  and wraps it in a warm-walnut gallery shell with "Back to Gallery" & Fullscreen controls.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SRC_GAME = Path(r"d:\Projects\游戏\FruitPress")
WEB_STAGE = Path(r"d:\Projects\游戏\FruitPress-Web")
SITE_ROOT = Path(r"d:\Projects\游戏\kaorumiyagawa.github.io")
OUT_BUNDLE = SITE_ROOT / "vendor-bundles" / "fruitpress"
GODOT_EXE = Path(r"d:\Projects\游戏\tools\godot\Godot_v4.8-stable_win64_console.exe")
NOTO_SC_PATH = Path(r"C:\Windows\Fonts\NotoSansSC-VF.ttf")

USED_SCRIPTS = [
    "scripts/main_overhead_lab.gd",
    "scripts/true_slice_melon.gd",
    "scripts/overhead_cleaver.gd",
    "scripts/juice_system.gd",
    "scripts/board_cut_marks.gd",
    "scripts/mesh_slicer.gd",
]

FLAT_TEX_NAMES = [
    "melon_micro_normal.png",
    "melon_micro_roughness.png",
    "melon_condensation.png",
    "melon_flesh_chunk_albedo.png",
    "melon_flesh_chunk_normal.png",
    "melon_flesh_chunk_roughness.png",
    "cleaver_blade_albedo.png",
    "cleaver_blade_normal.png",
    "cleaver_blade_roughness.png",
]

USED_MODELS = [
    "food_lime_01",
    "wooden_bowl_01",
    "wooden_cutting_board",
    "wooden_spoon",
]

PROJECT_GODOT_WEB = """config_version=5

[application]

config/name="FruitPress"
config/description="FruitPress — Photorealistic 3D Overhead Stress-Relief Fruit Slicing WebGL2 Edition"
run/main_scene="res://scenes/fruit_lab.tscn"
config/features=PackedStringArray("4.8", "GL Compatibility")

[display]

window/size/viewport_width=1280
window/size/viewport_height=720
window/size/resizable=true
window/stretch/mode="canvas_items"
window/stretch/aspect="expand"
window/handheld/orientation=0

[gui]

theme/custom_font="res://assets/fonts/ui_sans_web.ttf"

[input_devices]

pointing/emulate_touch_from_mouse=false

[rendering]

renderer/rendering_method="gl_compatibility"
renderer/rendering_method.mobile="gl_compatibility"
anti_aliasing/quality/msaa_3d=1
lights_and_shadows/directional_shadow/size=2048
lights_and_shadows/directional_shadow/soft_shadow_filter_quality=2
lights_and_shadows/positional_shadow/atlas_size=1024
environment/defaults/default_clear_color=Color(0.08, 0.06, 0.045, 1)
textures/default_filters/anisotropic_filtering_level=4
textures/vram_compression/import_etc2_astc=true
textures/vram_compression/import_s3tc_bptc=true
"""

EXPORT_PRESETS_CFG = """[preset.0]

name="Web"
platform="Web"
runnable=true
advanced_options=false
dedicated_server=false
custom_features=""
export_filter="all_resources"
include_filter=""
exclude_filter=""
export_path=""
patches=PackedStringArray()
encryption_include_filters=""
encryption_exclude_filters=""
seed=0
encrypt_pck=false
encrypt_directory=false
script_export_mode=2

[preset.0.options]

custom_template/debug=""
custom_template/release=""
variant/extensions_support=false
variant/thread_support=false
vram_texture_compression/for_desktop=true
vram_texture_compression/for_mobile=true
html/export_icon=true
html/custom_html_shell=""
html/head_include=""
html/canvas_resize_policy=2
html/focus_canvas_on_start=true
html/experimental_virtual_keyboard=false
progressive_web_app/enabled=false
progressive_web_app/ensure_cross_origin_isolation_headers=false
progressive_web_app/offline_page=""
progressive_web_app/display=1
progressive_web_app/orientation=0
progressive_web_app/icon_144x144=""
progressive_web_app/icon_180x180=""
progressive_web_app/icon_512x512=""
progressive_web_app/background_color=Color(0.08, 0.06, 0.045, 1)
"""


def run_cmd(cmd: list[str], cwd: Path | None = None) -> subprocess.CompletedProcess:
    proc = subprocess.run(
        cmd,
        cwd=str(cwd) if cwd else None,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if proc.returncode != 0:
        print(f"Command failed ({proc.returncode}): {' '.join(cmd)}", file=sys.stderr)
        print("STDOUT:", proc.stdout[-2000:], file=sys.stderr)
        print("STDERR:", proc.stderr[-2000:], file=sys.stderr)
        raise RuntimeError(f"Command failed: {cmd[0]}")
    return proc


def resize_jpg(src: Path, dst: Path, max_dim: int = 1024, quality: int = 84) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        w, h = im.size
        if max(w, h) > max_dim:
            scale = max_dim / float(max(w, h))
            im = im.resize((max(1, int(round(w * scale))), max(1, int(round(h * scale)))), Image.Resampling.LANCZOS)
        if im.mode not in ("RGB", "L"):
            im = im.convert("RGB")
        im.save(dst, format="JPEG", quality=quality, optimize=True)


def resize_png(src: Path, dst: Path, max_dim: int = 512) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        w, h = im.size
        if max(w, h) > max_dim:
            scale = max_dim / float(max(w, h))
            im = im.resize((max(1, int(round(w * scale))), max(1, int(round(h * scale)))), Image.Resampling.LANCZOS)
        im.save(dst, format="PNG", optimize=True)


def build_subset_font(dst_ttf: Path, extra_text: str) -> None:
    dst_ttf.parent.mkdir(parents=True, exist_ok=True)
    base_chars = set(chr(c) for c in range(32, 127))
    base_chars.update("·—•▲▼←→◆×°%！？，。：、（）")
    base_chars.update(extra_text)

    vf = TTFont(str(NOTO_SC_PATH))
    static_font = instancer.instantiateVariableFont(vf, {"wght": 560})
    options = subset.Options()
    options.desubroutinize = True
    options.layout_features = ["*"]
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(text="".join(sorted(base_chars)))
    subsetter.subset(static_font)
    static_font.save(str(dst_ttf))
    print(f"[font] Built subsetted NotoSansSC -> {dst_ttf.name} ({dst_ttf.stat().st_size / 1024:.1f} KB, {len(base_chars)} glyphs)")


def patch_web_scripts(stage: Path) -> str:
    """Applies portable res:// texture loads, WebGL2 warm lighting, and clean bilingual zero-tofu HUD."""
    # 1) true_slice_melon.gd — replace hardcoded desktop Image.load_from_file with res:// load()
    tsm_path = stage / "scripts" / "true_slice_melon.gd"
    tsm = tsm_path.read_text(encoding="utf-8")
    tsm = re.sub(
        r"var (_tex_[a-z0-9_]+): ImageTexture",
        r"var \1: Texture2D",
        tsm,
    )
    old_load_tsm = '''func _load_tex(filename: String) -> ImageTexture:
\tvar img := Image.load_from_file("d:/Projects/游戏/FruitPress/assets/textures/" + filename)
\timg.generate_mipmaps()
\treturn ImageTexture.create_from_image(img)'''
    new_load_tsm = '''func _load_tex(filename: String) -> Texture2D:
\treturn load("res://assets/textures/" + filename) as Texture2D'''
    assert old_load_tsm in tsm, "Could not find _load_tex in true_slice_melon.gd"
    tsm = tsm.replace(old_load_tsm, new_load_tsm)
    tsm_path.write_text(tsm, encoding="utf-8")

    # 2) overhead_cleaver.gd — replace hardcoded desktop Image.load_from_file with res:// load()
    oc_path = stage / "scripts" / "overhead_cleaver.gd"
    oc = oc_path.read_text(encoding="utf-8")
    assert old_load_tsm in oc, "Could not find _load_tex in overhead_cleaver.gd"
    oc = oc.replace(old_load_tsm, new_load_tsm)
    oc_path.write_text(oc, encoding="utf-8")

    # 3) main_overhead_lab.gd — WebGL2 soft studio lighting + clean emoji-free bilingual HUD
    mol_path = stage / "scripts" / "main_overhead_lab.gd"
    mol = mol_path.read_text(encoding="utf-8")

    # Replace FRUIT_UI_META & WEAPON_UI_META with clean zero-tofu bilingual labels (no color emojis!)
    old_fruit_meta = '''const FRUIT_UI_META := {
\tTrueSliceMelonManager.FruitType.WATERMELON:  {"label": "🍉 西瓜",   "bg": Color(0.56, 0.14, 0.14, 0.90)},
\tTrueSliceMelonManager.FruitType.ORANGE:      {"label": "🍊 甜橙",   "bg": Color(0.68, 0.32, 0.06, 0.90)},
\tTrueSliceMelonManager.FruitType.KIWI:        {"label": "🥝 猕猴桃", "bg": Color(0.24, 0.44, 0.10, 0.90)},
\tTrueSliceMelonManager.FruitType.DRAGONFRUIT: {"label": "🐉 火龙果", "bg": Color(0.58, 0.09, 0.30, 0.90)},
\tTrueSliceMelonManager.FruitType.PINEAPPLE:   {"label": "🍍 菠萝",   "bg": Color(0.66, 0.44, 0.06, 0.90)},
\tTrueSliceMelonManager.FruitType.APPLE:       {"label": "🍎 苹果",   "bg": Color(0.62, 0.12, 0.10, 0.90)},
\tTrueSliceMelonManager.FruitType.COCONUT:     {"label": "🥥 青椰子", "bg": Color(0.16, 0.42, 0.16, 0.90)},
\tTrueSliceMelonManager.FruitType.STRAWBERRY:  {"label": "🍓 草莓",   "bg": Color(0.66, 0.10, 0.16, 0.90)},
\tTrueSliceMelonManager.FruitType.LEMON:       {"label": "🍋 柠檬",   "bg": Color(0.66, 0.54, 0.05, 0.90)},
\tTrueSliceMelonManager.FruitType.MANGO:       {"label": "🥭 芒果",   "bg": Color(0.70, 0.34, 0.04, 0.90)},
\tTrueSliceMelonManager.FruitType.AVOCADO:     {"label": "🥑 牛油果", "bg": Color(0.20, 0.36, 0.10, 0.90)}
}'''
    new_fruit_meta = '''const FRUIT_UI_META := {
\tTrueSliceMelonManager.FruitType.WATERMELON:  {"zh": "西瓜",   "en": "Melon",      "bg": Color(0.56, 0.14, 0.14, 0.90)},
\tTrueSliceMelonManager.FruitType.ORANGE:      {"zh": "甜橙",   "en": "Orange",     "bg": Color(0.68, 0.32, 0.06, 0.90)},
\tTrueSliceMelonManager.FruitType.KIWI:        {"zh": "猕猴桃", "en": "Kiwi",       "bg": Color(0.24, 0.44, 0.10, 0.90)},
\tTrueSliceMelonManager.FruitType.DRAGONFRUIT: {"zh": "火龙果", "en": "Dragonfruit","bg": Color(0.58, 0.09, 0.30, 0.90)},
\tTrueSliceMelonManager.FruitType.PINEAPPLE:   {"zh": "菠萝",   "en": "Pineapple",  "bg": Color(0.66, 0.44, 0.06, 0.90)},
\tTrueSliceMelonManager.FruitType.APPLE:       {"zh": "苹果",   "en": "Apple",      "bg": Color(0.62, 0.12, 0.10, 0.90)},
\tTrueSliceMelonManager.FruitType.COCONUT:     {"zh": "青椰子", "en": "Coconut",    "bg": Color(0.16, 0.42, 0.16, 0.90)},
\tTrueSliceMelonManager.FruitType.STRAWBERRY:  {"zh": "草莓",   "en": "Strawberry", "bg": Color(0.66, 0.10, 0.16, 0.90)},
\tTrueSliceMelonManager.FruitType.LEMON:       {"zh": "柠檬",   "en": "Lemon",      "bg": Color(0.66, 0.54, 0.05, 0.90)},
\tTrueSliceMelonManager.FruitType.MANGO:       {"zh": "芒果",   "en": "Mango",      "bg": Color(0.70, 0.34, 0.04, 0.90)},
\tTrueSliceMelonManager.FruitType.AVOCADO:     {"zh": "牛油果", "en": "Avocado",    "bg": Color(0.20, 0.36, 0.10, 0.90)}
}'''
    assert old_fruit_meta in mol, "FRUIT_UI_META not matched"
    mol = mol.replace(old_fruit_meta, new_fruit_meta)

    old_weapon_meta = '''const WEAPON_UI_META := {
\tOverheadCleaver.WeaponType.CLEAVER:     {"label": "🔪 片刀",   "bg": Color(0.28, 0.22, 0.17, 0.92), "cost": 0},
\tOverheadCleaver.WeaponType.MALLET:      {"label": "🔨 大肉槌", "bg": Color(0.56, 0.32, 0.12, 0.92), "cost": 180},
\tOverheadCleaver.WeaponType.TWIN_BLADES: {"label": "⚔️ 双刃刀", "bg": Color(0.54, 0.14, 0.18, 0.92), "cost": 520}
}'''
    new_weapon_meta = '''const WEAPON_UI_META := {
\tOverheadCleaver.WeaponType.CLEAVER:     {"zh": "片刀",   "en": "Cleaver", "bg": Color(0.28, 0.22, 0.17, 0.92), "cost": 0},
\tOverheadCleaver.WeaponType.MALLET:      {"zh": "大肉槌", "en": "Mallet",  "bg": Color(0.56, 0.32, 0.12, 0.92), "cost": 180},
\tOverheadCleaver.WeaponType.TWIN_BLADES: {"zh": "双刃刀", "en": "Twins",   "bg": Color(0.54, 0.14, 0.18, 0.92), "cost": 520}
}'''
    assert old_weapon_meta in mol, "WEAPON_UI_META not matched"
    mol = mol.replace(old_weapon_meta, new_weapon_meta)

    # Add language detection helper & ui_lang state right after rampage_mode
    old_state_anchor = "var rampage_mode: bool = true"
    new_state_anchor = '''var rampage_mode: bool = true
var ui_lang: String = "zh"

func _detect_web_lang() -> void:
\tif OS.has_feature("web"):
\t\tvar res = JavaScriptBridge.eval("(function(){try{var p=new URLSearchParams(window.location.search).get('lang');if(p==='en'||p==='zh')return p;var s=localStorage.getItem('kaoru_gallery_lang');if(s==='en'||s==='zh')return s;return (navigator.language||'zh').toLowerCase().startsWith('zh')?'zh':'en';}catch(e){return 'zh';}})()", true)
\t\tif str(res) == "en":
\t\t\tui_lang = "en"

func _tr(zh_text: String, en_text: String) -> String:
\treturn en_text if ui_lang == "en" else zh_text'''
    assert old_state_anchor in mol
    mol = mol.replace(old_state_anchor, new_state_anchor, 1)

    mol = mol.replace("_load_save_data()", "_detect_web_lang()\n\t_load_save_data()", 1)

    # Clean emoji-free localized strings across HUD updates & toasts
    replacements = [
        (
            '_show_toast("🔥 暴走狂切 10 秒！天降巨果雨 · 按住拖扫狂切！", 2.2)',
            '_show_toast(_tr("暴走狂切 10 秒！天降巨果雨 · 按住拖扫狂切！", "10s FEVER TIME! Giant Fruit Rain — Hold & Sweep!"), 2.2)',
        ),
        (
            '_show_toast("✨ 暴走结算！碎果 %d 颗 · 最高 x%d · +%d 🪙" % [_fever_fruits_this_run, maxi(1, _fever_best_combo_this_run), _fever_coins_this_run], 2.8)',
            '_show_toast(_tr("暴走结算 · 碎果 %d 颗 · 最高 x%d · +%d 币", "FEVER CLEAR · %d Fruits · Max x%d · +%d Coins") % [_fever_fruits_this_run, maxi(1, _fever_best_combo_this_run), _fever_coins_this_run], 2.8)',
        ),
        (
            '_btn_slow_mo.text = "⏱ 慢放" if slow_mo_enabled else "⏱ 原速"',
            '_btn_slow_mo.text = _tr("慢放", "Slow") if slow_mo_enabled else _tr("原速", "1x")',
        ),
        (
            '_lbl_stats.text = "🪙 %d 币  ·  🍉 %d 颗  ·  🔥 最高 x%d" % [coins, fruit_count, best_combo]',
            '_lbl_stats.text = _tr("%d 币 · %d 颗 · 最高 x%d", "%d Coins · %d Fruits · Max x%d") % [coins, fruit_count, best_combo]',
        ),
        (
            '_lbl_rage.text = "🔥 暴走狂切 %.1fs · 按住拖扫狂切！" % maxf(0.0, fever_time_left)',
            '_lbl_rage.text = _tr("暴走狂切 %.1fs · 按住拖扫狂切！", "FEVER %.1fs · Hold & Sweep!") % maxf(0.0, fever_time_left)',
        ),
        (
            'var c_txt := " · x%d 连击" % _get_combo_mult() if combo_count >= 3 else ""\n\t\t\t_lbl_rage.text = "🔥 怒气 %d%%%s" % [int(round(rage)), c_txt]',
            'var c_txt := (_tr(" · x%d 连击", " · x%d Combo") % _get_combo_mult()) if combo_count >= 3 else ""\n\t\t\t_lbl_rage.text = _tr("怒气 %d%%%s", "RAGE %d%%%s") % [int(round(rage)), c_txt]',
        ),
        (
            '_btn_mode.text = "🔥 暴走模式"',
            '_btn_mode.text = _tr("暴走模式", "FEVER MODE")',
        ),
        (
            '_btn_mode.text = "🧘 自由模式"',
            '_btn_mode.text = _tr("自由模式", "ZEN MODE")',
        ),
        (
            '_lbl_stats.text = "🪙 0 币  ·  🍉 0 颗  ·  🔥 最高 x0"',
            '_lbl_stats.text = _tr("0 币 · 0 颗 · 最高 x0", "0 Coins · 0 Fruits · Max x0")',
        ),
        (
            '_lbl_rage.text = "🔥 怒气 0%"',
            '_lbl_rage.text = _tr("怒气 0%", "RAGE 0%")',
        ),
        (
            '_btn_mode = _make_micro_btn("🔥 暴走模式", Color(0.66, 0.24, 0.06, 0.88))',
            '_btn_mode = _make_micro_btn(_tr("暴走模式", "FEVER MODE"), Color(0.66, 0.24, 0.06, 0.88))',
        ),
        (
            '_btn_fruit_tray = _make_micro_btn("🍉 西瓜 ▴", Color(0.56, 0.14, 0.14, 0.88))',
            '_btn_fruit_tray = _make_micro_btn(_tr("西瓜 ▲", "Melon ▲"), Color(0.56, 0.14, 0.14, 0.88))',
        ),
        (
            'var arrow := " ▾" if _fruit_tray_open else " ▴"',
            'var arrow := " ▼" if _fruit_tray_open else " ▲"',
        ),
        (
            'var b := _make_micro_btn(str(meta["label"]), meta["bg"] as Color)',
            'var b := _make_micro_btn(str(meta[ui_lang]), meta["bg"] as Color)',
        ),
        (
            'var wb := _make_micro_btn(str(wmeta["label"]), wmeta["bg"] as Color)',
            'var wb := _make_micro_btn(str(wmeta[ui_lang]), wmeta["bg"] as Color)',
        ),
        (
            '_hint_lbl.text = "切果攒怒气触发暴走 · 下方秒切 片刀 / 大肉槌 / 双刃刀 (Z/X/V 或 Tab)"',
            '_hint_lbl.text = _tr("点击或长按切果攒怒气触发暴走 · 下方秒切 片刀 / 大肉槌 / 双刃刀", "Click or hold to slice & charge FEVER · Switch Cleaver / Mallet / Twins below")',
        ),
        (
            'var btn_rot := _make_micro_btn("🔄 旋刀", Color(0.14, 0.12, 0.10, 0.76))',
            'var btn_rot := _make_micro_btn(_tr("旋刀", "Rotate"), Color(0.14, 0.12, 0.10, 0.76))',
        ),
        (
            'var btn_new := _make_micro_btn("✨ 投果", Color(0.24, 0.18, 0.12, 0.84))',
            'var btn_new := _make_micro_btn(_tr("投果", "Drop"), Color(0.24, 0.18, 0.12, 0.84))',
        ),
        (
            'var btn_clean := _make_micro_btn("🧽 擦净", Color(0.14, 0.12, 0.10, 0.78))',
            'var btn_clean := _make_micro_btn(_tr("擦净", "Clean"), Color(0.14, 0.12, 0.10, 0.78))',
        ),
        (
            '_btn_slow_mo = _make_micro_btn("⏱ 原速", Color(0.14, 0.12, 0.10, 0.72))',
            '_btn_slow_mo = _make_micro_btn(_tr("原速", "1x"), Color(0.14, 0.12, 0.10, 0.72))',
        ),
        (
            '_btn_fruit_tray.text = str(sel_meta["label"]) + arrow',
            '_btn_fruit_tray.text = str(sel_meta[ui_lang]) + arrow',
        ),
        # Place native Godot "← 返回展馆 / ← Gallery" button cleanly inside an HBox alongside stat_pill (zero overlap at ANY viewport ratio!)
        (
            '\t# 1) Top-left minimalist coin + fruit + best combo pill\n\tvar stat_pill := PanelContainer.new()\n\tstat_pill.offset_left = 18.0\n\tstat_pill.offset_top = 14.0\n\tstat_pill.add_theme_stylebox_override("panel", _make_micro_pill(Color(0.09, 0.075, 0.065, 0.70), 16))\n\troot.add_child(stat_pill)',
            '\t# 1) Top-left HBox: Back to Gallery button + minimalist coin/fruit/combo pill (never overlaps on any viewport!)\n\tvar top_left_bar := HBoxContainer.new()\n\ttop_left_bar.offset_left = 18.0\n\ttop_left_bar.offset_top = 14.0\n\ttop_left_bar.add_theme_constant_override("separation", 10)\n\troot.add_child(top_left_bar)\n\n\tif OS.has_feature("web"):\n\t\tvar btn_back := _make_micro_btn(_tr("← 返回展馆", "← Gallery"), Color(0.09, 0.075, 0.065, 0.76))\n\t\tbtn_back.pressed.connect(func(): JavaScriptBridge.eval("window.location.href=\'../?lang=" + ui_lang + "\'"))\n\t\ttop_left_bar.add_child(btn_back)\n\n\tvar stat_pill := PanelContainer.new()\n\tstat_pill.add_theme_stylebox_override("panel", _make_micro_pill(Color(0.09, 0.075, 0.065, 0.70), 16))\n\ttop_left_bar.add_child(stat_pill)',
        ),
        # Warm soft studio lighting tuned specifically for WebGL2 Compatibility (softens hard shadows without SSAO!)
        (
            'env.ambient_light_energy = 0.58',
            'env.ambient_light_energy = 0.92',
        ),
        (
            'env.tonemap_exposure = 0.95',
            'env.tonemap_exposure = 1.02',
        ),
        (
            'env.ssao_enabled = true',
            'env.ssao_enabled = false',
        ),
        (
            'sun.light_energy = 1.48',
            'sun.light_energy = 1.32',
        ),
        (
            'fill.light_color = Color(0.84, 0.90, 0.98)\n\tfill.light_energy = 0.24',
            'fill.light_color = Color(0.98, 0.95, 0.90)\n\tfill.light_energy = 0.48',
        ),
        (
            '_key_light.light_energy = lerpf(1.48, 1.66, fever_blend)',
            '_key_light.light_energy = lerpf(1.32, 1.50, fever_blend)',
        ),
        (
            '_studio_env.tonemap_exposure = lerpf(0.95, 1.01, fever_blend)',
            '_studio_env.tonemap_exposure = lerpf(1.02, 1.08, fever_blend)',
        ),
    ]

    for old, new in replacements:
        assert old in mol, f"Missing expected patch anchor in main_overhead_lab.gd:\n{old}"
        mol = mol.replace(old, new)

    # Silence Chrome navigator.vibrate pre-gesture intervention warnings on Web
    mol = re.sub(
        r'(\t+)Input\.vibrate_handheld\(([^)]+)\)',
        r'\1if not OS.has_feature("web"):\n\1\tInput.vibrate_handheld(\2)',
        mol,
    )

    mol_path.write_text(mol, encoding="utf-8")
    return mol


def write_custom_web_shell(out_dir: Path) -> None:
    """Replaces Godot's default HTML with a warm-walnut gallery WebGL2 launcher shell."""
    # Extract exact GODOT_CONFIG generated by Godot's exporter first
    default_html = (out_dir / "index.html").read_text(encoding="utf-8")
    m = re.search(r"const GODOT_CONFIG = (\{.*?\});", default_html, re.S)
    assert m, "Could not locate GODOT_CONFIG in Godot exported index.html"
    godot_config_json = m.group(1)

    shell_template = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="theme-color" content="#140F0C" />
  <title>FruitPress · 切果解压室 — Play in Browser</title>
  <meta name="description" content="FruitPress · 切果解压室 — 11 种写实 3D 体积水果、片刀 / 大肉槌 / 双刃刀与暴走巨果雨，浏览器点开即切。Real-time 3D ASMR fruit slicing in WebGL2." />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="FruitPress · 切果解压室" />
  <meta property="og:description" content="11 photorealistic 3D fruits, 3 contrasting weapons, and Rampage Fever — instant WebGL2 play in your browser." />
  <meta property="og:image" content="https://kaorumiyagawa.github.io/assets/plates/fruitpress-hero.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="https://kaorumiyagawa.github.io/assets/plates/fruitpress-hero.jpg" />
  <link rel="icon" type="image/svg+xml" href="../assets/favicon.svg" />
  <style>
    @font-face {
      font-family: "EB Garamond";
      font-style: normal;
      font-weight: 400 700;
      font-display: swap;
      src: url("../assets/fonts/eb-garamond-latin-ext.woff2") format("woff2");
      unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
    }
    @font-face {
      font-family: "EB Garamond";
      font-style: normal;
      font-weight: 400 700;
      font-display: swap;
      src: url("../assets/fonts/eb-garamond-latin.woff2") format("woff2");
      unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
    }
    @font-face {
      font-family: "Archivo";
      font-style: normal;
      font-weight: 400 700;
      font-display: swap;
      src: url("../assets/fonts/archivo-latin-ext.woff2") format("woff2");
      unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
    }
    @font-face {
      font-family: "Archivo";
      font-style: normal;
      font-weight: 400 700;
      font-display: swap;
      src: url("../assets/fonts/archivo-latin.woff2") format("woff2");
      unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
    }

    :root {
      --walnut: #140f0c;
      --walnut-surface: #1e1611;
      --walnut-raised: #291e17;
      --cream: #f7f1e5;
      --cream-soft: rgba(247, 238, 224, 0.78);
      --cream-muted: rgba(247, 236, 220, 0.62);
      --rule: rgba(247, 238, 224, 0.16);
      --crimson: #d4312c;
      --amber: #f2a426;
      --amber-soft: rgba(242, 164, 38, 0.14);
      --amber-border: rgba(242, 164, 38, 0.42);
      --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
      --font-serif: "EB Garamond", "Songti SC", "STSong", "Noto Serif SC", Georgia, serif;
      --font-sans: "Archivo", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", -apple-system, sans-serif;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    ::selection { background: rgba(242, 164, 38, 0.28); color: var(--cream); }

    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: var(--walnut);
      color: var(--cream);
      font-family: var(--font-sans);
      -webkit-font-smoothing: antialiased;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }

    #canvas {
      display: block;
      width: 100%;
      height: 100%;
      outline: none;
      touch-action: none;
    }

    a:focus-visible,
    button:focus-visible {
      outline: 2px solid var(--amber);
      outline-offset: 2px;
    }

    /* Gallery back pill inside loading / fallback curtain */
    .gallery-back {
      position: fixed;
      top: max(14px, env(safe-area-inset-top));
      left: max(16px, env(safe-area-inset-left));
      z-index: 40;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 36px;
      padding: 0 14px;
      border-radius: 999px;
      background: rgba(20, 14, 10, 0.84);
      border: 1px solid rgba(247, 238, 224, 0.22);
      color: var(--cream);
      text-decoration: none;
      font-size: 13.5px;
      font-weight: 500;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      transition: background-color 150ms var(--ease-out), border-color 150ms var(--ease-out), transform 140ms var(--ease-out);
    }
    @media (hover: hover) and (pointer: fine) {
      .gallery-back:hover {
        background: rgba(38, 27, 19, 0.96);
        border-color: rgba(242, 164, 38, 0.55);
      }
    }
    .gallery-back:active { transform: scale(0.97); }

    /* Warm walnut loading & fallback curtain */
    #status {
      position: fixed;
      inset: 0;
      z-index: 30;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: max(66px, calc(env(safe-area-inset-top) + 52px)) 20px max(28px, env(safe-area-inset-bottom));
      overflow-y: auto;
      background:
        radial-gradient(880px 520px at 50% 38%, rgba(68, 43, 26, 0.58), rgba(20, 15, 12, 0.97) 74%),
        var(--walnut);
      transition: opacity 240ms var(--ease-out);
    }
    #status.is-hidden {
      opacity: 0;
      pointer-events: none;
    }
    #status.is-fallback {
      touch-action: pan-y;
      user-select: text;
      -webkit-user-select: text;
    }

    .loader-card {
      margin: auto 0;
      width: min(500px, 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      text-align: center;
    }

    .loader-preview {
      width: 100%;
      aspect-ratio: 16 / 9;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid var(--rule);
      background: var(--walnut-surface);
      position: relative;
    }
    .loader-preview img,
    .loader-preview video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      background: #0e0a08;
    }

    .loader-title {
      font-family: var(--font-serif);
      font-size: clamp(26px, 4.5vw, 32px);
      font-weight: 600;
      letter-spacing: -0.015em;
      line-height: 1.15;
      text-wrap: balance;
      margin-top: 2px;
    }

    /* Active loading section (hidden immediately on WebGL2 / fatal fallback) */
    .loader-progress-wrap {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .loader-progress-wrap[hidden] {
      display: none;
    }

    .loader-sub {
      font-size: 14px;
      line-height: 1.5;
      color: var(--cream-soft);
    }

    .progress-track {
      position: relative;
      width: 100%;
      height: 6px;
      border-radius: 999px;
      background: rgba(247, 238, 224, 0.14);
      overflow: hidden;
    }
    .progress-fill {
      width: 100%;
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, var(--crimson), var(--amber));
      transform-origin: left center;
      transform: scaleX(0.04);
      transition: transform 150ms linear;
    }
    .progress-track.is-indeterminate .progress-fill {
      width: 38%;
      transform: translateX(-100%);
      transition: none;
      animation: indeterminateSweep 1.35s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    }
    .progress-track.is-compiling .progress-fill {
      transform: scaleX(1);
      animation: compilePulse 1.1s ease-in-out infinite;
    }

    @keyframes indeterminateSweep {
      0% { transform: translateX(-110%); }
      100% { transform: translateX(300%); }
    }
    @keyframes compilePulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.62; }
    }

    .loader-pct {
      font-size: 13px;
      font-variant-numeric: tabular-nums;
      color: var(--cream-soft);
      min-height: 18px;
    }
    .loader-hint {
      font-size: 12.5px;
      line-height: 1.5;
      color: var(--cream-muted);
      min-height: 18px;
    }
    .loader-hint[hidden] {
      display: none;
    }

    /* Diagnostic fallback panel (WebGL2 unavailable / runtime failure) */
    .fallback-panel {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 14px;
      text-align: left;
      padding: 18px 20px;
      border-radius: 14px;
      background: var(--walnut-surface);
      border: 1px solid var(--amber-border);
    }
    .fallback-panel[hidden] {
      display: none;
    }

    .fallback-head {
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }
    .fallback-icon {
      flex: 0 0 auto;
      width: 20px;
      height: 20px;
      margin-top: 2px;
      color: var(--amber);
    }
    .fallback-heading {
      font-size: 15px;
      font-weight: 600;
      line-height: 1.4;
      color: var(--cream);
    }
    .fallback-body {
      font-size: 13.5px;
      line-height: 1.65;
      color: var(--cream-soft);
    }
    .fallback-detail {
      font-size: 12px;
      line-height: 1.5;
      color: var(--cream-muted);
      padding-top: 2px;
      word-break: break-word;
    }
    .fallback-detail[hidden] {
      display: none;
    }

    .fallback-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      padding-top: 4px;
    }
    .action-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-height: 40px;
      padding: 0 16px;
      border-radius: 999px;
      font-family: var(--font-sans);
      font-size: 13.5px;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid transparent;
      transition: background-color 160ms var(--ease-out), border-color 160ms var(--ease-out), transform 150ms var(--ease-out);
    }
    .action-btn:active {
      transform: scale(0.97);
    }
    .action-btn.is-primary {
      background: var(--crimson);
      color: #fffaf3;
    }
    @media (hover: hover) and (pointer: fine) {
      .action-btn.is-primary:hover {
        background: #e13d37;
      }
    }
    .action-btn.is-secondary {
      background: var(--walnut-raised);
      border-color: rgba(247, 238, 224, 0.22);
      color: var(--cream);
    }
    @media (hover: hover) and (pointer: fine) {
      .action-btn.is-secondary:hover {
        background: #35271e;
        border-color: rgba(242, 164, 38, 0.5);
      }
    }
    .action-btn[hidden] {
      display: none;
    }

    @media (max-width: 520px) {
      .fallback-panel {
        padding: 16px;
      }
      .fallback-actions {
        flex-direction: column;
      }
      .action-btn {
        width: 100%;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .progress-track.is-indeterminate .progress-fill,
      .progress-track.is-compiling .progress-fill {
        animation: none;
      }
      .progress-track.is-indeterminate .progress-fill {
        width: 100%;
        transform: scaleX(0.28);
      }
      #status,
      .gallery-back,
      .action-btn {
        transition: opacity 150ms ease;
      }
    }
  </style>
</head>
<body>
  <canvas id="canvas">Your browser does not support WebGL2 canvas.</canvas>

  <div id="status" role="status" aria-live="polite">
    <a class="gallery-back" id="backLink" href="../">← 返回展馆</a>
    <div class="loader-card">
      <div class="loader-preview" id="previewStage">
        <img src="../assets/plates/fruitpress-hero.jpg" alt="FruitPress preview" />
      </div>
      <div class="loader-title" id="loaderTitle">FruitPress · 切果解压室</div>

      <div class="loader-progress-wrap" id="progressWrap">
        <div class="loader-sub" id="loaderSub">正在连接并准备 3D 胡桃木案板与真实切果声学…</div>
        <div class="progress-track is-indeterminate" id="progressTrack">
          <div class="progress-fill" id="progressFill"></div>
        </div>
        <div class="loader-pct" id="loaderPct">准备下载…</div>
        <div class="loader-hint" id="loaderHint" hidden></div>
      </div>

      <div class="fallback-panel" id="fallbackPanel" role="alert" hidden>
        <div class="fallback-head">
          <svg class="fallback-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <div class="fallback-heading" id="fallbackHeading"></div>
        </div>
        <p class="fallback-body" id="fallbackBody"></p>
        <p class="fallback-detail" id="fallbackDetail" hidden></p>
        <div class="fallback-actions">
          <a class="action-btn is-primary" id="tactileBtn" href="../tactilelab/"></a>
          <button type="button" class="action-btn is-primary" id="retryBtn" hidden></button>
          <a class="action-btn is-secondary" id="galleryBtn" href="../"></a>
        </div>
      </div>
    </div>
  </div>

  <script src="index.js"></script>
  <script>
    (function () {
      var qp = new URLSearchParams(window.location.search).get('lang');
      var saved = '';
      try { saved = localStorage.getItem('kaoru_gallery_lang') || ''; } catch (e) {}
      var lang = (qp === 'en' || qp === 'zh')
        ? qp
        : ((saved === 'en' || saved === 'zh')
          ? saved
          : ((navigator.language || 'zh').toLowerCase().startsWith('zh') ? 'zh' : 'en'));
      var isEn = lang === 'en';
      document.documentElement.lang = isEn ? 'en' : 'zh-CN';

      var galleryHref = '../?lang=' + lang;
      var tactileHref = '../tactilelab/?lang=' + lang;

      var canvasEl = document.getElementById('canvas');
      var statusEl = document.getElementById('status');
      var backLink = document.getElementById('backLink');
      var previewStage = document.getElementById('previewStage');
      var progressWrap = document.getElementById('progressWrap');
      var loaderSub = document.getElementById('loaderSub');
      var progressTrack = document.getElementById('progressTrack');
      var fillEl = document.getElementById('progressFill');
      var pctEl = document.getElementById('loaderPct');
      var hintEl = document.getElementById('loaderHint');
      var fallbackPanel = document.getElementById('fallbackPanel');
      var fallbackHeading = document.getElementById('fallbackHeading');
      var fallbackBody = document.getElementById('fallbackBody');
      var fallbackDetail = document.getElementById('fallbackDetail');
      var tactileBtn = document.getElementById('tactileBtn');
      var retryBtn = document.getElementById('retryBtn');
      var galleryBtn = document.getElementById('galleryBtn');

      backLink.textContent = isEn ? '← Gallery' : '← 返回展馆';
      backLink.href = galleryHref;
      tactileBtn.href = tactileHref;
      galleryBtn.href = galleryHref;
      galleryBtn.textContent = isEn ? 'Back to Gallery' : '返回展馆主页';
      tactileBtn.textContent = isEn ? 'Play TactileLab (No WebGL 2)' : '去玩指尖解压盒（免 WebGL 2）';
      retryBtn.textContent = isEn ? 'Reload Page' : '重新加载';
      retryBtn.addEventListener('click', function () { window.location.reload(); });

      document.getElementById('loaderTitle').textContent = isEn
        ? 'FruitPress · 3D Slicing Studio'
        : 'FruitPress · 切果解压室';
      loaderSub.textContent = isEn
        ? 'Connecting & preparing 3D walnut board and real ASMR audio…'
        : '正在连接并准备 3D 胡桃木案板与真实切果声学…';
      pctEl.textContent = isEn ? 'Connecting…' : '连接资源中…';

      var inFallback = false;
      var gameReady = false;
      var receivedBytes = false;
      var slowHintTimer = null;

      function mountPromoVideo() {
        if (previewStage.querySelector('video')) return;
        previewStage.innerHTML = '';
        var video = document.createElement('video');
        video.src = '../assets/videos/fruitpress-promo.mp4';
        video.poster = '../assets/plates/fruitpress-hero.jpg';
        video.controls = true;
        video.playsInline = true;
        video.setAttribute('playsinline', '');
        video.preload = 'metadata';
        video.setAttribute('aria-label', isEn ? 'FruitPress 26s Pure ASMR gameplay film' : '切果解压室 26 秒纯 ASMR 实机宣传片');
        previewStage.appendChild(video);
      }

      function enterFallback(kind, detail) {
        if (inFallback || gameReady) return;
        inFallback = true;
        if (slowHintTimer) { clearTimeout(slowHintTimer); slowHintTimer = null; }

        progressWrap.hidden = true;
        statusEl.classList.add('is-fallback');
        fallbackPanel.hidden = false;
        mountPromoVideo();

        if (kind === 'no-webgl2') {
          fallbackHeading.textContent = isEn
            ? 'WebGL 2 is unavailable in this browser'
            : '当前浏览器未开启 WebGL 2，无法初始化 3D 画面';
          fallbackBody.textContent = isEn
            ? 'FruitPress runs on a real-time Godot 4 3D engine—it is not stuck downloading. Cloud browsers, GPU-less sandboxes, or browsers with hardware acceleration turned off cannot initialize WebGL 2. Open this page in local Chrome, Edge, or Safari to play, or watch the 26s pure ASMR gameplay film above.'
            : '切果解压室由 Godot 4 实时 3D 引擎驱动，并非下载卡住——云浏览器、无 GPU 沙箱或关闭了硬件加速的浏览器无法初始化 WebGL 2 渲染环境。请改用本地 Chrome / Edge / Safari 开启硬件加速后游玩；也可以先在上方观看 26 秒纯 ASMR 实机演示。';
          tactileBtn.hidden = false;
          retryBtn.hidden = true;
        } else {
          fallbackHeading.textContent = isEn
            ? 'Unable to launch the 3D slicing engine'
            : '3D 切果引擎未能正常启动';
          fallbackBody.textContent = isEn
            ? 'The browser encountered an error while downloading or initializing the 3D bundle. Check your connection and reload, or watch the 26s gameplay film above.'
            : '下载或初始化 3D 资源包时发生异常。请检查网络后重试，或先在上方观看 26 秒实机宣传片。';
          tactileBtn.hidden = true;
          retryBtn.hidden = false;
        }

        if (detail) {
          fallbackDetail.textContent = detail;
          fallbackDetail.hidden = false;
        } else {
          fallbackDetail.hidden = true;
        }
      }

      function detectWebGL2() {
        try {
          var probe = document.createElement('canvas');
          var gl = probe.getContext('webgl2', {
            alpha: false,
            antialias: false,
            depth: true,
            failIfMajorPerformanceCaveat: false
          });
          if (!gl || (typeof gl.isContextLost === 'function' && gl.isContextLost())) {
            return false;
          }
          var ver = gl.getParameter(gl.VERSION);
          var loseExt = gl.getExtension('WEBGL_lose_context');
          if (loseExt) loseExt.loseContext();
          return Boolean(ver);
        } catch (e) {
          return false;
        }
      }

      canvasEl.addEventListener('webglcontextcreationerror', function (ev) {
        enterFallback('no-webgl2', ev && ev.statusMessage ? ev.statusMessage : '');
      });

      if (typeof Engine === 'undefined') {
        enterFallback('runtime', isEn ? 'Engine script (index.js) failed to load.' : '引擎脚本 (index.js) 加载失败。');
        return;
      }

      if (!Engine.isWebGLAvailable(2) || !detectWebGL2()) {
        enterFallback('no-webgl2');
        return;
      }

      var GODOT_CONFIG = __GODOT_CONFIG_JSON__;
      var engine = new Engine(GODOT_CONFIG);

      slowHintTimer = setTimeout(function () {
        if (!receivedBytes && !inFallback && !gameReady) {
          hintEl.textContent = isEn
            ? 'First visit fetches ~23 MB of 3D textures & audio from GitHub Pages…'
            : '首次打开需拉取约 23 MB 3D 材质与原声包，正在等待响应…';
          hintEl.hidden = false;
        }
      }, 6500);

      engine.startGame({
        onPrintError: function () {
          var args = Array.prototype.slice.call(arguments);
          console.error.apply(console, args);
          var msg = args.join(' ');
          if (!gameReady && /webgl\\s*2|unable to initialize.*video|failed to create.*webgl|display_server/i.test(msg)) {
            enterFallback('no-webgl2', msg);
          }
        },
        onProgress: function (current, total) {
          if (inFallback) return;
          if (current > 0) {
            receivedBytes = true;
            hintEl.hidden = true;
          }
          if (total > 0 && current > 0) {
            var ratio = Math.min(1, current / total);
            var pct = Math.min(100, Math.round(ratio * 100));
            if (pct >= 100) {
              progressTrack.classList.remove('is-indeterminate');
              progressTrack.classList.add('is-compiling');
              fillEl.style.transform = 'scaleX(1)';
              loaderSub.textContent = isEn
                ? 'Compiling WebAssembly & initializing WebGL 2 scene…'
                : '正在编译 WebAssembly 并初始化 WebGL 2 场景…';
              pctEl.textContent = '100%';
            } else {
              progressTrack.classList.remove('is-indeterminate', 'is-compiling');
              fillEl.style.transform = 'scaleX(' + Math.max(0.03, ratio).toFixed(4) + ')';
              loaderSub.textContent = isEn
                ? 'Downloading 3D fruits, walnut board & ASMR acoustics…'
                : '正在下载 3D 水果、胡桃木案板与真实切果声学…';
              pctEl.textContent = pct + '%';
            }
          } else if (current > 0) {
            pctEl.textContent = (current / 1048576).toFixed(1) + ' MB';
          }
        }
      }).then(function () {
        if (inFallback) return;
        gameReady = true;
        if (slowHintTimer) { clearTimeout(slowHintTimer); slowHintTimer = null; }
        progressTrack.classList.remove('is-indeterminate', 'is-compiling');
        fillEl.style.transform = 'scaleX(1)';
        pctEl.textContent = isEn ? 'Ready' : '就绪';
        setTimeout(function () {
          statusEl.classList.add('is-hidden');
          setTimeout(function () { statusEl.remove(); }, 280);
        }, 120);
      }).catch(function (err) {
        console.error(err);
        var msg = err && err.message ? err.message : String(err);
        if (/webgl/i.test(msg)) {
          enterFallback('no-webgl2', msg);
        } else {
          enterFallback('runtime', msg);
        }
      });
    })();
  </script>
</body>
</html>
"""
    (out_dir / "index.html").write_text(
        shell_template.replace("__GODOT_CONFIG_JSON__", godot_config_json),
        encoding="utf-8",
    )


def main() -> None:
    print(f"[stage] Preparing clean WebGL2 staging project at {WEB_STAGE}...")
    if WEB_STAGE.exists():
        shutil.rmtree(WEB_STAGE)
    WEB_STAGE.mkdir(parents=True, exist_ok=True)

    # 1) Copy scene & scripts
    (WEB_STAGE / "scenes").mkdir(parents=True, exist_ok=True)
    shutil.copy2(SRC_GAME / "scenes" / "fruit_lab.tscn", WEB_STAGE / "scenes" / "fruit_lab.tscn")

    (WEB_STAGE / "scripts").mkdir(parents=True, exist_ok=True)
    for rel in USED_SCRIPTS:
        shutil.copy2(SRC_GAME / rel, WEB_STAGE / rel)

    # 2) Copy referenced shaders & WAV audio files
    refs: set[str] = set()
    for rel in USED_SCRIPTS:
        txt = (SRC_GAME / rel).read_text(encoding="utf-8")
        for m in re.findall(r'res://[^\s"\')]+', txt):
            refs.add(m.replace("res://", ""))

    for r in sorted(refs):
        src_p = SRC_GAME / r
        dst_p = WEB_STAGE / r
        if not src_p.exists():
            continue
        if r.startswith("shaders/") or r.startswith("assets/audio/"):
            dst_p.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src_p, dst_p)

    # 3) Copy & optimize 4 GLTF models + their PBR JPG textures (max 1024px Q84)
    for mname in USED_MODELS:
        msrc = SRC_GAME / "assets" / "models" / mname
        mdst = WEB_STAGE / "assets" / "models" / mname
        for f in msrc.rglob("*"):
            if not f.is_file() or f.suffix == ".import":
                continue
            rel = f.relative_to(msrc)
            out_f = mdst / rel
            if f.suffix.lower() in (".jpg", ".jpeg"):
                resize_jpg(f, out_f, max_dim=1024, quality=84)
            else:
                out_f.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(f, out_f)

    # 4) Copy & optimize american_walnut_veneer PBR JPGs (max 1024px Q84)
    wv_src = SRC_GAME / "assets" / "textures" / "american_walnut_veneer"
    wv_dst = WEB_STAGE / "assets" / "textures" / "american_walnut_veneer"
    for f in wv_src.glob("*.jpg"):
        resize_jpg(f, wv_dst / f.name, max_dim=1024, quality=84)

    # 5) Copy & gently cap the 9 micro/blade PNGs (max 512px)
    for fname in FLAT_TEX_NAMES:
        fsrc = SRC_GAME / "assets" / "textures" / fname
        if fsrc.exists():
            resize_png(fsrc, WEB_STAGE / "assets" / "textures" / fname, max_dim=512)

    # 6) Resize HDRI cleanly to 1024x512 Radiance HDR (6.2 MB -> 1.5 MB)
    hdri_dst = WEB_STAGE / "assets" / "hdri" / "brown_photostudio_02_2k.hdr"
    hdri_dst.parent.mkdir(parents=True, exist_ok=True)
    run_cmd([
        "ffmpeg", "-y",
        "-i", str(SRC_GAME / "assets" / "hdri" / "brown_photostudio_02_2k.hdr"),
        "-vf", "scale=1024:512",
        str(hdri_dst),
    ])

    # 7) Patch scripts for portable res:// loading, WebGL2 lighting & bilingual HUD
    patched_mol = patch_web_scripts(WEB_STAGE)

    # 8) Subset Noto Sans SC for every glyph present in main_overhead_lab.gd
    build_subset_font(WEB_STAGE / "assets" / "fonts" / "ui_sans_web.ttf", patched_mol)

    # 9) Write WebGL2 project.godot & export_presets.cfg
    (WEB_STAGE / "project.godot").write_text(PROJECT_GODOT_WEB, encoding="utf-8")
    (WEB_STAGE / "export_presets.cfg").write_text(EXPORT_PRESETS_CFG, encoding="utf-8")

    # 10) Import resources cleanly with Godot 4.8 headless
    print("[godot] Importing Web staging assets...")
    run_cmd([str(GODOT_EXE), "--headless", "--path", str(WEB_STAGE), "--import"])

    # 11) Export single-threaded HTML5 WebGL2 release bundle into vendor-bundles/fruitpress/
    if OUT_BUNDLE.exists():
        shutil.rmtree(OUT_BUNDLE)
    OUT_BUNDLE.mkdir(parents=True, exist_ok=True)

    out_html = OUT_BUNDLE / "index.html"
    print(f"[godot] Exporting HTML5 release bundle -> {OUT_BUNDLE}...")
    run_cmd([str(GODOT_EXE), "--headless", "--path", str(WEB_STAGE), "--export-release", "Web", str(out_html)])

    # 12) Wrap exported bundle in bespoke warm-walnut gallery shell
    write_custom_web_shell(OUT_BUNDLE)

    # Report bundle file sizes
    total_bytes = 0
    print("\n=== Exported WebGL2 FruitPress Bundle ===")
    for p in sorted(OUT_BUNDLE.iterdir()):
        if p.is_file():
            sz = p.stat().st_size
            total_bytes += sz
            print(f"  {p.name:36s} {sz / 1024 / 1024:6.2f} MB")
    print(f"  TOTAL: {total_bytes / 1024 / 1024:.2f} MB")


if __name__ == "__main__":
    main()
