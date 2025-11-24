'use client'

import { useEffect, useState } from 'react'

type ResolvedMenuItem = { title: string; href: string }
type ResolvedMenuLabel = { id: string; label: string; items: ResolvedMenuItem[] }

export default function MenuByLabelClient() {
  const [labels, setLabels] = useState<ResolvedMenuLabel[]>([])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await fetch('/api/menu/resolved')
        if (!res.ok) return
        const data = await res.json()
        if (mounted) setLabels(data)
      } catch {}
    })()
    return () => {
      mounted = false
    }
  }, [])

  return (
    <nav style={{width: '100%', justifyContent: 'center'}} className="flex gap-4 lg:gap-6 items-center overflow-visible">
      <div style={{display: 'flex', flexDirection: 'row', justifyContent: 'flex-center'}} className='menu-left flex flex-stat lg:gap-6'>
      {labels.filter(group => group.id !== 'right').map((group) => (
        <div key={group.id} className="relative group flex-shrink-0 overflow-visible">
          {/* Primary Label - Root Node */}
          <div className="px-3 py-1.5 lg:px-4 lg:py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200/60 dark:border-gray-700 shadow-sm text-green-700 dark:text-green-600 font-semibold text-xs lg:text-sm cursor-pointer transition-all hover:shadow-md hover:border-green-300 dark:hover:border-green-500 whitespace-nowrap relative z-10">
            {group.label}
          </div>
          
          {/* Tree Structure Container - positioned absolutely, doesn't affect layout */}
          <div className="absolute top-full left-1/3 -translate-x-1/2 pt-1 z-[100] pointer-events-none group-hover:pointer-events-auto">
            {/* Vertical Trunk Line */}
            <div className="relative mx-auto w-[2px] bg-gray-400 dark:bg-gray-500 transition-all duration-300 ease-out opacity-0 group-hover:opacity-100" 
                 style={{ height: group.items.length > 0 ? `${group.items.length * 48 -15 }px` : '0px' }} />
            
            {/* Collapse/Expand Icon */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-green-700 dark:bg-green-600 text-white text-xs font-bold flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-all duration-300 z-20">
              −
            </div>
            
            {/* Child Items - Tree Branches */}
            {group.items.length > 0 && (
              <div style={{ position: 'absolute', bottom: 0, padding: "15px 0px" }} className="mt-4 space-y-2.5 opacity-0 max-h-0 overflow-visible group-hover:opacity-100 group-hover:max-h-[600px] transition-[opacity,max-height] duration-300 ease-out">
                {group.items.map((item, idx) => (
                  <div key={`${group.id}-${item.href}`} className="relative flex items-center justify-start">
                    {/* Horizontal Branch Line - extends right from vertical trunk to child item */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[60px] h-[1px] bg-gray-400 dark:bg-gray-500" />
                    
                    {/* Child Node - Leaf - aligned to the right */}
                    <a
                      href={item.href}
                      className="relative px-3 py-1.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-200/60 dark:border-gray-700 shadow-sm text-green-700 dark:text-green-600 text-xs font-medium hover:shadow-md hover:border-green-300 dark:hover:border-green-500 hover:bg-green-50/50 dark:hover:bg-green-950/30 transition-all whitespace-nowrap pointer-events-auto z-30 ml-[60px]"
                    >
                      {item.title}
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
      </div>
       <div style={{position: 'absolute', right: 0}} className="menu-right flex flex-end">
       {labels.filter(group => group.id === 'right').map((group) => (
        <div key={group.id} className="relative group flex-shrink-0 overflow-visible">
          {/* Primary Label - Root Node */}
          <div className="px-3 py-1.5 lg:px-4 lg:py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200/60 dark:border-gray-700 shadow-sm text-green-700 dark:text-green-600 font-semibold text-xs lg:text-sm cursor-pointer transition-all hover:shadow-md hover:border-green-300 dark:hover:border-green-500 whitespace-nowrap relative z-10">
            {group.label}
          </div>
          
          {/* Tree Structure Container - positioned absolutely, doesn't affect layout */}
          <div className="absolute top-full left-1/3 -translate-x-1/2 pt-1 z-[100] pointer-events-none group-hover:pointer-events-auto">
            {/* Vertical Trunk Line */}
            <div className="relative mx-auto w-[2px] bg-gray-400 dark:bg-gray-500 transition-all duration-300 ease-out opacity-0 group-hover:opacity-100" 
                 style={{ height: group.items.length > 0 ? `${group.items.length * 48 -15 }px` : '0px' }} />
            
            {/* Collapse/Expand Icon */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-green-700 dark:bg-green-600 text-white text-xs font-bold flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-all duration-300 z-20">
              −
            </div>
            
            {/* Child Items - Tree Branches */}
            {group.items.length > 0 && (
              <div style={{ position: 'absolute', bottom: 0, padding: "15px 0px" }} className="mt-4 space-y-2.5 opacity-0 max-h-0 overflow-visible group-hover:opacity-100 group-hover:max-h-[600px] transition-[opacity,max-height] duration-300 ease-out">
                {group.items.map((item, idx) => (
                  <div key={`${group.id}-${item.href}`} className="relative flex items-center justify-start">
                    {/* Horizontal Branch Line - extends right from vertical trunk to child item */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[60px] h-[1px] bg-gray-400 dark:bg-gray-500" />
                    
                    {/* Child Node - Leaf - aligned to the right */}
                    <a
                      href={item.href}
                      className="relative px-3 py-1.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-200/60 dark:border-gray-700 shadow-sm text-green-700 dark:text-green-600 text-xs font-medium hover:shadow-md hover:border-green-300 dark:hover:border-green-500 hover:bg-green-50/50 dark:hover:bg-green-950/30 transition-all whitespace-nowrap pointer-events-auto z-30 ml-[60px]"
                    >
                      {item.title}
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
       </div>
    </nav>
  )
}


