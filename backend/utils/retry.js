
export function sleep(ms) {
    return new Promise(resolve =>
        setTimeout(resolve, ms)
    );
}

export function isRetryable(error) {
    const status = [
        error.status,
        error.response?.status,
        error.error?.status,
        error.error?.code,
        error.code
    ].map(Number).find(Number.isInteger);

    return (
        status === 429 ||
        status === 408 ||
        status >= 500 ||
        error.code === "ECONNRESET" ||
        error.code === "ETIMEDOUT" ||
        error.code === "ECONNABORTED"
    );
}

export async function retry(
    operation,
    maxRetries = 1
) {
    let lastError;

    for (
        let attempt = 0;
        attempt <= maxRetries;
        attempt++
    ) {
        try {
            return await operation();
        } catch (error) {
            lastError = error;

            if (
                attempt === maxRetries ||
                !isRetryable(error)
            ) {
                throw error;
            }

            const retryAfterHeader =
                error.headers?.["retry-after"];
            const retryAfterMessage =
                error.message?.match(
                    /try again in ([\d.]+)s/i
                );
            const retryAfterSeconds =
                Number(retryAfterHeader) ||
                Number(retryAfterMessage?.[1]);

            await sleep(
                retryAfterSeconds > 0
                    ? Math.min(
                        retryAfterSeconds * 1000,
                        60000
                    )
                    : Math.min(
                        2000 * 2 ** attempt,
                        10000
                    )
            );
        }
    }

    throw lastError;
}
