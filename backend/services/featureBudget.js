export function createFeatureBudget({
    Model,
    documentId,
    ownerId,
    activeStatuses,
    counterField,
    maxCalls
}) {
    return {
        async reserveCall() {
            const updated = await Model.findOneAndUpdate(
                {
                    _id: documentId,
                    owner: ownerId,
                    status: { $in: activeStatuses },
                    [counterField]: { $lt: maxCalls }
                },
                {
                    $inc: { [counterField]: 1 }
                }
            );

            if (!updated) {
                const error = new Error(
                    "AI execution budget exhausted or inactive."
                );
                error.budgetExceeded = true;
                throw error;
            }
        },

        async recordUsage(data) {
            await Model.updateOne(
                {
                    _id: documentId,
                    owner: ownerId
                },
                {
                    $push: {
                        usage: {
                            ...data,
                            timestamp: new Date()
                        }
                    }
                }
            );
        }
    };
}
