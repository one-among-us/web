<template>
    <div>
        <div id="home" :class="clicked ? 'clicked' : ''">
            <main id="main-content" tabindex="-1">

                <!-- If needed, delete 3 lines below. -->

                <article class="introduction markdown-content" v-html="tdorCommentView" v-if="isShowCommentsEntry()"></article>

                <article class="introduction markdown-content" v-html="tdorTop" v-if="!isDeadlinePassed()"></article>

                <TdorComments v-if="!isDeadlinePassed()"/>

                <article class="introduction markdown-content" v-html="htmlTop"></article>

                <div class=randomButtons>
                    <RandomPerson class="randomP"/>
                    <BirthdayButton class="randomP" v-for="i of birthdayList" :key="i[0]" :id="i[0]" :name="i[1]"/>
                </div>

                <div class="search-bar">
                    <Icon class="search-icon" icon="mynaui:search-hexagon" aria-hidden="true"/>
                    <input class="search-input" v-model="searchKey" v-on:input="updateSearch" :placeholder="t.a11y.search_placeholder" :aria-label="t.a11y.search_placeholder" />
                    <VueDatePicker range model-auto class="search-date" :placeholder="t.a11y.date_range_placeholder"
                                   v-model="dateRange" @update:model-value="updateSearch" :aria-labels="{ input: t.a11y.date_range_placeholder }" :time-config="{ enableTimePicker: false }"/>
                    <button type="button" class="layout-toggle" @click="toggleLayout"
                            :title="isGridLayout ? t.a11y.switch_to_list : t.a11y.switch_to_grid"
                            :aria-label="isGridLayout ? t.a11y.switch_to_list : t.a11y.switch_to_grid"
                            :aria-pressed="!isGridLayout">
                        <Icon :icon="isGridLayout ? 'mynaui:list' : 'mynaui:grid'" aria-hidden="true" />
                    </button>
                </div>

                <div class="sr-only" aria-live="polite" aria-atomic="true">{{ searchStatus }}</div>

                <Loading v-if="isLoading"/>

                <transition-group id="profiles" class="unselectable" :class="{ 'grid-layout': isGridLayout, 'list-layout': !isGridLayout }" v-if="people" name="profiles" tag="div" role="list">
                    <div class="profile" v-for="p in people" :key="p.id" role="listitem">
                        <!-- Grid Layout -->
                        <template v-if="isGridLayout">
                            <div class="back" aria-hidden="true"/>
                            <transition name="fade" @after-leave="() => switchPage(p)">
                                <div class="front" v-if="clicked !== p.name" aria-hidden="true">
                                    <canvas v-bind:id="p.id + '-canvas'" class="blur clickable"></canvas>
                                    <img :src="profileUrl(p)" draggable="false" alt="" class="profile-image clickable"
                                         @click.exact="() => { if (!clicked) { clicked = p.name; } return false }"
                                         v-on:load="isLoading = false">
                                </div>
                            </transition>
                            <a :href="`/profile/${p.id}`"
                               @click.exact.prevent.stop="() => { if (!clicked) { clicked = p.name; } return false }"
                               @keydown="(e) => handleProfileKeyDown(e, p)"
                               :aria-label="p.name"
                               class="profile-link"></a>
                            <div class="name font-custom" ref="bookmarkTexts" aria-hidden="true">{{ p.name }}</div>
                            <div class="bookmark" ref="bookmark" aria-hidden="true"/>
                        </template>

                        <!-- List Layout -->
                        <template v-else>
                            <div class="profile-card-content" aria-hidden="true">
                                <div class="avatar-container">
                                     <div class="back"/>
                                     <transition name="fade" @after-leave="() => switchPage(p)">
                                         <div class="front" v-if="clicked !== p.name">
                                             <canvas v-bind:id="p.id + '-canvas'" class="blur clickable"></canvas>
                                             <img :src="profileUrl(p)" draggable="false" alt="" class="profile-image clickable"
                                                  @click.exact.prevent.stop="() => { if (!clicked) { clicked = p.name; } return false }"
                                                  v-on:load="isLoading = false">
                                         </div>
                                     </transition>
                                </div>
                                <div class="profile-info">
                                    <div class="name font-custom">{{ p.name }}</div>
                                    <div class="description" v-if="getPersonDesc(p)">{{ getPersonDesc(p) }}</div>
                                </div>
                            </div>
                            <a :href="`/profile/${p.id}`"
                               @click.exact.prevent.stop="() => { if (!clicked) { clicked = p.name; } return false }"
                               @keydown="(e) => handleProfileKeyDown(e, p)"
                               :aria-label="getProfileAriaLabel(p)"
                               class="profile-link-overlay"></a>
                        </template>
                    </div>

                    <!-- TODO: "Add" button -->
                    <div class="profile add-profile" v-if="showAdd">
                        <template v-if="isGridLayout">
                            <div class="back add fbox-vcenter">+</div>
                        </template>
                        <template v-else>
                            <div class="avatar-container">
                                <div class="back add fbox-vcenter">+</div>
                            </div>
                            <div class="profile-info">
                                <div class="name">Add profile</div>
                            </div>
                        </template>
                    </div>
                </transition-group>
            </main>

            <footer class="introduction markdown-content" v-html="htmlBottom"></footer>
        </div>
    </div>
</template>

<script setup lang="ts">
import {computed, onMounted, onUpdated, ref} from 'vue'
import htmlBottomEn from "@/assets/home-bottom.en.md";
import htmlBottomRaw from "@/assets/home-bottom.md";
import htmlBottomHant from "@/assets/home-bottom.zh_hant.md";
import htmlTopEn from "@/assets/home-top.en.md";
import htmlTopRaw from "@/assets/home-top.md";
import htmlTopHant from "@/assets/home-top.zh_hant.md";
import tdorCommentViewEn from "@/assets/tdor-comments-head.en.md";
import tdorCommentViewHant from "@/assets/tdor-comments-head.zh_hant.md";
import tdorCommentViewRaw from "@/assets/tdor-comments-head.md";
import tdorTopEn from "@/assets/tdor-top.en.md";
import tdorTopRaw from "@/assets/tdor-top.md";
import tdorTopHant from "@/assets/tdor-top.zh_hant.md";
import BirthdayButton from '@/components/buttons/BirthdayButton.vue'
import Loading from '@/components/Loading.vue';
import RandomPerson from '@/components/RandomPerson.vue';
import {dataHost, getLang, peopleUrl, replaceUrlVars, t} from "@/logic/config";
import {Person, PersonMeta} from "@/logic/data";
import {fitText} from "@/logic/dom_utils";
import {handleEasterEgg, isEaster} from "@/logic/easterEgg";
import {
    fetchWithLang,
    gaussian,
    gaussian_shuffle,
    getResponseSync,
    handleIconFromString,
    randint,
    scheduledLoopTask,
    shuffle,
} from "@/logic/helper";
import {BirthdayEntry, getTodayContext, isTodayBirthday} from "@/logic/birthday";
import {info} from '@/logic/utils';
import {isUwU, UwU} from "@/logic/uwu";
import {viaBalloon} from "@/logic/viaFetch";
import router from "@/router";
import TdorComments from "@/views/TdorComments.vue";
import {Icon} from "@iconify/vue";
import { VueDatePicker } from '@vuepic/vue-datepicker'
import {decode} from 'blurhash'
import urljoin from "url-join";

defineOptions({
    name: 'HomeView'
})

const clicked = ref('')
const showAdd = ref(false)
const isLoading = ref(true)

const lang = getLang()
const tdorTop = handleIconFromString(lang === 'zh_hans' ? tdorTopRaw : (lang === 'zh_hant' ? tdorTopHant : tdorTopEn));
const tdorCommentView = handleIconFromString(lang === 'zh_hans' ? tdorCommentViewRaw : (lang === 'zh_hant' ? tdorCommentViewHant : tdorCommentViewEn));
const htmlTop = handleIconFromString(lang === 'zh_hans' ? htmlTopRaw : (lang === 'zh_hant' ? htmlTopHant : htmlTopEn));
const htmlBottom = handleIconFromString(lang === 'zh_hans' ? htmlBottomRaw : (lang === 'zh_hant' ? htmlBottomHant : htmlBottomEn));

const people = ref<PersonMeta[]>([])
const fullPeople = ref<PersonMeta[]>([])
const searchKey = ref('')
const dateRange = ref<any[]>([])
const isShuffle = ref(false)
const probabilities = ref<any>(null)
const groups = ref<string[][]>([])

const isGridLayout = ref(true)
const birthdayList = ref<[string, string][]>([])

const bookmarkTexts = ref<HTMLDivElement[]>([])
const bookmark = ref<HTMLDivElement[]>([])

function isDeadlinePassed(): boolean {
    return true;
}

function isShowCommentsEntry(): boolean {
    return false;
}

function fitBookmarkTexts() {
    if (isGridLayout.value && bookmark.value?.length > 0) {
        if (bookmark.value[0]) {
            const width = bookmark.value[0].offsetWidth - 10
            for (const b of bookmarkTexts.value) fitText(b, { width })
        }
    }
}

function createGroups(peopleList: PersonMeta[]): PersonMeta[][] {
    if (!groups.value?.length) {
        return peopleList.map(person => [person]);
    }

    const personToGroup = new Map<string, number>();
    groups.value.forEach((group, index) => {
        group.forEach(personId => personToGroup.set(personId, index));
    });

    const allGroups = Array.from({ length: groups.value.length }, () => [] as PersonMeta[]);

    peopleList.forEach(person => {
        const groupIndex = personToGroup.get(person.id);
        if (groupIndex !== undefined) {
            allGroups[groupIndex].push(person);
        } else {
            allGroups.push([person]);
        }
    });

    for (let groupIndex = 0; groupIndex < groups.value.length; groupIndex++) {
        if (allGroups[groupIndex].length > 1) {
            const order = new Map(groups.value[groupIndex].map((id, idx) => [id, idx] as [string, number]));
            allGroups[groupIndex].sort((a, b) => (order.get(a.id) as number) - (order.get(b.id) as number));
        }
    }

    return allGroups;
}

function sortPeople(peopleList: PersonMeta[]): PersonMeta[] {
    const groupKey = (group: PersonMeta[]) =>
        group.reduce((max, p) => (p.sortKey > max ? p.sortKey : max), '');

    const allGroups = createGroups(peopleList)
        .filter(group => group.length > 0);

    const normalGroups: PersonMeta[][] = [];
    const zeroGroups: PersonMeta[][] = [];

    allGroups.forEach(group => {
        const latestSortKey = groupKey(group);

        if (latestSortKey === "0") {
            zeroGroups.push(group);
        } else {
            normalGroups.push(group);
        }
    });

    normalGroups.sort((a, b) => groupKey(b).localeCompare(groupKey(a)));

    const result = normalGroups.flat();

    zeroGroups.forEach(zeroGroup => {
        const insertPos = randint(0, result.length - 1);
        result.splice(insertPos, 0, ...zeroGroup);
    });

    return result;
}

function initHomeData() {
    const savedLayout = localStorage.getItem('isGridLayout');
    if (savedLayout !== null) {
        isGridLayout.value = JSON.parse(savedLayout);
    }

    info(`Language: ${lang}`)
    handleEasterEgg();
    probabilities.value = JSON.parse(getResponseSync(urljoin(dataHost, 'probabilities.json')))
    groups.value = JSON.parse(getResponseSync(urljoin(dataHost, 'groups.json')))
    fetchWithLang(urljoin(dataHost, 'people-home-list.json'))
        .then(it => it.text())
        .then(it => {
            isShuffle.value = isEaster() && (gaussian() < 0.35)
            fullPeople.value = JSON.parse(it)
            for (const v of fullPeople.value) {
                if (Object.keys(probabilities.value).includes(v.id)) {
                    const p = parseFloat(probabilities.value[v.id].toString())
                    if (Math.random() < p) {
                        people.value.push(v)
                    }
                }
                else {
                    people.value.push(v)
                }
            }
            people.value = isShuffle.value ? shuffle(people.value) : people.value
            const now = new Date();
            const pros = ((now.getDate() == 1) && (now.getMonth() + 1 == 4)) ? 0.5 : 0.05;
            const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
            if (!reducedMotion && isEaster() && (gaussian() < pros)) scheduledLoopTask(1500, () => {
                people.value = gaussian_shuffle(people.value)
            })

            fetch(urljoin(dataHost, 'blur-code.json'))
                .then(it => it.json())
                .then(it => {
                    for (const p of people.value) {
                        if (typeof (it[p.id]) !== "string") continue;
                        const pixels = decode(it[p.id], 150, 150)
                        const canvas = document.getElementById(p.id + '-canvas') as HTMLCanvasElement;
                        const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
                        const imageData = ctx.createImageData(150, 150);
                        imageData.data.set(pixels);
                        ctx.putImageData(imageData, 0, 0);
                    }
                })

            if (!isShuffle.value) {
                people.value = sortPeople(people.value);
            }
        })

    fetch(urljoin(dataHost, 'birthday-list.json'))
        .then(it => it.json())
        .then(it => {
            const today = getTodayContext()
            for (const v of (it as BirthdayEntry[])) {
                if (isTodayBirthday(v, today)) {
                    const p = JSON.parse(getResponseSync(urljoin(peopleUrl(v[0]), getLang() == 'zh_hans' ? 'info.json' : `info.${getLang()}.json`))) as Person;
                    birthdayList.value.push([v[0], p.name])
                }
            }
            console.log(birthdayList.value)
            if (birthdayList.value.length) viaBalloon()
        });
}
initHomeData()

onUpdated(() => {
    fitBookmarkTexts();
})

onMounted(() => {
    if (isUwU()) {
        UwU()
    }

    document.fonts.ready.then(() => {
        fitBookmarkTexts();
    });
})

function toggleLayout() {
    isGridLayout.value = !isGridLayout.value;
    localStorage.setItem('isGridLayout', JSON.stringify(isGridLayout.value));
}

function getPersonDesc(p: PersonMeta): string {
    if (p.desc !== undefined && typeof p.desc === 'string') {
        return p.desc;
    }
    if (p.sortKey === '0' || p.sortKey === '-1') {
        return '';
    }
    return p.sortKey || '';
}

function getProfileAriaLabel(p: PersonMeta): string {
    const desc = getPersonDesc(p);
    return desc ? `${p.name}, ${desc}` : p.name;
}

const searchStatus = computed(() => {
    if (!fullPeople.value.length) return '';
    const hasFilter = searchKey.value.trim().length > 0 || (dateRange.value && dateRange.value.length >= 2);
    if (!hasFilter) return '';
    if (people.value.length === 0) return t.a11y.search_no_results;
    return t.a11y.search_results.replace('{count}', String(people.value.length));
})

function switchPage(p: PersonMeta): void {
    info(`switchPage(${p.id})`)
    router.push(`/profile/${p.id}`)
}

function updateSearch() {
    people.value = [];
    for (const p of fullPeople.value) {
        if (p.id.trim().toLowerCase().includes(searchKey.value.trim().toLowerCase()) ||
            p.name.trim().toLowerCase().includes(searchKey.value.trim().toLowerCase())) {
            if (!dateRange.value) people.value.push(p);
            else if ((dateRange.value.length < 2)) people.value.push(p);
            else {
                const sortDate = new Date(p.sortKey)
                if ((dateRange.value[0].getTime() < sortDate.getTime()) &&
                    (dateRange.value[1].getTime() > sortDate.getTime())) {
                    people.value.push(p);
                }
            }
        }
    }
    if (!isShuffle.value) {
        people.value = sortPeople(people.value);
    }
}

function profileUrl(p: PersonMeta): string {
    return replaceUrlVars(p.profileUrl, p.id)
}

function handleProfileKeyDown(e: KeyboardEvent, p: PersonMeta) {
    if (e.key === 'Enter' || e.key === ' ') {
        if (e.key === ' ') {
            e.preventDefault();
        }
        if (!clicked.value) { clicked.value = p.name; }
    }
}
</script>

<style lang="sass" scoped>
@use "@/css/colors" as *
@use "@/css/motion" as *

// --- Global Styles & Animations ---
@keyframes blink
    0%
        opacity: 1
    50%
        opacity: 0.75
    100%
        opacity: 1

.introduction
    text-align: justify
    margin: 10px min(5vw, 40px)

.randomButtons
    display: flex
    flex-direction: row
    flex-wrap: wrap
    justify-content: center
    justify-items: center
    width: 90%
    gap: 20px
    margin: auto

.randomP
    margin: 10px 0px
    display: inline-flex

#profiles
    margin-top: 20px

.search-bar
    margin: 1rem auto
    display: flex
    flex-direction: row
    flex-wrap: nowrap
    justify-content: space-around
    align-items: center
    padding: 0 2rem

    .search-icon
        width: 28px
        height: 28px
        color: $color-text-main

    .search-input
        width: calc(50% - 68px)
        height: 26px
        color: $color-text-main
        background-color: rgba(0, 0, 0, 0.05)
        border-radius: 10px
        border: none
        outline: none
        font-size: 16px
        text-indent: 5px
        padding: 6px 30px 6px 12px

    .search-date
        width: calc(50% - 68px)
        height: 36px

    .layout-toggle
        background: transparent
        border: 1px solid rgba(128, 128, 128, 0.5)
        border-radius: 8px
        padding: 6px 10px
        color: $color-text-main
        cursor: pointer
        transition: all 0.2s ease
        font-size: 20px
        flex-shrink: 0
        display: flex
        align-items: center
        &:hover
            background: rgba(128, 128, 128, 0.1)

// --- Base styles shared by all profiles ---
.profile
    .fade-enter-active, .fade-leave-active
        transition: all .5s ease !important

    .fade-enter-from, .fade-leave-to
        opacity: 0

    &:hover .front, &:focus-within .front
        transform: rotate(2deg)

    .front, .back
        outline: 2px solid $color-text-main
        transition: all .25s ease
        overflow: hidden

    .blur
        z-index: 5
        position: absolute
        height: 150px
        top: 0
        left: 0
        animation: blink 2s ease infinite

    .profile-image
        width: 100%
        height: 100%
        z-index: 6
        position: absolute
        top: 0
        left: 0
        background: #00000000

    .back
        z-index: 2
        position: relative

    .front
        transform: rotate(10deg)
        position: absolute
        z-index: 4
        top: 0
        left: 0
        background-blend-mode: screen
        background-color: #ffffff

// --- 1. Grid Layout Styles ---
#profiles.grid-layout
    // Profile picture alignment
    .profile
        position: relative
        display: inline-block
        margin: 20px 20px 30px
        vertical-align: top
        text-align: left

    .profile-link
        position: absolute
        inset: 0
        z-index: 10
        cursor: pointer
        border-radius: 4px

        &:focus-visible
            outline: 2px solid $color-text-main
            outline-offset: 4px

    .front, .back
        border: 10px solid white
        height: 150px
        width: 150px

    .name
        margin-top: 3px
        margin-left: 15px
        text-align: left
        position: relative
        z-index: 3
        display: inline-flex
        align-items: center
        font-weight: bold

    .back.add
        outline: 2px dashed $color-text-main
        font-size: 75px
        color: gray
        background-color: #f1f1f1

    .bookmark
        border: 40px solid rgba(255, 189, 202, 0.49)
        //$border: pink
        //filter: drop-shadow(0 2px 0 $border) drop-shadow(2px 0 0 $border) drop-shadow(-2px 0 0 $border)
        border-bottom: 10px solid transparent
        // width:        100px
        width: 0
        left: 10px
        height: 10px

        position: absolute
        bottom: -15px
        z-index: 2

// --- 2. List Layout Styles ---
#profiles.list-layout
    display: grid
    grid-template-columns: repeat(3, 1fr)
    gap: 15px
    max-width: 1400px
    padding: 0 40px
    overflow: visible

    // Profile picture alignment
    .profile
        position: relative
        background: rgba(0, 0, 0, 0.03)
        border: 1px solid rgba(0, 0, 0, 0.06)
        height: 82px
        overflow: visible
        // Hover & keyboard focus animation
        &:hover, &:focus-within
            background: rgba(0, 0, 0, 0.05)
            transform: translateY(-2px)
            .front
                transform: rotate(2deg)

    .profile-card-content
        display: flex
        align-items: center
        width: 100%
        height: 100%
        gap: 15px
        pointer-events: none

    .profile-link-overlay
        position: absolute
        inset: 0
        z-index: 20
        cursor: pointer

        &:focus-visible
            outline: 2px solid $color-text-main
            outline-offset: 2px

    .avatar-container
        position: relative
        flex-shrink: 0
        height: 80px
        width: 80px
        overflow: visible
        z-index: 10

    .front, .back
        border: 5px solid white
        height: 100%
        width: 100%
        box-sizing: border-box
        position: absolute
        top: 0
        left: 0

    .profile-info
        flex: 1
        min-width: 0
        padding-right: 15px
        overflow-x: hidden

    .name
        font-size: 18px
        font-weight: bold
        white-space: nowrap
        overflow: hidden
        text-overflow: ellipsis

    .description
        margin-top: 4px
        font-size: 13px
        color: var(--oau-text-desc, rgba(112, 81, 42, 0.75))
        display: -webkit-box
        -webkit-line-clamp: 2
        -webkit-box-orient: vertical
        overflow: hidden
        text-overflow: ellipsis
        line-height: 1.3
        max-height: calc(1.3em * 2)
        word-wrap: break-word
        text-wrap: balance

    @media (max-width: 1200px)
        grid-template-columns: repeat(2, 1fr)
    @media (max-width: 768px)
        grid-template-columns: 1fr

// --- Global Transitions & Responsive ---
.profiles-move
    transition: all 0.5s $ease-in-out-cric

.profiles-enter-active .profiles-leave-active
    transition: all .5s $ease-out-cric !important

.profiles-enter-from, .profiles-leave-to
    opacity: 0
    transform: translateY(50px)


@media screen and (max-width: 440px)
    #profiles.grid-layout .profile
        .front, .back
            border: 5px solid white
            $len: 30vw
            height: $len
            width: $len

        .blur
            height: 30vw

@media screen and (max-width: 700px)
    .search-bar
        display: flex
        flex-direction: column
        gap: 0.5rem

        .search-icon
            display: none

        .search-input
            width: calc(100% - 40px)

        .search-date
            width: 100%

// --- Dark Theme ---
[data-theme="dark"]
    .layout-toggle
        color: $color-text-dark-main
        border-color: rgba(200, 200, 200, 0.3)
        &:hover
            background: rgba(255, 255, 255, 0.08)

    .back, .front
        border-color: rgba(27, 27, 32, 0.8964) !important
        outline-color: $color-text-dark-main !important

    #profiles.grid-layout
        .bookmark
            border-color: rgba(255, 189, 202, 0.25) !important
            border-bottom-color: transparent !important

    #profiles.list-layout
        .profile
            background: rgba(255, 255, 255, 0.03)
            border-color: rgba(255, 255, 255, 0.08)
            &:hover, &:focus-within
                background: rgba(255, 255, 255, 0.06)
        .profile-link-overlay:focus-visible
            outline-color: $color-text-dark-main
        .name
            color: $color-text-dark-main
        .description
            color: var(--oau-text-dark-desc, rgba(243, 184, 166, 0.7))

    .profile-link:focus-visible
        outline-color: $color-text-dark-main

    .search-bar
        .search-icon
            color: $color-text-dark-main

        .search-input
            color: $color-text-dark-main
            background: rgba(255, 255, 255, 0.05)

@media (prefers-contrast: more)
    .search-bar
        .search-input
            border: 1px solid $color-text-main
            background-color: $color-bg-4

            &:focus-visible
                outline: 2px solid $color-text-main
                outline-offset: 2px

        .layout-toggle
            border-color: $color-text-main

    #profiles.list-layout .profile
        border-color: $color-text-main
        background: $color-bg-5

    [data-theme="dark"]
        .search-bar
            .search-input
                border-color: $color-text-dark-main
                background: $color-bg-dark-5

                &:focus-visible
                    outline-color: $color-text-dark-main

            .layout-toggle
                border-color: $color-text-dark-main

        #profiles.list-layout .profile
            border-color: $color-text-dark-main
            background: $color-bg-dark-5

@media (forced-colors: active)
    .search-bar .search-input:focus-visible
        outline: 2px solid Highlight
        outline-offset: 2px
</style>
