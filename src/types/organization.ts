export const PERMISSION_GROUPS = [
	{
		id: 'organization',
		permissions: [
			'branches.manage',
			'departments.manage',
			'members.invite',
			'members.manage',
			'roles.manage',
		],
	},
	{
		id: 'ai',
		permissions: [
			'ai.chat.access',
			'ai.files.upload',
			'ai.tasks.view',
			'ai.tasks.decide',
		],
	},
] as const

export type PermissionGroupId = (typeof PERMISSION_GROUPS)[number]['id']
export type PermissionKey =
	(typeof PERMISSION_GROUPS)[number]['permissions'][number]

export const ALL_PERMISSIONS: PermissionKey[] = PERMISSION_GROUPS.flatMap(
	group => [...group.permissions],
)

export type BranchStatus = 'active' | 'inactive'
export type MemberStatus = 'active' | 'invited' | 'suspended'

export interface Branch {
	id: string
	name: string
	city: string
	address: string
	status: BranchStatus
}

export type BranchInput = Omit<Branch, 'id'>

export interface Department {
	id: string
	name: string
	branchId: string | null
	headName: string
}

export type DepartmentInput = Omit<Department, 'id'>

export interface Member {
	id: string
	fullName: string
	email: string
	roleId: string
	branchId: string | null
	departmentId: string | null
	status: MemberStatus
}

export interface MemberInviteInput {
	fullName: string
	email: string
	roleId: string
	branchId: string | null
	departmentId: string | null
}

export interface MemberUpdateInput {
	roleId: string
	branchId: string | null
	departmentId: string | null
	status: MemberStatus
}

export interface Role {
	id: string
	name: string
	description: string
	isSystem: boolean
	permissions: PermissionKey[]
}

export type RoleInput = Pick<Role, 'name' | 'description' | 'permissions'>

export interface CrudApi<T, C, U = C> {
	list: () => Promise<T[]>
	create: (input: C) => Promise<T>
	update: (id: string, input: U) => Promise<T>
	remove: (id: string) => Promise<void>
}

export interface OrganizationApi {
	branches: CrudApi<Branch, BranchInput>
	departments: CrudApi<Department, DepartmentInput>
	members: CrudApi<Member, MemberInviteInput, MemberUpdateInput>
	roles: CrudApi<Role, RoleInput>
}
