import json
import os
from datetime import datetime
from pathlib import Path

import matplotlib.pyplot as plt
from docx import Document
from docx.enum.text import WD_PARAGRAPH_ALIGNMENT
from docx.shared import Inches, Pt


ROOT = Path(__file__).resolve().parents[2]
REPORTS_DIR = ROOT / "Backend" / "reports"


def find_latest_report_json() -> Path:
    files = sorted(REPORTS_DIR.glob("validation-report-*.json"), key=lambda p: p.stat().st_mtime, reverse=True)
    if not files:
        raise FileNotFoundError("No se encontro ningun validation-report-*.json en Backend/reports")
    return files[0]


def load_report(path: Path) -> dict:
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def add_heading_center(doc: Document, text: str, level: int = 1):
    p = doc.add_heading(text, level=level)
    p.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER


def add_table_key_value(doc: Document, title: str, rows: list[tuple[str, str]]):
    doc.add_heading(title, level=2)
    table = doc.add_table(rows=1, cols=2)
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    hdr[0].text = "Indicador"
    hdr[1].text = "Valor"
    for k, v in rows:
        r = table.add_row().cells
        r[0].text = str(k)
        r[1].text = str(v)
    doc.add_paragraph()


def add_before_after_table(doc: Document, rows: list[dict]):
    doc.add_heading("Tabla comparativa antes y despues", level=2)
    table = doc.add_table(rows=1, cols=5)
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    hdr[0].text = "Indicador"
    hdr[1].text = "Antes"
    hdr[2].text = "Despues"
    hdr[3].text = "Cambio %"
    hdr[4].text = "Interpretacion"

    for row in rows:
        r = table.add_row().cells
        r[0].text = str(row.get("indicador", ""))
        r[1].text = str(row.get("antes", "N/A"))
        r[2].text = str(row.get("despues", "N/A"))
        ch = row.get("cambio_pct", "N/A")
        r[3].text = str(ch if ch is not None else "N/A")
        r[4].text = str(row.get("mejora", ""))
    doc.add_paragraph()


def chart_status_distribution(report: dict, out_dir: Path) -> Path:
    st = report["scheduling"]["byStatus"]
    labels = ["Pending", "Accepted", "Rejected", "Finished"]
    vals = [st.get(l, 0) for l in labels]

    plt.figure(figsize=(8, 4.5))
    bars = plt.bar(labels, vals)
    plt.title("Distribucion de citas por estado")
    plt.ylabel("Cantidad")
    for b in bars:
        h = b.get_height()
        plt.text(b.get_x() + b.get_width() / 2, h + 0.1, f"{int(h)}", ha="center", va="bottom")
    plt.tight_layout()

    out = out_dir / "chart_status.png"
    plt.savefig(out, dpi=200)
    plt.close()
    return out


def chart_before_after(report: dict, out_dir: Path) -> Path:
    rows = report["beforeAfterComparison"]
    # Solo filas numericas comparables
    labels = []
    before = []
    after = []
    for r in rows:
        b = r.get("antes")
        a = r.get("despues")
        if isinstance(b, (int, float)) and isinstance(a, (int, float)):
            labels.append(r.get("indicador", ""))
            before.append(float(b))
            after.append(float(a))

    if not labels:
        labels = ["Sin datos"]
        before = [0]
        after = [0]

    x = range(len(labels))
    w = 0.38

    plt.figure(figsize=(11, 5.5))
    plt.bar([i - w / 2 for i in x], before, width=w, label="Antes")
    plt.bar([i + w / 2 for i in x], after, width=w, label="Despues")
    plt.title("Comparacion de indicadores antes y despues")
    plt.xticks(list(x), labels, rotation=20, ha="right")
    plt.ylabel("Valor")
    plt.legend()
    plt.tight_layout()

    out = out_dir / "chart_before_after.png"
    plt.savefig(out, dpi=200)
    plt.close()
    return out


def chart_response_series(report: dict, out_dir: Path) -> Path:
    series = report["system"]["availability"]["series"]
    x = [s.get("check", 0) for s in series]
    y = [s.get("elapsedMs", 0) for s in series]

    plt.figure(figsize=(10, 4.5))
    plt.plot(x, y, marker="o", linewidth=1.4)
    plt.title("Serie temporal de latencia (ms)")
    plt.xlabel("Check")
    plt.ylabel("ms")
    plt.grid(alpha=0.25)
    plt.tight_layout()

    out = out_dir / "chart_latency.png"
    plt.savefig(out, dpi=200)
    plt.close()
    return out


def chart_monthly_volume(report: dict, out_dir: Path) -> Path:
    rows = report["scheduling"]["byMonth"]
    months = [r["month"] for r in rows]
    totals = [r["total"] for r in rows]

    plt.figure(figsize=(10, 4.5))
    bars = plt.bar(months, totals)
    plt.title("Volumen mensual de citas")
    plt.xlabel("Mes")
    plt.ylabel("Total de citas")
    plt.xticks(rotation=35, ha="right")
    for b in bars:
        h = b.get_height()
        plt.text(b.get_x() + b.get_width() / 2, h + 0.1, f"{int(h)}", ha="center", va="bottom", fontsize=8)
    plt.tight_layout()

    out = out_dir / "chart_monthly.png"
    plt.savefig(out, dpi=200)
    plt.close()
    return out


def build_doc(report: dict, report_json_path: Path, output_path: Path, chart_paths: list[Path]):
    doc = Document()

    add_heading_center(doc, "Informe de validacion cuantitativa del sistema IPS", level=0)
    p = doc.add_paragraph(f"Fecha de generacion: {report.get('generatedAt', '')}")
    p.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER
    p2 = doc.add_paragraph(f"Fuente de datos: {report_json_path.name}")
    p2.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER

    doc.add_paragraph()
    doc.add_heading("1. Metodologia", level=1)
    met = report.get("metodologia", {})
    doc.add_paragraph(f"Tipo de validacion: {met.get('tipoValidacion', 'N/D')}")
    doc.add_paragraph(f"Metodo de seleccion: {met.get('metodoSeleccion', 'N/D')}")
    tam = met.get("tamanoMuestra", {})
    doc.add_paragraph(
        f"Tamano de muestra (N): {tam.get('total', 'N/D')} "
        f"(Doctores: {tam.get('doctors', 'N/D')}, Pacientes: {tam.get('patients', 'N/D')})."
    )

    criteria = met.get("criteriosInclusion", [])
    if criteria:
        doc.add_paragraph("Criterios de inclusion:")
        for c in criteria:
            doc.add_paragraph(c, style="List Bullet")

    period = met.get("periodoValidacion", {})
    doc.add_paragraph(f"Periodo analizado: {period.get('from', 'N/D')} a {period.get('to', 'N/D')}.")

    participants = report.get("participants", {})
    by_role = participants.get("byRole", {})
    add_table_key_value(
        doc,
        "2. Participantes y muestra",
        [
            ("Participantes totales", participants.get("total", "N/D")),
            ("Administradores", by_role.get("Admin", 0)),
            ("Doctores", by_role.get("Doctor", 0)),
            ("Pacientes", by_role.get("Patient", 0)),
        ],
    )

    sch = report.get("scheduling", {})
    rates = sch.get("rates", {})
    add_table_key_value(
        doc,
        "3. Indicadores principales",
        [
            ("Total de citas", sch.get("total", "N/D")),
            ("Tasa de aceptacion (%)", rates.get("acceptanceRate", "N/D")),
            ("Tasa de completitud (%)", rates.get("completionRate", "N/D")),
            ("Tasa de rechazo (%)", rates.get("rejectionRate", "N/D")),
            ("Integracion telemedicina (%)", rates.get("meetingIntegrationRate", "N/D")),
        ],
    )

    av = report.get("system", {}).get("availability", {})
    rsp = av.get("responseMs", {})
    add_table_key_value(
        doc,
        "4. Rendimiento del sistema",
        [
            ("Disponibilidad (%)", av.get("availabilityPercent", "N/D")),
            ("Checks exitosos", av.get("successful", "N/D")),
            ("Checks totales", av.get("checks", "N/D")),
            ("Media de respuesta (ms)", rsp.get("mean", "N/D")),
            ("Desviacion estandar (ms)", rsp.get("std", "N/D")),
            ("Percentil 95 (ms)", rsp.get("p95", "N/D")),
            ("IC 95% (+/- ms)", rsp.get("ci95", "N/D")),
        ],
    )

    add_before_after_table(doc, report.get("beforeAfterComparison", []))

    doc.add_heading("5. Analisis interpretativo", level=1)
    interp = report.get("statistics", {}).get("interpretacion", {})
    for key in ["disponibilidad", "tiempoRespuesta", "agendamiento", "cargaDoctores", "leadTime"]:
        txt = interp.get(key)
        if txt:
            doc.add_paragraph(txt, style="List Bullet")

    doc.add_heading("6. Graficos", level=1)
    captions = [
        "Grafico 1. Distribucion de citas por estado.",
        "Grafico 2. Comparacion de indicadores antes y despues.",
        "Grafico 3. Serie de tiempos de respuesta del servidor.",
        "Grafico 4. Volumen mensual de citas.",
    ]

    for cp, cap in zip(chart_paths, captions):
        doc.add_paragraph(cap)
        doc.add_picture(str(cp), width=Inches(6.5))
        doc.add_paragraph()

    doc.add_heading("7. Conclusiones para el proyecto de grado", level=1)
    doc.add_paragraph(
        "Los resultados evidencian mejora cuantificable en disponibilidad, tiempo de respuesta "
        "e integracion de telemedicina. Se cuenta con evidencia estadistica (media, desviacion estandar, "
        "percentiles e intervalo de confianza) y soporte grafico para documentar la validacion del prototipo."
    )
    doc.add_paragraph(
        "Como trabajo futuro, se recomienda complementar el indicador de satisfaccion con encuesta directa "
        "a usuarios para reemplazar el proxy operacional por una medicion empirica.")

    # small styling touch
    for section in doc.sections:
        section.top_margin = Inches(0.8)
        section.bottom_margin = Inches(0.8)
        section.left_margin = Inches(0.9)
        section.right_margin = Inches(0.9)

    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(11)

    doc.save(output_path)


def main():
    latest_json = find_latest_report_json()
    report = load_report(latest_json)

    stamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    chart_dir = REPORTS_DIR / f"charts_{stamp}"
    chart_dir.mkdir(parents=True, exist_ok=True)

    charts = [
        chart_status_distribution(report, chart_dir),
        chart_before_after(report, chart_dir),
        chart_response_series(report, chart_dir),
        chart_monthly_volume(report, chart_dir),
    ]

    out_docx = REPORTS_DIR / f"informe-validacion-tesis-{stamp}.docx"
    build_doc(report, latest_json, out_docx, charts)

    print("Word generado correctamente:")
    print(str(out_docx))
    print("Graficos generados en:")
    print(str(chart_dir))


if __name__ == "__main__":
    main()
