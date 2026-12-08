import type { Locale } from '../types/api'

export interface AiServiceTranslations {
	unavailableTitle: string
	unavailableDescription: string
	retry: string
	noAccessTitle: string
	noAccessDescription: string
	noOrganizationTitle: string
	noOrganizationDescription: string
}

export const AI_SERVICE_TRANSLATIONS: Record<Locale, AiServiceTranslations> = {
	uz: {
		unavailableTitle: 'AI xizmati vaqtincha mavjud emas',
		unavailableDescription:
			"AI Engine hozircha ulanmagan. Iltimos, keyinroq qayta urinib ko'ring.",
		retry: 'Qayta tekshirish',
		noAccessTitle: "Ruxsat yo'q",
		noAccessDescription:
			"Sizning rolingiz bu bo'limga kirish huquqiga ega emas. Tashkilot administratoriga murojaat qiling.",
		noOrganizationTitle: 'Tashkilot tanlanmagan',
		noOrganizationDescription:
			'AI moduli ishlashi uchun asosiy platformada tashkilotni tanlang.',
	},
	ru: {
		unavailableTitle: 'AI-сервис временно недоступен',
		unavailableDescription:
			'AI Engine пока не подключен. Пожалуйста, попробуйте позже.',
		retry: 'Проверить снова',
		noAccessTitle: 'Нет доступа',
		noAccessDescription:
			'Ваша роль не имеет доступа к этому разделу. Обратитесь к администратору организации.',
		noOrganizationTitle: 'Организация не выбрана',
		noOrganizationDescription:
			'Выберите организацию в основной платформе, чтобы использовать AI-модуль.',
	},
	en: {
		unavailableTitle: 'AI service is temporarily unavailable',
		unavailableDescription:
			'The AI Engine is not connected yet. Please try again later.',
		retry: 'Check again',
		noAccessTitle: 'Access denied',
		noAccessDescription:
			'Your role does not have access to this section. Contact your organization administrator.',
		noOrganizationTitle: 'No organization selected',
		noOrganizationDescription:
			'Select an organization in the main platform to use the AI module.',
	},
}
