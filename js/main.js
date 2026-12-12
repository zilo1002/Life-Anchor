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
    {zh: "过去的意义在于照亮现在，未来的意义在于让现在更丰盈、更深邃。", en: "The past has meaning as it lights up the present, and the future as it makes the present richer and more profound.", hant: "過去的意義在於照亮現在，未來的意義在於讓現在更豐盈、更深邃。", source: "罗洛·梅《寻找自我的人》"}
];

// ========== 出处（人物 / 作品）英译 ==========
// 英文模式下，语录下方的出处也显示英文；没有对应译名的沿用中文原文。
// 双语模式显示“中文 · English”。
const sourceTranslations = {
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
};

// ========== 出处（人物 / 作品）繁体 ==========
// 繁體模式下，语录下方的出处也显示繁體；没有对应译名的沿用原文。
const sourceHantTranslations = {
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
