'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { CompetitionTabs } from './CompetitionTabs'
import { Leaderboard } from './Leaderboard'

export function Dashboard({ initialScores, username }: { initialScores: Record<string, number | null>, username?: string }) {
    const router = useRouter()
    const [leaderboardRefreshTrigger, setLeaderboardRefreshTrigger] = useState(0)

    const handleScoreUpdated = () => {
        // Re-fetch server-side scores for the competition cards
        router.refresh()
        // Immediately trigger a leaderboard refresh
        setLeaderboardRefreshTrigger(t => t + 1)
    }

    return (
        <div className="flex flex-col gap-12 pt-8 pb-20 fade-in zoom-in slide-in-from-bottom duration-500 animate-in">
            <section>
                <div className="mb-8">
                    <h1 className="text-4xl font-extrabold tracking-tight mb-3">
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">Welcome to AI Club Taster Competition</span>
                        <span> 🤖</span>
                    </h1>
                    <p className="text-lg text-muted-foreground w-full max-w-2xl leading-relaxed">
                        Select a dataset, download the test split, run your model locally, and upload your predictions CSV to get scored instantly. Make it to the top of the live leaderboard!
                    </p>
                </div>
                <CompetitionTabs scores={initialScores} onScoreUpdated={handleScoreUpdated} />
            </section>

            <section className="pt-8 border-t border-border/50">
                <Leaderboard currentUsername={username} refreshTrigger={leaderboardRefreshTrigger} />
            </section>
        </div>
    )
}
