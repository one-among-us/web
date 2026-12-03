<template>
    <div class="ps-wrapper">
        <div id="PhotoScroll">
            <button
                ref="triggerBtn"
                type="button"
                class="photo-stack-btn unstyled-button"
                :aria-label="t.a11y.open_gallery.replace('{count}', String(photoList.length))"
                @click="openGallery"
            >
                <img v-for="(p, i) in photoList" :key="i" :src="p.url" alt="" aria-hidden="true" class="stacked photo-frame-5"
                     draggable="false"
                     :style="{
              transform: `translate(-50%, -50%) translateX(80px) rotate(${rotations[i]}deg)`,
              'z-index': photoList.length - i + 1,
              'min-width': '150px',
              'object-fit': 'cover'
            }"/>
            </button>
            <ImageViewer v-model:index="viewerIndex" :imgs="photoList"/>
        </div>
    </div>
</template>

<script setup lang="ts">
import {computed, nextTick, ref, watch} from 'vue'
import {t} from "@/logic/config";
import {rand} from "@/logic/helper";
import {ImageViewer} from "tg-blog";
import "tg-blog/dist/style.css"

export interface ViewedImage {
    url: string;
    text?: string;
    date?: string;
    fileName?: string;
}

const props = defineProps<{
    photos: string[] | string
}>()

const viewerIndex = ref<number | null>(null)
const triggerBtn = ref<HTMLButtonElement | null>(null)
const openedByKeyboard = ref(false)

function openGallery(e: MouseEvent) {
    openedByKeyboard.value = e.detail === 0
    if (!openedByKeyboard.value) {
        triggerBtn.value?.blur()
    }
    viewerIndex.value = 0
}

watch(viewerIndex, (val, oldVal) => {
    const wasOpen = oldVal !== null && oldVal >= 0
    const isClosed = val === null || val < 0
    if (wasOpen && isClosed && openedByKeyboard.value) {
        nextTick(() => triggerBtn.value?.focus())
    }
})

const photoList = computed<ViewedImage[]>(() =>
    ((typeof props.photos === 'string') ? JSON.parse(props.photos) : props.photos).map(it => ({ url: it }))
)

const rotations = computed<number[]>(() =>
    photoList.value.map(() => rand(-15, 15))
)
</script>

<style lang="sass">
@use "@/css/colors" as *

.ps-wrapper
    display: flex
    flex-direction: row
    justify-content: center

#PhotoScroll
    position: relative
    height: 200px
    width: 160px

    margin-top: 20px
    margin-bottom: 20px

    .photo-stack-btn
        display: block
        width: 100%
        height: 100%
        cursor: zoom-in
        border-radius: 8px

        &:focus-visible
            outline: none

            img.stacked:first-child
                outline: 3px solid $color-text-main
                outline-offset: 3px

    img.stacked
        position: absolute
        max-height: 180px
        max-width: 180px
        left: 0
        top: 50%
        cursor: zoom-in

[data-theme="dark"]
    #PhotoScroll .photo-stack-btn:focus-visible img.stacked:first-child
        outline-color: $color-text-dark-main

@media (forced-colors: active)
    #PhotoScroll .photo-stack-btn:focus-visible img.stacked:first-child
        outline: 3px solid Highlight


</style>
