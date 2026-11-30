import { ApiClientError } from './apiClient'
import type { OrganizationTranslations } from '../i18n/organizationTranslations'

export function describeApiError(
	error: unknown,
	t: OrganizationTranslations,
): string {
	if (!(error instanceof ApiClientError)) return t.errors.generic

	const byCode: Record<string, string> = {
		BACKEND_NOT_CONNECTED: t.errors.backendNotConnected,
		ROLE_IN_USE: t.errors.roleInUse,
		DUPLICATE_EMAIL: t.errors.duplicateEmail,
		SYSTEM_ROLE_LOCKED: t.errors.systemRoleLocked,
		NETWORK_ERROR: t.errors.network,
		TIMEOUT: t.errors.network,
	}

	if (byCode[error.code]) return byCode[error.code]
	if (error.status === 403) return t.errors.forbidden
	return error.message || t.errors.generic
}
