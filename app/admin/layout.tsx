import { Outfit } from 'next/font/google';
import './app/globals.css';

import { SidebarProvider } from './context/SidebarContext';
import { ThemeProvider } from './context/ThemeContext';
import AppHeader from './layout/AppHeader';
import AppSidebar from './layout/AppSidebar';
import Backdrop from './layout/Backdrop';
import RoleGuard from '../components/RoleGuard';

const outfit = Outfit({
  subsets: ["latin"],
});

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // <html lang="en">
    //   <body className={`${outfit.className} dark:bg-gray-900`}>
        <ThemeProvider>
          <SidebarProvider>
            <RoleGuard allowedRoles={['ADMIN', 'EDITOR']}>
              <AppSidebar />
              {/* <Backdrop /> */}
              <main className="lg:pl-[90px]">
                {children}
              </main>
            </RoleGuard>
          </SidebarProvider>
        </ThemeProvider>
    //   </body>
    // </html>
  );
}
