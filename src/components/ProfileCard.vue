<template>
    <div id="info" class="font-custom fbox-h" :class="{ 'has-switch': canSwitch }" v-if="p">
        <!-- Horizontal Alignment of profile pic and the rest -->
        <div id="left" class="fbox-v">
            <img :src="profileUrl" draggable="false" :alt="p.name">
            <div class="spacer"/>
            <div id="buttons" v-if="!screenshotMode">
                <div class="button-container">
                    <el-tooltip :content="t.button.flower" :show-after="1000" :disabled="flowersGiven || loading.has('flower')">
                        <button type="button" class="button anim fbox-vcenter" @click="flower"
                             :class="(flowersGiven || loading.has('flower')) ? 'disabled' : ''"
                             :aria-disabled="flowersGiven || loading.has('flower')"
                             :aria-label="flowersGiven ? t.button.flowered : t.button.flower">
                            <IEpCheck v-if="flowersGiven" aria-hidden="true"/>
                            <Icon class="iconR" icon="line-md:cake" v-else-if="isBirthday && !loading.has('flower')" aria-hidden="true"/>
                            <IEpLollipop v-else-if="!loading.has('flower')" aria-hidden="true"/>
                            <IEpLoading v-else aria-hidden="true"/>
                        </button>
                    </el-tooltip>
                    <div class="text-under-button" aria-live="polite">{{ flowerText }}<span class="sr-only"> {{ t.button.flowers_count }}</span></div>
                </div>
                <div class="button-container edit">
                    <button type="button" class="button anim fbox-vcenter" @click="edit" :aria-label="t.button.edit">
                        <IEpEdit aria-hidden="true"/>
                    </button>
                    <div class="text-under-button" aria-hidden="true">Edit</div>
                </div>
            </div>
            <div class="spacer-bottom f-grow1"/>
        </div>
        <!-- Vertical Alignment of info section -->
        <div id="right">
            <div id="name-box">
                <h1 id="name-text" :ref="setNameTextEl">{{ p.name }}</h1>
                <span id="id">@{{ p.id }}</span>
            </div>
            <div id="hr"/>
            <ul id="fields" class="f-grow1">
                <li v-for="info of p.info" :key="info[0]">
                    <span class="key">{{ info[0] }}：</span>
                    <button v-if="isBornField(info[0]) && p.solarBorn"
                            type="button"
                            class="value born-toggle"
                            @click="toggleBornDisplay"
                            :title="showSolarBorn ? '' : p.solarBorn"
                            :aria-label="showSolarBorn ? t.button.show_lunar : t.button.show_solar">
                        <transition name="born-fade" mode="out-in">
                            <span :key="showSolarBorn ? 'solar' : 'lunar'">{{ showSolarBorn ? p.solarBorn : info[1] }}</span>
                        </transition>
                    </button>
                    <span v-else class="value">{{ info[1] }}</span>
                </li>
            </ul>
            <div id="websites" v-if="p.websites?.length">
                <span id="websites-text">{{ t.nav_website }}</span>
                <span id="websites-container">
                    <!-- XXX: data does not provide a user-readable string for icon name -->
                    <a v-for="web of p.websites" :key="web[0]" :href="web[1]" target="_blank" :aria-label="web[0]">
                        <DynamicIcon :icon="web[0]"/>
                    </a>
                </span>
            </div>
        </div>

        <a class="switchButton" v-if="canSwitch" :href="target || '#'" v-on:click="onSwitchClick($event)" :aria-label="t.button.switch_profile" draggable="false">
            <SwitchButton/>
        </a>

        <img class="watermark unselectable" draggable="false" src="/favicon-large.png" alt=""/>
    </div>
</template>

<script setup lang="ts">
import {computed, ref, watch, onBeforeUnmount, nextTick} from 'vue'
import {backendHost, dataHost, replaceUrlVars, t} from "@/logic/config";
import {Person} from "@/logic/data";
import {handleBirthdayToast, handleFlowerToast} from '@/logic/easterEgg';
import {abbreviateNumber, fetchText, getResponseSync, getTodayDate, isBackendDownError, showBackendError} from "@/logic/helper";
import {BirthdayEntry, getTodayContext, isTodayBirthday} from "@/logic/birthday";
import {error, info} from '@/logic/utils';
import router from "@/router";
import {Icon} from '@iconify/vue';
import Swal from 'sweetalert2';
import {getSwalTheme} from "@/logic/theme";
import urljoin from 'url-join';

const props = withDefaults(defineProps<{
    userid: string
    p: Person
    screenshotMode?: boolean
}>(), {
    screenshotMode: false
})
const INITIAL_TARGET = '.'

const flowers = ref(0)
const flowersGiven = ref(false)
const isBirthday = ref(false)
const canSwitch = ref(false)
const target = ref<string | null>(INITIAL_TARGET)
const sourceTarget = ref(INITIAL_TARGET)
const inWarning = ref(false)
const showSolarBorn = ref(false)
const loading = ref(new Set<string>())

const flowerText = computed((): string => abbreviateNumber(flowers.value))
const profileUrl = computed((): string => replaceUrlVars(props.p.profileUrl, props.userid))

flowersGiven.value = localStorage.getItem(`last_flower_given@${props.userid}`) === getTodayDate()

fetch(urljoin(dataHost, 'birthday-list.json'))
    .then(it => it.json())
    .then(it => {
        const today = getTodayContext()
        for (const v of (it as BirthdayEntry[])) {
            if (v[0] == props.userid) {
                if (isTodayBirthday(v, today)) {
                    isBirthday.value = true
                }
            }
        }
    })

fetch(backendHost + `/flowers/get?id=${props.userid}`)
    .then(it => {
        if (!it.ok) throw new Error(String(it.status))
        return it.text()
    })
    .then(it => {
        const count = parseInt(it)
        if (!Number.isNaN(count)) {
            info(`Flowers: ${it}`)
            flowers.value = count
        }
    })
    .catch(() => {})

fetch(urljoin(dataHost, 'switch-pair.json'))
    .then(it => it.json())
    .then(it => {
        const pairs = it as [string, string][]
        for (const v of pairs) {
            if (v[0] == props.userid) {
                canSwitch.value = true
                target.value = `/profile/${v[1]}`
                sourceTarget.value = target.value
                const r = getResponseSync(urljoin(dataHost, 'trigger-list.json'));
                const l = JSON.parse(r) as string[];
                if (l.includes(v[1])) {
                    target.value = null;
                    inWarning.value = true;
                }
            }
        }
    })

function flower(): void {
    if (flowersGiven.value || loading.value.has('flower')) return

    loading.value.add('flower')
    fetchText(backendHost + `/flowers/give?id=${props.userid}`)
        .then(() => {
            flowers.value += 1
            flowersGiven.value = true
            localStorage.setItem(`last_flower_given@${props.userid}`, getTodayDate())
            handleFlowerToast(props.p.name)
            if (isBirthday.value) handleBirthdayToast(props.p.name)
        })
        .catch(async err => {
            error(err)
            if (await isBackendDownError(err)) {
                await showBackendError(err)
            }
        })
        .finally(() => loading.value.delete('flower'))
}

function onSwitchClick(e: MouseEvent) {
    if (!inWarning.value) return;
    e.preventDefault();
    switchWarn();
}

function switchWarn() {
    if (!inWarning.value) return;
    Swal.fire({
        title: t.switch_warning.title,
        text: t.switch_warning.text,
        icon: 'warning',
        showCancelButton: true,
        cancelButtonText: t.button.close,
        showCloseButton: true,
        showConfirmButton: true,
        allowOutsideClick: false,
        timer: 300000,
        timerProgressBar: true,
        iconColor: '#d20f39',
        customClass: { popup: 'view-limit-alert' },
        theme: getSwalTheme()
    }).then((result) => {
        if (result.isConfirmed) {
            target.value = sourceTarget.value;
            inWarning.value = false;
        }
    })
}

function edit(): void {
    Swal.fire({
        title: t.nav_what_to_edit,
        icon: "question",
        showConfirmButton: true,
        showCancelButton: true,
        confirmButtonText: t.nav_profile_card,
        cancelButtonText: t.nav_introduction,
        theme: getSwalTheme()
    }).then((result) => {
        if (result.isConfirmed)
            router.push(`/edit-info/${props.p.id}`);
        else if (result.dismiss === Swal.DismissReason.cancel)
            open(`https://github.com/one-among-us/data/tree/main/people/${props.userid}/page.md`)
    })
}

watch(() => props.userid, () => {
    showSolarBorn.value = false
})

function isBornField(key: string): boolean {
    return !!props.p.bornKey && key === props.p.bornKey
}

function toggleBornDisplay(): void {
    showSolarBorn.value = !showSolarBorn.value
}

const nameTextEl = ref<HTMLElement | null>(null)
let nameResizeObserver: ResizeObserver | null = null
let measureSpan: HTMLSpanElement | null = null

function getUnconstrainedWidth(text: string, referenceEl: HTMLElement, fontSizePx: number): number {
    if (!measureSpan) {
        measureSpan = document.createElement('span')
        measureSpan.style.position = 'absolute'
        measureSpan.style.visibility = 'hidden'
        measureSpan.style.whiteSpace = 'nowrap'
        measureSpan.style.pointerEvents = 'none'
        measureSpan.style.top = '-9999px'
        measureSpan.style.left = '-9999px'
        document.body.appendChild(measureSpan)
    }
    const computed = window.getComputedStyle(referenceEl)
    measureSpan.style.fontFamily = computed.fontFamily
    measureSpan.style.fontWeight = computed.fontWeight
    measureSpan.style.letterSpacing = computed.letterSpacing
    measureSpan.style.fontSize = `${fontSizePx}px`
    measureSpan.textContent = text
    return measureSpan.getBoundingClientRect().width
}

function fitName(): void {
    const el = nameTextEl.value
    if (!el) return
    const parent = el.parentElement
    if (!parent) return

    if (parent.clientWidth <= 0) return

    const name = props.p?.name
    if (!name) return

    // Base font size is 1.7em relative to parent (#right)
    const parentFontSize = parseFloat(window.getComputedStyle(parent).fontSize) || 16
    const baseFontSizePx = parentFontSize * 1.7

    // Account for el's own margin-right inside the flex row
    const elMarginRight = parseFloat(window.getComputedStyle(el).marginRight) || 0
    const availableWidth = parent.clientWidth - elMarginRight

    // Measure full unconstrained width at 1.7em
    const fullWidth = getUnconstrainedWidth(name, el, baseFontSizePx)

    if (fullWidth <= availableWidth) {
        // Name fits at original 1.7em - keep it large!
        el.style.fontSize = ''
    } else {
        // Only scale down when it overflows available space
        // Use a larger safety margin (-12px) so the name doesn't get clipped by the avatar frame
        const scale = (availableWidth - 12) / fullWidth
        const targetPx = Math.max(parentFontSize * 0.85, baseFontSizePx * scale)
        el.style.fontSize = `${targetPx}px`
    }
}

function setNameTextEl(el: any): void {
    nameTextEl.value = el
    if (el) {
        nextTick(() => {
            // Run once fonts may already be loaded
            fitName()
            // Also run after fonts are definitely loaded (custom font may not be ready yet)
            document.fonts.ready.then(() => fitName())
            if (typeof ResizeObserver !== 'undefined' && el.parentElement) {
                nameResizeObserver?.disconnect()
                nameResizeObserver = new ResizeObserver(() => fitName())
                nameResizeObserver.observe(el.parentElement)
            }
        })
    } else {
        nameResizeObserver?.disconnect()
    }
}

onBeforeUnmount(() => {
    nameResizeObserver?.disconnect()
    if (measureSpan && measureSpan.parentNode) {
        measureSpan.parentNode.removeChild(measureSpan)
        measureSpan = null
    }
})

watch(() => props.p?.name, () => nextTick(fitName))
watch(() => props.userid, () => nextTick(fitName))
</script>

<style lang="sass" scoped>
@use "@/css/global" as *

div:has(.view-limit-alert)
    backdrop-filter: blur(10px)

// Screenshot mode
.screenshot #info
    border-radius: 0
    width: 600px
    height: 314px
    animation: none

    justify-content: center
    align-items: center

    font-size: 1.1em
    filter: none

    #left img
        height: 150px
        width: auto

    img.watermark
        height: 250px

.switchButton
    position: absolute
    width: 24px
    height: 24px
    bottom: 20px
    right: 20px

.switchButton:hover
    transform: translate(-1px, -1px)
    filter: drop-shadow(2px 2px 0.75px rgba(166, 134, 89, 0.32))

#info
    width: 100%
    background-color: $color-bg-6
    filter: drop-shadow(0 2px 5px rgba(166, 134, 89, 0.42))
    border-radius: 24px
    animation: fade-in-top 1s 0s ease

    .button svg
        width: 20px
        height: 20px

    // Watermark
    position: relative

    img.watermark
        position: absolute
        z-index: 1
        opacity: 0.08
        height: 90%
        right: 20px
        bottom: 20px
        transform: rotate(13deg)
        pointer-events: none

#right
    display: flex
    flex-direction: column

    flex-grow: 1
    text-align: left
    margin-top: 20px
    margin-right: min(5vw, 50px)
    margin-bottom: 20px
    min-height: 200px
    overflow: hidden

    #name-box
        line-height: normal
        display: flex
        align-items: flex-start
        flex-wrap: wrap-reverse
        white-space: nowrap
        text-overflow: ellipsis

        #name-text
            font-size: 1.7em
            font-weight: bold
            margin: 0 8px 0 0

    #hr
        width: 100%
        height: 2px
        background-color: $color-text-main
        border-radius: 1px

    #fields
        font-size: 1.1em
        padding: 0
        display: flex
        flex-direction: column
        flex-wrap: wrap
        margin: 10px 0

        li
            margin-left: 20px

            .key
                font-weight: bold

            .born-toggle
                cursor: pointer
                background: none
                border: none
                padding: 0
                margin: 0
                font: inherit
                color: inherit
                text-align: left
                display: inline

                &:hover
                    opacity: 0.7

                &:focus-visible
                    outline: 2px solid currentColor
                    outline-offset: 2px
                    border-radius: 2px

// Born date toggle animation
.born-fade-enter-active, .born-fade-leave-active
    transition: opacity 0.2s ease, transform 0.2s ease

.born-fade-enter-from
    opacity: 0
    transform: translateY(-4px)

.born-fade-leave-to
    opacity: 0
    transform: translateY(4px)

#right
    #websites
        display: flex
        gap: 10px

        #websites-text
            font-weight: bold
            min-width: 40px

        #websites-container
            display: flex
            gap: 10px
            flex-direction: row
            align-items: flex-start
            align-content: flex-start
            flex-wrap: wrap

            a
                color: $color-text-main
                text-decoration: none
                display: inline-flex
                align-items: center

#left
    margin-left: min(5vw, 60px)
    margin-right: min(5vw, 50px)
    height: unset

    img
        border: 9px solid #ffffffdd
        outline: 2px solid $color-text-main
        $length: max(110px, min(15vw, 150px))
        height: $length
        width: $length
        transition: all .25s ease
        transform: rotate(-15deg)

    .spacer
        min-height: 30px
        flex-grow: 2

    #buttons
        margin-bottom: 10px

        .button-container
            display: inline-flex
            flex-direction: column

        .button-container + .button-container
            margin-left: 20px

        .button
            box-sizing: content-box
            display: inline-flex
            align-items: center
            font-size: 20px
            width: 40px
            height: 40px
            padding: 0
            border: 2px solid $color-text-main
            color: $color-text-main
            border-radius: 15px
            background: $color-bg-5

        .button.disabled
            cursor: not-allowed

        .button.disabled:hover
            transform: none
            box-shadow: none

// Phone layout: left becomes top and right becomes bottom
@media screen and (max-width: 570px)
    #info
        flex-direction: column

        &.has-switch #right
            margin-left: 36px

    #left
        flex-direction: row

        #buttons
            display: flex
            position: absolute
            bottom: 0
            right: 20px

        img
            transform: rotate(15deg)
            position: absolute
            top: 0
            right: -5px

        .spacer-bottom
            flex-grow: 0

        .spacer
            display: none


    #right
        margin-left: 20px
        margin-right: 20px

        // Leave space for the profile pic
        #name-box
            max-width: calc(100% - 100px)
            overflow: hidden
            text-justify: inter-word

            #name-text, #id
                min-width: 0
                overflow: hidden
                text-overflow: ellipsis

        // Hide li dots
        #fields li
            list-style-type: none
            margin-left: 0
            overflow: hidden
            text-justify: inter-word

            // Wrap text
            .value
                //word-break: break-all
                text-justify: inter-word

        #fields
            max-width: calc(100% - 15px)
            text-indent: 3.25em hanging

        #fields > li:first-child, #fields > li:nth-child(2)
            max-width: calc(100% - 105px)
            overflow: hidden
            text-justify: inter-word

        #websites
            max-width: calc(100% - 100px)

            #websites-container
                max-width: calc(100% - 1em)

    .switchButton
        position: absolute
        left: 5px
        top: 32px

// Even smaller screen
@media screen and (max-width: 400px)
    #profile-page
        // overflow hack
        // https://stackoverflow.com/questions/6421966/css-overflow-x-visible-and-overflow-y-hidden-causing-scrollbar-issue
        overflow: hidden
        margin: -50px 0 0
        padding: 50px 0 0

        #content, #comments
            margin: 10px

    #info
        margin-right: 0
        margin-left: 0
        border-radius: 0

        &.has-switch #right
            margin-left: 36px

    #right
        margin-left: 18px
        margin-right: 14px

        #name-box
            // Avatar is 80-110px + right:14px + rotation 15deg adds ~10-15px more.
            // Total visual intrusion from right: ~110px, so subtract 120px for safety.
            max-width: calc(100% - 120px)

        #fields > li:first-child
            max-width: calc(100% - 130px)

        #websites
            max-width: calc(100% - 135px)

    #left
        img
            $length: clamp(80px, 27.5vw, 110px)
            height: $length
            width: $length
            border-width: clamp(5px, 2vw, 8px)
            top: 8px
            right: 14px

        #buttons
            right: 12px
            bottom: 0.5em

            .button-container + .button-container
                margin-left: 10px

            .button-container
                flex-direction: row
                align-items: center
                gap: 5px

            .button
                font-size: 15px
                width: 30px
                height: 30px

// Very small screen (<= 320px)
@media screen and (max-width: 320px)
    #info
        &.has-switch #right
            margin-left: 32px

    #right
        margin-left: 14px
        margin-right: 10px

        #name-box
            // Avatar ~88px + right:14px + 15° rotation extends ~23px further left = ~125px from right.
            // Subtract 130px so name box never reaches avatar territory.
            max-width: calc(100% - 130px)

        #fields
            text-indent: 0

        #fields > li:first-child
            max-width: calc(100% - 130px)

        #websites
            max-width: calc(100% - 75px)

    #left
        #buttons
            flex-direction: column
            align-items: flex-start
            gap: 4px
            bottom: 8px
            right: 10px

            .button-container + .button-container
                margin-left: 0

[data-theme="dark"]
    #info
        background-color: $color-bg-dark-6

    #right
        #hr
            color: $color-text-dark-main

        #websites
            #websites-container
                a
                    color: $color-text-dark-main

    #left
        img
            border-color: #f5e0dc45
            outline-color: $color-text-dark-main
        #buttons
            .button
                background: $color-bg-dark-5
                border: 2px solid $color-text-dark-main
                color: $color-text-dark-main
</style>
