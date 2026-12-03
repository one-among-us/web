<template>
    <div id="TdorComments" class="introduction">
        <!-- Add comment textbox -->
        <transition name="collapse">
            <div id="add-comment" v-show="showInputArea">
        <textarea id="comment-textarea" v-model="textInput" :placeholder="t.nav_comment_placeholder"
                  :aria-label="t.nav_comment_placeholder" @input="resizeInput" ref="input"/>
                <div id="send-comment-btn" v-if="textInput.length > 0">
                    <span class="char-count unselectable">{{ textInput.length }} {{ t.nav_comment_status }}</span>
                    <button type="button" @click="btnSend" class="unstyled-button" :aria-label="t.nav_submit">
                        <IFasPaperPlane class="icon" aria-hidden="true"/>
                    </button>
                </div>
                <MarkdownTooltip text-area-id="comment-textarea"></MarkdownTooltip>
            </div>
        </transition>

        <SubmitPrompt v-if="showCaptchaPrompt" @submit="submitRequest" @close="showCaptchaPrompt = false"/>
    </div>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import MarkdownTooltip from "@/components/MarkdownTooltip.vue";
import SubmitPrompt, {CaptchaResponse} from "@/components/SubmitPrompt.vue";
import {backendHost, t} from "@/logic/config";
import {Person} from "@/logic/data";
import {fetchText} from "@/logic/helper";
import {error, info} from "@/logic/utils";
import Swal from 'sweetalert2';
import {getSwalTheme} from "@/logic/theme";
import {initSpoilers} from "tg-blog";

defineOptions({
    name: 'TdorCommentsView'
})

const input = ref<HTMLTextAreaElement | null>(null)
const textInputCache = ref("")
const textInputKey = `draft-tdor`

const showCaptchaPrompt = ref(false)
const p = { id: "tdor" } as Person
const showInputArea = ref(true)

textInputCache.value = localStorage.getItem(textInputKey) ?? ""

const textInput = computed({
    get: () => textInputCache.value,
    set: (s: string) => {
        textInputCache.value = s
        localStorage.setItem(textInputKey, s)
    }
})

function btnSend() {
    showCaptchaPrompt.value = true
}

function submitRequest(captchaResponse: CaptchaResponse) {
    showCaptchaPrompt.value = false

    const params = { id: p.id, content: textInput.value, ...captchaResponse }
    info(params)

    Swal.fire({
        title: t.nav_comment_submit,
        showConfirmButton: false,
        icon: null,
        theme: getSwalTheme(),
        didOpen: (() => {
            Swal.showLoading(null);
            fetchText(backendHost + '/comment/add', { method: 'POST', params })
                .then(() => {
                    textInput.value = "";
                    Swal.fire({
                        title: t.nav_success,
                        text: t.nav_success_text_reply,
                        icon: 'success',
                        timer: 5000,
                        timerProgressBar: true,
                        showConfirmButton: true,
                        confirmButtonText: t.nav_ok_1,
                        showCloseButton: true,
                        theme: getSwalTheme()
                    })
                })
                .catch(err => {
                    error(err);
                    Swal.fire({
                        title: t.nav_failed,
                        text: t.nav_fail_reason + err.message,
                        icon: 'error',
                        timer: 5000,
                        timerProgressBar: true,
                        showConfirmButton: false,
                        showCloseButton: false,
                        theme: getSwalTheme()
                    })
                })
        })
    })
}

function resizeInput() {
    const el = input.value
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${el.scrollHeight + 18}px`
}

onMounted(() => {
    resizeInput()
    initSpoilers()
})
</script>

<style lang="sass">
@use "sass:color"
@use "@/css/global" as *

.divp
    margin: 0.65em 0
    line-height: 1.6

.comment
    @extend .divp

    .from
        color: $color-text-light
        margin-left: 10px

    .from.anonymous
        color: var(--oau-text-anonymous, #{color.adjust(rgba(166, 134, 89, 0.84), $lightness: 20%)})

    .replies
        .reply-title
            font-size: 0.7em
            color: $color-text-light

        margin-top: 0.3em
        padding: 0.5em 20px

        background: $color-bg-5
        border-radius: 5px 10px 10px 5px
        border-left: 3px solid #ba8746

        // Gap between replies
        > .reply + .reply
            margin-top: 0.5em


#add-comment
    margin: 20px auto 50px

    textarea
        font-family: $font
        width: 100%
        // min-height: 4rem
        background: rgba(0, 0, 0, 0.05)
        color: $color-text-main
        border-radius: 10px

        overflow-y: hidden
        resize: none

        border: none
        padding: 10px
        box-sizing: border-box

        outline: 0 solid white

    textarea:focus-visible
        outline: 1px solid $color-text-light
    //outline: none

    textarea::placeholder
        color: $color-text-light
        opacity: 0.5

    position: relative

    #send-comment-btn
        position: absolute
        right: 10px
        bottom: 10px
        color: $color-text-special

        display: flex
        align-items: center

        .char-count
            font-size: 10px
            color: $color-text-light
            margin-right: 5px

.btn
    display: flexbox
    background: $color-bg-6
    border-radius: 20px
    border-style: solid
    border-width: 1px
    border-color: $color-text-light
    padding: 10px
    width: fit-content
    gap: 8px
    align-items: center
    color: $color-text-main

    filter: drop-shadow(0 2px 3px rgba(188 140 68 / 0.2))

    .iconR
        font-size: 2em
        color: rgba(188 140 60 / 0.5)
        background: transparent
        font-family: 'Hua', '851', 'STXINGKA', Avenir, Helvetica, Arial, sans-serif
        display: inline-block

    .textR
        font-size: 1.65em
        margin-left: 10px
        font-family: '851'
        vertical-align: middle
        display: inline-block
        padding-bottom: 0.6rem

.shadow:hover
    box-shadow: 15px 15px 15px -5px rgba(166 134 89 / 0.3)
    border-color: $color-text-special

[data-theme="dark"]
    .comment
        .from
            color: $color-text-dark-light

        .from.anonymous
            color: var(--oau-text-dark-anonymous, #{color.adjust(rgba(255, 225, 185, 0.9), $lightness: -20%)})

        .replies
            .reply-title
                color: $color-text-dark-light !important

            background: $color-bg-dark-5 !important

    #add-comment
        textarea
            background: rgba(255, 255, 255, 0.05) !important
            color: $color-text-dark-main !important

        textarea::placeholder
            color: $color-text-dark-light !important

        #send-comment-btn
            color: $color-text-dark-special

            .char-count
                color: $color-text-dark-main

    .btn
        background: $color-bg-dark-6
        border-color: $color-text-dark-light
        color: $color-text-dark-main

@media (prefers-contrast: more)
    #add-comment
        textarea
            border: 1px solid $color-text-main
            background: $color-bg-4

        textarea::placeholder
            opacity: 1

    [data-theme="dark"]
        #add-comment
            textarea
                border: 1px solid $color-text-dark-main
                background: $color-bg-dark-5 !important

            textarea::placeholder
                opacity: 1
</style>
