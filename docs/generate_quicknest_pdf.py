from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas
from reportlab.platypus import PageBreak, Paragraph, Preformatted, SimpleDocTemplate, Spacer


ROOT = Path(__file__).resolve().parent
MARKDOWN_PATH = ROOT / "QuickNest-Project-Documentation.md"
PDF_PATH = ROOT / "QuickNest-Project-Documentation.pdf"


def build_styles():
    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            name="DocTitle",
            parent=styles["Title"],
            alignment=TA_CENTER,
            textColor=colors.HexColor("#5c31cf"),
            fontSize=16,
            leading=18,
            spaceAfter=6,
        )
    )
    styles.add(
        ParagraphStyle(
            name="Section",
            parent=styles["Heading2"],
            textColor=colors.HexColor("#5c31cf"),
            fontSize=10,
            leading=11.2,
            spaceBefore=3,
            spaceAfter=2,
        )
    )
    styles.add(
        ParagraphStyle(
            name="SubSection",
            parent=styles["Heading3"],
            textColor=colors.HexColor("#251b38"),
            fontSize=8.2,
            leading=9.2,
            spaceBefore=2,
            spaceAfter=1,
        )
    )
    styles.add(
        ParagraphStyle(
            name="Body",
            parent=styles["BodyText"],
            fontSize=6.8,
            leading=8.2,
            alignment=TA_LEFT,
            textColor=colors.HexColor("#251b38"),
            spaceAfter=1,
        )
    )
    styles.add(
        ParagraphStyle(
            name="BulletBody",
            parent=styles["BodyText"],
            fontSize=6.8,
            leading=8.2,
            leftIndent=10,
            firstLineIndent=-7,
            textColor=colors.HexColor("#251b38"),
            spaceAfter=0.5,
        )
    )
    styles.add(
        ParagraphStyle(
            name="CodeBlock",
            parent=styles["Code"],
            fontName="Courier",
            fontSize=6.2,
            leading=7,
            backColor=colors.HexColor("#f5f1ff"),
            borderColor=colors.HexColor("#d9cffc"),
            borderWidth=0.5,
            borderPadding=3,
            spaceAfter=2,
        )
    )
    return styles


def markdown_to_story(markdown_text: str, styles):
    story = []
    in_code_block = False
    code_lines = []

    for raw_line in markdown_text.splitlines():
        line = raw_line.rstrip()

        if line.startswith("```"):
            if in_code_block:
              story.append(Preformatted("\n".join(code_lines), styles["CodeBlock"]))
              story.append(Spacer(1, 0.01 * inch))
              code_lines = []
              in_code_block = False
            else:
              in_code_block = True
            continue

        if in_code_block:
            code_lines.append(line)
            continue

        if not line.strip():
            story.append(Spacer(1, 0.01 * inch))
            continue

        if line.strip() == "<<<PAGEBREAK>>>":
            story.append(PageBreak())
            continue

        escaped = (
            line.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        )

        if escaped.startswith("# "):
            story.append(Paragraph(escaped[2:], styles["DocTitle"]))
            continue

        if escaped.startswith("## "):
            story.append(Paragraph(escaped[3:], styles["Section"]))
            continue

        if escaped.startswith("### "):
            story.append(Paragraph(escaped[4:], styles["SubSection"]))
            continue

        if escaped.startswith("- "):
            story.append(Paragraph(f"• {escaped[2:]}", styles["BulletBody"]))
            continue

        story.append(Paragraph(escaped, styles["Body"]))

    return story


def add_page_number(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 7)
    canvas.setFillColor(colors.HexColor("#73698b"))
    canvas.drawRightString(7.75 * inch, 0.32 * inch, f"Page {doc.page}")
    canvas.restoreState()


class CountingCanvas(canvas.Canvas):
    page_total = 0

    def showPage(self):
        CountingCanvas.page_total += 1
        super().showPage()

    def save(self):
        if self._pageNumber > CountingCanvas.page_total:
            CountingCanvas.page_total = self._pageNumber
        super().save()


def main():
    styles = build_styles()
    markdown_text = MARKDOWN_PATH.read_text(encoding="utf-8")

    doc = SimpleDocTemplate(
        str(PDF_PATH),
        pagesize=A4,
        rightMargin=16,
        leftMargin=16,
        topMargin=16,
        bottomMargin=16,
        title="QuickNest Project Documentation",
        author="OpenAI Codex",
    )

    story = markdown_to_story(markdown_text, styles)
    CountingCanvas.page_total = 0
    doc.build(
        story,
        onFirstPage=add_page_number,
        onLaterPages=add_page_number,
        canvasmaker=CountingCanvas,
    )
    print(CountingCanvas.page_total)


if __name__ == "__main__":
    main()
