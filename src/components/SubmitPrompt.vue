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
            <HyInput class="input first" :placeholder="t.name" v-model="name"/>
            <HyInput class="input" :placeholder="t.email" v-model="email"/>

            <div>{{ t.nav_reCAPTCHA }}</div>
            <RecaptchaV2 @verify="submit"/>
        </div>
    </div>
</template>

<script setup lang="ts">
import {nextTick, onMounted, onUnmounted, ref} from 'vue'
import HyInput from "@/components/HyInput.vue";
import RecaptchaV2 from "@/components/RecaptchaV2.vue";
import {t} from "@/logic/config";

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
const promptEl = ref<HTMLElement | null>(null)
let previouslyFocused: HTMLElement | null = null

onMounted(() => {
    previouslyFocused = document.activeElement as HTMLElement | null
    nextTick(() => {
        const firstInput = promptEl.value?.querySelector<HTMLElement>('input, button')
        if (firstInput) firstInput.focus()
        else promptEl.value?.focus()
    })
})

onUnmounted(() => {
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
            'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
        )).filter(el => el.offsetParent !== null || el.tagName === 'IFRAME')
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

function submit(captcha: string): void {
    emit('submit', { captcha, name: name.value, email: email.value })
    emit('close')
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

    > .input.first
        margin-bottom: 10px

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

@media (prefers-contrast: more)
    #prompt
        background: $color-bg-4
        color: $color-text-main
        border: 2px solid $color-text-main

    [data-theme="dark"]
        #prompt
            background: $color-bg-dark-5
            color: $color-text-dark-main
            border-color: $color-text-dark-main
</style>
