<template>
    <i v-if="getIcon(icon)" :class="getIcon(icon)" aria-hidden="true"></i>
    <Icon v-else-if="getIconifyIcon(icon)" :icon="getIconifyIcon(icon)" aria-hidden="true"/>
    <IFasLink v-else aria-hidden="true"/>
</template>

<script setup lang="ts">
import {fab} from "@/logic/constants";
import {Icon} from "@iconify/vue";

defineProps<{
    icon: string
}>()

function getIcon(platform: string): string | undefined {
    platform = platform.toLowerCase()
    if (fab.includes(platform)) return `fab fa-${platform}`
    if (platform.startsWith('custom-icon:')) return platform.replace('custom-icon:', '')
}

function getIconifyIcon(icon: string): string | undefined {
    if (icon.startsWith('iconify:')) return icon.replace('iconify:', '')
}
</script>
