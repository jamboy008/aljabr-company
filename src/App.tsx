'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ExternalLink, Lock } from 'lucide-react'
import { PlatformShell } from './components/PlatformShell'
import { TRANSLATIONS } from './i18n/translations'
import { apiClient } from './lib/apiClient'
import { clearAllSensitiveLocalData } from './lib/tenantStorage'
import {
	AiCommandCenterModule,
	type AiCommandCenterModuleHandle,
	type AiModuleRoute,
} from './modules/ai-command-center'
import type {
	Frontend1HostBridge,
	Locale,
	PlatformSession,
	ThemeMode,
} from './types/api'

declare global {
	interface Window {
		__ALJABR_FRONTEND_1_BRIDGE__?: Frontend1HostBridge
	}
}

const THEME_STORAGE_KEY = 'aljabr_theme_v1'
const LOCALE_STORAGE_KEY = 'aljabr_locale_v1'

function readInitialTheme(): ThemeMode {
	if (typeof window === 'undefined') return 'light'
	try {
		const saved = localStorage.getItem(THEME_STORAGE_KEY)
		if (saved === 'dark' || saved === 'light') return saved
	} catch {
		return 'light'
	}
	return 'light'
}

function readInitialLocale(): Locale {
	if (typeof window === 'undefined') return 'uz'
	try {
		const saved = localStorage.getItem(LOCALE_STORAGE_KEY)
		if (saved === 'uz' || saved === 'en' || saved === 'ru') return saved
	} catch {
		return 'uz'
	}
	return 'uz'
}

const UNCONNECTED_SESSION: PlatformSession = {
	authenticated: false,
	backendConfigured: false,
	user: null,
	organizations: [],
	activeOrganizationId: '',
	permissions: {
		canAccessCommandCenter: false,
		canUploadFiles: false,
		canViewTasks: false,
		canDecideTasks: false,
	},
	apiMode: 'unconnected',
	authProvider: 'frontend-1-sso',
	frontend1LoginUrl: '/',
}

export interface AppProps {
	hostBridge?: Frontend1HostBridge
	route?: AiModuleRoute
}

export default function App({ hostBridge, route: routeProp }: AppProps = {}) {
	const bridge =
		hostBridge ??
		(typeof window !== 'undefined'
			? window.__ALJABR_FRONTEND_1_BRIDGE__
			: undefined)

	const hasBridgeSession = Boolean(bridge?.session)
	const themeControlled = bridge?.theme !== undefined
	const localeControlled = bridge?.locale !== undefined

	const [localTheme, setLocalTheme] = useState<ThemeMode>(readInitialTheme)
	const [localLocale, setLocalLocale] = useState<Locale>(readInitialLocale)
	const [localRoute, setLocalRoute] = useState<AiModuleRoute>('command-center')
	const [fetchedSession, setFetchedSession] =
		useState<PlatformSession>(UNCONNECTED_SESSION)
	const [sessionLoading, setSessionLoading] =
		useState<boolean>(!hasBridgeSession)
	const [sessionReloadKey, setSessionReloadKey] = useState(0)
	const [localOrgId, setLocalOrgId] = useState<string>('')
	const moduleRef = useRef<AiCommandCenterModuleHandle | null>(null)

	const theme: ThemeMode = bridge?.theme ?? localTheme
	const locale: Locale = bridge?.locale ?? localLocale
	const session: PlatformSession = bridge?.session ?? fetchedSession
	const activeOrgId = bridge?.session
		? bridge.session.activeOrganizationId
		: localOrgId
	const route: AiModuleRoute = routeProp ?? localRoute

	const t = TRANSLATIONS[locale]

	useEffect(() => {
		if (bridge?.accessToken !== undefined) {
			apiClient.setAccessToken(bridge.accessToken)
		}
	}, [bridge?.accessToken])

	useEffect(() => {
		document.documentElement.classList.toggle('dark', theme === 'dark')
		if (themeControlled) return
		try {
			localStorage.setItem(THEME_STORAGE_KEY, theme)
		} catch {
			return
		}
	}, [theme, themeControlled])

	useEffect(() => {
		document.documentElement.lang = locale
		if (localeControlled) return
		try {
			localStorage.setItem(LOCALE_STORAGE_KEY, locale)
		} catch {
			return
		}
	}, [locale, localeControlled])

	useEffect(() => {
		if (hasBridgeSession) return

		let cancelled = false
		apiClient
			.getSession()
			.then(serverSession => {
				if (cancelled) return
				setFetchedSession(serverSession)
				setLocalOrgId(prev =>
					serverSession.organizations.some(o => o.id === prev)
						? prev
						: serverSession.activeOrganizationId ||
							serverSession.organizations[0]?.id ||
							'',
				)
			})
			.catch(() => {
				if (cancelled) return
				setFetchedSession(UNCONNECTED_SESSION)
				setLocalOrgId('')
			})
			.finally(() => {
				if (!cancelled) {
					setSessionLoading(false)
				}
			})

		return () => {
			cancelled = true
		}
	}, [hasBridgeSession, sessionReloadKey])

	const retrySession = useCallback(() => {
		setSessionLoading(true)
		setSessionReloadKey(prev => prev + 1)
	}, [])

	const navigate = useCallback(
		(next: AiModuleRoute) => {
			setLocalRoute(next)
			bridge?.onNavigate?.(next)
		},
		[bridge],
	)

	const handleSignOut = async () => {
		clearAllSensitiveLocalData()
		apiClient.setAccessToken(null)
		try {
			await apiClient.signOut()
		} catch {
			setLocalOrgId('')
		}
		if (bridge?.onSignOut) {
			await bridge.onSignOut()
		}
		setFetchedSession(prev => ({
			...UNCONNECTED_SESSION,
			backendConfigured: prev.backendConfigured,
			apiMode: prev.apiMode,
			frontend1LoginUrl: prev.frontend1LoginUrl,
		}))
		setLocalOrgId('')
	}

	const activeOrganization = useMemo(() => {
		if (session.organizations.length === 0) return null
		return (
			session.organizations.find(o => o.id === activeOrgId) ??
			session.organizations[0]
		)
	}, [session.organizations, activeOrgId])

	if (sessionLoading) {
		return (
			<div className='flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-navy-900'>
				<div className='h-8 w-8 animate-spin rounded-full border-2 border-navy-900 border-t-gold-500 dark:border-gold-400 dark:border-t-transparent' />
			</div>
		)
	}

	if (!session.authenticated || !session.user) {
		const loginUrl = session.frontend1LoginUrl ?? '/'
		return (
			<div className='flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900 dark:bg-navy-900 dark:text-slate-100'>
				<div className='w-full max-w-md space-y-4 rounded-xl border border-slate-200 bg-white p-6 text-center shadow-xs dark:border-navy-800 dark:bg-navy-950'>
					<div className='mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-navy-50 text-navy-900 ring-1 ring-gold-500/30 dark:bg-navy-900 dark:text-gold-400'>
						<Lock className='h-5 w-5' />
					</div>
					<h1 className='font-display text-lg font-bold text-navy-900 dark:text-white'>
						{t.header.sessionRequiredTitle}
					</h1>
					<p className='text-sm text-slate-600 dark:text-slate-400'>
						{t.header.signedOutNotice}
					</p>
					{bridge?.onRequestAuth ? (
						<button
							type='button'
							onClick={bridge.onRequestAuth}
							className='inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gold-500/40 bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 dark:border-gold-400/50 dark:bg-gold-500 dark:text-navy-950 dark:hover:bg-gold-400'
						>
							<ExternalLink className='h-4 w-4' />
							<span>{t.header.signInViaFrontend1}</span>
						</button>
					) : (
						<a
							href={loginUrl}
							className='inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gold-500/40 bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 dark:border-gold-400/50 dark:bg-gold-500 dark:text-navy-950 dark:hover:bg-gold-400'
						>
							<ExternalLink className='h-4 w-4' />
							<span>{t.header.signInViaFrontend1}</span>
						</a>
					)}
				</div>
			</div>
		)
	}

	const moduleNode = (
		<AiCommandCenterModule
			actionsRef={moduleRef}
			session={session}
			route={route}
			activeOrganization={activeOrganization}
			locale={locale}
			onNavigate={navigate}
			onRetryAvailability={hasBridgeSession ? undefined : retrySession}
		/>
	)

	if (bridge) {
		return moduleNode
	}

	return (
		<PlatformShell
			activeRoute={route}
			onNavigate={navigate}
			onNewChat={() => {
				setLocalRoute('command-center')
				moduleRef.current?.createNewChat()
			}}
			user={session.user}
			organizations={session.organizations}
			activeOrganizationId={activeOrganization?.id ?? ''}
			onChangeOrganization={setLocalOrgId}
			apiMode={session.apiMode}
			locale={locale}
			onChangeLocale={setLocalLocale}
			theme={theme}
			onToggleTheme={() =>
				setLocalTheme(prev => (prev === 'dark' ? 'light' : 'dark'))
			}
			onSignOut={() => void handleSignOut()}
			t={t}
		>
			{moduleNode}
		</PlatformShell>
	)
}
