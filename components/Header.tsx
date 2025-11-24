'use client'

import { useState, useEffect } from 'react'
import siteMetadata from '@/data/siteMetadata'
import headerNavLinks from '@/data/headerNavLinks'
import Logo from '@/data/logo.svg'
import Link from './Link'
import MobileNav from './MobileNav'
import ThemeSwitch from './ThemeSwitch'
import SearchButton from './SearchButton'
import AuthLinks from './AuthLinks'
import MenuByLabelClient from './MenuByLabelClient'

const Header = () => {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // useEffect(() => {
  //   // Check user role via API
  //   const checkUserRole = async () => {
  //     try {
  //       const response = await fetch('/api/auth/check-role', {
  //         method: 'GET',
  //       });

  //       if (response.ok) {
  //         const data = await response.json();
  //         if (data.success && data.user) {
  //           setUser(data.user);
  //         }
  //       }
  //     } catch (error) {
  //       console.error('Error checking user role:', error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   checkUserRole();
  // }, [])

  let headerClass = 'w-full bg-white dark:bg-gray-950 py-10 overflow-y-visible border-b border-[#FDE7B3]/30'
  if (siteMetadata.stickyNav) {
    headerClass += ' sticky top-0 z-50'
  }

  // Filter navigation links based on authentication and role
  const visibleNavLinks = headerNavLinks.filter((link) => {
    if (link.authRequired) {
      // if (link.requiredRoles) {
      //   // Check if user has required role (only show if not loading)
      //   return !loading && user !== null && link.requiredRoles.includes(user.role)
      // }
      return !loading && user !== null
    }
    return link.href !== '/'
  })

  return (
    <header className={headerClass}>
      <div className="flex items-center justify-between w-full max-w-full px-4 sm:px-6 lg:px-8 overflow-visible">
        <Link href="/" aria-label={siteMetadata.headerTitle} className="flex-shrink-0 z-10">
          <div className="flex items-center">
            <div className="mr-3 flex-shrink-0">
              <img
                src="/static/images/logo.jpg"
                alt="Logo"
                className="h-20 w-20 object-contain"
              />
            </div>
            {typeof siteMetadata.headerTitle === 'string' ? (
              <div className="hidden h-2 text-2xl font-semibold sm:block whitespace-nowrap text-[#386641]">
                {siteMetadata.headerTitle}
              </div>
            ) : (
              siteMetadata.headerTitle
            )}
          </div>
        </Link>
        <div className="flex items-center space-x-3 sm:space-x-4 leading-5 flex-1 justify-center  min-w-0 ml-4">
          <div style={{width: '100%'}} className="hidden lg:flex items-center gap-4 flex-shrink-0 relative z-50 overflow-visible">
            <MenuByLabelClient />
          </div>
          <div className="flex items-center space-x-3 sm:space-x-4 flex-shrink-0">
            {/* <SearchButton /> */}
            {/* <ThemeSwitch /> */}
            {/* <AuthLinks className="hidden sm:flex" /> */}
            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
