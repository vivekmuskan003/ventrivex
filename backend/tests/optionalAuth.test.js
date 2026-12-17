import test from "node:test";
import assert from "node:assert/strict";
import { optionalAuth } from "../middleware/authMiddleware.js";

test("optional authentication treats a missing cookie as anonymous", async () => {
    const request = { cookies: {} };
    const response = {
        clearCookie() {
            assert.fail("Should not clear a cookie that was not present.");
        }
    };

    await new Promise((resolve, reject) => {
        optionalAuth(request, response, error => {
            if (error) {
                reject(error);
                return;
            }

            resolve();
        });
    });

    assert.equal(request.user, null);
});
