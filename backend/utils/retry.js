
export function sleep(ms) {
    return new Promise(resolve =>
        setTimeout(resolve, ms)
    );
}

export function isRetryable(error) {
    const status =
        error.status ||
        error.response?.status;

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

            await sleep(
                Math.min(2000 * 2 ** attempt, 10000)
            );
        }
    }

    throw lastError;
}
