"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'EDITOR' | 'AUTHOR';
}

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles?: ('ADMIN' | 'EDITOR' | 'AUTHOR')[];
  redirectTo?: string;
}

export default function RoleGuard({ 
  children, 
  allowedRoles = ['ADMIN'], 
  redirectTo = '/' 
}: RoleGuardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check user role via API
    const checkUserRole = async () => {
      try {
        const response = await fetch('/api/auth/check-role', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ requiredRoles: allowedRoles }),
        });

        const data = await response.json();

        if (data.success && data.user) {
          setUser(data.user);
        } else {
          // User doesn't have permission or not logged in
          if (response.status === 403) {
            router.push(redirectTo);
          } else {
            router.push('/auth/login');
          }
          return;
        }
      } catch (error) {
        console.error('Error checking user role:', error);
        router.push('/auth/login');
        return;
      } finally {
        setLoading(false);
      }
    };

    checkUserRole();
  }, [allowedRoles, redirectTo, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 dark:border-white"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Checking permissions...</p>
        </div>
      </div>
    );
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Access Denied
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            You don't have permission to access this page.
          </p>
          <button
            onClick={() => router.push('/')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
