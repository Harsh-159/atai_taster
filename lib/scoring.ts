export type Answers = Record<string, string | number>;

export function calculateAccuracy(predictions: Array<{ id: string; label: string }>, answers: Answers): number {
    if (!predictions || predictions.length === 0) return 0;
    let correct = 0;

    for (const pred of predictions) {
        const expected = answers[pred.id];
        if (expected === undefined) continue;

        const expectedStr = String(expected).trim();
        const predStr = String(pred.label).trim();

        // Try exact string match first, then numeric match
        if (expectedStr === predStr || Number(expectedStr) === Number(predStr)) {
            correct++;
        }
    }

    const total = Object.keys(answers).length;
    if (total === 0) return 0;

    const accuracy = (correct / total) * 100;
    return Number(accuracy.toFixed(2));
}
