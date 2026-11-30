'use client'

import React, { useMemo, useState } from 'react'
import { Plus, Users } from 'lucide-react'
import { describeApiError } from '../../lib/describeApiError'
import type { Member, MemberStatus } from '../../types/organization'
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface MemberDialogProps extends PanelProps {
	member: Member | null
	onClose: () => void
}

interface MemberErrors {
	fullName?: string
	email?: string
	roleId?: string
}

const MemberDialog: React.FC<MemberDialogProps> = ({
	t,
	api,
	data,
	member,
	onClose,
}) => {
	const [fullName, setFullName] = useState(member?.fullName ?? '')
	const [email, setEmail] = useState(member?.email ?? '')
	const [roleId, setRoleId] = useState(
		member?.roleId ?? data.roles.items[0]?.id ?? '',
	)
	const [branchId, setBranchId] = useState(member?.branchId ?? '')
	const [departmentId, setDepartmentId] = useState(member?.departmentId ?? '')
	const [status, setStatus] = useState<MemberStatus>(
		member?.status ?? 'invited',
	)
	const [errors, setErrors] = useState<MemberErrors>({})
	const [submitting, setSubmitting] = useState(false)
	const [formError, setFormError] = useState<string | null>(null)

	const departmentOptions = useMemo(
		() =>
			data.departments.items.filter(
				department =>
					!branchId ||
					department.branchId === null ||
					department.branchId === branchId,
			),
		[data.departments.items, branchId],
	)

	const handleBranchChange = (nextBranchId: string) => {
		setBranchId(nextBranchId)
		const stillValid = data.departments.items.some(
			department =>
				department.id === departmentId &&
				(!nextBranchId ||
					department.branchId === null ||
					department.branchId === nextBranchId),
		)
		if (!stillValid) setDepartmentId('')
	}

	const submit = async () => {
		const nextErrors: MemberErrors = {}
		if (!member) {
			if (!fullName.trim()) nextErrors.fullName = t.validation.required
			if (!email.trim()) nextErrors.email = t.validation.required
			else if (!EMAIL_PATTERN.test(email.trim()))
				nextErrors.email = t.validation.emailInvalid
		}
		if (!roleId) nextErrors.roleId = t.validation.required
		setErrors(nextErrors)
		if (Object.keys(nextErrors).length > 0) return

		setSubmitting(true)
		setFormError(null)
		try {
			const saved = member
				? await api.members.update(member.id, {
						roleId,
						branchId: branchId || null,
						departmentId: departmentId || null,
						status,
					})
				: await api.members.create({
						fullName: fullName.trim(),
						email: email.trim(),
						roleId,
						branchId: branchId || null,
						departmentId: departmentId || null,
					})
			data.members.upsert(saved)
			onClose()
		} catch (err) {
			const message = describeApiError(err, t)
			if (!member && message === t.errors.duplicateEmail) {
				setErrors({ email: message })
			} else {
				setFormError(message)
			}
			setSubmitting(false)
		}
	}

	return (
		<Dialog
			open
			title={member ? t.members.editTitle : t.members.createTitle}
			description={member ? member.email : t.members.inviteHint}
			closeLabel={t.common.close}
			onClose={submitting ? () => undefined : onClose}
		>
			<Form
				onSubmit={submit}
				onCancel={onClose}
				submitLabel={member ? t.common.save : t.members.inviteSubmit}
				cancelLabel={t.common.cancel}
				submitting={submitting}
				error={formError}
			>
				{!member && (
					<>
						<TextField
							label={t.fields.fullName}
							value={fullName}
							required
							autoComplete='off'
							error={errors.fullName}
							onChange={setFullName}
						/>
						<TextField
							label={t.fields.email}
							type='email'
							value={email}
							required
							autoComplete='off'
							error={errors.email}
							onChange={setEmail}
						/>
					</>
				)}
				<SelectField
					label={t.fields.role}
					value={roleId}
					required
					error={errors.roleId}
					options={data.roles.items.map(role => ({
						value: role.id,
						label: role.name,
					}))}
					onChange={setRoleId}
				/>
				<div className='grid gap-4 sm:grid-cols-2'>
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
						onChange={handleBranchChange}
					/>
					<SelectField
						label={t.fields.department}
						value={departmentId}
						options={[
							{ value: '', label: t.common.none },
							...departmentOptions.map(department => ({
								value: department.id,
								label: department.name,
							})),
						]}
						onChange={setDepartmentId}
					/>
				</div>
				{member && member.status !== 'invited' && (
					<SelectField
						label={t.fields.status}
						value={status}
						options={[
							{ value: 'active', label: t.status.active },
							{ value: 'suspended', label: t.status.suspended },
						]}
						onChange={value => setStatus(value as MemberStatus)}
					/>
				)}
			</Form>
		</Dialog>
	)
}

export const MembersPanel: React.FC<PanelProps> = props => {
	const { t, api, data } = props
	const [editing, setEditing] = useState<Member | 'new' | null>(null)

	const roleNames = useMemo(
		() => new Map(data.roles.items.map(role => [role.id, role.name])),
		[data.roles.items],
	)
	const branchNames = useMemo(
		() => new Map(data.branches.items.map(branch => [branch.id, branch.name])),
		[data.branches.items],
	)
	const departmentNames = useMemo(
		() =>
			new Map(
				data.departments.items.map(department => [
					department.id,
					department.name,
				]),
			),
		[data.departments.items],
	)

	const deleteFlow = useDeleteFlow<Member>(async member => {
		await api.members.remove(member.id)
		data.members.remove(member.id)
	}, t)

	const columns: DataTableColumn<Member>[] = [
		{
			key: 'member',
			header: t.fields.fullName,
			sortValue: member => member.fullName,
			cell: member => (
				<div className='min-w-0'>
					<p className='font-semibold text-navy-900 dark:text-white'>
						{member.fullName}
					</p>
					<p className='truncate text-xs text-slate-500 dark:text-slate-400'>
						{member.email}
					</p>
				</div>
			),
		},
		{
			key: 'role',
			header: t.fields.role,
			sortValue: member => roleNames.get(member.roleId) ?? '',
			cell: member => (
				<Badge tone='gold'>
					{roleNames.get(member.roleId) ?? t.common.none}
				</Badge>
			),
		},
		{
			key: 'branch',
			header: t.fields.branch,
			sortValue: member => branchNames.get(member.branchId ?? '') ?? '',
			cell: member =>
				(member.branchId && branchNames.get(member.branchId)) || t.common.none,
		},
		{
			key: 'department',
			header: t.fields.department,
			sortValue: member => departmentNames.get(member.departmentId ?? '') ?? '',
			cell: member =>
				(member.departmentId && departmentNames.get(member.departmentId)) ||
				t.common.none,
		},
		{
			key: 'status',
			header: t.fields.status,
			sortValue: member => member.status,
			cell: member => (
				<Badge tone={STATUS_TONES[member.status]}>
					{t.status[member.status]}
				</Badge>
			),
		},
		{
			key: 'actions',
			header: t.common.actions,
			className: 'text-right',
			cell: member => (
				<RowActions
					subject={member.fullName}
					editLabel={t.common.edit}
					deleteLabel={t.common.delete}
					onEdit={() => setEditing(member)}
					onDelete={() => deleteFlow.request(member)}
				/>
			),
		},
	]

	const inviteButton = (
		<PlatformButton
			disabled={data.roles.loading}
			onClick={() => setEditing('new')}
		>
			<Plus className='h-4 w-4' />
			<span>{t.members.add}</span>
		</PlatformButton>
	)

	return (
		<>
			<DataTable
				columns={columns}
				rows={data.members.items}
				getRowId={member => member.id}
				labels={t.table}
				loading={data.members.loading || data.roles.loading}
				error={
					data.members.error ? describeApiError(data.members.error, t) : null
				}
				onRetry={data.members.reload}
				searchPlaceholder={t.members.searchPlaceholder}
				getSearchText={member => `${member.fullName} ${member.email}`}
				toolbar={inviteButton}
				emptyIcon={Users}
				emptyTitle={t.members.emptyTitle}
				emptyDescription={t.members.emptyDescription}
				emptyAction={inviteButton}
			/>
			{editing && (
				<MemberDialog
					{...props}
					member={editing === 'new' ? null : editing}
					onClose={() => setEditing(null)}
				/>
			)}
			<DeleteConfirm
				flow={deleteFlow}
				t={t}
				getName={member => member.fullName}
			/>
		</>
	)
}
