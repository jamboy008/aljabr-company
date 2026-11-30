import { useCallback, useEffect, useState } from 'react'

interface ResourceState<T> {
	items: T[]
	loading: boolean
	error: unknown
}

export interface ResourceList<T extends { id: string }> {
	items: T[]
	loading: boolean
	error: unknown
	reload: () => void
	upsert: (item: T) => void
	remove: (id: string) => void
}

export function useResourceList<T extends { id: string }>(
	loader: () => Promise<T[]>,
): ResourceList<T> {
	const [state, setState] = useState<ResourceState<T>>({
		items: [],
		loading: true,
		error: null,
	})
	const [version, setVersion] = useState(0)

	useEffect(() => {
		let cancelled = false
		loader()
			.then(items => {
				if (!cancelled) setState({ items, loading: false, error: null })
			})
			.catch((error: unknown) => {
				if (!cancelled) setState({ items: [], loading: false, error })
			})
		return () => {
			cancelled = true
		}
	}, [loader, version])

	const reload = useCallback(() => {
		setState(prev => ({ ...prev, loading: true, error: null }))
		setVersion(prev => prev + 1)
	}, [])

	const upsert = useCallback((item: T) => {
		setState(prev => {
			const exists = prev.items.some(current => current.id === item.id)
			return {
				...prev,
				items: exists
					? prev.items.map(current => (current.id === item.id ? item : current))
					: [item, ...prev.items],
			}
		})
	}, [])

	const remove = useCallback((id: string) => {
		setState(prev => ({
			...prev,
			items: prev.items.filter(current => current.id !== id),
		}))
	}, [])

	return {
		items: state.items,
		loading: state.loading,
		error: state.error,
		reload,
		upsert,
		remove,
	}
}
