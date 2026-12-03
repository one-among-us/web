<!-- This component credit to Vuesax (https://vuesax.com/docs/components/Input.html#label)
    I had to recreate (or copy) this component from Vuesax because, as of now (Mar 10, 2020),
    Vuesax does not support Vue 3, which I'm currently using.
 -->

<template>
    <div
        class="hy-input"
        :class="modelValue ? 'has-text' : ''"
    >
        <input
            :id="inputId"
            class="hy-input-inner"
            :value="modelValue"
            v-bind="$attrs"
            autocomplete="off"
            @input="passInput(($event.target as HTMLInputElement).value)"
        >
        <div class="hy-input-placeholder">
            <label :for="inputId">{{ placeholder }}</label>
        </div>
    </div>
</template>

<script setup lang="ts">
import {useId} from 'vue'

defineOptions({
    name: "HyInputField"
})

const inputId = useId()

defineProps<{
    modelValue?: string
    placeholder?: string
}>()

const emit = defineEmits<{
    'update:modelValue': [value: string]
    input: [value: string]
}>()

function passInput(value: string) {
    emit('update:modelValue', value)
    emit('input', value)
}
</script>

<style lang="sass" scoped>
@use "@/css/colors" as *

*
    transition: all .25s ease

.hy-input
    position: relative

.hy-input.has-text, .hy-input:focus-within
    margin-top: 20px

input
    transition: all .25s ease

    border: none
    background-color: #edf1f2
    border-radius: 15px
    padding: 0 15px

    height: 36px
    line-height: 36px

    // From ElementUI
    box-sizing: border-box
    color: #606266
    display: inline-block
    outline: 0
    width: 100%

input:focus
    padding-left: 20px

    .hy-input-placeholder
        background-color: red

// Placeholder (From Vuesax)
.hy-input-placeholder

    // Fill the entire input box
    position: absolute
    top: 0
    left: 15px
    width: 100%
    height: 100%

    // Vertical center
    display: flex
    align-items: center
    justify-content: flex-start

    // Not selectable
    user-select: none
    pointer-events: none

    font-size: .8rem
    opacity: .4
    text-align: left

// Placeholder move up when input is focused (From Vuesax)
input:focus ~ .hy-input-placeholder, .has-text .hy-input-placeholder
    left: 21px
    opacity: .8
    visibility: visible
    pointer-events: auto
    transform: translate(-10px, -70%)
    font-size: .75rem

.has-text .hy-input-placeholder
    transform: translate(-10px, -80%)

[data-theme="dark"]
    input
        background-color: hsl(35, 77%, 12%)
        color: #cdd6f4

@media (prefers-contrast: more)
    input
        background-color: $color-bg-4
        color: $color-text-main
        border: 1px solid $color-text-main

    input:focus-visible
        outline: 2px solid $color-text-main
        outline-offset: 2px

    .hy-input-placeholder
        opacity: 0.9
        color: $color-text-light

    [data-theme="dark"]
        input
            background-color: $color-bg-dark-5
            color: $color-text-dark-main
            border-color: $color-text-dark-main

        input:focus-visible
            outline-color: $color-text-dark-main

        .hy-input-placeholder
            color: $color-text-dark-light

@media (forced-colors: active)
    input:focus-visible
        outline: 2px solid Highlight
        outline-offset: 2px
</style>
