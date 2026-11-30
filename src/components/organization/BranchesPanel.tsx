'use client'

import React, { useState } from 'react'
import { Building2, Plus } from 'lucide-react'
import { describeApiError } from '../../lib/describeApiError'
import type {
	Branch,
	BranchInput,
	BranchStatus,
} from '../../types/organization'
import { Badge } from '../ui/Badge'
import { DataTable, type DataTableColumn } from '../ui/DataTable'
import { Dialog } from '../ui/Dialog'
import { Form } from '../ui/Form'
import { SelectField, TextField } from '../ui/FormFields'
import { PlatformButton } from '../ui/PlatformPrimitives'
import {
	DeleteConfirm,
	RowActions,
	STATUS_TONES,
	useDeleteFlow,
	type PanelProps,
} from './shared'

interface BranchDialogProps extends PanelProps {
	branch: Branch | null
	onClose: () => void
}

const BranchDialog: React.FC<BranchDialogProps> = ({
	t,
	api,
	data,
	branch,
	onClose,
}) => {
	const [values, setValues] = useState<BranchInput>({
		name: branch?.name ?? '',
		city: branch?.city ?? '',
		address: branch?.address ?? '',
		status: branch?.status ?? 'active',
	})
	const [errors, setErrors] = useState<{ name?: string; city?: string }>({})
	const [submitting, setSubmitting] = useState(false)
	const [formError, setFormError] = useState<string | null>(null)

	const submit = async () => {
		const nextErrors: { name?: string; city?: string } = {}
		if (!values.name.trim()) nextErrors.name = t.validation.required
		if (!values.city.trim()) nextErrors.city = t.validation.required
		setErrors(nextErrors)
		if (Object.keys(nextErrors).length > 0) return

		const payload: BranchInput = {
			name: values.name.trim(),
			city: values.city.trim(),
			address: values.address.trim(),
			status: values.status,
		}

		setSubmitting(true)
		setFormError(null)
		try {
			const saved = branch
				? await api.branches.update(branch.id, payload)
				: await api.branches.create(payload)
			data.branches.upsert(saved)
			onClose()
		} catch (err) {
			setFormError(describeApiError(err, t))
			setSubmitting(false)
		}
	}

	return (
		<Dialog
			open
			title={branch ? t.branches.editTitle : t.branches.createTitle}
			closeLabel={t.common.close}
			onClose={submitting ? () => undefined : onClose}
		>
			<Form
				onSubmit={submit}
				onCancel={onClose}
				submitLabel={t.common.save}
				cancelLabel={t.common.cancel}
				submitting={submitting}
				error={formError}
			>
				<TextField
					label={t.fields.name}
					value={values.name}
					required
					error={errors.name}
					onChange={name => setValues(prev => ({ ...prev, name }))}
				/>
				<div className='grid gap-4 sm:grid-cols-2'>
					<TextField
						label={t.fields.city}
						value={values.city}
						required
						error={errors.city}
						onChange={city => setValues(prev => ({ ...prev, city }))}
					/>
					<SelectField
						label={t.fields.status}
						value={values.status}
						options={[
							{ value: 'active', label: t.status.active },
							{ value: 'inactive', label: t.status.inactive },
						]}
						onChange={status =>
							setValues(prev => ({ ...prev, status: status as BranchStatus }))
						}
					/>
				</div>
				<TextField
					label={t.fields.address}
					value={values.address}
					onChange={address => setValues(prev => ({ ...prev, address }))}
				/>
			</Form>
		</Dialog>
	)
}

export const BranchesPanel: React.FC<PanelProps> = props => {
	const { t, api, data } = props
	const [editing, setEditing] = useState<Branch | 'new' | null>(null)

	const deleteFlow = useDeleteFlow<Branch>(async branch => {
		await api.branches.remove(branch.id)
		data.branches.remove(branch.id)
		data.departments.reload()
		data.members.reload()
	}, t)

	const columns: DataTableColumn<Branch>[] = [
		{
			key: 'name',
			header: t.fields.name,
			sortValue: branch => branch.name,
			cell: branch => (
				<div className='min-w-0'>
					<p className='font-semibold text-navy-900 dark:text-white'>
						{branch.name}
					</p>
					{branch.address && (
						<p className='truncate text-xs text-slate-500 dark:text-slate-400'>
							{branch.address}
						</p>
					)}
				</div>
			),
		},
		{
			key: 'city',
			header: t.fields.city,
			sortValue: branch => branch.city,
			cell: branch => branch.city,
		},
		{
			key: 'status',
			header: t.fields.status,
			sortValue: branch => branch.status,
			cell: branch => (
				<Badge tone={STATUS_TONES[branch.status]}>
					{t.status[branch.status]}
				</Badge>
			),
		},
		{
			key: 'actions',
			header: t.common.actions,
			className: 'text-right',
			cell: branch => (
				<RowActions
					subject={branch.name}
					editLabel={t.common.edit}
					deleteLabel={t.common.delete}
					onEdit={() => setEditing(branch)}
					onDelete={() => deleteFlow.request(branch)}
				/>
			),
		},
	]

	const addButton = (
		<PlatformButton onClick={() => setEditing('new')}>
			<Plus className='h-4 w-4' />
			<span>{t.branches.add}</span>
		</PlatformButton>
	)

	return (
		<>
			<DataTable
				columns={columns}
				rows={data.branches.items}
				getRowId={branch => branch.id}
				labels={t.table}
				loading={data.branches.loading}
				error={
					data.branches.error ? describeApiError(data.branches.error, t) : null
				}
				onRetry={data.branches.reload}
				searchPlaceholder={t.branches.searchPlaceholder}
				getSearchText={branch =>
					`${branch.name} ${branch.city} ${branch.address}`
				}
				toolbar={addButton}
				emptyIcon={Building2}
				emptyTitle={t.branches.emptyTitle}
				emptyDescription={t.branches.emptyDescription}
				emptyAction={addButton}
			/>
			{editing && (
				<BranchDialog
					{...props}
					branch={editing === 'new' ? null : editing}
					onClose={() => setEditing(null)}
				/>
			)}
			<DeleteConfirm flow={deleteFlow} t={t} getName={branch => branch.name} />
		</>
	)
}
