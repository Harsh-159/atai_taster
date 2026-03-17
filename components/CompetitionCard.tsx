'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import Papa from 'papaparse'

export interface CompetitionMeta {
    target: string
    features: string[]
    size: string
    funFact: string
}

export interface CompetitionCardProps {
    id: 'titanic' | 'mushroom' | 'heart'
    title: string
    description: string
    meta: CompetitionMeta
    color: 'blue' | 'green' | 'red'
    bestScore?: number | null
    onScoreUpdated: () => void
}

const colorMap = {
    blue: 'bg-blue-500/10 border-blue-500/20 text-blue-500',
    green: 'bg-green-500/10 border-green-500/20 text-green-500',
    red: 'bg-red-500/10 border-red-500/20 text-red-500',
}

const metaLabelColor = {
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    green: 'bg-green-500/10 text-green-400 border-green-500/20',
    red: 'bg-red-500/10 text-red-400 border-red-500/20',
}

export function CompetitionCard({ id, title, description, meta, color, bestScore, onScoreUpdated }: CompetitionCardProps) {
    const [loading, setLoading] = useState(false)

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setLoading(true)
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            dynamicTyping: false,
            complete: async (results) => {
                try {
                    const rows = results.data as Record<string, string>[]

                    if (rows.length === 0 || !results.meta.fields || results.meta.fields.length < 2) {
                        toast.error("CSV must have at least 2 columns (id and prediction).")
                        setLoading(false)
                        return
                    }

                    const fields = results.meta.fields

                    // Known label column names (case-insensitive)
                    const LABEL_NAMES = ['survived', 'label', 'target', 'class', 'prediction', 'output', 'y', 'result', 'edible', 'disease']
                    const idCol = fields[0]
                    const labelCol = fields.find(f => LABEL_NAMES.includes(f.toLowerCase())) ?? fields[fields.length - 1]

                    const predictions = rows
                        .map((row) => ({
                            id: String(row[idCol] ?? '').trim(),
                            label: String(row[labelCol] ?? '').trim()
                        }))
                        .filter(p => p.id !== '' && p.label !== '')

                    if (predictions.length === 0) {
                        toast.error("Could not parse predictions from CSV.")
                        setLoading(false)
                        return
                    }

                    const res = await fetch(`/api/score/${id}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ predictions })
                    })

                    const data = await res.json()

                    if (!res.ok) {
                        throw new Error(data.error || 'Failed to submit')
                    }

                    if (data.isPersonalBest) {
                        toast.success(`Scored ${data.score}%! New personal best! 🏆`)
                        onScoreUpdated()
                    } else {
                        toast.success(`Scored ${data.score}%. Your personal best is still higher!`)
                    }
                } catch (error) {
                    toast.error(error instanceof Error ? error.message : 'Unknown error')
                } finally {
                    setLoading(false)
                    if (e.target) e.target.value = ''
                }
            },
            error: (error) => {
                toast.error('Failed to parse CSV: ' + error.message)
                setLoading(false)
            }
        })
    }

    const getTrainUrl = () =>
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/datasets/${id}_train.csv`

    const getTestUrl = () =>
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/datasets/${id}_test.csv`

    return (
        <div className="space-y-5">
            {/* Header row */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                <div>
                    <h3 className="text-2xl font-bold">{title}</h3>
                    <p className="mt-1.5 text-muted-foreground text-sm leading-relaxed max-w-2xl">{description}</p>
                </div>
                <Badge variant="outline" className={`shrink-0 text-sm py-1.5 px-3 whitespace-nowrap ${bestScore !== null && bestScore !== undefined ? colorMap[color] : 'bg-muted/50 text-muted-foreground'}`}>
                    {bestScore !== null && bestScore !== undefined ? `${bestScore}% best` : 'No submissions yet'}
                </Badge>
            </div>

            {/* Meta grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div className="rounded-lg border border-border bg-muted/20 p-3 space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Predict</p>
                    <p className="font-medium">{meta.target}</p>
                </div>
                <div className="rounded-lg border border-border bg-muted/20 p-3 space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Dataset Size</p>
                    <p className="font-medium">{meta.size}</p>
                </div>
                <div className={`rounded-lg border p-3 space-y-1 ${metaLabelColor[color]}`}>
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-70">Fun Fact</p>
                    <p className="font-medium text-sm leading-snug">{meta.funFact}</p>
                </div>
            </div>

            {/* Features */}
            <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Key Features</p>
                <div className="flex flex-wrap gap-1.5">
                    {meta.features.map(f => (
                        <span key={f} className="text-xs px-2 py-0.5 rounded-full bg-muted border border-border text-muted-foreground font-mono">
                            {f}
                        </span>
                    ))}
                </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-1">
                <Button variant="secondary" size="lg" className="text-base px-8 transition-all active:scale-95 duration-200" onClick={() => window.open(getTrainUrl(), '_blank')}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
                    Download Training Data
                </Button>
                <Button variant="outline" size="lg" className="text-base px-8 transition-all active:scale-95 duration-200" onClick={() => window.open(getTestUrl(), '_blank')}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
                    Download Test Data
                </Button>
            </div>

            {/* Upload */}
            <div className={`border-2 border-dashed rounded-xl p-8 sm:p-10 text-center transition-all duration-200 relative group
                ${loading ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-muted/30'}`}>
                <Input
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    disabled={loading}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <Label className="pointer-events-none flex flex-col items-center gap-3">
                    <div className={`p-3 rounded-full bg-background border ${loading ? 'border-primary/30' : 'border-border shadow-sm group-hover:border-primary/30 group-hover:shadow-md transition-all'}`}>
                        {loading ? (
                            <svg className="animate-spin h-6 w-6 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground group-hover:text-primary transition-colors"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
                        )}
                    </div>
                    <span className="text-lg font-medium group-hover:text-primary transition-colors">
                        {loading ? 'Analyzing predictions...' : 'Upload your predictions'}
                    </span>
                    <span className="text-sm text-muted-foreground">
                        {loading ? 'This might take a moment' : 'Drag and drop or click to upload a .csv file'}
                    </span>
                </Label>
            </div>
        </div>
    )
}
