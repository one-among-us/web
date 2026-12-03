<template>
    <transition-group class="lang-btns" tag="aside" name="list" :aria-label="t.button.controls_label" ref="containerRef" @keydown.esc="closeLangMenu" @focusout="onFocusOut">
        <div key="func-buttons" class="func-buttons">
            <ScrollButton :title="t.button.top" :aria-label="t.button.top"/>
            <ThemeButton/>
        </div>
        <button ref="langToggleBtn" type="button" key="switch-langs" class="clickable hy-button round-button switch-langs" v-on:click="() => {isShowLang = !isShowLang}"
             :title="t.button.language"
             :aria-label="t.button.language"
             :aria-expanded="isShowLang"
             aria-controls="lang-menu"
        >
            <Icon class="icon" icon="fluent-mdl2:locale-language" aria-hidden="true"/>
        </button>
        <LangButton key="lang-button" v-if="isShowLang" v-on:mouseover="() => {hovering = true}" v-on:mouseleave="unshowLang()" />
    </transition-group>
</template>

<script setup lang="ts">
import {ComponentPublicInstance, ref} from 'vue'
import ScrollButton from "@/components/buttons/ScrollButton.vue";
import ThemeButton from "@/components/buttons/ThemeButton.vue";
import LangButton from "@/components/buttons/LangButton.vue";
import {t} from "@/logic/config";
import {scheduledTask} from "@/logic/helper";
import {Icon} from "@iconify/vue";

const isShowLang = ref(false)
const hovering = ref(false)
const containerRef = ref<ComponentPublicInstance | null>(null)
const langToggleBtn = ref<HTMLButtonElement | null>(null)

function unshowLang() {
    hovering.value = false;
    scheduledTask(1000, () => {
        if (hovering.value) return;
        const el = containerRef.value?.$el as HTMLElement | undefined
        if (el && document.activeElement && el.contains(document.activeElement)) return;
        isShowLang.value = false;
    })
}

function closeLangMenu() {
    if (!isShowLang.value) return
    isShowLang.value = false
    langToggleBtn.value?.focus()
}

function onFocusOut(e: FocusEvent) {
    const el = containerRef.value?.$el as HTMLElement | undefined
    const next = e.relatedTarget as Node | null
    if (el && next && el.contains(next)) return
    isShowLang.value = false
}
</script>

<style lang="sass">
@use "@/css/colors" as *
@use "@/css/animations"
@use "@/css/motion" as *

.lang-btns
    // Fixed positioning
    position: fixed
    right: 20px
    bottom: 20px
    z-index: 50
    display: flex
    flex-direction: column
    align-items: stretch
    justify-content: stretch
    transition: all 0.5s ease


    .switch-langs
        .icon
            width: 20px
            height: 20px


    .func-buttons
        display: flex
        flex-direction: column-reverse

.list-enter-active
    transition: all .5s $ease-in-out-back

.list-leave-active
    transition: all .5s $ease-in-out-back
    position: absolute

.list-enter-from, .list-leave-to
    transition: all .25s $ease-in-out-back
    transform: translateX(269px)
</style>
