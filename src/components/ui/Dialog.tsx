'use client'

import { X } from 'lucide-react'
import React, { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { FormError } from './Form'
import { PlatformButton } from './PlatformPrimitives'

const FOCUSABLE =
	'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

const SIZES = {
	sm: 'sm:max-w-sm',
	md: 'sm:max-w-lg',
	lg: 'sm:max-w-2xl',
} as const

export interface DialogProps {
	open: boolean
	title: string
	description?: string
	onClose: () => void
	closeLabel?: string
	size?: keyof typeof SIZES
	children: React.ReactNode
}

export const Dialog: React.FC<DialogProps> = ({
	open,
	title,
	description,
	onClose,
	closeLabel = 'Close',
	size = 'md',
	children,
}) => {
	const panelRef = useRef<HTMLDivElement>(null)
	const onCloseRef = useRef(onClose)
	const titleId = useId()

	useEffect(() => {
		onCloseRef.current = onClose
	}, [onClose])

	useEffect(() => {
		if (!open) return
		const panel = panelRef.current
		const previouslyFocused = document.activeElement as HTMLElement | null
		const previousOverflow = document.body.style.overflow
		document.body.style.overflow = 'hidden'

		const firstField = panel?.querySelector<HTMLElement>(
			'input,select,textarea',
		)
		;(firstField ?? panel)?.focus()

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.stopPropagation()
				onCloseRef.current()
				return
			}
			if (event.key !== 'Tab' || !panel) return
			const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))
			if (items.length === 0) return
			const first = items[0]
			const last = items[items.length - 1]
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault()
				last.focus()
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault()
				first.focus()
			}
		}

		document.addEventListener('keydown', handleKeyDown)
		return () => {
			document.removeEventListener('keydown', handleKeyDown)
			document.body.style.overflow = previousOverflow
			previouslyFocused?.focus()
		}
	}, [open])

	if (!open) return null

	return createPortal(
		<div className='fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4'>
			<div
				className='absolute inset-0 bg-navy-950/65'
				onClick={onClose}
				aria-hidden='true'
			/>
			<div
				ref={panelRef}
				role='dialog'
				aria-modal='true'
				aria-labelledby={titleId}
				tabIndex={-1}
				className={`relative z-10 flex max-h-[92vh] w-full flex-col rounded-t-2xl border border-slate-200 bg-white shadow-xl focus:outline-none sm:rounded-2xl dark:border-navy-800 dark:bg-navy-950 ${SIZES[size]}`}
			>
				<header className='flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-navy-800'>
					<div className='min-w-0 space-y-0.5'>
						<h2
							id={titleId}
							className='font-display text-base font-bold text-navy-900 dark:text-white'
						>
							{title}
						</h2>
						{description && (
							<p className='text-xs text-slate-600 dark:text-slate-400'>
								{description}
							</p>
						)}
					</div>
					<button
						type='button'
						onClick={onClose}
						aria-label={closeLabel}
						className='rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-navy-900 dark:text-slate-400 dark:hover:bg-navy-800 dark:hover:text-white'
					>
						<X className='h-4 w-4' />
					</button>
				</header>
				<div className='overflow-y-auto px-5 py-4'>{children}</div>
			</div>
		</div>,
		document.body,
	)
}

export interface ConfirmDialogProps {
	open: boolean
	title: string
	message: string
	confirmLabel: string
	cancelLabel: string
	closeLabel?: string
	busy?: boolean
	error?: string | null
	onConfirm: () => void
	onCancel: () => void
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
	open,
	title,
	message,
	confirmLabel,
	cancelLabel,
	closeLabel,
	busy = false,
	error,
	onConfirm,
	onCancel,
}) => (
	<Dialog
		open={open}
		title={title}
		onClose={onCancel}
		closeLabel={closeLabel}
		size='sm'
	>
		<div className='space-y-4'>
			<p className='text-sm text-slate-600 dark:text-slate-300'>{message}</p>
			{error && <FormError message={error} />}
			<div className='flex justify-end gap-2'>
				<PlatformButton variant='secondary' onClick={onCancel} disabled={busy}>
					{cancelLabel}
				</PlatformButton>
				<PlatformButton variant='danger' onClick={onConfirm} disabled={busy}>
					{confirmLabel}
				</PlatformButton>
			</div>
		</div>
	</Dialog>
)
