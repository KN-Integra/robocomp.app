export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'FORBIDDEN'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'CONFIG_ERROR'
  | 'UNKNOWN_ERROR'

export interface UserAuthError {
  code: AuthErrorCode
  statusCode?: number
  title: string
  description: string
}

interface ErrorDataLike {
  statusCode?: unknown
  statusMessage?: unknown
  message?: unknown
}

interface ErrorLike {
  statusCode?: unknown
  status?: unknown
  statusMessage?: unknown
  message?: unknown
  data?: ErrorDataLike
  response?: {
    status?: unknown
    _data?: ErrorDataLike
  }
  value?: unknown
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function unwrapError(err: unknown): ErrorLike | undefined {
  if (!isObjectRecord(err)) {
    return undefined
  }

  const candidate = err as ErrorLike

  if (
    candidate.statusCode === undefined &&
    candidate.status === undefined &&
    candidate.response === undefined &&
    candidate.data === undefined &&
    candidate.message === undefined &&
    isObjectRecord(candidate.value)
  ) {
    return candidate.value as ErrorLike
  }

  return candidate
}

function extractStatusCode(err: ErrorLike | undefined): number | undefined {
  const candidates = [
    err?.statusCode,
    err?.status,
    err?.response?.status,
    err?.data?.statusCode,
    err?.response?._data?.statusCode
  ]

  for (const candidate of candidates) {
    if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate >= 100 && candidate <= 599) {
      return candidate
    }
  }

  return undefined
}

function hasControlCharacters(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (code <= 31 || code === 127) {
      return true
    }
  }

  return false
}

/**
 * Normalizes a configured API base URL by trimming whitespace and trailing slashes.
 */
export function normalizeApiBaseUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') {
    return null
  }

  const normalized = rawUrl.trim().replace(/\/+$/, '')

  if (!normalized) {
    return null
  }

  return normalized
}

/**
 * Validates post-login redirect query values to prevent Open Redirect vulnerabilities.
 * Only relative internal paths starting with a single "/" are allowed.
 */
export function getSafeRedirectPath(redirectQuery: unknown, fallback = '/xillith'): string {
  const rawCandidate = Array.isArray(redirectQuery) ? redirectQuery[0] : redirectQuery

  if (typeof rawCandidate !== 'string') {
    return fallback
  }

  const candidate = rawCandidate.trim()

  if (!candidate.startsWith('/') || candidate.startsWith('//') || candidate.includes('\\')) {
    return fallback
  }

  if (hasControlCharacters(candidate)) {
    return fallback
  }

  return candidate
}

/**
 * Maps authentication and network errors into user-friendly Polish UI messages
 * without unsafe JSON serialization of reactive Vue objects.
 */
export function mapAuthError(err: unknown): UserAuthError {
  const unwrapped = unwrapError(err)

  if (unwrapped?.message === 'MISSING_INTEGRA_API_URL') {
    return {
      code: 'CONFIG_ERROR',
      title: 'Błąd konfiguracji aplikacji',
      description: 'Brak skonfigurowanego adresu serwera logowania. Skontaktuj się z administratorem.'
    }
  }

  const statusCode = extractStatusCode(unwrapped)

  if (!statusCode) {
    return {
      code: 'NETWORK_ERROR',
      title: 'Nie udało się połączyć z serwerem logowania',
      description:
        'Sprawdź połączenie z internetem i spróbuj ponownie. Jeśli problem nie ustępuje, serwer logowania może być chwilowo niedostępny.'
    }
  }

  if (statusCode === 401) {
    return {
      code: 'INVALID_CREDENTIALS',
      statusCode,
      title: 'Nieprawidłowy adres e-mail lub hasło',
      description:
        'Sprawdź poprawność wpisanych danych (wielkość liter i znaki specjalne). Jeśli nie pamiętasz hasła lub problem się powtarza, skontaktuj się z administratorem.'
    }
  }

  if (statusCode === 403) {
    return {
      code: 'FORBIDDEN',
      statusCode,
      title: 'Brak uprawnień do panelu XILLITH',
      description: 'Twoje konto nie posiada uprawnień dostępu do zasobu /robocomp. Skontaktuj się z administratorem.'
    }
  }

  if (statusCode === 400 || statusCode === 422) {
    return {
      code: 'VALIDATION_ERROR',
      statusCode,
      title: 'Nieprawidłowy format danych logowania',
      description: 'Upewnij się, że wpisano poprawny adres e-mail oraz hasło.'
    }
  }

  if (statusCode === 429) {
    return {
      code: 'RATE_LIMITED',
      statusCode,
      title: 'Zbyt wiele prób logowania',
      description: 'Odczekaj chwilę przed kolejną próbą zalogowania się.'
    }
  }

  if (statusCode >= 500) {
    return {
      code: 'SERVER_ERROR',
      statusCode,
      title: `Błąd serwera logowania (${statusCode})`,
      description:
        'Usługa uwierzytelniania napotkała problem techniczny po stronie serwera. Spróbuj ponownie za kilka minut.'
    }
  }

  return {
    code: 'UNKNOWN_ERROR',
    statusCode,
    title: 'Nie udało się zalogować',
    description: 'Wystąpił nieoczekiwany błąd podczas logowania. Spróbuj ponownie.'
  }
}
