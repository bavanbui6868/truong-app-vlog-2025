'use client'

import { useEffect, useState } from 'react'
import Link from './Link'
import siteMetadata from '@/data/siteMetadata'
import SocialIcon from '@/components/social-icons'

type UserInfo = {
  name: string
  email?: string
  avatar?: string
}

async function fetchUserInfo(): Promise<UserInfo | null> {
  // Example: expects an endpoint like /api/auth/me returning { name, email, avatar }
  try {
    const res = await fetch('/api/auth/me', { credentials: 'include' })
    if (!res.ok) return null
    const data = await res.json()
    if (data?.name) return data
    return null
  } catch {
    return null
  }
}

export default function Footer() {
  const [user, setUser] = useState<UserInfo | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchUserInfo().then((info) => {
      if (active) setUser(info)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <footer>
      <div className="mt-16 flex flex-col items-center">
        <div className="mb-3 flex space-x-4">
          <SocialIcon kind="mail" href={`mailto:${siteMetadata.email}`} size={6} />
          <SocialIcon kind="github" href={siteMetadata.github} size={6} />
          <SocialIcon kind="facebook" href={siteMetadata.facebook} size={6} />
          <SocialIcon kind="youtube" href={siteMetadata.youtube} size={6} />
          <SocialIcon kind="linkedin" href={siteMetadata.linkedin} size={6} />
          <SocialIcon kind="twitter" href={siteMetadata.twitter} size={6} />
          <SocialIcon kind="bluesky" href={siteMetadata.bluesky} size={6} />
          <SocialIcon kind="x" href={siteMetadata.x} size={6} />
          <SocialIcon kind="instagram" href={siteMetadata.instagram} size={6} />
          <SocialIcon kind="threads" href={siteMetadata.threads} size={6} />
          <SocialIcon kind="medium" href={siteMetadata.medium} size={6} />
        </div>
        <div className="mb-2 flex space-x-2 text-sm text-gray-500 dark:text-gray-400 items-center">
          <div>{siteMetadata.author}</div>
          <div>{` • `}</div>
          <div>{`© ${new Date().getFullYear()}`}</div>
          <div>{` • `}</div>
          <Link href="/">{siteMetadata.title}</Link>
          <div>{` • `}</div>
          {/* Auth Info */}
          {loading ? (
            <div>...</div>
          ) : !user ? (
            <Link
              href="/auth/login"
              className="text-primary-600 hover:underline dark:text-primary-400 ml-1"
              aria-label="Login"
            >
              Login
            </Link>
          ) : (
            <>
              {user.avatar && (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-6 h-6 rounded-full inline-block mr-1"
                  style={{ verticalAlign: 'middle' }}
                />
              )}
              <span className="font-medium text-green-700 dark:text-green-500 mr-1">{user.name}</span>
              <Link
                href="/auth/logout"
                className="text-primary-600 hover:underline dark:text-primary-400"
                aria-label="Logout"
              >
                Logout
              </Link>
            </>
          )}
        </div>
      </div>
    </footer>
  )
}
