'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

export function Navbar() {
    const [username, setUsername] = useState<string | null>(null)
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        async function loadUser() {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                setIsLoggedIn(true)
                const { data } = await supabase.from('profiles').select('username').eq('id', user.id).maybeSingle()
                if (data) {
                    setUsername(data.username)
                }
            } else {
                setIsLoggedIn(false)
                setUsername(null)
            }
        }
        loadUser()

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (session) {
                setIsLoggedIn(true)
                loadUser()
            } else {
                setIsLoggedIn(false)
                setUsername(null)
            }
        })

        return () => {
            subscription.unsubscribe()
        }
    }, [supabase])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/login')
        router.refresh()
    }

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
                <Link href="/" className="flex items-center space-x-2 font-bold text-xl">
                    <span>AI Club 🤖</span>
                </Link>
                <div className="flex items-center space-x-4">
                    <Link href="#leaderboard" className="text-sm font-medium hover:text-primary transition-colors">
                        Leaderboard
                    </Link>
                    {isLoggedIn && (
                        <div className="flex items-center gap-4">
                            {username && (
                                <span className="text-sm font-medium text-muted-foreground hidden sm:inline-block">
                                    {username}
                                </span>
                            )}
                            <Button variant="outline" size="sm" onClick={handleLogout} className="transition-all active:scale-95">
                                Sign Out
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    )
}
