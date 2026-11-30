'use client'

import React from 'react'

export type BadgeTone =
	| 'neutral'
	| 'success'
	| 'warning'
	| 'danger'
	| 'gold'
	| 'navy'

const TONES: Record<BadgeTone, string> = {
	neutral:
		'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-navy-900 dark:text-slate-300 dark:ring-navy-700',
	success:
		'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900',
	warning:
		'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-900',
	danger:
		'bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900',
	gold: 'bg-gold-50 text-gold-700 ring-gold-300 dark:bg-gold-500/10 dark:text-gold-300 dark:ring-gold-500/30',
	navy: 'bg-navy-50 text-navy-800 ring-navy-200 dark:bg-navy-800 dark:text-navy-100 dark:ring-navy-700',
}

export interface BadgeProps {
	tone?: BadgeTone
	children: React.ReactNode
	className?: string
}

export const Badge: React.FC<BadgeProps> = ({
	tone = 'neutral',
	children,
	className = '',
}) => (
	<span
		className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap ${TONES[tone]} ${className}`}
	>
		{children}
	</span>
)
