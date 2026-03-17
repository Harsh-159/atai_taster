import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { calculateAccuracy } from '@/lib/scoring';

const ALLOWED_COMPETITIONS = ['titanic', 'mushroom', 'heart'] as const;
type Competition = typeof ALLOWED_COMPETITIONS[number];

export async function POST(
    request: NextRequest,
    { params }: { params: { competition: string } }
) {
    const competition = params.competition as Competition;

    if (!ALLOWED_COMPETITIONS.includes(competition)) {
        return NextResponse.json({ error: 'Invalid competition' }, { status: 400 });
    }

    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { predictions } = body;

        if (!Array.isArray(predictions)) {
            return NextResponse.json({ error: 'Invalid predictions format' }, { status: 400 });
        }

        let rawAnswers = '';
        switch (competition) {
            case 'titanic': rawAnswers = process.env.TITANIC_ANSWERS || '{}'; break;
            case 'mushroom': rawAnswers = process.env.MUSHROOM_ANSWERS || '{}'; break;
            case 'heart': rawAnswers = process.env.HEART_ANSWERS || '{}'; break;
        }

        let answers: Record<string, string | number>;
        try {
            answers = JSON.parse(rawAnswers);
        } catch {
            console.error(`[${competition}] Failed to parse answers JSON:`, rawAnswers.substring(0, 100));
            return NextResponse.json({ error: 'Server misconfiguration: invalid answers format' }, { status: 500 });
        }

        const answerKeys = Object.keys(answers);
        if (answerKeys.length === 0) {
            return NextResponse.json({ error: 'Server misconfiguration: missing answers' }, { status: 500 });
        }

        // Debug: log first few predictions vs answer keys to diagnose mismatches
        const predSample = predictions.slice(0, 3).map(p => ({ id: p.id, label: p.label }));
        const answerSample = answerKeys.slice(0, 3).map(k => ({ key: k, value: answers[k] }));
        console.log(`[${competition}] Predictions sample:`, JSON.stringify(predSample));
        console.log(`[${competition}] Answers sample:`, JSON.stringify(answerSample));
        console.log(`[${competition}] Predictions count: ${predictions.length}, Answers count: ${answerKeys.length}`);

        // Check how many prediction IDs actually exist in the answer key
        const matchedIds = predictions.filter(p => answers[String(p.id)] !== undefined).length;
        console.log(`[${competition}] IDs matched: ${matchedIds} / ${predictions.length}`);

        if (matchedIds === 0) {
            // No IDs matched at all — likely a format mismatch
            return NextResponse.json({
                error: `No prediction IDs matched the answer key. Your CSV IDs (e.g. "${predictions[0]?.id}") don't match expected IDs (e.g. "${answerKeys[0]}"). Check your CSV format.`,
            }, { status: 400 });
        }

        const score = calculateAccuracy(predictions, answers);

        // Fetch existing best score
        const { data: existing } = await supabase
            .from('scores')
            .select('score')
            .eq('user_id', user.id)
            .eq('competition', competition)
            .single();

        let isPersonalBest = true;

        if (existing) {
            if (score > existing.score) {
                const { error: updateErr } = await supabase.from('scores')
                    .update({ score, submitted_at: new Date().toISOString() })
                    .eq('user_id', user.id)
                    .eq('competition', competition);
                if (updateErr) {
                    console.error(`[${competition}] Failed to update score:`, updateErr.message);
                    return NextResponse.json({ error: 'Failed to save score: ' + updateErr.message }, { status: 500 });
                }
            } else {
                isPersonalBest = false;
            }
        } else {
            const { error: insertErr } = await supabase.from('scores').insert({
                user_id: user.id,
                competition,
                score
            });
            if (insertErr) {
                console.error(`[${competition}] Failed to insert score:`, insertErr.message);
                return NextResponse.json({ error: 'Failed to save score: ' + insertErr.message }, { status: 500 });
            }
        }

        return NextResponse.json({ score, isPersonalBest });
    } catch (error) {
        console.error('Scoring error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
