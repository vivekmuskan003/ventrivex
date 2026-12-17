import test from "node:test";
import assert from "node:assert/strict";
import {
    buildEvidenceGraph
} from "../services/evidenceGraphService.js";

test("evidence graph includes only validated citation edges", () => {
    const graph = buildEvidenceGraph({
        project: {
            _id: "project-1",
            name: "Test venture",
            assumptions: []
        },
        run: { _id: "run-1" },
        analysis: {
            metrics: {
                totalSources: 1,
                totalFindings: 1
            },
            assumptions: [],
            findings: [{
                id: "market-1",
                agent: "market",
                claim: "A test claim",
                evidenceStatus: "insufficient",
                sourceIds: ["SRC-valid", "SRC-unknown"]
            }],
            sources: [{
                id: "SRC-valid",
                title: "Known source",
                url: "https://example.test"
            }],
            risks: [],
            experiments: []
        },
        boardroom: null,
        humanReview: null
    });

    assert.equal(graph.nodes.some(
        item => item.id === "source-SRC-unknown"
    ), false);
    assert.deepEqual(
        graph.edges.map(item => item.label),
        ["cites"]
    );
});
