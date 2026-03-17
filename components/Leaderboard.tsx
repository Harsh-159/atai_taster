'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from '@/components/ui/button'
import { SkeletonLeaderboard } from './SkeletonLeaderboard'

interface LeaderboardRow {
    username: string
    student_id: string
    titanic: number | null
    mushroom: number | null
    heart: number | null
    average: number
}

function timeAgo(date: Date) {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)
    if (seconds < 5) return 'just now'
    if (seconds < 60) return `${seconds} seconds ago`
    if (seconds < 3600) return `${Math.floor(seconds / 60)} mins ago`
    return `${Math.floor(seconds / 3600)} hrs ago`
}

export function Leaderboard({ currentUsername, refreshTrigger }: { currentUsername?: string | null, refreshTrigger?: number }) {
    const [data, setData] = useState<LeaderboardRow[]>([])
    const [loading, setLoading] = useState(true)
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date())
    const [timeAgoText, setTimeAgoText] = useState('just now')
    const supabase = createClient()

    const fetchLeaderboard = async () => {
        const { data: rows, error } = await supabase
            .from('leaderboard')
            .select('*')
            .order('average', { ascending: false })

        if (!error && rows) {
            const sorted = (rows as LeaderboardRow[]).sort((a, b) => {
                const avgA = ((a.titanic ?? 0) + (a.mushroom ?? 0) + (a.heart ?? 0)) / 3
                const avgB = ((b.titanic ?? 0) + (b.mushroom ?? 0) + (b.heart ?? 0)) / 3
                return avgB - avgA
            })
            setData(sorted)
            setLastUpdated(new Date())
        }
        setLoading(false)
    }

    // Fetch on mount, on poll interval, and on realtime changes
    useEffect(() => {
        fetchLeaderboard()

        // Poll every 10 seconds so updates always appear even without realtime
        const pollInterval = setInterval(fetchLeaderboard, 10000)

        // Also subscribe to realtime changes (works if enabled in Supabase dashboard)
        const channel = supabase.channel('schema-db-changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'scores',
                },
                () => {
                    fetchLeaderboard()
                }
            )
            .subscribe()

        return () => {
            clearInterval(pollInterval)
            supabase.removeChannel(channel)
        }
    }, [supabase])

    // Immediately re-fetch when a new score is submitted (triggered from parent)
    useEffect(() => {
        if (refreshTrigger && refreshTrigger > 0) {
            fetchLeaderboard()
        }
    }, [refreshTrigger])

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeAgoText(timeAgo(lastUpdated))
        }, 1000)
        return () => clearInterval(timer)
    }, [lastUpdated])

    if (loading) return <SkeletonLeaderboard />

    return (
        <div className="space-y-4" id="leaderboard">
            <div className="flex items-center justify-between px-1">
                <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                    Live Leaderboard
                    <span className="relative flex h-3 w-3 ml-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>
                </h2>
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-all"
                        onClick={() => {
                            setLoading(true)
                            const fetchLeaderboard = async () => {
                                const { data: rows, error } = await supabase
                                    .from('leaderboard')
                                    .select('*')
                                    .order('average', { ascending: false })
                                if (!error && rows) {
                                    const sorted = (rows as LeaderboardRow[]).sort((a, b) => {
                                        const avgA = ((a.titanic ?? 0) + (a.mushroom ?? 0) + (a.heart ?? 0)) / 3
                                        const avgB = ((b.titanic ?? 0) + (b.mushroom ?? 0) + (b.heart ?? 0)) / 3
                                        return avgB - avgA
                                    })
                                    setData(sorted)
                                    setLastUpdated(new Date())
                                }
                                setLoading(false)
                            }
                            fetchLeaderboard()
                        }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
                        Refresh
                    </Button>
                    <span className="text-xs text-muted-foreground font-medium bg-muted/50 px-2 py-1.5 rounded-md border border-border/50">
                        Updated: {timeAgoText}
                    </span>
                </div>
            </div>

            <div className="rounded-md border border-border bg-card overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-muted/50 text-sm">
                        <TableRow>
                            <TableHead className="w-[12%] text-center font-bold">Rank</TableHead>
                            <TableHead className="w-[28%] font-bold">Username</TableHead>
                            <TableHead className="w-[15%] text-center font-bold">🚢</TableHead>
                            <TableHead className="w-[15%] text-center font-bold">🍄</TableHead>
                            <TableHead className="w-[15%] text-center font-bold">❤️</TableHead>
                            <TableHead className="w-[15%] text-center font-bold">Avg %</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="relative font-medium text-sm">
                        {data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                                    No submissions yet. Be the first!
                                </TableCell>
                            </TableRow>
                        ) : data.map((row, index) => {
                            const isCurrentUser = row.username === currentUsername
                            const avg = Math.round(((row.titanic ?? 0) + (row.mushroom ?? 0) + (row.heart ?? 0)) / 3 * 100) / 100
                            let rankDisplay = (index + 1).toString()
                            if (index === 0) rankDisplay = '🥇'
                            if (index === 1) rankDisplay = '🥈'
                            if (index === 2) rankDisplay = '🥉'

                            return (
                                <TableRow
                                    key={row.username}
                                    className={`transition-all duration-500 ease-in-out ${isCurrentUser ? 'bg-primary/10 hover:bg-primary/15 font-semibold text-primary' : 'hover:bg-muted/50'} ${index < 3 ? 'text-base font-bold' : ''}`}
                                >
                                    <TableCell className="text-center text-lg">{rankDisplay}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {row.username}
                                            {isCurrentUser && <span className="text-xs font-bold leading-none bg-primary text-primary-foreground px-1.5 py-0.5 rounded">YOU</span>}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-center">{row.titanic ?? '—'}</TableCell>
                                    <TableCell className="text-center">{row.mushroom ?? '—'}</TableCell>
                                    <TableCell className="text-center">{row.heart ?? '—'}</TableCell>
                                    <TableCell className="text-center text-primary font-bold text-base">{avg}</TableCell>
                                </TableRow>
                            )
                        })}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
