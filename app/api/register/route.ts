import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: NextRequest) {
    try {
        const { username, password, studentId } = await request.json()

        if (!username || !password || !studentId) {
            return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
        }

        if (password.length < 6) {
            return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
        }

        const adminSupabase = createAdminClient()

        // Use admin createUser with email_confirm: true so NO confirmation email is ever sent
        const email = `${username.toLowerCase()}@aiclub.app`
        const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true, // ← pre-confirms the user, skips all email sending
        })

        if (authError) {
            // If the user already exists, give a clear message
            if (authError.message.includes('already been registered')) {
                return NextResponse.json({ error: 'Username already taken' }, { status: 409 })
            }
            return NextResponse.json({ error: authError.message }, { status: 400 })
        }

        if (!authData.user) {
            return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
        }

        // Insert into profiles table
        const { error: profileError } = await adminSupabase.from('profiles').insert({
            id: authData.user.id,
            username,
            student_id: studentId,
        })

        if (profileError) {
            // Clean up the auth user if profile insert fails
            await adminSupabase.auth.admin.deleteUser(authData.user.id)
            if (profileError.message.includes('unique')) {
                return NextResponse.json({ error: 'Username or Student ID already taken' }, { status: 409 })
            }
            return NextResponse.json({ error: profileError.message }, { status: 500 })
        }

        return NextResponse.json({ success: true })
    } catch {
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
