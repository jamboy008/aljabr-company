import { apiClient } from './apiClient'
import { createDemoOrganizationApi } from './organizationDemoStore'
import type {
	Branch,
	BranchInput,
	CrudApi,
	Department,
	DepartmentInput,
	Member,
	MemberInviteInput,
	MemberUpdateInput,
	OrganizationApi,
	Role,
	RoleInput,
} from '../types/organization'

function createResource<T, C, U = C>(
	organizationId: string,
	resource: string,
	createSuffix = '',
): CrudApi<T, C, U> {
	const base = `/organizations/${encodeURIComponent(organizationId)}/${resource}`
	const options = { organizationId }
	const itemPath = (id: string) => `${base}/${encodeURIComponent(id)}`

	return {
		async list() {
			const response = await apiClient.requestJson<{ items: T[] }>(
				base,
				{ method: 'GET' },
				options,
			)
			return response.items
		},
		async create(input) {
			const response = await apiClient.requestJson<{ item: T }>(
				`${base}${createSuffix}`,
				{ method: 'POST', body: JSON.stringify(input) },
				options,
			)
			return response.item
		},
		async update(id, input) {
			const response = await apiClient.requestJson<{ item: T }>(
				itemPath(id),
				{ method: 'PATCH', body: JSON.stringify(input) },
				options,
			)
			return response.item
		},
		async remove(id) {
			await apiClient.requestJson<{ ok: boolean }>(
				itemPath(id),
				{ method: 'DELETE' },
				options,
			)
		},
	}
}

export function createOrganizationApi(
	organizationId: string,
	backendConfigured: boolean,
): OrganizationApi {
	if (!backendConfigured) {
		return createDemoOrganizationApi(organizationId)
	}
	return {
		branches: createResource<Branch, BranchInput>(organizationId, 'branches'),
		departments: createResource<Department, DepartmentInput>(
			organizationId,
			'departments',
		),
		members: createResource<Member, MemberInviteInput, MemberUpdateInput>(
			organizationId,
			'members',
			'/invite',
		),
		roles: createResource<Role, RoleInput>(organizationId, 'roles'),
	}
}
