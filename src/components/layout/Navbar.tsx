
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Home, LayoutDashboard, BrainCircuit, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/library', label: 'Library', icon: BookOpen },
    { href: '/quiz', label: 'Practice', icon: GraduationCap },
    { href: '/progress', label: 'Progress', icon: LayoutDashboard },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border md:top-0 md:bottom-auto md:border-b md:h-16 flex items-center justify-center px-4">
      <div className="max-w-6xl w-full flex items-center justify-between">
        <Link href="/" className="hidden md:flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground transition-transform group-hover:scale-105">
            <GraduationCap size={20} />
          </div>
          <span className="font-headline font-bold text-lg text-primary">Covenant Core</span>
        </Link>

        <div className="flex items-center justify-around w-full md:w-auto md:gap-8 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col md:flex-row items-center gap-1 md:gap-2 px-3 py-1.5 rounded-md transition-all",
                  isActive 
                    ? "text-primary bg-primary/10" 
                    : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                )}
              >
                <Icon size={20} />
                <span className="text-[10px] md:text-sm font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
        
        <div className="hidden md:block w-32">
          {/* Spacer for centering */}
        </div>
      </div>
    </nav>
  );
}
