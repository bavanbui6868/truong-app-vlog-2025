import defaultConfig from '@/data/menuConfig'
import { MenuLabelConfig } from '@/types/menu'
import { SettingService } from '@/lib/services/SettingService'

const MENU_KEY = 'menuConfig'

export async function loadMenuConfig(): Promise<MenuLabelConfig[]> {
  // Try DB first
  const settings = new SettingService()
  const fromDb = await settings.getJson<MenuLabelConfig[]>(MENU_KEY)
  if (fromDb && Array.isArray(fromDb)) return fromDb as MenuLabelConfig[]
  return defaultConfig as MenuLabelConfig[]
}

export async function saveMenuConfig(config: MenuLabelConfig[]) {
  const settings = new SettingService()
  await settings.setJson<MenuLabelConfig[]>(MENU_KEY, config)
}


