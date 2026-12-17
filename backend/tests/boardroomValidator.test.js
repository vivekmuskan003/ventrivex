import test from "node:test";
import assert from "node:assert/strict";
import {
    boardroomOpeningSchema
} from "../validators/boardroomValidator.js";

function validArguments() {
    return [
        "opportunity",
        "researcher",
        "operator",
        "customer",
        "risk"
    ].map(perspective => ({
        argumentId: `arg-${perspective}`,
        perspective,
        position: "Evidence-aware position",
        rationale: "Reasoning based on supplied research",
        findingIds: [],
        sourceIds: [],
        assumptions: [],
        uncertainties: [],
        questions: []
    }));
}

test("Boardroom opening requires five distinct perspectives", () => {
    const result = boardroomOpeningSchema.safeParse({
        arguments: validArguments(),
        challenges: []
    });

    assert.equal(result.success, true);
});

test("Boardroom opening rejects duplicate perspectives", () => {
    const argumentsList = validArguments();
    argumentsList[4].perspective = "opportunity";

    const result = boardroomOpeningSchema.safeParse({
        arguments: argumentsList,
        challenges: []
    });

    assert.equal(result.success, false);
});

test("Boardroom opening normalizes perspective labels used by older prompts", () => {
    const argumentsList = validArguments();
    argumentsList[1].perspective = "research quality";
    argumentsList[2].perspective = "operations";
    argumentsList[3].perspective = "customer impact";

    const result = boardroomOpeningSchema.safeParse({
        arguments: argumentsList,
        challenges: []
    });

    assert.equal(result.success, true);
    assert.deepEqual(
        result.data.arguments.map(item => item.perspective),
        ["opportunity", "researcher", "operator", "customer", "risk"]
    );
});
