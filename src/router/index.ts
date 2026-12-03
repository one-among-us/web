import {createRouter, createWebHistory, RouteRecordRaw} from 'vue-router'
import {nextTick} from 'vue'
import {t} from '@/logic/config'

/**
 * NOTICE: WHEN YOU CHANGE ROUTES, PLEASE ALSO CHANGE tools/gen_meta.ts
 */
const routes: Array<RouteRecordRaw> = [
    {
        path: '/',
        name: 'Home',
        component: () => import("../views/Home.vue")
    },
    {
        path: '/about',
        name: 'About',
        component: () => import('../views/About.vue')
    },
    {
        path: '/profile/:userid/:lang?',
        alias: '/p/:userid/:lang?',
        name: 'Profile',
        component: () => import("../views/Profile.vue"),
        props: true
    },
    {
        path: '/profile/:userid/backup/:backup',
        alias: '/p/:userid/b/:backup',
        name: 'Channel Backup',
        component: () => import("../views/ChannelBackup.vue"),
        props: true
    },
    {
        path: '/edit-info/:userid',
        name: 'EditInfo',
        component: () => import("../views/EditInfo.vue"),
        props: true
    },
    {
        path: '/__screenshot',
        component: () => import("../views/Profile.vue"),
        props: route => ({ userid: route.query.p, screenshotMode: true })
    },
    {
        path: '/:pathMatch(.*)*',
        name: '404',
        component: () => import("../views/FourOhFour.vue")
    },
]

const router = createRouter({
    history: createWebHistory(),
    routes,

    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) return savedPosition
        if (to.hash) return { el: to.hash }
        return { top: 0 }
    }
})

router.afterEach((to, from) => {
    const baseTitle = t.a11y.site_title
    switch (to.name) {
        case 'About':
            document.title = `${t.a11y.page_about} - ${baseTitle}`
            break
        case 'EditInfo': {
            const id = String(to.params.userid ?? '')
            document.title = `${t.a11y.page_edit.replace('{id}', id)} - ${baseTitle}`
            break
        }
        case 'Channel Backup': {
            const id = String(to.params.userid ?? '')
            document.title = `${t.a11y.page_backup.replace('{id}', id)} - ${baseTitle}`
            break
        }
        case '404':
            document.title = `${t.a11y.page_404} - ${baseTitle}`
            break
        default:
            document.title = baseTitle
            break
    }

    if (from.matched.length > 0 && !to.hash) {
        nextTick(() => {
            const main = document.getElementById('main-content')
            main?.focus({ preventScroll: true })
        })
    }
})

export default router
