'use client'

import React from 'react'
import { AlertTriangle, Building2, RotateCcw, ShieldAlert } from 'lucide-react'
import { AI_SERVICE_TRANSLATIONS } from '../i18n/aiServiceTranslations'
import type { Locale } from '../types/api'

export type AiNoticeKind = 'unavailable' | 'no-access' | 'no-organization'

interface AiServiceNoticeProps {
	kind: AiNoticeKind
	locale: Locale
	onRetry?: () => void
}

export const AiServiceNotice: React.FC<AiServiceNoticeProps> = ({
	kind,
	locale,
	onRetry,
}) => {
	const tr = AI_SERVICE_TRANSLATIONS[locale]

	let Icon: React.ComponentType<{ className?: string }> = AlertTriangle
	let title = tr.unavailableTitle
	let description = tr.unavailableDescription

	if (kind === 'no-access') {
		Icon = ShieldAlert
		title = tr.noAccessTitle
		description = tr.noAccessDescription
	} else if (kind === 'no-organization') {
		Icon = Building2
		title = tr.noOrganizationTitle
		description = tr.noOrganizationDescription
	}

	return (
		<div className='flex min-h-full items-center justify-center p-6'>
			<div
				role='status'
				className='w-full max-w-md space-y-4 rounded-xl border border-slate-200 bg-white p-6 text-center shadow-xs dark:border-navy-800 dark:bg-navy-950'
			>
				<div className='mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-navy-50 text-navy-900 ring-1 ring-gold-500/30 dark:bg-navy-900 dark:text-gold-400'>
					<Icon className='h-5 w-5' />
				</div>
				<h1 className='font-display text-lg font-bold text-navy-900 dark:text-white'>
					{title}
				</h1>
				<p className='text-sm text-slate-600 dark:text-slate-400'>
					{description}
				</p>
				{kind === 'unavailable' && onRetry && (
					<button
						type='button'
						onClick={onRetry}
						className='inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gold-500/40 bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 dark:border-gold-400/50 dark:bg-gold-500 dark:text-navy-950 dark:hover:bg-gold-400'
					>
						<RotateCcw className='h-4 w-4' />
						<span>{tr.retry}</span>
					</button>
				)}
			</div>
		</div>
	)
}
