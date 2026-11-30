'use client'

import React, { useMemo, useState } from 'react'
import { Layers, Plus } from 'lucide-react'
import { describeApiError } from '../../lib/describeApiError'
import type { Department, DepartmentInput } from '../../types/organization'
import { DataTable, type DataTableColumn } from '../ui/DataTable'
import { Dialog } from '../ui/Dialog'
import { Form } from '../ui/Form'
import { SelectField, TextField } from '../ui/FormFields'
import { PlatformButton } from '../ui/PlatformPrimitives'
import {
	DeleteConfirm,
	RowActions,
	useDeleteFlow,
	type PanelProps,
} from './shared'

interface DepartmentDialogProps extends PanelProps {
	department: Department | null
	onClose: () => void
}

const DepartmentDialog: React.FC<DepartmentDialogProps> = ({
	t,
	api,
	data,
	department,
	onClose,
}) => {
	const [name, setName] = useState(department?.name ?? '')
	const [branchId, setBranchId] = useState(department?.branchId ?? '')
	const [headName, setHeadName] = useState(department?.headName ?? '')
	const [nameError, setNameError] = useState<string | undefined>()
	const [submitting, setSubmitting] = useState(false)
	const [formError, setFormError] = useState<string | null>(null)

	const submit = async () => {
		if (!name.trim()) {
			setNameError(t.validation.required)
			return
		}
		setNameError(undefined)

		const payload: DepartmentInput = {
			name: name.trim(),
			branchId: branchId || null,
			headName: headName.trim(),
		}

		setSubmitting(true)
		setFormError(null)
		try {
			const saved = department
				? await api.departments.update(department.id, payload)
				: await api.departments.create(payload)
			data.departments.upsert(saved)
			onClose()
		} catch (err) {
			setFormError(describeApiError(err, t))
			setSubmitting(false)
		}
	}

	return (
		<Dialog
			open
			title={department ? t.departments.editTitle : t.departments.createTitle}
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
					value={name}
					required
					error={nameError}
					onChange={setName}
				/>
				<SelectField
					label={t.fields.branch}
					value={branchId}
					options={[
						{ value: '', label: t.common.none },
						...data.branches.items.map(branch => ({
							value: branch.id,
							label: branch.name,
						})),
					]}
					onChange={setBranchId}
				/>
				<TextField
					label={t.fields.head}
					value={headName}
					onChange={setHeadName}
				/>
			</Form>
		</Dialog>
	)
}

export const DepartmentsPanel: React.FC<PanelProps> = props => {
	const { t, api, data } = props
	const [editing, setEditing] = useState<Department | 'new' | null>(null)

	const branchNames = useMemo(
		() => new Map(data.branches.items.map(branch => [branch.id, branch.name])),
		[data.branches.items],
	)

	const memberCounts = useMemo(() => {
		const counts = new Map<string, number>()
		data.members.items.forEach(member => {
			if (member.departmentId) {
				counts.set(
					member.departmentId,
					(counts.get(member.departmentId) ?? 0) + 1,
				)
			}
		})
		return counts
	}, [data.members.items])

	const deleteFlow = useDeleteFlow<Department>(async department => {
		await api.departments.remove(department.id)
		data.departments.remove(department.id)
		data.members.reload()
	}, t)

	const columns: DataTableColumn<Department>[] = [
		{
			key: 'name',
			header: t.fields.name,
			sortValue: department => department.name,
			cell: department => (
				<span className='font-semibold text-navy-900 dark:text-white'>
					{department.name}
				</span>
			),
		},
		{
			key: 'branch',
			header: t.fields.branch,
			sortValue: department => branchNames.get(department.branchId ?? '') ?? '',
			cell: department =>
				(department.branchId && branchNames.get(department.branchId)) ||
				t.common.none,
		},
		{
			key: 'head',
			header: t.fields.head,
			sortValue: department => department.headName,
			cell: department => department.headName || t.common.none,
		},
		{
			key: 'members',
			header: t.fields.membersCount,
			sortValue: department => memberCounts.get(department.id) ?? 0,
			cell: department => (
				<span className='tabular-nums'>
					{memberCounts.get(department.id) ?? 0}
				</span>
			),
		},
		{
			key: 'actions',
			header: t.common.actions,
			className: 'text-right',
			cell: department => (
				<RowActions
					subject={department.name}
					editLabel={t.common.edit}
					deleteLabel={t.common.delete}
					onEdit={() => setEditing(department)}
					onDelete={() => deleteFlow.request(department)}
				/>
			),
		},
	]

	const addButton = (
		<PlatformButton onClick={() => setEditing('new')}>
			<Plus className='h-4 w-4' />
			<span>{t.departments.add}</span>
		</PlatformButton>
	)

	return (
		<>
			<DataTable
				columns={columns}
				rows={data.departments.items}
				getRowId={department => department.id}
				labels={t.table}
				loading={data.departments.loading}
				error={
					data.departments.error
						? describeApiError(data.departments.error, t)
						: null
				}
				onRetry={data.departments.reload}
				searchPlaceholder={t.departments.searchPlaceholder}
				getSearchText={department =>
					`${department.name} ${department.headName}`
				}
				toolbar={addButton}
				emptyIcon={Layers}
				emptyTitle={t.departments.emptyTitle}
				emptyDescription={t.departments.emptyDescription}
				emptyAction={addButton}
			/>
			{editing && (
				<DepartmentDialog
					{...props}
					department={editing === 'new' ? null : editing}
					onClose={() => setEditing(null)}
				/>
			)}
			<DeleteConfirm
				flow={deleteFlow}
				t={t}
				getName={department => department.name}
			/>
		</>
	)
}
