import { ApiClientError } from './apiClient'
import {
	ALL_PERMISSIONS,
	type Branch,
	type BranchInput,
	type CrudApi,
	type Department,
	type DepartmentInput,
	type Member,
	type MemberInviteInput,
	type MemberUpdateInput,
	type OrganizationApi,
	type Role,
	type RoleInput,
} from '../types/organization'

interface DemoState {
	branches: Branch[]
	departments: Department[]
	members: Member[]
	roles: Role[]
}

interface DemoResourceConfig<T extends { id: string }, C, U> {
	prefix: string
	read: () => T[]
	write: (items: T[]) => void
	build: (id: string, input: C) => T
	merge: (current: T, input: U) => T
	guardCreate?: (input: C) => void
	guardUpdate?: (current: T) => void
	guardRemove?: (current: T) => void
	afterRemove?: (removed: T) => void
}

const stores = new Map<string, DemoState>()

function createSystemRoles(): Role[] {
	return [
		{
			id: 'role_admin',
			name: 'Administrator',
			description: 'Barcha imkoniyatlarga to‘liq kirish.',
			isSystem: true,
			permissions: [...ALL_PERMISSIONS],
		},
		{
			id: 'role_manager',
			name: 'Manager',
			description: 'Jamoa va AI vazifalarini boshqaradi.',
			isSystem: true,
			permissions: [
				'departments.manage',
				'members.invite',
				'members.manage',
				'ai.chat.access',
				'ai.files.upload',
				'ai.tasks.view',
				'ai.tasks.decide',
			],
		},
		{
			id: 'role_operator',
			name: 'Operator',
			description: 'Command Center bilan kundalik ish.',
			isSystem: true,
			permissions: ['ai.chat.access', 'ai.files.upload', 'ai.tasks.view'],
		},
	]
}

function getState(organizationId: string): DemoState {
	let state = stores.get(organizationId)
	if (!state) {
		state = {
			branches: [],
			departments: [],
			members: [],
			roles: createSystemRoles(),
		}
		stores.set(organizationId, state)
	}
	return state
}

function createId(prefix: string): string {
	return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

function wait(): Promise<void> {
	return new Promise(resolve => setTimeout(resolve, 180))
}

function notFound(): ApiClientError {
	return new ApiClientError('Not found', 404, 'NOT_FOUND')
}

function createDemoResource<T extends { id: string }, C, U>(
	config: DemoResourceConfig<T, C, U>,
): CrudApi<T, C, U> {
	const findOrThrow = (id: string): T => {
		const found = config.read().find(item => item.id === id)
		if (!found) throw notFound()
		return found
	}

	return {
		async list() {
			await wait()
			return [...config.read()]
		},
		async create(input) {
			await wait()
			config.guardCreate?.(input)
			const item = config.build(createId(config.prefix), input)
			config.write([item, ...config.read()])
			return item
		},
		async update(id, input) {
			await wait()
			const current = findOrThrow(id)
			config.guardUpdate?.(current)
			const next = config.merge(current, input)
			config.write(config.read().map(item => (item.id === id ? next : item)))
			return next
		},
		async remove(id) {
			await wait()
			const current = findOrThrow(id)
			config.guardRemove?.(current)
			config.write(config.read().filter(item => item.id !== id))
			config.afterRemove?.(current)
		},
	}
}

export function createDemoOrganizationApi(
	organizationId: string,
): OrganizationApi {
	const state = getState(organizationId)

	return {
		branches: createDemoResource<Branch, BranchInput, BranchInput>({
			prefix: 'branch',
			read: () => state.branches,
			write: items => {
				state.branches = items
			},
			build: (id, input) => ({ id, ...input }),
			merge: (current, input) => ({ ...current, ...input }),
			afterRemove: removed => {
				state.departments = state.departments.map(department =>
					department.branchId === removed.id
						? { ...department, branchId: null }
						: department,
				)
				state.members = state.members.map(member =>
					member.branchId === removed.id
						? { ...member, branchId: null }
						: member,
				)
			},
		}),
		departments: createDemoResource<
			Department,
			DepartmentInput,
			DepartmentInput
		>({
			prefix: 'dept',
			read: () => state.departments,
			write: items => {
				state.departments = items
			},
			build: (id, input) => ({ id, ...input }),
			merge: (current, input) => ({ ...current, ...input }),
			afterRemove: removed => {
				state.members = state.members.map(member =>
					member.departmentId === removed.id
						? { ...member, departmentId: null }
						: member,
				)
			},
		}),
		members: createDemoResource<Member, MemberInviteInput, MemberUpdateInput>({
			prefix: 'member',
			read: () => state.members,
			write: items => {
				state.members = items
			},
			build: (id, input) => ({ id, ...input, status: 'invited' }),
			merge: (current, input) => ({ ...current, ...input }),
			guardCreate: input => {
				const email = input.email.trim().toLowerCase()
				if (
					state.members.some(member => member.email.toLowerCase() === email)
				) {
					throw new ApiClientError('Duplicate email', 409, 'DUPLICATE_EMAIL')
				}
			},
		}),
		roles: createDemoResource<Role, RoleInput, RoleInput>({
			prefix: 'role',
			read: () => state.roles,
			write: items => {
				state.roles = items
			},
			build: (id, input) => ({ id, isSystem: false, ...input }),
			merge: (current, input) => ({ ...current, ...input }),
			guardUpdate: current => {
				if (current.isSystem) {
					throw new ApiClientError('System role', 403, 'SYSTEM_ROLE_LOCKED')
				}
			},
			guardRemove: current => {
				if (current.isSystem) {
					throw new ApiClientError('System role', 403, 'SYSTEM_ROLE_LOCKED')
				}
				if (state.members.some(member => member.roleId === current.id)) {
					throw new ApiClientError('Role in use', 409, 'ROLE_IN_USE')
				}
			},
		}),
	}
}
