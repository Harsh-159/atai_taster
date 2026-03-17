'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export default function LoginPage() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)

        const email = `${username.toLowerCase()}@aiclub.app`

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) {
            toast.error('Invalid login credentials')
            setLoading(false)
            return
        }

        toast.success('Welcome back!')
        router.push('/')
        router.refresh()
    }

    return (
        <div className="flex min-h-screen items-center justify-center p-4">
            <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 shadow-sm">
                <form onSubmit={onSubmit} className="space-y-6">
                    <div className="space-y-2 text-center">
                        <h1 className="text-2xl font-bold">Log in</h1>
                        <p className="text-sm text-muted-foreground">Enter your credentials to access the competitions.</p>
                    </div>
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                placeholder="hackerman99"
                                required
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                disabled={loading}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                required
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                disabled={loading}
                            />
                        </div>
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? 'Logging in...' : 'Log In'}
                    </Button>
                    <div className="text-sm text-center text-muted-foreground">
                        <span>Don&apos;t have an account? </span>
                        <Link href="/register" className="text-primary hover:underline font-semibold">
                            Register
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    )
}
