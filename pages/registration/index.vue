<script setup lang="ts">
import { FwbButton, FwbInput, FwbSelect, FwbCheckbox } from 'flowbite-vue'

import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { IsExistTeamResponse } from '~/server/api/isExistTeam/index.get'
import type { RegistrationRequest, RegistrationResponse } from '~/server/api/registration/index.post'

const { locale, dateLocale, t } = useLocale()
const validationTranslations = UI_TRANSLATIONS.registration.validation
type ValidationKey = keyof typeof validationTranslations

interface FieldValidation {
  status: Ref<'success' | 'error' | ''>
  message: Ref<string | undefined>
  defaultKey: ValidationKey
  errorKey: ValidationKey | null
}

useHead(() => ({
  title: t(UI_TRANSLATIONS.registration.pageTitle)
}))

const runtimeConfig = useRuntimeConfig()
const REGISTRATION_END_DATE = computed(() => new Date(runtimeConfig.public.REGISTRATION_END_DATE))
const TSHIRT_END_DATE = computed(() => new Date(runtimeConfig.public.TSHIRT_END_DATE))

interface Participant {
  name: string
  surname: string
  shirtSize: string
}

interface Robot {
  name: string
  category: string
}

const shirtSizes = computed(() =>
  (new Date(runtimeConfig.public.TSHIRT_END_DATE) < new Date() ? ['N/A'] : ['S', 'M', 'L', 'XL', 'XXL']).map((v) => ({
    value: v,
    name: v
  }))
)

const maxParticipants = 10
const maxRobots = 5

const teamName = ref('')

const captain = reactive({
  name: '',
  surname: '',
  shirtSize: '',
  email: '',
  phone: '',
  street: '',
  postalCode: '',
  city: '',
  country: ''
})

const participants = ref<Participant[]>([])
const robots = ref<Robot[]>([])

const categories = ref<{ name: string; value: string }[]>([])
const countries = ref<{ name: string; value: string }[]>([])

const agreePrivacy = ref(false)
const agreeTerms = ref(false)

let debounceTimeout: ReturnType<typeof setTimeout> | null = null

function createFieldValidation(defaultKey: ValidationKey): FieldValidation {
  return {
    status: ref<'success' | 'error' | ''>(''),
    message: ref<string | undefined>(),
    defaultKey,
    errorKey: null
  }
}

function setFieldError(
  field: FieldValidation,
  key: ValidationKey = field.defaultKey,
  element?: HTMLInputElement | HTMLSelectElement | HTMLFormElement | null
): void {
  const message = t(validationTranslations[key])
  field.status.value = 'error'
  field.errorKey = key
  field.message.value = message
  if (element && 'setCustomValidity' in element) {
    element.setCustomValidity(message)
  }
}

function clearFieldValidation(field: FieldValidation): void {
  field.status.value = ''
  field.errorKey = null
  field.message.value = ''
}

watch(teamName, (newVal) => {
  clearFieldValidation(validations.teamName)

  if (debounceTimeout) {
    clearTimeout(debounceTimeout)
  }
  if (newVal.length === 0) {
    setFieldError(validations.teamName, 'teamNameRequired')
    return
  }
  if (newVal.length > 50) {
    setFieldError(validations.teamName, 'teamNameTooLong')
    return
  }

  debounceTimeout = setTimeout(async () => {
    try {
      const isTaken = await checkTeamNameExist(newVal)
      if (isTaken) {
        setFieldError(validations.teamName, 'teamNameTaken')
      } else {
        validations.teamName.status.value = ''
        validations.teamName.errorKey = null
        validations.teamName.message.value = undefined
      }
    } catch (error) {
      setFieldError(validations.teamName, 'teamNameCheckError')
    }
  }, 500)
})

async function checkTeamNameExist(name: string) {
  try {
    const res = await fetch(`/api/isExistTeam?name=${encodeURIComponent(name)}`, {
      method: 'GET'
    })

    const data: IsExistTeamResponse = await res.json()
    return data.data.isExist
  } catch (error) {
    console.error('Error while checking team name:', error)
    return false
  }
}

function addParticipant() {
  if (participants.value.length + 1 < maxParticipants) {
    participants.value.push({ name: '', surname: '', shirtSize: '' })
  }
}

function removeParticipant(index: number) {
  participants.value.splice(index, 1)
}

function addRobot() {
  if (robots.value.length < maxRobots) {
    robots.value.push({ name: '', category: '' })
  }
}

function removeRobot(index: number) {
  robots.value.splice(index, 1)
}

const $formRef = ref<HTMLFormElement>()

const validations = {
  teamName: createFieldValidation('teamNameRequired'),
  captainFirstName: createFieldValidation('captainFirstName'),
  captainLastName: createFieldValidation('captainLastName'),
  captainEmail: createFieldValidation('captainEmail'),
  captainPhone: createFieldValidation('captainPhone'),
  captainStreet: createFieldValidation('captainStreet'),
  captainPostalCode: createFieldValidation('captainPostalCode'),
  captainCity: createFieldValidation('captainCity'),
  captainCountry: createFieldValidation('captainCountry'),
  captainShirt: createFieldValidation('captainShirt'),
  participantFirstName: Array.from({ length: maxParticipants }, () => createFieldValidation('participantFirstName')),
  participantLastName: Array.from({ length: maxParticipants }, () => createFieldValidation('participantLastName')),
  participantShirt: Array.from({ length: maxParticipants }, () => createFieldValidation('participantShirt')),
  robotName: Array.from({ length: maxRobots }, () => createFieldValidation('robotName')),
  robotCategory: Array.from({ length: maxRobots }, () => createFieldValidation('robotCategory')),
  agreePrivacy: createFieldValidation('agreePrivacy'),
  agreeTerms: createFieldValidation('agreeTerms')
}

watch(locale, () => {
  for (const entry of Object.values(validations)) {
    const items = Array.isArray(entry) ? entry : [entry]
    for (const item of items) {
      if (item.status.value === 'error' && item.errorKey) {
        item.message.value = t(validationTranslations[item.errorKey])
      }
    }
  }

  if ($formRef.value) {
    for (const el of $formRef.value.elements) {
      const formEl = el as HTMLInputElement | HTMLSelectElement
      if (typeof formEl.setCustomValidity === 'function') {
        formEl.setCustomValidity('')
      }
    }
  }
})

function resetValidation(e: Event) {
  const element = e.target as HTMLFormElement
  if (typeof element.setCustomValidity === 'function') {
    element.setCustomValidity('')
  }

  const splitName = element.name.split('-')
  const key = splitName[0] as keyof typeof validations
  const idx = Number(splitName[1])

  if (!(key in validations)) {
    console.warn(`No validation found for key: ${key}`)
    return
  }

  if (Array.isArray(validations[key])) {
    clearFieldValidation(validations[key][idx])
  } else {
    clearFieldValidation(validations[key])
  }
}

async function submitForm() {
  if (!$formRef.value) return

  const formData = new FormData($formRef.value)

  for (const k of formData.keys()) {
    console.debug(`${k}: ${formData.get(k)}`)
  }

  for (const el of $formRef.value.elements) {
    const element = el as HTMLFormElement

    const splitName = element.name.split('-')
    const key = splitName[0] as keyof typeof validations
    const idx = Number(splitName[1])

    if (![...formData.keys()].includes(element.name)) {
      continue
    }

    console.debug(`Validating ${element.name} with value: ${element.value}`, validations[key], key)

    if (!element.value && validations[key]) {
      element.focus()

      if (Array.isArray(validations[key])) {
        setFieldError(validations[key][idx], validations[key][idx].defaultKey, element)
      } else {
        setFieldError(validations[key], validations[key].defaultKey, element)
      }

      return
    }
  }

  if (!captain.shirtSize) {
    const element = document.querySelector('div[name="captainShirtSize"] select') as HTMLSelectElement
    element.focus()
    setFieldError(validations.captainShirt, 'captainShirt', element)

    return
  }

  if (!captain.country) {
    const element = document.querySelector('div[name="captainCountry"] select') as HTMLSelectElement
    element.focus()
    setFieldError(validations.captainCountry, 'captainCountry', element)

    return
  }

  for (const el of document.querySelectorAll('div[name^="participant"] select')) {
    const element = el as HTMLSelectElement

    if (!element.value) {
      element.focus()
      const idx = Number(element.name.split('-')[1])
      setFieldError(validations.participantShirt[idx], 'participantShirt', element)

      return
    }
  }

  if (!$formRef.value.querySelectorAll('input[name^="robot"]').length) {
    addRobot()
    alert(t(UI_TRANSLATIONS.registration.alerts.minOneRobot))

    const element: HTMLInputElement | null = $formRef.value.querySelector('input[name^="robot"]')
    if (element) element.focus()

    return
  }

  for (const el of document.querySelectorAll('div[name^="robot"] select')) {
    const element = el as HTMLSelectElement

    if (!element.value) {
      element.focus()
      const idx = Number(element.name.split('-')[1])
      setFieldError(validations.robotCategory[idx], 'robotCategory', element)

      return
    }
  }

  if (!agreePrivacy.value) {
    const element = document.querySelector('input[name="agreePrivacy"]') as HTMLInputElement
    element.focus()
    element.setCustomValidity(t(validationTranslations.agreePrivacy))

    return
  }

  if (!agreeTerms.value) {
    const element = document.querySelector('input[name="agreeTerms"]') as HTMLInputElement
    element.focus()
    element.setCustomValidity(t(validationTranslations.agreeTerms))

    return
  }

  const payload: RegistrationRequest = {
    teamName: teamName.value,
    captain,
    participants: participants.value,
    robots: robots.value,
    agreePrivacy: agreePrivacy.value,
    agreeTerms: agreeTerms.value
  }

  try {
    const response = await $fetch<RegistrationResponse>('/api/registration', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: payload
    })

    await navigateTo({
      path: '/registration/finish',
      state: {
        success: response.statusCode === 200,
        teamName: teamName.value,
        email: captain.email
      }
    })
  } catch (error) {
    console.error('Registration error:', error)
    alert(t(UI_TRANSLATIONS.registration.alerts.submitError))
  }
}

onMounted(async () => {
  try {
    const { data } = await $fetch('/api/competition')

    if (!(data && 'competitions' in data)) {
      throw new Error('No competition data found')
    }

    categories.value = (
      data.competitions.filter((c) => c.scoring_method).map((element) => [element.display_name, element.name]) || []
    )
      .sort(([_dnA, nameA]: string[], [_dbB, nameB]: string[]) => (nameA > nameB ? 1 : -1))
      .map((v) => ({
        value: v[1],
        name: v[0]
      }))
  } catch (error) {
    console.error('Error in loading robots categories:', error)
  }

  try {
    const { data } = await $fetch('/api/countries')

    if (!(data && 'countries' in data)) {
      throw new Error('No country data found')
    }

    countries.value = (data.countries.map((element) => [element.name, element.code]) || []).map((v) => ({
      value: v[1],
      name: v[0]
    }))
  } catch (error) {
    console.error('Error in loading countries:', error)
  }
})
</script>

<template>
  <div class="container max-w-4xl px-4 py-8 mx-auto">
    <h1 class="mb-2 text-2xl font-bold">{{ t(UI_TRANSLATIONS.registration.heading) }}</h1>
    <div
      v-if="new Date() > new Date(REGISTRATION_END_DATE)"
      class="p-4 mb-6 text-red-800 bg-red-200 border border-red-300 rounded"
    >
      <h2 class="mb-2 text-xl font-bold">{{ t(UI_TRANSLATIONS.registration.closedHeading) }}</h2>
      <p>{{ t(UI_TRANSLATIONS.registration.closedBody) }}</p>
    </div>

    <form v-else ref="$formRef" class="form-container" @submit.prevent="submitForm">
      <h2 class="mb-6 text-xl italic">
        {{ t(UI_TRANSLATIONS.registration.openUntilPrefix) }}
        <span class="underline">{{ REGISTRATION_END_DATE && REGISTRATION_END_DATE.toLocaleString(dateLocale) }}</span>
      </h2>
      <span v-if="TSHIRT_END_DATE < new Date()" class="mb-4 -mt-4 text-red-500 underline">
        {{
          t(UI_TRANSLATIONS.registration.tshirtNotice, {
            date: TSHIRT_END_DATE ? TSHIRT_END_DATE.toLocaleString(dateLocale) : ''
          })
        }}
      </span>

      <div class="mb-4">
        <label class="block mb-1 font-semibold">{{ t(UI_TRANSLATIONS.registration.teamNameLabel) }}</label>
        <fwb-input
          v-model="teamName"
          type="text"
          name="teamName"
          :placeholder="t(UI_TRANSLATIONS.registration.teamNamePlaceholder)"
          wrapper-class="form-input"
          :validation-status="validations.teamName.status.value as any"
          :required="true"
          @change="resetValidation"
        >
          <template #validationMessage>
            <span
              class="text-xs font-bold"
              :class="validations.teamName.status.value === 'success' ? 'text-green-500' : 'text-red-500'"
            >
              {{ validations.teamName.message.value }}
            </span>
          </template>
        </fwb-input>
      </div>

      <div class="mb-6">
        <h2 class="mb-2 font-semibold">{{ t(UI_TRANSLATIONS.registration.captainHeading) }}</h2>
        <fwb-input
          v-model="captain.name"
          type="text"
          name="captainFirstName"
          :placeholder="t(UI_TRANSLATIONS.registration.firstNamePlaceholder)"
          wrapper-class="form-input"
          :validation-status="validations.captainFirstName.status.value as any"
          :required="true"
          @change="resetValidation"
        >
          <template #validationMessage>
            <span
              class="text-xs font-bold"
              :class="validations.captainFirstName.status.value === 'success' ? 'text-green-500' : 'text-red-500'"
            >
              {{ validations.captainFirstName.message.value }}
            </span>
          </template>
        </fwb-input>

        <fwb-input
          v-model="captain.surname"
          type="text"
          name="captainLastName"
          :placeholder="t(UI_TRANSLATIONS.registration.lastNamePlaceholder)"
          wrapper-class="form-input"
          :validation-status="validations.captainLastName.status.value as any"
          :required="true"
          @change="resetValidation"
        >
          <template #validationMessage>
            <span
              class="text-xs font-bold"
              :class="validations.captainLastName.status.value === 'success' ? 'text-green-500' : 'text-red-500'"
            >
              {{ validations.captainLastName.message.value }}
            </span>
          </template>
        </fwb-input>

        <fwb-select
          v-model="captain.shirtSize"
          name="captainShirtSize"
          class="w-full mb-2 form-input"
          :options="shirtSizes"
          :placeholder="t(UI_TRANSLATIONS.registration.selectSizePlaceholder)"
          :validation-status="validations.captainShirt.status.value as any"
        >
          <template #validationMessage>
            <span
              class="text-xs font-bold"
              :class="validations.captainShirt.status.value === 'success' ? 'text-green-500' : 'text-red-500'"
            >
              {{ validations.captainShirt.message.value }}
            </span>
          </template>
        </fwb-select>

        <fwb-input
          v-model="captain.email"
          type="email"
          name="captainEmail"
          :placeholder="t(UI_TRANSLATIONS.registration.emailPlaceholder)"
          wrapper-class="form-input"
          :validation-status="validations.captainEmail.status.value as any"
          :required="true"
          @change="resetValidation"
        >
          <template #validationMessage>
            <span
              class="text-xs font-bold"
              :class="validations.captainEmail.status.value === 'success' ? 'text-green-500' : 'text-red-500'"
            >
              {{ validations.captainEmail.message.value }}</span
            >
          </template>
        </fwb-input>

        <fwb-input
          v-model="captain.phone"
          type="tel"
          name="captainPhone"
          :placeholder="t(UI_TRANSLATIONS.registration.phonePlaceholder)"
          wrapper-class="form-input"
          :validation-status="validations.captainPhone.status.value as any"
          :required="true"
          @change="resetValidation"
        >
          <template #validationMessage>
            <span
              class="text-xs font-bold"
              :class="validations.captainPhone.status.value === 'success' ? 'text-green-500' : 'text-red-500'"
            >
              {{ validations.captainPhone.message.value }}
            </span>
          </template>
        </fwb-input>

        <h3 class="mt-4 mb-2 font-medium">{{ t(UI_TRANSLATIONS.registration.addressHeading) }}</h3>

        <fwb-input
          v-model="captain.street"
          type="text"
          name="captainStreet"
          :placeholder="t(UI_TRANSLATIONS.registration.streetPlaceholder)"
          wrapper-class="form-input"
          :validation-status="validations.captainStreet.status.value as any"
          :required="true"
          @change="resetValidation"
        >
          <template #validationMessage>
            <span
              class="text-xs font-bold"
              :class="validations.captainStreet.status.value === 'success' ? 'text-green-500' : 'text-red-500'"
            >
              {{ validations.captainStreet.message.value }}
            </span>
          </template>
        </fwb-input>

        <div class="flex gap-2 mb-2 *:w-full">
          <fwb-input
            v-model="captain.postalCode"
            type="text"
            name="captainPostalCode"
            :placeholder="t(UI_TRANSLATIONS.registration.postalCodePlaceholder)"
            wrapper-class="form-input"
            :validation-status="validations.captainPostalCode.status.value as any"
            :required="true"
            @change="resetValidation"
          >
            <template #validationMessage>
              <span
                class="text-xs font-bold"
                :class="validations.captainPostalCode.status.value === 'success' ? 'text-green-500' : 'text-red-500'"
              >
                {{ validations.captainPostalCode.message.value }}
              </span>
            </template>
          </fwb-input>

          <fwb-input
            v-model="captain.city"
            type="text"
            name="captainCity"
            :placeholder="t(UI_TRANSLATIONS.registration.cityPlaceholder)"
            wrapper-class="form-input"
            :validation-status="validations.captainCity.status.value as any"
            :required="true"
            @change="resetValidation"
          >
            <template #validationMessage>
              <span
                class="text-xs font-bold"
                :class="validations.captainCity.status.value === 'success' ? 'text-green-500' : 'text-red-500'"
              >
                {{ validations.captainCity.message.value }}
              </span>
            </template>
          </fwb-input>
        </div>

        <div></div>
        <fwb-select
          v-model="captain.country"
          name="captainCountry"
          class="w-full form-input"
          :required="true"
          :options="countries"
          :placeholder="t(UI_TRANSLATIONS.registration.selectCountryPlaceholder)"
          :validation-status="validations.captainCountry.status.value as any"
        >
          <template #validationMessage>
            <span
              class="text-xs font-bold"
              :class="validations.captainCountry.status.value === 'success' ? 'text-green-500' : 'text-red-500'"
            >
              {{ validations.captainCountry.message.value }}
            </span>
          </template>
        </fwb-select>
      </div>

      <div class="mb-6">
        <h2 class="inline-flex items-center justify-between w-full mb-2 font-semibold">
          <span>{{
            t(UI_TRANSLATIONS.registration.participantsHeading, {
              count: participants.length,
              max: maxParticipants - 1
            })
          }}</span>

          <fwb-button color="green" :disabled="participants.length + 1 >= maxParticipants" @click="addParticipant">
            <template #prefix>
              <lazy-client-only>
                <fa-icon icon="fa-solid fa-plus" class="w-4 h-4" />
              </lazy-client-only>
            </template>
            {{ t(UI_TRANSLATIONS.registration.addParticipant) }}
          </fwb-button>
        </h2>

        <div v-for="(participant, i) in participants" :key="i" class="flex gap-2 mb-2">
          <fwb-input
            v-model="participant.name"
            type="text"
            :name="'participantFirstName-' + i"
            :placeholder="t(UI_TRANSLATIONS.registration.firstNamePlaceholder)"
            wrapper-class="form-input"
            :validation-status="validations.participantFirstName[i].status.value as any"
            :required="true"
            @change="resetValidation"
          >
            <template #validationMessage>
              <span
                class="text-xs font-bold"
                :class="
                  validations.participantFirstName[i].status.value === 'success' ? 'text-green-500' : 'text-red-500'
                "
              >
                {{ validations.participantFirstName[i].message.value }}
              </span>
            </template>
          </fwb-input>

          <fwb-input
            v-model="participant.surname"
            type="text"
            :name="'participantLastName-' + i"
            :placeholder="t(UI_TRANSLATIONS.registration.lastNamePlaceholder)"
            wrapper-class="form-input"
            :validation-status="validations.participantLastName[i].status.value as any"
            :required="true"
            @change="resetValidation"
          >
            <template #validationMessage>
              <span
                class="text-xs font-bold"
                :class="
                  validations.participantLastName[i].status.value === 'success' ? 'text-green-500' : 'text-red-500'
                "
              >
                {{ validations.participantLastName[i].message.value }}
              </span>
            </template>
          </fwb-input>

          <fwb-select
            v-model="participant.shirtSize"
            :name="'participantShirtSize-' + i"
            :options="shirtSizes"
            :required="true"
            :placeholder="t(UI_TRANSLATIONS.registration.selectShirtSizePlaceholder)"
            class="form-input"
            :validation-status="validations.participantShirt[i].status.value as any"
          >
            <template #validationMessage>
              <span
                class="text-xs font-bold"
                :class="validations.participantShirt[i].status.value === 'success' ? 'text-green-500' : 'text-red-500'"
              >
                {{ validations.participantShirt[i].message.value }}
              </span>
            </template>
          </fwb-select>

          <fwb-button color="red" class="h-10" @click="removeParticipant(i)">
            {{ t(UI_TRANSLATIONS.registration.removeButton) }}
          </fwb-button>
        </div>
      </div>

      <div class="mb-6">
        <h2 class="inline-flex items-center justify-between w-full mb-2 font-semibold">
          <span>{{ t(UI_TRANSLATIONS.registration.robotsHeading, { count: robots.length, max: maxRobots }) }}</span>

          <fwb-button color="green" :disabled="robots.length >= maxRobots" @click="addRobot">
            <template #prefix>
              <lazy-client-only>
                <fa-icon icon="fa-solid fa-plus" class="w-4 h-4" />
              </lazy-client-only>
            </template>

            {{ t(UI_TRANSLATIONS.registration.addRobot) }}
          </fwb-button>
        </h2>

        <div v-for="(robot, i) in robots" :key="i" class="flex gap-2 mb-2">
          <fwb-input
            v-model="robot.name"
            type="text"
            :name="'robotName-' + i"
            :placeholder="t(UI_TRANSLATIONS.registration.robotNamePlaceholder)"
            wrapper-class="form-input"
            :validation-status="validations.robotName[i].status.value as any"
            :required="true"
            @change="resetValidation"
          >
            <template #validationMessage>
              <span
                class="text-xs font-bold"
                :class="validations.robotName[i].status.value === 'success' ? 'text-green-500' : 'text-red-500'"
              >
                {{ validations.robotName[i].message.value }}
              </span>
            </template>
          </fwb-input>

          <fwb-select
            v-model="robot.category"
            :name="'robotCategory-' + i"
            :options="categories"
            :required="true"
            :placeholder="t(UI_TRANSLATIONS.registration.selectCategoryPlaceholder)"
            :validation-status="validations.robotCategory[i].status.value as any"
            class="form-input"
          >
            <template #validationMessage>
              <span
                class="text-xs font-bold"
                :class="validations.robotCategory[i].status.value === 'success' ? 'text-green-500' : 'text-red-500'"
              >
                {{ validations.robotCategory[i].message.value }}
              </span>
            </template>
          </fwb-select>

          <fwb-button color="red" class="h-10" @click="removeRobot(i)">
            {{ t(UI_TRANSLATIONS.registration.removeButton) }}
          </fwb-button>
        </div>
      </div>

      <div class="flex items-center gap-2 mb-4">
        <fwb-checkbox
          v-model="agreePrivacy"
          name="agreePrivacy"
          :label="t(UI_TRANSLATIONS.registration.agreePrivacyLabel)"
          wrapper-class="form-input"
          :required="true"
        />
      </div>

      <div class="flex items-center gap-2 mb-6">
        <fwb-checkbox
          v-model="agreeTerms"
          name="agreeTerms"
          :label="t(UI_TRANSLATIONS.registration.agreeTermsLabel)"
          wrapper-class="form-input"
          :required="true"
        />
      </div>

      <fwb-button type="submit">{{ t(UI_TRANSLATIONS.registration.submitButton) }}</fwb-button>
    </form>
  </div>
</template>

<style lang="css">
.form-container .form-input > div {
  @apply !bg-transparent border-none rounded-none;
}

.form-container .form-input input,
.form-container .form-input select {
  @apply bg-robocomp-light-1 border border-robocomp-light-2 focus:ring-0 rounded-md text-robocomp-black placeholder:text-neutral-400;
}

.form-container .form-input span:not(.text-red-500) {
  @apply text-robocomp-white;
}

.form-container .form-input p {
  @apply mb-2 !mt-0;
}
</style>
