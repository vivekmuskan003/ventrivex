import { jsPDF } from "jspdf";

function toPdfText(value) {
    return String(value ?? "")
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\x20-\x7e\u00a0-\u00ff]/g, " ");
}

function array(value) {
    return Array.isArray(value) ? value : [];
}

export function createReportPdf(report) {
    const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 17;
    const contentWidth = pageWidth - margin * 2;
    const lineHeight = 5;
    let y = margin;

    doc.setProperties({
        title: `${report.project.name} - Startup Validation Report`,
        subject: "Ventrivex startup validation report",
        creator: "Ventrivex"
    });

    function ensureSpace(height) {
        if (y + height > pageHeight - margin) {
            doc.addPage();
            y = margin;
        }
    }

    function addText(value, options) {
        const settings = options || {};
        const indent = settings.indent || 0;
        const size = settings.size || 10;
        const spacing = settings.spacing ?? 2;
        const lines = doc.splitTextToSize(
            toPdfText(value),
            contentWidth - indent
        );
        const height = lines.length * lineHeight;

        ensureSpace(height + spacing);

        doc.setFont(
            "helvetica",
            settings.bold ? "bold" : "normal"
        );
        doc.setFontSize(size);
        doc.setTextColor(
            ...(settings.color || [42, 48, 61])
        );
        doc.text(lines, margin + indent, y);
        y += height + spacing;
    }

    function addHeading(value, level) {
        const size = level === 1 ? 17 : 12;

        ensureSpace(size * 0.55 + 7);
        y += level === 1 ? 4 : 2;

        addText(value, {
            size,
            bold: true,
            color: level === 1
                ? [42, 55, 91]
                : [55, 77, 116],
            spacing: 4
        });

        if (level === 1) {
            doc.setDrawColor(122, 137, 184);
            doc.setLineWidth(0.35);
            doc.line(margin, y - 1, pageWidth - margin, y - 1);
        }
    }

    function addItem(label, value) {
        if (value == null || value === "") return;

        addText(label, {
            bold: true,
            spacing: 1
        });
        addText(value, {
            indent: 3,
            spacing: 3
        });
    }

    function addMetricCards(metrics) {
        const gap = 3;
        const tileWidth =
            (contentWidth - gap * (metrics.length - 1)) /
            metrics.length;
        const tileHeight = 22;

        ensureSpace(tileHeight + 8);

        metrics.forEach((metric, index) => {
            const x = margin + index * (tileWidth + gap);

            doc.setFillColor(239, 242, 249);
            doc.roundedRect(
                x,
                y,
                tileWidth,
                tileHeight,
                2,
                2,
                "F"
            );
            doc.setFont("helvetica", "bold");
            doc.setFontSize(13);
            doc.setTextColor(...metric.color);
            doc.text(
                toPdfText(metric.value),
                x + 3,
                y + 8
            );
            doc.setFont("helvetica", "normal");
            doc.setFontSize(7);
            doc.setTextColor(86, 96, 116);
            doc.text(
                toPdfText(metric.label),
                x + 3,
                y + 16
            );
        });

        y += tileHeight + 7;
    }

    doc.setFillColor(13, 19, 34);
    doc.rect(0, 0, pageWidth, 67, "F");
    doc.setFillColor(105, 190, 218);
    doc.rect(0, 66, pageWidth, 1.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(178, 191, 226);
    doc.text("VENTRIVEX  /  FOUNDER INTELLIGENCE", margin, 17);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(183, 197, 220);
    doc.text("STARTUP VALIDATION REPORT", margin, 26);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(248, 250, 255);
    const coverTitle = doc.splitTextToSize(
        toPdfText(report.project.name),
        contentWidth
    );
    doc.text(coverTitle.slice(0, 2), margin, 39);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(186, 197, 216);
    doc.text(
        `Generated ${new Date(report.generatedAt).toLocaleDateString()}  ·  Founder review completed`,
        margin,
        59
    );
    y = 77;

    const summary = report.executiveSummary || {};
    addHeading("Executive summary", 1);
    addItem("Summary", summary.statement);
    addItem(
        "Startup description",
        report.project.description ||
            report.project.problem ||
            "No description supplied."
    );
    addItem("Problem", report.project.problem);
    addItem("Solution", report.project.solution);
    addItem("Founder decision", report.humanJudgment?.decision);
    addItem("Founder notes", report.humanJudgment?.notes);
    addMetricCards([
        {
            label: "ACCEPTED",
            value: summary.accepted ?? 0,
            color: [27, 139, 103]
        },
        {
            label: "CHALLENGED",
            value: summary.challenged ?? 0,
            color: [166, 112, 28]
        },
        {
            label: "REJECTED",
            value: summary.rejected ?? 0,
            color: [189, 71, 83]
        },
        {
            label: "EVIDENCE COVERAGE",
            value: summary.evidenceCoverage == null
                ? "N/A"
                : `${summary.evidenceCoverage}%`,
            color: [60, 106, 175]
        }
    ]);

    addHeading("Founder assumptions", 1);
    for (const assumption of array(report.assumptions)) {
        const text = typeof assumption === "string"
            ? assumption
            : assumption.text ||
                assumption.assumption ||
                assumption.description ||
                "";

        if (text) addText(`- ${text}`);
    }

    addHeading("Research findings and human judgment", 1);
    for (const finding of array(report.findings)) {
        addHeading(finding.claim || "Finding", 2);
        addItem(
            "Evidence / verification",
            finding.verificationReason || finding.rationale
        );
        addItem("Evidence status", finding.evidenceStatus);
        addItem("Founder decision", finding.humanDecision);
        addItem("Founder reasoning", finding.humanReasoning);
        for (const source of array(report.sources).filter(item =>
            finding.sourceIds?.includes(item.id)
        )) {
            addItem("Cited source", `${source.title}\n${source.url}`);
        }
    }

    addHeading("Critical risks", 1);
    if (!array(report.risks).length) {
        addText("No risks recorded.");
    }
    for (const risk of array(report.risks)) {
        addHeading(
            `${risk.severity || "Unrated"} priority: ${risk.assumption || "Risk"}`,
            2
        );
        addItem("Risk", risk.description);
        addItem("Evidence basis", risk.evidenceBasis);
    }

    addHeading("Evidence gaps and bias indicators", 1);
    for (const item of [
        ...array(report.evidenceGaps),
        ...array(report.biasIndicators)
    ]) {
        addHeading(item.title || "Finding", 2);
        addText(item.explanation || "");
    }

    addHeading("Recommended validation experiments", 1);
    for (const experiment of array(report.validationExperiments)) {
        addHeading(experiment.assumption || "Experiment", 2);
        addItem("Objective", experiment.objective);
        addItem("Proposed method", experiment.method);
    }

    if (report.boardroom) {
        addHeading("AI Boardroom deliberation", 1);
        addText(report.boardroom.disclaimer || "");

        for (const argument of array(report.boardroom.arguments)) {
            addHeading(
                argument.perspective || "Perspective",
                2
            );
            addItem("Position", argument.position);
            addItem("Rationale", argument.rationale);
            addItem(
                "Uncertainties",
                array(argument.uncertainties).join("; ")
            );
            addItem(
                "Finding IDs",
                array(argument.findingIds).join(", ")
            );
            addItem(
                "Source IDs",
                array(argument.sourceIds).join(", ")
            );
        }

        for (const challenge of array(report.boardroom.challenges)) {
            addHeading("Boardroom challenge", 2);
            addItem("Perspective", challenge.perspective);
            addItem("Challenge", challenge.reason);
            addItem(
                "Missing information",
                challenge.missingInformation
            );
            addItem(
                "Finding IDs",
                array(challenge.findingIds).join(", ")
            );
            addItem(
                "Source IDs",
                array(challenge.sourceIds).join(", ")
            );
        }

        const adjudication =
            report.boardroom.adjudication || {};
        addItem(
            "Suggested validation experiments",
            array(adjudication.recommendedExperiments).join("\n")
        );
        addItem(
            "Critical evidence gaps",
            array(adjudication.criticalEvidenceGaps).join("\n")
        );
        addItem(
            "Founder questions",
            array(adjudication.founderQuestions).join("\n")
        );

        addHeading("Founder interventions", 2);
        for (const intervention of array(
            report.boardroom.interventions
        )) {
            addItem(
                intervention.action || "Founder input",
                intervention.text
            );
            addItem("Boardroom response", intervention.response);
        }
    }

    addHeading("Critical questions", 1);
    for (const question of array(report.criticalQuestions)) {
        addText(`- ${typeof question === "string" ? question : question.text || question.question || ""}`);
    }

    addHeading("Sources and references", 1);
    for (const [index, source] of array(report.sources).entries()) {
        addHeading(
            `Source ${index + 1}: ${source.title || source.publisher || ""}`,
            2
        );
        addItem("Publisher", source.publisher);
        addItem("URL", source.url);
        addText(source.excerpt || "");
    }

    addHeading("Limitations", 1);
    for (const limitation of array(report.limitations)) {
        addText(`- ${limitation}`);
    }

    const pageCount = doc.getNumberOfPages();
    for (let page = 1; page <= pageCount; page++) {
        doc.setPage(page);
        doc.setDrawColor(218, 223, 233);
        doc.setLineWidth(0.25);
        doc.line(
            margin,
            pageHeight - 13,
            pageWidth - margin,
            pageHeight - 13
        );
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(95, 105, 124);
        doc.text(
            "VENTRIVEX  /  STARTUP VALIDATION",
            margin,
            pageHeight - 8
        );
        doc.text(
            `Page ${page} of ${pageCount}`,
            pageWidth - margin,
            pageHeight - 8,
            { align: "right" }
        );
    }

    const safeName = toPdfText(report.project.name)
        .replace(/[^a-z0-9_-]+/gi, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60) || "venture";

    return {
        doc,
        filename: `ventrivex-${safeName}-report.pdf`
    };
}

export function downloadReportPdf(report) {
    const { doc, filename } = createReportPdf(report);
    doc.save(filename);
}
