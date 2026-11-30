'use client'

import React from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { PlatformButton } from './PlatformPrimitives'

export interface ErrorStateProps {
	title: string
	message?: string
	retryLabel?: string
	onRetry?: () => void
	className?: string
}

export const ErrorState: React.FC<ErrorStateProps> = ({
	title,
	message,
	retryLabel,
	onRetry,
	className = '',
}) => (
	<div
		role='alert'
		className={`flex flex-col items-center gap-3 px-6 py-10 text-center ${className}`}
	>
		<div className='flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600 ring-1 ring-red-200 dark:bg-red-950/40 dark:text-red-400 dark:ring-red-900'>
			<AlertTriangle className='h-5 w-5' />
		</div>
		<div className='space-y-1'>
			<p className='text-sm font-semibold text-navy-900 dark:text-white'>
				{title}
			</p>
			{message && (
				<p className='max-w-md text-sm text-slate-600 dark:text-slate-400'>
					{message}
				</p>
			)}
		</div>
		{onRetry && (
			<PlatformButton variant='secondary' size='sm' onClick={onRetry}>
				<RefreshCw className='h-3.5 w-3.5' />
				<span>{retryLabel}</span>
			</PlatformButton>
		)}
	</div>
)

export interface EmptyStateProps {
	icon?: React.ComponentType<{ className?: string }>
	title: string
	description?: string
	action?: React.ReactNode
	className?: string
}

export const EmptyState: React.FC<EmptyStateProps> = ({
	icon: Icon,
	title,
	description,
	action,
	className = '',
}) => (
	<div
		className={`flex flex-col items-center gap-3 px-6 py-12 text-center ${className}`}
	>
		{Icon && (
			<div className='flex h-11 w-11 items-center justify-center rounded-full bg-navy-50 text-navy-900 ring-1 ring-gold-500/30 dark:bg-navy-900 dark:text-gold-400'>
				<Icon className='h-5 w-5' />
			</div>
		)}
		<div className='space-y-1'>
			<p className='text-sm font-semibold text-navy-900 dark:text-white'>
				{title}
			</p>
			{description && (
				<p className='max-w-md text-sm text-slate-600 dark:text-slate-400'>
					{description}
				</p>
			)}
		</div>
		{action}
	</div>
)
