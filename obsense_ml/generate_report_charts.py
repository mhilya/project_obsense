"""
Generator 6 gambar visualisasi hasil Machine Learning OBSENSE untuk docs/sistem_cerdas.md.
Menghasilkan SVG vektor presisi tinggi dari data & model .joblib asli, lalu dikonversi ke PNG
beresolusi tinggi (2x) di folder docs/images/ menggunakan sharp (Node.js).

Pemakaian:
  python obsense_ml/generate_report_charts.py
"""

import html
import json
import os
import subprocess
import warnings

import joblib
import numpy as np
import pandas as pd
import shap
from sklearn.metrics import confusion_matrix
from sklearn.model_selection import train_test_split

from train import (
    DATASET_PATH,
    FEATURE_LABELS,
    MODELS_DIR,
    NOMINAL_FEATURES,
    NUMERIC_FULL,
    NUMERIC_LIFESTYLE,
    OBESITY_ORDER,
    ORDINAL_FEATURES,
    TARGET_COL,
    map_transformed_feature_to_parent,
)

warnings.filterwarnings("ignore")

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT_DIR, "docs", "images")
os.makedirs(OUT_DIR, exist_ok=True)

SHORT_CLASS_LABELS = {
    "Insufficient_Weight": "Underweight",
    "Normal_Weight": "Normal",
    "Overweight_Level_I": "Overweight I",
    "Overweight_Level_II": "Overweight II",
    "Obesity_Type_I": "Obesity I",
    "Obesity_Type_II": "Obesity II",
    "Obesity_Type_III": "Obesity III",
}

FONT = "Segoe UI, Arial, Helvetica, sans-serif"


def esc(text):
    return html.escape(str(text))


def svg_wrap(width, height, body):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="0 0 {width} {height}">\n'
        f'<rect width="100%" height="100%" fill="#ffffff"/>\n'
        f'{body}\n'
        f'</svg>\n'
    )


def save_svg(filename, svg_content):
    svg_path = os.path.join(OUT_DIR, filename)
    with open(svg_path, "w", encoding="utf-8") as f:
        f.write(svg_content)
    return svg_path


# ---------------------------------------------------------------------------
# Gambar 3.2: Distribusi 7 Kelas Target & Rentang BMI per Kelas
# ---------------------------------------------------------------------------
def build_fig_3_2(df_clean):
    W, H = 1280, 520
    parts = [
        f'<text x="{W/2}" y="34" text-anchor="middle" font-family="{FONT}" font-size="18" font-weight="700" fill="#0f172a">'
        f'Distribusi 7 Kelas Target (n = {len(df_clean):,}) dan Sebaran BMI Aktual per Kelas</text>',
        f'<text x="{W/2}" y="54" text-anchor="middle" font-family="{FONT}" font-size="12" fill="#64748b">'
        f'Dataset UCI Obesity setelah penghapusan 24 data duplikat (acuan batas BMI standar WHO)</text>',
    ]

    # --- Panel Kiri: Bar Chart Jumlah Sampel ---
    lx, ly, lw, lh = 70, 95, 530, 340
    parts.append(
        f'<text x="{lx + lw/2}" y="82" text-anchor="middle" font-family="{FONT}" font-size="13.5" font-weight="700" fill="#1e293b">'
        f'(a) Jumlah Sampel Bersih per Kelas</text>'
    )
    counts = df_clean[TARGET_COL].value_counts()
    max_c = 400
    bar_colors = ["#0ea5e9", "#10b981", "#f59e0b", "#f97316", "#ef4444", "#dc2626", "#991b1b"]

    for g in [0, 100, 200, 300, 400]:
        gy = ly + lh - (g / max_c) * lh
        parts.append(f'<line x1="{lx}" y1="{gy:.1f}" x2="{lx+lw}" y2="{gy:.1f}" stroke="#e2e8f0" stroke-dasharray="4,4"/>')
        parts.append(f'<text x="{lx-10}" y="{gy+4:.1f}" text-anchor="end" font-family="{FONT}" font-size="11" fill="#64748b">{g}</text>')

    parts.append(f'<line x1="{lx}" y1="{ly+lh}" x2="{lx+lw}" y2="{ly+lh}" stroke="#94a3b8" stroke-width="1.2"/>')
    parts.append(f'<line x1="{lx}" y1="{ly}" x2="{lx}" y2="{ly+lh}" stroke="#94a3b8" stroke-width="1.2"/>')

    step_w = lw / len(OBESITY_ORDER)
    bar_w = step_w * 0.62
    for i, cls in enumerate(OBESITY_ORDER):
        c = int(counts.get(cls, 0))
        pct = c / len(df_clean) * 100
        bh = (c / max_c) * lh
        bx = lx + i * step_w + (step_w - bar_w) / 2
        by = ly + lh - bh
        parts.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{bar_w:.1f}" height="{bh:.1f}" rx="5" fill="{bar_colors[i]}"/>')
        parts.append(
            f'<text x="{bx + bar_w/2:.1f}" y="{by - 16:.1f}" text-anchor="middle" font-family="{FONT}" font-size="11" font-weight="700" fill="#0f172a">{c}</text>'
        )
        parts.append(
            f'<text x="{bx + bar_w/2:.1f}" y="{by - 4:.1f}" text-anchor="middle" font-family="{FONT}" font-size="9.5" fill="#64748b">({pct:.1f}%)</text>'
        )
        parts.append(
            f'<text x="{bx + bar_w/2:.1f}" y="{ly + lh + 18}" text-anchor="end" font-family="{FONT}" font-size="10.5" font-weight="600" fill="#334155" '
            f'transform="rotate(-25 {bx + bar_w/2:.1f} {ly + lh + 18})">{esc(SHORT_CLASS_LABELS[cls])}</text>'
        )

    # --- Panel Kanan: Horizontal Boxplot BMI per Kelas ---
    rx, ry, rw, rh = 720, 95, 510, 340
    parts.append(
        f'<text x="{rx + rw/2}" y="82" text-anchor="middle" font-family="{FONT}" font-size="13.5" font-weight="700" fill="#1e293b">'
        f'(b) Sebaran BMI (kg/m²) per Kelas &amp; Batas WHO</text>'
    )
    df_bmi = df_clean.copy()
    df_bmi["BMI"] = df_bmi["Weight"] / (df_bmi["Height"] ** 2)
    bmi_min, bmi_max = 12.0, 52.0

    def bx_map(val):
        clamped = max(bmi_min, min(bmi_max, float(val)))
        return rx + ((clamped - bmi_min) / (bmi_max - bmi_min)) * rw

    # Garis acuan WHO
    for thr in [18.5, 25.0, 30.0, 35.0, 40.0]:
        tx = bx_map(thr)
        parts.append(f'<line x1="{tx:.1f}" y1="{ry}" x2="{tx:.1f}" y2="{ry+rh}" stroke="#cbd5e1" stroke-dasharray="4,4"/>')
        parts.append(f'<text x="{tx:.1f}" y="{ry+rh+16}" text-anchor="middle" font-family="{FONT}" font-size="10" fill="#475569">{thr:g}</text>')

    parts.append(f'<line x1="{rx}" y1="{ry+rh}" x2="{rx+rw}" y2="{ry+rh}" stroke="#94a3b8" stroke-width="1.2"/>')
    parts.append(f'<text x="{rx + rw/2}" y="{ry+rh+36}" text-anchor="middle" font-family="{FONT}" font-size="11" font-weight="600" fill="#475569">Indeks Massa Tubuh / BMI (kg/m²)</text>')

    row_h = rh / len(OBESITY_ORDER)
    for i, cls in enumerate(OBESITY_ORDER):
        vals = df_bmi.loc[df_bmi[TARGET_COL] == cls, "BMI"].values
        q1, med, q3 = np.percentile(vals, [25, 50, 75])
        p5, p95 = np.percentile(vals, [5, 95])
        cy = ry + i * row_h + row_h / 2
        box_h = 20

        parts.append(f'<text x="{rx-10}" y="{cy+4:.1f}" text-anchor="end" font-family="{FONT}" font-size="11" font-weight="600" fill="#334155">{esc(SHORT_CLASS_LABELS[cls])}</text>')
        # Whisker P5-P95
        parts.append(f'<line x1="{bx_map(p5):.1f}" y1="{cy:.1f}" x2="{bx_map(p95):.1f}" y2="{cy:.1f}" stroke="{bar_colors[i]}" stroke-width="2"/>')
        parts.append(f'<line x1="{bx_map(p5):.1f}" y1="{cy-6:.1f}" x2="{bx_map(p5):.1f}" y2="{cy+6:.1f}" stroke="{bar_colors[i]}" stroke-width="2"/>')
        parts.append(f'<line x1="{bx_map(p95):.1f}" y1="{cy-6:.1f}" x2="{bx_map(p95):.1f}" y2="{cy+6:.1f}" stroke="{bar_colors[i]}" stroke-width="2"/>')
        # Box Q1-Q3
        x1, x3 = bx_map(q1), bx_map(q3)
        parts.append(f'<rect x="{x1:.1f}" y="{cy-box_h/2:.1f}" width="{max(2, x3-x1):.1f}" height="{box_h}" rx="3" fill="{bar_colors[i]}" fill-opacity="0.28" stroke="{bar_colors[i]}" stroke-width="2"/>')
        # Median line
        xm = bx_map(med)
        parts.append(f'<line x1="{xm:.1f}" y1="{cy-box_h/2:.1f}" x2="{xm:.1f}" y2="{cy+box_h/2:.1f}" stroke="#0f172a" stroke-width="2.5"/>')
        parts.append(f'<text x="{bx_map(p95)+6:.1f}" y="{cy+3.5:.1f}" font-family="{FONT}" font-size="9.5" fill="#475569">Med: {med:.1f}</text>')

    return save_svg("gambar_3_2_distribusi_kelas.svg", svg_wrap(W, H, "\n".join(parts)))


# ---------------------------------------------------------------------------
# Gambar 3.3: Perbandingan Akurasi 6 Eksperimen Model (Skenario A vs B)
# ---------------------------------------------------------------------------
def build_fig_3_3(meta):
    W, H = 1040, 500
    exps = meta["ab_experiments"]
    models = ["Logistic Regression (Baseline)", "Random Forest (Baseline)", "Random Forest (Tuned)"]
    short_models = ["Logistic Regression\n(Baseline)", "Random Forest\n(Baseline)", "Random Forest\n(Tuned)"]

    lookup = {}
    for row in exps:
        key = (row["model"], "A" if row["scenario"].startswith("A") else "B")
        lookup[key] = row

    parts = [
        f'<text x="{W/2}" y="36" text-anchor="middle" font-family="{FONT}" font-size="18" font-weight="700" fill="#0f172a">'
        f'Perbandingan Akurasi Uji 6 Percobaan Model (Skenario A vs Skenario B)</text>',
        f'<text x="{W/2}" y="56" text-anchor="middle" font-family="{FONT}" font-size="12" fill="#64748b">'
        f'Dievaluasi pada 418 sampel uji terstratifikasi (20% dari 2.087 baris bersih)</text>',
    ]

    # Legend
    parts.append('<rect x="335" y="72" width="14" height="14" rx="3" fill="#2563eb"/>')
    parts.append(f'<text x="355" y="84" font-family="{FONT}" font-size="12" font-weight="600" fill="#1e293b">Skenario A — Full (16 Fitur)</text>')
    parts.append('<rect x="555" y="72" width="14" height="14" rx="3" fill="#10b981"/>')
    parts.append(f'<text x="575" y="84" font-family="{FONT}" font-size="12" font-weight="600" fill="#1e293b">Skenario B — Lifestyle-Only (14 Fitur)</text>')

    px, py, pw, ph = 90, 110, 880, 305
    for g in [0, 20, 40, 60, 80, 100]:
        gy = py + ph - (g / 100.0) * ph
        parts.append(f'<line x1="{px}" y1="{gy:.1f}" x2="{px+pw}" y2="{gy:.1f}" stroke="#e2e8f0" stroke-dasharray="4,4"/>')
        parts.append(f'<text x="{px-12}" y="{gy+4:.1f}" text-anchor="end" font-family="{FONT}" font-size="11" fill="#64748b">{g}%</text>')

    parts.append(f'<line x1="{px}" y1="{py+ph}" x2="{px+pw}" y2="{py+ph}" stroke="#94a3b8" stroke-width="1.3"/>')
    parts.append(f'<line x1="{px}" y1="{py}" x2="{px}" y2="{py+ph}" stroke="#94a3b8" stroke-width="1.3"/>')

    group_w = pw / len(models)
    bar_w = 88
    gap = 18
    for i, m in enumerate(models):
        gx = px + i * group_w + group_w / 2
        row_a = lookup[(m, "A")]
        row_b = lookup[(m, "B")]

        for idx, (row, color, offset) in enumerate([(row_a, "#2563eb", -(bar_w + gap / 2)), (row_b, "#10b981", gap / 2)]):
            acc = row["test_accuracy"]
            bh = (acc / 100.0) * ph
            bx = gx + offset
            by = py + ph - bh
            parts.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{bar_w}" height="{bh:.1f}" rx="6" fill="{color}"/>')
            parts.append(
                f'<text x="{bx + bar_w/2:.1f}" y="{by - 20:.1f}" text-anchor="middle" font-family="{FONT}" font-size="12.5" font-weight="700" fill="#0f172a">{acc:.2f}%</text>'
            )
            parts.append(
                f'<text x="{bx + bar_w/2:.1f}" y="{by - 6:.1f}" text-anchor="middle" font-family="{FONT}" font-size="10" fill="#64748b">Salah: {row["misclassified"]}/418</text>'
            )

        lines = short_models[i].split("\n")
        parts.append(f'<text x="{gx:.1f}" y="{py+ph+24}" text-anchor="middle" font-family="{FONT}" font-size="12.5" font-weight="700" fill="#1e293b">{esc(lines[0])}</text>')
        parts.append(f'<text x="{gx:.1f}" y="{py+ph+40}" text-anchor="middle" font-family="{FONT}" font-size="11.5" fill="#64748b">{esc(lines[1])}</text>')

    return save_svg("gambar_3_3_perbandingan_model.svg", svg_wrap(W, H, "\n".join(parts)))


# ---------------------------------------------------------------------------
# Gambar 3.4: Confusion Matrix 7x7 (Skenario A & Skenario B)
# ---------------------------------------------------------------------------
def build_fig_3_4(cm_a, cm_b, acc_a, acc_b):
    W, H = 1320, 620
    parts = [
        f'<text x="{W/2}" y="34" text-anchor="middle" font-family="{FONT}" font-size="18" font-weight="700" fill="#0f172a">'
        f'Confusion Matrix 7 Kelas pada 418 Sampel Uji (Random Forest Tuned)</text>',
        f'<text x="{W/2}" y="54" text-anchor="middle" font-family="{FONT}" font-size="12" fill="#64748b">'
        f'Baris = Label Aktual (Ground Truth), Kolom = Prediksi Model (Diagonal Biru = Prediksi Benar)</text>',
    ]

    def draw_cm(ox, oy, cm, title):
        cell = 56
        n = len(OBESITY_ORDER)
        max_v = max(1, int(cm.max()))
        parts.append(
            f'<text x="{ox + (n*cell)/2}" y="{oy - 14}" text-anchor="middle" font-family="{FONT}" font-size="14" font-weight="700" fill="#1e293b">{esc(title)}</text>'
        )
        for r in range(n):
            for c in range(n):
                val = int(cm[r, c])
                x = ox + c * cell
                y = oy + r * cell
                if r == c:
                    alpha = 0.25 + 0.75 * (val / max_v)
                    fill = f"rgba(37,99,235,{alpha:.2f})"
                    txt_col = "#ffffff" if alpha > 0.55 else "#0f172a"
                elif val > 0:
                    alpha = min(0.85, 0.18 + 0.08 * val)
                    fill = f"rgba(239,68,68,{alpha:.2f})"
                    txt_col = "#7f1d1d"
                else:
                    fill = "#f8fafc"
                    txt_col = "#cbd5e1"
                parts.append(f'<rect x="{x}" y="{y}" width="{cell}" height="{cell}" fill="{fill}" stroke="#e2e8f0"/>')
                parts.append(
                    f'<text x="{x + cell/2}" y="{y + cell/2 + 5}" text-anchor="middle" font-family="{FONT}" font-size="13" '
                    f'font-weight="{"700" if val > 0 else "400"}" fill="{txt_col}">{val}</text>'
                )

            # Row label (Actual)
            parts.append(
                f'<text x="{ox - 10}" y="{oy + r*cell + cell/2 + 4}" text-anchor="end" font-family="{FONT}" font-size="11" font-weight="600" fill="#334155">'
                f'{esc(SHORT_CLASS_LABELS[OBESITY_ORDER[r]])}</text>'
            )
            # Column label (Predicted)
            cx = ox + r * cell + cell / 2
            cy = oy + n * cell + 16
            parts.append(
                f'<text x="{cx}" y="{cy}" text-anchor="end" font-family="{FONT}" font-size="11" font-weight="600" fill="#334155" '
                f'transform="rotate(-32 {cx} {cy})">{esc(SHORT_CLASS_LABELS[OBESITY_ORDER[r]])}</text>'
            )

        parts.append(
            f'<text x="{ox + (n*cell)/2}" y="{oy + n*cell + 92}" text-anchor="middle" font-family="{FONT}" font-size="12" font-weight="700" fill="#475569">Kelas Prediksi</text>'
        )
        parts.append(
            f'<text x="{ox - 104}" y="{oy + (n*cell)/2}" text-anchor="middle" font-family="{FONT}" font-size="12" font-weight="700" fill="#475569" '
            f'transform="rotate(-90 {ox - 104} {oy + (n*cell)/2})">Kelas Aktual</text>'
        )

    draw_cm(145, 105, cm_a, f"(a) Skenario A — Full 16 Fitur (Akurasi {acc_a:.2f}%)")
    draw_cm(805, 105, cm_b, f"(b) Skenario B — Lifestyle-Only 14 Fitur (Akurasi {acc_b:.2f}%)")

    return save_svg("gambar_3_4_confusion_matrix.svg", svg_wrap(W, H, "\n".join(parts)))


# ---------------------------------------------------------------------------
# Gambar 3.5: Feature Importance Skenario A vs Skenario B
# ---------------------------------------------------------------------------
def build_fig_3_5(meta):
    W, H = 1280, 520
    fi_a = meta["feature_importance"]["scenario_a_full"][:10]
    fi_b = meta["feature_importance"]["scenario_b_lifestyle"][:10]

    parts = [
        f'<text x="{W/2}" y="34" text-anchor="middle" font-family="{FONT}" font-size="18" font-weight="700" fill="#0f172a">'
        f'Perbandingan Bobot Feature Importance — Ablation Study (Top 10 Fitur)</text>',
        f'<text x="{W/2}" y="54" text-anchor="middle" font-family="{FONT}" font-size="12" fill="#64748b">'
        f'Dominasi antropometri (Weight &amp; Height ~70%) pada Skenario A vs pemerataan bobot perilaku pada Skenario B</text>',
    ]

    def draw_bars(ox, oy, items, max_w, color, title):
        bar_area_w = 340
        row_h = 38
        parts.append(f'<text x="{ox + bar_area_w/2}" y="{oy - 14}" text-anchor="middle" font-family="{FONT}" font-size="13.5" font-weight="700" fill="#1e293b">{esc(title)}</text>')
        for i, item in enumerate(items):
            y = oy + i * row_h
            w_val = float(item["weight"])
            bw = (w_val / max_w) * bar_area_w
            parts.append(f'<text x="{ox - 10}" y="{y + 17}" text-anchor="end" font-family="{FONT}" font-size="11" font-weight="600" fill="#334155">{esc(item["feature"])}</text>')
            parts.append(f'<rect x="{ox}" y="{y + 4}" width="{bar_area_w}" height="20" rx="4" fill="#f1f5f9"/>')
            parts.append(f'<rect x="{ox}" y="{y + 4}" width="{max(3, bw):.1f}" height="20" rx="4" fill="{color}"/>')
            parts.append(f'<text x="{ox + bw + 8:.1f}" y="{y + 18}" font-family="{FONT}" font-size="11" font-weight="700" fill="#0f172a">{w_val*100:.2f}%</text>')

    draw_bars(230, 100, fi_a, 0.50, "#2563eb", "(a) Skenario A — Full (16 Fitur)")
    draw_bars(870, 100, fi_b, 0.18, "#10b981", "(b) Skenario B — Lifestyle-Only (14 Fitur)")

    return save_svg("gambar_3_5_feature_importance.svg", svg_wrap(W, H, "\n".join(parts)))


# ---------------------------------------------------------------------------
# Gambar 3.6: Diverging Bar Chart Korelasi Pearson
# ---------------------------------------------------------------------------
def build_fig_3_6(meta):
    W, H = 980, 460
    corrs = sorted(meta["correlation_matrix"], key=lambda x: x["correlationWithObesity"], reverse=True)

    parts = [
        f'<text x="{W/2}" y="34" text-anchor="middle" font-family="{FONT}" font-size="18" font-weight="700" fill="#0f172a">'
        f'Korelasi Pearson (r) Fitur Utama terhadap Urutan Kelas Obesitas</text>',
        f'<text x="{W/2}" y="54" text-anchor="middle" font-family="{FONT}" font-size="12" fill="#64748b">'
        f'Nilai positif (merah) = searah peningkatan kelas obesitas; nilai negatif (hijau) = faktor protektif</text>',
    ]

    ox, oy, pw, ph = 260, 90, 640, 310
    min_r, max_r = -0.4, 1.0

    def rx_map(val):
        return ox + ((val - min_r) / (max_r - min_r)) * pw

    zero_x = rx_map(0.0)
    for g in [-0.4, -0.2, 0.0, 0.2, 0.4, 0.6, 0.8, 1.0]:
        gx = rx_map(g)
        stroke = "#475569" if abs(g) < 1e-6 else "#e2e8f0"
        dash = "" if abs(g) < 1e-6 else ' stroke-dasharray="4,4"'
        parts.append(f'<line x1="{gx:.1f}" y1="{oy}" x2="{gx:.1f}" y2="{oy+ph}" stroke="{stroke}"{dash}/>')
        parts.append(f'<text x="{gx:.1f}" y="{oy+ph+18}" text-anchor="middle" font-family="{FONT}" font-size="11" fill="#64748b">{g:+.1f}</text>')

    row_h = ph / len(corrs)
    for i, item in enumerate(corrs):
        r_val = float(item["correlationWithObesity"])
        cy = oy + i * row_h + row_h / 2
        bar_h = 22
        is_pos = r_val >= 0
        color = "#ef4444" if is_pos else "#10b981"
        x_end = rx_map(r_val)
        bx = min(zero_x, x_end)
        bw = abs(x_end - zero_x)

        parts.append(f'<text x="{ox - 12}" y="{cy + 4:.1f}" text-anchor="end" font-family="{FONT}" font-size="11.5" font-weight="600" fill="#1e293b">{esc(item["feature"])}</text>')
        parts.append(f'<rect x="{bx:.1f}" y="{cy - bar_h/2:.1f}" width="{max(2, bw):.1f}" height="{bar_h}" rx="4" fill="{color}"/>')
        txt_x = x_end + 8 if is_pos else x_end - 8
        anchor = "start" if is_pos else "end"
        parts.append(f'<text x="{txt_x:.1f}" y="{cy + 4:.1f}" text-anchor="{anchor}" font-family="{FONT}" font-size="11.5" font-weight="700" fill="{color}">{r_val:+.2f}</text>')

    parts.append(f'<text x="{ox + pw/2}" y="{oy + ph + 44}" text-anchor="middle" font-family="{FONT}" font-size="12" font-weight="600" fill="#475569">Koefisien Korelasi Pearson (r)</text>')
    return save_svg("gambar_3_6_korelasi_pearson.svg", svg_wrap(W, H, "\n".join(parts)))


# ---------------------------------------------------------------------------
# Gambar 3.7: Penjelasan SHAP Lokal (Studi Kasus Pasien di Subbab 3.5)
# ---------------------------------------------------------------------------
def build_fig_3_7(pipe_life):
    # Contoh pasien persis seperti paragraf terakhir Subbab 3.5:
    # Pria 24 thn, riwayat keluarga yes, tidak merokok, FAF=0.5, TUE=2.0, FCVC=2.0,
    # NCP=3, FAVC=yes, CH2O=1.5, CAEC=Frequently, SCC=no, CALC=no, MTRANS=Public_Transportation
    sample = pd.DataFrame([{
        "Age": 24.0,
        "FCVC": 2.0,
        "NCP": 3.0,
        "CH2O": 1.5,
        "FAF": 0.5,
        "TUE": 2.0,
        "Gender": "Male",
        "family_history_with_overweight": "yes",
        "FAVC": "yes",
        "SMOKE": "no",
        "SCC": "no",
        "MTRANS": "Public_Transportation",
        "CAEC": "Frequently",
        "CALC": "no",
    }])

    pred_class = pipe_life.predict(sample)[0]
    proba = pipe_life.predict_proba(sample)[0]
    classes = list(pipe_life.classes_)
    pred_idx = classes.index(pred_class)
    pred_prob = float(proba[pred_idx]) * 100

    pre = pipe_life.steps[0][1]
    clf = pipe_life.steps[-1][1]
    X_trans = pre.transform(sample)
    feature_names = pre.get_feature_names_out()
    original_cols = NUMERIC_LIFESTYLE + NOMINAL_FEATURES + ORDINAL_FEATURES

    explainer = shap.TreeExplainer(clf)
    sv = explainer.shap_values(X_trans)
    if isinstance(sv, list):
        class_sv = np.asarray(sv[pred_idx])[0]
    else:
        sv_arr = np.asarray(sv)
        class_sv = sv_arr[0, :, pred_idx] if sv_arr.ndim == 3 else sv_arr[0]

    grouped = {}
    for fname, val in zip(feature_names, class_sv):
        parent = map_transformed_feature_to_parent(fname, original_cols)
        grouped[parent] = grouped.get(parent, 0.0) + float(val)

    top5 = sorted(grouped.items(), key=lambda kv: abs(kv[1]), reverse=True)[:5]

    W, H = 980, 420
    parts = [
        f'<text x="{W/2}" y="34" text-anchor="middle" font-family="{FONT}" font-size="18" font-weight="700" fill="#0f172a">'
        f'Penjelasan Lokal SHAP — 5 Faktor Gaya Hidup Teratas (Studi Kasus 3.5)</text>',
        f'<text x="{W/2}" y="54" text-anchor="middle" font-family="{FONT}" font-size="12" fill="#64748b">'
        f'Model Skenario B (Lifestyle-Only) • Prediksi: {esc(pred_class.replace("_", " "))} ({pred_prob:.1f}%) • Merah = Mendorong Risiko, Hijau = Protektif</text>',
    ]

    ox, oy, pw, ph = 290, 92, 600, 250
    max_abs = max(0.08, max(abs(v) for _, v in top5) * 1.25)

    def sx_map(val):
        return ox + ((val + max_abs) / (2 * max_abs)) * pw

    zero_x = sx_map(0.0)
    ticks = np.linspace(-max_abs, max_abs, 5)
    for t in ticks:
        tx = sx_map(t)
        is_z = abs(t) < 1e-6
        stroke = "#475569" if is_z else "#e2e8f0"
        dash = "" if is_z else ' stroke-dasharray="4,4"'
        parts.append(f'<line x1="{tx:.1f}" y1="{oy}" x2="{tx:.1f}" y2="{oy+ph}" stroke="{stroke}"{dash}/>')
        parts.append(f'<text x="{tx:.1f}" y="{oy+ph+18}" text-anchor="middle" font-family="{FONT}" font-size="10.5" fill="#64748b">{t:+.3f}</text>')

    row_h = ph / len(top5)
    for i, (feat_key, shap_val) in enumerate(top5):
        label = FEATURE_LABELS.get(feat_key, (feat_key, ""))[0]
        raw_val = sample.iloc[0][feat_key]
        cy = oy + i * row_h + row_h / 2
        bar_h = 26
        is_pos = shap_val >= 0
        color = "#ef4444" if is_pos else "#10b981"
        x_end = sx_map(shap_val)
        bx = min(zero_x, x_end)
        bw = abs(x_end - zero_x)

        parts.append(f'<text x="{ox - 12}" y="{cy - 1:.1f}" text-anchor="end" font-family="{FONT}" font-size="11.5" font-weight="700" fill="#1e293b">{esc(label)}</text>')
        parts.append(f'<text x="{ox - 12}" y="{cy + 13:.1f}" text-anchor="end" font-family="{FONT}" font-size="10" fill="#64748b">Nilai: {esc(raw_val)}</text>')
        parts.append(f'<rect x="{bx:.1f}" y="{cy - bar_h/2:.1f}" width="{max(3, bw):.1f}" height="{bar_h}" rx="5" fill="{color}"/>')
        txt_x = x_end + 8 if is_pos else x_end - 8
        anchor = "start" if is_pos else "end"
        parts.append(f'<text x="{txt_x:.1f}" y="{cy + 4:.1f}" text-anchor="{anchor}" font-family="{FONT}" font-size="11.5" font-weight="700" fill="{color}">{shap_val:+.4f}</text>')

    parts.append(f'<text x="{ox + pw/2}" y="{oy + ph + 44}" text-anchor="middle" font-family="{FONT}" font-size="12" font-weight="600" fill="#475569">Kontribusi Nilai SHAP terhadap Peluang Kelas Terprediksi</text>')
    return save_svg("gambar_3_7_shap_studi_kasus.svg", svg_wrap(W, H, "\n".join(parts)))


def convert_svgs_to_png(svg_paths):
    node_script = """
    const path = require('path');
    const fs = require('fs');
    const sharp = require('./obsense_mobile/node_modules/sharp');
    const files = JSON.parse(process.argv[1]);
    (async () => {
      for (const svgPath of files) {
        const pngPath = svgPath.replace(/\\.svg$/, '.png');
        await sharp(svgPath, { density: 200 }).png().toFile(pngPath);
        fs.unlinkSync(svgPath);
        console.log('PNG:', path.basename(pngPath));
      }
    })().catch((e) => { console.error(e); process.exit(1); });
    """
    subprocess.run(
        ["node", "-e", node_script, json.dumps(svg_paths)],
        cwd=ROOT_DIR,
        check=True,
    )


def main():
    df_raw = pd.read_csv(DATASET_PATH)
    df_clean = df_raw.drop_duplicates().reset_index(drop=True)

    with open(os.path.join(MODELS_DIR, "metadata.json"), "r", encoding="utf-8") as f:
        meta = json.load(f)

    pipe_full = joblib.load(os.path.join(MODELS_DIR, "pipeline_full.joblib"))
    pipe_life = joblib.load(os.path.join(MODELS_DIR, "pipeline_lifestyle.joblib"))

    # Rekonstruksi split 80:20 identik dengan train.py (random_state=42, stratify=y)
    X_full = df_clean[NUMERIC_FULL + NOMINAL_FEATURES + ORDINAL_FEATURES]
    X_life = df_clean[NUMERIC_LIFESTYLE + NOMINAL_FEATURES + ORDINAL_FEATURES]
    y = df_clean[TARGET_COL]

    _, X_full_test, _, y_test = train_test_split(X_full, y, test_size=0.2, random_state=42, stratify=y)
    _, X_life_test, _, _ = train_test_split(X_life, y, test_size=0.2, random_state=42, stratify=y)

    y_pred_a = pipe_full.predict(X_full_test)
    y_pred_b = pipe_life.predict(X_life_test)

    cm_a = confusion_matrix(y_test, y_pred_a, labels=OBESITY_ORDER)
    cm_b = confusion_matrix(y_test, y_pred_b, labels=OBESITY_ORDER)

    svg_paths = [
        build_fig_3_2(df_clean),
        build_fig_3_3(meta),
        build_fig_3_4(
            cm_a,
            cm_b,
            meta["models"]["scenario_a_full"]["metrics"]["test_accuracy"],
            meta["models"]["scenario_b_lifestyle"]["metrics"]["test_accuracy"],
        ),
        build_fig_3_5(meta),
        build_fig_3_6(meta),
        build_fig_3_7(pipe_life),
    ]

    convert_svgs_to_png(svg_paths)
    print(f"✅ Berhasil membuat {len(svg_paths)} gambar PNG di {OUT_DIR}")


if __name__ == "__main__":
    main()
