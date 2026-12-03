<template>
    <div id="SubmitPrompt" class="fbox-vcenter" @keydown="handleKeyDown">
        <div id="prompt" ref="promptEl" role="dialog" aria-modal="true" aria-labelledby="submit-prompt-title" tabindex="-1">
            <div id="header">
                <span id="submit-prompt-title">{{ t.nav_will_submit }}</span>
                <button type="button" class="unstyled-button close-btn clickable" :aria-label="t.button.close" @click="() => $emit('close')">
                    <IFasXmark aria-hidden="true"/>
                </button>
            </div>

            <div class="text">{{ t.nav_req_name }}
                <div class="sub">{{ t.nav_req_anonymous }}</div>
            </div>
            <form class="prompt-form" @submit.prevent="onSubmit">
                <HyInput class="input first" :placeholder="t.name" v-model="name"/>
                <HyInput class="input" :placeholder="t.email" v-model="email"/>

                <button type="submit" class="submit-btn" :aria-busy="submitting" :aria-disabled="submitting">
                    <span v-if="submitting" class="spinner" aria-hidden="true"/>
                    <span>{{ submitting ? t.altcha.verifying : t.nav_submit }}</span>
                </button>
            </form>
        </div>
    </div>
</template>

<script setup lang="ts">
import {nextTick, onMounted, onUnmounted, ref} from 'vue'
import HyInput from "@/components/HyInput.vue";
import {fetchAndSolveAltcha} from "@/logic/altcha";
import {t} from "@/logic/config";
import {showBackendError} from "@/logic/helper";

export interface CaptchaResponse {
    captcha: string
    name: string
    email: string
}


const emit = defineEmits<{
    submit: [value: CaptchaResponse]
    close: []
}>()

const name = ref('')
const email = ref('')
const submitting = ref(false)
const promptEl = ref<HTMLElement | null>(null)
let previouslyFocused: HTMLElement | null = null
let controller: AbortController | null = null

onMounted(() => {
    previouslyFocused = document.activeElement as HTMLElement | null
    nextTick(() => {
        const firstInput = promptEl.value?.querySelector<HTMLElement>('input, button')
        if (firstInput) firstInput.focus()
        else promptEl.value?.focus()
    })
})

onUnmounted(() => {
    controller?.abort()
    previouslyFocused?.focus?.()
})

function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
        e.preventDefault()
        emit('close')
        return
    }
    if (e.key === 'Tab' && promptEl.value) {
        const focusables = Array.from(promptEl.value.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )).filter(el => el.offsetParent !== null)
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault()
            last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault()
            first.focus()
        }
    }
}

async function onSubmit(): Promise<void> {
    if (submitting.value) return
    controller?.abort()
    const current = new AbortController()
    controller = current
    submitting.value = true

    try {
        const captcha = await fetchAndSolveAltcha(current.signal)
        if (current.signal.aborted) return
        emit('submit', { captcha, name: name.value, email: email.value })
        emit('close')
    } catch (err) {
        if (current.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) return
        await showBackendError(err)
    } finally {
        if (controller === current) controller = null
        submitting.value = false
    }
}
</script>

<style lang="sass" scoped>
@use "@/css/global" as *

#SubmitPrompt
    // Cover entire page
    position: fixed
    top: 0
    right: 0
    bottom: 0
    left: 0
    height: 100%
    background: rgba(0, 0, 0, .5)
    z-index: 1000

    text-align: center

#prompt
    width: 306px
    margin: auto
    background: white
    border-radius: 10px
    padding: 15px

    > *
        margin-bottom: 20px

    > *:last-child
        margin-bottom: 0

.prompt-form
    display: flex
    flex-direction: column
    gap: 12px

    > .input.first
        margin-bottom: 0

.submit-btn
    width: 100%
    padding: 9px 0
    display: inline-flex
    align-items: center
    justify-content: center
    gap: 8px
    border-radius: 10px
    border: 1px solid $color-text-main
    background-color: $color-bg-6
    color: $color-text-main
    font-family: inherit
    font-size: 1rem
    font-weight: bold
    cursor: pointer
    filter: drop-shadow(0 2px 5px rgba(166, 134, 89, 0.16))
    transition: all 0.2s ease

    &:hover:not([aria-disabled="true"])
        filter: drop-shadow(0 2px 5px rgba(166, 134, 89, 0.42))
        transform: translateY(-2px)

    &[aria-disabled="true"]
        opacity: 0.7
        cursor: wait

    .spinner
        width: 14px
        height: 14px
        border: 2px solid $color-text-light
        border-top-color: $color-text-main
        border-radius: 50%
        animation: submit-spin 0.8s linear infinite

@keyframes submit-spin
    to
        transform: rotate(360deg)

#header
    display: flex
    align-items: center
    font-weight: bold

    .close-btn
        margin-left: auto
        display: inline-flex
        align-items: center
        justify-content: center
        padding: 4px

#close
    float: right

.text
    .sub
        font-size: small
        color: $color-text-light

[data-theme="dark"]
    #prompt
        background: $color-bg-dark-5

    .submit-btn
        background-color: $color-bg-dark-6
        color: $color-text-dark-main
        border-color: $color-text-dark-main

        .spinner
            border-color: $color-text-dark-light
            border-top-color: $color-text-dark-main

@media (prefers-contrast: more)
    #prompt
        background: $color-bg-4
        color: $color-text-main
        border: 2px solid $color-text-main

    .submit-btn
        border-width: 2px

    [data-theme="dark"]
        #prompt
            background: $color-bg-dark-5
            color: $color-text-dark-main
            border-color: $color-text-dark-main

@media (forced-colors: active)
    .submit-btn
        border: 2px solid ButtonText

@media (prefers-reduced-motion: reduce)
    .submit-btn .spinner
        animation: none
</style>
