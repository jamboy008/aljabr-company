import type { DataTableLabels } from '../components/ui/DataTable'
import type { Locale } from '../types/api'
import type { PermissionGroupId, PermissionKey } from '../types/organization'

interface EntityStrings {
	add: string
	createTitle: string
	editTitle: string
	emptyTitle: string
	emptyDescription: string
	searchPlaceholder: string
}

export interface OrganizationTranslations {
	navLabel: string
	title: string
	subtitle: string
	demoNotice: string
	noOrganization: string
	tabs: {
		branches: string
		departments: string
		members: string
		roles: string
	}
	common: {
		edit: string
		delete: string
		cancel: string
		save: string
		close: string
		actions: string
		none: string
		deleteTitle: string
		deleteMessage: (name: string) => string
	}
	fields: {
		name: string
		city: string
		address: string
		status: string
		branch: string
		department: string
		head: string
		membersCount: string
		fullName: string
		email: string
		role: string
		description: string
	}
	status: {
		active: string
		inactive: string
		invited: string
		suspended: string
	}
	branches: EntityStrings
	departments: EntityStrings
	members: EntityStrings & { inviteHint: string; inviteSubmit: string }
	roles: {
		add: string
		createTitle: string
		emptyTitle: string
		systemBadge: string
		systemHint: string
		permissionsTitle: string
		selectAll: string
		clearAll: string
		saveChanges: string
		discard: string
		unsaved: string
		saved: string
		permissionsCount: (selected: number, total: number) => string
	}
	groups: Record<PermissionGroupId, string>
	permissions: Record<PermissionKey, string>
	validation: { required: string; emailInvalid: string }
	errors: {
		backendNotConnected: string
		roleInUse: string
		duplicateEmail: string
		systemRoleLocked: string
		forbidden: string
		network: string
		generic: string
		loadTitle: string
	}
	table: DataTableLabels
}

export const ORGANIZATION_TRANSLATIONS: Record<
	Locale,
	OrganizationTranslations
> = {
	uz: {
		navLabel: 'Tashkilot',
		title: 'Tashkilot boshqaruvi',
		subtitle:
			'Filiallar, bo‘limlar, xodimlar va rollarni bir joydan boshqaring.',
		demoNotice:
			'Demo rejim: Business Backend ulanmagan, ma’lumotlar faqat shu sessiya xotirasida saqlanadi.',
		noOrganization: 'Faol tashkilot tanlanmagan.',
		tabs: {
			branches: 'Filiallar',
			departments: 'Bo‘limlar',
			members: 'Xodimlar',
			roles: 'Rollar',
		},
		common: {
			edit: 'Tahrirlash',
			delete: 'O‘chirish',
			cancel: 'Bekor qilish',
			save: 'Saqlash',
			close: 'Yopish',
			actions: 'Amallar',
			none: '—',
			deleteTitle: 'O‘chirishni tasdiqlang',
			deleteMessage: name =>
				`«${name}» o‘chirilsinmi? Bu amalni qaytarib bo‘lmaydi.`,
		},
		fields: {
			name: 'Nomi',
			city: 'Shahar',
			address: 'Manzil',
			status: 'Holati',
			branch: 'Filial',
			department: 'Bo‘lim',
			head: 'Bo‘lim boshlig‘i',
			membersCount: 'Xodimlar',
			fullName: 'To‘liq ism',
			email: 'Email',
			role: 'Rol',
			description: 'Tavsif',
		},
		status: {
			active: 'Faol',
			inactive: 'Nofaol',
			invited: 'Taklif qilingan',
			suspended: 'To‘xtatilgan',
		},
		branches: {
			add: 'Filial qo‘shish',
			createTitle: 'Yangi filial',
			editTitle: 'Filialni tahrirlash',
			emptyTitle: 'Filiallar hali yo‘q',
			emptyDescription:
				'Birinchi filialni qo‘shib, tashkilot tuzilmasini shakllantiring.',
			searchPlaceholder: 'Nomi yoki shahar bo‘yicha qidirish',
		},
		departments: {
			add: 'Bo‘lim qo‘shish',
			createTitle: 'Yangi bo‘lim',
			editTitle: 'Bo‘limni tahrirlash',
			emptyTitle: 'Bo‘limlar hali yo‘q',
			emptyDescription:
				'Bo‘limlar xodimlarni tuzilma bo‘yicha guruhlashga yordam beradi.',
			searchPlaceholder: 'Bo‘lim yoki boshliq bo‘yicha qidirish',
		},
		members: {
			add: 'Xodim taklif qilish',
			createTitle: 'Xodimni taklif qilish',
			editTitle: 'Xodimni tahrirlash',
			emptyTitle: 'Xodimlar hali yo‘q',
			emptyDescription:
				'Email orqali xodim taklif qiling va unga rol biriktiring.',
			searchPlaceholder: 'Ism yoki email bo‘yicha qidirish',
			inviteHint: 'Taklif havolasi xodimning emailiga yuboriladi.',
			inviteSubmit: 'Taklif yuborish',
		},
		roles: {
			add: 'Rol qo‘shish',
			createTitle: 'Yangi rol',
			emptyTitle: 'Rollar topilmadi',
			systemBadge: 'Tizim roli',
			systemHint: 'Tizim rollarini o‘zgartirib yoki o‘chirib bo‘lmaydi.',
			permissionsTitle: 'Ruxsatlar',
			selectAll: 'Hammasini tanlash',
			clearAll: 'Tozalash',
			saveChanges: 'O‘zgarishlarni saqlash',
			discard: 'Bekor qilish',
			unsaved: 'Saqlanmagan o‘zgarishlar bor',
			saved: 'Saqlandi',
			permissionsCount: (selected, total) => `${selected} / ${total} ruxsat`,
		},
		groups: { organization: 'Tashkilot', ai: 'AI Command Center' },
		permissions: {
			'branches.manage': 'Filiallarni boshqarish',
			'departments.manage': 'Bo‘limlarni boshqarish',
			'members.invite': 'Xodim taklif qilish',
			'members.manage': 'Xodimlarni boshqarish',
			'roles.manage': 'Rol va ruxsatlarni boshqarish',
			'ai.chat.access': 'Command Center’dan foydalanish',
			'ai.files.upload': 'Fayl yuklash',
			'ai.tasks.view': 'AI vazifalarni ko‘rish',
			'ai.tasks.decide': 'AI vazifalarni tasdiqlash',
		},
		validation: {
			required: 'Majburiy maydon',
			emailInvalid: 'Email manzili noto‘g‘ri',
		},
		errors: {
			backendNotConnected: 'Business Backend hali ulanmagan.',
			roleInUse:
				'Bu rol xodimlarga biriktirilgan. Avval ularning rolini almashtiring.',
			duplicateEmail: 'Bu email bilan xodim allaqachon mavjud.',
			systemRoleLocked: 'Tizim rolini o‘zgartirib yoki o‘chirib bo‘lmaydi.',
			forbidden: 'Bu amal uchun ruxsatingiz yo‘q.',
			network: 'Serverga ulanib bo‘lmadi. Qayta urinib ko‘ring.',
			generic: 'Xatolik yuz berdi. Qayta urinib ko‘ring.',
			loadTitle: 'Ma’lumotlarni yuklab bo‘lmadi',
		},
		table: {
			previous: 'Oldingi',
			next: 'Keyingi',
			page: (page, total) => `${page} / ${total}`,
			results: count => `${count} ta natija`,
			noResults: 'Qidiruv bo‘yicha hech narsa topilmadi.',
			retry: 'Qayta urinish',
			errorTitle: 'Ma’lumotlarni yuklab bo‘lmadi',
		},
	},
	en: {
		navLabel: 'Organization',
		title: 'Organization management',
		subtitle: 'Manage branches, departments, members and roles in one place.',
		demoNotice:
			'Demo mode: the Business Backend is not connected, data is kept in memory for this session only.',
		noOrganization: 'No active organization selected.',
		tabs: {
			branches: 'Branches',
			departments: 'Departments',
			members: 'Members',
			roles: 'Roles',
		},
		common: {
			edit: 'Edit',
			delete: 'Delete',
			cancel: 'Cancel',
			save: 'Save',
			close: 'Close',
			actions: 'Actions',
			none: '—',
			deleteTitle: 'Confirm deletion',
			deleteMessage: name => `Delete “${name}”? This action cannot be undone.`,
		},
		fields: {
			name: 'Name',
			city: 'City',
			address: 'Address',
			status: 'Status',
			branch: 'Branch',
			department: 'Department',
			head: 'Department head',
			membersCount: 'Members',
			fullName: 'Full name',
			email: 'Email',
			role: 'Role',
			description: 'Description',
		},
		status: {
			active: 'Active',
			inactive: 'Inactive',
			invited: 'Invited',
			suspended: 'Suspended',
		},
		branches: {
			add: 'Add branch',
			createTitle: 'New branch',
			editTitle: 'Edit branch',
			emptyTitle: 'No branches yet',
			emptyDescription:
				'Add your first branch to start shaping the organization structure.',
			searchPlaceholder: 'Search by name or city',
		},
		departments: {
			add: 'Add department',
			createTitle: 'New department',
			editTitle: 'Edit department',
			emptyTitle: 'No departments yet',
			emptyDescription: 'Departments help you group members by structure.',
			searchPlaceholder: 'Search by department or head',
		},
		members: {
			add: 'Invite member',
			createTitle: 'Invite a member',
			editTitle: 'Edit member',
			emptyTitle: 'No members yet',
			emptyDescription: 'Invite a member by email and assign a role.',
			searchPlaceholder: 'Search by name or email',
			inviteHint: 'An invitation link will be sent to the member’s email.',
			inviteSubmit: 'Send invitation',
		},
		roles: {
			add: 'Add role',
			createTitle: 'New role',
			emptyTitle: 'No roles found',
			systemBadge: 'System role',
			systemHint: 'System roles cannot be edited or deleted.',
			permissionsTitle: 'Permissions',
			selectAll: 'Select all',
			clearAll: 'Clear',
			saveChanges: 'Save changes',
			discard: 'Discard',
			unsaved: 'You have unsaved changes',
			saved: 'Saved',
			permissionsCount: (selected, total) =>
				`${selected} / ${total} permissions`,
		},
		groups: { organization: 'Organization', ai: 'AI Command Center' },
		permissions: {
			'branches.manage': 'Manage branches',
			'departments.manage': 'Manage departments',
			'members.invite': 'Invite members',
			'members.manage': 'Manage members',
			'roles.manage': 'Manage roles and permissions',
			'ai.chat.access': 'Use Command Center',
			'ai.files.upload': 'Upload files',
			'ai.tasks.view': 'View AI tasks',
			'ai.tasks.decide': 'Approve AI tasks',
		},
		validation: {
			required: 'This field is required',
			emailInvalid: 'Enter a valid email address',
		},
		errors: {
			backendNotConnected: 'The Business Backend is not connected yet.',
			roleInUse: 'This role is assigned to members. Change their role first.',
			duplicateEmail: 'A member with this email already exists.',
			systemRoleLocked: 'System roles cannot be edited or deleted.',
			forbidden: 'You do not have permission for this action.',
			network: 'Could not reach the server. Please try again.',
			generic: 'Something went wrong. Please try again.',
			loadTitle: 'Could not load data',
		},
		table: {
			previous: 'Previous',
			next: 'Next',
			page: (page, total) => `${page} / ${total}`,
			results: count => `${count} results`,
			noResults: 'Nothing matches your search.',
			retry: 'Try again',
			errorTitle: 'Could not load data',
		},
	},
	ru: {
		navLabel: 'Организация',
		title: 'Управление организацией',
		subtitle: 'Филиалы, отделы, сотрудники и роли — в одном месте.',
		demoNotice:
			'Демо-режим: Business Backend не подключён, данные хранятся в памяти только в рамках этой сессии.',
		noOrganization: 'Активная организация не выбрана.',
		tabs: {
			branches: 'Филиалы',
			departments: 'Отделы',
			members: 'Сотрудники',
			roles: 'Роли',
		},
		common: {
			edit: 'Изменить',
			delete: 'Удалить',
			cancel: 'Отмена',
			save: 'Сохранить',
			close: 'Закрыть',
			actions: 'Действия',
			none: '—',
			deleteTitle: 'Подтвердите удаление',
			deleteMessage: name => `Удалить «${name}»? Это действие нельзя отменить.`,
		},
		fields: {
			name: 'Название',
			city: 'Город',
			address: 'Адрес',
			status: 'Статус',
			branch: 'Филиал',
			department: 'Отдел',
			head: 'Руководитель отдела',
			membersCount: 'Сотрудники',
			fullName: 'Полное имя',
			email: 'Email',
			role: 'Роль',
			description: 'Описание',
		},
		status: {
			active: 'Активен',
			inactive: 'Неактивен',
			invited: 'Приглашён',
			suspended: 'Приостановлен',
		},
		branches: {
			add: 'Добавить филиал',
			createTitle: 'Новый филиал',
			editTitle: 'Изменить филиал',
			emptyTitle: 'Филиалов пока нет',
			emptyDescription:
				'Добавьте первый филиал, чтобы сформировать структуру организации.',
			searchPlaceholder: 'Поиск по названию или городу',
		},
		departments: {
			add: 'Добавить отдел',
			createTitle: 'Новый отдел',
			editTitle: 'Изменить отдел',
			emptyTitle: 'Отделов пока нет',
			emptyDescription:
				'Отделы помогают группировать сотрудников по структуре.',
			searchPlaceholder: 'Поиск по отделу или руководителю',
		},
		members: {
			add: 'Пригласить сотрудника',
			createTitle: 'Приглашение сотрудника',
			editTitle: 'Изменить сотрудника',
			emptyTitle: 'Сотрудников пока нет',
			emptyDescription: 'Пригласите сотрудника по email и назначьте ему роль.',
			searchPlaceholder: 'Поиск по имени или email',
			inviteHint: 'Ссылка-приглашение будет отправлена на email сотрудника.',
			inviteSubmit: 'Отправить приглашение',
		},
		roles: {
			add: 'Добавить роль',
			createTitle: 'Новая роль',
			emptyTitle: 'Роли не найдены',
			systemBadge: 'Системная роль',
			systemHint: 'Системные роли нельзя изменить или удалить.',
			permissionsTitle: 'Разрешения',
			selectAll: 'Выбрать все',
			clearAll: 'Очистить',
			saveChanges: 'Сохранить изменения',
			discard: 'Отменить',
			unsaved: 'Есть несохранённые изменения',
			saved: 'Сохранено',
			permissionsCount: (selected, total) =>
				`${selected} / ${total} разрешений`,
		},
		groups: { organization: 'Организация', ai: 'AI Command Center' },
		permissions: {
			'branches.manage': 'Управление филиалами',
			'departments.manage': 'Управление отделами',
			'members.invite': 'Приглашение сотрудников',
			'members.manage': 'Управление сотрудниками',
			'roles.manage': 'Управление ролями и разрешениями',
			'ai.chat.access': 'Доступ к Command Center',
			'ai.files.upload': 'Загрузка файлов',
			'ai.tasks.view': 'Просмотр AI-задач',
			'ai.tasks.decide': 'Утверждение AI-задач',
		},
		validation: {
			required: 'Обязательное поле',
			emailInvalid: 'Введите корректный email',
		},
		errors: {
			backendNotConnected: 'Business Backend ещё не подключён.',
			roleInUse: 'Роль назначена сотрудникам. Сначала измените их роль.',
			duplicateEmail: 'Сотрудник с таким email уже существует.',
			systemRoleLocked: 'Системные роли нельзя изменить или удалить.',
			forbidden: 'У вас нет прав для этого действия.',
			network: 'Не удалось связаться с сервером. Попробуйте ещё раз.',
			generic: 'Произошла ошибка. Попробуйте ещё раз.',
			loadTitle: 'Не удалось загрузить данные',
		},
		table: {
			previous: 'Назад',
			next: 'Далее',
			page: (page, total) => `${page} / ${total}`,
			results: count => `Результатов: ${count}`,
			noResults: 'По вашему запросу ничего не найдено.',
			retry: 'Повторить',
			errorTitle: 'Не удалось загрузить данные',
		},
	},
}
