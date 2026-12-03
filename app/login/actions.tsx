'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

function getLoginErrorReason(code: string | undefined) {
  switch (code) {
    case 'invalid_credentials':
      return 'login-invalid-credentials'
    case 'email_not_confirmed':
      return 'login-email-not-confirmed'
    case 'too_many_requests':
      return 'login-rate-limited'
    default:
      return 'login-failed'
  }
}

function getSignupErrorReason(code: string | undefined) {
  switch (code) {
    case 'signup_disabled':
      return 'signup-disabled'
    case 'weak_password':
      return 'weak-password'
    case 'user_already_exists':
      return 'email-already-registered'
    case 'email_address_invalid':
      return 'signup-invalid-email'
    case 'over_email_send_rate_limit':
      return 'signup-rate-limited'
    default:
      return 'signup-failed'
  }
}

export async function login(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email')
  const password = formData.get('password')
  if(typeof email !== 'string' || typeof password !== 'string') {
    redirect('/error?reason=invalid-login-details')
  }

  const data = {
    email: email.trim().toLowerCase(),
    password: password,
  }
  if(data.email==="" || data.password==="") {
    redirect('/error?reason=invalid-login-details')
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    console.error('Login failed:', error)
    redirect(`/error?reason=${getLoginErrorReason(error.code)}`)
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard/account')
}

export async function signup(formData: FormData) {
  const supabase = await createClient()
  const rawEmail = formData.get('email')
  const password = formData.get('password')
   if(typeof rawEmail !== 'string' || typeof password !== 'string') {
    console.error('Invalid signup details provided. Email and password must be strings.');
    redirect('/error?reason=invalid-signup-details')
  }
  const email = rawEmail.trim().toLowerCase()
  if(email==="" || password==="") {
    console.error('Invalid signup details provided. Email and password cannot be empty.');
    redirect('/error?reason=invalid-signup-details')
  }
  if(!email.endsWith('@ufl.edu')) {
    console.error('Invalid email provided. Only @ufl.edu addresses are allowed.');
    redirect('/error?reason=invalid-email')
  }

  const data = {
    email: email,
    password: password
  }
  
  const { error } = await supabase.auth.signUp(data)

  if (error) {
    console.error('Signup failed:', error)
    redirect(`/error?reason=${getSignupErrorReason(error.code)}`)
  }

  revalidatePath('/', 'layout')
  redirect('/check-email')
}

export async function magicLinkLogin(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email')
  if (typeof email !== 'string') {
    redirect('/error?reason=invalid-login-details')
  }
  const data = {
    email: email.trim().toLowerCase(),
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/confirm`
    }
  }

  if (data.email === '' || !data.email.endsWith('@ufl.edu')) {
    redirect('/error?reason=invalid-email')
  }

  const { error } = await supabase.auth.signInWithOtp(data)


  if (error) {
    console.error(`Magic link login failed: ${error.message}`);
    redirect('/error')
    
  }

  redirect('/check-email')
}