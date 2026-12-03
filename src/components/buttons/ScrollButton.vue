<script setup lang="ts">
import {scheduledTask} from "@/logic/helper";
import {Icon} from '@iconify/vue';

function scroll() {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
        document.documentElement.style.scrollBehavior = 'smooth';
    }
    window.scrollTo({
        top: 0,
        behavior: reducedMotion ? 'auto' : 'smooth'
    });
    scheduledTask(50, () => document.documentElement.style.scrollBehavior = null);
}
</script>

<template>
    <button type="button" class="clickable hy-button round-button scrollButton" v-on:click="scroll()">
        <Icon class="icon" icon="mynaui:arrow-up" aria-hidden="true" />
    </button>
</template>

<style lang="scss">
@use "@/css/global" as *;

.scrollButton {
    .icon {
        width: 20px;
        height: 20px;
        color: $color-text-main;
    }
}

[data-theme="dark"] .icon {
    color: $color-text-dark-main;
}
</style>
