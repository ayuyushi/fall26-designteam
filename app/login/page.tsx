import { login, signup, magicLinkLogin } from './actions'
import Header from '@/components/header'

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ChompIn | Login Page"
};


function SignUpForm() {
  return (
    <section className="auth-card signup-card" aria-labelledby="signup-title">
      <h2 id="signup-title">Sign Up</h2>
      <form>
        <div className="auth-field">
          <label htmlFor="signup-email">UF Email</label>
          <input id="signup-email" name="email" type="email" autoComplete="email" pattern=".+@ufl\.edu" title="Please use your UF email address (@ufl.edu) to sign up" required />
        </div>
        <div className="auth-field">
          <label htmlFor="signup-password">Password</label>
          <input id="signup-password" name="password" type="password" autoComplete="new-password" required />
        </div>
        <button className="auth-submit" formAction={signup}>Sign up</button>
      </form>
    </section>
  )
}

function LoginForm() {
  return (
    <section className="auth-card login-card" aria-labelledby="login-title">
      <h2 id="login-title">Login</h2>
      <form>
        <div className="auth-field">
          <label htmlFor="login-email">UF Email</label>
          <input id="login-email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <input id="login-password" name="password" type="password" autoComplete="current-password" required />
        </div>
        <button className="auth-submit" formAction={login}>Log in</button>
      </form>
    </section>
  )
}


function MagicLinkForm() {
  return (
    <section className="auth-card">
      <h2>Continue without a password</h2>
      <form>
        <div className="auth-field">
          <label htmlFor="magic-link-email">UF Email</label>
          <input id="magic-link-email" name="email" type="email" autoComplete="email" required />
        </div>
        <button className="auth-submit" formAction={magicLinkLogin}>
          Continue with Email
        </button>
      </form>
    </section>
  )
}

export default function LoginPage() {
  return (
    <main className="auth-page">
      <div className="auth-shell">
        <Header visibility='guest' current='/login'/>
        <div className="auth-content">
          <LoginForm />
          <SignUpForm />
        </div>
        <div className="auth-content">
          <MagicLinkForm />
        </div>
      </div>
    </main>
  )
}

