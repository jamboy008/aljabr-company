'use client'

import React, { useMemo, useState } from 'react'
import {
	ArrowDown,
	ArrowUp,
	ChevronLeft,
	ChevronRight,
	Search,
} from 'lucide-react'
import { EmptyState, ErrorState } from './ErrorState'
import { PlatformButton, SurfaceCard } from './PlatformPrimitives'

export interface DataTableColumn<T> {
	key: string
	header: string
	cell: (row: T) => React.ReactNode
	sortValue?: (row: T) => string | number
	className?: string
}

export interface DataTableLabels {
	previous: string
	next: string
	page: (page: number, total: number) => string
	results: (count: number) => string
	noResults: string
	retry: string
	errorTitle: string
}

export interface DataTableProps<T> {
	columns: DataTableColumn<T>[]
	rows: T[]
	getRowId: (row: T) => string
	labels: DataTableLabels
	loading?: boolean
	error?: string | null
	onRetry?: () => void
	searchPlaceholder?: string
	getSearchText?: (row: T) => string
	toolbar?: React.ReactNode
	emptyIcon?: React.ComponentType<{ className?: string }>
	emptyTitle: string
	emptyDescription?: string
	emptyAction?: React.ReactNode
	pageSize?: number
}

interface SortState {
	key: string
	direction: 'asc' | 'desc'
}

export function DataTable<T>({
	columns,
	rows,
	getRowId,
	labels,
	loading = false,
	error,
	onRetry,
	searchPlaceholder,
	getSearchText,
	toolbar,
	emptyIcon,
	emptyTitle,
	emptyDescription,
	emptyAction,
	pageSize = 8,
}: DataTableProps<T>) {
	const [query, setQuery] = useState('')
	const [sort, setSort] = useState<SortState | null>(null)
	const [page, setPage] = useState(0)

	const processed = useMemo(() => {
		const needle = query.trim().toLowerCase()
		let result =
			needle && getSearchText
				? rows.filter(row => getSearchText(row).toLowerCase().includes(needle))
				: rows

		const column = sort ? columns.find(c => c.key === sort.key) : undefined
		if (sort && column?.sortValue) {
			const getValue = column.sortValue
			const factor = sort.direction === 'asc' ? 1 : -1
			result = [...result].sort((a, b) => {
				const left = getValue(a)
				const right = getValue(b)
				if (typeof left === 'number' && typeof right === 'number') {
					return (left - right) * factor
				}
				return String(left).localeCompare(String(right)) * factor
			})
		}
		return result
	}, [rows, query, sort, columns, getSearchText])

	const pageCount = Math.max(1, Math.ceil(processed.length / pageSize))
	const safePage = Math.min(page, pageCount - 1)
	const visibleRows = processed.slice(
		safePage * pageSize,
		(safePage + 1) * pageSize,
	)

	const toggleSort = (key: string) => {
		setSort(prev => {
			if (!prev || prev.key !== key) return { key, direction: 'asc' }
			if (prev.direction === 'asc') return { key, direction: 'desc' }
			return null
		})
	}

	const showToolbar = Boolean(getSearchText) || Boolean(toolbar)

	let body: React.ReactNode
	if (error) {
		body = (
			<ErrorState
				title={labels.errorTitle}
				message={error}
				retryLabel={labels.retry}
				onRetry={onRetry}
			/>
		)
	} else if (loading) {
		body = (
			<div className='space-y-3 p-4' aria-busy='true'>
				{[0, 1, 2, 3].map(item => (
					<div
						key={item}
						className='h-10 animate-pulse rounded-lg bg-slate-100 dark:bg-navy-900'
					/>
				))}
			</div>
		)
	} else if (rows.length === 0) {
		body = (
			<EmptyState
				icon={emptyIcon}
				title={emptyTitle}
				description={emptyDescription}
				action={emptyAction}
			/>
		)
	} else if (processed.length === 0) {
		body = <EmptyState title={labels.noResults} />
	} else {
		body = (
			<div className='overflow-x-auto'>
				<table className='w-full min-w-[640px] text-left text-sm'>
					<thead className='bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-navy-900 dark:text-slate-400'>
						<tr>
							{columns.map(column => {
								const active = sort?.key === column.key
								return (
									<th
										key={column.key}
										scope='col'
										aria-sort={
											active
												? sort?.direction === 'asc'
													? 'ascending'
													: 'descending'
												: undefined
										}
										className={`px-4 py-3 ${column.className ?? ''}`}
									>
										{column.sortValue ? (
											<button
												type='button'
												onClick={() => toggleSort(column.key)}
												className='inline-flex items-center gap-1 uppercase tracking-wide transition-colors hover:text-navy-900 dark:hover:text-gold-300'
											>
												<span>{column.header}</span>
												{active &&
													(sort?.direction === 'asc' ? (
														<ArrowUp className='h-3 w-3' />
													) : (
														<ArrowDown className='h-3 w-3' />
													))}
											</button>
										) : (
											column.header
										)}
									</th>
								)
							})}
						</tr>
					</thead>
					<tbody className='divide-y divide-slate-200 dark:divide-navy-800'>
						{visibleRows.map(row => (
							<tr
								key={getRowId(row)}
								className='transition-colors hover:bg-slate-50/70 dark:hover:bg-navy-900/60'
							>
								{columns.map(column => (
									<td
										key={column.key}
										className={`px-4 py-3 align-middle text-slate-700 dark:text-slate-300 ${column.className ?? ''}`}
									>
										{column.cell(row)}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		)
	}

	const showFooter = !error && !loading && processed.length > 0

	return (
		<SurfaceCard className='overflow-hidden'>
			{showToolbar && (
				<div className='flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-navy-800'>
					{getSearchText ? (
						<div className='relative w-full sm:max-w-xs'>
							<Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400' />
							<input
								type='search'
								value={query}
								placeholder={searchPlaceholder}
								aria-label={searchPlaceholder}
								onChange={event => {
									setQuery(event.target.value)
									setPage(0)
								}}
								className='w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-navy-900 placeholder:text-slate-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20 dark:border-navy-800 dark:bg-navy-900 dark:text-slate-100 dark:placeholder:text-slate-500'
							/>
						</div>
					) : (
						<span />
					)}
					{toolbar && (
						<div className='flex shrink-0 items-center gap-2'>{toolbar}</div>
					)}
				</div>
			)}

			{body}

			{showFooter && (
				<div className='flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-xs text-slate-600 dark:border-navy-800 dark:text-slate-400'>
					<span>{labels.results(processed.length)}</span>
					{pageCount > 1 && (
						<div className='flex items-center gap-2'>
							<PlatformButton
								variant='secondary'
								size='sm'
								disabled={safePage === 0}
								onClick={() => setPage(safePage - 1)}
							>
								<ChevronLeft className='h-3.5 w-3.5' />
								<span className='hidden sm:inline'>{labels.previous}</span>
							</PlatformButton>
							<span className='tabular-nums'>
								{labels.page(safePage + 1, pageCount)}
							</span>
							<PlatformButton
								variant='secondary'
								size='sm'
								disabled={safePage >= pageCount - 1}
								onClick={() => setPage(safePage + 1)}
							>
								<span className='hidden sm:inline'>{labels.next}</span>
								<ChevronRight className='h-3.5 w-3.5' />
							</PlatformButton>
						</div>
					)}
				</div>
			)}
		</SurfaceCard>
	)
}
