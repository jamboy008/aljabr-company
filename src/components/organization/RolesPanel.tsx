'use client'

import React, { useState } from 'react'
import { Lock, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { describeApiError } from '../../lib/describeApiError'
import {
	PERMISSION_GROUPS,
	type PermissionKey,
	type Role,
} from '../../types/organization'
import { Badge } from '../ui/Badge'
import { Dialog } from '../ui/Dialog'
import { EmptyState, ErrorState } from '../ui/ErrorState'
import { Form, FormError } from '../ui/Form'
import { CheckboxField, TextAreaField, TextField } from '../ui/FormFields'
import { PlatformButton, SurfaceCard } from '../ui/PlatformPrimitives'
import { DeleteConfirm, useDeleteFlow, type PanelProps } from './shared'

const TOTAL_PERMISSIONS = PERMISSION_GROUPS.reduce(
	(sum, group) => sum + group.permissions.length,
	0,
)

function sameSet(left: PermissionKey[], right: PermissionKey[]): boolean {
	return (
		left.length === right.length && left.every(item => right.includes(item))
	)
}

interface RoleDialogProps extends PanelProps {
	onClose: () => void
	onCreated: (role: Role) => void
}

const RoleDialog: React.FC<RoleDialogProps> = ({
	t,
	api,
	data,
	onClose,
	onCreated,
}) => {
	const [name, setName] = useState('')
	const [description, setDescription] = useState('')
	const [nameError, setNameError] = useState<string | undefined>()
	const [submitting, setSubmitting] = useState(false)
	const [formError, setFormError] = useState<string | null>(null)

	const submit = async () => {
		if (!name.trim()) {
			setNameError(t.validation.required)
			return
		}
		setNameError(undefined)
		setSubmitting(true)
		setFormError(null)
		try {
			const saved = await api.roles.create({
				name: name.trim(),
				description: description.trim(),
				permissions: [],
			})
			data.roles.upsert(saved)
			onCreated(saved)
			onClose()
		} catch (err) {
			setFormError(describeApiError(err, t))
			setSubmitting(false)
		}
	}

	return (
		<Dialog
			open
			title={t.roles.createTitle}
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
				<TextAreaField
					label={t.fields.description}
					value={description}
					onChange={setDescription}
				/>
			</Form>
		</Dialog>
	)
}

interface RoleEditorProps extends PanelProps {
	role: Role
	onDelete: (role: Role) => void
}

const RoleEditor: React.FC<RoleEditorProps> = ({
	t,
	api,
	data,
	role,
	onDelete,
}) => {
	const [name, setName] = useState(role.name)
	const [description, setDescription] = useState(role.description)
	const [permissions, setPermissions] = useState<PermissionKey[]>(
		role.permissions,
	)
	const [saving, setSaving] = useState(false)
	const [saved, setSaved] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [nameError, setNameError] = useState<string | undefined>()

	const locked = role.isSystem
	const dirty =
		name !== role.name ||
		description !== role.description ||
		!sameSet(permissions, role.permissions)

	const toggle = (permission: PermissionKey) => {
		setSaved(false)
		setPermissions(prev =>
			prev.includes(permission)
				? prev.filter(item => item !== permission)
				: [...prev, permission],
		)
	}

	const toggleGroup = (groupPermissions: readonly PermissionKey[]) => {
		setSaved(false)
		setPermissions(prev => {
			const allSelected = groupPermissions.every(item => prev.includes(item))
			if (allSelected)
				return prev.filter(item => !groupPermissions.includes(item))
			return [...prev, ...groupPermissions.filter(item => !prev.includes(item))]
		})
	}

	const discard = () => {
		setName(role.name)
		setDescription(role.description)
		setPermissions(role.permissions)
		setNameError(undefined)
		setError(null)
	}

	const save = async () => {
		if (!name.trim()) {
			setNameError(t.validation.required)
			return
		}
		setNameError(undefined)
		setSaving(true)
		setError(null)
		try {
			const updated = await api.roles.update(role.id, {
				name: name.trim(),
				description: description.trim(),
				permissions,
			})
			data.roles.upsert(updated)
			setSaved(true)
		} catch (err) {
			setError(describeApiError(err, t))
		} finally {
			setSaving(false)
		}
	}

	return (
		<SurfaceCard className='space-y-5 p-5'>
			<div className='flex flex-wrap items-start justify-between gap-3'>
				<div className='space-y-1'>
					<div className='flex items-center gap-2'>
						<h2 className='font-display text-base font-bold text-navy-900 dark:text-white'>
							{role.name}
						</h2>
						{locked && (
							<Badge tone='navy'>
								<Lock className='mr-1 h-3 w-3' />
								{t.roles.systemBadge}
							</Badge>
						)}
					</div>
					<p className='text-xs text-slate-500 dark:text-slate-400'>
						{locked
							? t.roles.systemHint
							: t.roles.permissionsCount(permissions.length, TOTAL_PERMISSIONS)}
					</p>
				</div>
				{!locked && (
					<PlatformButton
						variant='ghost'
						size='sm'
						onClick={() => onDelete(role)}
					>
						<Trash2 className='h-3.5 w-3.5' />
						<span>{t.common.delete}</span>
					</PlatformButton>
				)}
			</div>

			{!locked && (
				<div className='grid gap-4 sm:grid-cols-2'>
					<TextField
						label={t.fields.name}
						value={name}
						required
						error={nameError}
						onChange={value => {
							setSaved(false)
							setName(value)
						}}
					/>
					<TextField
						label={t.fields.description}
						value={description}
						onChange={value => {
							setSaved(false)
							setDescription(value)
						}}
					/>
				</div>
			)}

			<div className='space-y-4'>
				<h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400'>
					{t.roles.permissionsTitle}
				</h3>
				{PERMISSION_GROUPS.map(group => {
					const groupPermissions: readonly PermissionKey[] = group.permissions
					const allSelected = groupPermissions.every(item =>
						permissions.includes(item),
					)
					return (
						<div
							key={group.id}
							className='rounded-lg border border-slate-200 dark:border-navy-800'
						>
							<div className='flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-navy-800 dark:bg-navy-900'>
								<p className='text-sm font-semibold text-navy-900 dark:text-white'>
									{t.groups[group.id]}
								</p>
								{!locked && (
									<button
										type='button'
										onClick={() => toggleGroup(groupPermissions)}
										className='text-xs font-medium text-gold-700 hover:underline dark:text-gold-300'
									>
										{allSelected ? t.roles.clearAll : t.roles.selectAll}
									</button>
								)}
							</div>
							<div className='grid gap-3 p-4 sm:grid-cols-2'>
								{group.permissions.map(permission => (
									<CheckboxField
										key={permission}
										label={t.permissions[permission]}
										checked={permissions.includes(permission)}
										disabled={locked}
										onChange={() => toggle(permission)}
									/>
								))}
							</div>
						</div>
					)
				})}
			</div>

			{error && <FormError message={error} />}

			{!locked && (
				<div className='flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-navy-800'>
					<p
						className={`text-xs ${saved && !dirty ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}
						aria-live='polite'
					>
						{dirty ? t.roles.unsaved : saved ? t.roles.saved : ''}
					</p>
					<div className='flex gap-2'>
						<PlatformButton
							variant='secondary'
							disabled={!dirty || saving}
							onClick={discard}
						>
							{t.roles.discard}
						</PlatformButton>
						<PlatformButton
							disabled={!dirty || saving}
							onClick={() => void save()}
						>
							{t.roles.saveChanges}
						</PlatformButton>
					</div>
				</div>
			)}
		</SurfaceCard>
	)
}

export const RolesPanel: React.FC<PanelProps> = props => {
	const { t, api, data } = props
	const [selectedId, setSelectedId] = useState<string | null>(null)
	const [creating, setCreating] = useState(false)

	const deleteFlow = useDeleteFlow<Role>(async role => {
		await api.roles.remove(role.id)
		data.roles.remove(role.id)
	}, t)

	const roles = data.roles.items
	const selected =
		roles.find(role => role.id === selectedId) ?? roles[0] ?? null

	if (data.roles.error) {
		return (
			<SurfaceCard>
				<ErrorState
					title={t.errors.loadTitle}
					message={describeApiError(data.roles.error, t)}
					retryLabel={t.table.retry}
					onRetry={data.roles.reload}
				/>
			</SurfaceCard>
		)
	}

	if (data.roles.loading) {
		return (
			<div className='grid gap-4 lg:grid-cols-[17rem_1fr]' aria-busy='true'>
				<div className='h-48 animate-pulse rounded-xl bg-slate-100 dark:bg-navy-900' />
				<div className='h-96 animate-pulse rounded-xl bg-slate-100 dark:bg-navy-900' />
			</div>
		)
	}

	if (!selected) {
		return (
			<SurfaceCard>
				<EmptyState
					icon={ShieldCheck}
					title={t.roles.emptyTitle}
					action={
						<PlatformButton onClick={() => setCreating(true)}>
							<Plus className='h-4 w-4' />
							<span>{t.roles.add}</span>
						</PlatformButton>
					}
				/>
				{creating && (
					<RoleDialog
						{...props}
						onClose={() => setCreating(false)}
						onCreated={role => setSelectedId(role.id)}
					/>
				)}
			</SurfaceCard>
		)
	}

	return (
		<>
			<div className='grid items-start gap-4 lg:grid-cols-[17rem_1fr]'>
				<SurfaceCard className='p-3'>
					<div className='mb-2 px-1'>
						<PlatformButton
							className='w-full'
							onClick={() => setCreating(true)}
						>
							<Plus className='h-4 w-4' />
							<span>{t.roles.add}</span>
						</PlatformButton>
					</div>
					<ul className='space-y-1'>
						{roles.map(role => {
							const active = role.id === selected.id
							return (
								<li key={role.id}>
									<button
										type='button'
										onClick={() => setSelectedId(role.id)}
										aria-current={active ? 'true' : undefined}
										className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
											active
												? 'bg-navy-900 font-semibold text-white ring-1 ring-gold-500/40 dark:bg-navy-800 dark:text-gold-300'
												: 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-900'
										}`}
									>
										<span className='truncate'>{role.name}</span>
										{role.isSystem && (
											<Lock className='h-3.5 w-3.5 shrink-0 opacity-70' />
										)}
									</button>
								</li>
							)
						})}
					</ul>
				</SurfaceCard>

				<RoleEditor
					key={selected.id}
					{...props}
					role={selected}
					onDelete={deleteFlow.request}
				/>
			</div>

			{creating && (
				<RoleDialog
					{...props}
					onClose={() => setCreating(false)}
					onCreated={role => setSelectedId(role.id)}
				/>
			)}
			<DeleteConfirm flow={deleteFlow} t={t} getName={role => role.name} />
		</>
	)
}
