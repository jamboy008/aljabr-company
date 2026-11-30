'use client'

import React, { useId } from 'react'

const inputClass = (invalid: boolean) =>
	`w-full rounded-lg border bg-white px-3 py-2 text-sm text-navy-900 transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-navy-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
		invalid
			? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
			: 'border-slate-200 focus:border-gold-500 focus:ring-gold-500/20 dark:border-navy-800 dark:focus:border-gold-400'
	}`

interface FieldShellProps {
	id: string
	label: string
	required?: boolean
	hint?: string
	error?: string
	children: React.ReactNode
}

const FieldShell: React.FC<FieldShellProps> = ({
	id,
	label,
	required,
	hint,
	error,
	children,
}) => (
	<div className='space-y-1.5'>
		<label
			htmlFor={id}
			className='block text-xs font-semibold text-navy-900 dark:text-slate-200'
		>
			{label}
			{required && (
				<span className='ml-0.5 text-red-500' aria-hidden='true'>
					*
				</span>
			)}
		</label>
		{children}
		{error ? (
			<p
				id={`${id}-message`}
				className='text-xs text-red-600 dark:text-red-400'
			>
				{error}
			</p>
		) : hint ? (
			<p
				id={`${id}-message`}
				className='text-xs text-slate-500 dark:text-slate-400'
			>
				{hint}
			</p>
		) : null}
	</div>
)

interface BaseFieldProps {
	label: string
	required?: boolean
	disabled?: boolean
	hint?: string
	error?: string
}

export interface TextFieldProps extends BaseFieldProps {
	value: string
	onChange: (value: string) => void
	type?: 'text' | 'email' | 'tel'
	placeholder?: string
	autoComplete?: string
}

export const TextField: React.FC<TextFieldProps> = ({
	label,
	value,
	onChange,
	type = 'text',
	placeholder,
	autoComplete,
	required,
	disabled,
	hint,
	error,
}) => {
	const id = useId()
	return (
		<FieldShell
			id={id}
			label={label}
			required={required}
			hint={hint}
			error={error}
		>
			<input
				id={id}
				type={type}
				value={value}
				placeholder={placeholder}
				autoComplete={autoComplete}
				disabled={disabled}
				aria-invalid={Boolean(error)}
				aria-describedby={error || hint ? `${id}-message` : undefined}
				onChange={event => onChange(event.target.value)}
				className={inputClass(Boolean(error))}
			/>
		</FieldShell>
	)
}

export interface TextAreaFieldProps extends BaseFieldProps {
	value: string
	onChange: (value: string) => void
	rows?: number
	placeholder?: string
}

export const TextAreaField: React.FC<TextAreaFieldProps> = ({
	label,
	value,
	onChange,
	rows = 3,
	placeholder,
	required,
	disabled,
	hint,
	error,
}) => {
	const id = useId()
	return (
		<FieldShell
			id={id}
			label={label}
			required={required}
			hint={hint}
			error={error}
		>
			<textarea
				id={id}
				value={value}
				rows={rows}
				placeholder={placeholder}
				disabled={disabled}
				aria-invalid={Boolean(error)}
				aria-describedby={error || hint ? `${id}-message` : undefined}
				onChange={event => onChange(event.target.value)}
				className={`${inputClass(Boolean(error))} resize-none`}
			/>
		</FieldShell>
	)
}

export interface SelectOption {
	value: string
	label: string
}

export interface SelectFieldProps extends BaseFieldProps {
	value: string
	onChange: (value: string) => void
	options: SelectOption[]
}

export const SelectField: React.FC<SelectFieldProps> = ({
	label,
	value,
	onChange,
	options,
	required,
	disabled,
	hint,
	error,
}) => {
	const id = useId()
	return (
		<FieldShell
			id={id}
			label={label}
			required={required}
			hint={hint}
			error={error}
		>
			<select
				id={id}
				value={value}
				disabled={disabled}
				aria-invalid={Boolean(error)}
				aria-describedby={error || hint ? `${id}-message` : undefined}
				onChange={event => onChange(event.target.value)}
				className={inputClass(Boolean(error))}
			>
				{options.map(option => (
					<option key={option.value} value={option.value}>
						{option.label}
					</option>
				))}
			</select>
		</FieldShell>
	)
}

export interface CheckboxFieldProps {
	label: string
	checked: boolean
	onChange: (checked: boolean) => void
	disabled?: boolean
	description?: string
}

export const CheckboxField: React.FC<CheckboxFieldProps> = ({
	label,
	checked,
	onChange,
	disabled,
	description,
}) => {
	const id = useId()
	return (
		<div className='flex items-start gap-2.5'>
			<input
				id={id}
				type='checkbox'
				checked={checked}
				disabled={disabled}
				onChange={event => onChange(event.target.checked)}
				className='mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-gold-500 disabled:cursor-not-allowed disabled:opacity-60'
			/>
			<label
				htmlFor={id}
				className={`text-sm text-navy-900 dark:text-slate-100 ${disabled ? 'opacity-70' : 'cursor-pointer'}`}
			>
				{label}
				{description && (
					<span className='block text-xs text-slate-500 dark:text-slate-400'>
						{description}
					</span>
				)}
			</label>
		</div>
	)
}
