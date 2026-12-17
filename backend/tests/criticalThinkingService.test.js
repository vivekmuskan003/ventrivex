import test from "node:test";
import assert from "node:assert/strict";
import {
    buildCriticalAnalysis
} from "../services/criticalThinkingService.js";

function analysisFor(assumptions) {
    return buildCriticalAnalysis(
        {
            _id: "project-123",
            name: "Test project",
            assumptions,
            sources: []
        },
        {
            _id: "run-123",
            warnings: [],
            agentResults: {
                evidence: { findings: [] },
                critic: { challenges: [] }
            }
        }
    );
}

test("assumption identifiers remain stable when other assumptions move", () => {
    const first = analysisFor([
        "Customers will pay monthly",
        "A niche group needs the service"
    ]);
    const edited = analysisFor([
        "A new unrelated assumption",
        "A niche group needs the service",
        "Customers will pay monthly"
    ]);

    const firstId = first.assumptions.find(
        item => item.text === "Customers will pay monthly"
    ).id;
    const editedId = edited.assumptions.find(
        item => item.text === "Customers will pay monthly"
    ).id;

    assert.equal(firstId, editedId);
});

test("duplicate normalized assumptions receive distinct stable identifiers", () => {
    const assumptions = [
        "Customers will pay monthly",
        " CUSTOMERS WILL PAY MONTHLY "
    ];
    const first = analysisFor(assumptions);
    const repeated = analysisFor(assumptions);

    assert.notEqual(
        first.assumptions[0].id,
        first.assumptions[1].id
    );
    assert.deepEqual(
        first.assumptions.map(item => item.id),
        repeated.assumptions.map(item => item.id)
    );
});
