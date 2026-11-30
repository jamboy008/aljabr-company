'use client'

import { Building2, Info } from 'lucide-react'
import React, { useMemo, useState } from 'react'
import { ORGANIZATION_TRANSLATIONS } from '../i18n/organizationTranslations'
import { createOrganizationApi } from '../lib/organizationApi'
import { useResourceList } from '../lib/useResourceList'
import type { Locale, Organization } from '../types/api'
import { BranchesPanel } from './organization/BranchesPanel'
import { DepartmentsPanel } from './organization/DepartmentsPanel'
import { MembersPanel } from './organization/MembersPanel'
import { RolesPanel } from './organization/RolesPanel'
import type { OrganizationData } from './organization/shared'
import { EmptyState } from './ui/ErrorState'
import { SectionHeading, SurfaceCard } from './ui/PlatformPrimitives'

type OrganizationTab = 'branches' | 'departments' | 'members' | 'roles'

const TABS: OrganizationTab[] = ['branches', 'departments', 'members', 'roles']

interface WorkspaceProps {
	organization: Organization
	backendConfigured: boolean
	locale: Locale
}

const OrganizationWorkspace: React.FC<WorkspaceProps> = ({
	organization,
	backendConfigured,
	locale,
}) => {
	const t = ORGANIZATION_TRANSLATIONS[locale]
	const [tab, setTab] = useState<OrganizationTab>('branches')

	const api = useMemo(
		() => createOrganizationApi(organization.id, backendConfigured),
		[organization.id, backendConfigured],
	)

	const data: OrganizationData = {
		branches: useResourceList(api.branches.list),
		departments: useResourceList(api.departments.list),
		members: useResourceList(api.members.list),
		roles: useResourceList(api.roles.list),
	}

	const counts: Record<OrganizationTab, number> = {
		branches: data.branches.items.length,
		departments: data.departments.items.length,
		members: data.members.items.length,
		roles: data.roles.items.length,
	}

	const panelProps = { t, api, data }

	return (
		<div className='mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8'>
			<div className='flex flex-wrap items-start justify-between gap-3'>
				<SectionHeading title={t.title} subtitle={t.subtitle} />
				<span className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-900 dark:border-navy-800 dark:bg-navy-950 dark:text-slate-100'>
					<Building2 className='h-3.5 w-3.5 text-gold-600 dark:text-gold-400' />
					{organization.name}
				</span>
			</div>

			{!backendConfigured && (
				<div
					role='status'
					className='flex items-start gap-2.5 rounded-lg border border-gold-500/40 bg-gold-50 px-4 py-3 text-xs font-medium text-gold-700 dark:border-gold-500/30 dark:bg-gold-500/10 dark:text-gold-300'
				>
					<Info className='mt-0.5 h-4 w-4 shrink-0' />
					<span>{t.demoNotice}</span>
				</div>
			)}

			<div
				role='tablist'
				aria-label={t.title}
				className='flex w-full gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 sm:w-fit dark:border-navy-800 dark:bg-navy-950'
			>
				{TABS.map(id => {
					const active = tab === id
					return (
						<button
							key={id}
							type='button'
							role='tab'
							id={`org-tab-${id}`}
							aria-selected={active}
							aria-controls={`org-panel-${id}`}
							onClick={() => setTab(id)}
							className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-gold-500 ${
								active
									? 'bg-navy-900 text-white ring-1 ring-gold-500/40 dark:bg-navy-800 dark:text-gold-300'
									: 'text-slate-600 hover:bg-slate-100 hover:text-navy-900 dark:text-slate-400 dark:hover:bg-navy-900 dark:hover:text-white'
							}`}
						>
							<span>{t.tabs[id]}</span>
							<span
								className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
									active
										? 'bg-white/15 text-white dark:bg-navy-950 dark:text-gold-300'
										: 'bg-slate-100 text-slate-600 dark:bg-navy-900 dark:text-slate-400'
								}`}
							>
								{counts[id]}
							</span>
						</button>
					)
				})}
			</div>

			<div
				role='tabpanel'
				id={`org-panel-${tab}`}
				aria-labelledby={`org-tab-${tab}`}
			>
				{tab === 'branches' && <BranchesPanel {...panelProps} />}
				{tab === 'departments' && <DepartmentsPanel {...panelProps} />}
				{tab === 'members' && <MembersPanel {...panelProps} />}
				{tab === 'roles' && <RolesPanel {...panelProps} />}
			</div>
		</div>
	)
}

const DEMO_ORGANIZATION: Organization = {
	id: 'org_demo',
	name: 'Demo',
	code: 'DEMO',
	region: '',
}

export interface OrganizationPageProps {
	organization: Organization | null
	backendConfigured: boolean
	locale: Locale
}

export const OrganizationPage: React.FC<OrganizationPageProps> = ({
	organization,
	backendConfigured,
	locale,
}) => {
	const resolved =
		organization ?? (backendConfigured ? null : DEMO_ORGANIZATION)

	if (!resolved) {
		const t = ORGANIZATION_TRANSLATIONS[locale]
		return (
			<div className='mx-auto max-w-6xl p-4 sm:p-6 lg:p-8'>
				<SurfaceCard>
					<EmptyState icon={Building2} title={t.noOrganization} />
				</SurfaceCard>
			</div>
		)
	}

	return (
		<OrganizationWorkspace
			key={resolved.id}
			organization={resolved}
			backendConfigured={backendConfigured}
			locale={locale}
		/>
	)
}
