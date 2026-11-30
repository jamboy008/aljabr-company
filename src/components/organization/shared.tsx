'use client'

import React, { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import type { OrganizationTranslations } from '../../i18n/organizationTranslations'
import { describeApiError } from '../../lib/describeApiError'
import type { ResourceList } from '../../lib/useResourceList'
import type {
	Branch,
	Department,
	Member,
	OrganizationApi,
	Role,
} from '../../types/organization'
import type { BadgeTone } from '../ui/Badge'
import { ConfirmDialog } from '../ui/Dialog'

export interface OrganizationData {
	branches: ResourceList<Branch>
	departments: ResourceList<Department>
	members: ResourceList<Member>
	roles: ResourceList<Role>
}

export interface PanelProps {
	t: OrganizationTranslations
	api: OrganizationApi
	data: OrganizationData
}

export const STATUS_TONES: Record<string, BadgeTone> = {
	active: 'success',
	inactive: 'neutral',
	invited: 'warning',
	suspended: 'danger',
}

const ICON_BUTTON =
	'rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-navy-800'

export interface RowActionsProps {
	subject: string
	editLabel: string
	deleteLabel: string
	onEdit: () => void
	onDelete: () => void
}

export const RowActions: React.FC<RowActionsProps> = ({
	subject,
	editLabel,
	deleteLabel,
	onEdit,
	onDelete,
}) => (
	<div className='flex justify-end gap-1'>
		<button
			type='button'
			onClick={onEdit}
			aria-label={`${editLabel}: ${subject}`}
			title={editLabel}
			className={`${ICON_BUTTON} hover:text-navy-900 dark:hover:text-gold-300`}
		>
			<Pencil className='h-4 w-4' />
		</button>
		<button
			type='button'
			onClick={onDelete}
			aria-label={`${deleteLabel}: ${subject}`}
			title={deleteLabel}
			className={`${ICON_BUTTON} hover:text-red-600 dark:hover:text-red-400`}
		>
			<Trash2 className='h-4 w-4' />
		</button>
	</div>
)

export function useDeleteFlow<T>(
	onRemove: (item: T) => Promise<void>,
	t: OrganizationTranslations,
) {
	const [target, setTarget] = useState<T | null>(null)
	const [busy, setBusy] = useState(false)
	const [error, setError] = useState<string | null>(null)

	const request = (item: T) => {
		setError(null)
		setTarget(item)
	}

	const cancel = () => {
		if (busy) return
		setTarget(null)
		setError(null)
	}

	const confirm = async () => {
		if (!target) return
		setBusy(true)
		setError(null)
		try {
			await onRemove(target)
			setTarget(null)
		} catch (err) {
			setError(describeApiError(err, t))
		} finally {
			setBusy(false)
		}
	}

	return { target, busy, error, request, cancel, confirm }
}

export interface DeleteConfirmProps<T> {
	flow: ReturnType<typeof useDeleteFlow<T>>
	t: OrganizationTranslations
	getName: (item: T) => string
}

export function DeleteConfirm<T>({ flow, t, getName }: DeleteConfirmProps<T>) {
	return (
		<ConfirmDialog
			open={flow.target !== null}
			title={t.common.deleteTitle}
			message={flow.target ? t.common.deleteMessage(getName(flow.target)) : ''}
			confirmLabel={t.common.delete}
			cancelLabel={t.common.cancel}
			closeLabel={t.common.close}
			busy={flow.busy}
			error={flow.error}
			onConfirm={() => void flow.confirm()}
			onCancel={flow.cancel}
		/>
	)
}
