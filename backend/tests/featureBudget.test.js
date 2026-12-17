import test from "node:test";
import assert from "node:assert/strict";
import {
    createFeatureBudget
} from "../services/featureBudget.js";

test("feature budget reserves calls atomically up to the configured cap", async () => {
    let reservedCalls = 0;
    const recordedUsage = [];
    const Model = {
        async findOneAndUpdate(filter, update) {
            if (
                reservedCalls >=
                filter.llmCalls.$lt
            ) {
                return null;
            }

            reservedCalls += update.$inc.llmCalls;
            return { _id: "session-1" };
        },
        async updateOne(filter, update) {
            recordedUsage.push(update.$push.usage);
            return { matchedCount: 1 };
        }
    };

    const budget = createFeatureBudget({
        Model,
        documentId: "session-1",
        ownerId: "owner-1",
        activeStatuses: ["running"],
        counterField: "llmCalls",
        maxCalls: 2
    });

    const results = await Promise.allSettled([
        budget.reserveCall(),
        budget.reserveCall(),
        budget.reserveCall()
    ]);

    assert.equal(
        results.filter(result => result.status === "fulfilled").length,
        2
    );
    assert.equal(
        results.filter(result => result.status === "rejected").length,
        1
    );
    assert.equal(reservedCalls, 2);

    await budget.recordUsage({
        provider: "test",
        status: "success"
    });
    assert.equal(recordedUsage.length, 1);
    assert.ok(recordedUsage[0].timestamp instanceof Date);
});
