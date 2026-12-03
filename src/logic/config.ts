import urljoin from "url-join";

export const backendHost = 'https://backend.one-among.us'
// export const backendHost = 'http://localhost:43482'
export const dataHost = 'https://data.one-among.us'
// export const dataHost = 'http://localhost:8080'
export const captchaSiteKey = '6LcbpzQdAAAAAN-J3dWZsi1t_ZRNT-ybUbmsQmH_'

export function peopleUrl(id: string): string {
    return urljoin(dataHost, 'people', id)
}

export function backupUrl(id: string, platform: string): string {
    return urljoin(peopleUrl(id), 'backup', platform, 'posts.json')
}

export function replaceUrlVars(str: string, id: string): string {
    return str
        .replace(/\${dataHost}\s*(?=\/)/g, dataHost)
        .replace(/\${dataHost}/g, dataHost)
        .replace(/\${path}\s*(?=\/)/g, peopleUrl(id))
        .replace(/\${path}/g, peopleUrl(id))
}

const zhMap = { 'zh-tw': 'zh_hant', 'zh-hk': 'zh_hant', 'zh-sg': 'zh_hans', 'zh-cn': 'zh_hans', 'en': 'en' }
export type Lang = 'zh_hans' | 'zh_hant' | 'en'
export const supportedLang: Record<Lang, string> = {
    'zh_hans': '简',
    'zh_hant': '繁',
    'en': 'En'
}

export interface LangDef {
    label: string,
    key: Lang,
    suffix: string
}

export const langDefs: LangDef[] = [
    { label: '简体中文', key: 'zh_hans', suffix: '' },
    { label: '繁體中文', key: 'zh_hant', suffix: '.zh_hant' },
    { label: 'English', key: 'en', suffix: '.en' },
]

/**
 * Get language
 *
 * @return 'zh_hans', 'zh_hant' or 'en'
 */
export function getLang(): Lang {
    if (typeof window === 'undefined') return 'en'

    // Check if page has the ?lang= query
    // This is added to assist in archiving
    const url = new URL(window.location.href)
    const lang = url.searchParams.get('lang')
    if (lang && (lang == 'zh_hans' || lang == 'zh_hant' || lang == 'en')) return lang

    if (typeof localStorage === 'undefined') return 'en'

    // Language preference set, return
    const pref = localStorage.getItem("lang")
    if (pref && (pref == 'zh_hans' || pref == 'zh_hant' || pref == 'en')) return pref

    // No language preference, infer from user agent
    const langs = navigator.languages.map(it => it.toLowerCase())

    // If user agent contains any langauges starting with en[-]
    const en = langs.filter(it => it.startsWith("en"))
    if (en.length > 0) {
        localStorage.setItem('lang', 'en')
        return 'en'
    }
    // If user agent contains any langauges starting with zh-
    const zh = langs.filter(it => it.startsWith("zh-"))
    if (zh.length > 0 && zhMap[zh[0]]) {
        localStorage.setItem('lang', zhMap[zh[0]])
        return zhMap[zh[0]]
    }

    // default
    return 'zh_hans'
}

export function setLang(name: Lang) {
    if (name in zhMap) name = zhMap[name]
    localStorage.setItem('lang', name)
    if (typeof document !== 'undefined') {
        document.documentElement.lang = getHtmlLang(name)
    }
}

export function getHtmlLang(lang: Lang = getLang()): string {
    switch (lang) {
        case 'zh_hans': return 'zh-Hans'
        case 'zh_hant': return 'zh-Hant'
        case 'en': return 'en'
    }
}

export function applyDocumentLang() {
    if (typeof document !== 'undefined') {
        document.documentElement.lang = getHtmlLang()
    }
}

export const limit = { warningLimit: 10, errorLimit: 20, cooldown: 30 }
export const balloons = { count: 40, min: -1100, max: -100, width: 900 }

export const i18n = {
    "en": {
        "nav_home": "Home",
        "nav_contact": "Contact",
        "nav_website": "Website",
        "nav_what_to_edit": "What to edit?",
        "nav_profile_card": "Profile Card",
        "nav_introduction": "Introduction",
        "nav_submit": "Submit",
        "nav_unable_submit": "Unable to submit: nothing changed",
        "nav_duplicate_key": "Duplicate key found",
        "nav_duplicate_key_text": "Duplicate key \"{key}\" in {lang}. Please fix before submitting.",
        "nav_empty_key": "Missing field name",
        "nav_empty_key_text": "A field in {lang} has a value but no name. Please add a name or clear the value.",
        "nav_ok_0": "ok",
        "nav_ok_1": "ok",
        "nav_creating_pull_request": "Working...",
        "nav_description_pull_request": "Creating Pull Request...",
        "nav_comment_submit": "Submitting...",
        "nav_success": "Success",
        "nav_failed": "Failed",
        "nav_success_text": "Thank you! We will review your changes as soon as possible.",
        "nav_success_text_reply": "Thank you! We will add your comment to the page after review.",
        "nav_success_text_reply_email": "Thank you! We will add your comment and send you an email after review.",
        "nav_fail_reason": "Reason: ",
        "nav_maintenance": "The server is currently under maintenance. Please try again later.",
        "nav_anonymous": "——Anonymous",
        "nav_will_submit": "Submit?",
        "nav_req_name": "Thank you! Your nickname, Please?",
        "nav_req_anonymous": "(You don't have to leave a nickname.)",
        "nav_reCAPTCHA": "Click the reCAPTCHA below to submit.",
        "nav_comments": "Remembrances",
        "nav_comment_placeholder": "Add a message... (Markdown supported)",
        "nav_comment_status": "chars (draft saved)",
        "nav_comment_in_reply_to": "In reply to",
        "name": "name",
        "email": "email (optional)",
        "random": "Click here to visit a random page",
        "tdor_btn": "Click here to leave your message",
        "tdor_comment": "Stand United for Surviving—2024 Transgender Remembrance Day: Collection of Letters",
        view_limit: {
            title: "Take a rest!",
            warning: "You have read so many pages, please remember to take good care of yourself~",
            error: "You have read too many pages, please take a short rest before reading more 🥺",
            dom_removed_title: "Sure",
            dom_removed: "Ok I see you removed the DOM element 🥺 I guess you can continue reading now",
        },
        easter_egg: {
            title: "Easter Egg Mode",
            enabled: " is Enabled",
            disabled: " is Disabled",
            text: "Try to touch the slice of memories?",
            all: "You achieved everything!"
        },
        loading: {
            loading: "Loading...",
            easter: [
                "Loading traces of our friends...",
                "Lollipops are being restocked...",
                "Loading stories...",
                "Looking back on the past..."
            ]
        },
        birthday: {
            birthday: "Today is {0}'s birthday!",
            happy: "Happy Birthday!"
        },
        switch_warning: {
            title: "Trigger Warning",
            text: "The entry to be switched has a strong trauma triggering factor. Please prioritize your mental state."
        },
        backup: {
            error: "Error in load page",
            back: "back",
            view: "View backup of {0}"
        },
        button: {
            light: "Light",
            dark: "Dark",
            switch_to_dark: "Switch to dark theme",
            switch_to_light: "Switch to light theme",
            top: "Go to top",
            language: "Other Languages",
            close: "Close",
            flower: "Give a flower",
            flowered: "Flower already given today",
            flowers_count: "flowers",
            edit: "Edit profile",
            show_solar: "Show solar date",
            show_lunar: "Show lunar date",
            switch_profile: "Switch to related profile",
            controls_label: "Page controls",
        },
        markdown_tooltip: {
            toolbar: "Text formatting",
            bold: "Bold",
            italic: "Italic",
            underline: "Underline",
            strikethrough: "Strikethrough",
            code: "Code",
            spoiler: "Spoiler"
        },
        info: {
            solar_born: "Solar Born",
            desc: "Description",
        },
        a11y: {
            site_title: "One Among Us",
            skip_to_content: "Skip to main content",
            nav_label: "Primary navigation",
            search_placeholder: "Search for...",
            date_range_placeholder: "Select a range",
            switch_to_list: "Switch to list layout",
            switch_to_grid: "Switch to grid layout",
            search_results: "{count} profiles shown",
            search_no_results: "No matching profiles found",
            open_gallery: "Open photo gallery ({count} photos)",
            blur_toggle: "Toggle blurred content warning",
            spoiler_toggle: "Toggle spoiler",
            field_name: "Field name",
            field_value: "Field value",
            website_name: "Platform name",
            website_url: "Website URL",
            page_about: "Contact",
            page_edit: "Edit {id}",
            page_backup: "{id} Backup",
            page_404: "Page Not Found",
        },
    },
    "zh_hans": {
        "nav_home": "首页",
        "nav_contact": "联系",
        "nav_website": "网站",
        "nav_what_to_edit": "要编辑什么呢",
        "nav_profile_card": "信息卡片",
        "nav_introduction": "简介条目",
        "nav_submit": "提交",
        "nav_unable_submit": "什么都没改怎么提交啦",
        "nav_duplicate_key": "字段名重复",
        "nav_duplicate_key_text": "{lang}中存在重复的字段名 \"{key}\"，请修正后再提交",
        "nav_empty_key": "缺少字段名",
        "nav_empty_key_text": "{lang}中有字段填了内容但没有填字段名，请补充或清空",
        "nav_ok_0": "好好好",
        "nav_ok_1": "好诶",
        "nav_creating_pull_request": "正在创建更改请求...",
        "nav_description_pull_request": "其实就是 Pull Request 啦",
        "nav_comment_submit": "正在提交留言...",
        "nav_success": "提交成功",
        "nav_failed": "提交失败",
        "nav_success_text": "谢谢你. 我们将尽快审核您的更改. ",
        "nav_success_text_reply": "谢谢你. 我们审核之后会添加到网页上.",
        "nav_success_text_reply_email": "谢谢你. 我们审核之后会给你发邮件.",
        "nav_fail_reason": "失败原因: ",
        "nav_maintenance": "服务器正在维护中，请稍后再试。",
        "nav_anonymous": "——匿名小可爱",
        "nav_will_submit": "要提交编辑嘛?",
        "nav_req_name": "谢谢你! 请留下你的昵称",
        "nav_req_anonymous": " (如果不想留名字也可以填匿名哦) ",
        "nav_reCAPTCHA": "点击下面的验证码就可以提交啦! ",
        "nav_comments": "留言",
        "nav_comment_placeholder": "添加留言... （支持 Markdown）",
        "nav_comment_status": "字（已存草稿）",
        "nav_comment_in_reply_to": "回复",
        "name": "名字",
        "email": "邮箱 (可选)",
        "random": "随机看望一位朋友",
        "tdor_btn": "填写现身日晚会来信请点这里",
        "tdor_comment": "Stand United for Surviving—2024年跨性别纪念日晚会 来信集合",
        view_limit: {
            title: "休息一下吧！",
            warning: "读太多啦！要好好照顾自己哦~",
            error: "读太多啦！页面暂停加载了哦，请休息一下再回来吧~ 🥺",
            dom_removed_title: "盯——",
            dom_removed: "好吧，看来你会编辑网页内容，那就让你继续读吧 🥺 不过也记得照顾好自己哦~",
        },
        easter_egg: {
            title: "彩蛋模式",
            enabled: "已启用",
            disabled: "已禁用",
            text: "试着去触摸那些回忆的碎片吧",
            all: "妳达成了所有成就!"
        },
        loading: {
            loading: "条目加载中...",
            easter: [
                "正在寻找朋友们的痕迹……",
                "正在补货棒棒糖……",
                "正在加载故事……",
                "正在回溯过往的时光……"
            ]
        },
        birthday: {
            birthday: "今天是{0}的生日",
            happy: "生日快乐"
        },
        switch_warning: {
            title: "创伤触发要素警告",
            text: "将要切换的条目有极强的创伤触发要素. 请优先保证自己精神状态. "
        },
        backup: {
            error: "加载页面错误... 请重试",
            back: "返回",
            view: "查看{0}备份"
        },
        button: {
            light: "亮色",
            dark: "暗色",
            switch_to_dark: "切换到暗色主题",
            switch_to_light: "切换到亮色主题",
            top: "回到顶部",
            language: "其他语言",
            close: "关闭",
            flower: "献花",
            flowered: "今日已献花",
            flowers_count: "朵花",
            edit: "编辑条目",
            show_solar: "切换为公历生日",
            show_lunar: "切换为农历生日",
            switch_profile: "切换到关联条目",
            controls_label: "页面控制",
        },
        markdown_tooltip: {
            toolbar: "文本格式工具栏",
            bold: "加粗",
            italic: "斜体",
            underline: "下划线",
            strikethrough: "划掉",
            code: "代码",
            spoiler: "黑幕"
        },
        info: {
            solar_born: "公历生日",
            desc: "简介",
        },
        a11y: {
            site_title: "那些秋叶 - One Among Us",
            skip_to_content: "跳到主要内容",
            nav_label: "主导航",
            search_placeholder: "搜索...",
            date_range_placeholder: "选择日期范围",
            switch_to_list: "切换为列表视图",
            switch_to_grid: "切换为网格视图",
            search_results: "当前显示 {count} 位伙伴",
            search_no_results: "未找到匹配的伙伴",
            open_gallery: "打开相册（共 {count} 张照片）",
            blur_toggle: "显示或隐藏模糊内容",
            spoiler_toggle: "显示或隐藏黑幕内容",
            field_name: "字段名称",
            field_value: "字段内容",
            website_name: "平台名称",
            website_url: "网站链接",
            page_about: "联系",
            page_edit: "编辑 {id}",
            page_backup: "{id} 备份",
            page_404: "页面未找到",
        },
    },
    "zh_hant": {
        "nav_home": "首頁",
        "nav_contact": "聯繫",
        "nav_website": "網路站點",
        "nav_what_to_edit": "要編輯什麼呢",
        "nav_profile_card": "訊息卡片",
        "nav_introduction": "簡介條目",
        "nav_submit": "提交",
        "nav_unable_submit": "什麼都沒有改怎麼提交啦",
        "nav_duplicate_key": "欄位名稱重複",
        "nav_duplicate_key_text": "{lang}中存在重複的欄位名 \"{key}\"，請修正後再提交",
        "nav_empty_key": "缺少欄位名",
        "nav_empty_key_text": "{lang}中有欄位填了內容但沒有填欄位名，請補充或清空",
        "nav_ok_0": "好好好",
        "nav_ok_1": "好誒",
        "nav_creating_pull_request": "創建更改請求中...",
        "nav_description_pull_request": "其實就是 Pull Request 啦",
        "nav_comment_submit": "提交留言中...",
        "nav_success": "提交完成",
        "nav_failed": "提交失败",
        "nav_success_text": "謝謝你. 我們將儘快審覈您的更改. ",
        "nav_success_text_reply": "謝謝你. 我們審覈之後會添加到網頁上.",
        "nav_success_text_reply_email": "谢谢你. 我們審覈之後會答覆你郵件.",
        "nav_fail_reason": "失敗原因: ",
        "nav_maintenance": "伺服器正在維護中，請稍後再試。",
        "nav_anonymous": "——沒留名字的小可愛",
        "nav_will_submit": "要提交編輯嘛?",
        "nav_req_name": "謝謝你! 請留下你的暱稱",
        "nav_req_anonymous": " (不想留名字的話...匿名也是可以的哦) ",
        "nav_reCAPTCHA": "點一下底下的reCAPTCHA就可以提交啦! ",
        "nav_comments": "留言",
        "nav_comment_placeholder": "添加留言... （支援 Markdown）",
        "nav_comment_status": "字（草案已儲存）",
        "nav_comment_in_reply_to": "回覆",
        "name": "名字",
        "email": "電子郵箱 (可選)",
        "random": "點一下這裏查看一個隨機頁面",
        "tdor_btn": "點一下這裏填寫現身日晚會來信",
        "tdor_comment": "Stand United for Surviving—2024年跨性別紀念日晚會 來信集合",
        view_limit: {
            title: "歇息一下吧！",
            warning: "閲讀太多啦！要好好照顧自己哦",
            error: "閱讀太多啦！頁面暫停加載了哦，請休息一下再回來吧~ 🥺",
            dom_removed_title: "盯——",
            dom_removed: "好吧，看來你會編輯網頁內容，那就讓你繼續讀吧 🥺 不過也記得照顧好自己哦~",
        },
        easter_egg: {
            title: "彩蛋模式",
            enabled: "已經啓用",
            disabled: "已經禁用",
            text: "試着去觸摸那些回憶碎片吧",
            all: "妳達成了所有成就!"
        },
        loading: {
            loading: "條目裝載中...",
            easter: [
                "正在找尋朋友們的痕跡...",
                "正在補貨棒棒糖...",
                "正在裝載故事...",
                "正在回溯過去的時日..."
            ]
        },
        birthday: {
            birthday: "今日是{0}的誕生日",
            happy: "誕生日快樂!"
        },
        switch_warning: {
            title: "創傷觸發要素警告",
            text: "將要切換的條目具有極強的創傷觸發性. 請優先保證自己的精神狀態"
        },
        backup: {
            error: "加載頁面時出錯... 請重新嘗試",
            back: "返回",
            view: "視察{0}備份"
        },
        button: {
            light: "亮顏色",
            dark: "暗顏色",
            switch_to_dark: "切換至暗色主題",
            switch_to_light: "切換至亮色主題",
            top: "返回頁首",
            language: "其他言語",
            close: "關閉",
            flower: "獻花",
            flowered: "今日已獻花",
            flowers_count: "朵花",
            edit: "編輯條目",
            show_solar: "切換為公曆生日",
            show_lunar: "切換為農曆生日",
            switch_profile: "切換到關聯條目",
            controls_label: "頁面控制",
        },
        markdown_tooltip: {
            toolbar: "文字格式工具列",
            bold: "加粗",
            italic: "斜體",
            underline: "下劃綫",
            strikethrough: "刪除綫",
            code: "等寬字體",
            spoiler: "劇透内容"
        },
        info: {
            solar_born: "公曆生日",
            desc: "簡介",
        },
        a11y: {
            site_title: "那些秋葉 - One Among Us",
            skip_to_content: "跳至主要內容",
            nav_label: "主導覽",
            search_placeholder: "搜尋...",
            date_range_placeholder: "選擇日期範圍",
            switch_to_list: "切換為列表檢視",
            switch_to_grid: "切換為網格檢視",
            search_results: "目前顯示 {count} 位夥伴",
            search_no_results: "找不到符合的夥伴",
            open_gallery: "開啟相簿（共 {count} 張相片）",
            blur_toggle: "顯示或隱藏模糊內容",
            spoiler_toggle: "顯示或隱藏劇透內容",
            field_name: "欄位名稱",
            field_value: "欄位內容",
            website_name: "平台名稱",
            website_url: "網站連結",
            page_about: "聯繫",
            page_edit: "編輯 {id}",
            page_backup: "{id} 備份",
            page_404: "找不到頁面",
        },
    }
}

export const t = i18n[getLang()]