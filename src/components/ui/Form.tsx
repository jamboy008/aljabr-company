'use client'

import React from 'react'
import { Loader2 } from 'lucide-react'
import { PlatformButton } from './PlatformPrimitives'

export const FormError: React.FC<{ message: string }> = ({ message }) => (
	<div
		role='alert'
		className='rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
	>
		{message}
	</div>
)

export interface FormProps {
	onSubmit: () => void | Promise<void>
	onCancel: () => void
	submitLabel: string
	cancelLabel: string
	submitting?: boolean
	error?: string | null
	children: React.ReactNode
}

export const Form: React.FC<FormProps> = ({
	onSubmit,
	onCancel,
	submitLabel,
	cancelLabel,
	submitting = false,
	error,
	children,
}) => (
	<form
		noValidate
		onSubmit={event => {
			event.preventDefault()
			if (!submitting) void onSubmit()
		}}
		className='space-y-4'
	>
		{children}
		{error && <FormError message={error} />}
		<div className='flex justify-end gap-2 pt-1'>
			<PlatformButton
				type='button'
				variant='secondary'
				onClick={onCancel}
				disabled={submitting}
			>
				{cancelLabel}
			</PlatformButton>
			<PlatformButton type='submit' disabled={submitting}>
				{submitting && <Loader2 className='h-3.5 w-3.5 animate-spin' />}
				<span>{submitLabel}</span>
			</PlatformButton>
		</div>
	</form>
)
