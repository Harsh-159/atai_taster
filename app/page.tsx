import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Dashboard } from '@/components/Dashboard'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const supabase = createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  const { data: profile } = await supabase.from('profiles').select('username').eq('id', user.id).maybeSingle()
  const { data: scoresData } = await supabase.from('scores').select('competition, score').eq('user_id', user.id)

  const scores: Record<string, number | null> = {
    titanic: null,
    mushroom: null,
    heart: null
  }

  if (scoresData) {
    scoresData.forEach(s => {
      scores[s.competition] = s.score
    })
  }

  return <Dashboard initialScores={scores} username={profile?.username} />
}
