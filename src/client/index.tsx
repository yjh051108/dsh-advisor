/** DSH browser entry: settings page, model-menu Advisor pane, chat tool row, and review status. */
import * as React from 'react'
import { AdvisorMenuOption, AdvisorMenuPane } from './AdvisorMenu.tsx'
import { AdvisorQuickToggle } from './AdvisorQuickToggle.tsx'
import { AdvisorStatus } from './AdvisorStatus.tsx'
import { AdvisorToolRow } from './AdvisorToolRow.tsx'
import { dictionaries, NS } from './locales.ts'
import { ActivityFeed, ADVISOR_NS, type AdvisorConfig, type ConfigFormLike } from './model.ts'
import { AdvisorSettings } from './SettingsSection.tsx'

export const inject = ['slots', 'locale', 'configForms', 'remote', 'remote.models']
export const name = 'dsh-advisor-client'

export function apply(ctx: any): void {
  ctx.effect(() => ctx.locale.register(NS, dictionaries), 'dsh-advisor: dictionaries')
  const t = ctx.locale.bind(NS)
  const form: ConfigFormLike<AdvisorConfig> = ctx.configForms.get(ADVISOR_NS)
  const feed = new ActivityFeed(ctx)
  feed.connect()
  ctx.effect(() => () => { feed.dispose() }, 'dsh-advisor: activity feed')

  const loadCatalog = async (): Promise<any> => {
    try {
      if (!ctx.remote?.models?.catalog) return { ok: false, error: { message: 'models.catalog is unavailable' } }
      return await ctx.remote.models.catalog()
    } catch (error) {
      return { ok: false, error: { message: error instanceof Error ? error.message : String(error) } }
    }
  }

  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: ADVISOR_NS,
    order: 780,
    label: () => t('nav'),
    locale: NS,
    inject: () => ({ form, loadCatalog }),
  }, AdvisorSettings))

  ctx.slots.inject('conversation.input.model.options', () => ctx.slots.register({
    name: 'conversation.input.model.options',
    id: 'dsh-advisor',
    order: 120,
    locale: NS,
    inject: () => ({ form, loadCatalog }),
  }, AdvisorMenuOption))

  ctx.slots.inject('conversation.input.model.pane', () => ctx.slots.register({
    name: 'conversation.input.model.pane',
    key: 'dsh-advisor',
    locale: NS,
    inject: (sessionId: string) => ({ form, loadCatalog, sessionId }),
  }, AdvisorMenuPane))

 // Compact composer trigger: a small popover holds per-session on/off,
 // review mode/interval shortcuts and optional cache/context statistics.
  ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
    name: 'conversation.input.right',
    id: 'dsh-advisor-quick-toggle',
    order: 30,
    locale: NS,
 inject: (sessionId: string) => ({ form, feed, sessionId }),
  }, AdvisorQuickToggle))

  ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
    name: 'tool.call.toolview',
    key: 'advisor',
    locale: NS,
    inject: (sessionId: string) => ({ form, sessionId }),
  }, AdvisorToolRow))

  ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
    name: 'conversation.input.dock',
    id: 'dsh-advisor-status',
    order: 350,
    locale: NS,
    inject: (sessionId: string) => ({ feed, sessionId }),
  }, AdvisorStatus))
}

export { AdvisorSettings, AdvisorMenuOption, AdvisorMenuPane, AdvisorToolRow, AdvisorStatus, AdvisorQuickToggle }