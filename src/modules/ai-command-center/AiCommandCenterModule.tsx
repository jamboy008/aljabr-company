'use client'

import React, {
	useCallback,
	useEffect,
	useImperativeHandle,
	useState,
} from 'react'
import { AiServiceNotice } from '../../components/AiServiceNotice'
import { AiTasksPage } from '../../components/AiTasksPage'
import { CommandCenterPage } from '../../components/CommandCenterPage'
import { TRANSLATIONS } from '../../i18n/translations'
import { apiClient } from '../../lib/apiClient'
import {
	loadTenantChats,
	purgeLegacyUnsafeStorage,
	saveTenantChats,
} from '../../lib/tenantStorage'
import type {
	AiTask,
	ChatMessage,
	ChatSession,
	Locale,
	Organization,
	PlatformSession,
} from '../../types/api'

export type AiModuleRoute = 'command-center' | 'tasks'

export interface AiCommandCenterModuleHandle {
	createNewChat: () => void
}

export interface AiCommandCenterModuleProps {
	session: PlatformSession
	route: AiModuleRoute
	activeOrganization: Organization | null
	locale: Locale
	onNavigate: (route: AiModuleRoute) => void
	onRetryAvailability?: () => void
	actionsRef?: React.Ref<AiCommandCenterModuleHandle>
}

interface AiWorkspaceProps {
	session: PlatformSession
	route: AiModuleRoute
	organization: Organization
	locale: Locale
	onNavigate: (route: AiModuleRoute) => void
	actionsRef?: React.Ref<AiCommandCenterModuleHandle>
}

const AiWorkspace: React.FC<AiWorkspaceProps> = ({
	session,
	route,
	organization,
	locale,
	onNavigate,
	actionsRef,
}) => {
	const userId = session.user?.id ?? ''
	const orgId = organization.id
	const t = TRANSLATIONS[locale]
	const canViewTasks = session.permissions.canViewTasks

	const [chats, setChats] = useState<ChatSession[]>(() => {
		purgeLegacyUnsafeStorage()
		return loadTenantChats(orgId, userId) ?? []
	})
	const [activeChatId, setActiveChatId] = useState<string | null>(null)

	const [tasks, setTasks] = useState<AiTask[]>([])
	const [tasksLoading, setTasksLoading] = useState(true)
	const [tasksError, setTasksError] = useState<string | null>(null)
	const [tasksReloadKey, setTasksReloadKey] = useState(0)

	useEffect(() => {
		let cancelled = false

		apiClient
			.listChats(orgId, { organizationId: orgId })
			.then(res => {
				if (cancelled) return
				const cached = loadTenantChats(orgId, userId) ?? []
				const resolved = res.chats.length > 0 ? res.chats : cached
				setChats(resolved)
				setActiveChatId(prev =>
					prev && resolved.some(c => c.id === prev)
						? prev
						: (resolved[0]?.id ?? null),
				)
				saveTenantChats(orgId, userId, resolved)
			})
			.catch(() => {
				if (cancelled) return
				const cached = loadTenantChats(orgId, userId) ?? []
				setChats(cached)
				setActiveChatId(cached[0]?.id ?? null)
			})

		return () => {
			cancelled = true
		}
	}, [orgId, userId])

	useEffect(() => {
		if (route !== 'tasks' || !canViewTasks) return

		let cancelled = false

		apiClient
			.listTasks(orgId, { organizationId: orgId })
			.then(res => {
				if (cancelled) return
				setTasks(res.tasks)
				setTasksError(null)
				setTasksLoading(false)
			})
			.catch(err => {
				if (cancelled) return
				setTasks([])
				setTasksError(
					err instanceof Error ? err.message : 'Failed to load AI tasks.',
				)
				setTasksLoading(false)
			})

		return () => {
			cancelled = true
		}
	}, [route, canViewTasks, orgId, tasksReloadKey])

	const retryTasks = useCallback(() => {
		setTasksLoading(true)
		setTasksError(null)
		setTasksReloadKey(prev => prev + 1)
	}, [])

	const handleCreateChat = useCallback((): string => {
		const now = new Date().toISOString()
		const newId =
			typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
				? `chat_${crypto.randomUUID()}`
				: `chat_${Math.random().toString(36).slice(2, 10)}`

		const newChat: ChatSession = {
			id: newId,
			organizationId: orgId,
			userId,
			title: t.chat.newChat,
			createdAt: now,
			updatedAt: now,
			messages: [],
		}

		setChats(prev => {
			const next = [newChat, ...prev]
			saveTenantChats(orgId, userId, next)
			return next
		})
		setActiveChatId(newId)
		onNavigate('command-center')

		void apiClient
			.createChat(
				{ id: newId, organizationId: orgId, title: t.chat.newChat },
				{ organizationId: orgId },
			)
			.then(res => {
				setChats(prev => {
					const next = prev.map(c => (c.id === newId ? res.chat : c))
					saveTenantChats(orgId, userId, next)
					return next
				})
				setActiveChatId(prevId => (prevId === newId ? res.chat.id : prevId))
			})
			.catch(() => {})

		return newId
	}, [orgId, userId, onNavigate, t.chat.newChat])

	useImperativeHandle(
		actionsRef,
		() => ({
			createNewChat: () => {
				handleCreateChat()
			},
		}),
		[handleCreateChat],
	)

	const handleRenameChat = useCallback(
		(chatId: string, title: string) => {
			setChats(prev => {
				const next = prev.map(c =>
					c.id === chatId
						? { ...c, title, updatedAt: new Date().toISOString() }
						: c,
				)
				saveTenantChats(orgId, userId, next)
				return next
			})
			void apiClient
				.renameChat(chatId, orgId, { title }, { organizationId: orgId })
				.catch(() => {})
		},
		[orgId, userId],
	)

	const handleDeleteChat = useCallback(
		(chatId: string) => {
			const next = chats.filter(c => c.id !== chatId)
			setChats(next)
			saveTenantChats(orgId, userId, next)
			if (activeChatId === chatId) {
				setActiveChatId(next[0]?.id ?? null)
			}
			void apiClient
				.deleteChat(chatId, orgId, { organizationId: orgId })
				.catch(() => {})
		},
		[chats, activeChatId, orgId, userId],
	)

	const handleUpdateChatMessages = useCallback(
		(
			chatId: string,
			updater: (prev: ChatMessage[]) => ChatMessage[],
			autoTitle?: string,
		) => {
			setChats(prev => {
				const next = prev.map(chat => {
					if (chat.id !== chatId) return chat
					return {
						...chat,
						title: autoTitle ?? chat.title,
						updatedAt: new Date().toISOString(),
						messages: updater(chat.messages),
					}
				})
				saveTenantChats(orgId, userId, next)
				return next
			})
		},
		[orgId, userId],
	)

	const handleTaskDecision = useCallback(
		async (taskId: string, decision: 'approve' | 'reject', note?: string) => {
			const res = await apiClient.submitTaskDecision(
				taskId,
				{ decision, note },
				{ organizationId: orgId },
			)
			setTasks(prev => prev.map(task => (task.id === taskId ? res.task : task)))
		},
		[orgId],
	)

	if (route === 'tasks') {
		return (
			<AiTasksPage
				tasks={tasks}
				isLoading={tasksLoading}
				loadError={tasksError}
				canDecideTasks={session.permissions.canDecideTasks}
				onRetryLoad={retryTasks}
				onTaskDecision={handleTaskDecision}
				t={t}
			/>
		)
	}

	return (
		<CommandCenterPage
			chats={chats}
			activeChatId={activeChatId}
			organizationId={orgId}
			locale={locale}
			apiMode={session.apiMode}
			canUploadFiles={session.permissions.canUploadFiles}
			t={t}
			onSelectChat={setActiveChatId}
			onCreateChat={handleCreateChat}
			onRenameChat={handleRenameChat}
			onDeleteChat={handleDeleteChat}
			onUpdateChatMessages={handleUpdateChatMessages}
		/>
	)
}

export const AiCommandCenterModule: React.FC<AiCommandCenterModuleProps> = ({
	session,
	route,
	activeOrganization,
	locale,
	onNavigate,
	onRetryAvailability,
	actionsRef,
}) => {
	if (!session.authenticated || !session.user) {
		return null
	}

	const hasAccess =
		route === 'tasks'
			? session.permissions.canViewTasks
			: session.permissions.canAccessCommandCenter

	if (!hasAccess) {
		return <AiServiceNotice kind='no-access' locale={locale} />
	}

	if (!session.backendConfigured || session.apiMode === 'unconnected') {
		return (
			<AiServiceNotice
				kind='unavailable'
				locale={locale}
				onRetry={onRetryAvailability}
			/>
		)
	}

	if (!activeOrganization) {
		return <AiServiceNotice kind='no-organization' locale={locale} />
	}

	return (
		<AiWorkspace
			key={`${session.user.id}:${activeOrganization.id}`}
			session={session}
			route={route}
			organization={activeOrganization}
			locale={locale}
			onNavigate={onNavigate}
			actionsRef={actionsRef}
		/>
	)
}
