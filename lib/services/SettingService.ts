import { BaseService } from './BaseService'

export class SettingService extends BaseService {
  async getJson<T = unknown>(key: string): Promise<T | null> {
    return this.safeExecute(async () => {
      const setting = await this.prisma.setting.findUnique({ where: { key } })
      return (setting?.value as T) ?? null
    }, 'getSettingJson')
  }

  async setJson<T = unknown>(key: string, value: T): Promise<void> {
    await this.safeExecute(async () => {
      await this.prisma.setting.upsert({
        where: { key },
        update: { value: value as any },
        create: { key, value: value as any },
      })
    }, 'setSettingJson')
  }
}


