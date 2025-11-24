import { loadMenuConfig } from '@/lib/menu/loadMenuConfig'
import { resolveMenuLabels } from '@/lib/menu/resolveMenu'

export default async function MenuByLabel() {
  const labels = await resolveMenuLabels(await loadMenuConfig())
  return (
    <nav className="flex gap-6">
      {labels.map((group) => (
        <div key={group.id} className="flex flex-col gap-2">
          <div className="font-semibold">{group.label}</div>
          <div className="flex flex-col gap-1">
            {group.items.map((item) => (
              <a key={`${group.id}-${item.href}`} href={item.href} className="hover:text-primary-500">
                {item.title}
              </a>
            ))}
          </div>
        </div>
      ))}
    </nav>
  )
}


