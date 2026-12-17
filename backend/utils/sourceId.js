import { createHash } from "node:crypto";

export function createSourceId(url) {
    return "SRC-" + createHash("sha256")
        .update(url)
        .digest("hex")
        .slice(0, 16);
}
