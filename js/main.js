/* ================================
   Life Anchor - 活下去的理由
   Main JavaScript
   ================================ */

// Default language: respect the user's saved choice first; on first visit,
// follow the browser language — Traditional-Chinese browsers (zh-TW / zh-HK
// / zh-MO) get Traditional, other Chinese browsers get Simplified, and
// non-Chinese browsers (i.e. overseas users) get English by default.
function detectDefaultLanguage() {
    try {
        const lang = (navigator.language || navigator.userLanguage || 'zh').toLowerCase();
        if (lang.indexOf('zh-tw') === 0 || lang.indexOf('zh-hk') === 0 || lang.indexOf('zh-mo') === 0 || lang.indexOf('hant') !== -1) return 'hant';
        return lang.indexOf('zh') === 0 ? 'zh' : 'en';
    } catch (e) {
        return 'zh';
    }
}

// State Management
const state = {
    theme: localStorage.getItem('theme') || 'light',
    activated: false,
    isAnimating: false,
    currentSound: localStorage.getItem('sound') || 'water',
    currentIndex: 0,
    contentPool: [],
    dailyPool: [],
    touchStartX: 0,
    touchEndX: 0,
    language: localStorage.getItem('language') || detectDefaultLanguage(),
    lastDate: null
};

// Audio Context
let audioCtx = null;
function getAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
}

// Sound Generators
const sounds = {
    water: () => {
        const ctx = getAudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.15);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3000, ctx.currentTime);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.connect(filter).connect(gain).connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.2);
    },
    click: () => {
        const ctx = getAudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc.connect(gain).connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.12);
    },
    'mechanical-red': () => {
        const ctx = getAudioCtx();
        const noise = ctx.createBufferSource();
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.02));
        noise.buffer = buffer;
        const lowpass = ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.setValueAtTime(400, ctx.currentTime);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        noise.connect(lowpass).connect(gain).connect(ctx.destination);
        noise.start();
    },
    'mechanical-blue': () => {
        const ctx = getAudioCtx();
        const click = ctx.createOscillator();
        const clickGain = ctx.createGain();
        click.type = 'square';
        click.frequency.setValueAtTime(3500, ctx.currentTime);
        click.frequency.setValueAtTime(0, ctx.currentTime + 0.02);
        clickGain.gain.setValueAtTime(0.15, ctx.currentTime);
        clickGain.gain.setValueAtTime(0.15, ctx.currentTime + 0.02);
        clickGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.03);
        click.connect(clickGain).connect(ctx.destination);
        click.start(); click.stop(ctx.currentTime + 0.03);
        const bottom = ctx.createOscillator();
        const bottomGain = ctx.createGain();
        bottom.type = 'sine';
        bottom.frequency.setValueAtTime(120, ctx.currentTime + 0.02);
        bottomGain.gain.setValueAtTime(0, ctx.currentTime + 0.02);
        bottomGain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.025);
        bottomGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        bottom.connect(bottomGain).connect(ctx.destination);
        bottom.start(ctx.currentTime + 0.02); bottom.stop(ctx.currentTime + 0.1);
    },
    'mechanical-brown': () => {
        const ctx = getAudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const noise = ctx.createBufferSource();
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.06, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.015));
        noise.buffer = buffer;
        const lowpass = ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.setValueAtTime(600, ctx.currentTime);
        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.25, ctx.currentTime);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.06);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
        noise.connect(lowpass).connect(noiseGain).connect(ctx.destination);
        osc.connect(gain).connect(ctx.destination);
        noise.start(); osc.start(); osc.stop(ctx.currentTime + 0.06);
    },
    'mechanical-silent': () => {
        const ctx = getAudioCtx();
        const osc = ctx.createOscillator();
        const gain= ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.connect(gain).connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.05);
    },
    bell: () => {
        const ctx = getAudioCtx();
        const frequencies = [1046.5, 1318.5, 1568, 2093];
        frequencies.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
            gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.08);
            gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + i * 0.08 + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 1.5);
            osc.connect(gain).connect(ctx.destination);
            osc.start(ctx.currentTime + i * 0.08);
            osc.stop(ctx.currentTime + i * 0.08 + 1.5);
        });
    }
};

// Sound names in all languages ('both' mode uses the English chrome)
const soundNames = {
    zh: {
        water: '水滴声',
        click: '轻柔点击',
        'mechanical-red': '机械红轴',
        'mechanical-blue': '机械青轴',
        'mechanical-brown': '机械茶轴',
        'mechanical-silent': '静音红轴',
        bell: '风铃'
    },
    hant: {
        water: '水滴聲',
        click: '輕柔點擊',
        'mechanical-red': '機械紅軸',
        'mechanical-blue': '機械青軸',
        'mechanical-brown': '機械茶軸',
        'mechanical-silent': '靜音紅軸',
        bell: '風鈴'
    },
    en: {
        water: 'Water Drop',
        click: 'Soft Click',
        'mechanical-red': 'Red Switch',
        'mechanical-blue': 'Blue Switch',
        'mechanical-brown': 'Brown Switch',
        'mechanical-silent': 'Silent Red Switch',
        bell: 'Wind Chime'
    }
};

// Page chrome text in all languages. The language menu only used to switch
// the quotes — the title, buttons and hints stayed Chinese. Overseas users
// defaulting to English need the whole page in English, so the chrome
// follows the same language ('both' mode uses the English chrome).
const uiText = {
    zh: {
        pageTitle: '活下去的理由 - Life Anchor',
        description: '一个为迷失灵魂提供庇护的数字港湾。当你按下按钮的那一刻，网站用温暖的方式告诉你：你并不孤单，这个世界需要你。',
        title: '活下去的理由',
        footer: '人是被抛入世界的。但如何面对被抛入的状态，才是你真正的存在。',
        closeHint: '点击任意处关闭',
        prev: '上一条',
        next: '下一条',
        both: '上英文下中文',
        soundLabel: '选择音效',
        langLabel: '选择语言',
        themeLabel: '切换主题',
        anchorLabel: '按下这个按钮',
        loading: '内容加载中...',
        unknownSource: '未知来源'
    },
    hant: {
        pageTitle: '活下去的理由 - Life Anchor',
        description: '一個為迷失靈魂提供庇護的數字港灣。當你按下按鈕的那一刻，網站用溫暖的方式告訴你：你並不孤單，這個世界需要你。',
        title: '活下去的理由',
        footer: '人是被拋入世界的。但如何面對被拋入的狀態，才是你真正的存在。',
        closeHint: '點擊任意處關閉',
        prev: '上一條',
        next: '下一條',
        both: '上英文下中文',
        soundLabel: '選擇音效',
        langLabel: '選擇語言',
        themeLabel: '切換主題',
        anchorLabel: '按下這個按鈕',
        loading: '內容加載中...',
        unknownSource: '未知來源'
    },
    en: {
        pageTitle: 'Reasons to Live - Life Anchor',
        description: 'A digital haven for lost souls. When you press the button, the site tells you warmly: you are not alone, the world needs you.',
        title: 'Reasons to Live',
        footer: 'Man is thrown into the world. But how you face being thrown is your true existence.',
        closeHint: 'Click anywhere to close',
        prev: 'Previous',
        next: 'Next',
        both: 'Bilingual',
        soundLabel: 'Choose sound',
        langLabel: 'Choose language',
        themeLabel: 'Switch theme',
        anchorLabel: 'Press this button',
        loading: 'Loading...',
        unknownSource: 'Unknown source'
    }
};

// Chrome language: 'zh' stays Simplified, 'hant' uses Traditional,
// 'en' and 'both' use English chrome.
function getUILang() {
    if (state.language === 'zh') return 'zh';
    if (state.language === 'hant') return 'hant';
    return 'en';
}

function getSoundName(key) {
    const lang = getUILang();
    return (soundNames[lang] && soundNames[lang][key]) || soundNames.zh[key] || key;
}

function applyUILanguage() {
    const t = uiText[getUILang()];
    const htmlLang = getUILang() === 'zh' ? 'zh-CN' : (getUILang() === 'hant' ? 'zh-Hant' : 'en');
    document.documentElement.setAttribute('lang', htmlLang);
    document.title = t.pageTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t.description);

    const titleEl = document.querySelector('.title');
    if (titleEl) {
        for (const node of titleEl.childNodes) {
            if (node.nodeType === 3) { node.textContent = t.title; break; }
        }
    }
    const footerEl = document.querySelector('.footer-quote');
    if (footerEl) footerEl.textContent = t.footer;
    const closeHintEl = document.querySelector('.close-hint');
    if (closeHintEl) closeHintEl.textContent = t.closeHint;

    if (soundBtn) soundBtn.setAttribute('aria-label', t.soundLabel);
    if (langBtn) langBtn.setAttribute('aria-label', t.langLabel);
    if (themeToggle) themeToggle.setAttribute('aria-label', t.themeLabel);
    if (anchorButton) anchorButton.setAttribute('aria-label', t.anchorLabel);
    if (soundLabel) soundLabel.textContent = getSoundName(state.currentSound);
    document.querySelectorAll('.sound-option').forEach(opt => {
        opt.textContent = getSoundName(opt.dataset.sound);
    });
    const bothOpt = document.querySelector('.lang-option[data-lang="both"]');
    if (bothOpt) bothOpt.textContent = t.both;

    if (navPrev) navPrev.setAttribute('aria-label', t.prev);
    if (navNext) navNext.setAttribute('aria-label', t.next);
    if (navPrevMobile) {
        navPrevMobile.setAttribute('aria-label', t.prev);
        const span = navPrevMobile.querySelector('span');
        if (span) span.textContent = t.prev;
    }
    if (navNextMobile) {
        navNextMobile.setAttribute('aria-label', t.next);
        const span = navNextMobile.querySelector('span');
        if (span) span.textContent = t.next;
    }
}

const languageNames = {
    zh: '中文',
    hant: '繁體中文',
    en: 'English',
    both: '双语'
};

// ========== 内容库（简体 / 繁體 / English） ==========
const bilingualContent = [
    {zh: "真正严肃的哲学问题只有一个——自杀。然而反抗荒谬，本身就是意义。", en: "There is only one truly serious philosophical problem — suicide. But to rebel against the absurd is meaning itself.", source: "加缪《西西弗斯神话》"},
    {zh: "生命的意义在于承担起生命的责任，在无意义的世界中创造意义。", en: "The meaning of life is to take up the responsibility of life and create meaning in a meaningless world.", source: "加缪"},
    {zh: "我反抗，故我在。你的反抗证明了你的存在。", en: "I rebel, therefore I am. Your rebellion proves your existence.", source: "加缪《反抗者》"},
    {zh: "对于无限的唯一的反叛，是创造。你正在创造。", en: "The only rebellion against the infinite is creation. You are creating.", source: "加缪"},
    {zh: "焦虑是自由的眩晕。你感到迷茫，是因为你有选择的自由。", en: "Anxiety is the vertigo of freedom. You feel lost because you have the freedom to choose.", source: "克尔凯郭尔"},
    {zh: "深渊不是终点，而是觉醒的起点。人类始终能够从深渊中救出自己。", en: "The abyss is not the end, but the starting point of awakening. Humans can always save themselves from the abyss.", source: "雅斯贝尔斯"},
    {zh: "你不是你的过去，你是你选择的未来。", en: "You are not your past; you are the future you choose.", source: "存在主义"},
    {zh: "活在当下，不是口号，是对生命最基本的尊重。", en: "Living in the moment is not a slogan, but the most basic respect for life.", source: "禅宗"},
    {zh: "时间不是金钱，时间是生命。你正在花费的每一刻，都无法挽回。", en: "Time is not money; time is life. Every moment you spend cannot be recovered.", source: "亨利·大卫·梭罗《瓦尔登湖》"},
    {zh: "我们无法管理时间，我们只能管理自己。", en: "We cannot manage time, we can only manage ourselves.", source: "彼得·德鲁克"},
    {zh: "时间会治愈一切，但需要你每天服用——那就是活着。", en: "Time heals everything, but you need to take it daily — that is living.", source: "存在主义智慧"},
    {zh: "每一个今天都是你未来永远不会回来的礼物。", en: "Every today is a gift you will never get back in the future.", source: "生活智慧"},
    {zh: "过去从未死去，它甚至还没有过去。但你可以让过去成为成长的养分。", en: "The past is never dead; it's not even past. But you can let the past become nourishment for growth.", source: "福克纳"},
    {zh: "时间不等人，但它会等你准备好。", en: "Time waits for no one, but it will wait until you're ready.", source: "生活智慧"},
    {zh: "时间是一条河流，我们都是河中的石头，被水流冲刷，也在留下痕迹。", en: "Time is a river, and we are all stones in it, being worn by the current but also leaving marks.", source: "文学"},
    {zh: "疲惫是生命的常态，但黎明总会到来。", en: "Exhaustion is the norm of life, but dawn always comes.", source: "文学智慧"},
    {zh: "当你累了的时候就休息，但不要放弃。", en: "When you're tired, rest, but don't give up.", source: "生活智慧"},
    {zh: "在最深的疲惫中，往往藏着最深的觉醒。", en: "In the deepest exhaustion, the deepest awakening is often hidden.", source: "哲学"},
    {zh: "你不必一直坚强，偶尔的软弱是允许的。", en: "You don't have to be strong all the time; occasional weakness is allowed.", source: "心理学"},
    {zh: "累了就停下脚步，呼吸也是一种前进。", en: "When tired, stop and breathe. Breathing is also moving forward.", source: "禅宗"},
    {zh: "疲惫不是终点，而是休息的起点。", en: "Exhaustion is not the end, but the starting point of rest.", source: "生活智慧"},
    {zh: "身体需要休息，心灵也需要呼吸的空间。", en: "The body needs rest, and the soul also needs space to breathe.", source: "文学"},
    {zh: "不要把自己逼得太紧，你已经做得够好了。", en: "Don't push yourself too hard; you've done enough.", source: "心理学"},
    {zh: "休息是为了走更远的路。", en: "Rest is for walking a longer road.", source: "中国谚语"},
    {zh: "当你觉得累的时候，其实你正在变得更强。", en: "When you feel tired, you're actually getting stronger.", source: "生活智慧"},
    {zh: "每一天都是新的开始，每一个清晨都是重生的机会。", en: "Every day is a new beginning; every morning is an opportunity for rebirth.", source: "生活智慧"},
    {zh: "无论昨天发生了什么，今天都是崭新的一天。", en: "No matter what happened yesterday, today is a brand new day.", source: "文学"},
    {zh: "重新开始永远不晚。", en: "It's never too late to start over.", source: "保罗·柯艾略《牧羊少年奇幻之旅》"},
    {zh: "沉舟侧畔千帆过，病树前头万木春。旧的总会过去，新的总会到来。", en: "A thousand sails pass by the wrecked ship; before the diseased tree a thousand trees spring up. The old always passes, the new always comes.", source: "刘禹锡"},
    {zh: "山重水复疑无路，柳暗花明又一村。黑暗之后就是光明。", en: "After endless mountains and rivers that leave doubt whether there is a path, a village appears amid flowers under shady trees. Light follows darkness.", source: "陆游"},
    {zh: "野火烧不尽，春风吹又生。你像草一样，有无限的生命力。", en: "Wild fires cannot burn it all; spring winds blow it back to life. Like grass, you have infinite vitality.", source: "白居易"},
    {zh: "过去无法改变，但未来永远可以。", en: "The past cannot be changed, but the future can always be.", source: "存在主义"},
    {zh: "一个新的开始，不需要完美的理由。", en: "A new beginning doesn't need a perfect reason.", source: "文学"},
    {zh: "孤独是自由的代价，但这份孤独是成长的代价。", en: "Loneliness is the price of freedom, but this loneliness is the price of growth.", source: "弗洛姆《逃避自由》"},
    {zh: "我孤独，但我不寂寞。", en: "I am alone, but I am not lonely.", source: "黑塞《悉达多》"},
    {zh: "往外看的人在做梦，往内看的人正在觉醒。", en: "Those who look outward are dreaming; those who look inward are awakening.", source: "荣格《红书》"},
    {zh: "你不是孤独的旅行者，你的每一步都在地球上留下痕迹。", en: "You are not a lonely traveler; every step you take leaves a mark on Earth.", source: "文学"},
    {zh: "在孤独中，我们学会与自己对话。", en: "In solitude, we learn to dialogue with ourselves.", source: "哲学"},
    {zh: "孤独不是与世隔绝，而是在人群中依然感到空虚。", en: "Loneliness is not isolation, but feeling empty even among people.", source: "心理学"},
    {zh: "学会享受孤独，是成熟的标志。", en: "Learning to enjoy solitude is a sign of maturity.", source: "文学"},
    {zh: "你不必一直被人理解，有时候理解自己就够了。", en: "You don't always need to be understood by others; sometimes understanding yourself is enough.", source: "存在主义"},
    {zh: "世界上没有真正的感同身受，但有人愿意倾听。", en: "There is no true empathy in the world, but there are people willing to listen.", source: "文学"},
    {zh: "在刺激和反应之间，有一个空间，在那个空间里，我们有力量选择我们的反应。", en: "Between stimulus and response, there is a space. In that space, we have the power to choose our response.", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "人生没有标准答案，但每个选择都有代价。", en: "There is no standard answer in life, but every choice has a cost.", source: "文学"},
    {zh: "选择比努力更重要，但选择之后的努力同样重要。", en: "Choices matter more than effort, but effort after choice is equally important.", source: "生活智慧"},
    {zh: "每一个选择都在塑造你成为谁。", en: "Every choice shapes who you become.", source: "存在主义"},
    {zh: "世上没有后悔药，但每一个选择都有意义。", en: "There are no regrets in the world, but every choice has meaning.", source: "文学"},
    {zh: "认识你自己。这是一切智慧的开始。", en: "Know yourself. This is the beginning of all wisdom.", source: "苏格拉底"},
    {zh: "每个人的生命都是通往自我的征途。", en: "Every person's life is a journey toward the self.", source: "黑塞《德米安》"},
    {zh: "觉醒的人只有一个责任——找到自己，成为自己。", en: "An awakened person has only one responsibility — to find themselves and become themselves.", source: "黑塞"},
    {zh: "你拥有比你想象的更大的内在力量。", en: "You possess inner strength greater than you can imagine.", source: "心理学"},
    {zh: "希望是附丽于存在的，有存在，便有希望，有希望，便是光明。", en: "Hope clings to existence. With existence, there is hope; with hope, there is light.", source: "鲁迅"},
    {zh: "在隆冬，我终于知道，我身上有一个不可战胜的夏天。", en: "In the depths of winter, I finally learned that within me there lay an invincible summer.", source: "加缪《反抗者》"},
    {zh: "那杀不死我的，使我更强大。", en: "What does not kill me makes me stronger.", source: "尼采"},
    {zh: "希望是在风暴中保持平静的能力。", en: "Hope is the ability to remain calm in a storm.", source: "心理学"},
    {zh: "最深的深渊也会倒映星星。你的深渊里也有星星。", en: "The deepest abyss also reflects stars. There are stars in your abyss too.", source: "尼采"},
    {zh: "等待是最本质的行为。在等待中，你保持了希望。", en: "Waiting is the most essential act. In waiting, you maintain hope.", source: "薇依"},
    {zh: "希望是坚韧的拐杖，支撑你走过最黑暗的路。", en: "Hope is a sturdy crutch that supports you through the darkest road.", source: "文学"},
    {zh: "只要有希望，就有一切可能。", en: "Where there is hope, everything is possible.", source: "生活智慧"},
    {zh: "希望是不放弃的另一个名字。", en: "Hope is another name for not giving up.", source: "文学"},
    {zh: "一个人能成为什么，他就必须成为什么。你有无限的可能性。", en: "What a person can become, they must become. You have infinite possibilities.", source: "马斯洛"},
    {zh: "每一步危机都是成长的契机。你的危机正在转化为成长。", en: "Every crisis is an opportunity for growth. Your crisis is turning into growth.", source: "埃里克森"},
    {zh: "成长意味着走出舒适区，拥抱不确定性。", en: "Growth means stepping out of the comfort zone and embracing uncertainty.", source: "心理学"},
    {zh: "重要的不是经历，而是我们赋予经历的意义。", en: "What matters is not the experience, but the meaning we give to it.", source: "阿德勒"},
    {zh: "成长是痛苦的，但痛苦是成长的代价。", en: "Growth is painful, but pain is the price of growth.", source: "文学"},
    {zh: "我们不是因为失败而失败，而是因为缺乏面对失败的勇气。", en: "We don't fail by failing; we fail by lacking the courage to face failure.", source: "阿德勒"},
    {zh: "自我实现者能够接纳自己、接纳他人、接纳自然。你正在接纳。", en: "Self-actualizers can accept themselves, others, and nature. You are accepting.", source: "马斯洛"},
    {zh: "裂缝是光进入你内心的地方。", en: "The crack is where the light enters your heart.", source: "文学"},
    {zh: "勇气不是没有恐惧，而是带着恐惧依然前行。", en: "Courage is not the absence of fear, but moving forward despite fear.", source: "文学"},
    {zh: "智慧意味着勇敢。你已经展示了你的勇气。", en: "Wisdom means courage. You have already shown your courage.", source: "柏拉图"},
    {zh: "勇敢不是不害怕，而是害怕了还能面对。", en: "Being brave is not being unafraid, but being able to face it even when afraid.", source: "心理学"},
    {zh: "每一个选择的背后都有勇气。", en: "Behind every choice lies courage.", source: "存在主义"},
    {zh: "你比你想象的更勇敢。", en: "You are braver than you think.", source: "文学"},
    {zh: "生活不是要等待完美时刻，而是要把平凡时刻变得完美。", en: "Life is not about waiting for the perfect moment, but making ordinary moments perfect.", source: "生活智慧"},
    {zh: "吃饭时吃饭，睡觉时睡觉。活在当下，是最深的修行。", en: "When eating, eat; when sleeping, sleep. Living in the moment is the deepest practice.", source: "禅宗语录"},
    {zh: "每一个平凡的日子都是礼物。", en: "Every ordinary day is a gift.", source: "文学"},
    {zh: "呼吸是生命的节奏。", en: "Breathing is the rhythm of life.", source: "禅宗"},
    {zh: "你此刻的呼吸，就是最好的证明——你还活着。", en: "Your breath right now is the best proof — you are still alive.", source: "存在主义"},
    {zh: "深呼吸，感受生命的流动。", en: "Take a deep breath; feel the flow of life.", source: "心理学"},
    {zh: "一呼一吸之间，藏着生命的全部秘密。", en: "Between each inhale and exhale lies all the secrets of life.", source: "文学"},
    {zh: "明天会更好。", en: "Tomorrow will be better.", source: "生活智慧"},
    {zh: "未知生，焉知死。理解死亡，才能更好地活着。", en: "Not knowing life, how can we know death? Understanding death helps us live better.", source: "孔子"},
    {zh: "自由是成长的目的。你正在成长。", en: "Freedom is the purpose of growth. You are growing.", source: "弗洛姆"},
    {zh: "自由不是你想做什么就做什么，而是你想不做什么就不做什么。", en: "Freedom is not doing what you want, but not doing what you don't want.", source: "康德"},
    {zh: "因为懂得，所以慈悲。你懂得自己的痛苦，这是慈悲的开始。", en: "Because we understand, we are compassionate. You understand your pain; this is the beginning of compassion.", source: "张爱玲"},
    {zh: "温柔是最大的力量。", en: "Gentleness is the greatest strength.", source: "文学"},
    {zh: "对自己温柔一点。", en: "Be gentle with yourself.", source: "心理学"},
    // ---- 2026-12-04 上新：存在主义 / 生存哲学（10 句，简 / 繁 / 英）----
    {zh: "生命只能向后理解，但必须向前度过。", en: "Life can only be understood backwards; but it must be lived forwards.", hant: "生命只能向後理解，但必須向前度過。", source: "克尔凯郭尔《日记》"},
    {zh: "知道为什么而活的人，便能忍受任何一种生活。", en: "He who has a why to live for can bear almost any how.", hant: "知道為什麼而活的人，便能忍受任何一種生活。", source: "尼采《偶像的黄昏》"},
    {zh: "一切都可以从一个人身上夺走，除了最后一样自由——在任何境遇中选择自己态度的自由，选择自己道路的自由。", en: "Everything can be taken from a man but one thing: the last of the human freedoms — to choose one's attitude in any given set of circumstances, to choose one's own way.", hant: "一切都可以從一個人身上奪走，除了最後一樣自由——在任何境遇中選擇自己態度的自由，選擇自己道路的自由。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "曾经尝试过，曾经失败过，没关系。再试一次，再失败一次，失败得更好。", en: "Ever tried. Ever failed. No matter. Try again. Fail again. Fail better.", hant: "曾經嘗試過，曾經失敗過，沒關係。再試一次，再失敗一次，失敗得更好。", source: "塞缪尔·贝克特《最坏的打算》"},
    {zh: "迈出新的一步，说出新的话，是人们最害怕的事。", en: "Taking a new step, uttering a new word is what people fear most.", hant: "邁出新的一步，說出新的話，是人們最害怕的事。", source: "陀思妥耶夫斯基《罪与罚》"},
    {zh: "因为我们在世界之中，我们注定要追寻意义；我们所做、所说的每一件事，都会在历史中获得一个名字。", en: "Because we are in the world, we are condemned to meaning, and we cannot do or say anything without its acquiring a name in history.", hant: "因為我們在世界之中，我們注定要追尋意義；我們所做、所說的每一件事，都會在歷史中獲得一個名字。", source: "梅洛-庞蒂《知觉现象学》"},
    {zh: "一切真正的生命，都是相遇。", en: "All real living is meeting.", hant: "一切真正的生命，都是相遇。", source: "马丁·布伯《我与你》"},
    {zh: "如果你一直追问幸福是什么，你就永远不会幸福；如果你一直在寻找生命的意义，你就永远无法生活。", en: "You will never be happy if you continue to search for what happiness consists of. You will never live if you are looking for the meaning of life.", hant: "如果你一直追問幸福是什麼，你就永遠不會幸福；如果你一直在尋找生命的意義，你就永遠無法生活。", source: "加缪《青年习作》"},
    // ---- 2026-12-05 上新：存在主义 / 生存哲学（10 句，简 / 繁 / 英）----
    {zh: "最关键的是找到一个对我而言为真的真理，找到一个我愿意为之生、为之死的信念。", en: "The crucial thing is to find a truth which is truth for me, to find the idea for which I am willing to live and die.", hant: "最關鍵的是找到一個對我而言為真的真理，找到一個我願意為之生、為之死的信念。", source: "克尔凯郭尔《日记》"},
    {zh: "我们必须想象，西西弗斯是幸福的。", en: "One must imagine Sisyphus happy.", hant: "我們必須想像，西西弗斯是幸福的。", source: "加缪《西西弗斯神话》"},
    {zh: "杀不死我的，终将使我更强大。", en: "What does not kill me, makes me stronger.", hant: "殺不死我的，終將使我更強大。", source: "尼采《偶像的黄昏》"},
    {zh: "当我们再也无法改变处境时，我们就被要求改变自己。", en: "When we are no longer able to change a situation, we are challenged to change ourselves.", hant: "當我們再也無法改變處境時，我們就被要求改變自己。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "人类存在的奥秘，不在于仅仅活着，而在于找到活着的理由。", en: "The mystery of human existence lies not in just staying alive, but in finding something to live for.", hant: "人類存在的奧秘，不在於僅僅活著，而在於找到活著的理由。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "我走不下去了。我还要走下去。", en: "I can't go on. I'll go on.", hant: "我走不下去了。我還要走下去。", source: "塞缪尔·贝克特《无名者》"},
    // ---- 2026-12-07 上新：存在主义 / 生存哲学（10 句，简 / 繁 / 英）----
    {zh: "人必须心中仍有混沌，才能诞生一颗会跳舞的星星。", en: "One must still have chaos in oneself to be able to give birth to a dancing star.", hant: "人必須心中仍有混沌，才能誕生一顆會跳舞的星星。", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "专注是最稀有、最纯粹的慷慨。", en: "Attention is the rarest and purest form of generosity.", hant: "專注是最稀有、最純粹的慷慨。", source: "薇依"},
    {zh: "守护内心的自由、走向内心未知的新疆域，比昂首挺立地捍卫外在的自由，更需要勇气。", en: "It requires greater courage to preserve inner freedom, to move on in one's inward journey into new realms, than to stand defiantly for outer freedom.", hant: "守護內心的自由、走向內心未知的新疆域，比昂首挺立地捍衛外在的自由，更需要勇氣。", source: "罗洛·梅《寻找自我的人》"},
    {zh: "最大的危险，是悄无声息地失去自我。", en: "The greatest danger, that of losing one's own self, may pass off as quietly as if it were nothing.", hant: "最大的危險，是悄無聲息地失去自我。", source: "克尔凯郭尔《致死的疾病》"},
    {zh: "与孩子在一起，心灵会得到疗愈。", en: "The soul is healed by being with children.", hant: "與孩子在一起，心靈會得到療癒。", source: "陀思妥耶夫斯基《白痴》"},
    {zh: "成为你自己。", en: "Become who you are.", hant: "成為你自己。", source: "尼采《快乐的科学》"},
    // ---- 2026-12-08 上新：存在主义 / 生存哲学（10 句，简 / 繁 / 英）----
    {zh: "向高处攀登的奋斗本身，就足以充实一颗人心。", en: "The struggle itself toward the heights is enough to fill a man's heart.", hant: "向高處攀登的奮鬥本身，就足以充實一顆人心。", source: "加缪《西西弗斯神话》"},
    {zh: "爱一个人，就是对他说：你，你不会死去。", en: "To love a being is to say to him: you, you will not die.", hant: "愛一個人，就是對他說：你，你不會死去。", source: "加布里埃尔·马塞尔《漫游者》"},
    {zh: "在每个真正的人心里，都藏着一个想玩耍的孩子。", en: "In the true man there is a child hidden: it wanteth to play.", hant: "在每個真正的人心裏，都藏著一個想玩耍的孩子。", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "美将拯救世界。", en: "Beauty will save the world.", hant: "美將拯救世界。", source: "陀思妥耶夫斯基《白痴》"},
    {zh: "你必须准备好在自己的火焰中燃烧：若不先化为灰烬，又怎能重新升起？", en: "You must be ready to burn yourself in your own flame; how could you rise anew if you have not first become ashes?", hant: "你必須準備好在自己的火焰中燃燒：若不先化為灰燼，又怎能重新升起？", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "生活从来不是被处境变得无法忍受，而是因为缺少意义和目标。", en: "Life is never made unbearable by circumstances, but only by lack of meaning and purpose.", hant: "生活從來不是被處境變得無法忍受，而是因為缺少意義和目標。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "我们不该盼望烦恼消失，而该祈求恩典，将它们转化。", en: "In general we must not wish for the disappearance of any of our troubles, but grace to transform them.", hant: "我們不該盼望煩惱消失，而該祈求恩典，將它們轉化。", source: "薇依《重负与神恩》"},
    {zh: "大多数人追逐快乐时匆匆忙忙，以至于与快乐擦肩而过。", en: "Most men pursue pleasure with such breathless haste that they hurry past it.", hant: "大多數人追逐快樂時匆匆忙忙，以至於與快樂擦肩而過。", source: "克尔凯郭尔《非此即彼》"},
    {zh: "出于爱而做的事，永远发生在善恶之外。", en: "What is done out of love always takes place beyond good and evil.", hant: "出於愛而做的事，永遠發生在善惡之外。", source: "尼采《善恶的彼岸》"},
    // ---- 2026-12-09 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "意识到生活是荒诞的，这不是终点，而只是一个开始。", en: "The realization that life is absurd cannot be an end, but only a beginning.", hant: "意識到生活是荒誕的，這不是終點，而只是一個開始。", source: "加缪"},
    {zh: "如果说对生命有一种罪，那与其说是对生命绝望，不如说是寄望于来生、逃避此生不可抗拒的壮丽。", en: "If there is a sin against life, it consists perhaps not so much in despairing of life as in hoping for another life and in eluding the implacable grandeur of this life.", hant: "如果說對生命有一種罪，那與其說是對生命絕望，不如說是寄望於來生、逃避此生不可抗拒的壯麗。", source: "加缪《西西弗斯神话》"},
    {zh: "要幸福，需要时间，很多很多时间。幸福本身，也是一场长久的耐心。", en: "Only it takes time to be happy. A lot of time. Happiness, too, is a long patience.", hant: "要幸福，需要時間，很多很多時間。幸福本身，也是一場長久的耐心。", source: "加缪《快乐的死亡》"},
    {zh: "除了死亡这一唯一的定数之外，其余一切，欢乐也好，幸福也好，都是自由。", en: "Outside of that single fatality of death, everything, joy or happiness, is liberty.", hant: "除了死亡這一唯一的定數之外，其餘一切，歡樂也好，幸福也好，都是自由。", source: "加缪《西西弗斯神话》"},
    {zh: "趁我们还有机会，做点什么吧！不是每天都有人需要我们。", en: "Let us do something, while we have the chance! It is not every day that we are needed.", hant: "趁我們還有機會，做點什麼吧！不是每天都有人需要我們。", source: "塞缪尔·贝克特《等待戈多》"},
    {zh: "也许我最好的年华已经过去了，那时还有幸福的机会。但我不想让它回来——我心里的火，如今正旺。", en: "Perhaps my best years are gone. When there was a chance of happiness. But I wouldn't want them back. Not with the fire in me now.", hant: "也許我最好的年華已經過去了，那時還有幸福的機會。但我不想讓它回來——我心裏的火，如今正旺。", source: "塞缪尔·贝克特《克拉普最后的录音带》"},
    {zh: "焦虑是自由的眩晕——当精神想要确立自身、自由俯瞰无限可能时，眩晕便产生了。", en: "Anxiety is the dizziness of freedom, which emerges when the spirit wants to posit the synthesis and freedom looks down into possibility, laying hold of finiteness to support itself.", hant: "焦慮是自由的眩暈——當精神想要確立自身、自由俯瞰無限可能時，眩暈便產生了。", source: "克尔凯郭尔《焦虑的概念》"},
    {zh: "当苦难的黑夜里，精明连一手之遥都看不见时，信仰却能看见上帝——因为信仰在黑暗中看得最清楚。", en: "When in the dark night of suffering sagacity cannot see a handbreadth ahead of it, then faith can see God, since faith sees best in the dark.", hant: "當苦難的黑夜裏，精明連一手之遙都看不見時，信仰卻能看見上帝——因為信仰在黑暗中看得最清楚。", source: "克尔凯郭尔《不同精神中的造就讲道》"},
    {zh: "一个人只有先在内心认识了自己，看清自己要走的路，他的生命才获得安宁与意义。", en: "Not until a person has inwardly understood himself and then sees the course he is to take does his life gain peace and meaning.", hant: "一個人只有先在內心認識了自己，看清自己要走的路，他的生命才獲得安寧與意義。", source: "克尔凯郭尔《日记》"},
    {zh: "没有音乐，生命就是一个错误。", en: "Without music, life would be a mistake.", hant: "沒有音樂，生命就是一個錯誤。", source: "尼采《偶像的黄昏》"},
    {zh: "没有人能替你造好那座桥，让你跨过生命的河流——除了你自己，无人能替。", en: "No one can construct for you the bridge upon which precisely you must cross the stream of life, no one but you yourself alone.", hant: "沒有人能替你造好那座橋，讓你跨過生命的河流——除了你自己，無人能替。", source: "尼采《不合时宜的沉思》"},
    {zh: "那就是生命吗？好吧，再来一次！", en: "Was that life? Well then! Once more!", hant: "那就是生命嗎？好吧，再來一次！", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "我看见了真相，我知道，人可以美丽、可以幸福，而不必失去在人间生活的能力。我绝不相信，恶是人类的常态。", en: "I have seen the truth; I have seen and I know that people can be beautiful and happy without losing the power of living on earth. I will not and cannot believe that evil is the normal condition of mankind.", hant: "我看見了真相，我知道，人可以美麗、可以幸福，而不必失去在人間生活的能力。我絕不相信，惡是人類的常態。", source: "陀思妥耶夫斯基《荒唐人的梦》"},
    {zh: "最重要的是，不要对自己撒谎。对自己撒谎的人，听着自己的谎言，终会分不清自己内心和身边的真相，于是失去对自己和他人的尊重。", en: "Above all, do not lie to yourself. A man who lies to himself and listens to his own lie comes to a point where he does not discern any truth either in himself or anywhere around him, and thus falls into disrespect towards himself and others.", hant: "最重要的是，不要對自己撒謊。對自己撒謊的人，聽著自己的謊言，終會分不清自己內心和身邊的真相，於是失去對自己和他人的尊重。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "人的救赎，在爱之中，也借爱而成。", en: "The salvation of man is through love and in love.", hant: "人的救贖，在愛之中，也借愛而成。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "世上没有什么比这更能帮助一个人熬过最艰难的处境：知道自己的生命是有意义的。", en: "There is nothing in the world, I venture to say, that would so effectively help one to survive even the worst conditions, as the knowledge that there is a meaning in one's life.", hant: "世上沒有什麼比這更能幫助一個人熬過最艱難的處境：知道自己的生命是有意義的。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "总有一天，我会把这场游戏玩得更好。总有一天，我会学会笑。", en: "One day I would be a better hand at the game. One day I would learn how to laugh.", hant: "總有一天，我會把這場遊戲玩得更好。總有一天，我會學會笑。", source: "黑塞《荒原狼》"},
    {zh: "我们生活的这个世界纵容——甚至似乎在劝人——彻底绝望，然而也唯有这样的世界，才能生出不可征服的希望。", en: "The world we live in permits — and may even seem to counsel — absolute despair, yet it is only such a world that can give rise to an unconquerable hope.", hant: "我們生活的這個世界縱容——甚至似乎在勸人——徹底絕望，然而也唯有這樣的世界，才能生出不可征服的希望。", source: "加布里埃尔·马塞尔"},
    {zh: "爱不是慰藉，而是光。", en: "Love is not consolation, it is light.", hant: "愛不是慰藉，而是光。", source: "薇依《重负与神恩》"},
    {zh: "生命的目标不是快乐，而是喜悦——喜悦是我们在实现人之本性时伴随而生的情感。", en: "Joy, rather than happiness, is the goal of life, for joy is the emotion which accompanies our fulfilling our natures as human beings.", hant: "生命的目標不是快樂，而是喜悅——喜悅是我們在實現人之本性時伴隨而生的情感。", source: "罗洛·梅《寻找自我的人》"},
    // ---- 2026-12-12 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "不要等待最后的审判，它每天都在进行。", en: "Do not wait for the Last Judgment. It takes place every day.", hant: "不要等待最後的審判，它每天都在進行。", source: "加缪《堕落》"},
    {zh: "命运不是惩罚。", en: "A fate is not a punishment.", hant: "命運不是懲罰。", source: "加缪《西西弗斯神话》"},
    {zh: "我们不是圣人，但我们守住了约定——有多少人能这样说呢？", en: "We are not saints, but we have kept our appointment. How many people can boast as much?", hant: "我們不是聖人，但我們守住了約定——有多少人能這樣說呢？", source: "塞缪尔·贝克特《等待戈多》"},
    {zh: "我对伟大人物的定义是热爱命运：不愿任何事有所不同——不论将来、过去，还是永恒。不只是承受必然，更不是掩饰它，而是热爱它。", en: "My formula for the greatness of a human being is amor fati: that one wants nothing to be different—not forward, not backward, not in all eternity. Not merely to bear what is necessary, still less conceal it … but love it.", hant: "我對偉大人物的定義是熱愛命運：不願任何事有所不同——不論將來、過去，還是永恆。不只是承受必然，更不是掩飾它，而是熱愛它。", source: "尼采《瞧，这个人》"},
    {zh: "世上有一条路，除了你无人能走：它通向哪里？别问，走下去。", en: "There exists in the world a single path along which no one can go except you: whither does it lead? Do not ask, go along it.", hant: "世上有一條路，除了你無人能走：它通向哪裡？別問，走下去。", source: "尼采《不合时宜的沉思》"},
    {zh: "唯有在行走中抵达的思想，才有价值。", en: "Only thoughts reached by walking have value.", hant: "唯有在行走中抵達的思想，才有價值。", source: "尼采《偶像的黄昏》"},
    {zh: "归根结底，人不该问生命的意义是什么，而该明白，是生命在向他发问；人只能用自己的人生来回答，用负责来回应生命。", en: "Ultimately, man should not ask what the meaning of his life is, but rather must recognize that it is he who is asked. In a word, each man is questioned by life; and he can only answer to life by answering for his own life; to life he can only respond by being responsible.", hant: "歸根結底，人不該問生命的意義是什麼，而該明白，是生命在向他發問；人只能用自己的人生來回答，用負責來回應生命。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "人生在我看来像一个漫长疲惫的夜，若没有偶尔闪现的光亮，简直无法忍受；而那些光亮出现的一刻，如此慰藉、如此奇妙，足以抵消并证明漫长黑暗岁月的意义。", en: "Man's life seems to me like a long, weary night that would be intolerable if there were not occasionally flashes of light, the sudden brightness of which is so comforting and wonderful, that the moments of their appearance cancel out and justify the years of darkness.", hant: "人生在我看來像一個漫長疲憊的夜，若沒有偶爾閃現的光亮，簡直無法忍受；而那些光亮出現的一刻，如此慰藉、如此奇妙，足以抵消並證明漫長黑暗歲月的意義。", source: "黑塞《格特鲁德》"},
    {zh: "我们是太阳与月亮，亲爱的朋友；我们是大海与陆地。我们不是为了成为彼此，而是为了认出彼此，学会看见对方、尊重对方本来的样子：彼此是对方的对立面，也是对方的互补。", en: "We are sun and moon, dear friend; we are sea and land. It is not our purpose to become each other; it is to recognize each other, to learn to see the other and honor him for what he is: each the other's opposite and complement.", hant: "我們是太陽與月亮，親愛的朋友；我們是大海與陸地。我們不是為了成為彼此，而是為了認出彼此，學會看見對方、尊重對方本來的樣子：彼此是對方的對立面，也是對方的互補。", source: "黑塞《纳尔齐斯与歌尔德蒙》"},
    {zh: "每个人的生命都是一条通向自己的路，一次对这条路的尝试，一种对路径的预感。从来没有人完完全全地成为过自己，但每个人都在努力成为自己。", en: "Each man's life represents the road toward himself, and attempt at such a road, the intimation of a path. No man has ever been entirely and completely himself. Yet each one strives to become that.", hant: "每個人的生命都是一條通向自己的路，一次對這條路的嘗試，一種對路徑的預感。從來沒有人完完全全地成為過自己，但每個人都在努力成為自己。", source: "黑塞《德米安》"},
    {zh: "哲学的本质不在于拥有真理，而在于探求真理。", en: "The essence of philosophy is not the possession of the truth but the search for truth.", hant: "哲學的本質不在於擁有真理，而在於探求真理。", source: "雅斯贝尔斯"},
    {zh: "每一次旅程，都有旅人不知道的秘密目的地。", en: "All journeys have secret destinations of which the traveler is unaware.", hant: "每一次旅程，都有旅人不知道的秘密目的地。", source: "马丁·布伯"},
    {zh: "年老是美好的事，只要你还没有忘记怎样开始。", en: "To be old is a glorious thing when one has not unlearned what it means to begin.", hant: "年老是美好的事，只要你還沒有忘記怎樣開始。", source: "马丁·布伯"},
    {zh: "人通过“你”而成为“我”。", en: "Through the Thou a person becomes I.", hant: "人通過「你」而成為「我」。", source: "马丁·布伯《我与你》"},
    {zh: "严格说来，真正的希望只寄托于不依赖我们自身的东西——它源于谦卑，而非骄傲。", en: "Speaking metaphysically, the only genuine hope is hope in what does not depend on ourselves, hope springing from humility and not from pride.", hant: "嚴格說來，真正的希望只寄託於不依賴我們自身的東西——它源於謙卑，而非驕傲。", source: "加布里埃尔·马塞尔"},
    {zh: "不被爱是可悲的，但更可悲的，是没有爱的能力。", en: "It is sad not to be loved, but it is much sadder not to be able to love.", hant: "不被愛是可悲的，但更可悲的，是沒有愛的能力。", source: "乌纳穆诺"},
    {zh: "我们活在记忆里，精神生活的全部，不过是记忆努力延续下去、化作希望，是过去努力化作未来。", en: "We live in memory, and our spiritual life is at bottom simply the effort of our memory to persist, to transform itself into hope, the effort of our past to transform itself into our future.", hant: "我們活在記憶裡，精神生活的全部，不過是記憶努力延續下去、化作希望，是過去努力化作未來。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "任何真心想成为哲学家的人，都必须在一生中的某个时刻退回自身，在自己内心推翻并重建迄今为止所接受的一切学问。", en: "First, anyone who seriously intends to become a philosopher must 'once in his life' withdraw into himself and attempt, within himself, to overthrow and build anew all the sciences that, up to then, he has been accepting.", hant: "任何真心想成為哲學家的人，都必須在一生中的某個時刻退回自身，在自己內心推翻並重建迄今為止所接受的一切學問。", source: "胡塞尔《笛卡尔式的沉思》"},
    {zh: "自由，就是人参与自身成长的能力，是我们塑造自己的能力。", en: "Freedom is man's capacity to take a hand in his own development. It is our capacity to mold ourselves.", hant: "自由，就是人參與自身成長的能力，是我們塑造自己的能力。", source: "罗洛·梅《寻找自我的人》"},
    {zh: "过去的意义在于照亮现在，未来的意义在于让现在更丰盈、更深邃。", en: "The past has meaning as it lights up the present, and the future as it makes the present richer and more profound.", hant: "過去的意義在於照亮現在，未來的意義在於讓現在更豐盈、更深邃。", source: "罗洛·梅《寻找自我的人》"},
    // ---- 2026-12-13 补齐 12-10~12-12：存在主义 / 生存哲学（40 句，简 / 繁 / 英）----
    {zh: "对未来真正的慷慨，在于把一切都给予现在。", en: "Real generosity toward the future consists in giving all to the present.", hant: "對未來真正的慷慨，在於把一切都給予現在。", source: "加缪《反抗者》"},
    {zh: "我们在瘟疫时期学到的是：人身上值得钦佩的东西，比值得鄙视的东西更多。", en: "What we learn in time of pestilence: that there are more things to admire in men than to despise.", hant: "我們在瘟疫時期學到的是：人身上值得欽佩的東西，比值得鄙視的東西更多。", source: "加缪《鼠疫》"},
    {zh: "自由无非是一个变得更好的机会，而奴役则是必然走向最坏。", en: "Freedom is nothing else but a chance to be better, whereas enslavement is a certainty of the worst.", hant: "自由無非是一個變得更好的機會，而奴役則是必然走向最壞。", source: "加缪《抵抗、反抗与死亡》"},
    {zh: "最丰盈的人格，在选择自己之前也一无所有；而最贫乏的人格，一旦选择了自己，便拥有一切；因为伟大不在于成为这样或那样，而在于成为自己，而只要愿意，每个人都能如此。", en: "So the richest personality is nothing before he has chosen himself; and … the poorest personality is everything when he has chosen himself, for the greatness is not to be this or that but to be oneself, and every human being can be this if he so wills it.", hant: "最豐盈的人格，在選擇自己之前也一無所有；而最貧乏的人格，一旦選擇了自己，便擁有一切；因為偉大不在於成為這樣或那樣，而在於成為自己，而只要願意，每個人都能如此。", source: "克尔凯郭尔《非此即彼》"},
    {zh: "有人晕倒时，人们喊着要水、古龙水、霍夫曼滴剂。但对一个濒临绝望的人来说，要喊的是：给我可能性，给我可能性，唯一能救我的就是可能性！", en: "When someone faints, people shout for water, eau-de-cologne, Hoffman's drops. But for someone who is on the point of despair it is: get me possibility, get me possibility, the only thing that can save me is possibility!", hant: "有人暈倒時，人們喊著要水、古龍水、霍夫曼滴劑。但對一個瀕臨絕望的人來說，要喊的是：給我可能性，給我可能性，唯一能救我的就是可能性！", source: "克尔凯郭尔《致死的疾病》"},
    {zh: "最重要的是，不要忘记你爱自己的责任。", en: "Above all do not forget your duty to love yourself.", hant: "最重要的是，不要忘記你愛自己的責任。", source: "克尔凯郭尔"},
    {zh: "相信我！从存在中收获最大丰硕与最大享受的秘诀，就是：危险地生活！", en: "For believe me! — the secret for harvesting from existence the greatest fruitfulness and the greatest enjoyment is: to live dangerously!", hant: "相信我！從存在中收穫最大豐碩與最大享受的秘訣，就是：危險地生活！", source: "尼采《快乐的科学》"},
    {zh: "人必须学会爱自己——这是我的教导——以一种有益而健康的爱去爱：这样人才能忍受与自己相处，而不四处游荡。", en: "One must learn to love oneself—thus do I teach—with a wholesome and healthy love: that one may endure to be with oneself, and not go roving about.", hant: "人必須學會愛自己——這是我的教導——以一種有益而健康的愛去愛：這樣人才能忍受與自己相處，而不四處遊蕩。", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "想在某一天学会飞翔的人，必须先学会站立、行走、奔跑、攀登和舞蹈；人不能一下子飞进飞翔之中。", en: "He who would learn to fly one day must first learn to stand and walk and run and climb and dance; one cannot fly into flying.", hant: "想在某一天學會飛翔的人，必須先學會站立、行走、奔跑、攀登和舞蹈；人不能一下子飛進飛翔之中。", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "天啊！整整一分钟的幸福！难道这还不够，哪怕是对一生而言？", en: "Good Lord! A whole minute of bliss! Why, isn't it enough, even for a lifetime?", hant: "天啊！整整一分鐘的幸福！難道這還不夠，哪怕是對一生而言？", source: "陀思妥耶夫斯基《白夜》"},
    {zh: "付诸行动的爱，与梦中的爱相比，是一件严酷而可怕的事。但积极的爱是劳作与坚忍，对有些人来说，或许还是一门完整的学问。", en: "Love in action is a harsh and dreadful thing compared with love in dreams. But active love is labour and fortitude, and for some people too, perhaps, a complete science.", hant: "付諸行動的愛，與夢中的愛相比，是一件嚴酷而可怕的事。但積極的愛是勞作與堅忍，對有些人來說，或許還是一門完整的學問。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "同情是全人类存在的主要法则，或许也是唯一的法则。", en: "Compassion is the chief and perhaps the only law of human existence.", hant: "同情是全人類存在的主要法則，或許也是唯一的法則。", source: "陀思妥耶夫斯基《白痴》"},
    {zh: "要像正在活第二次那样生活，仿佛第一次时，你把现在正要做的事做错了。", en: "Live as if you were living for the second time and had acted as wrongly the first time as you are about to act now.", hant: "要像正在活第二次那樣生活，彷彿第一次時，你把現在正要做的事做錯了。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "人真正需要的不是没有张力的状态，而是为一个值得他的目标奋斗、挣扎。他需要的不是不惜一切代价消除张力，而是那等待他去实现的潜在意义的召唤。", en: "What man actually needs is not a tensionless state but rather the striving and struggling for some goal worthy of him. What he needs is not the discharge of tension at any cost, but the call of a potential meaning waiting to be fulfilled by him.", hant: "人真正需要的不是沒有張力的狀態，而是為一個值得他的目標奮鬥、掙扎。他需要的不是不惜一切代價消除張力，而是那等待他去實現的潛在意義的召喚。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "不要瞄准成功——你越瞄准它、把它当作目标，就越会错过它。因为成功和幸福一样，不能追求；它必须随之而来，而且只会作为一个人献身于比自己更伟大的事业的意外副产品，或作为他委身于另一个人的副产品而到来。", en: "Don't aim at success — the more you aim at it and make it a target, the more you are going to miss it. For success, like happiness, cannot be pursued; it must ensue, and it only does so as the unintended side-effect of one's personal dedication to a cause greater than oneself or as the by-product of one's surrender to a person other than oneself.", hant: "不要瞄準成功——你越瞄準它、把它當作目標，就越會錯過它。因為成功和幸福一樣，不能追求；它必須隨之而來，而且只會作為一個人獻身於比自己更偉大的事業的意外副產品，或作為他委身於另一個人的副產品而到來。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "树不会死。它等待着。", en: "The tree does not die. It waits.", hant: "樹不會死。它等待著。", source: "黑塞《德米安》"},
    {zh: "听我说，朋友！我有一条会让你发笑的教义。在我看来，戈文达，爱是世上最重要的事。对伟大的思想家来说，考察世界、解释和鄙视世界也许重要。但我认为，重要的只是爱这个世界，不鄙视它，不彼此仇恨，而是能以爱、钦佩和敬重看待世界、我们自己和一切生灵。", en: "Here is a doctrine at which you will laugh. It seems to me, Govinda, that Love is the most important thing in the world. It may be important to great thinkers to examine the world, to explain and despise it. But I think it is only important to love the world, not to despise it, not for us to hate each other, but to be able to regard the world and ourselves and all beings with love, admiration and respect.", hant: "聽我說，朋友！我有一條會讓你發笑的教義。在我看來，戈文達，愛是世上最重要的事。對偉大的思想家來說，考察世界、解釋和鄙視世界也許重要。但我認為，重要的只是愛這個世界，不鄙視它，不彼此仇恨，而是能以愛、欽佩和敬重看待世界、我們自己和一切生靈。", source: "黑塞《悉达多》"},
    {zh: "相信其他人作为人而存在，这本身就是爱。", en: "Belief in the existence of other human beings as such is love.", hant: "相信其他人作為人而存在，這本身就是愛。", source: "薇依《重负与神恩》"},
    {zh: "工人需要诗歌甚于面包。他们需要让自己的生活成为一首诗。", en: "Workers need poetry more than bread. They need that their life should be a poem.", hant: "工人需要詩歌甚於麵包。他們需要讓自己的生活成為一首詩。", source: "薇依《重负与神恩》"},
    {zh: "没有什么从外部决定我，不是因为没有什么作用于我，恰恰相反，是因为我从一开始就在自身之外，并向世界敞开。", en: "Nothing determines me from outside, not because nothing acts upon me, but, on the contrary, because I am from the start outside myself and open to the world.", hant: "沒有什麼從外部決定我，不是因為沒有什麼作用於我，恰恰相反，是因為我從一開始就在自身之外，並向世界敞開。", source: "梅洛-庞蒂《知觉现象学》"},
    {zh: "在我们自身之内找到力量的中心，归根结底是我们能为同胞作出的最好贡献。", en: "Finding the center of strength within ourselves is in the long run the best contribution we can make to our fellow men.", hant: "在我們自身之內找到力量的中心，歸根結底是我們能為同胞作出的最好貢獻。", source: "罗洛·梅《寻找自我的人》"},
    {zh: "生命来自肉体的存活；但美好的生活来自我们在乎的事物。", en: "Life comes from physical survival; but the good life comes from what we care about.", hant: "生命來自肉體的存活；但美好的生活來自我們在乎的事物。", source: "罗洛·梅《爱与意志》"},
    {zh: "死亡令人痛彻地苦涩，但想到未曾活过便要死去，是无法忍受的。", en: "To die is poignantly bitter, but the idea of having to die without having lived is unbearable.", hant: "死亡令人痛徹地苦澀，但想到未曾活過便要死去，是無法忍受的。", source: "弗洛姆《自为的人》"},
    {zh: "开端是任何工作中最重要的部分。", en: "The beginning is the most important part of any work.", hant: "開端是任何工作中最重要的部分。", source: "柏拉图《理想国》"},
    {zh: "惊奇是哲学家的感受，哲学始于惊奇。", en: "Wonder is the feeling of a philosopher, and philosophy begins in wonder.", hant: "驚奇是哲學家的感受，哲學始於驚奇。", source: "柏拉图《泰阿泰德》"},
    {zh: "教育的目标之一，应该是教人懂得生命是珍贵的。", en: "One of the goals of education should be to teach that life is precious.", hant: "教育的目標之一，應該是教人懂得生命是珍貴的。", source: "马斯洛《动机与人格》"},
    {zh: "当你想要某样东西时，整个宇宙都会合力帮助你实现它。", en: "When you want something, all the universe conspires in helping you to achieve it.", hant: "當你想要某樣東西時，整個宇宙都會合力幫助你實現它。", source: "保罗·柯艾略《牧羊少年奇幻之旅》"},
    {zh: "生命的秘密，不过是跌倒七次，再站起来八次。", en: "The secret of life, though, is to fall seven times and to get up eight times.", hant: "生命的秘密，不過是跌倒七次，再站起來八次。", source: "保罗·柯艾略《牧羊少年奇幻之旅》"},
    {zh: "就我们所能辨明的而言，人类存在的唯一目的，是在纯粹存在的黑暗中点燃一盏光。", en: "As far as we can discern, the sole purpose of human existence is to kindle a light in the darkness of mere being.", hant: "就我們所能辨明的而言，人類存在的唯一目的，是在純粹存在的黑暗中點燃一盞光。", source: "荣格《回忆·梦·思考》"},
    {zh: "我相信，人不会仅仅忍耐下去：他将会胜出。", en: "I believe that man will not merely endure: he will prevail.", hant: "我相信，人不會僅僅忍耐下去：他將會勝出。", source: "福克纳《诺贝尔奖宴会演说》"},
    {zh: "有两样东西，我们越是经常、越是持久地思考它们，就越使心灵充满日新月异、不断增长的赞叹与敬畏：我头顶的星空和我内心的道德律。", en: "Two things fill the mind with ever new and increasing admiration and awe, the oftener and more steadily we reflect on them: the starry heavens above me and the moral law within me.", hant: "有兩樣東西，我們越是經常、越是持久地思考它們，就越使心靈充滿日新月異、不斷增長的讚嘆與敬畏：我頭頂的星空和我內心的道德律。", source: "康德《实践理性批判》"},
    {zh: "于千万人之中遇见你所遇见的人，于千万年之中，时间的无涯的荒野里，没有早一步，也没有晚一步，刚巧赶上了，那也没有别的话可说，惟有轻轻的问一声：“哦，你也在这里吗？”", en: "Among thousands and tens of thousands of people, to meet the person you meet; across thousands and tens of thousands of years, in the boundless wilderness of time, not a step too early, nor a step too late, to arrive just in time — there is nothing else to say but to ask softly: \"Oh, are you here too?\"", hant: "於千萬人之中遇見你所遇見的人，於千萬年之中，時間的無涯的荒野裡，沒有早一步，也沒有晚一步，剛巧趕上了，那也沒有別的話可說，惟有輕輕的問一聲：「哦，你也在這裡嗎？」", source: "张爱玲《爱》"},
    {zh: "不需要一个故事，故事不是必需的，只需一段人生。这正是我犯的错误之一——我曾想为自己要一个故事，而人生本身就足够了。", en: "No need of a story, a story is not compulsory, just a life, that's the mistake I made, one of the mistakes, to have wanted a story for myself, whereas life alone is enough.", hant: "不需要一個故事，故事不是必需的，只需一段人生。這正是我犯的錯誤之一——我曾想為自己要一個故事，而人生本身就足夠了。", source: "塞缪尔·贝克特《无意义的文本》"},
    {zh: "人是在进入与他人的关系时，才显现为人的。", en: "Persons appear by entering into relation to other persons.", hant: "人是在進入與他人的關係時，才顯現為人的。", source: "马丁·布伯《我与你》"},
    {zh: "世界不是神的游戏，而是神的命运。世界的生命、人的生命、你我的生命之中，都有神圣的意义。", en: "The world is not divine sport, it is divine destiny. There is divine meaning in the life of the world, of man, of human persons, of you and of me.", hant: "世界不是神的遊戲，而是神的命運。世界的生命、人的生命、你我的生命之中，都有神聖的意義。", source: "马丁·布伯《我与你》"},
    {zh: "不怀疑的信仰，是死去的信仰。", en: "Faith which does not doubt is dead faith.", hant: "不懷疑的信仰，是死去的信仰。", source: "乌纳穆诺《基督教的苦难》"},
    {zh: "感到这过眼世界之虚空，会在我们心里燃起爱——唯有爱能战胜虚空与短暂，唯有爱能重新充盈生命，并使之永恒。", en: "The feeling of the vanity of the passing world kindles love in us, the only thing that triumphs over the vain and transitory, the only thing that fills life again and eternalizes it.", hant: "感到這過眼世界之虛空，會在我們心裡燃起愛——唯有愛能戰勝虛空與短暫，唯有愛能重新充盈生命，並使之永恆。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "我几乎觉得，希望之于灵魂，正如呼吸之于活着的机体。", en: "I almost think that hope is for the soul what breathing is for the living organism.", hant: "我幾乎覺得，希望之於靈魂，正如呼吸之於活著的機體。", source: "加布里埃尔·马塞尔"},
    {zh: "人总是比他所认识的自己多出一些。他不是一劳永逸地就是他所是的样子，而是一个过程……", en: "Man is always something more than what he knows of himself. He is not what he is simply once and for all, but is a process...", hant: "人總是比他所認識的自己多出一些。他不是一勞永逸地就是他所是的樣子，而是一個過程……", source: "雅斯贝尔斯《时代的精神状况》"},
    {zh: "我们自身的生成之力，在于使传承给我们的东西获得重生。若不想倒退，什么都不可遗忘；但若哲学思考要成为真正的思考，我们的思想就必须源于我们自身的源泉。", en: "Our own power of generation lies in the rebirth of what has been handed down to us. If we do not wish to slip back, nothing must be forgotten; but if philosophising is to be genuine our thoughts must arise from our own source.", hant: "我們自身的生成之力，在於使傳承給我們的東西獲得重生。若不想倒退，什麼都不可遺忘；但若哲學思考要成為真正的思考，我們的思想就必須源於我們自身的源泉。", source: "雅斯贝尔斯"},
    // ---- 2026-12-13 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "没有对生活的爱而不伴随对生活的绝望。", en: "There is no love of life without despair of life.", hant: "沒有對生活的愛而不伴隨對生活的絕望。", source: "加缪《反与正》"},
    {zh: "习惯于绝望，比绝望本身更糟。", en: "The habit of despair is worse than despair itself.", hant: "習慣於絕望，比絕望本身更糟。", source: "加缪《鼠疫》"},
    {zh: "如果生命有意义，那么苦难也必有意义。苦难是生命不可分割的一部分，正如命运和死亡。", en: "If there is a meaning in life at all, then there must be a meaning in suffering. Suffering is an ineradicable part of life, even as fate and death.", hant: "如果生命有意義，那麼苦難也必有意義。苦難是生命不可分割的一部分，正如命運和死亡。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "人并不只是存在，他总是决定自己的存在将是什么样、下一刻将成为什么样。同样，每个人都有在任何瞬间改变的自由。", en: "Man does not simply exist but always decides what his existence will be, what he will become in the next moment. By the same token, every human being has the freedom to change at any instant.", hant: "人並不只是存在，他總是決定自己的存在將是什麼樣、下一刻將成為什麼樣。同樣，每個人都有在任何瞬間改變的自由。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "生命的意义因人而异、因日而异、因时而异。重要的不是生命意义的一般答案，而是某个人在某一时刻的生命所具有的具体意义。", en: "For the meaning of life differs from man to man, from day to day and from hour to hour. What matters, therefore, is not the meaning of life in general but rather the specific meaning of a person's life at a given moment.", hant: "生命的意義因人而異、因日而異、因時而異。重要的不是生命意義的一般答案，而是某個人在某一時刻的生命所具有的具體意義。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "我们会因为相信不真实的东西而受骗，但也确实会因为不相信真实的东西而受骗。", en: "We can be deceived by believing what is untrue, but we certainly are also deceived by not believing what is true.", hant: "我們會因為相信不真實的東西而受騙，但也確實會因為不相信真實的東西而受騙。", source: "克尔凯郭尔《爱的作为》"},
    {zh: "一切属人的事物都有其不完美之处：人只有穿过愿望的反面，才能抵达愿望。", en: "It belongs to the imperfection of everything human that man can only attain his desire by passing through its opposite.", hant: "一切屬人的事物都有其不完美之處：人只有穿過願望的反面，才能抵達願望。", source: "克尔凯郭尔《日记》"},
    {zh: "鸟奋力冲出蛋壳。蛋就是世界。谁想诞生，就必须先毁掉一个世界。", en: "The bird fights its way out of the egg. The egg is the world. Who would be born must first destroy a world.", hant: "鳥奮力衝出蛋殼。蛋就是世界。誰想誕生，就必須先毀掉一個世界。", source: "黑塞《德米安》"},
    {zh: "你里面有一份宁静和一处圣所，你随时可以退到那里，做你自己。很少有人有这种能力，但每个人都可以有。", en: "Within you there is a stillness and a sanctuary to which you can retreat at any time and be yourself. Few people have that capacity and yet everyone could have it.", hant: "你裡面有一份寧靜和一處聖所，你隨時可以退到那裡，做你自己。很少有人有這種能力，但每個人都可以有。", source: "黑塞《悉达多》"},
    {zh: "我想越来越多地学会把事物中必然的东西看作美的；这样，我就会成为使事物变美的人之一。热爱命运：愿这从今以后成为我的爱。", en: "I want to learn more and more to see as beautiful what is necessary in things; then I shall be one of those who makes things beautiful. Amor fati: let that be my love henceforth!", hant: "我想越來越多地學會把事物中必然的東西看作美的；這樣，我就會成為使事物變美的人之一。熱愛命運：願這從今以後成為我的愛。", source: "尼采《快乐的科学》"},
    {zh: "生命本身告诉了我这个秘密：“看哪，”它说，“我是那必须不断超越自身的东西。”", en: "And life itself told me this secret: “Behold,” it said, “I am that which must always overcome itself.”", hant: "生命本身告訴了我這個秘密：「看哪，」它說，「我是那必須不斷超越自身的東西。」", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "爱上帝的整个造物，爱它的全部，也爱其中的每一粒沙。爱每一片叶子、每一道光。爱动物，爱植物，爱一切。", en: "Love all God's creation, the whole and every grain of sand in it. Love every leaf, every ray of God's light. Love the animals, love the plants, love everything.", hant: "愛上帝的整個造物，愛它的全部，也愛其中的每一粒沙。愛每一片葉子、每一道光。愛動物，愛植物，愛一切。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "太初有关系。", en: "In the beginning is relation.", hant: "太初有關係。", source: "马丁·布伯《我与你》"},
    {zh: "有根，也许是人的灵魂最重要、却最不被认识的需要。", en: "To be rooted is perhaps the most important and least recognized need of the human soul.", hant: "有根，也許是人的靈魂最重要、卻最不被認識的需要。", source: "薇依《扎根》"},
    {zh: "爱是一种活动，不是一种被动的感受；它是“置身其中”，不是“坠入其中”。", en: "Love is an activity, not a passive affect; it is a \"standing in,\" not a \"falling for.\"", hant: "愛是一種活動，不是一種被動的感受；它是「置身其中」，不是「墜入其中」。", source: "弗洛姆《爱的艺术》"},
    {zh: "勇气不是没有绝望，而是即使身在绝望之中，也能向前走的能力。", en: "Courage is not the absence of despair; it is, rather, the capacity to move ahead in spite of despair.", hant: "勇氣不是沒有絕望，而是即使身在絕望之中，也能向前走的能力。", source: "罗洛·梅《创造的勇气》"},
    {zh: "世界不是我所思考的，而是我所亲历的。", en: "The world is not what I think, but what I live through.", hant: "世界不是我所思考的，而是我所親歷的。", source: "梅洛-庞蒂《知觉现象学》"},
    {zh: "灵魂总是转向一道它尚未看见的光，一道将要诞生的光，盼望从眼前的黑暗中得到解脱。", en: "The soul always turns towards a light which it does not yet perceive, a light yet to be born, in the hope of being delivered from its present darkness.", hant: "靈魂總是轉向一道它尚未看見的光，一道將要誕生的光，盼望從眼前的黑暗中得到解脫。", source: "加布里埃尔·马塞尔《漫游者》"},
    {zh: "我们总能找到点什么，狄狄，不是吗？好让我们觉得自己存在。", en: "We always find something, eh Didi, to give us the impression we exist?", hant: "我們總能找到點什麼，狄狄，不是嗎？好讓我們覺得自己存在。", source: "塞缪尔·贝克特《等待戈多》"},
    {zh: "我渴望生活，我也活着，尽管违背逻辑。哪怕我不相信宇宙的秩序，我仍爱春天里初绽的、黏黏的小叶子。我爱蓝天。", en: "I have a longing for life, and I go on living in spite of logic. Though I may not believe in the order of the universe, yet I love the sticky little leaves as they open in spring. I love the blue sky.", hant: "我渴望生活，我也活著，儘管違背邏輯。哪怕我不相信宇宙的秩序，我仍愛春天裡初綻的、黏黏的小葉子。我愛藍天。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    // ---- 2026-12-14 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "创造，就是双重地活着。", en: "Creating is living doubly.", hant: "創造，就是雙重地活著。", source: "加缪《西西弗斯神话》"},
    {zh: "人是唯一不肯安于其所是的生灵。", en: "Man is the only creature who refuses to be what he is.", hant: "人是唯一不肯安於其所是的生靈。", source: "加缪《反抗者》"},
    {zh: "信仰是人最高的激情。每一代人中，或许许多人甚至到不了那里，但没有人能走得更远。", en: "Faith is the highest passion in a man. There are perhaps many in every generation who do not even reach it, but no one gets further.", hant: "信仰是人最高的激情。每一代人中，或許許多人甚至到不了那裡，但沒有人能走得更遠。", source: "克尔凯郭尔《恐惧与战栗》"},
    {zh: "以期待之心面对善的可能性，就是希望；正因如此，它不可能是对短暂事物的期待，而是永恒的希望。", en: "To relate oneself expectantly to the possibility of the good is to hope, which for that very reason cannot be any temporal expectancy but is an eternal hope.", hant: "以期待之心面對善的可能性，就是希望；正因如此，它不可能是對短暫事物的期待，而是永恆的希望。", source: "克尔凯郭尔《爱的作为》"},
    {zh: "若一天里没有跳过一支舞，这一天便算虚度；若一个真理没有笑声相伴，它便是虚假的。", en: "And lost be the day to us in which a measure hath not been danced. And false be every truth which hath not had laughter along with it!", hant: "若一天裡沒有跳過一支舞，這一天便算虛度；若一個真理沒有笑聲相伴，它便是虛假的。", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "生活就是天堂，我们都在天堂里，只是我们不愿看见；若我们愿意，明天人间就会成为天堂。", en: "Life is paradise, and we are all in paradise, but we won't see it; if we would, we should have heaven on earth the next day.", hant: "生活就是天堂，我們都在天堂裡，只是我們不願看見；若我們願意，明天人間就會成為天堂。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "人是一个谜：如果你用一生的时间去解它，也不要说你虚度了光阴。我正钻研这个谜，因为我想成为一个人。", en: "Man is a mystery: if you spend your entire life trying to puzzle it out, then do not say that you have wasted your time. I occupy myself with this mystery, because I want to be a man.", hant: "人是一個謎：如果你用一生的時間去解它，也不要說你虛度了光陰。我正鑽研這個謎，因為我想成為一個人。", source: "陀思妥耶夫斯基《致兄长米哈伊尔的信》"},
    {zh: "但不必为眼泪感到羞耻，因为眼泪证明一个人拥有最大的勇气——承受苦难的勇气。", en: "But there was no need to be ashamed of tears, for tears bore witness that a man had the greatest of courage, the courage to suffer.", hant: "但不必為眼淚感到羞恥，因為眼淚證明一個人擁有最大的勇氣——承受苦難的勇氣。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "每一个开始里都住着一种魔力，它守护着我们，帮助我们活下去。", en: "In all beginnings dwells a magic force for guarding us and helping us to live.", hant: "每一個開始裡都住著一種魔力，它守護著我們，幫助我們活下去。", source: "黑塞《玻璃球游戏》"},
    {zh: "哦，这是美好的一天，这将又是美好的一天！毕竟。到目前为止。", en: "Oh this is a happy day, this will have been another happy day! After all. So far.", hant: "哦，這是美好的一天，這將又是美好的一天！畢竟。到目前為止。", source: "塞缪尔·贝克特《美好的日子》"},
    {zh: "我需要一个“你”，才能成为我；当我成为我时，我说出“你”。", en: "I require a Thou to become; becoming I, I say Thou.", hant: "我需要一個「你」，才能成為我；當我成為我時，我說出「你」。", source: "马丁·布伯《我与你》"},
    {zh: "我也并非我想象中的自己。认识到这一点，便是宽恕。", en: "I also am other than I imagine myself to be. To know this is forgiveness.", hant: "我也並非我想像中的自己。認識到這一點，便是寬恕。", source: "薇依《重负与神恩》"},
    {zh: "没有两个存在、也没有两种处境，真正彼此可比。", en: "No two beings, and no two situations, are really commensurable with each other.", hant: "沒有兩個存在、也沒有兩種處境，真正彼此可比。", source: "加布里埃尔·马塞尔《人对抗群众社会》"},
    {zh: "哲学意味着走在路上。它的问题比答案更重要，而每一个答案，都会成为新的问题。", en: "Philosophy means to be on the way. Its questions are more essential than its answers, and every answer becomes a new question.", hant: "哲學意味著走在路上。它的問題比答案更重要，而每一個答案，都會成為新的問題。", source: "雅斯贝尔斯《智慧之路》"},
    {zh: "相信我，我们永远不知道，自己何时做得最好。", en: "We never know, believe me, when we have succeeded best.", hant: "相信我，我們永遠不知道，自己何時做得最好。", source: "乌纳穆诺《随笔与独白》"},
    {zh: "希望，就是在每一刻都准备好迎接尚未诞生的事物；即使它在我们有生之年没有诞生，也不绝望。", en: "To hope means to be ready at every moment for that which is not yet born, and yet not become desperate if there is no birth in our lifetime.", hant: "希望，就是在每一刻都準備好迎接尚未誕生的事物；即使它在我們有生之年沒有誕生，也不絕望。", source: "弗洛姆《希望的革命》"},
    {zh: "与时间好好相处的第一件要事，是学会活在当下的真实之中。从心理上说，这个当下，就是我们所拥有的一切。", en: "The first thing necessary for a constructive dealing with time is to learn to live in the reality of the present moment. For psychologically speaking, this present moment is all we have.", hant: "與時間好好相處的第一件要事，是學會活在當下的真實之中。從心理上說，這個當下，就是我們所擁有的一切。", source: "罗洛·梅《寻找自我的人》"},
    {zh: "哲学家，如那些未刊手稿所说，是一个永远的初学者——这意味着，人们（无论有学识与否）自以为知道的东西，他都不视为理所当然。", en: "The philosopher, as the unpublished works declare, is a perpetual beginner, which means that he takes for granted nothing that men, learned or otherwise, believe they know.", hant: "哲學家，如那些未刊手稿所說，是一個永遠的初學者——這意味著，人們（無論有學識與否）自以為知道的東西，他都不視為理所當然。", source: "梅洛-庞蒂《知觉现象学》"},
    {zh: "我必须通过悬置（epoché）失去世界，才能通过普遍的自我省察重新赢回它。", en: "I must lose the world by epoché, in order to regain it by a universal self-examination.", hant: "我必須通過懸置（epoché）失去世界，才能通過普遍的自我省察重新贏回它。", source: "胡塞尔《笛卡尔式的沉思》"},
    {zh: "在宇宙的尺度上，我们的生命微不足道；然而，我们出现在世界上的这段短暂时光，正是一切有意义的问题由此升起的时刻。", en: "On a cosmic scale, our life is insignificant, yet this brief period when we appear in the world is the time in which all meaningful questions arise.", hant: "在宇宙的尺度上，我們的生命微不足道；然而，我們出現在世界上的這段短暫時光，正是一切有意義的問題由此升起的時刻。", source: "保罗·利科《叙述的时间》"},
    // ---- 2026-12-15 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "别绕弯子了；我爱生活——这才是我真正的弱点。我爱得如此之深，以至于无法想象不是生活的东西。", en: "Let’s not beat around the bush; I love life — that’s my real weakness. I love it so much that I am incapable of imagining what is not life.", hant: "別繞彎子了；我愛生活——這才是我真正的弱點。我愛得如此之深，以至於無法想像不是生活的東西。", source: "加缪《堕落》"},
    {zh: "总的来说，一个下定决心的灵魂，总能想出办法。", en: "Everything considered, a determined soul will always manage.", hant: "總的來說，一個下定決心的靈魂，總能想出辦法。", source: "加缪《西西弗斯神话》"},
    {zh: "上帝从虚无中创造。你说这很奇妙。是的，当然；但他还做了一件更奇妙的事：他使罪人成为圣徒。", en: "God creates out of nothing. Wonderful you say. Yes, to be sure, but He does what is still more wonderful: He makes saints out of sinners.", hant: "上帝從虛無中創造。你說這很奇妙。是的，當然；但他還做了一件更奇妙的事：他使罪人成為聖徒。", source: "克尔凯郭尔《日记》"},
    {zh: "爱的人这样宽恕：他宽恕，他遗忘，他抹去罪过，在爱中转向他所宽恕的人；当他转向他时，自然看不见他背后躺着的东西。", en: "The one who loves forgives in this way; he forgives, he forgets, he blots out the sin, in love he turns toward the one he forgives; but when he turns toward him, he of course, cannot see what is lying behind his back.", hant: "愛的人這樣寬恕：他寬恕，他遺忘，他抹去罪過，在愛中轉向他所寬恕的人；當他轉向他時，自然看不見他背後躺著的東西。", source: "克尔凯郭尔《爱的作为》"},
    {zh: "我们要成为自己生命的诗人——首先是在最微小、最日常的事情上。", en: "We want to be poets of our life — first of all in the smallest most everyday matters.", hant: "我們要成為自己生命的詩人——首先是在最微小、最日常的事情上。", source: "尼采《快乐的科学》"},
    {zh: "解放的印记是什么？——不再在自己面前感到羞耻。", en: "What is the seal of liberation? — No longer being ashamed in front of oneself.", hant: "解放的印記是什麼？——不再在自己面前感到羞恥。", source: "尼采《快乐的科学》"},
    {zh: "爱是把握另一个人最内在核心的唯一方式。一个人若不爱他，就永远无法完全认识他的本质。", en: "Love is the only way to grasp another human being in the innermost core of his personality. No one can become fully aware of the very essence of another human being unless he loves him.", hant: "愛是把握另一個人最內在核心的唯一方式。一個人若不愛他，就永遠無法完全認識他的本質。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "建筑师想加固一座破败的拱门时，会增加压在它上面的重量，因为这样各部分会结合得更牢固。同样，治疗师想促进病人的心理健康，就不应害怕通过重新朝向生命的意义，制造适度的张力。", en: "If architects want to strengthen a decrepit arch, they increase the load which is laid upon it, for thereby the parts are joined more firmly together. So if therapists wish to foster their patients' mental health, they should not be afraid to create a sound amount of tension through a reorientation toward the meaning of one's life.", hant: "建築師想加固一座破敗的拱門時，會增加壓在它上面的重量，因為這樣各部分會結合得更牢固。同樣，治療師想促進病人的心理健康，就不應害怕通過重新朝向生命的意義，製造適度的張力。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "这是人类生命的伟大奥秘：旧日的悲伤，会渐渐化作安静而温柔的喜悦。", en: "It's the great mystery of human life that old grief passes gradually into quiet tender joy.", hant: "這是人類生命的偉大奧秘：舊日的悲傷，會漸漸化作安靜而溫柔的喜悅。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "如果你想得到别人的尊重，最重要的是尊重你自己。唯有自尊，才能使别人尊重你。", en: "If you want to be respected by others the great thing is to respect yourself. Only by that, only by self-respect will you compel others to respect you.", hant: "如果你想得到別人的尊重，最重要的是尊重你自己。唯有自尊，才能使別人尊重你。", source: "陀思妥耶夫斯基《被侮辱与被损害的》"},
    {zh: "每个人只有一个真正的使命——找到通往自己的路。", en: "Each man had only one genuine vocation -- to find the way to himself.", hant: "每個人只有一個真正的使命——找到通往自己的路。", source: "黑塞《德米安》"},
    {zh: "我只想试着按照内心真正的召唤去生活。为什么这如此之难？", en: "I wanted only to try to live in accord with the promptings which came from my true self. Why was that so very difficult?", hant: "我只想試著按照內心真正的召喚去生活。為什麼這如此之難？", source: "黑塞《德米安》"},
    {zh: "基本词语并不陈述某种可能存在于它们之外的东西；它们一被说出，就确立了一种存在方式。", en: "Basic words do not state something that might exist outside them; by being spoken they establish a mode of existence.", hant: "基本詞語並不陳述某種可能存在於它們之外的東西；它們一被說出，就確立了一種存在方式。", source: "马丁·布伯《我与你》"},
    {zh: "艺术是人类两种最高尚努力的象征：建设，以及克制自己不去破坏。", en: "Art is the symbol of the two noblest human efforts: to construct and to refrain from destruction.", hant: "藝術是人類兩種最高尚努力的象徵：建設，以及克制自己不去破壞。", source: "薇依《最初与最后的笔记本》"},
    {zh: "人在生命中的主要任务，是生出他自己，成为他潜在所是的样子。他努力最重要的产物，是他自己的人格。", en: "Man’s main task in life is to give birth to himself, to become what he potentially is. The most important product of his effort is his own personality.", hant: "人在生命中的主要任務，是生出他自己，成為他潛在所是的樣子。他努力最重要的產物，是他自己的人格。", source: "弗洛姆《自为的人》"},
    {zh: "只有对自己有信心的人，才能对别人忠诚。", en: "Only the person who has faith in himself is able to be faithful to others.", hant: "只有對自己有信心的人，才能對別人忠誠。", source: "弗洛姆《自为的人》"},
    {zh: "记忆不只是过去时光在我们身上留下的印记；它守护着对我们最深的希望与恐惧而言有意义的东西。", en: "Memory is not just the imprint of the past time upon us; it is the keeper of what is meaningful for our deepest hopes and fears.", hant: "記憶不只是過去時光在我們身上留下的印記；它守護著對我們最深的希望與恐懼而言有意義的東西。", source: "罗洛·梅《寻找自我的人》"},
    {zh: "人若要仍然是人，就必须沿着意识之路前进。", en: "Man, if he is to remain man, must advance by way of consciousness.", hant: "人若要仍然是人，就必須沿著意識之路前進。", source: "雅斯贝尔斯《时代的精神状况》"},
    {zh: "你还能指望什么呢，人就是他所是的样子，至少有一部分如此。", en: "What do you expect, one is what one is, partly at least.", hant: "你還能指望什麼呢，人就是他所是的樣子，至少有一部分如此。", source: "塞缪尔·贝克特《莫洛伊》"},
    {zh: "每当有人试图压制怀疑，暴政便会出现。", en: "Whenever one tries to suppress doubt, there is tyranny.", hant: "每當有人試圖壓制懷疑，暴政便會出現。", source: "薇依《哲学讲座》"},
    // ---- 2026-12-16 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "存在——或者说，存在应当是——必然的。", en: "Being is - or should be - necessary.", hant: "存在——或者說，存在應當是——必然的。", source: "加布里埃尔·马塞尔《存在哲学》"},
    {zh: "孤立是最糟糕的顾问。", en: "Isolation is the worst possible counselor.", hant: "孤立是最糟糕的顧問。", source: "乌纳穆诺《文明即公民精神》"},
    {zh: "语言超越我们，然而，我们仍在说话。", en: "Language transcends us and yet, we speak.", hant: "語言超越我們，然而，我們仍在說話。", source: "梅洛-庞蒂《行为的结构》"},
    {zh: "经验本身并不是科学。", en: "Experience by itself is not science.", hant: "經驗本身並不是科學。", source: "胡塞尔《纯粹现象学》"},
    {zh: "人离不开美，而我们的时代却假装要将它抛在一边。", en: "Man cannot do without beauty, and this is what our era pretends to want to disregard.", hant: "人離不開美，而我們的時代卻假裝要將它拋在一邊。", source: "加缪《海伦的流放》"},
    {zh: "接受我们周围一切的荒谬，是第一步，是必要的经历：它不应成为死胡同。它唤起一种反抗，而这种反抗可以结出果实。", en: "Accepting the absurdity of everything around us is one step, a necessary experience: it should not become a dead end. It arouses a revolt that can become fruitful.", hant: "接受我們周圍一切的荒謬，是第一步，是必要的經歷：它不應成為死胡同。它喚起一種反抗，而這種反抗可以結出果實。", source: "加缪《抒情与批判散文》"},
    {zh: "生活需要时间。就像任何艺术作品一样，生活需要被思考。", en: "It takes time to live. Like any work of art, life needs to be thought about.", hant: "生活需要時間。就像任何藝術作品一樣，生活需要被思考。", source: "加缪《快乐的死亡》"},
    {zh: "人类理智的职责，是理解有些事情是它无法理解的，并理解那些事情是什么。", en: "It is the duty of the human understanding to understand that there are things which it cannot understand, and what those things are.", hant: "人類理智的職責，是理解有些事情是它無法理解的，並理解那些事情是什麼。", source: "克尔凯郭尔《日记》"},
    {zh: "一个人若意识到自己对一个深情等待他的人、或对一件未完成的工作负有责任，就永远不会抛弃自己的生命。他知道自己为何而存在，也就能承受几乎任何一种活法。", en: "A man who becomes conscious of the responsibility he bears toward a human being who affectionately waits for him, or to an unfinished work, will never be able to throw away his life. He knows the \"why\" for his existence, and will be able to bear almost any \"how.\"", hant: "一個人若意識到自己對一個深情等待他的人、或對一件未完成的工作負有責任，就永遠不會拋棄自己的生命。他知道自己為何而存在，也就能承受幾乎任何一種活法。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "苦难绝不是找到意义的必要条件。我只是坚持：即使在苦难之中，意义仍然是可能的。", en: "In no way is suffering necessary to find meaning. I only insist that meaning is possible even in spite of suffering.", hant: "苦難絕不是找到意義的必要條件。我只是堅持：即使在苦難之中，意義仍然是可能的。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "但每个人都不仅仅是他自己；他还代表着那个独一无二、非常特别、始终重要而非凡的点——世界的现象只以这一种方式在此交汇，永不再来。正因如此，每个人只要活着并顺应自然的意志，就是奇妙的，值得被认真看待。", en: "But every man is more than just himself; he also represents the unique, the very special and always significant and remarkable point at which the world's phenomena intersect, only once in this way and never again. That is why every man, as long as he lives and fulfills the will of nature, is wondrous, and worthy of consideration.", hant: "但每個人都不僅僅是他自己；他還代表著那個獨一無二、非常特別、始終重要而非凡的點——世界的現象只以這一種方式在此交匯，永不再來。正因如此，每個人只要活著並順應自然的意志，就是奇妙的，值得被認真看待。", source: "黑塞《德米安》"},
    {zh: "智慧是无法传达的。智者试图传达的智慧，听起来总是愚蠢的……知识可以传达，智慧却不能。人可以找到它，活出它，借它行奇事，却不能传达和教授它。", en: "Wisdom is not communicable. The wisdom which a wise man tries to communicate always sounds foolish... Knowledge can be communicated, but not wisdom. One can find it, live it, do wonders through it, but one cannot communicate and teach it.", hant: "智慧是無法傳達的。智者試圖傳達的智慧，聽起來總是愚蠢的……知識可以傳達，智慧卻不能。人可以找到它，活出它，借它行奇事，卻不能傳達和教授它。", source: "黑塞《悉达多》"},
    {zh: "真正的求道者不能接受任何教义，如果他真心想找到什么。但已经找到的人，可以赞许每一条道路、每一个目标；没有什么能把他与另外成千上万活在永恒中、呼吸着神圣气息的人分开。", en: "A true seeker could not accept any teachings, not if he sincerely wished to find something. But he who had found, could give his approval to every path, every goal; nothing separated him from all of the other thousands who lived in eternity, who breathed the Divine.", hant: "真正的求道者不能接受任何教義，如果他真心想找到什麼。但已經找到的人，可以贊許每一條道路、每一個目標；沒有什麼能把他與另外成千上萬活在永恆中、呼吸著神聖氣息的人分開。", source: "黑塞《悉达多》"},
    {zh: "纯粹地爱，就是同意保持距离，就是敬重我们与所爱者之间的距离。", en: "To love purely is to consent to distance, it is to adore the distance between ourselves and that which we love.", hant: "純粹地愛，就是同意保持距離，就是敬重我們與所愛者之間的距離。", source: "薇依《重负与神恩》"},
    {zh: "美，是我们不愿改变的东西。", en: "The beautiful is that which we cannot wish to change.", hant: "美，是我們不願改變的東西。", source: "薇依《重负与神恩》"},
    {zh: "“你”以恩典与我相遇——它无法靠寻求找到。但我向它说出基本词语，是我整个存在的行动，是我本质的行动。", en: "The Thou encounters me by grace — it cannot be found by seeking. But that I speak the basic word to it is a deed of my whole being, is my essential deed.", hant: "「你」以恩典與我相遇——它無法靠尋求找到。但我向它說出基本詞語，是我整個存在的行動，是我本質的行動。", source: "马丁·布伯《我与你》"},
    {zh: "动物的眼睛，有力量说出一种伟大的语言。", en: "An animal's eyes have the power to speak a great language.", hant: "動物的眼睛，有力量說出一種偉大的語言。", source: "马丁·布伯《我与你》"},
    {zh: "在大多数情况下，人，即使是最恶毒的人，也比我们以为的要天真、单纯得多。我们自己也是如此。", en: "In most cases, people, even the most vicious, are much more naive and simple-minded than we assume them to be. And this is true of ourselves too.", hant: "在大多數情況下，人，即使是最惡毒的人，也比我們以為的要天真、單純得多。我們自己也是如此。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "思想者把自己的行动看作实验和问题——看作试图发现某种东西的尝试。对他来说，成功与失败首先是答案。", en: "A thinker sees his own actions as experiments and questions — as attempts to find out something. Success and failure are for him answers above all.", hant: "思想者把自己的行動看作實驗和問題——看作試圖發現某種東西的嘗試。對他來說，成功與失敗首先是答案。", source: "尼采《快乐的科学》"},
    {zh: "不成熟的爱说：“我爱你，因为我需要你。”成熟的爱说：“我需要你，因为我爱你。”", en: "Immature love says: \"I love you because I need you.\" Mature love says: \"I need you because I love you.\"", hant: "不成熟的愛說：「我愛你，因為我需要你。」成熟的愛說：「我需要你，因為我愛你。」", source: "弗洛姆《爱的艺术》"},
    // ---- 2026-12-17 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "没有不带阴影的阳光，认识黑夜也必不可少。", en: "There is no sun without shadow, and it is essential to know the night.", hant: "沒有不帶陰影的陽光，認識黑夜也必不可少。", source: "加缪《西西弗斯神话》"},
    {zh: "祈祷不会改变上帝，却会改变献上祈祷的人。", en: "The prayer does not change God, but it changes the one who offers it.", hant: "祈禱不會改變上帝，卻會改變獻上祈禱的人。", source: "克尔凯郭尔《不同精神中的造就讲道》"},
    {zh: "即便是爱自己的人，也要以这样的方式学会爱；没有别的路。爱，也必须学习。", en: "Even those who love themselves will have learned it in this way; for there is no other way. Love, too, has to be learned.", hant: "即便是愛自己的人，也要以這樣的方式學會愛；沒有別的路。愛，也必須學習。", source: "尼采《快乐的科学》"},
    {zh: "人喜欢数算自己的烦恼，却不数算自己的喜乐。若他如其所应地数算，便会看见，每一种命运都为它备有足够的幸福。", en: "Man is fond of reckoning up his troubles, but does not count his joys. If he counted them up as he ought, he would see that every lot has enough happiness provided for it.", hant: "人喜歡數算自己的煩惱，卻不數算自己的喜樂。若他如其所應地數算，便會看見，每一種命運都為它備有足夠的幸福。", source: "陀思妥耶夫斯基《地下室手记》"},
    {zh: "根据意义治疗法，我们可以用三种不同的方式发现生命的意义：（1）创造一件作品或完成一件事；（2）经历某件事或遇见某个人；（3）以我们面对不可避免的苦难时所采取的态度。", en: "According to logotherapy, we can discover this meaning in life in three different ways: (1) by creating a work or doing a deed; (2) by experiencing something or encountering someone; and (3) by the attitude we take toward unavoidable suffering.", hant: "根據意義治療法，我們可以用三種不同的方式發現生命的意義：（1）創造一件作品或完成一件事；（2）經歷某件事或遇見某個人；（3）以我們面對不可避免的苦難時所採取的態度。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "爱不祈求，也不索求。爱必须有力量，在自身之内变得确定。那时，它不再只是被吸引，而是开始吸引。", en: "Love does not entreat; or demand. Love must have the strength to become certain within itself. Then it ceases merely to be attracted and begins to attract.", hant: "愛不祈求，也不索求。愛必須有力量，在自身之內變得確定。那時，它不再只是被吸引，而是開始吸引。", source: "黑塞《德米安》"},
    {zh: "灵魂，是被视为自身具有价值的人。", en: "The soul is the human being considered as having a value in itself.", hant: "靈魂，是被視為自身具有價值的人。", source: "薇依《重负与神恩》"},
    {zh: "人的自由包含停下来的能力，也包含选择我们愿意倾注自身力量的那一种回应。", en: "Human freedom involves our capacity to pause, to choose the one response toward which we wish to throw our weight.", hant: "人的自由包含停下來的能力，也包含選擇我們願意傾注自身力量的那一種回應。", source: "罗洛·梅《创造的勇气》"},
    {zh: "我不接受任何关于生活的绝对公式。没有哪套预设的准则，能预先看尽一个人一生中可能发生的一切。我们活着，便成长，我们的信念也随之改变。它们必须改变。所以我想，我们应当活在这种不断的发现之中。我们应当敞开自己，迎向这场在更清醒的生命意识中展开的冒险。我们应当把整个存在，押在我们愿意探索和体验的心上。", en: "I do not accept any absolute formulas for living. No preconceived code can see ahead to everything that can happen in a man's life. As we live, we grow and our beliefs change. They must change. So I think we should live with this constant discovery. We should be open to this adventure in heightened awareness of living. We should stake our whole existence on our willingness to explore and experience.", hant: "我不接受任何關於生活的絕對公式。沒有哪套預設的準則，能預先看盡一個人一生中可能發生的一切。我們活著，便成長，我們的信念也隨之改變。它們必須改變。所以我想，我們應當活在這種不斷的發現之中。我們應當敞開自己，迎向這場在更清醒的生命意識中展開的冒險。我們應當把整個存在，押在我們願意探索和體驗的心上。", source: "马丁·布伯"},
    {zh: "人们常说：每一个遭受过不幸的人，都宁愿带着自己的不幸做自己，也不愿没有那些不幸而成为别人。", en: "It has often been said that every man who has suffered misfortunes prefers to be himself, even with his misfortunes, rather than to be someone else without them.", hant: "人們常說：每一個遭受過不幸的人，都寧願帶著自己的不幸做自己，也不願沒有那些不幸而成為別人。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "个人无法靠自己成为人。自我存在唯有在与另一个自我存在的交流中才是真实的。", en: "The individual cannot become human by himself. Self-being is only real in communication with another self-being.", hant: "個人無法靠自己成為人。自我存在唯有在與另一個自我存在的交流中才是真實的。", source: "雅斯贝尔斯《论我的哲学》"},
    {zh: "我全部哲学的能动因素，整体来看，可以看作一场顽强而不倦地反对抽象精神的斗争。", en: "The dynamic element in my philosophy, taken as a whole, can be seen as an obstinate and untiring battle against the spirit of abstraction.", hant: "我全部哲學的能動因素，整體來看，可以看作一場頑強而不倦地反對抽象精神的鬥爭。", source: "加布里埃尔·马塞尔《人对抗群众社会》"},
    {zh: "活着，始终是活在对世界的确信之中。", en: "To live is always to live-in-certainty-of-the-world.", hant: "活著，始終是活在對世界的確信之中。", source: "胡塞尔《欧洲科学的危机与超越论现象学》"},
    {zh: "身体是我们拥有一个世界的普遍媒介。", en: "The body is our general medium for having a world.", hant: "身體是我們擁有一個世界的普遍媒介。", source: "梅洛-庞蒂《知觉现象学》"},
    {zh: "握住那只熟悉的相握之手。握住，也被握住。一步一步地走下去，永不后退。", en: "Hold the old holding hand. Hold and be held. Plod on and never recede.", hant: "握住那隻熟悉的相握之手。握住，也被握住。一步一步地走下去，永不後退。", source: "塞缪尔·贝克特《最坏的打算》"},
    {zh: "爱，是主动关心我们所爱之物的生命与成长。", en: "Love is the active concern for the life and the growth of that which we love.", hant: "愛，是主動關心我們所愛之物的生命與成長。", source: "弗洛姆《爱的艺术》"},
    {zh: "意义不是由处境决定的，而是我们以赋予处境的意义来决定自己。", en: "Meanings are not determined by situations, but we determine ourselves by the meanings we give to situations.", hant: "意義不是由處境決定的，而是我們以賦予處境的意義來決定自己。", source: "阿德勒《自卑与超越》"},
    {zh: "人性远没有人们以为的那么糟……事实上可以说，人性的种种可能一向被低估了。", en: "Human nature is not nearly as bad as it has been thought to be... In fact it can be said that the possibilities of human nature have customarily been sold short.", hant: "人性遠沒有人們以為的那麼糟……事實上可以說，人性的種種可能一向被低估了。", source: "马斯洛《存在心理学探索》"},
    {zh: "两种人格的相遇，如同两种化学物质的接触：只要发生反应，两者都会被改变。", en: "The meeting of two personalities is like the contact of two chemical substances: if there is any reaction, both are transformed.", hant: "兩種人格的相遇，如同兩種化學物質的接觸：只要發生反應，兩者都會被改變。", source: "荣格《寻求灵魂的现代人》"},
    {zh: "记住，你的心在哪里，你就会在哪里找到你的宝藏。", en: "Remember that wherever your heart is, there you will find your treasure.", hant: "記住，你的心在哪裡，你就會在哪裡找到你的寶藏。", source: "保罗·柯艾略《牧羊少年奇幻之旅》"},
    // ---- 2026-12-18 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "如果我冒险走错了路，好吧，生活自会以它的惩罚来帮助我。但如果我根本没有冒险，谁又能帮助我呢？", en: "If I have ventured wrongly, very well, life then helps me with its penalty. But if I haven't ventured at all, who helps me then?", hant: "如果我冒險走錯了路，好吧，生活自會以它的懲罰來幫助我。但如果我根本沒有冒險，誰又能幫助我呢？", source: "克尔凯郭尔《致死的疾病》"},
    {zh: "你受多少苦并不重要，只要你还能感到自己活着，感到与一切生灵紧紧相连，只要爱还没有死去！", en: "It matters little that you suffer, so long as you feel alive with a sense of the close bond that connects all living things, so long as love does not die!", hant: "你受多少苦並不重要，只要你還能感到自己活著，感到與一切生靈緊緊相連，只要愛還沒有死去！", source: "黑塞《彼得·卡门青德》"},
    {zh: "在每一个人的心底，从最初的婴儿时期直到坟墓，都有某种东西不屈不挠地期待着：尽管经历过种种罪行——有人犯下，有人承受，有人目睹——它仍期待降临到自己身上的会是善，而不是恶。这正是每一个人身上最神圣的东西。", en: "At the bottom of the heart of every human being, from earliest infancy until the tomb, there is something that goes on indomitably expecting, in the teeth of all experience of crimes committed, suffered, and witnessed, that good and not evil will be done to him. It is this above all that is sacred in every human being.", hant: "在每一個人的心底，從最初的嬰兒時期直到墳墓，都有某種東西不屈不撓地期待著：儘管經歷過種種罪行——有人犯下，有人承受，有人目睹——它仍期待降臨到自己身上的會是善，而不是惡。這正是每一個人身上最神聖的東西。", source: "薇依《人的位格》"},
    {zh: "不，要温暖，温暖，更多的温暖！因为我们死于寒冷，而不是黑暗。杀死我们的不是夜，而是严霜。", en: "No, warmth, warmth, more warmth! for we die of cold and not of darkness. It is not the night kills, but the frost.", hant: "不，要溫暖，溫暖，更多的溫暖！因為我們死於寒冷，而不是黑暗。殺死我們的不是夜，而是嚴霜。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "无论我们以何种方式意识到世界是普遍的视域、是现存对象的连贯宇宙，我们——每一个“我这个人”以及我们所有人一起——都作为在世界中彼此共同生活的人而属于这个世界；世界是我们的世界，它对我们的意识而言，正是通过这种“共同生活”而作为存在者有效的。", en: "In whatever way we may be conscious of the world as universal horizon, as coherent universe of existing objects, we, each ‘I-the-man’ and all of us together, belong to the world as living with one another in the world; and the world is our world, valid for our consciousness as existing precisely through this ‘living together’.", hant: "無論我們以何種方式意識到世界是普遍的視域、是現存對象的連貫宇宙，我們——每一個「我這個人」以及我們所有人一起——都作為在世界中彼此共同生活的人而屬於這個世界；世界是我們的世界，它對我們的意識而言，正是通過這種「共同生活」而作為存在者有效的。", source: "胡塞尔《欧洲科学的危机与超越论现象学》"},
    {zh: "不确定性正是促使人展开自身力量的条件。", en: "Uncertainty is the very condition to impel man to unfold his powers.", hant: "不確定性正是促使人展開自身力量的條件。", source: "弗洛姆《自为的人》"},
    {zh: "我们不会找到一个绝对完美、一劳永逸的答案，但我们仍须竭尽所能，去寻找一个近似的答案。", en: "We shall not find an absolutely perfect answer, an answer established once for all, but, nevertheless, we must use all our ability to find an approximate answer.", hant: "我們不會找到一個絕對完美、一勞永逸的答案，但我們仍須竭盡所能，去尋找一個近似的答案。", source: "阿德勒《自卑与超越》"},
    {zh: "然而，通往完整的正道，不幸是由命运般的绕行与错误的转弯组成的。", en: "But the right way to wholeness is made up, unfortunately, of fateful detours and wrong turnings.", hant: "然而，通往完整的正道，不幸是由命運般的繞行與錯誤的轉彎組成的。", source: "荣格《心理学与炼金术》"},
    {zh: "告诉你的心，对痛苦的恐惧比痛苦本身更糟。", en: "Tell your heart that the fear of suffering is worse than the suffering itself.", hant: "告訴你的心，對痛苦的恐懼比痛苦本身更糟。", source: "保罗·柯艾略《牧羊少年奇幻之旅》"},
    {zh: "的确，我们爱生活，不是因为我们习惯了活着，而是因为我们习惯了爱。", en: "It is true: we love life not because we are used to living, but because we are used to loving.", hant: "的確，我們愛生活，不是因為我們習慣了活著，而是因為我們習慣了愛。", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "人之所以不幸福，是因为他不知道自己幸福。仅此而已。", en: "Man is unhappy because he doesn't know he's happy. It's only that.", hant: "人之所以不幸福，是因為他不知道自己幸福。僅此而已。", source: "陀思妥耶夫斯基《群魔》"},
    {zh: "对异常处境的异常反应，是正常行为。", en: "An abnormal reaction to an abnormal situation is normal behavior.", hant: "對異常處境的異常反應，是正常行為。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "艺术的永恒源头在于：一个人面对一个形式，而这个形式想要通过他成为作品。", en: "This is the eternal origin of art that a human being confronts a form that wants to become a work through him.", hant: "藝術的永恆源頭在於：一個人面對一個形式，而這個形式想要透過他成為作品。", source: "马丁·布伯《我与你》"},
    {zh: "即使最高层次的心理学理解，也不是一种爱的理解。", en: "Even the most elevated psychological understanding is not a loving understanding.", hant: "即使最高層次的心理學理解，也不是一種愛的理解。", source: "雅斯贝尔斯《世界观心理学》"},
    {zh: "正如司汤达所说，一个人能“以自己的热忱为职业”，是极大的幸运。", en: "It is a great good fortune, as Stendhal said, for one “to have his passion as a profession.”", hant: "正如司湯達所說，一個人能「以自己的熱忱為職業」，是極大的幸運。", source: "梅洛-庞蒂《赞美哲学》"},
    {zh: "爱、安全、归属感，以及来自他人的尊重，几乎是情境性困扰、甚至某些轻微性格困扰的万灵药。", en: "Love, safety, belongingness and respect from other people are almost panaceas for the situational disturbances and even for some of the mild character disturbances.", hant: "愛、安全、歸屬感，以及來自他人的尊重，幾乎是情境性困擾、甚至某些輕微性格困擾的萬靈藥。", source: "马斯洛《动机与人格》"},
    {zh: "你们也应当对死亡怀抱美好的希望，陪审团的先生们，并牢记这一真理：一个好人无论生前还是死后都不会受到伤害，他的事务也不会被诸神忽视。", en: "You too must be of good hope as regards death, gentlemen of the jury, and keep this one truth in mind, that a good man cannot be harmed either in life or in death, and that his affairs are not neglected by the gods.", hant: "你們也應當對死亡懷抱美好的希望，陪審團的先生們，並牢記這一真理：一個好人無論生前還是死後都不會受到傷害，他的事務也不會被諸神忽視。", source: "柏拉图《申辩篇》"},
    {zh: "要这样行动：无论是你自己身上的，还是任何其他人身上的人性，你都要始终同时把它当作目的，绝不能仅仅把它当作手段。", en: "So act that you treat humanity, whether in your own person or in the person of any other, always at the same time as an end, never merely as a means.", hant: "要這樣行動：無論是你自己身上的，還是任何其他人身上的人性，你都要始終同時把它當作目的，絕不能僅僅把它當作手段。", source: "康德《道德形而上学奠基》"},
    {zh: "永远去梦想，去瞄准比你自知能做到的更高的目标。不要只想着比你的同时代人或前辈更好。试着比你自己更好。", en: "Always dream and shoot higher than you know you can do. Don't bother just to be better than your contemporaries or predecessors. Try to be better than yourself.", hant: "永遠去夢想，去瞄準比你自知能做到的更高的目標。不要只想著比你的同時代人或前輩更好。試著比你自己更好。", source: "福克纳《巴黎评论》访谈"},
    {zh: "在这动荡的世界里，钱财、地产、天长地久的一切，全不可靠了。靠得住的只有她腔子里的这口气，还有睡在她身边的这个人。", en: "In this turbulent world, money, property, and everything everlasting were all unreliable now. All she could rely on was the breath in her own body, and this man sleeping beside her.", hant: "在這動盪的世界裡，錢財、地產、天長地久的一切，全不可靠了。靠得住的只有她腔子裡的這口氣，還有睡在她身邊的這個人。", source: "张爱玲《倾城之恋》"},
    // ---- 2026-12-19 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "人一旦发现荒谬，便难免想写一本幸福手册。幸福与荒谬是同一片土地的两个儿子，不可分离。", en: "One does not discover the absurd without being tempted to write a manual of happiness. Happiness and the absurd are two sons of the same earth. They are inseparable.", hant: "人一旦發現荒謬，便難免想寫一本幸福手冊。幸福與荒謬是同一片土地的兩個兒子，不可分離。", source: "加缪《西西弗斯神话》"},
    {zh: "不要打断你灵魂的飞翔；不要使你身上最好的东西忧伤；不要以半心半意的愿望和念头削弱你的精神。不断问自己，直到找到答案——因为人可能多次知道一件事、承认它，多次想要一件事、尝试它，然而，只有内心深处的震动，只有心中难以言说的情感，才能使你确信：你所承认的东西属于你，没有任何力量能把它夺走——因为只有那能造就人的真理，才是属于你的真理。", en: "Do not interrupt the flight of your soul; do not distress what is best in you; do not enfeeble your spirit with half wishes and half thoughts. Ask yourself and keep on asking until you find the answer, for one may have known something many times, acknowledged it; one may have willed something many times, attempted it — and yet, only the deep inner motion, only the heart's indescribable emotion, only that will convince you that what you have acknowledged belongs to you, that no power can take it from you — for only the truth that builds up is truth for you.", hant: "不要打斷你靈魂的飛翔；不要使你身上最好的東西憂傷；不要以半心半意的願望和念頭削弱你的精神。不斷問自己，直到找到答案——因為人可能多次知道一件事、承認它，多次想要一件事、嘗試它，然而，只有內心深處的震動，只有心中難以言說的情感，才能使你確信：你所承認的東西屬於你，沒有任何力量能把它奪走——因為只有那能造就人的真理，才是屬於你的真理。", source: "克尔凯郭尔《非此即彼》"},
    {zh: "你的良心说什么？——“你要成为你自己。”", en: "What does your conscience say? — 'You should become the person you are.'", hant: "你的良心說什麼？——「你要成為你自己。」", source: "尼采《快乐的科学》"},
    {zh: "不要忘记这一点：只要创造新的名称、新的估价和新的可能性，长此以往就能创造新的“事物”。", en: "But let us not forget this either: it is enough to create new names and estimations and probabilities in order to create in the long run new 'things.'", hant: "不要忘記這一點：只要創造新的名稱、新的估價和新的可能性，長此以往就能創造新的「事物」。", source: "尼采《快乐的科学》"},
    {zh: "如果你恨一个人，你恨的是他身上属于你自己的一部分。不属于我们自己的东西，不会困扰我们。", en: "If you hate a person, you hate something in him that is part of yourself. What isn't part of ourselves doesn't disturb us.", hant: "如果你恨一個人，你恨的是他身上屬於你自己的一部分。不屬於我們自己的東西，不會困擾我們。", source: "黑塞《德米安》"},
    {zh: "我并不认为自己比大多数人更无知。我曾经是、现在仍是一个寻求者，但我已不再追问星辰与书本；我开始倾听我的血液向我低语的教诲。", en: "I do not consider myself less ignorant than most people. I have been and still am a seeker, but I have ceased to question stars and books; I have begun to listen to the teachings my blood whispers to me.", hant: "我並不認為自己比大多數人更無知。我曾經是、現在仍是一個尋求者，但我已不再追問星辰與書本；我開始傾聽我的血液向我低語的教誨。", source: "黑塞《德米安》"},
    {zh: "我们无法逃避生命的进程，但我们可以训练自己超越命运，也能毫不退缩地直视最痛苦的事物。", en: "We cannot evade life's course, but we can school ourselves to be superior to fortune and also to look unflinchingly upon the most painful things.", hant: "我們無法逃避生命的進程，但我們可以訓練自己超越命運，也能毫不退縮地直視最痛苦的事物。", source: "黑塞《格特鲁德》"},
    {zh: "对一个博大的智慧和深沉的心灵来说，痛苦与苦难总是不可避免的。我想，真正伟大的人，在世上必有深切的悲伤。", en: "Pain and suffering are always inevitable for a large intelligence and a deep heart. The really great men must, I think, have great sadness on earth.", hant: "對一個博大的智慧和深沉的心靈來說，痛苦與苦難總是不可避免的。我想，真正偉大的人，在世上必有深切的悲傷。", source: "陀思妥耶夫斯基《罪与罚》"},
    {zh: "专注达到最高程度时，便与祈祷无异。它以信仰与爱为前提。", en: "Attention, taken to its highest degree, is the same thing as prayer. It presupposes faith and love.", hant: "專注達到最高程度時，便與祈禱無異。它以信仰與愛為前提。", source: "薇依《重负与神恩》"},
    {zh: "我们应当试着以专注来治愈自己的过失，而不是靠意志。", en: "We have to try to cure our faults by attention and not by will.", hant: "我們應當試著以專注來治癒自己的過失，而不是靠意志。", source: "薇依《重负与神恩》"},
    {zh: "关系是相互的。我的“你”影响我，正如我影响它。", en: "Relation is mutual. My Thou affects me, as I affect it.", hant: "關係是相互的。我的「你」影響我，正如我影響它。", source: "马丁·布伯《我与你》"},
    {zh: "一个人接受命运及其所包含的一切苦难的方式，他背负十字架的方式，使他即使在最艰难的境遇中，也有充分的机会为自己的生命增添更深的意义。", en: "The way in which a man accepts his fate and all the suffering it entails, the way in which he takes up his cross, gives him ample opportunity — even under the most difficult circumstances — to add a deeper meaning to his life.", hant: "一個人接受命運及其所包含的一切苦難的方式，他背負十字架的方式，使他即使在最艱難的境遇中，也有充分的機會為自己的生命增添更深的意義。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "爱首先不是与某个特定人的关系；它是一种态度，一种性格取向，决定着一个人与整个世界的关系，而不是只与某个爱的“对象”的关系。", en: "Love is not primarily a relationship to a specific person; it is an attitude, an orientation of character which determines the relatedness of a person to the world as a whole, not toward one “object” of love.", hant: "愛首先不是與某個特定人的關係；它是一種態度，一種性格取向，決定著一個人與整個世界的關係，而不是只與某個愛的「對象」的關係。", source: "弗洛姆《爱的艺术》"},
    {zh: "人生的重大决定，通常与本能和其他神秘的无意识因素的关系，远大于与自觉意志和善意理性的关系。", en: "The great decisions of human life have as a rule far more to do with the instincts and other mysterious unconscious factors than with conscious will and well-meaning reasonableness.", hant: "人生的重大決定，通常與本能和其他神秘的無意識因素的關係，遠大於與自覺意志和善意理性的關係。", source: "荣格《寻求灵魂的现代人》"},
    {zh: "我们不要忘记，只有极少数人是生活的艺术家；生活的艺术是最卓越、也最稀有的艺术。", en: "But we must not forget that only a very few people are artists in life; that the art of life is the most distinguished and rarest of all the arts.", hant: "我們不要忘記，只有極少數人是生活的藝術家；生活的藝術是最卓越、也最稀有的藝術。", source: "荣格《寻求灵魂的现代人》"},
    {zh: "只有我们醒着的那一天，才会真正破晓。还有更多的白昼将要来临。太阳不过是一颗晨星。", en: "Only that day dawns to which we are awake. There is more day to dawn. The sun is but a morning star.", hant: "只有我們醒著的那一天，才會真正破曉。還有更多的白晝將要來臨。太陽不過是一顆晨星。", source: "亨利·大卫·梭罗《瓦尔登湖》"},
    {zh: "清晨，就是我醒来、且我内在有黎明的时刻。", en: "Morning is when I am awake and there is a dawn in me.", hant: "清晨，就是我醒來、且我內在有黎明的時刻。", source: "亨利·大卫·梭罗《瓦尔登湖》"},
    {zh: "只有一件事会使梦想无法实现：对失败的恐惧。", en: "There is only one thing that makes a dream impossible to achieve: the fear of failure.", hant: "只有一件事會使夢想無法實現：對失敗的恐懼。", source: "保罗·柯艾略《牧羊少年奇幻之旅》"},
    {zh: "如果你不表达自己独创的想法，如果你不倾听自己的存在，你便背叛了自己。同时，你也因未能作出自己的贡献，而背叛了你的共同体。", en: "If you do not express your own original ideas, if you do not listen to your own being, you will have betrayed yourself. Also, you will have betrayed your community in failing to make your contribution.", hant: "如果你不表達自己獨創的想法，如果你不傾聽自己的存在，你便背叛了自己。同時，你也因未能作出自己的貢獻，而背叛了你的共同體。", source: "罗洛·梅《创造的勇气》"},
    {zh: "人通过日复一日所作的无数决定，获得价值与尊严。这些决定需要勇气。", en: "People attain worth and dignity by the multitude of decisions they make from day by day. These decisions require courage.", hant: "人通過日復一日所作的無數決定，獲得價值與尊嚴。這些決定需要勇氣。", source: "罗洛·梅《创造的勇气》"},
    // ---- 2026-12-20 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "当一个人把自己与一种永恒的力量联系起来，联系到永远；当他接受自己是那个时间永远无法抹去的人；当他在永恒而不误的意义上意识到自己正是他所是的那个人——这是一个严肃而重大的时刻。", en: "It is an earnest and significant moment when a person links himself to an eternal power for an eternity, when he accepts himself as the one whose remembrance time will never erase, when in an eternal and unerring sense he becomes conscious of himself as the person he is.", hant: "當一個人把自己與一種永恆的力量聯繫起來，聯繫到永遠；當他接受自己是那個時間永遠無法抹去的人；當他在永恆而不誤的意義上意識到自己正是他所是的那個人——這是一個嚴肅而重大的時刻。", source: "克尔凯郭尔《非此即彼》"},
    {zh: "否认偶然的人。——“没有胜利者相信偶然。”", en: "Those who deny chance. — 'No victor believes in chance.'", hant: "否認偶然的人。——「沒有勝利者相信偶然。」", source: "尼采《快乐的科学》"},
    {zh: "神父们、教师们，我思索：“地狱是什么？”我认为，地狱就是不能爱的痛苦。", en: "Fathers and teachers, I ponder, 'What is hell?' I maintain that it is the suffering of being unable to love.", hant: "神父們、教師們，我思索：「地獄是什麼？」我認為，地獄就是不能愛的痛苦。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "有血有肉的人；出生、受苦、死亡的人——尤其，是会死的人；吃、喝、玩耍、睡觉、思考、意欲的人；能被看见、被听见的人；兄弟，真正的兄弟。", en: "The man of flesh and bone; the man who is born, suffers, and dies—above all, who dies; the man who eats and drinks and plays and sleeps and thinks and wills; the man who is seen and heard; the brother, the real brother.", hant: "有血有肉的人；出生、受苦、死亡的人——尤其，是會死的人；吃、喝、玩耍、睡覺、思考、意欲的人；能被看見、被聽見的人；兄弟，真正的兄弟。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "言语并不能很好地表达思想。思想一经表达，立刻总会变得有点不同，有点扭曲，有点愚蠢。", en: "Words do not express thoughts very well. They always become a little different immediately they are expressed, a little distorted, a little foolish.", hant: "言語並不能很好地表達思想。思想一經表達，立刻總會變得有點不同，有點扭曲，有點愚蠢。", source: "黑塞《悉达多》"},
    {zh: "基本词“我—你”建立了关系的世界。", en: "The primary word I-Thou establishes the world of relation.", hant: "基本詞「我—你」建立了關係的世界。", source: "马丁·布伯《我与你》"},
    {zh: "一个人以怎样的方式面对失败，决定了他将成为怎样的人。", en: "The way in which man approaches his failure determines what he will become.", hant: "一個人以怎樣的方式面對失敗，決定了他將成為怎樣的人。", source: "雅斯贝尔斯《智慧之路》"},
    {zh: "希望在于确信：在存在的核心深处，超越一切事实、一切清单与一切计算，有一个神秘的原则与我默契相通；它必然会意愿我所意愿的——只要我所意愿的配得上被意愿，并且确实是我整个存在所意愿的。", en: "Hope consists in asserting that there is at the heart of being, beyond all data, beyond all inventories and all calculations, a mysterious principle which is in connivance with me, which cannot but will that which I will, if what I will deserves to be willed and is, in fact, willed by the whole of my being.", hant: "希望在於確信：在存在的核心深處，超越一切事實、一切清單與一切計算，有一個神秘的原則與我默契相通；它必然會意願我所意願的——只要我所意願的配得上被意願，並且確實是我整個存在所意願的。", source: "加布里埃尔·马塞尔《论本体论的奥秘》"},
    {zh: "我觉得如此美妙的，正是这一点：没有一天——用旧式的话说，几乎没有一天——不在我们的知识上添一点新知，无论多么微小；我是说那一点增添，只要人肯下功夫。", en: "That is what I find so wonderful, that not a day goes by - to speak in the old style - hardly a day, without some addition to one's knowledge however trifling, the addition I mean, provided one takes the pains.", hant: "我覺得如此美妙的，正是這一點：沒有一天——用舊式的話說，幾乎沒有一天——不在我們的知識上添一點新知，無論多麼微小；我是說那一點增添，只要人肯下功夫。", source: "塞缪尔·贝克特《美好的日子》"},
    {zh: "在这一关联中处处都有这样一个因素在起作用：“我能够、也正在这样做，但我也可以换一种做法。”这并不损害一个事实：这种“自由”，像一切自由一样，始终可能遭遇阻碍。", en: "Everywhere in this connexion an \"I can and do, but I can also do otherwise than I am doing\" plays its part — without detriment to the fact that this \"freedom\", like every other, is always open to possible hindrances.", hant: "在這一關聯中處處都有這樣一個因素在起作用：「我能夠、也正在這樣做，但我也可以換一種做法。」這並不損害一個事實：這種「自由」，像一切自由一樣，始終可能遭遇阻礙。", source: "胡塞尔《笛卡尔式的沉思》"},
    {zh: "落到实际生活中，这意味着：我们的目标，是以自由、诚实和责任感活过每一个时刻。", en: "The practical implication is that one's goal is to live each moment with freedom, honesty and responsibility.", hant: "落到實際生活中，這意味著：我們的目標，是以自由、誠實和責任感活過每一個時刻。", source: "罗洛·梅《寻找自我的人》"},
    {zh: "真正重要的，并不是我们对生活抱有什么期待，而是生活对我们抱有什么期待。", en: "It did not really matter what we expected from life, but rather what life expected from us.", hant: "真正重要的，並不是我們對生活抱有什麼期待，而是生活對我們抱有什麼期待。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "愿永恒之光赐予我们的，不是活下去和工作的理由，而是一种圆满感——圆满到使寻找任何这样的理由都不再必要。", en: "May the eternal light give, not a reason for living and working, but a sense of completeness which makes the search for any such reason unnecessary.", hant: "願永恆之光賜予我們的，不是活下去和工作的理由，而是一種圓滿感——圓滿到使尋找任何這樣的理由都不再必要。", source: "薇依《重负与神恩》"},
    {zh: "真理并不只“栖居”于“内在的人”之中；更准确地说，并不存在什么内在的人——人就在世界之中，也只有在世界之中，人才能认识自己。", en: "Truth does not ‘inhabit’ only ‘the inner man’, or more accurately, there is no inner man, man is in the world, and only in the world does he know himself.", hant: "真理並不只「棲居」於「內在的人」之中；更準確地說，並不存在什麼內在的人——人就在世界之中，也只有在世界之中，人才能認識自己。", source: "梅洛-庞蒂《知觉现象学》"},
    {zh: "只有懂得人生意味着有所贡献的人，才能勇敢面对自己的困难，并很有可能成功。", en: "Only the individual who understands that life means contribution will be able to meet his difficulties with courage and with a good chance of success.", hant: "只有懂得人生意味著有所貢獻的人，才能勇敢面對自己的困難，並很有可能成功。", source: "阿德勒《自卑与超越》"},
    {zh: "他意识到自己是一个积极而富有创造力的人，并认识到：人生的意义只有一个，那就是生活本身。", en: "He is aware of himself as an active and creative individual and recognizes that there is only one meaning of life: the act of living itself.", hant: "他意識到自己是一個積極而富有創造力的人，並認識到：人生的意義只有一個，那就是生活本身。", source: "弗洛姆《逃避自由》"},
    {zh: "未经省察的人生，不值得人去过。", en: "The unexamined life is not worth living for a human being.", hant: "未經省察的人生，不值得人去過。", source: "柏拉图《申辩篇》"},
    {zh: "Sapere aude！要有勇气运用你自己的理智！", en: "Sapere aude! Have courage to use your own understanding!", hant: "Sapere aude！要有勇氣運用你自己的理智！", source: "康德《回答这个问题：什么是启蒙？》"},
    {zh: "正是梦想有可能成真，才让人生变得有趣。", en: "It’s the possibility of having a dream come true that makes life interesting.", hant: "正是夢想有可能成真，才讓人生變得有趣。", source: "保罗·柯艾略《牧羊少年奇幻之旅》"},
    {zh: "我拒绝接受人类的终结。", en: "I decline to accept the end of man.", hant: "我拒絕接受人類的終結。", source: "福克纳《诺贝尔奖宴会演说》"},
    // ---- 2026-12-21 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "幸福意味着一种选择，而在那种选择之中，有一种齐心协力的意志，一种清醒的渴望。", en: "Happiness implied a choice, and within that choice a concerted will, a lucid desire.", hant: "幸福意味著一種選擇，而在那種選擇之中，有一種齊心協力的意志，一種清醒的渴望。", source: "加缪《快乐的死亡》"},
    {zh: "也许我们无法阻止这个世界成为一个孩子受折磨的世界。但我们可以减少受折磨孩子的数量。而且，如果你不帮助我们，谁还会帮助我们去做这件事呢？", en: "Perhaps we cannot prevent this world from being a world in which children are tortured. But we can reduce the number of tortured children. And if you don't help us, who else in the world can help us do this?", hant: "也許我們無法阻止這個世界成為一個孩子受折磨的世界。但我們可以減少受折磨孩子的數量。而且，如果你不幫助我們，誰還會幫助我們去做這件事呢？", source: "加缪《抵抗、反抗与死亡》"},
    {zh: "知道某些甜美萦绕不去的夜晚，在我们离去之后仍会不断回到大地与海洋，是的，这帮助我们面对死亡。", en: "Knowing that certain nights whose sweetness lingers will keep returning to the earth and sea after we are gone, yes, this helps us to die.", hant: "知道某些甜美縈繞不去的夜晚，在我們離去之後仍會不斷回到大地與海洋，是的，這幫助我們面對死亡。", source: "加缪《抒情与批判散文》"},
    {zh: "我们先养成活着的习惯，然后才养成思考的习惯。", en: "We get into the habit of living before acquiring the habit of thinking.", hant: "我們先養成活著的習慣，然後才養成思考的習慣。", source: "加缪《西西弗斯神话》"},
    {zh: "艺术赋予我们眼睛和双手，最重要的是，赋予我们良好的良心，使我们能够把自己变成这样一种现象。", en: "Art furnishes us with eyes and hands and above all the good conscience to be able to turn ourselves into such a phenomenon.", hant: "藝術賦予我們眼睛和雙手，最重要的是，賦予我們良好的良心，使我們能夠把自己變成這樣一種現象。", source: "尼采《快乐的科学》"},
    {zh: "我们要么完全没有梦，要么做有趣的梦。我们也应以同样的方式学会清醒——要么全然不清醒，要么以有趣的方式清醒。", en: "We have no dreams at all or interesting ones. We should learn to be awake the same way — not at all or in an interesting manner.", hant: "我們要麼完全沒有夢，要麼做有趣的夢。我們也應以同樣的方式學會清醒——要麼全然不清醒，要麼以有趣的方式清醒。", source: "尼采《快乐的科学》"},
    {zh: "有一件事是必需的——给自己的性格“赋予风格”。", en: "One thing is needful — to 'give style' to one's character.", hant: "有一件事是必需的——給自己的性格「賦予風格」。", source: "尼采《快乐的科学》"},
    {zh: "我们世界中如今有价值的一切，其本身、按其本性并没有价值——自然总是无价值的；它是在某个时候被赋予价值的，作为一份赠礼——而赋予并赠予它的，正是我们。", en: "Whatever has value in our world now does not have value in itself, according to its nature — nature is always value-less, but has been given value at some time, as a present — and it was we who gave and bestowed it.", hant: "我們世界中如今有價值的一切，其本身、按其本性並沒有價值——自然總是無價值的；它是在某個時候被賦予價值的，作為一份贈禮——而賦予並贈予它的，正是我們。", source: "尼采《快乐的科学》"},
    {zh: "革命越深刻，“我的与你的”这一区分就消失得越完全，爱也就越完美。", en: "The more profound the revolution, the more completely the distinction “mine and yours” disappears, and the more perfect is the love.", hant: "革命越深刻，「我的與你的」這一區分就消失得越完全，愛也就越完美。", source: "克尔凯郭尔《爱的作为》"},
    {zh: "真正的爱是爱邻人；或者说，不是去寻找可爱的对象，而是发现那不可爱的对象也可爱。", en: "Yet the true love is love for the neighbor, or it is not to find the lovable object but to find the un-lovable object lovable.", hant: "真正的愛是愛鄰人；或者說，不是去尋找可愛的對象，而是發現那不可愛的對象也可愛。", source: "克尔凯郭尔《爱的作为》"},
    {zh: "没有自在的“我”，只有基本词“我—你”的“我”和基本词“我—它”的“我”。当一个人说“我”时，他指的是其中之一。他所指的那个“我”，在他说“我”时就在场。……谁说出一个基本词，谁就走进这个词，并立于其中。", en: "There is no I as such but only the I of the basic word I-You and the I of the basic word I-It. When a man says I, he means one or the other. The I he means is present when he says I. ... Whoever speaks one of the basic words steps into the word and stands in it.", hant: "沒有自在的「我」，只有基本詞「我—你」的「我」和基本詞「我—它」的「我」。當一個人說「我」時，他指的是其中之一。他所指的那個「我」，在他說「我」時就在場。……誰說出一個基本詞，誰就走進這個詞，並立於其中。", source: "马丁·布伯《我与你》"},
    {zh: "首要的现实不是我思考，而是我活着，因为那些不思考的人也活着。", en: "And the primary reality is not that I think, but that I live, for those also live who do not think.", hant: "首要的現實不是我思考，而是我活著，因為那些不思考的人也活著。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "而爱，尤其当它与命运抗争时，会让我们强烈感到这个表象世界的虚空，并让我们瞥见另一个世界，在那里命运被战胜，自由即是法则。", en: "And love, above all when it struggles against destiny, overwhelms us with the feeling of the vanity of this world of appearances and gives us a glimpse of another world, in which destiny is overcome and liberty is law.", hant: "而愛，尤其當它與命運抗爭時，會讓我們強烈感到這個表象世界的虛空，並讓我們瞥見另一個世界，在那裡命運被戰勝，自由即是法則。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "人们欠我们的，是我们想象他们会给予我们的。我们必须免除他们的这笔债。接受他们不同于我们想象中的造物，就是效仿上帝的舍弃。", en: "Men owe us what we imagine they will give us. We must forgive them this debt. To accept the fact that they are other than the creatures of our imagination is to imitate the renunciation of God.", hant: "人們欠我們的，是我們想像他們會給予我們的。我們必須免除他們的這筆債。接受他們不同於我們想像中的造物，就是效仿上帝的捨棄。", source: "薇依《重负与神恩》"},
    {zh: "在我们向自己把自己弄清楚之前就希望被理解，这是一种过错。", en: "It is a fault to wish to be understood before we have made ourselves clear to ourselves.", hant: "在我們向自己把自己弄清楚之前就希望被理解，這是一種過錯。", source: "薇依《重负与神恩》"},
    {zh: "爱的教师教人抗争；与世界毫无生气地隔绝的教师，教人安宁。", en: "The teacher of love teaches struggle. The teacher of lifeless isolation from the world teaches peace.", hant: "愛的教師教人抗爭；與世界毫無生氣地隔絕的教師，教人安寧。", source: "雅斯贝尔斯《世界观心理学》"},
    {zh: "我们生活在一个似乎建立在拒绝反思之上的世界里。", en: "We are living in a world which seems to be founded on the refusal to reflect.", hant: "我們生活在一個似乎建立在拒絕反思之上的世界裡。", source: "加布里埃尔·马塞尔《人对抗群众社会》"},
    {zh: "在某种意义上，痛苦在它找到意义的那一刻便不再是痛苦，比如牺牲的意义。", en: "In some ways suffering ceases to be suffering at the moment it finds a meaning, such as the meaning of a sacrifice.", hant: "在某種意義上，痛苦在它找到意義的那一刻便不再是痛苦，比如犧牲的意義。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "潜在的佛陀已经存在于罪人之中；他的未来已经在那里。那潜在的、隐藏的佛陀，必须在他身上、在你身上、在每一个人身上被认出来。", en: "The potential Buddha already exists in the sinner; his future is already there. The potential hidden Buddha must be recognized in him, in you, in everybody.", hant: "潛在的佛陀已經存在於罪人之中；他的未來已經在那裡。那潛在的、隱藏的佛陀，必須在他身上、在你身上、在每一個人身上被認出來。", source: "黑塞《悉达多》"},
    {zh: "勇气不是与其他个人价值（如爱或忠诚）并列的一种美德。它是支撑一切其他美德与个人价值、并赋予它们现实性的根基。", en: "Courage is not a virtue of value among other personal values like love or fidelity. It is the foundation that underlies and gives reality to all other virtues and personal values.", hant: "勇氣不是與其他個人價值（如愛或忠誠）並列的一種美德。它是支撐一切其他美德與個人價值、並賦予它們現實性的根基。", source: "罗洛·梅《创造的勇气》"},
    // ---- 2026-12-22 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "我不知道，哲学家的精神还会更希望成为什么，除了一个出色的舞者。", en: "I would not know what the spirit of a philosopher might wish more to be than a good dancer.", hant: "我不知道，哲學家的精神還會更希望成為什麼，除了一個出色的舞者。", source: "尼采《快乐的科学》"},
    {zh: "他们所做的一切美好、精妙或伟大的事，首先都是对他们内心怀疑者的一种反驳。", en: "Everything good, fine or great they do is first of all an argument against the skeptic inside them.", hant: "他們所做的一切美好、精妙或偉大的事，首先都是對他們內心懷疑者的一種反駁。", source: "尼采《快乐的科学》"},
    {zh: "对两个活了同样年数的人，世界总是给予同样总量的经验。是否意识到它们，取决于我们自己。", en: "To two men living the same number of years, the world always provides the same sum of experiences. It is up to us to be conscious of them.", hant: "對兩個活了同樣年數的人，世界總是給予同樣總量的經驗。是否意識到它們，取決於我們自己。", source: "加缪《西西弗斯神话》"},
    {zh: "对于我们所爱的人，我们总是两次欺骗自己——第一次对他们有利，第二次对他们不利。", en: "We always deceive ourselves twice about the people we love — first to their advantage, then to their disadvantage.", hant: "對於我們所愛的人，我們總是兩次欺騙自己——第一次對他們有利，第二次對他們不利。", source: "加缪《快乐的死亡》"},
    {zh: "在我看来，最智慧的人，是那个哪怕一个月一次，也能称自己为傻瓜的人。", en: "The wisest of all, in my opinion, is he who can, if only once a month, call himself a fool.", hant: "在我看來，最智慧的人，是那個哪怕一個月一次，也能稱自己為傻瓜的人。", source: "陀思妥耶夫斯基《波博克》"},
    {zh: "梦与神话，都是我们对自己发出的重要讯息。", en: "Both dreams and myths are important communications from ourselves to ourselves.", hant: "夢與神話，都是我們對自己發出的重要訊息。", source: "弗洛姆"},
    {zh: "勇气，是在获得自由时，去面对随之而来的焦虑的能力。", en: "Courage is the capacity to meet the anxiety which arises as one achieves freedom.", hant: "勇氣，是在獲得自由時，去面對隨之而來的焦慮的能力。", source: "罗洛·梅《寻找自我的人》"},
    {zh: "理性就像一个公开的秘密，任何人、任何时候都能知晓；它是一片安静的空间，每个人都能通过自己的思考走进去。", en: "Reason is like an open secret that can become known to anyone at any time; it is the quiet space into which everyone can enter through his own thought.", hant: "理性就像一個公開的秘密，任何人、任何時候都能知曉；它是一片安靜的空間，每個人都能通過自己的思考走進去。", source: "雅斯贝尔斯"},
    {zh: "我们无法避免冲突——与社会的冲突、与他人的冲突、与自己的冲突。冲突可能带来失败、生命的丧失和潜能的受限，但也可能带来更深的生活，以及更深远的统一的诞生，它们在孕育它们的张力中繁荣。", en: "We cannot avoid conflict, conflict with society, other individuals and with oneself. Conflicts may be the sources of defeat, lost life and a limitation of our potentiality but they may also lead to greater depth of living and the birth of more far-reaching unities, which flourish in the tensions that engender them.", hant: "我們無法避免衝突——與社會的衝突、與他人的衝突、與自己的衝突。衝突可能帶來失敗、生命的喪失和潛能的受限，但也可能帶來更深的生活，以及更深遠的統一的誕生，它們在孕育它們的張力中繁榮。", source: "雅斯贝尔斯"},
    {zh: "批判精神最大的功绩，是它倾向于治愈狂热；而在我们这个狂热的时代，批判精神趋于消失，也是合乎逻辑的。", en: "The greatest merit of the critical spirit is that it tends to cure fanaticism, and it is logical enough that in our own fanatical times the critical spirit should tend to disappear.", hant: "批判精神最大的功績，是它傾向於治癒狂熱；而在我們這個狂熱的時代，批判精神趨於消失，也是合乎邏輯的。", source: "加布里埃尔·马塞尔《人对抗群众社会》"},
    {zh: "然而，这正是我们命运崇高的忧郁：每一个“你”，在我们的世界里都必须变成一个“它”。", en: "This, however, is the sublime melancholy of our lot that every You must become an It in our world.", hant: "然而，這正是我們命運崇高的憂鬱：每一個「你」，在我們的世界裡都必須變成一個「它」。", source: "马丁·布伯《我与你》"},
    {zh: "记忆是个体人格的基础，正如传统是一个民族集体人格的基础。我们活在记忆之中，我们的精神生活归根结底不过是记忆努力存续、努力把自己变成希望，是我们的过去努力把自己变成未来。", en: "Memory is the basis of individual personality, just as tradition is the basis of the collective personality of a people. We live in memory, and our spiritual life is at bottom simply the effort of our memory to persist, to transform itself into hope, the effort of our past to transform itself into our future.", hant: "記憶是個體人格的基礎，正如傳統是一個民族集體人格的基礎。我們活在記憶之中，我們的精神生活歸根結底不過是記憶努力存續、努力把自己變成希望，是我們的過去努力把自己變成未來。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "尘世的虚空与爱，是真正诗歌的两个根本而触动人心的音符。没有哪一个被奏响时，不会让另一个随之震动。对流逝世界的虚空之感，在我们心中点燃爱——唯一能战胜虚空与短暂、唯一能让生命重新充盈并使之永恒的东西。", en: "The vanity of the passing world and love are the two fundamental and heart-penetrating notes of true poetry. And they are two notes of which neither can be sounded without causing the other to vibrate. The feeling of the vanity of the passing world kindles love in us, the only thing that triumphs over the vain and transitory, the only thing that fills life again and eternalizes it.", hant: "塵世的虛空與愛，是真正詩歌的兩個根本而觸動人心的音符。沒有哪一個被奏響時，不會讓另一個隨之震動。對流逝世界的虛空之感，在我們心中點燃愛——唯一能戰勝虛空與短暫、唯一能讓生命重新充盈並使之永恆的東西。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "陷入习惯，就是开始不再存在。", en: "To fall into a habit is to begin to cease to be.", hant: "陷入習慣，就是開始不再存在。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "没有什么会失去，没有什么会完全消逝，因为以某种方式，一切都被延续下来；一切在穿越时间之后，都会回到永恒。", en: "Nothing is lost, nothing wholly passes away, for in some way or another everything is perpetuated; and everything, after passing through time, returns to eternity.", hant: "沒有什麼會失去，沒有什麼會完全消逝，因為以某種方式，一切都被延續下來；一切在穿越時間之後，都會回到永恆。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "我们的生命是一种希望，它不断把自己转化为记忆，而记忆又孕育出希望。让我们活下去吧！", en: "Our life is a hope which is continually converting itself into memory and memory in its turn begets hope. Give us leave to live!", hant: "我們的生命是一種希望，它不斷把自己轉化為記憶，而記憶又孕育出希望。讓我們活下去吧！", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "信仰是意志的行动——是灵魂朝着一种实践的真理、朝着一个人、朝着某种东西的运动，它使我们不只是理解生命，而是使我们活着。", en: "Faith is an act of the will — it is a movement of the soul towards a practical truth, towards a person, towards something that makes us not merely comprehend life, but that makes us live.", hant: "信仰是意志的行動——是靈魂朝著一種實踐的真理、朝著一個人、朝著某種東西的運動，它使我們不只是理解生命，而是使我們活著。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "使用会损害甚至摧毁一切美。事物最崇高的功能，是被凝视。", en: "Use harms and even destroys beauty. The noblest function of an object is to be contemplated.", hant: "使用會損害甚至摧毀一切美。事物最崇高的功能，是被凝視。", source: "乌纳穆诺《雾》"},
    {zh: "如果真像自负的精明所想的那样，我们不该相信任何肉眼看不见的东西，那么我们首先就该放弃相信爱。", en: "If it were so, as conceited sagacity, proud of not being deceived, thinks, that we should believe nothing that we cannot see with our physical eyes, then we first and foremost ought to give up believing in love.", hant: "如果真像自負的精明所想的那樣，我們不該相信任何肉眼看不見的東西，那麼我們首先就該放棄相信愛。", source: "克尔凯郭尔《爱的作为》"},
    {zh: "与世界相连的方式可以是高尚的，也可以是平庸的，但即便是与最卑微的模式相连，也远比孤身一人要好得多。", en: "The kind of relatedness to the world may be noble or trivial, but even being related to the basest kind of pattern is immensely preferable to being alone.", hant: "與世界相連的方式可以是高尚的，也可以是平庸的，但即便是與最卑微的模式相連，也遠比孤身一人要好得多。", source: "弗洛姆《逃避自由》"},
    // ---- 2026-12-23 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "对确定性的追求，会阻碍对意义的寻找。", en: "The quest for certainty blocks the search for meaning.", hant: "對確定性的追求，會阻礙對意義的尋找。", source: "弗洛姆《自为的人》"},
    {zh: "人的生物学弱点，是人类文化的条件。", en: "Man’s biological weakness is the condition of human culture.", hant: "人的生物學弱點，是人類文化的條件。", source: "弗洛姆《逃避自由》"},
    {zh: "一个人若不能深深回应这个世界，就不会常常感到悲伤。", en: "One cannot be deeply responsive to the world without being saddened very often.", hant: "一個人若不能深深回應這個世界，就不會常常感到悲傷。", source: "弗洛姆"},
    {zh: "幸福是什么呢？不过是人与他所过的生活之间那份简单的和谐。", en: "But what is happiness except the simple harmony between a man and the life he leads?", hant: "幸福是什麼呢？不過是人與他所過的生活之間那份簡單的和諧。", source: "加缪《婚礼集》"},
    {zh: "把赌注押在今生，比押在来生更好。", en: "It's better to bet on this life than on the next.", hant: "把賭注押在今生，比押在來生更好。", source: "加缪《快乐的死亡》"},
    {zh: "什么比一切都更古老？是爱。什么比一切都活得更久？是爱。", en: "What is it that is older than everything? It is love. What is it that outlives everything? It is love.", hant: "什麼比一切都更古老？是愛。什麼比一切都活得更久？是愛。", source: "克尔凯郭尔《十八篇造就讲道》"},
    {zh: "什么造就英雄？——同时直面自己最大的苦难与最高的希望。", en: "What makes Heroic?—To face simultaneously one's greatest suffering and one's highest hope.", hant: "什麼造就英雄？——同時直面自己最大的苦難與最高的希望。", source: "尼采《快乐的科学》"},
    {zh: "当人睁开眼睛看向内心——当然，先让它看过外部，好从对照中受益——一切便变得多么清晰而简单。", en: "How all becomes clear and simple when one opens an eye on the within, having of course previously exposed it to the without, in order to benefit by the contrast.", hant: "當人睜開眼睛看向內心——當然，先讓它看過外部，好從對照中受益——一切便變得多麼清晰而簡單。", source: "塞缪尔·贝克特《无名者》"},
    {zh: "我看见太阳；即使看不见太阳，我也知道它在那里。知道太阳在那里——这其中，就有整整一个人生。", en: "I see the sun, and if I don't see the sun, I know it's there. And there's a whole life in that, in knowing that the sun is there.", hant: "我看見太陽；即使看不見太陽，我也知道它在那裡。知道太陽在那裡——這其中，就有整整一個人生。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "但在我们身上、在被命运捉弄的人类身上，有善与理性；我们能比自然与命运更强大，哪怕只有几个小时。我们能在需要时彼此靠近，彼此理解、彼此相爱，活着去安慰彼此。", en: "But there is good and reason in us, in human beings, with whom fortune plays, and we can be stronger than nature and fate, if only for a few hours. And we can draw close to one another in times of need, understand and love one another, and live to comfort each other.", hant: "但在我們身上、在被命運捉弄的人類身上，有善與理性；我們能比自然與命運更強大，哪怕只有幾個小時。我們能在需要時彼此靠近，彼此理解、彼此相愛，活著去安慰彼此。", source: "黑塞《格特鲁德》"},
    {zh: "我得到了自由，去发现自己的倾向与天赋，去塑造自己内心最深的喜悦与悲伤，并把未来看作自己力量的希望与产物，而不是一个陌生的、更高的力量。", en: "I was given the freedom to discover my own inclination and talents, to fashion my inmost pleasures and sorrows myself and to regard the future not as an alien higher power but as the hope and product of my own strength.", hant: "我得到了自由，去發現自己的傾向與天賦，去塑造自己內心最深的喜悅與悲傷，並把未來看作自己力量的希望與產物，而不是一個陌生的、更高的力量。", source: "黑塞《格特鲁德》"},
    {zh: "只提那些正派的人，难道还不够吗？诚然，他们只是少数。而且，他们永远都会是少数。然而，我恰恰在其中看到一种挑战：去加入这少数。因为世界正处于糟糕的境地，但除非我们每个人都尽力而为，一切还会变得更糟。", en: "Wouldn't it suffice just to refer to decent people? It is true that they form a minority. More than that, they always will remain a minority. And yet I see therein the very challenge to join the minority. For the world is in a bad state, but everything will become still worse unless each of us does his best.", hant: "只提那些正派的人，難道還不夠嗎？誠然，他們只是少數。而且，他們永遠都會是少數。然而，我恰恰在其中看到一種挑戰：去加入這少數。因為世界正處於糟糕的境地，但除非我們每個人都盡力而為，一切還會變得更糟。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "焦虑是比现实更好的老师，因为人可以靠避开令人不快的处境，暂时逃避现实；但焦虑是一种始终在场的教育来源，因为人把它带在自己身上。", en: "Anxiety is an even better teacher than reality, for one can temporarily evade reality by avoiding the distasteful situation; but anxiety is a source of education always present because one carries it within.", hant: "焦慮是比現實更好的老師，因為人可以靠避開令人不快的處境，暫時逃避現實；但焦慮是一種始終在場的教育來源，因為人把它帶在自己身上。", source: "罗洛·梅《焦虑的意义》"},
    {zh: "在生活的岔路口，当问题是新生还是衰败时，那个能主动握住船舵、驶向自己所选航向的人，将决定新生的到来——哪怕这条航向与众人意愿相逆。", en: "At the parting of ways in the life-order, where the question is between the new creation or decay, that man will be decisive for new creation who is able on his own initiative to seize the helm and steer a course of his own choosing — even if that course be opposed to the will of the masses.", hant: "在生活的岔路口，當問題是新生還是衰敗時，那個能主動握住船舵、駛向自己所選航向的人，將決定新生的到來——哪怕這條航向與眾人意願相逆。", source: "雅斯贝尔斯《时代的精神状况》"},
    {zh: "但希望的本质，正是不去计较个案；而且可以表明，希望有一种上升的辩证法，借此它升到一个超越一切经验性反驳的层面——那是救赎的层面，与任何形式的成功相对。", en: "But it is of the essence of hope to exclude the consideration of cases; moreover, it can be shown that there exists an ascending dialectic of hope, whereby hope rises to a plane which transcends the level of all possible empirical disproof—the plane of salvation as opposed to that of success in whatever form.", hant: "但希望的本質，正是不去計較個案；而且可以表明，希望有一種上升的辯證法，藉此它升到一個超越一切經驗性反駁的層面——那是救贖的層面，與任何形式的成功相對。", source: "加布里埃尔·马塞尔《论本体论的奥秘》"},
    {zh: "你无法靠站在岸边看浪花翻涌来获得认识；你必须冒险投身其中，必须游泳，警醒并使出全力，哪怕有一刻你觉得自己快要失去意识；唯有如此，别无他途，你才能抵达人类学的洞见。", en: "You do not attain to knowledge by remaining on the shore and watching the foaming waves, you must make the venture and cast yourself in, you must swim, alert and with all your force, even if a moment comes when you think you are losing consciousness; in this way, and in no other, do you reach anthropological insight.", hant: "你無法靠站在岸邊看浪花翻湧來獲得認識；你必須冒險投身其中，必須游泳，警醒並使出全力，哪怕有一刻你覺得自己快要失去意識；唯有如此，別無他途，你才能抵達人類學的洞見。", source: "马丁·布伯《人与人之间》"},
    {zh: "……因为幸福是要活出来、感受出来的东西，而不是靠推理或下定义得来的东西。", en: "...for happiness is a thing that is lived and felt, not a thing that is reasoned or defined.", hant: "……因為幸福是要活出來、感受出來的東西，而不是靠推理或下定義得來的東西。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "人是不朽的，不是因为在一切生灵中唯有他拥有永不枯竭的声音，而是因为他有灵魂，有一种能够同情、牺牲与忍耐的精神。", en: "He is immortal, not because he alone among creatures has an inexhaustible voice, but because he has a soul, a spirit capable of compassion and sacrifice and endurance.", hant: "人是不朽的，不是因為在一切生靈中唯有他擁有永不枯竭的聲音，而是因為他有靈魂，有一種能夠同情、犧牲與忍耐的精神。", source: "福克纳《诺贝尔奖宴会演说》"},
    {zh: "因为当我们爱的时候，我们总是努力成为比现在更好的自己。", en: "Because when we love, we always strive to become better than we are.", hant: "因為當我們愛的時候，我們總是努力成為比現在更好的自己。", source: "保罗·柯艾略《牧羊少年奇幻之旅》"},
    {zh: "一年之中，夜晚和白天一样多，两者也一样长。即使是幸福的人生，也不能没有一定程度的黑暗；如果没有悲伤来平衡，“幸福”这个词就会失去意义。", en: "There are as many nights as days, and the one is just as long as the other in the year's course. Even a happy life cannot be without a measure of darkness, and the word \"happy\" would lose its meaning if it were not balanced by sadness.", hant: "一年之中，夜晚和白天一樣多，兩者也一樣長。即使是幸福的人生，也不能沒有一定程度的黑暗；如果沒有悲傷來平衡，「幸福」這個詞就會失去意義。", source: "荣格"},
    // ---- 2026-12-24 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "我仍然相信，这个世界没有终极意义。但我知道，其中有一样东西有意义，那就是人——因为人是唯一坚持要有意义的生灵。", en: "I continue to believe that this world has no ultimate meaning. But I know that something in it has a meaning and that is man, because he is the only creature to insist on having one.", hant: "我仍然相信，這個世界沒有終極意義。但我知道，其中有一樣東西有意義，那就是人——因為人是唯一堅持要有意義的生靈。", source: "加缪《致一位德国友人的信》"},
    {zh: "没有一个在世上伟大过的人会被遗忘；每个人都以自己的方式伟大，而他的伟大，正与他所爱之物的伟大相称。", en: "No one who was great in the world will be forgotten, but everyone was great in his own way, and everyone in proportion to the greatness of that which he loved.", hant: "沒有一個在世上偉大過的人會被遺忘；每個人都以自己的方式偉大，而他的偉大，正與他所愛之物的偉大相稱。", source: "克尔凯郭尔《恐惧与战栗》"},
    {zh: "不能蜕皮的蛇会死去；那些被阻碍着、无法改变看法的头脑也是如此，它们便不再是头脑。", en: "The snake that cannot cast its skin perishes. So too with those minds which are prevented from changing their views: they cease to be minds.", hant: "不能蛻皮的蛇會死去；那些被阻礙著、無法改變看法的頭腦也是如此，它們便不再是頭腦。", source: "尼采《曙光》"},
    {zh: "寻找意味着心中有目标；找到则意味着自由、敞开，没有目标。", en: "Seeking means: to have a goal; but finding means: to be free, to be receptive, to have no goal.", hant: "尋找意味著心中有目標；找到則意味著自由、敞開，沒有目標。", source: "黑塞《悉达多》"},
    {zh: "你必须找到自己的梦，路就会变得容易。但没有哪个梦会永远持续，一个梦之后总会有另一个梦，不要执着于任何一个。", en: "You must find your dream, then the way becomes easy. But there is no dream that lasts forever, each dream is followed by another, and one should not cling to any particular one.", hant: "你必須找到自己的夢，路就會變得容易。但沒有哪個夢會永遠持續，一個夢之後總會有另一個夢，不要執著於任何一個。", source: "黑塞《德米安》"},
    {zh: "重要的是生命，唯有生命——那不断发现的过程，永恒而持续的过程，而不是发现本身。", en: "It's life that matters, nothing but life—the process of discovering, the everlasting and perpetual process, not the discovery itself, at all.", hant: "重要的是生命，唯有生命——那不斷發現的過程，永恆而持續的過程，而不是發現本身。", source: "陀思妥耶夫斯基《白痴》"},
    {zh: "人有什么不能熬过去的呢！人是一种能适应任何境遇的生灵，我想，这正是关于人最好的定义。", en: "What cannot man live through! Man is a creature that can get accustomed to anything, and I think that is the best definition of him.", hant: "人有什麼不能熬過去的呢！人是一種能適應任何境遇的生靈，我想，這正是關於人最好的定義。", source: "陀思妥耶夫斯基《死屋手记》"},
    {zh: "人不该去寻找抽象的生命意义。每个人都有自己特定的天职或使命，要去完成一项具体的、等待实现的任务。在这件事上，他无可替代，他的生命也无法重来。因此，每个人的任务，都和他实现它的独特机会一样，是独一无二的。", en: "One should not search for an abstract meaning of life. Everyone has his own specific vocation or mission in life to carry out a concrete assignment which demands fulfillment. Therein he cannot be replaced, nor can his life be repeated. Thus, everyone's task is as unique as is his specific opportunity to implement it.", hant: "人不該去尋找抽象的生命意義。每個人都有自己特定的天職或使命，要去完成一項具體的、等待實現的任務。在這件事上，他無可替代，他的生命也無法重來。因此，每個人的任務，都和他實現它的獨特機會一樣，是獨一無二的。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "爱意味着既向消极敞开自己，也向积极敞开——既迎接悲伤、哀痛与失望，也迎接喜悦、圆满，和一种我们此前不知道自己能够拥有的强烈意识。", en: "To love means to open ourselves to the negative as well as the positive — to grief, sorrow, and disappointment as well as to joy, fulfillment, and an intensity of consciousness we did not know was possible before.", hant: "愛意味著既向消極敞開自己，也向積極敞開——既迎接悲傷、哀痛與失望，也迎接喜悅、圓滿，和一種我們此前不知道自己能夠擁有的強烈意識。", source: "罗洛·梅《爱与意志》"},
    {zh: "情感栖居在人心里，但人栖居在他的爱里。这不是比喻，而是真切的事实。爱不会紧抓着“我”，把“你”只当作自己的“内容”、自己的对象；爱存在于“我”与“你”之间。", en: "Feelings dwell in man; but man dwells in his love. That is no metaphor, but the actual truth. Love does not cling to the I in such a way as to have the Thou only for its \"content,\" its object; but love is between I and Thou.", hant: "情感棲居在人心裡，但人棲居在他的愛裡。這不是比喻，而是真切的事實。愛不會緊抓著「我」，把「你」只當作自己的「內容」、自己的對象；愛存在於「我」與「你」之間。", source: "马丁·布伯《我与你》"},
    {zh: "这样行动吧：使你在自己和他人的判断中配得上永恒，使你成为不可替代的人，使你不配死去。", en: "Act so that in your own judgment and in the judgment of others you may merit eternity, act so that you may become irreplaceable, act so that you may not merit death.", hant: "這樣行動吧：使你在自己和他人的判斷中配得上永恆，使你成為不可替代的人，使你不配死去。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "最平常的真理，当它涌遍整个灵魂时，就像一次启示。", en: "The most commonplace truth when it floods the whole soul is like a revelation.", hant: "最平常的真理，當它湧遍整個靈魂時，就像一次啟示。", source: "薇依《重负与神恩》"},
    {zh: "使人成为哲学家的，是那种不停往返的运动：从知识回到无知，再从无知回到知识，并在这种运动中得到一种安息。", en: "What makes a philosopher is the movement which leads back without ceasing from knowledge to ignorance, from ignorance to knowledge, and a kind of rest in this movement.", hant: "使人成為哲學家的，是那種不停往返的運動：從知識回到無知，再從無知回到知識，並在這種運動中得到一種安息。", source: "梅洛-庞蒂《赞美哲学》"},
    {zh: "我们唯有对所爱、所怜悯之物，才能有真正的认识。", en: "We can know nothing well save what we love, save what we pity.", hant: "我們唯有對所愛、所憐憫之物，才能有真正的認識。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "每个人都有对他人感兴趣的能力；但这份能力需要训练和练习，否则它的发展就会受阻。", en: "Everybody has the capacity to be interested in others; but this capacity must be trained and exercised or its development will be frustrated.", hant: "每個人都有對他人感興趣的能力；但這份能力需要訓練和練習，否則它的發展就會受阻。", source: "阿德勒《自卑与超越》"},
    {zh: "人似乎远比现代心理学理论所允许的更自主、更能自我主宰。", en: "Human beings seem to be far more autonomous and self-governed than modern psychological theory allows for.", hant: "人似乎遠比現代心理學理論所允許的更自主、更能自我主宰。", source: "马斯洛《动机与人格》"},
    {zh: "一个人被爱，只因被爱。爱不需要理由。", en: "One is loved because one is loved. No reason is needed for loving.", hant: "一個人被愛，只因被愛。愛不需要理由。", source: "保罗·柯艾略《牧羊少年奇幻之旅》"},
    {zh: "一切混沌之中都有一个宇宙，一切无序之中都有一种秘密的秩序。", en: "In all chaos there is a cosmos, in all disorder a secret order.", hant: "一切混沌之中都有一個宇宙，一切無序之中都有一種秘密的秩序。", source: "荣格《原型与集体无意识》"},
    {zh: "在目的王国中，一切事物要么有价格，要么有尊严。有价格的东西可以被等价的他物替代；而高于一切价格、因而不容许任何等价物的东西，则有尊严。", en: "In the kingdom of ends everything has either a price or a dignity. What has a price can be replaced by something else as its equivalent; what on the other hand is raised above all price and therefore admits of no equivalent has a dignity.", hant: "在目的王國中，一切事物要麼有價格，要麼有尊嚴。有價格的東西可以被等價的他物替代；而高於一切價格、因而不容許任何等價物的東西，則有尊嚴。", source: "康德《道德形而上学奠基》"},
    {zh: "在悲伤与虚无之间，我选择悲伤。", en: "Between grief and nothing I will take grief.", hant: "在悲傷與虛無之間，我選擇悲傷。", source: "福克纳《野棕榈》"},
    // ---- 2026-12-25 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "能弯曲的心是有福的；它们永远不会破碎。", en: "Blessed are the hearts that can bend; they shall never be broken.", hant: "能彎曲的心是有福的；它們永遠不會破碎。", source: "加缪《快乐的死亡》"},
    {zh: "但归根结底，人活下去所需的勇气，比自杀所需的更多。", en: "But in the end one needs more courage to live than to kill himself.", hant: "但歸根結底，人活下去所需的勇氣，比自殺所需的更多。", source: "加缪《快乐的死亡》"},
    {zh: "如果世界是清晰的，艺术就不会存在。", en: "If the world were clear, art would not exist.", hant: "如果世界是清晰的，藝術就不會存在。", source: "加缪《西西弗斯神话》"},
    {zh: "人通过发现那些偏离正道的路，才认清自己的道路。", en: "One recognizes one's course by discovering the paths that stray from it.", hant: "人通過發現那些偏離正道的路，才認清自己的道路。", source: "加缪《西西弗斯神话》"},
    {zh: "在所有教人耐心与清醒的学校里，创造是最有效的一所。", en: "Of all the schools of patience and lucidity, creation is the most effective.", hant: "在所有教人耐心與清醒的學校裡，創造是最有效的一所。", source: "加缪《西西弗斯神话》"},
    {zh: "他的命运属于他自己。他的岩石，是他自己的事。", en: "His fate belongs to him. His rock is his thing.", hant: "他的命運屬於他自己。他的岩石，是他自己的事。", source: "加缪《西西弗斯神话》"},
    {zh: "在思想上最大的节省，是接受世界不可理解——并把注意力放到人身上。", en: "The greatest saving one can make in the order of thought is to accept the unintelligibility of the world — and to pay attention to man.", hant: "在思想上最大的節省，是接受世界不可理解——並把注意力放到人身上。", source: "加缪《笔记》"},
    {zh: "我们始终与自己相伴。", en: "We are always in our own company.", hant: "我們始終與自己相伴。", source: "尼采《快乐的科学》"},
    {zh: "思想是我们情感的影子——总是更暗、更空、更简单。", en: "Thoughts are the shadows of our feelings — always darker, emptier, simpler.", hant: "思想是我們情感的影子——總是更暗、更空、更簡單。", source: "尼采《快乐的科学》"},
    {zh: "人被说成是理性的动物。我不知道为什么不把他定义为情感的动物。也许，使他区别于其他动物的，是感受，而不是理性。", en: "Man is said to be a reasoning animal. I do not know why he has not been defined as an affective or feeling animal. Perhaps that which differentiates him from other animals is feeling rather than reason.", hant: "人被說成是理性的動物。我不知道為什麼不把他定義為情感的動物。也許，使他區別於其他動物的，是感受，而不是理性。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "真理是 sum, ergo cogito——我存在，所以我思考，尽管并非一切存在之物都会思考。", en: "The truth is sum, ergo cogito — I am, therefore I think, although not everything that is thinks.", hant: "真理是 sum, ergo cogito——我存在，所以我思考，儘管並非一切存在之物都會思考。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "命运不在人身上，而在人的周围。", en: "Fate is not in man but around him.", hant: "命運不在人身上，而在人的周圍。", source: "加缪《快乐的死亡》"},
    {zh: "荒谬的人说“是”，从此他的努力将永不停息。", en: "The absurd man says yes and his effort will henceforth be unceasing.", hant: "荒謬的人說「是」，從此他的努力將永不停息。", source: "加缪《西西弗斯神话》"},
    {zh: "这是艺术永恒的起源：一个人面对一个形象，它想借他成为作品。它不是他灵魂的虚构，而是向灵魂显现、并要求灵魂发挥创造力的东西。", en: "This is the eternal origin of art that a human being confronts a form that wants to become a work through him. Not a figment of his soul but something that appears to the soul and demands the soul's creative power.", hant: "這是藝術永恆的起源：一個人面對一個形象，它想借他成為作品。它不是他靈魂的虛構，而是向靈魂顯現、並要求靈魂發揮創造力的東西。", source: "马丁·布伯《我与你》"},
    {zh: "说到底，我们都理解那最高的东西。一个孩子、最简单的人和最有智慧的人，都理解那最高的东西。", en: "Basically we all understand the highest. A child, the simplest person, and the wisest all understand the highest.", hant: "說到底，我們都理解那最高的東西。一個孩子、最簡單的人和最有智慧的人，都理解那最高的東西。", source: "克尔凯郭尔《爱的作为》"},
    {zh: "每个人都能施展魔法，每个人都能抵达目标——只要他能够思考，能够等待，能够斋戒。", en: "Everyone can perform magic, everyone can reach his goals, if he is able to think, if he is able to wait, if he is able to fast.", hant: "每個人都能施展魔法，每個人都能抵達目標——只要他能夠思考，能夠等待，能夠齋戒。", source: "黑塞《悉达多》"},
    {zh: "意义与真实并不藏在事物背后的某处，它们就在事物之中，在一切事物之中。", en: "Meaning and reality were not hidden somewhere behind things, they were in them, in all of them.", hant: "意義與真實並不藏在事物背後的某處，它們就在事物之中，在一切事物之中。", source: "黑塞《悉达多》"},
    {zh: "唯有不带欲望、不执着于对象的努力，才必然蕴含回报。", en: "It is only effort without desire (not attached to an object) which infallibly contains a reward.", hant: "唯有不帶欲望、不執著於對象的努力，才必然蘊含回報。", source: "薇依《重负与神恩》"},
    {zh: "爱是神与人的老师，因为没有人能在不渴望学习的情况下学会。", en: "Love is the teacher of gods and men, for no one learns without desiring to learn.", hant: "愛是神與人的老師，因為沒有人能在不渴望學習的情況下學會。", source: "薇依《重负与神恩》"},
    {zh: "我们与每一个人的关系，应当是一个宇宙观与另一个宇宙观的关系，而不是与宇宙某一部分的关系。", en: "We should have with each person the relationship of one conception of the universe to another conception of the universe, and not to a part of the universe.", hant: "我們與每一個人的關係，應當是一個宇宙觀與另一個宇宙觀的關係，而不是與宇宙某一部分的關係。", source: "薇依《重负与神恩》"},
    // ---- 2026-12-26 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "和伟大的作品一样，深厚的情感总是意味着比它自觉说出的更多。", en: "Like great works, deep feelings always mean more than they are conscious of saying.", hant: "和偉大的作品一樣，深厚的情感總是意味著比它自覺說出的更多。", source: "加缪《西西弗斯神话》"},
    {zh: "我想知道，我能否只靠我所知道的活下去，仅此而已。", en: "I want to know whether I can live with what I know and with that alone.", hant: "我想知道，我能否只靠我所知道的活下去，僅此而已。", source: "加缪《西西弗斯神话》"},
    {zh: "前面所说的只是界定一种思考方式。但关键是活下去。", en: "The preceding merely defines a way of thinking. But the point is to live.", hant: "前面所說的只是界定一種思考方式。但關鍵是活下去。", source: "加缪《西西弗斯神话》"},
    {zh: "妈妈常说，人总能找到值得高兴的事。", en: "Maman used to say that you can always find something to be happy about.", hant: "媽媽常說，人總能找到值得高興的事。", source: "加缪《局外人》"},
    {zh: "我也许不确定自己真正感兴趣的是什么，但我完全确定自己不感兴趣的是什么。", en: "I may not have been sure about what really did interest me, but I was absolutely sure about what didn't.", hant: "我也許不確定自己真正感興趣的是什麼，但我完全確定自己不感興趣的是什麼。", source: "加缪《局外人》"},
    {zh: "理想主义者的对面，常常是一个没有爱的人。", en: "The opposite of an idealist is too often a man without love.", hant: "理想主義者的對面，常常是一個沒有愛的人。", source: "加缪《快乐的死亡》"},
    {zh: "如果我就是我所拥有的，而我所拥有的失去了，那么我又是谁？", en: "If I am what I have and if what I have is lost, who then am I?", hant: "如果我就是我所擁有的，而我所擁有的失去了，那麼我又是誰？", source: "弗洛姆《占有还是存在》"},
    {zh: "混乱不是我发明的。听人谈话五分钟，我们就会敏锐地意识到这种混乱。它无处不在，而我们现在唯一的机会，是让它进来。", en: "The confusion is not my invention. We cannot listen to a conversation for five minutes without being acutely aware of the confusion. It is all around us and our only chance now is to let it in.", hant: "混亂不是我發明的。聽人談話五分鐘，我們就會敏銳地意識到這種混亂。它無處不在，而我們現在唯一的機會，是讓它進來。", source: "塞缪尔·贝克特"},
    {zh: "幸福表明，人已找到人类存在问题的答案：富有成效地实现自己的潜能，同时与世界合一，又保持自我的完整。当他富有成效地运用自己的力量时，他的力量反而增长，他“燃烧而不被耗尽”。", en: "Happiness is the indication that man has found the answer to the problem of human existence: the productive realization of his potentialities and thus, simultaneously, being one with the world and preserving the integrity of his self. In spending his energy productively he increases his powers, he \"burns without being consumed.\"", hant: "幸福表明，人已找到人類存在問題的答案：富有成效地實現自己的潛能，同時與世界合一，又保持自我的完整。當他富有成效地運用自己的力量時，他的力量反而增長，他「燃燒而不被耗盡」。", source: "弗洛姆《自为的人》"},
    {zh: "爱是一种活动，而不是一种被动的情感；它是“站进去”，而不是“陷进去”。最笼统地说，爱的主动性可以这样描述：爱主要是给予，而不是接受。", en: "Love is an activity, not a passive affect; it is a \"standing in,\" not a \"falling for.\" In the most general way, the active character of love can be described by stating that love is primarily giving, not receiving.", hant: "愛是一種活動，而不是一種被動的情感；它是「站進去」，而不是「陷進去」。最籠統地說，愛的主動性可以這樣描述：愛主要是給予，而不是接受。", source: "弗洛姆《爱的艺术》"},
    {zh: "所有人都需要帮助，也彼此依赖。人类的团结，是任何一个人得以展开自己的必要条件。", en: "All men are in need of help and depend on one another. Human solidarity is the necessary condition for the unfolding of any one individual.", hant: "所有人都需要幫助，也彼此依賴。人類的團結，是任何一個人得以展開自己的必要條件。", source: "弗洛姆《爱的艺术》"},
    {zh: "相信爱可能成为一种社会现象，而不仅仅是个别例外，这是一种理性的信念，它源于对人性本身的洞察。", en: "To have faith in the possibility of love as a social and not only exceptional-individual phenomenon, is a rational faith based on the insight into the very nature of man.", hant: "相信愛可能成為一種社會現象，而不僅僅是個別例外，這是一種理性的信念，它源於對人性本身的洞察。", source: "弗洛姆《爱的艺术》"},
    {zh: "我相信，爱的体验是人所能享有的最富人性、也最使人成为人的行为；和理性一样，如果只从局部去理解它，它便毫无意义。", en: "I believe that the experience of love is the most human and humanizing act that it is given to man to enjoy and that it, like reason, makes no sense if conceived in a partial way.", hant: "我相信，愛的體驗是人所能享有的最富人性、也最使人成為人的行為；和理性一樣，如果只從局部去理解它，它便毫無意義。", source: "弗洛姆"},
    {zh: "我相信，没有人能替别人做选择来“拯救”他。想帮助他，只能真诚而有爱地指出可能的出路，不带伤感，也不抱幻想。", en: "I believe that none can \"save\" his fellow man by making a choice for him. To help him, he can indicate the possible alternatives, with sincerity and love, without being sentimental and without illusion.", hant: "我相信，沒有人能替別人做選擇來「拯救」他。想幫助他，只能真誠而有愛地指出可能的出路，不帶傷感，也不抱幻想。", source: "弗洛姆"},
    {zh: "我相信，自由不是一种我们“有”或“没有”的恒常属性；也许只有一个现实：在做出选择的过程中解放自己。人生中每一步成熟的提升，都会增强人选择那条使人自由的道路的能力。", en: "I believe that freedom is not a constant attribute that \"we have\" or \"we don't have\"; perhaps there is only one reality: the act of liberating ourselves in the process of using choices. Every step in life that heightens the maturity of man heightens his ability to choose the freeing alternative.", hant: "我相信，自由不是一種我們「有」或「沒有」的恆常屬性；也許只有一個現實：在做出選擇的過程中解放自己。人生中每一步成熟的提升，都會增強人選擇那條使人自由的道路的能力。", source: "弗洛姆"},
    {zh: "我既不想死，也不想去想死；我想永远、永远、永远地活下去。", en: "I neither want to die nor do I want to want to die; I want to live for ever and ever and ever.", hant: "我既不想死，也不想去想死；我想永遠、永遠、永遠地活下去。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "没有什么比个体更普遍，因为属于每个人的，也属于所有人。", en: "There is nothing more universal than the individual, for what is the property of each is the property of all.", hant: "沒有什麼比個體更普遍，因為屬於每個人的，也屬於所有人。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "生命不能臣服于理性，因为生命的目的在于活着，而不在于理解。", en: "Life cannot submit itself to reason, because the end of life is living and not understanding.", hant: "生命不能臣服於理性，因為生命的目的在於活著，而不在於理解。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "信仰在普遍的同意中找不到安全感，在传统和权威中也找不到。它向自己的敌人——理性——寻求支撑。", en: "Faith feels itself secure neither with universal consent, nor with tradition, nor with authority. It seeks support of its enemy, reason.", hant: "信仰在普遍的同意中找不到安全感，在傳統和權威中也找不到。它向自己的敵人——理性——尋求支撐。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "情感无法把安慰变成真理，理性也无法把真理变成安慰。", en: "Feeling does not succeed in converting consolation into truth, nor does reason succeed in converting truth into consolation.", hant: "情感無法把安慰變成真理，理性也無法把真理變成安慰。", source: "乌纳穆诺《生命的悲剧意识》"},
    // ---- 2026-12-27 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "人之伟大，在于他是一座桥，而不是一个目标。", en: "What is great in man is that he is a bridge and not a goal.", hant: "人之偉大，在於他是一座橋，而不是一個目標。", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "你的身体里，藏着比你最深邃的哲学更多的智慧。", en: "There is more wisdom in your body than in your deepest philosophy.", hant: "你的身體裡，藏著比你最深邃的哲學更多的智慧。", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "成熟意味着：重新找回自己孩提时玩耍的那份认真。", en: "Mature manhood: that means to have rediscovered the seriousness one had as a child at play.", hant: "成熟意味著：重新找回自己孩提時玩耍的那份認真。", source: "尼采《善恶的彼岸》"},
    {zh: "自由，就其具体含义而言，在于能够选择。", en: "Liberty, taking the word in its concrete sense, consists in the ability to choose.", hant: "自由，就其具體含義而言，在於能夠選擇。", source: "薇依《扎根》"},
    {zh: "自由的可能，不在于能选择善或恶；这种可能，是“能够”。", en: "Freedom's possibility is not the ability to choose the good or the evil. The possibility is to be able.", hant: "自由的可能，不在於能選擇善或惡；這種可能，是「能夠」。", source: "克尔凯郭尔《焦虑的概念》"},
    {zh: "我们太不擅长彼此交谈，也太不擅长彼此倾听了。", en: "We are sorely deficient in talking with each other and listening to each other.", hant: "我們太不擅長彼此交談，也太不擅長彼此傾聽了。", source: "雅斯贝尔斯《德国罪责问题》"},
    {zh: "临终前，拉比祖夏说：“在来世，他们不会问我：‘你为什么不是摩西？’他们会问我：‘你为什么不是祖夏？’”", en: "Before his death, Rabbi Zusya said, \"In the coming world, they will not ask me: 'Why were you not Moses?' They will ask me: 'Why were you not Zusya?'\"", hant: "臨終前，拉比祖夏說：「在來世，他們不會問我：『你為什麼不是摩西？』他們會問我：『你為什麼不是祖夏？』」", source: "马丁·布伯"},
    {zh: "投入最健康的时候，不是不带怀疑，而是带着怀疑依然投入。", en: "Commitment is healthiest when it is not without doubt but in spite of doubt.", hant: "投入最健康的時候，不是不帶懷疑，而是帶著懷疑依然投入。", source: "罗洛·梅《创造的勇气》"},
    {zh: "关怀，是一种让事情真正重要的状态；关怀是冷漠的反面。关怀是爱欲的必要源泉，也是人的温柔的源泉。", en: "Care is a state in which something does matter; care is the opposite of apathy. Care is the necessary source of eros, the source of human tenderness.", hant: "關懷，是一種讓事情真正重要的狀態；關懷是冷漠的反面。關懷是愛欲的必要源泉，也是人的溫柔的源泉。", source: "罗洛·梅《爱与意志》"},
    {zh: "我不知道还有什么比这更令人振奋的事实：人无可置疑地能够通过自觉的努力，提升自己的生命。", en: "I know of no more encouraging fact than the unquestionable ability of man to elevate his life by a conscious endeavor.", hant: "我不知道還有什麼比這更令人振奮的事實：人無可置疑地能夠通過自覺的努力，提升自己的生命。", source: "亨利·大卫·梭罗《瓦尔登湖》"},
    {zh: "年轻人怎样才能更好地学会生活呢？不如立刻亲身试验一番生活。", en: "How could youths better learn to live than by at once trying the experiment of living?", hant: "年輕人怎樣才能更好地學會生活呢？不如立刻親身試驗一番生活。", source: "亨利·大卫·梭罗《瓦尔登湖》"},
    {zh: "泰阿泰德啊，只要能不断进步，哪怕缓慢，也不必灰心。", en: "No one should be discouraged, Theaetetus, who can make constant progress, even though it be slow.", hant: "泰阿泰德啊，只要能不斷進步，哪怕緩慢，也不必灰心。", source: "柏拉图《智者篇》"},
    {zh: "最微小的、却有意义的事物，也比最伟大的、却没有意义的事物，在生命中更值得。", en: "The least of things with a meaning is worth more in life than the greatest of things without it.", hant: "最微小的、卻有意義的事物，也比最偉大的、卻沒有意義的事物，在生命中更值得。", source: "荣格《寻求灵魂的现代人》"},
    {zh: "人需要困难；困难对健康是必要的。", en: "Man needs difficulties; they are necessary for health.", hant: "人需要困難；困難對健康是必要的。", source: "荣格"},
    {zh: "我们总是通过自己赋予现实的意义来体验现实；不是体验现实本身，而是体验被解释过的现实。", en: "We experience reality always through the meaning we give it; not in itself, but as something interpreted.", hant: "我們總是通過自己賦予現實的意義來體驗現實；不是體驗現實本身，而是體驗被解釋過的現實。", source: "阿德勒"},
    {zh: "音乐家必须作曲，画家必须绘画，诗人必须写作，才能最终与自己和平相处。一个人能成为什么，他就必须成为什么。", en: "A musician must make music, an artist must paint, a poet must write, if he is to be ultimately at peace with himself. What a man can be, he must be.", hant: "音樂家必須作曲，畫家必須繪畫，詩人必須寫作，才能最終與自己和平相處。一個人能成為什麼，他就必須成為什麼。", source: "马斯洛《动机与人格》"},
    {zh: "如果长辈有足够的完整，不惧怕死亡，健康的孩子便不会惧怕生活。", en: "Healthy children will not fear life if their elders have integrity enough not to fear death.", hant: "如果長輩有足夠的完整，不懼怕死亡，健康的孩子便不會懼怕生活。", source: "埃里克森"},
    {zh: "具体来说，我认为意义疗法在于帮助他人看见生命的意义。但我们无法把意义“给”别人的生命。", en: "Specifically I see Logotherapy in helping others to see meaning in life. But we cannot \"give\" meaning to the life of others.", hant: "具體來說，我認為意義療法在於幫助他人看見生命的意義。但我們無法把意義「給」別人的生命。", source: "维克多·弗兰克尔"},
    {zh: "人是唯一一种动物：他自身的存在对他而言是一个问题，他必须解决，也无法逃避。", en: "Man is the only animal for whom his own existence is a problem which he has to solve and from which he cannot escape.", hant: "人是唯一一種動物：他自身的存在對他而言是一個問題，他必須解決，也無法逃避。", source: "弗洛姆《自为的人》"},
    {zh: "美德没有主人：尊崇她的人，将得到更多；轻慢她的人，将得到更少。责任在选择者身上。苍天无罪。", en: "Virtue owns no master: he who honors her shall have more of her, and he who slights her, less. The responsibility lies with the chooser. Heaven is guiltless.", hant: "美德沒有主人：尊崇她的人，將得到更多；輕慢她的人，將得到更少。責任在選擇者身上。蒼天無罪。", source: "柏拉图《理想国》"},
    // ---- 2026-12-28 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "人性这根弯曲的木头，做不出任何笔直的东西。", en: "Out of the crooked timber of humanity, no straight thing was ever made.", hant: "人性這根彎曲的木頭，做不出任何筆直的東西。", source: "康德《世界公民观点之下的普遍历史观念》"},
    {zh: "每个清晨，我都要重新思量那条界线——在爱的行动说“是”、权力的行动说“不”之间；并向前迈进，敬重现实。", en: "Every morning / I shall concern myself anew about the boundary / Between the love-deed-Yes and the power-deed-No / And pressing forward honor reality.", hant: "每個清晨，我都要重新思量那條界線——在愛的行動說「是」、權力的行動說「不」之間；並向前邁進，敬重現實。", source: "马丁·布伯《权力与爱》"},
    {zh: "一个人能迎向焦虑的程度，取决于他的价值是否比威胁更强。", en: "A person can meet anxiety to the extent that his values are stronger than the threat.", hant: "一個人能迎向焦慮的程度，取決於他的價值是否比威脅更強。", source: "罗洛·梅《心理学与人的困境》"},
    {zh: "生命在我看来，始终像一株靠根茎活着的植物。它真正的生命看不见，藏在根茎里。", en: "Life has always seemed to me like a plant that lives on its rhizome. Its true life is invisible, hidden in the rhizome.", hant: "生命在我看來，始終像一株靠根莖活著的植物。它真正的生命看不見，藏在根莖裡。", source: "荣格《回忆·梦·思考》"},
    {zh: "无论我们做什么，我们的行动都是自己对人生处境的回答：它显露了我们认为什么是必要的、合适的、可能的、值得向往的。", en: "Whatever we do, our actions are our own answer to the situation of human life: they reveal what we think necessary, and fitting, and possible, and desirable.", hant: "無論我們做什麼，我們的行動都是自己對人生處境的回答：它顯露了我們認為什麼是必要的、合適的、可能的、值得嚮往的。", source: "阿德勒《生命对你意味着什么》"},
    {zh: "教育，是学习成长，学习朝什么成长，学习什么是好、什么是坏，什么是值得向往、什么不值得，学习选择什么、不选择什么。", en: "Education is learning to grow, learning what to grow toward, learning what is good and bad, learning what is desirable and undesirable, learning what to choose and what not to choose.", hant: "教育，是學習成長，學習朝什麼成長，學習什麼是好、什麼是壞，什麼是值得嚮往、什麼不值得，學習選擇什麼、不選擇什麼。", source: "马斯洛《人性的远方》"},
    {zh: "孩子会爱，也渴望被爱；比起仇恨式失败带来的胜利，他们更喜欢成就带来的喜悦。", en: "Children love and want to be loved and they very much prefer the joy of accomplishment to the triumph of hateful failure.", hant: "孩子會愛，也渴望被愛；比起仇恨式失敗帶來的勝利，他們更喜歡成就帶來的喜悅。", source: "埃里克森《童年与社会》"},
    {zh: "嫉妒、猜忌、野心、种种贪婪，都是激情；爱则是一种行动，是人运用自身力量的实践，只能在自由中践行，永远不能出于强迫。", en: "Envy, jealousy, ambition, any kind of greed are passions; love is an action, the practice of human power, which can be practiced only in freedom and never as a result of compulsion.", hant: "嫉妒、猜忌、野心、種種貪婪，都是激情；愛則是一種行動，是人運用自身力量的實踐，只能在自由中踐行，永遠不能出於強迫。", source: "弗洛姆《爱的艺术》"},
    {zh: "哲学则唤醒我们去面对自身存在与世界存在中成问题之处，以至于我们永远无法摆脱寻找解决之道的渴望。", en: "Philosophy, on the other hand, arouses us to what is problematic in our own existence and in that of the world, to such a point that we shall never be cured of searching for a solution.", hant: "哲學則喚醒我們去面對自身存在與世界存在中成問題之處，以至於我們永遠無法擺脫尋找解決之道的渴望。", source: "梅洛-庞蒂《赞美哲学》"},
    {zh: "随着反抗，觉醒诞生了。", en: "With rebellion, awareness is born.", hant: "隨著反抗，覺醒誕生了。", source: "加缪《反抗者》"},
    {zh: "我也许能活三十年，也许四十年，也许只有一天：因此我决心用好这一天——用好我在这三十年、或这仅有的一天里要说的话；我决心这样度过它：哪怕我过去的人生没有一天用得好，这一天，靠着上帝的帮助，也要过好。", en: "I may live for thirty years, or perhaps forty, or maybe just one day: therefore I have resolved to use this day, or whatever I have to say in these thirty years or whatever I have to say this one day I may have to live — I have resolved to use it in such a way that if not one day in my whole past life has been used well, this one by the help of God will be.", hant: "我也許能活三十年，也許四十年，也許只有一天：因此我決心用好這一天——用好我在這三十年、或這僅有的一天裡要說的話；我決心這樣度過它：哪怕我過去的人生沒有一天用得好，這一天，靠著上帝的幫助，也要過好。", source: "克尔凯郭尔《日记》"},
    {zh: "人生难道不是短了百倍，根本不该拿来无聊吗？", en: "Is not life a hundred times too short for us — to bore ourselves?", hant: "人生難道不是短了百倍，根本不該拿來無聊嗎？", source: "尼采《善恶的彼岸》"},
    {zh: "我们要为自己的存在向自己负责；因此，我们要做自己人生的真正掌舵者，不让它沦为一次无心的偶然。", en: "We are responsible to ourselves for our own existence; consequently we want to be the true helmsman of this existence and refuse to allow our existence to resemble a mindless act of chance.", hant: "我們要為自己的存在向自己負責；因此，我們要做自己人生的真正掌舵者，不讓它淪為一次無心的偶然。", source: "尼采《不合时宜的沉思·作为教育家的叔本华》"},
    {zh: "生命只要是生命，就必然包含着正义。", en: "Life, in that it is life, necessarily entails justice.", hant: "生命只要是生命，就必然包含著正義。", source: "马丁·布伯"},
    {zh: "一个人、乃至一个民族能达到的最高勇气，是敢于面对嘲笑；更进一步，是敢于让自己显得可笑，也不因此退缩。", en: "The greatest height of heroism to which an individual, like a people, can attain is to know how to face ridicule; better still, to know how to make oneself ridiculous and not to shrink from the ridicule.", hant: "一個人、乃至一個民族能達到的最高勇氣，是敢於面對嘲笑；更進一步，是敢於讓自己顯得可笑，也不因此退縮。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "不确定、怀疑、与最终命运之谜的长久搏斗、内心的绝望、没有坚固根基——这些，恰恰可以成为一种伦理的根基。", en: "Uncertainty, doubt, perpetual wrestling with the mystery of our final destiny, mental despair, and the lack of any solid and stable foundation, may be the basis of an ethic.", hant: "不確定、懷疑、與最終命運之謎的長久搏鬥、內心的絕望、沒有堅固根基——這些，恰恰可以成為一種倫理的根基。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "你会见到巨大的悲伤，而在那悲伤中，你会幸福。这是我留给你的最后的话：在悲伤中寻找幸福。", en: "You will see great sorrow, and in that sorrow you will be happy. This is my last message to you: in sorrow seek happiness.", hant: "你會見到巨大的悲傷，而在那悲傷中，你會幸福。這是我留給你的最後的話：在悲傷中尋找幸福。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "没有人能毫无痛苦地成为一个完整的人。", en: "One does not become fully human painlessly.", hant: "沒有人能毫無痛苦地成為一個完整的人。", source: "罗洛·梅"},
    {zh: "恨不是爱的对立面，冷漠才是。", en: "Hate is not the opposite of love; apathy is.", hant: "恨不是愛的對立面，冷漠才是。", source: "罗洛·梅《爱与意志》"},
    {zh: "作为身体，每个人都是单一的；作为灵魂，从来不是。", en: "As a body everyone is single, as a soul never.", hant: "作為身體，每個人都是單一的；作為靈魂，從來不是。", source: "黑塞《荒原狼》"},
    // ---- 2026-12-29 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "神话是为想象而作的，好让想象把生命吹进它们里面。", en: "Myths are made for the imagination to breathe life into them.", hant: "神話是為想像而作的，好讓想像把生命吹進它們裡面。", source: "加缪《西西弗斯神话》"},
    {zh: "先求上帝的国，也就是说，像百合与飞鸟一样，变得完全安静——其余的，便会加给你们。", en: "Seek first God's Kingdom, that is, become like the lilies and the birds, become perfectly silent — then shall the rest be added unto you.", hant: "先求上帝的國，也就是說，像百合與飛鳥一樣，變得完全安靜——其餘的，便會加給你們。", source: "克尔凯郭尔《田野的百合与空中的飞鸟》"},
    {zh: "伟大的人，无论我们是在他工作最紧张的活动里，还是在他力量安然平衡时去理解他，都是有力量的——不由自主、沉着镇定的力量；但他并不渴求权力。他渴求的，是实现他心中的所想，是让精神成为血肉。", en: "The great man, whether we comprehend him in the most intense activity of his work or in the restful equipoise of his forces, is powerful, involuntarily and composedly powerful, but he is not avid for power. What he is avid for is the realization of what he has in mind, the incarnation of the spirit.", hant: "偉大的人，無論我們是在他工作最緊張的活動裡，還是在他力量安然平衡時去理解他，都是有力量的——不由自主、沉著鎮定的力量；但他並不渴求權力。他渴求的，是實現他心中的所想，是讓精神成為血肉。", source: "马丁·布伯《人与人之间》"},
    {zh: "亲爱的不理解，多亏了你，我最终会成为我自己。", en: "Dear incomprehension, it's thanks to you I'll be myself, in the end.", hant: "親愛的不理解，多虧了你，我最終會成為我自己。", source: "塞缪尔·贝克特《无名者》"},
    {zh: "说“我正在受苦”，比说“这风景真丑”要好。", en: "It is better to say, 'I am suffering' than 'this landscape is ugly'.", hant: "說「我正在受苦」，比說「這風景真醜」要好。", source: "薇依《重负与神恩》"},
    {zh: "为了“无”而工作、创造，用黏土雕塑，明知自己的作品没有未来，眼看它一天之内被毁，同时清楚地知道，从根本上说，这并不比建造几个世纪的工程更重要——这正是荒谬思想所认可的艰难智慧。", en: "To work and create 'for nothing', to sculpt in clay, to know that one's creation has no future, to see one's work destroyed in a day, while being aware that fundamentally, this has no more importance than building for centuries - this is the difficult wisdom that absurd thought sanctions.", hant: "為了「無」而工作、創造，用黏土雕塑，明知自己的作品沒有未來，眼看它一天之內被毀，同時清楚地知道，從根本上說，這並不比建造幾個世紀的工程更重要——這正是荒謬思想所認可的艱難智慧。", source: "加缪《西西弗斯神话》"},
    {zh: "我真正需要的，是弄清我必须做什么，而不是我必须知道什么，除非知识必须先于每一个行动。关键是找到一个目的，看清上帝究竟要我做什么；最要紧的，是找到一个对我而言为真的真理，找到那个我愿意为之生、为之死的观念。", en: "What I really need is to get clear about what I must do, not what I must know, except insofar as knowledge must precede every act. What matters is to find a purpose, to see what it really is that God wills that I shall do; the crucial thing is to find a truth which is truth for me, to find the idea for which I am willing to live and die.", hant: "我真正需要的，是弄清我必須做什麼，而不是我必須知道什麼，除非知識必須先於每一個行動。關鍵是找到一個目的，看清上帝究竟要我做什麼；最要緊的，是找到一個對我而言為真的真理，找到那個我願意為之生、為之死的觀念。", source: "克尔凯郭尔《日记》"},
    {zh: "真正意义上的教师，是一个学习者。教导开始于你——教师——向学习者学习，把自己放在他的位置上，以便理解他所理解的，以及他理解的方式。", en: "To be a teacher in the right sense is to be a learner. Instruction begins when you, the teacher, learn from the learner, put yourself in his place so that you may understand what he understands and the way he understands it.", hant: "真正意義上的教師，是一個學習者。教導開始於你——教師——向學習者學習，把自己放在他的位置上，以便理解他所理解的，以及他理解的方式。", source: "克尔凯郭尔《观点》"},
    {zh: "一个人受苦越多，我相信，他对喜剧的感受就越敏锐。唯有通过最深的苦难，人才能获得运用喜剧的真正权威——一种凭一句话、如魔法般把人这个理性的生灵变成漫画的权威。", en: "The more one suffers, the more, I believe, has one a sense for the comic. It is only by the deepest suffering that one acquires true authority in the use of the comic, an authority which by one word transforms as by magic the reasonable creature one calls man into a caricature.", hant: "一個人受苦越多，我相信，他對喜劇的感受就越敏銳。唯有通過最深的苦難，人才能獲得運用喜劇的真正權威——一種憑一句話、如魔法般把人這個理性的生靈變成漫畫的權威。", source: "克尔凯郭尔《人生道路诸阶段》"},
    {zh: "没有艺术，我们就只剩下前景，完全活在那种视角的魔咒里——它让最近、最庸俗的东西看起来仿佛广大无比，仿佛就是现实本身。", en: "Without art we would be nothing but foreground and live entirely in the spell of that perspective which makes what is closest at hand and most vulgar appear as if it were vast, and reality itself.", hant: "沒有藝術，我們就只剩下前景，完全活在那種視角的魔咒裡——它讓最近、最庸俗的東西看起來彷彿廣大無比，彷彿就是現實本身。", source: "尼采《快乐的科学》"},
    {zh: "任何超越另一秩序的秩序，只能以无限微小的形式进入其中。", en: "Every order which transcends another can only be introduced into it under the form of something infinitely small.", hant: "任何超越另一秩序的秩序，只能以無限微小的形式進入其中。", source: "薇依《重负与神恩》"},
    {zh: "存在者对我还不够神圣。愿我永不玷污任何东西，哪怕我自己完全化作污泥。甚至在思想里也不要玷污。哪怕在最糟糕的时刻，我也不会毁掉一尊希腊雕像或一幅乔托的壁画。那么为何要毁掉别的东西？比如说，为何要毁掉一个人生命中的一个瞬间——那个本可以是幸福的瞬间？", en: "Beings are not sacred enough to me. May I never sully anything, even though I be utterly transformed into mud. To sully nothing, even in thought. Even in my worst moments I would not destroy a Greek statue or a fresco by Giotto. Why anything else then? Why, for example, a moment in the life of a human being who could have been happy for that moment.", hant: "存在者對我還不夠神聖。願我永不玷污任何東西，哪怕我自己完全化作污泥。甚至在思想裡也不要玷污。哪怕在最糟糕的時刻，我也不會毀掉一尊希臘雕像或一幅喬託的壁畫。那麼為何要毀掉別的東西？比如說，為何要毀掉一個人生命中的一個瞬間——那個本可以是幸福的瞬間？", source: "薇依《重负与神恩》"},
    {zh: "没有什么命运，是不能以蔑视来克服的。", en: "There is no fate that cannot be surmounted by scorn.", hant: "沒有什麼命運，是不能以蔑視來克服的。", source: "加缪《西西弗斯神话》"},
    {zh: "科学是死去观念的墓地，尽管生命可能从中诞生。", en: "Science is a cemetery of dead ideas, even though life may issue from them.", hant: "科學是死去觀念的墓地，儘管生命可能從中誕生。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "基本词“我—你”只能用一个人的整个存在来说出。把自己凝聚、融合为一个完整的存在，既不能单靠我完成，也不能没有我而完成。我需要一个“你”才能成为我；成为我时，我说出“你”。", en: "The basic word I-Thou can be spoken only with one's whole being. The concentration and fusion into a whole being can never be accomplished by me, can never be accomplished without me. I require a Thou to become; becoming I, I say Thou.", hant: "基本詞「我—你」只能用一個人的整個存在來說出。把自己凝聚、融合為一個完整的存在，既不能單靠我完成，也不能沒有我而完成。我需要一個「你」才能成為我；成為我時，我說出「你」。", source: "马丁·布伯《我与你》"},
    {zh: "哦，爱不是来让我们幸福的。我相信，它存在，是为了让我们看见自己能承受多少。", en: "Oh, love isn't there to make us happy. I believe it exists to show us how much we can endure.", hant: "哦，愛不是來讓我們幸福的。我相信，它存在，是為了讓我們看見自己能承受多少。", source: "黑塞《彼得·卡门青德》"},
    {zh: "太初有神话。上帝在寻求自我表达时，把印度人、希腊人和德国人的灵魂赋予诗的形态，并且至今仍每天把诗注入每个孩子的灵魂。", en: "In the beginning was the myth. God, in his search for self-expression, invested the souls of Hindus, Greeks, and Germans with poetic shapes and continues to invest each child's soul with poetry every day.", hant: "太初有神話。上帝在尋求自我表達時，把印度人、希臘人和德國人的靈魂賦予詩的形態，並且至今仍每天把詩注入每個孩子的靈魂。", source: "黑塞《彼得·卡门青德》"},
    {zh: "一个念头击中了我：我平生第一次看见了那被众多诗人唱成歌、被众多思想家宣称为最终智慧的真理。这真理是——爱是人所能向往的最终、最高的目标。", en: "A thought transfixed me: for the first time in my life I saw the truth as it is set into song by so many poets, proclaimed as the final wisdom by so many thinkers. The truth — that love is the ultimate and the highest goal to which man can aspire.", hant: "一個念頭擊中了我：我平生第一次看見了那被眾多詩人唱成歌、被眾多思想家宣稱為最終智慧的真理。這真理是——愛是人所能嚮往的最終、最高的目標。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "我们更容易被那个永远微笑的人弄得沮丧，而不是被那个诚实地悲伤的人。如果我们坦然、自由地承认自己的沮丧，身边的人从中得到的，将是一种自由的体验，而不是沮丧本身。", en: "We are more apt to feel depressed by the perpetually smiling individual than the one who is honestly sad. If we admit our depression openly and freely, those around us get from it an experience of freedom rather than the depression itself.", hant: "我們更容易被那個永遠微笑的人弄得沮喪，而不是被那個誠實地悲傷的人。如果我們坦然、自由地承認自己的沮喪，身邊的人從中得到的，將是一種自由的體驗，而不是沮喪本身。", source: "罗洛·梅"},
    {zh: "道德勇气是纠正错误；创造性勇气则相反，是发现新的形式、新的象征、新的模式——一个新的社会可以在其上建立。", en: "Whereas moral courage is the righting of wrongs, creative courage, in contrast, is the discovering of new forms, new symbols, new patterns on which a new society can be built.", hant: "道德勇氣是糾正錯誤；創造性勇氣則相反，是發現新的形式、新的象徵、新的模式——一個新的社會可以在其上建立。", source: "罗洛·梅《创造的勇气》"},
    // ---- 2026-12-30 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "思想史上伟大的悲观主义者……已使我们的心灵准备好去理解：绝望可以如它对尼采那样（尽管是在一个本体论之下的层面、一个充满致命危险的领域里），成为通向最高肯定的跳板。", en: "The great pessimists in the history of thought [...] have prepared our minds to understand that despair can be what it was for Nietzsche (though on an infra-ontological level and in a domain fraught with mortal dangers) the springboard to the loftiest affirmation.", hant: "思想史上偉大的悲觀主義者……已使我們的心靈準備好去理解：絕望可以如它對尼采那樣（儘管是在一個本體論之下的層面、一個充滿致命危險的領域裡），成為通向最高肯定的跳板。", source: "加布里埃尔·马塞尔《存在哲学》"},
    {zh: "我们所有人，都是正在生长的火山，正逼近喷发的时刻；但那一刻有多近、多远，没有人知道——连上帝也不知道。", en: "We are, all of us, growing volcanoes that approach the hour of their eruption; but how near or distant that is, nobody knows — not even God.", hant: "我們所有人，都是正在生長的火山，正逼近噴發的時刻；但那一刻有多近、多遠，沒有人知道——連上帝也不知道。", source: "尼采《快乐的科学》"},
    {zh: "在光明中，大地仍是我们最初、也是最后的爱。我们的兄弟与我们在同一片天空下呼吸；正义是活生生的。如今，那种奇异的喜悦诞生了——它帮助人活下去、也帮助人死去，而我们再也不会把它推迟到将来。", en: "In the light, the earth remains our first and our last love. Our brothers are breathing under the same sky as we; justice is a living thing. Now is born that strange joy which helps one live and die, and which we shall never again postpone to a later time.", hant: "在光明中，大地仍是我們最初、也是最後的愛。我們的兄弟與我們在同一片天空下呼吸；正義是活生生的。如今，那種奇異的喜悅誕生了——它幫助人活下去、也幫助人死去，而我們再也不會把它推遲到將來。", source: "加缪《反抗者》"},
    {zh: "至少，艺术教我们：人不能只用历史来解释，他也在自然的秩序中找到自己存在的理由。", en: "Art, at least, teaches us that man cannot be explained by history alone and that he also finds a reason for his existence in the order of nature.", hant: "至少，藝術教我們：人不能只用歷史來解釋，他也在自然的秩序中找到自己存在的理由。", source: "加缪《反抗者》"},
    {zh: "艺术的目标、一种人生的目标，只能是增加每个人身上、以及世界中自由与责任的总量。无论在什么情况下，它都不能是削减或压制这种自由，哪怕只是暂时的。", en: "The aim of art, the aim of a life can only be to increase the sum of freedom and responsibility to be found in every man and in the world. It cannot, under any circumstances, be to reduce or suppress that freedom, even temporarily.", hant: "藝術的目標、一種人生的目標，只能是增加每個人身上、以及世界中自由與責任的總量。無論在什麼情況下，它都不能是削減或壓制這種自由，哪怕只是暫時的。", source: "加缪《艺术家和他的时代》"},
    {zh: "真理是一个陷阱：你得不到它，除非它先得到你；你不能靠捕获它来得到真理，只能让它捕获你。", en: "The truth is a trap: you can not get it without it getting you; you cannot get the truth by capturing it, only by its capturing you.", hant: "真理是一個陷阱：你得不到它，除非它先得到你；你不能靠捕獲它來得到真理，只能讓它捕獲你。", source: "克尔凯郭尔《日记》"},
    {zh: "天上的父啊，当对你的思念在我们灵魂中醒来时，愿它不要像一只受惊的鸟那样慌乱扑腾，而要像一个孩子从睡梦中醒来，带着天堂般的微笑。", en: "Father in heaven, when the thought of thee awakens in our soul, let it not waken as an agitated bird which flutters confusedly about, but as a child waking from sleep with a celestial smile.", hant: "天上的父啊，當對你的思念在我們靈魂中醒來時，願它不要像一隻受驚的鳥那樣慌亂撲騰，而要像一個孩子從睡夢中醒來，帶著天堂般的微笑。", source: "克尔凯郭尔《日记》"},
    {zh: "在高处，比山谷里的人所想象的要温暖，尤其是在冬天。思想者懂得这个比喻的全部含义。", en: "On the heights it is warmer than people in the valleys suppose, especially in winter. The thinker recognises the full import of this simile.", hant: "在高處，比山谷裡的人所想像的要溫暖，尤其是在冬天。思想者懂得這個比喻的全部含義。", source: "尼采《人性的，太人性的》"},
    {zh: "一切生成与成长——一切能保证未来的东西——都包含着痛苦。", en: "All becoming and growing—all that guarantees a future—involves pain.", hant: "一切生成與成長——一切能保證未來的東西——都包含著痛苦。", source: "尼采《偶像的黄昏》"},
    {zh: "最高的山从哪里来？我曾经这样问。后来我得知，它们来自大海。证据就写在它们的岩石里、峰顶的峭壁上。正是从最深的深处，最高者才升到它的高度。", en: "Whence come the highest mountains? I once asked. Then I learned that they came out of the sea. The evidence is written in their rocks and in the walls of their peaks. It is out of the deepest depth that the highest must come to its height.", hant: "最高的山從哪裡來？我曾經這樣問。後來我得知，它們來自大海。證據就寫在它們的岩石裡、峰頂的峭壁上。正是從最深的深處，最高者才升到它的高度。", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "爱使它所爱的一切都带上人格。唯有先使一个观念带上人格，我们才能爱上它。", en: "Love personalizes all that it loves. Only by personalizing it can we fall in love with an idea.", hant: "愛使它所愛的一切都帶上人格。唯有先使一個觀念帶上人格，我們才能愛上它。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "那绝对而完满的永恒幸福，会不会是一种永恒的希望——一旦实现，便会死去？没有希望，人还能幸福吗？", en: "May not the absolute and perfect eternal happiness be an eternal hope, which would die if it were realized? Is it possible to be happy without hope?", hant: "那絕對而完滿的永恆幸福，會不會是一種永恆的希望——一旦實現，便會死去？沒有希望，人還能幸福嗎？", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "何必数日子呢？一天，就足够一个人懂得全部的幸福。", en: "Why reckon the days? One day is enough for a man to know all happiness.", hant: "何必數日子呢？一天，就足夠一個人懂得全部的幸福。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "兄弟们，爱是一位老师；但人必须知道如何获得它，因为它难以获得、代价高昂，要靠长久的劳作慢慢赢得。因为我们必须爱，不只是偶尔爱一时，而是永远地爱。", en: "Brothers, love is a teacher; but one must know how to acquire it, for it is hard to acquire, it is dearly bought, it is won slowly by long labour. For we must love not only occasionally, for a moment, but for ever.", hant: "兄弟們，愛是一位老師；但人必須知道如何獲得它，因為它難以獲得、代價高昂，要靠長久的勞作慢慢贏得。因為我們必須愛，不只是偶爾愛一時，而是永遠地愛。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "你、我和另外几个人将来是否会更新这个世界，还有待观察。但在我们自己内心，我们必须每天更新它，否则我们就不是认真的。不要忘记这一点！", en: "Whether you and I and a few others will renew the world someday remains to be seen. But within ourselves we must renew it each day, otherwise we just aren't serious. Don't forget that!", hant: "你、我和另外幾個人將來是否會更新這個世界，還有待觀察。但在我們自己內心，我們必須每天更新它，否則我們就不是認真的。不要忘記這一點！", source: "黑塞《德米安》"},
    {zh: "想象中的恶是浪漫而多变的；真实的恶则阴沉、单调、贫瘠、无聊。想象中的善是无聊的；真实的善永远是新的、奇妙的、令人陶醉的。", en: "Imaginary evil is romantic and varied; real evil is gloomy, monotonous, barren, boring. Imaginary good is boring; real good is always new, marvelous, intoxicating.", hant: "想像中的惡是浪漫而多變的；真實的惡則陰沉、單調、貧瘠、無聊。想像中的善是無聊的；真實的善永遠是新的、奇妙的、令人陶醉的。", source: "薇依《重负与神恩》"},
    {zh: "星辰与盛开的果树：全然的恒久与极度的脆弱，给人同样的永恒感。", en: "Stars and blossoming fruit-trees: utter permanence and extreme fragility give an equal sense of eternity.", hant: "星辰與盛開的果樹：全然的恆久與極度的脆弱，給人同樣的永恆感。", source: "薇依《重负与神恩》"},
    {zh: "我相信，一个世界是有可能实现的：在那里，人即使拥有的很少，也可以成为很多；在那里，存在的主导动机不是消费；在那里，“人”是目的，是最初也是最后；在那里，人能找到赋予自己生命目的的方法，也能找到自由而无幻觉地生活的力量。", en: "I believe in the possible realization of a world in which man can be much, even if he has little; a world in which the dominant motivation of existence is not consumption; a world in which \"man\" is the end, first and last; a world in which man can find the way of giving a purpose to his life as well as the strength to live free and without illusions.", hant: "我相信，一個世界是有可能實現的：在那裡，人即使擁有的很少，也可以成為很多；在那裡，存在的主導動機不是消費；在那裡，「人」是目的，是最初也是最後；在那裡，人能找到賦予自己生命目的的方法，也能找到自由而無幻覺地生活的力量。", source: "弗洛姆"},
    {zh: "除非一个人本来也可以说“不”，否则他的“是”就没有意义。", en: "There is no meaningful \"yes\" unless the individual could also have said \"no.\"", hant: "除非一個人本來也可以說「不」，否則他的「是」就沒有意義。", source: "罗洛·梅"},
    {zh: "温柔的体验源于这样一个事实：两个人——如所有个体一样，渴望克服我们因身为个体而注定要继承的分离与孤立——能够参与一种关系，在那一刻，它不再是两个孤立自我的关系，而是一种结合。", en: "The experience of tenderness emerges from the fact that the two persons, longing, as all individuals do, to overcome the separateness and isolation to which we are all heir because we are individuals, can participate in a relationship that, for the moment, is not of two isolated selves but a union.", hant: "溫柔的體驗源於這樣一個事實：兩個人——如所有個體一樣，渴望克服我們因身為個體而註定要繼承的分離與孤立——能夠參與一種關係，在那一刻，它不再是兩個孤立自我的關係，而是一種結合。", source: "罗洛·梅《爱与意志》"},
    // ---- 2026-12-31 上新：存在主义 / 生存哲学（20 句，简 / 繁 / 英）----
    {zh: "如今，应许实现，使他得到解脱；但不久，他又被派去守望期待；然后他再次得到解脱，但只要他还有未来，他的服役就还没有结束。", en: "Now comes the fulfillment and relieves him, but soon he is again placed on reconnaissance for expectancy; then he is again relieved, but as long as there is any future for him, he has not yet finished his service.", hant: "如今，應許實現，使他得到解脫；但不久，他又被派去守望期待；然後他再次得到解脫，但只要他還有未來，他的服役就還沒有結束。", source: "克尔凯郭尔《十八篇造就讲道》"},
    {zh: "尽一切力量避开忧郁。它对侍奉上帝的伤害，比罪还要大。", en: "Avoid melancholy with all your might. It hurts the service of God more than sin.", hant: "盡一切力量避開憂鬱。它對侍奉上帝的傷害，比罪還要大。", source: "马丁·布伯《为了天国》"},
    {zh: "人身上的存在性分裂本是难以承受的，若不是人能在自身之内、以及与外在的自然世界和人类世界之间，建立起一种统一感。", en: "The existential split in man would be unbearable could he not establish a sense of unity within himself and with the natural and human world outside.", hant: "人身上的存在性分裂本是難以承受的，若不是人能在自身之內、以及與外在的自然世界和人類世界之間，建立起一種統一感。", source: "弗洛姆《人类破坏性的剖析》"},
    {zh: "蒙田放在人类存在核心的，不是自满的理解，而是一种对自身感到惊异的意识。", en: "Montaigne [puts] not self-satisfied understanding but a consciousness astonished at itself at the core of human existence.", hant: "蒙田放在人類存在核心的，不是自滿的理解，而是一種對自身感到驚異的意識。", source: "梅洛-庞蒂《符号》"},
    {zh: "没有美、爱或危险，活着几乎是容易的。", en: "Without beauty, love, or danger it would be almost easy to live.", hant: "沒有美、愛或危險，活著幾乎是容易的。", source: "加缪《评〈恶心〉》"},
    {zh: "在那日常的努力中，理智与激情交融、彼此愉悦，荒谬的人发现了一种纪律，它将构成他最伟大的力量。", en: "In that daily effort in which intelligence and passion mingle and delight each other, the absurd man discovers a discipline that will make up the greatest of his strengths.", hant: "在那日常的努力中，理智與激情交融、彼此愉悅，荒謬的人發現了一種紀律，它將構成他最偉大的力量。", source: "加缪《西西弗斯神话》"},
    {zh: "于是我们明白，反抗不能没有一种奇异的爱。那些在上帝或历史中找不到安息的人，注定要为那些像他们一样无法活下去的人而活；事实上，是为受屈辱的人而活。", en: "Then we understand that rebellion cannot exist without a strange form of love. Those who find no rest in God or in history are condemned to live for those who, like themselves, cannot live; in fact, for the humiliated.", hant: "於是我們明白，反抗不能沒有一種奇異的愛。那些在上帝或歷史中找不到安息的人，註定要為那些像他們一樣無法活下去的人而活；事實上，是為受屈辱的人而活。", source: "加缪《反抗者》"},
    {zh: "今天和以往一样，人分为两类：奴隶和自由人。谁若不能把一天的三分之二留给自己，谁就是奴隶，无论他是什么人：政治家、商人、官员，还是学者。", en: "Today as always, men fall into two groups: slaves and free men. Whoever does not have two-thirds of his day for himself, is a slave, whatever he may be: a statesman, a businessman, an official, or a scholar.", hant: "今天和以往一樣，人分為兩類：奴隸和自由人。誰若不能把一天的三分之二留給自己，誰就是奴隸，無論他是什麼人：政治家、商人、官員，還是學者。", source: "尼采《人性的，太人性的》"},
    {zh: "爱中总有一些疯狂。但疯狂中也总有一些理性。", en: "There is always some madness in love. But there is also always some reason in madness.", hant: "愛中總有一些瘋狂。但瘋狂中也總有一些理性。", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "艺术是这生命中至高无上的任务，也是真正形而上的活动。", en: "Art is the supreme task and the truly metaphysical activity in this life.", hant: "藝術是這生命中至高無上的任務，也是真正形而上的活動。", source: "尼采《悲剧的诞生》"},
    {zh: "总之，无论有理、无理，还是违背理性，我都决心不死。", en: "In a word, be it with reason or without reason or against reason, I am resolved not to die.", hant: "總之，無論有理、無理，還是違背理性，我都決心不死。", source: "乌纳穆诺《生命的悲剧意识》"},
    {zh: "无论一个人还是一个民族，没有某种更高的观念，都无法存在。", en: "Neither a person nor a nation can exist without some higher idea.", hant: "無論一個人還是一個民族，沒有某種更高的觀念，都無法存在。", source: "陀思妥耶夫斯基《作家日记》"},
    {zh: "因为人是为幸福而造的，任何完全幸福的人都有权对自己说：“我正在地上遵行上帝的旨意。”", en: "For men are made for happiness, and anyone who is completely happy has a right to say to himself, 'I am doing God's will on earth.'", hant: "因為人是為幸福而造的，任何完全幸福的人都有權對自己說：「我正在地上遵行上帝的旨意。」", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "最重要的是像爱自己一样爱他人，这就是最要紧的，这就是一切；再不需要别的了——你会立刻发现如何把一切都安排好。", en: "The chief thing is to love others like yourself, that's the chief thing, and that's everything; nothing else is wanted — you will find out at once how to arrange it all.", hant: "最重要的是像愛自己一樣愛他人，這就是最要緊的，這就是一切；再不需要別的了——你會立刻發現如何把一切都安排好。", source: "陀思妥耶夫斯基《荒唐人的梦》"},
    {zh: "创造力源于自发性与限制之间的张力，后者（如河岸）迫使自发性进入各种形式，而这些形式对艺术作品或诗歌至关重要。", en: "Creativity arises out of the tension between spontaneity and limitations, the latter (like the river banks) forcing the spontaneity into the various forms which are essential to the work of art or poem.", hant: "創造力源於自發性與限制之間的張力，後者（如河岸）迫使自發性進入各種形式，而這些形式對藝術作品或詩歌至關重要。", source: "罗洛·梅《创造的勇气》"},
    {zh: "自我在其生长的边缘，由榜样、形式、隐喻、神话以及一切其他心理内容构成，它们为自我的创造指明方向。这是一个持续不断的过程。", en: "The self is made up, on its growing edge, of the models, forms, metaphors, myths, and all other kinds of psychic content which give it direction in its self-creation. This is a process that goes on continuously.", hant: "自我在其生長的邊緣，由榜樣、形式、隱喻、神話以及一切其他心理內容構成，它們為自我的創造指明方向。這是一個持續不斷的過程。", source: "罗洛·梅《创造的勇气》"},
    {zh: "只有我们真正活出来的观念，才有任何价值。", en: "Only the ideas that we actually live are of any value.", hant: "只有我們真正活出來的觀念，才有任何價值。", source: "黑塞《德米安》"},
    {zh: "在吸气与呼气的交替中，在天与地之间，在阴与阳之间，神圣永远在被创造。", en: "In the alternation between inhaling and exhaling, between heaven and earth, between Yin and Yang, holiness is forever being created.", hant: "在吸氣與呼氣的交替中，在天與地之間，在陰與陽之間，神聖永遠在被創造。", source: "黑塞《玻璃球游戏》"},
    {zh: "人需要的是沉默与温暖；他得到的却是一片冰冷的喧嚣。", en: "What man needs is silence and warmth; what he is given is an icy pandemonium.", hant: "人需要的是沉默與溫暖；他得到的卻是一片冰冷的喧囂。", source: "薇依《人的位格》"},
    {zh: "我相信，爱是打开人的“成长”之门的主要钥匙。爱，以及与自身之外的某人或某物结合——这种结合使人能与他人建立关系、感到与他人合一，同时不限制自己的完整感与独立性。", en: "I believe that love is the main key to open the doors to the \"growth\" of man. Love and union with someone or something outside of oneself, union that allows one to put oneself into relationship with others, to feel one with others, without limiting the sense of integrity and independence.", hant: "我相信，愛是打開人的「成長」之門的主要鑰匙。愛，以及與自身之外的某人或某物結合——這種結合使人能與他人建立關係、感到與他人合一，同時不限制自己的完整感與獨立性。", source: "弗洛姆"},
];

// ========== 出处（人物 / 作品）英译 ==========
// 英文模式下，语录下方的出处也显示英文；没有对应译名的沿用中文原文。
// 双语模式显示“中文 · English”。
const sourceTranslations = {
    "马丁·布伯《为了天国》": "Martin Buber, For the Sake of Heaven",
    "弗洛姆《人类破坏性的剖析》": "Erich Fromm, The Anatomy of Human Destructiveness",
    "梅洛-庞蒂《符号》": "Maurice Merleau-Ponty, Signs",
    "加缪《评〈恶心〉》": "Albert Camus, Review of Nausea",
    "尼采《悲剧的诞生》": "Friedrich Nietzsche, The Birth of Tragedy",
    "陀思妥耶夫斯基《作家日记》": "Fyodor Dostoevsky, A Writer's Diary",
    "加缪《艺术家和他的时代》": "Albert Camus, The Artist and His Time",
    "尼采《人性的，太人性的》": "Friedrich Nietzsche, Human, All Too Human",
    "克尔凯郭尔《人生道路诸阶段》": "Søren Kierkegaard, Stages on Life's Way",
    "克尔凯郭尔《观点》": "Søren Kierkegaard, The Point of View for My Work as an Author",
    "克尔凯郭尔《田野的百合与空中的飞鸟》": "Søren Kierkegaard, The Lily of the Field and the Bird of the Air",
    "康德《世界公民观点之下的普遍历史观念》": "Immanuel Kant, Idea for a Universal History with a Cosmopolitan Purpose",
    "马丁·布伯《权力与爱》": "Martin Buber, Power and Love",
    "罗洛·梅《心理学与人的困境》": "Rollo May, Psychology and the Human Dilemma",
    "阿德勒《生命对你意味着什么》": "Alfred Adler, What Life Should Mean to You",
    "马斯洛《人性的远方》": "Abraham Maslow, The Farther Reaches of Human Nature",
    "埃里克森《童年与社会》": "Erik Erikson, Childhood and Society",
    "尼采《不合时宜的沉思·作为教育家的叔本华》": "Friedrich Nietzsche, Untimely Meditations: Schopenhauer as Educator",
    "罗洛·梅": "Rollo May",
    "雅斯贝尔斯《德国罪责问题》": "Karl Jaspers, The Question of German Guilt",
    "柏拉图《智者篇》": "Plato, Sophist",
    "维克多·弗兰克尔": "Viktor Frankl",
    "加缪《局外人》": "Albert Camus, The Stranger",
    "弗洛姆《占有还是存在》": "Erich Fromm, To Have or to Be?",
    "塞缪尔·贝克特": "Samuel Beckett",
    "加缪《笔记》": "Albert Camus, Notebooks",
    "加缪《致一位德国友人的信》": "Albert Camus, Letters to a German Friend",
    "尼采《曙光》": "Friedrich Nietzsche, Daybreak",
    "陀思妥耶夫斯基《死屋手记》": "Fyodor Dostoevsky, The House of the Dead",
    "荣格《原型与集体无意识》": "Carl Jung, The Archetypes and the Collective Unconscious",
    "福克纳《野棕榈》": "William Faulkner, The Wild Palms",
    "乌纳穆诺《雾》": "Miguel de Unamuno, Mist",
    "陀思妥耶夫斯基《波博克》": "Fyodor Dostoevsky, Bobok",
    "康德《回答这个问题：什么是启蒙？》": "Immanuel Kant, An Answer to the Question: What is Enlightenment?",
    "加布里埃尔·马塞尔《论本体论的奥秘》": "Gabriel Marcel, On the Ontological Mystery",
    "黑塞《彼得·卡门青德》": "Hermann Hesse, Peter Camenzind",
    "薇依《人的位格》": "Simone Weil, Human Personality",
    "雅斯贝尔斯《世界观心理学》": "Karl Jaspers, Psychology of World Views",
    "梅洛-庞蒂《赞美哲学》": "Maurice Merleau-Ponty, In Praise of Philosophy",
    "荣格《心理学与炼金术》": "Carl Jung, Psychology and Alchemy",
    "陀思妥耶夫斯基《群魔》": "Fyodor Dostoevsky, Demons",
    "柏拉图《申辩篇》": "Plato, Apology",
    "康德《道德形而上学奠基》": "Immanuel Kant, Groundwork of the Metaphysics of Morals",
    "福克纳《巴黎评论》访谈": "William Faulkner, The Paris Review Interview",
    "张爱玲《倾城之恋》": "Eileen Chang, Love in a Fallen City",
    "陀思妥耶夫斯基《地下室手记》": "Fyodor Dostoevsky, Notes from Underground",
    "雅斯贝尔斯《论我的哲学》": "Karl Jaspers, On My Philosophy",
    "胡塞尔《欧洲科学的危机与超越论现象学》": "Edmund Husserl, The Crisis of European Sciences and Transcendental Phenomenology",
    "阿德勒《自卑与超越》": "Alfred Adler, What Life Should Mean to You",
    "马斯洛《存在心理学探索》": "Abraham Maslow, Toward a Psychology of Being",
    "荣格《寻求灵魂的现代人》": "Carl Jung, Modern Man in Search of a Soul",
    "中国谚语": "Chinese Proverb",
    "亨利·大卫·梭罗《瓦尔登湖》": "Henry David Thoreau, Walden",
    "保罗·柯艾略《牧羊少年奇幻之旅》": "Paulo Coelho, The Alchemist",
    "克尔凯郭尔": "Søren Kierkegaard",
    "刘禹锡": "Liu Yuxi",
    "加缪": "Albert Camus",
    "加缪《反抗者》": "Albert Camus, The Rebel",
    "加缪《西西弗斯神话》": "Albert Camus, The Myth of Sisyphus",
    "哲学": "Philosophy",
    "埃里克森": "Erik Erikson",
    "孔子": "Confucius",
    "存在主义": "Existentialism",
    "存在主义智慧": "Existential Wisdom",
    "尼采": "Friedrich Nietzsche",
    "康德": "Immanuel Kant",
    "弗洛姆": "Erich Fromm",
    "弗洛姆《逃避自由》": "Erich Fromm, Escape from Freedom",
    "张爱玲": "Eileen Chang",
    "彼得·德鲁克": "Peter Drucker",
    "心理学": "Psychology",
    "文学": "Literature",
    "文学智慧": "Literary Wisdom",
    "柏拉图": "Plato",
    "生活智慧": "Life Wisdom",
    "白居易": "Bai Juyi",
    "禅宗": "Zen",
    "禅宗语录": "Zen Sayings",
    "福克纳": "William Faulkner",
    "维克多·弗兰克尔《活出意义来》": "Viktor Frankl, Man's Search for Meaning",
    "苏格拉底": "Socrates",
    "荣格《红书》": "Carl Jung, The Red Book",
    "薇依": "Simone Weil",
    "阿德勒": "Alfred Adler",
    "陆游": "Lu You",
    "雅斯贝尔斯": "Karl Jaspers",
    "马斯洛": "Abraham Maslow",
    "鲁迅": "Lu Xun",
    "黑塞": "Hermann Hesse",
    "黑塞《德米安》": "Hermann Hesse, Demian",
    "黑塞《悉达多》": "Hermann Hesse, Siddhartha",
    "克尔凯郭尔《日记》": "Søren Kierkegaard, Journals",
    "尼采《偶像的黄昏》": "Friedrich Nietzsche, Twilight of the Idols",
    "塞缪尔·贝克特《最坏的打算》": "Samuel Beckett, Worstward Ho",
    "陀思妥耶夫斯基《罪与罚》": "Fyodor Dostoevsky, Crime and Punishment",
    "梅洛-庞蒂《知觉现象学》": "Maurice Merleau-Ponty, Phenomenology of Perception",
    "马丁·布伯《我与你》": "Martin Buber, I and Thou",
    "加缪《青年习作》": "Albert Camus, Youthful Writings",
    "塞缪尔·贝克特《无名者》": "Samuel Beckett, The Unnamable",
    "陀思妥耶夫斯基《卡拉马佐夫兄弟》": "Fyodor Dostoevsky, The Brothers Karamazov",
    "尼采《查拉图斯特拉如是说》": "Friedrich Nietzsche, Thus Spoke Zarathustra",
    "罗洛·梅《寻找自我的人》": "Rollo May, Man's Search for Himself",
    "克尔凯郭尔《致死的疾病》": "Søren Kierkegaard, The Sickness Unto Death",
    "陀思妥耶夫斯基《白痴》": "Fyodor Dostoevsky, The Idiot",
    "尼采《快乐的科学》": "Friedrich Nietzsche, The Gay Science",
    "加布里埃尔·马塞尔《漫游者》": "Gabriel Marcel, Homo Viator",
    "薇依《重负与神恩》": "Simone Weil, Gravity and Grace",
    "克尔凯郭尔《非此即彼》": "Søren Kierkegaard, Either/Or",
    "尼采《善恶的彼岸》": "Friedrich Nietzsche, Beyond Good and Evil",
    "加缪《快乐的死亡》": "Albert Camus, A Happy Death",
    "塞缪尔·贝克特《等待戈多》": "Samuel Beckett, Waiting for Godot",
    "塞缪尔·贝克特《克拉普最后的录音带》": "Samuel Beckett, Krapp's Last Tape",
    "克尔凯郭尔《焦虑的概念》": "Søren Kierkegaard, The Concept of Anxiety",
    "克尔凯郭尔《不同精神中的造就讲道》": "Søren Kierkegaard, Upbuilding Discourses in Various Spirits",
    "尼采《不合时宜的沉思》": "Friedrich Nietzsche, Untimely Meditations",
    "陀思妥耶夫斯基《荒唐人的梦》": "Fyodor Dostoevsky, The Dream of a Ridiculous Man",
    "黑塞《荒原狼》": "Hermann Hesse, Steppenwolf",
    "加布里埃尔·马塞尔": "Gabriel Marcel",
    "加缪《堕落》": "Albert Camus, The Fall",
    "尼采《瞧，这个人》": "Friedrich Nietzsche, Ecce Homo",
    "黑塞《格特鲁德》": "Hermann Hesse, Gertrude",
    "黑塞《纳尔齐斯与歌尔德蒙》": "Hermann Hesse, Narcissus and Goldmund",
    "马丁·布伯": "Martin Buber",
    "乌纳穆诺": "Miguel de Unamuno",
    "乌纳穆诺《生命的悲剧意识》": "Miguel de Unamuno, The Tragic Sense of Life",
    "胡塞尔《笛卡尔式的沉思》": "Edmund Husserl, Cartesian Meditations",
    "加缪《鼠疫》": "Albert Camus, The Plague",
    "加缪《抵抗、反抗与死亡》": "Albert Camus, Resistance, Rebellion, and Death",
    "陀思妥耶夫斯基《白夜》": "Fyodor Dostoevsky, White Nights",
    "罗洛·梅《爱与意志》": "Rollo May, Love and Will",
    "弗洛姆《自为的人》": "Erich Fromm, Man for Himself",
    "柏拉图《理想国》": "Plato, Republic",
    "柏拉图《泰阿泰德》": "Plato, Theaetetus",
    "马斯洛《动机与人格》": "Abraham Maslow, Motivation and Personality",
    "荣格《回忆·梦·思考》": "Carl Jung, Memories, Dreams, Reflections",
    "福克纳《诺贝尔奖宴会演说》": "William Faulkner, Nobel Prize Banquet Speech",
    "康德《实践理性批判》": "Immanuel Kant, Critique of Practical Reason",
    "张爱玲《爱》": "Eileen Chang, Love",
    "塞缪尔·贝克特《无意义的文本》": "Samuel Beckett, Texts for Nothing",
    "乌纳穆诺《基督教的苦难》": "Miguel de Unamuno, The Agony of Christianity",
    "雅斯贝尔斯《时代的精神状况》": "Karl Jaspers, Man in the Modern Age",
    "加缪《反与正》": "Albert Camus, The Wrong Side and the Right Side",
    "克尔凯郭尔《爱的作为》": "Søren Kierkegaard, Works of Love",
    "薇依《扎根》": "Simone Weil, The Need for Roots",
    "弗洛姆《爱的艺术》": "Erich Fromm, The Art of Loving",
    "罗洛·梅《创造的勇气》": "Rollo May, The Courage to Create",
    "克尔凯郭尔《恐惧与战栗》": "Søren Kierkegaard, Fear and Trembling",
    "陀思妥耶夫斯基《致兄长米哈伊尔的信》": "Fyodor Dostoevsky, Letter to His Brother Mikhail",
    "黑塞《玻璃球游戏》": "Hermann Hesse, The Glass Bead Game",
    "塞缪尔·贝克特《美好的日子》": "Samuel Beckett, Happy Days",
    "加布里埃尔·马塞尔《人对抗群众社会》": "Gabriel Marcel, Man Against Mass Society",
    "雅斯贝尔斯《智慧之路》": "Karl Jaspers, Way to Wisdom",
    "乌纳穆诺《随笔与独白》": "Miguel de Unamuno, Essays and Soliloquies",
    "弗洛姆《希望的革命》": "Erich Fromm, The Revolution of Hope",
    "保罗·利科《叙述的时间》": "Paul Ricoeur, Narrated Time",
    "薇依《哲学讲座》": "Simone Weil, Lectures on Philosophy",
    "加布里埃尔·马塞尔《存在哲学》": "Gabriel Marcel, The Philosophy of Existence",
    "乌纳穆诺《文明即公民精神》": "Miguel de Unamuno, Civilization is Civilism",
    "梅洛-庞蒂《行为的结构》": "Maurice Merleau-Ponty, The Structure of Behavior",
    "胡塞尔《纯粹现象学》": "Edmund Husserl, Pure Phenomenology",
    "加缪《海伦的流放》": "Albert Camus, Helen's Exile",
    "加缪《抒情与批判散文》": "Albert Camus, Lyrical and Critical Essays",
    "塞缪尔·贝克特《莫洛伊》": "Samuel Beckett, Molloy",
    "薇依《最初与最后的笔记本》": "Simone Weil, First and Last Notebooks",
    "陀思妥耶夫斯基《被侮辱与被损害的》": "Fyodor Dostoevsky, The Insulted and the Injured",
    "加缪《婚礼集》": "Albert Camus, Nuptials",
    "克尔凯郭尔《十八篇造就讲道》": "Søren Kierkegaard, Eighteen Upbuilding Discourses",
    "罗洛·梅《焦虑的意义》": "Rollo May, The Meaning of Anxiety",
    "马丁·布伯《人与人之间》": "Martin Buber, Between Man and Man",
    "荣格": "Carl Jung",
};

// ========== 出处（人物 / 作品）繁体 ==========
// 繁體模式下，语录下方的出处也显示繁體；没有对应译名的沿用原文。
const sourceHantTranslations = {
    "马丁·布伯《为了天国》": "馬丁·布伯《為了天國》",
    "弗洛姆《人类破坏性的剖析》": "弗洛姆《人類破壞性的剖析》",
    "梅洛-庞蒂《符号》": "梅洛-龐蒂《符號》",
    "加缪《评〈恶心〉》": "加繆《評〈噁心〉》",
    "尼采《悲剧的诞生》": "尼采《悲劇的誕生》",
    "陀思妥耶夫斯基《作家日记》": "陀思妥耶夫斯基《作家日記》",
    "加缪《艺术家和他的时代》": "加繆《藝術家和他的時代》",
    "尼采《人性的，太人性的》": "尼采《人性的，太人性的》",
    "克尔凯郭尔《人生道路诸阶段》": "克爾凱郭爾《人生道路諸階段》",
    "克尔凯郭尔《观点》": "克爾凱郭爾《觀點》",
    "克尔凯郭尔《田野的百合与空中的飞鸟》": "克爾凱郭爾《田野的百合與空中的飛鳥》",
    "康德《世界公民观点之下的普遍历史观念》": "康德《世界公民觀點之下的普遍歷史觀念》",
    "马丁·布伯《权力与爱》": "馬丁·布伯《權力與愛》",
    "罗洛·梅《心理学与人的困境》": "羅洛·梅《心理學與人的困境》",
    "阿德勒《生命对你意味着什么》": "阿德勒《生命對你意味著什麼》",
    "马斯洛《人性的远方》": "馬斯洛《人性的遠方》",
    "埃里克森《童年与社会》": "埃里克森《童年與社會》",
    "尼采《不合时宜的沉思·作为教育家的叔本华》": "尼采《不合時宜的沉思·作為教育家的叔本華》",
    "罗洛·梅": "羅洛·梅",
    "雅斯贝尔斯《德国罪责问题》": "雅斯貝爾斯《德國罪責問題》",
    "柏拉图《智者篇》": "柏拉圖《智者篇》",
    "维克多·弗兰克尔": "維克多·弗蘭克爾",
    "加缪《局外人》": "加繆《局外人》",
    "弗洛姆《占有还是存在》": "弗洛姆《佔有還是存在》",
    "塞缪尔·贝克特": "塞繆爾·貝克特",
    "加缪《笔记》": "加繆《筆記》",
    "加缪《致一位德国友人的信》": "加繆《致一位德國友人的信》",
    "尼采《曙光》": "尼采《曙光》",
    "陀思妥耶夫斯基《死屋手记》": "陀思妥耶夫斯基《死屋手記》",
    "荣格《原型与集体无意识》": "榮格《原型與集體無意識》",
    "福克纳《野棕榈》": "福克納《野棕櫚》",
    "乌纳穆诺《雾》": "烏納穆諾《霧》",
    "陀思妥耶夫斯基《波博克》": "陀思妥耶夫斯基《波博克》",
    "康德《回答这个问题：什么是启蒙？》": "康德《回答這個問題：什麼是啟蒙？》",
    "加布里埃尔·马塞尔《论本体论的奥秘》": "加布里埃爾·馬塞爾《論本體論的奧秘》",
    "黑塞《彼得·卡门青德》": "黑塞《彼得·卡門青德》",
    "薇依《人的位格》": "薇依《人的位格》",
    "雅斯贝尔斯《世界观心理学》": "雅斯貝爾斯《世界觀心理學》",
    "梅洛-庞蒂《赞美哲学》": "梅洛-龐蒂《讚美哲學》",
    "荣格《心理学与炼金术》": "榮格《心理學與煉金術》",
    "陀思妥耶夫斯基《群魔》": "陀思妥耶夫斯基《群魔》",
    "柏拉图《申辩篇》": "柏拉圖《申辯篇》",
    "康德《道德形而上学奠基》": "康德《道德形而上學奠基》",
    "福克纳《巴黎评论》访谈": "福克納《巴黎評論》訪談",
    "张爱玲《倾城之恋》": "張愛玲《傾城之戀》",
    "陀思妥耶夫斯基《地下室手记》": "陀思妥耶夫斯基《地下室手記》",
    "雅斯贝尔斯《论我的哲学》": "雅斯貝爾斯《論我的哲學》",
    "胡塞尔《欧洲科学的危机与超越论现象学》": "胡塞爾《歐洲科學的危機與超越論現象學》",
    "阿德勒《自卑与超越》": "阿德勒《自卑與超越》",
    "马斯洛《存在心理学探索》": "馬斯洛《存在心理學探索》",
    "荣格《寻求灵魂的现代人》": "榮格《尋求靈魂的現代人》",
    "中国谚语": "中國諺語",
    "亨利·大卫·梭罗《瓦尔登湖》": "亨利·大衛·梭羅《瓦爾登湖》",
    "保罗·柯艾略《牧羊少年奇幻之旅》": "保羅·柯艾略《牧羊少年奇幻之旅》",
    "克尔凯郭尔": "克爾凱郭爾",
    "刘禹锡": "劉禹錫",
    "加缪": "加繆",
    "加缪《反抗者》": "加繆《反抗者》",
    "加缪《西西弗斯神话》": "加繆《西西弗斯神話》",
    "哲学": "哲學",
    "埃里克森": "埃里克森",
    "孔子": "孔子",
    "存在主义": "存在主義",
    "存在主义智慧": "存在主義智慧",
    "尼采": "尼采",
    "康德": "康德",
    "弗洛姆": "弗洛姆",
    "弗洛姆《逃避自由》": "弗洛姆《逃避自由》",
    "张爱玲": "張愛玲",
    "彼得·德鲁克": "彼得·德魯克",
    "心理学": "心理學",
    "文学": "文學",
    "文学智慧": "文學智慧",
    "柏拉图": "柏拉圖",
    "生活智慧": "生活智慧",
    "白居易": "白居易",
    "禅宗": "禪宗",
    "禅宗语录": "禪宗語錄",
    "福克纳": "福克納",
    "维克多·弗兰克尔《活出意义来》": "維克多·弗蘭克爾《活出意義來》",
    "苏格拉底": "蘇格拉底",
    "荣格《红书》": "榮格《紅書》",
    "薇依": "薇依",
    "阿德勒": "阿德勒",
    "陆游": "陸游",
    "雅斯贝尔斯": "雅斯貝爾斯",
    "马斯洛": "馬斯洛",
    "鲁迅": "魯迅",
    "黑塞": "黑塞",
    "黑塞《德米安》": "黑塞《德米安》",
    "黑塞《悉达多》": "黑塞《悉達多》",
    "克尔凯郭尔《日记》": "克爾凱郭爾《日記》",
    "尼采《偶像的黄昏》": "尼采《偶像的黃昏》",
    "塞缪尔·贝克特《最坏的打算》": "塞繆爾·貝克特《最壞的打算》",
    "陀思妥耶夫斯基《罪与罚》": "陀思妥耶夫斯基《罪與罰》",
    "梅洛-庞蒂《知觉现象学》": "梅洛-龐蒂《知覺現象學》",
    "马丁·布伯《我与你》": "馬丁·布伯《我與你》",
    "加缪《青年习作》": "加繆《青年習作》",
    "塞缪尔·贝克特《无名者》": "塞繆爾·貝克特《無名者》",
    "陀思妥耶夫斯基《卡拉马佐夫兄弟》": "陀思妥耶夫斯基《卡拉馬佐夫兄弟》",
    "尼采《查拉图斯特拉如是说》": "尼采《查拉圖斯特拉如是說》",
    "罗洛·梅《寻找自我的人》": "羅洛·梅《尋找自我的人》",
    "克尔凯郭尔《致死的疾病》": "克爾凱郭爾《致死的疾病》",
    "陀思妥耶夫斯基《白痴》": "陀思妥耶夫斯基《白痴》",
    "尼采《快乐的科学》": "尼采《快樂的科學》",
    "加布里埃尔·马塞尔《漫游者》": "加布里埃爾·馬塞爾《漫遊者》",
    "薇依《重负与神恩》": "薇依《重負與神恩》",
    "克尔凯郭尔《非此即彼》": "克爾凱郭爾《非此即彼》",
    "尼采《善恶的彼岸》": "尼采《善惡的彼岸》",
    "加缪《快乐的死亡》": "加繆《快樂的死亡》",
    "塞缪尔·贝克特《等待戈多》": "塞繆爾·貝克特《等待戈多》",
    "塞缪尔·贝克特《克拉普最后的录音带》": "塞繆爾·貝克特《克拉普最後的錄音帶》",
    "克尔凯郭尔《焦虑的概念》": "克爾凱郭爾《焦慮的概念》",
    "克尔凯郭尔《不同精神中的造就讲道》": "克爾凱郭爾《不同精神中的造就講道》",
    "尼采《不合时宜的沉思》": "尼采《不合時宜的沉思》",
    "陀思妥耶夫斯基《荒唐人的梦》": "陀思妥耶夫斯基《荒唐人的夢》",
    "黑塞《荒原狼》": "黑塞《荒原狼》",
    "加布里埃尔·马塞尔": "加布里埃爾·馬塞爾",
    "加缪《堕落》": "加繆《墮落》",
    "尼采《瞧，这个人》": "尼采《瞧，這個人》",
    "黑塞《格特鲁德》": "黑塞《格特魯德》",
    "黑塞《纳尔齐斯与歌尔德蒙》": "黑塞《納爾齊斯與歌爾德蒙》",
    "马丁·布伯": "馬丁·布伯",
    "乌纳穆诺": "烏納穆諾",
    "乌纳穆诺《生命的悲剧意识》": "烏納穆諾《生命的悲劇意識》",
    "胡塞尔《笛卡尔式的沉思》": "胡塞爾《笛卡爾式的沉思》",
    "加缪《鼠疫》": "加繆《鼠疫》",
    "加缪《抵抗、反抗与死亡》": "加繆《抵抗、反抗與死亡》",
    "陀思妥耶夫斯基《白夜》": "陀思妥耶夫斯基《白夜》",
    "罗洛·梅《爱与意志》": "羅洛·梅《愛與意志》",
    "弗洛姆《自为的人》": "弗洛姆《自為的人》",
    "柏拉图《理想国》": "柏拉圖《理想國》",
    "柏拉图《泰阿泰德》": "柏拉圖《泰阿泰德》",
    "马斯洛《动机与人格》": "馬斯洛《動機與人格》",
    "荣格《回忆·梦·思考》": "榮格《回憶·夢·思考》",
    "福克纳《诺贝尔奖宴会演说》": "福克納《諾貝爾獎宴會演說》",
    "康德《实践理性批判》": "康德《實踐理性批判》",
    "张爱玲《爱》": "張愛玲《愛》",
    "塞缪尔·贝克特《无意义的文本》": "塞繆爾·貝克特《無意義的文本》",
    "乌纳穆诺《基督教的苦难》": "烏納穆諾《基督教的苦難》",
    "雅斯贝尔斯《时代的精神状况》": "雅斯貝爾斯《時代的精神狀況》",
    "加缪《反与正》": "加繆《反與正》",
    "克尔凯郭尔《爱的作为》": "克爾凱郭爾《愛的作為》",
    "薇依《扎根》": "薇依《扎根》",
    "弗洛姆《爱的艺术》": "弗洛姆《愛的藝術》",
    "罗洛·梅《创造的勇气》": "羅洛·梅《創造的勇氣》",
    "克尔凯郭尔《恐惧与战栗》": "克爾凱郭爾《恐懼與戰慄》",
    "陀思妥耶夫斯基《致兄长米哈伊尔的信》": "陀思妥耶夫斯基《致兄長米哈伊爾的信》",
    "黑塞《玻璃球游戏》": "黑塞《玻璃球遊戲》",
    "塞缪尔·贝克特《美好的日子》": "塞繆爾·貝克特《美好的日子》",
    "加布里埃尔·马塞尔《人对抗群众社会》": "加布里埃爾·馬塞爾《人對抗群眾社會》",
    "雅斯贝尔斯《智慧之路》": "雅斯貝爾斯《智慧之路》",
    "乌纳穆诺《随笔与独白》": "烏納穆諾《隨筆與獨白》",
    "弗洛姆《希望的革命》": "弗洛姆《希望的革命》",
    "保罗·利科《叙述的时间》": "保羅·利科《敘述的時間》",
    "陀思妥耶夫斯基《被侮辱与被损害的》": "陀思妥耶夫斯基《被侮辱與被損害的》",
    "薇依《最初与最后的笔记本》": "薇依《最初與最後的筆記本》",
    "塞缪尔·贝克特《莫洛伊》": "塞繆爾·貝克特《莫洛伊》",
    "薇依《哲学讲座》": "薇依《哲學講座》",
    "加布里埃尔·马塞尔《存在哲学》": "加布里埃爾·馬塞爾《存在哲學》",
    "乌纳穆诺《文明即公民精神》": "烏納穆諾《文明即公民精神》",
    "梅洛-庞蒂《行为的结构》": "梅洛-龐蒂《行為的結構》",
    "胡塞尔《纯粹现象学》": "胡塞爾《純粹現象學》",
    "加缪《海伦的流放》": "加繆《海倫的流放》",
    "加缪《抒情与批判散文》": "加繆《抒情與批判散文》",
    "加缪《婚礼集》": "加繆《婚禮集》",
    "克尔凯郭尔《十八篇造就讲道》": "克爾凱郭爾《十八篇造就講道》",
    "罗洛·梅《焦虑的意义》": "羅洛·梅《焦慮的意義》",
    "马丁·布伯《人与人之间》": "馬丁·布伯《人與人之間》",
    "荣格": "榮格",
};

// 按当前语言取出处文字：英文取译名，双语取“中文 · English”，中文取原文。
function getSourceText(item) {
    const zh = item.source || '';
    if (!zh) return '';
    const en = sourceTranslations[zh];
    if (state.language === 'en') return en || zh;
    if (state.language === 'both') return en ? zh + ' · ' + en : zh;
    if (state.language === 'hant') return sourceHantTranslations[zh] || zh;
    return zh;
}

// ========== 每日内容池逻辑 ==========
function getDateSeed(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return year * 10000 + month * 100 + day;
}

function seededShuffle(array, seed) {
    const result = [...array];
    let currentSeed = seed;
    for (let i = result.length - 1; i > 0; i--) {
        currentSeed = (currentSeed * 9301 + 49297) % 233280;
        const j = Math.floor((currentSeed / 233280) * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

// 真随机洗牌：每次重新打开窗口时用，把当天这 50 句的顺序打乱。
function shuffleRandom(array) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

function getDailyPool() {
    const today = new Date();
    const dateString = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;

    // 同一次打开内顺序固定：切语言、上下条翻页都不重新洗牌。
    if (state.dailyPool && state.dailyPool.length > 0 && state.lastDate === dateString) {
        return state.dailyPool;
    }

    // 始终验证缓存数据有效性
    const saved = localStorage.getItem('dailyPool');
    const savedDate = localStorage.getItem('lastDate');

    if (saved && savedDate === dateString) {
        try {
            const parsed = JSON.parse(saved);
            // 验证数据格式是否正确（包含必要字段）
            if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].zh && parsed[0].source) {
                // 每次重新打开窗口，都把今天这 50 句重新洗一次牌：
                // 牌还是同一副（当天这 50 句不变），只是顺序每次都不同。
                state.dailyPool = shuffleRandom(parsed);
                state.lastDate = dateString;
                try {
                    localStorage.setItem('lastDate', dateString);
                    localStorage.setItem('dailyPool', JSON.stringify(state.dailyPool));
                } catch (e) {
                    console.warn('无法保存到localStorage');
                }
                return state.dailyPool;
            }
        } catch (e) {
            console.warn('缓存数据无效，重新生成');
        }
    }

    // 生成新的每日池（日期种子决定当天是哪 50 句，全天同一副牌）
    state.lastDate = dateString;
    const seed = getDateSeed(today);
    const shuffled = seededShuffle(bilingualContent, seed);
    // 当天第一次打开也洗一次：第一次看到的顺序也是随机的
    state.dailyPool = shuffleRandom(shuffled.slice(0, Math.min(50, shuffled.length)));

    // 保存到localStorage
    try {
        localStorage.setItem('lastDate', dateString);
        localStorage.setItem('dailyPool', JSON.stringify(state.dailyPool));
    } catch (e) {
        console.warn('无法保存到localStorage');
    }

    return state.dailyPool;
}

function getCurrentContent() {
    const dailyContent = getDailyPool();
    const unknownSource = uiText[getUILang()].unknownSource;
    switch(state.language) {
        case 'zh':
            return dailyContent.map(item => ({ story: item.zh || item.en || '', source: getSourceText(item) || unknownSource }));
        case 'hant':
            // New items carry a hant text; older ones fall back to Simplified
            // until they get a Traditional version in a later update.
            return dailyContent.map(item => ({ story: item.hant || item.zh || item.en || '', source: getSourceText(item) || unknownSource }));
        case 'en':
            return dailyContent.map(item => ({ story: item.en || item.zh || '', source: getSourceText(item) || unknownSource }));
        case 'both':
            return dailyContent.map(item => ({ zh: item.zh, en: item.en, story: item.zh, source: getSourceText(item) || unknownSource }));
        default:
            return dailyContent.map(item => ({ story: item.zh || item.en || '', source: getSourceText(item) || unknownSource }));
    }
}

// DOM Elements
let themeToggle, anchorButton, flashOverlay, messageCard, mainMessage, storySource, particlesContainer, soundBtn, soundMenu, soundLabel, navPrev, navNext, navPrevMobile, navNextMobile, langBtn, langMenu;

function initDOM() {
    themeToggle = document.getElementById('themeToggle');
    anchorButton = document.getElementById('anchorButton');
    flashOverlay = document.getElementById('flashOverlay');
    messageCard = document.getElementById('messageCard');
    mainMessage = document.getElementById('mainMessage');
    storySource = document.getElementById('storySource');
    particlesContainer = document.getElementById('particlesContainer');
    soundBtn = document.getElementById('soundBtn');
    soundMenu = document.getElementById('soundMenu');
    soundLabel = document.getElementById('soundLabel');
    navPrev = document.getElementById('navPrev');
    navNext = document.getElementById('navNext');
    navPrevMobile = document.getElementById('navPrevMobile');
    navNextMobile = document.getElementById('navNextMobile');
    langBtn = document.getElementById('langBtn');
    langMenu = document.getElementById('langMenu');
    // langLabel 不再需要，因为我们移除了文字标签
}

function initTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
}

function initSound() {
    soundLabel.textContent = getSoundName(state.currentSound);
    document.querySelectorAll('.sound-option').forEach(opt => {
        opt.classList.toggle('active', opt.dataset.sound === state.currentSound);
    });
}

function initLanguage() {
    // 语言按钮现在只显示图标，不需要更新文字
    document.querySelectorAll('.lang-option').forEach(opt => {
        opt.classList.toggle('active', opt.dataset.lang === state.language);
    });
    applyUILanguage();
}

function setupThemeToggle() {
    themeToggle.addEventListener('click', () => {
        state.theme = state.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', state.theme);
        localStorage.setItem('theme', state.theme);
    });
}

function setupSoundMenu() {
    soundBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        soundMenu.classList.toggle('show');
    });

    document.querySelectorAll('.sound-option').forEach(opt => {
        opt.addEventListener('click', () => {
            state.currentSound = opt.dataset.sound;
            soundLabel.textContent = getSoundName(state.currentSound);
            localStorage.setItem('sound', state.currentSound);
            document.querySelectorAll('.sound-option').forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            soundMenu.classList.remove('show');
            playSound();
        });
    });

    document.addEventListener('click', () => soundMenu.classList.remove('show'));
}

function setupLanguageMenu() {
    langBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        langMenu.classList.toggle('show');
    });

    document.querySelectorAll('.lang-option').forEach(opt => {
        opt.addEventListener('click', () => {
            state.language = opt.dataset.lang;
            localStorage.setItem('language', state.language);
            document.querySelectorAll('.lang-option').forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            langMenu.classList.remove('show');
            applyUILanguage();
            if (state.activated) {
                prepareContentPool();
                showCurrentContent();
            }
        });
    });

    document.addEventListener('click', () => langMenu.classList.remove('show'));
}

function playSound() {
    if (sounds[state.currentSound]) {
        sounds[state.currentSound]();
    }
}

function playSuccessChime() {
    sounds.bell();
}

function createRipple(e) {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const size = Math.max(rect.width, rect.height);
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - rect.left - size/2}px;top:${e.clientY - rect.top - size/2}px`;
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
}

function createParticles() {
    particlesContainer.innerHTML = '';
    for (let i = 0; i < 18; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.cssText = `
            left:${Math.random()*100}%;
            top:${Math.random()*100}%;
            width:${4+Math.random()*6}px;
            height:${4+Math.random()*6}px;
            --drift-x:${(Math.random()-0.5)*200}px;
            --drift-y:${-100-Math.random()*200}px;
            animation-delay:${Math.random()*5}s;
        `;
        particlesContainer.appendChild(p);
    }
    particlesContainer.classList.add('particles-active');
}

function prepareContentPool() {
    state.contentPool = getCurrentContent();
    state.currentIndex = 0;
}

function showCurrentContent(direction = null) {
    const content = state.contentPool[state.currentIndex];
    if (!content) {
        console.warn('内容为空');
        return;
    }
    if (state.language === 'both') {
        mainMessage.innerHTML = `<span class="zh-text">${content.zh || content.story || ''}</span><span class="en-text">${content.en || ''}</span>`;
    } else {
        mainMessage.textContent = content.story || content.zh || content.en || uiText[getUILang()].loading;
    }
    storySource.textContent = content.source || uiText[getUILang()].unknownSource;
}

function navigateContent(direction) {
    if (state.isAnimating) return;
    state.isAnimating = true;

    messageCard.classList.remove('visible');
    if (direction === 'prev') {
        messageCard.classList.add('slide-left');
    } else {
        messageCard.classList.add('slide-right');
    }

    playSound();

    setTimeout(() => {
        if (direction === 'prev') {
            state.currentIndex = (state.currentIndex - 1 + state.contentPool.length) % state.contentPool.length;
        } else {
            state.currentIndex = (state.currentIndex + 1) % state.contentPool.length;
        }

        showCurrentContent();
        messageCard.classList.remove('slide-left', 'slide-right');
        messageCard.classList.add('visible');
        state.isAnimating = false;
    }, 300);
}

function activateButton() {
    if (state.isAnimating) return;
    state.isAnimating = true;

    playSound();
    flashOverlay.classList.add('active');
    createParticles();

    if (!state.activated) {
        prepareContentPool();
        showCurrentContent();
    }

    setTimeout(playSuccessChime, 400);

    setTimeout(() => {
        flashOverlay.classList.remove('active');
        messageCard.classList.add('visible');
        state.activated = true;
        state.isAnimating = false;
    }, 600);
}

function closeMessage(e) {
    if (e.target === messageCard || messageCard.contains(e.target)) return;
    if (e.target === anchorButton || anchorButton.contains(e.target)) return;

    if (messageCard.classList.contains('visible')) {
        messageCard.classList.remove('visible');
        setTimeout(() => {
            particlesContainer.classList.remove('particles-active');
        }, 400);
    }
}

function handleTouchStart(e) {
    state.touchStartX = e.changedTouches[0].screenX;
}

function handleTouchEnd(e) {
    state.touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
}

function handleSwipe() {
    if (!messageCard.classList.contains('visible')) return;

    const swipeThreshold = 50;
    const diff = state.touchStartX - state.touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            navigateContent('next');
        } else {
            navigateContent('prev');
        }
    }
}

function handleKeyDown(e) {
    if (!messageCard.classList.contains('visible')) return;

    if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateContent('prev');
    } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateContent('next');
    } else if (e.key === 'Escape') {
        closeMessage({ target: document.body });
    }
}

function setupEventListeners() {
    // 中心按钮 - 使用 mousedown 和 touchstart 确保响应
    anchorButton.addEventListener('mousedown', function(e) {
        e.preventDefault();
        e.stopPropagation();
        activateButton();
    });

    anchorButton.addEventListener('touchstart', function(e) {
        e.preventDefault();
        e.stopPropagation();
        activateButton();
    }, { passive: false });

    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });
    document.addEventListener('keydown', handleKeyDown);

    document.addEventListener('click', (e) => {
        if (!messageCard.classList.contains('visible')) return;

        const isClickOnCard = messageCard.contains(e.target) && e.target !== anchorButton;
        const isClickOnButton = e.target === anchorButton || anchorButton.contains(e.target);

        if (isClickOnCard || isClickOnButton) return;

        closeMessage(e);
    });

    navPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateContent('prev');
    });
    navNext.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateContent('next');
    });

    navPrevMobile.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateContent('prev');
    });
    navNextMobile.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateContent('next');
    });
}

function setupPageLoadAnimation() {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 1s ease';
        document.body.style.opacity = '1';
    }, 100);
}

document.addEventListener('DOMContentLoaded', () => {
    initDOM();
    setupThemeToggle();
    setupSoundMenu();
    setupLanguageMenu();
    setupEventListeners();
    initTheme();
    initSound();
    initLanguage();
    setupPageLoadAnimation();
});
