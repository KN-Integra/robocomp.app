<script setup lang="ts">
import { validateContactForm } from '~/helpers/mailPreferences'
import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { ContactFormField, ContactValidationErrorCode } from '~/helpers/mailPreferences'

defineOptions({
  name: 'ContentMailbox'
})

const { locale, t } = useLocale()

const name = ref('')
const email = ref('')
const subject = ref('')
const message = ref('')
const website = ref('')

const fieldErrors = ref<Partial<Record<ContactFormField, ContactValidationErrorCode>>>({})
const status = ref<'idle' | 'submitting' | 'success' | 'error'>('idle')
const serverErrorMessage = ref('')

const fieldErrorTranslationMap: Record<ContactFormField, Partial<Record<ContactValidationErrorCode, unknown>>> = {
  name: {
    required: UI_TRANSLATIONS.mailbox.errors.nameRequired,
    tooShort: UI_TRANSLATIONS.mailbox.errors.nameTooShort,
    tooLong: UI_TRANSLATIONS.mailbox.errors.nameTooLong,
    invalidChars: UI_TRANSLATIONS.mailbox.errors.nameInvalidChars
  },
  email: {
    required: UI_TRANSLATIONS.mailbox.errors.emailRequired,
    invalidEmail: UI_TRANSLATIONS.mailbox.errors.emailInvalid,
    tooLong: UI_TRANSLATIONS.mailbox.errors.emailInvalid,
    invalidChars: UI_TRANSLATIONS.mailbox.errors.emailInvalid
  },
  subject: {
    required: UI_TRANSLATIONS.mailbox.errors.subjectRequired,
    tooShort: UI_TRANSLATIONS.mailbox.errors.subjectTooShort,
    tooLong: UI_TRANSLATIONS.mailbox.errors.subjectTooLong,
    invalidChars: UI_TRANSLATIONS.mailbox.errors.subjectInvalidChars
  },
  message: {
    required: UI_TRANSLATIONS.mailbox.errors.messageRequired,
    tooShort: UI_TRANSLATIONS.mailbox.errors.messageTooShort,
    tooLong: UI_TRANSLATIONS.mailbox.errors.messageTooLong,
    invalidChars: UI_TRANSLATIONS.mailbox.errors.messageInvalidChars
  }
}

function getFieldErrorMessage(field: ContactFormField): string {
  const code = fieldErrors.value[field]
  if (!code) {
    return ''
  }

  const entry = fieldErrorTranslationMap[field][code]
  return entry ? t(entry as { pl: string; en: string }) : t(UI_TRANSLATIONS.mailbox.errors.validationSummary)
}

function clearFieldError(field: ContactFormField): void {
  if (fieldErrors.value[field]) {
    const next = { ...fieldErrors.value }
    delete next[field]
    fieldErrors.value = next
  }

  if (status.value === 'error') {
    status.value = 'idle'
    serverErrorMessage.value = ''
  }
}

function resetAfterSuccess(): void {
  status.value = 'idle'
  serverErrorMessage.value = ''
  fieldErrors.value = {}
}

async function handleSubmit(): Promise<void> {
  if (status.value === 'submitting') {
    return
  }

  serverErrorMessage.value = ''

  const validation = validateContactForm({
    name: name.value,
    email: email.value,
    subject: subject.value,
    message: message.value
  })

  if (!validation.valid) {
    fieldErrors.value = validation.errors
    status.value = 'error'
    serverErrorMessage.value = t(UI_TRANSLATIONS.mailbox.errors.validationSummary)
    return
  }

  fieldErrors.value = {}
  status.value = 'submitting'

  try {
    await $fetch('/api/contact', {
      method: 'POST',
      body: {
        name: validation.sanitized.name,
        email: validation.sanitized.email,
        subject: validation.sanitized.subject,
        message: validation.sanitized.message,
        website: website.value,
        locale: locale.value
      }
    })

    name.value = ''
    email.value = ''
    subject.value = ''
    message.value = ''
    website.value = ''
    status.value = 'success'
  } catch (err: unknown) {
    status.value = 'error'
    const fetchErr = err as {
      statusCode?: number
      response?: { status?: number }
      data?: { data?: { fields?: Partial<Record<ContactFormField, ContactValidationErrorCode>> } }
    }
    const httpStatus = fetchErr?.statusCode ?? fetchErr?.response?.status
    const serverFields = fetchErr?.data?.data?.fields

    if (httpStatus === 429) {
      serverErrorMessage.value = t(UI_TRANSLATIONS.mailbox.errors.rateLimited)
      return
    }

    if (httpStatus === 400 && serverFields && typeof serverFields === 'object') {
      fieldErrors.value = serverFields
      serverErrorMessage.value = t(UI_TRANSLATIONS.mailbox.errors.validationSummary)
      return
    }

    serverErrorMessage.value = t(UI_TRANSLATIONS.mailbox.errors.generic)
  }
}
</script>

<template>
  <div class="mailbox-widget">
    <div v-if="status === 'success'" class="mailbox-alert-success" role="status" aria-live="polite">
      <p class="mailbox-alert-title">{{ t(UI_TRANSLATIONS.mailbox.successTitle) }}</p>
      <p class="mailbox-alert-body">{{ t(UI_TRANSLATIONS.mailbox.successBody) }}</p>
      <button type="button" class="mailbox-secondary-btn" @click="resetAfterSuccess">
        {{ t(UI_TRANSLATIONS.mailbox.sendAnotherButton) }}
      </button>
    </div>

    <form
      v-else
      class="mailbox-form"
      :aria-label="t(UI_TRANSLATIONS.mailbox.formAria)"
      novalidate
      @submit.prevent="handleSubmit"
    >
      <div class="mailbox-hp-field" aria-hidden="true">
        <label for="mailbox-website">Website</label>
        <input
          id="mailbox-website"
          v-model="website"
          class="mailbox-hp-input"
          type="text"
          name="website"
          tabindex="-1"
          autocomplete="off"
        />
      </div>

      <div class="mailbox-field">
        <label class="mailbox-label" for="mailbox-name">
          {{ t(UI_TRANSLATIONS.mailbox.nameLabel) }}
        </label>
        <input
          id="mailbox-name"
          v-model="name"
          type="text"
          name="name"
          autocomplete="name"
          required
          maxlength="100"
          :placeholder="t(UI_TRANSLATIONS.mailbox.namePlaceholder)"
          :aria-invalid="Boolean(fieldErrors.name)"
          :aria-describedby="fieldErrors.name ? 'mailbox-name-error' : undefined"
          :class="['mailbox-input', { 'mailbox-input-invalid': Boolean(fieldErrors.name) }]"
          @input="clearFieldError('name')"
        />
        <p v-if="fieldErrors.name" id="mailbox-name-error" class="mailbox-error-text">
          {{ getFieldErrorMessage('name') }}
        </p>
      </div>

      <div class="mailbox-field">
        <label class="mailbox-label" for="mailbox-email">
          {{ t(UI_TRANSLATIONS.mailbox.emailLabel) }}
        </label>
        <input
          id="mailbox-email"
          v-model="email"
          type="email"
          name="email"
          autocomplete="email"
          required
          maxlength="254"
          :placeholder="t(UI_TRANSLATIONS.mailbox.emailPlaceholder)"
          :aria-invalid="Boolean(fieldErrors.email)"
          :aria-describedby="fieldErrors.email ? 'mailbox-email-error' : undefined"
          :class="['mailbox-input', { 'mailbox-input-invalid': Boolean(fieldErrors.email) }]"
          @input="clearFieldError('email')"
        />
        <p v-if="fieldErrors.email" id="mailbox-email-error" class="mailbox-error-text">
          {{ getFieldErrorMessage('email') }}
        </p>
      </div>

      <div class="mailbox-field">
        <label class="mailbox-label" for="mailbox-subject">
          {{ t(UI_TRANSLATIONS.mailbox.subjectLabel) }}
        </label>
        <input
          id="mailbox-subject"
          v-model="subject"
          type="text"
          name="subject"
          required
          maxlength="150"
          :placeholder="t(UI_TRANSLATIONS.mailbox.subjectPlaceholder)"
          :aria-invalid="Boolean(fieldErrors.subject)"
          :aria-describedby="fieldErrors.subject ? 'mailbox-subject-error' : undefined"
          :class="['mailbox-input', { 'mailbox-input-invalid': Boolean(fieldErrors.subject) }]"
          @input="clearFieldError('subject')"
        />
        <p v-if="fieldErrors.subject" id="mailbox-subject-error" class="mailbox-error-text">
          {{ getFieldErrorMessage('subject') }}
        </p>
      </div>

      <div class="mailbox-field">
        <label class="mailbox-label" for="mailbox-message">
          {{ t(UI_TRANSLATIONS.mailbox.messageLabel) }}
        </label>
        <textarea
          id="mailbox-message"
          v-model="message"
          name="message"
          rows="4"
          required
          maxlength="5000"
          :placeholder="t(UI_TRANSLATIONS.mailbox.messagePlaceholder)"
          :aria-invalid="Boolean(fieldErrors.message)"
          :aria-describedby="fieldErrors.message ? 'mailbox-message-error' : undefined"
          :class="['mailbox-textarea', { 'mailbox-input-invalid': Boolean(fieldErrors.message) }]"
          @input="clearFieldError('message')"
        ></textarea>
        <p v-if="fieldErrors.message" id="mailbox-message-error" class="mailbox-error-text">
          {{ getFieldErrorMessage('message') }}
        </p>
      </div>

      <p v-if="status === 'error' && serverErrorMessage" class="mailbox-alert-error" role="alert">
        {{ serverErrorMessage }}
      </p>

      <button type="submit" class="mailbox-submit-btn" :disabled="status === 'submitting'">
        {{
          status === 'submitting'
            ? t(UI_TRANSLATIONS.mailbox.submittingButton)
            : t(UI_TRANSLATIONS.mailbox.submitButton)
        }}
      </button>
    </form>
  </div>
</template>
