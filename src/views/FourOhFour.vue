<template>
    <main id="main-content" tabindex="-1" class="four-oh-four unselectable">
        <div class="top" aria-hidden="true"></div>
        <div role="heading" class="title" aria-level="1">404</div>
        <div class="sub">这个页面不见了</div>
        <div class="click"><a href="javascript:history.back()">返回</a></div>
        <div class="bottom" aria-hidden="true"></div>
    </main>
</template>

<script setup lang="ts">
import {onMounted} from 'vue'

onMounted(() => {
    if (window.gtag) {
        console.log("Reporting error...")
        window.gtag('event', 'exception', {
            'description': `404 Not Found: ${window.location.href}`
        });
    }
})
</script>

<style lang="sass" scoped>
@use "@/css/colors" as *

.four-oh-four
    display: flex
    flex-direction: column
    gap: 5px

    .top
        flex-grow: 1

    .title
        font-size: min(15em, 40vw)
        color: transparent
        background-color: rgb(188 140 68 / 50%)
        -webkit-background-clip: text
        text-shadow: rgba(255, 255, 255, 0.5) 0 5px 6px

    .sub, .click
        color: $color-text-light
        font-size: 1.2em

        a
            color: $color-text-special
            text-decoration: none

    .bottom
        flex-grow: 2

@media (prefers-contrast: more)
    .four-oh-four
        .title
            color: $color-text-main
            background-color: transparent
            text-shadow: none

        .click a
            text-decoration: underline
            text-underline-offset: 2px

    [data-theme="dark"]
        .four-oh-four .title
            color: $color-text-dark-main

</style>
