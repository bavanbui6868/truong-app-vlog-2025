"use client";

import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ThemeProvider } from 'app/admin/context/ThemeContext';
import { SidebarProvider } from 'app/admin/context/SidebarContext';
import AppSidebar from 'app/admin/layout/AppSidebar';
import SlideComponent from '@/components/SlideComponent';

export default function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const isHomePage = pathname === '/';

  if (isAdminRoute) {
    return (
      <ThemeProvider>
        <SidebarProvider>
          <AppSidebar />
          {/* <Backdrop /> */}
          <main className="lg:pl-[90px]">
            {children}
          </main>
        </SidebarProvider>
      </ThemeProvider>
    );
  }

  return (
    <>
      <Header />
      {isHomePage && <SlideComponent />}
      <main className="mb-auto">{children}</main>
      <Footer />
    </>
  );
}
