import test from "node:test";
import assert from "node:assert/strict";
import { isRetryable } from "../utils/retry.js";

test("provider errors with nested 503 codes are retryable", () => {
    assert.equal(
        isRetryable({
            status: "UNAVAILABLE",
            error: {
                code: 503
            }
        }),
        true
    );
});

test("client errors remain non-retryable", () => {
    assert.equal(isRetryable({ status: 400 }), false);
});
