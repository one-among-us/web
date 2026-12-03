<template>
    <a href="#main-content" class="skip-link">{{ t.a11y.skip_to_content }}</a>
    <Divider height="5px"/>
    <header id="title" class="fbox-vcenter unselectable" v-if="['Home', 'About'].includes(String(route.name))">
        <h1 id="title-txt" v-if="!uwu">那些秋叶</h1>
        <div id="title-sub" v-if="!uwu">One Among Us</div>
        <template v-else>
            <h1 class="sr-only">那些秋叶 - One Among Us</h1>
            <img src="/kawaii.oau.png" class="kawaii" alt="One Among Us 秋の葉ものがたり"/>
        </template>
    </header>

    <nav id="nav" class="fbox-vcenter unselectable" :aria-label="t.a11y.nav_label">
        <div>
            <router-link class="router-link" to="/">{{ t.nav_home }}</router-link>
            <router-link class="router-link" to="/about">{{ t.nav_contact }}</router-link>
        </div>
    </nav>

    <router-view id="router"/>

    <Divider height="5px"/>

    <GlobalButton/>
    <Sakura :count="50" v-if="!reducedMotion && !route.path.startsWith('/__screenshot') && (isTdorPeriod() || (isEaster() && !shouldShowFireworks() && (gaussian() < 0.36)))"/>
    <Fireworks :count="6" v-if="!reducedMotion && !route.path.startsWith('/__screenshot') && shouldShowFireworks()"/>
</template>

<script setup lang="ts">
import {onMounted, onUpdated, ref} from 'vue'
import {useRoute} from 'vue-router'
import GlobalButton from "@/components/buttons/GlobalButton.vue";
import Divider from "@/components/divider.vue";
import Sakura from "@/components/Sakura.vue";
import Fireworks from "@/components/Fireworks.vue";
import {transColors} from "@/logic/constants";
import {isEaster} from "@/logic/easterEgg";
import {gaussian, isTdovPeriod, isTdorPeriod} from "@/logic/helper";
import {applyTheme, getTheme} from "@/logic/theme";
import {info, logPrefixCss} from "@/logic/utils";
import {isUwU} from "@/logic/uwu";
import {applyDocumentLang, getLang, t} from './logic/config';

const route = useRoute()
const uwu = isUwU()
const reducedMotion = ref(
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
)

if (!localStorage.getItem('showBtn'))
    localStorage.setItem('showBtn', '1')

function shouldShowFireworks(): boolean {
    return isTdovPeriod() && (getTheme() == 'dark')
}

onMounted(() => {
    info(`One Among Us - Web Frontend loaded`)
    console.log(`%c %c %c %c %c `,
        ...transColors.map(c => `background: ${c}; padding: 40px 20px;`)
    )
    console.log(`%c🐱%c 请不要用调试器做奇怪的事情 qwq\n%c(^ 这里有猫猫看着你哦)`,
        'font-size: 1.5em; background: #fdf6ec; color: #E6A23C;' + logPrefixCss,
        'font-size: 1.5em; color: #ff8373',
        'color: pink; line-height: 1.5em'
    )

    const appEl = document.getElementById("app")
    if (appEl) appEl.dataset.lang = getLang()
    applyDocumentLang()
    applyTheme()
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        applyTheme();
    })
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
        reducedMotion.value = e.matches
    })
})

onUpdated(() => {
    const title = document.getElementById("title")
    if (uwu && title) title.style.minHeight = "300px"
})
</script>

<!-- Global Style -->
<style lang="sass">
@use "@/css/animations"
@use "@/css/global" as *
@use "@/css/fonts/BackIcon.css"
@use "@/css/markdown"

*
    transition: all 0.25s cubic-bezier(0.35, 0, 0.72, 0.22)

#app
    font-family: $font
    -webkit-font-smoothing: antialiased
    -moz-osx-font-smoothing: grayscale
    text-align: center
    color: $color-text-main

    // Max width and center
    max-width: 900px
    margin: auto

    // Vertical flex box
    display: flex
    flex-flow: column
    height: 100vh

    &[data-lang="en"]
        font-family: $font-en

[data-theme="dark"]
    body
        background: #181825

    #app
        color: $color-text-dark-main

@media (prefers-contrast: more)
    [data-theme="dark"]
        body
            background: #000000
</style>

<!-- Scoped Style -->
<style lang="sass" scoped>
@use "@/css/colors" as *

// Title
#title
    background-color: $color-bg-5
    min-height: 250px
    height: fit-content

    #title-txt
        font-size: x-large
        font-weight: normal
        margin: 0

    #title-sub
        color: $color-text-light

// Navigation bar
#nav
    background-color: $color-bg-6
    min-height: 40px

    a
        text-decoration: none
        margin: 15px
        font-size: 15px
        color: $color-text-main

        &.router-link-exact-active
            color: $color-text-special

.kawaii
    width: 100%
    height: 300px
    margin: auto
    object-fit: contain

// Content
#router
    flex: 3
    padding: 20px 0 350px
    background-color: $color-bg-4

.router-link
    position: relative
    z-index: 100

[data-theme="dark"]
    #title
        background-color: $color-bg-dark-5

        #title-sub
            color: $color-text-dark-light

    #nav
        background-color: $color-bg-dark-6

        a
            color: $color-text-dark-main

            &.router-link-exact-active
                color: $color-text-dark-special

    #router
        background-color: $color-bg-dark-4

@media (prefers-contrast: more)
    #nav a
        text-decoration: underline
        text-underline-offset: 3px
</style>
