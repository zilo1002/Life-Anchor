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
    {zh: "存在不是一种状态，而是一种选择。每时每刻，我们都在选择成为什么样的人。", en: "Existence is not a state, but a choice. Every moment, we choose who we become.", source: "萨特《存在与虚无》"},
    {zh: "人是被抛入世界的。但如何面对被抛入的状态，才是你真正的存在。", en: "Man is thrown into the world. But how you face being thrown is your true existence.", source: "海德格尔《存在与时间》"},
    {zh: "存在先于本质。你没有被赋予意义，你创造意义。", en: "Existence precedes essence. You are not given meaning; you create it.", source: "萨特"},
    {zh: "真正严肃的哲学问题只有一个——自杀。然而反抗荒谬，本身就是意义。", en: "There is only one truly serious philosophical problem — suicide. But to rebel against the absurd is meaning itself.", source: "加缪《西西弗斯神话》"},
    {zh: "向死而生。正因为生命有限，每一个当下才如此珍贵。", en: "Being-toward-death. Because life is finite, every present moment is so precious.", source: "海德格尔"},
    {zh: "生命的意义在于承担起生命的责任，在无意义的世界中创造意义。", en: "The meaning of life is to take up the responsibility of life and create meaning in a meaningless world.", source: "加缪"},
    {zh: "我反抗，故我在。你的反抗证明了你的存在。", en: "I rebel, therefore I am. Your rebellion proves your existence.", source: "加缪《反抗者》"},
    {zh: "人被判定为自由，无论处境如何，你永远有选择面对方式的权利。", en: "Man is condemned to be free. No matter the situation, you always have the right to choose how to face it.", source: "萨特"},
    {zh: "对于无限的唯一的反叛，是创造。你正在创造。", en: "The only rebellion against the infinite is creation. You are creating.", source: "加缪"},
    {zh: "人是他自己的造物。懦夫是自己造就的，英雄也是自己造就的。", en: "Man is his own creator. A coward is made by himself, and a hero is also made by himself.", source: "萨特"},
    {zh: "焦虑是自由的眩晕。你感到迷茫，是因为你有选择的自由。", en: "Anxiety is the vertigo of freedom. You feel lost because you have the freedom to choose.", source: "克尔凯郭尔"},
    {zh: "深渊不是终点，而是觉醒的起点。人类始终能够从深渊中救出自己。", en: "The abyss is not the end, but the starting point of awakening. Humans can always save themselves from the abyss.", source: "雅斯贝尔斯"},
    {zh: "你不是你的过去，你是你选择的未来。", en: "You are not your past; you are the future you choose.", source: "存在主义"},
    {zh: "每一个选择都在定义你是谁。", en: "Every choice defines who you are.", source: "萨特"},
    {zh: "活在当下，不是口号，是对生命最基本的尊重。", en: "Living in the moment is not a slogan, but the most basic respect for life.", source: "禅宗"},
    {zh: "时间是最好的老师，但它最终会杀死所有的学生。", en: "Time is the best teacher, but in the end it kills all its students.", source: "路易·费迪南·塞利纳"},
    {zh: "时间不是金钱，时间是生命。你正在花费的每一刻，都无法挽回。", en: "Time is not money; time is life. Every moment you spend cannot be recovered.", source: "亨利·大卫·梭罗《瓦尔登湖》"},
    {zh: "我们无法管理时间，我们只能管理自己。", en: "We cannot manage time, we can only manage ourselves.", source: "彼得·德鲁克"},
    {zh: "时间会治愈一切，但需要你每天服用——那就是活着。", en: "Time heals everything, but you need to take it daily — that is living.", source: "存在主义智慧"},
    {zh: "不要为已逝去的时间叹息，请把握正在流逝的时间。", en: "Do not sigh for time past; seize the time that is passing.", source: "塞涅卡"},
    {zh: "昨天是历史，明天是谜团，只有今天才是礼物。", en: "Yesterday is history, tomorrow is a mystery, today is a gift.", source: "凯瑟琳·布恩"},
    {zh: "每一个今天都是你未来永远不会回来的礼物。", en: "Every today is a gift you will never get back in the future.", source: "生活智慧"},
    {zh: "过去从未死去，它甚至还没有过去。但你可以让过去成为成长的养分。", en: "The past is never dead; it's not even past. But you can let the past become nourishment for growth.", source: "福克纳"},
    {zh: "时间不等人，但它会等你准备好。", en: "Time waits for no one, but it will wait until you're ready.", source: "生活智慧"},
    {zh: "时间是一条河流，我们都是河中的石头，被水流冲刷，也在留下痕迹。", en: "Time is a river, and we are all stones in it, being worn by the current but also leaving marks.", source: "文学"},
    {zh: "累了吗？这是正常的。太阳每天都会升起，明天又是新的一天。", en: "Tired? That's normal. The sun rises every day, and tomorrow is a new day.", source: "海明威"},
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
    {zh: "无论你跌倒多少次，只要站起来，你就赢了。", en: "No matter how many times you fall, if you stand up, you win.", source: "海明威《老人与海》"},
    {zh: "过去无法改变，但未来永远可以。", en: "The past cannot be changed, but the future can always be.", source: "存在主义"},
    {zh: "一个新的开始，不需要完美的理由。", en: "A new beginning doesn't need a perfect reason.", source: "文学"},
    {zh: "孤独是自由的代价，但这份孤独是成长的代价。", en: "Loneliness is the price of freedom, but this loneliness is the price of growth.", source: "弗洛姆《逃避自由》"},
    {zh: "人是被称为城邦的动物。你属于某个地方，你被需要。", en: "Man is an animal called the city-state. You belong somewhere; you are needed.", source: "亚里士多德"},
    {zh: "我孤独，但我不寂寞。", en: "I am alone, but I am not lonely.", source: "黑塞《悉达多》"},
    {zh: "往外看的人在做梦，往内看的人正在觉醒。", en: "Those who look outward are dreaming; those who look inward are awakening.", source: "荣格《红书》"},
    {zh: "你不是孤独的旅行者，你的每一步都在地球上留下痕迹。", en: "You are not a lonely traveler; every step you take leaves a mark on Earth.", source: "文学"},
    {zh: "在孤独中，我们学会与自己对话。", en: "In solitude, we learn to dialogue with ourselves.", source: "哲学"},
    {zh: "孤独不是与世隔绝，而是在人群中依然感到空虚。", en: "Loneliness is not isolation, but feeling empty even among people.", source: "心理学"},
    {zh: "学会享受孤独，是成熟的标志。", en: "Learning to enjoy solitude is a sign of maturity.", source: "文学"},
    {zh: "你不必一直被人理解，有时候理解自己就够了。", en: "You don't always need to be understood by others; sometimes understanding yourself is enough.", source: "存在主义"},
    {zh: "世界上没有真正的感同身受，但有人愿意倾听。", en: "There is no true empathy in the world, but there are people willing to listen.", source: "文学"},
    {zh: "存在先于本质。你选择了成为什么样的人。", en: "Existence precedes essence. You chose who to become.", source: "萨特"},
    {zh: "在刺激和反应之间，有一个空间，在那个空间里，我们有力量选择我们的反应。", en: "Between stimulus and response, there is a space. In that space, we have the power to choose our response.", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "人生没有标准答案，但每个选择都有代价。", en: "There is no standard answer in life, but every choice has a cost.", source: "文学"},
    {zh: "选择比努力更重要，但选择之后的努力同样重要。", en: "Choices matter more than effort, but effort after choice is equally important.", source: "生活智慧"},
    {zh: "每一个选择都在塑造你成为谁。", en: "Every choice shapes who you become.", source: "存在主义"},
    {zh: "世上没有后悔药，但每一个选择都有意义。", en: "There are no regrets in the world, but every choice has meaning.", source: "文学"},
    {zh: "认识你自己。这是一切智慧的开始。", en: "Know yourself. This is the beginning of all wisdom.", source: "苏格拉底"},
    {zh: "成为你自己，是世界上最孤独的道路，但也是最值得走的道路。", en: "Becoming yourself is the loneliest road in the world, but also the most worthwhile.", source: "罗杰斯《成为一个人》"},
    {zh: "每个人的生命都是通往自我的征途。", en: "Every person's life is a journey toward the self.", source: "黑塞《德米安》"},
    {zh: "觉醒的人只有一个责任——找到自己，成为自己。", en: "An awakened person has only one responsibility — to find themselves and become themselves.", source: "黑塞"},
    {zh: "真正的自己比面具更值得信任。", en: "The true self is more trustworthy than any mask.", source: "卡尔·罗杰斯"},
    {zh: "你拥有比你想象的更大的内在力量。", en: "You possess inner strength greater than you can imagine.", source: "心理学"},
    {zh: "圣人之道，吾性自足。你内在的力量，比你想象的更大。", en: "The way of the sage lies within my nature. The power within you is greater than you imagine.", source: "王阳明龙场悟道"},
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
    {zh: "成长是一个过程，不是终点。", en: "Growth is a process, not a destination.", source: "罗杰斯"},
    {zh: "裂缝是光进入你内心的地方。", en: "The crack is where the light enters your heart.", source: "文学"},
    {zh: "勇气不是没有恐惧，而是带着恐惧依然前行。", en: "Courage is not the absence of fear, but moving forward despite fear.", source: "文学"},
    {zh: "智慧意味着勇敢。你已经展示了你的勇气。", en: "Wisdom means courage. You have already shown your courage.", source: "柏拉图"},
    {zh: "人可以被毁灭，但不能被打败。你没有被毁灭。", en: "Man can be destroyed, but not defeated. You have not been destroyed.", source: "海明威"},
    {zh: "勇气是所有美德的基石。", en: "Courage is the foundation of all virtues.", source: "亚里士多德"},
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
    {zh: "太阳每天都会升起。明天又是新的一天。", en: "The sun rises every day. Tomorrow is a new day.", source: "海明威"},
    {zh: "明天会更好。", en: "Tomorrow will be better.", source: "生活智慧"},
    {zh: "未知生，焉知死。理解死亡，才能更好地活着。", en: "Not knowing life, how can we know death? Understanding death helps us live better.", source: "孔子"},
    {zh: "自由是成长的目的。你正在成长。", en: "Freedom is the purpose of growth. You are growing.", source: "弗洛姆"},
    {zh: "自由不是你想做什么就做什么，而是你想不做什么就不做什么。", en: "Freedom is not doing what you want, but not doing what you don't want.", source: "康德"},
    {zh: "自由是一个可怕的概念。但它也是最美丽的礼物。", en: "Freedom is a terrifying concept. But it is also the most beautiful gift.", source: "萨特"},
    {zh: "因为懂得，所以慈悲。你懂得自己的痛苦，这是慈悲的开始。", en: "Because we understand, we are compassionate. You understand your pain; this is the beginning of compassion.", source: "张爱玲"},
    {zh: "温柔是最大的力量。", en: "Gentleness is the greatest strength.", source: "文学"},
    {zh: "对自己温柔一点。", en: "Be gentle with yourself.", source: "心理学"},
    // ---- 2026-12-04 上新：存在主义 / 生存哲学（10 句，简 / 繁 / 英）----
    {zh: "生命只能向后理解，但必须向前度过。", en: "Life can only be understood backwards; but it must be lived forwards.", hant: "生命只能向後理解，但必須向前度過。", source: "克尔凯郭尔《日记》"},
    {zh: "知道为什么而活的人，便能忍受任何一种生活。", en: "He who has a why to live for can bear almost any how.", hant: "知道為什麼而活的人，便能忍受任何一種生活。", source: "尼采《偶像的黄昏》"},
    {zh: "自由不是想做什么就做什么，而是能够超越既定，走向开放的未来。", en: "To be free is not to have the power to do anything you like; it is to be able to surpass the given toward an open future.", hant: "自由不是想做什麼就做什麼，而是能夠超越既定，走向開放的未來。", source: "西蒙·波伏瓦《模棱两可的伦理》"},
    {zh: "一切都可以从一个人身上夺走，除了最后一样自由——在任何境遇中选择自己态度的自由，选择自己道路的自由。", en: "Everything can be taken from a man but one thing: the last of the human freedoms — to choose one's attitude in any given set of circumstances, to choose one's own way.", hant: "一切都可以從一個人身上奪走，除了最後一樣自由——在任何境遇中選擇自己態度的自由，選擇自己道路的自由。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "曾经尝试过，曾经失败过，没关系。再试一次，再失败一次，失败得更好。", en: "Ever tried. Ever failed. No matter. Try again. Fail again. Fail better.", hant: "曾經嘗試過，曾經失敗過，沒關係。再試一次，再失敗一次，失敗得更好。", source: "塞缪尔·贝克特《最坏的打算》"},
    {zh: "迈出新的一步，说出新的话，是人们最害怕的事。", en: "Taking a new step, uttering a new word is what people fear most.", hant: "邁出新的一步，說出新的話，是人們最害怕的事。", source: "陀思妥耶夫斯基《罪与罚》"},
    {zh: "因为我们在世界之中，我们注定要追寻意义；我们所做、所说的每一件事，都会在历史中获得一个名字。", en: "Because we are in the world, we are condemned to meaning, and we cannot do or say anything without its acquiring a name in history.", hant: "因為我們在世界之中，我們注定要追尋意義；我們所做、所說的每一件事，都會在歷史中獲得一個名字。", source: "梅洛-庞蒂《知觉现象学》"},
    {zh: "一切真正的生命，都是相遇。", en: "All real living is meeting.", hant: "一切真正的生命，都是相遇。", source: "马丁·布伯《我与你》"},
    {zh: "如果你一直追问幸福是什么，你就永远不会幸福；如果你一直在寻找生命的意义，你就永远无法生活。", en: "You will never be happy if you continue to search for what happiness consists of. You will never live if you are looking for the meaning of life.", hant: "如果你一直追問幸福是什麼，你就永遠不會幸福；如果你一直在尋找生命的意義，你就永遠無法生活。", source: "加缪《青年习作》"},
    {zh: "我们不知道自己想要什么，可我们要为自己是什么负责——这就是事实。", en: "We do not know what we want and yet we are responsible for what we are — that is the fact.", hant: "我們不知道自己想要什麼，可我們要為自己是什麼負責——這就是事實。", source: "萨特《存在与虚无》"},
    // ---- 2026-12-05 上新：存在主义 / 生存哲学（10 句，简 / 繁 / 英）----
    {zh: "最关键的是找到一个对我而言为真的真理，找到一个我愿意为之生、为之死的信念。", en: "The crucial thing is to find a truth which is truth for me, to find the idea for which I am willing to live and die.", hant: "最關鍵的是找到一個對我而言為真的真理，找到一個我願意為之生、為之死的信念。", source: "克尔凯郭尔《日记》"},
    {zh: "人不是别的，正是他自己造就的。", en: "Man is nothing else but that which he makes of himself.", hant: "人不是別的，正是他自己造就的。", source: "萨特《存在主义是一种人道主义》"},
    {zh: "我们必须想象，西西弗斯是幸福的。", en: "One must imagine Sisyphus happy.", hant: "我們必須想像，西西弗斯是幸福的。", source: "加缪《西西弗斯神话》"},
    {zh: "人注定是自由的。", en: "Man is condemned to be free.", hant: "人注定是自由的。", source: "萨特《存在主义是一种人道主义》"},
    {zh: "杀不死我的，终将使我更强大。", en: "What does not kill me, makes me stronger.", hant: "殺不死我的，終將使我更強大。", source: "尼采《偶像的黄昏》"},
    {zh: "当我们再也无法改变处境时，我们就被要求改变自己。", en: "When we are no longer able to change a situation, we are challenged to change ourselves.", hant: "當我們再也無法改變處境時，我們就被要求改變自己。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "一个人的生命之所以有价值，是因为他以爱、友谊、义愤与同情，赋予他人的生命以价值。", en: "One's life has value so long as one attributes value to the life of others, by means of love, friendship, indignation and compassion.", hant: "一個人的生命之所以有價值，是因為他以愛、友誼、義憤與同情，賦予他人的生命以價值。", source: "西蒙·波伏瓦《衰老》"},
    {zh: "可能性高于现实性。", en: "Higher than actuality stands possibility.", hant: "可能性高於現實性。", source: "海德格尔《存在与时间》"},
    {zh: "人类存在的奥秘，不在于仅仅活着，而在于找到活着的理由。", en: "The mystery of human existence lies not in just staying alive, but in finding something to live for.", hant: "人類存在的奧秘，不在於僅僅活著，而在於找到活著的理由。", source: "陀思妥耶夫斯基《卡拉马佐夫兄弟》"},
    {zh: "我走不下去了。我还要走下去。", en: "I can't go on. I'll go on.", hant: "我走不下去了。我還要走下去。", source: "塞缪尔·贝克特《无名者》"},
    // ---- 2026-12-07 上新：存在主义 / 生存哲学（10 句，简 / 繁 / 英）----
    {zh: "人必须心中仍有混沌，才能诞生一颗会跳舞的星星。", en: "One must still have chaos in oneself to be able to give birth to a dancing star.", hant: "人必須心中仍有混沌，才能誕生一顆會跳舞的星星。", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "专注是最稀有、最纯粹的慷慨。", en: "Attention is the rarest and purest form of generosity.", hant: "專注是最稀有、最純粹的慷慨。", source: "薇依"},
    {zh: "怀疑不是信仰的对立面，而是信仰的一部分。", en: "Doubt is not the opposite of faith; it is an element of faith.", hant: "懷疑不是信仰的對立面，而是信仰的一部分。", source: "保罗·蒂利希《信仰的动力》"},
    {zh: "人不是万物的主宰，而是存在的守护者。", en: "The human being is not the lord of beings, but the shepherd of Being.", hant: "人不是萬物的主宰，而是存在的守護者。", source: "海德格尔《论人道主义》"},
    {zh: "守护内心的自由、走向内心未知的新疆域，比昂首挺立地捍卫外在的自由，更需要勇气。", en: "It requires greater courage to preserve inner freedom, to move on in one's inward journey into new realms, than to stand defiantly for outer freedom.", hant: "守護內心的自由、走向內心未知的新疆域，比昂首挺立地捍衛外在的自由，更需要勇氣。", source: "罗洛·梅《寻找自我的人》"},
    {zh: "身体不是一件东西，而是一种处境。", en: "The body is not a thing, it is a situation.", hant: "身體不是一件東西，而是一種處境。", source: "西蒙·波伏瓦《第二性》"},
    {zh: "最大的危险，是悄无声息地失去自我。", en: "The greatest danger, that of losing one's own self, may pass off as quietly as if it were nothing.", hant: "最大的危險，是悄無聲息地失去自我。", source: "克尔凯郭尔《致死的疾病》"},
    {zh: "与孩子在一起，心灵会得到疗愈。", en: "The soul is healed by being with children.", hant: "與孩子在一起，心靈會得到療癒。", source: "陀思妥耶夫斯基《白痴》"},
    {zh: "成为你自己。", en: "Become who you are.", hant: "成為你自己。", source: "尼采《快乐的科学》"},
    {zh: "人的生命，在绝望的另一边才真正开始。", en: "Human life begins on the far side of despair.", hant: "人的生命，在絕望的另一邊才真正開始。", source: "萨特《苍蝇》"},
    // ---- 2026-12-08 上新：存在主义 / 生存哲学（10 句，简 / 繁 / 英）----
    {zh: "向高处攀登的奋斗本身，就足以充实一颗人心。", en: "The struggle itself toward the heights is enough to fill a man's heart.", hant: "向高處攀登的奮鬥本身，就足以充實一顆人心。", source: "加缪《西西弗斯神话》"},
    {zh: "语言明智地觉察到了独处的两面：它造出'孤独'一词，来表达独处时的痛苦；又造出'独处'一词，来表达独处时的荣耀。", en: "Our language has wisely sensed these two sides of man's being alone. It has created the word loneliness to express the pain of being alone. And it has created the word solitude to express the glory of being alone.", hant: "語言明智地覺察到了獨處的兩面：它造出'孤獨'一詞，來表達獨處時的痛苦；又造出'獨處'一詞，來表達獨處時的榮耀。", source: "保罗·蒂利希《永恒的当下》"},
    {zh: "爱一个人，就是对他说：你，你不会死去。", en: "To love a being is to say to him: you, you will not die.", hant: "愛一個人，就是對他說：你，你不會死去。", source: "加布里埃尔·马塞尔《漫游者》"},
    {zh: "在每个真正的人心里，都藏着一个想玩耍的孩子。", en: "In the true man there is a child hidden: it wanteth to play.", hant: "在每個真正的人心裏，都藏著一個想玩耍的孩子。", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "美将拯救世界。", en: "Beauty will save the world.", hant: "美將拯救世界。", source: "陀思妥耶夫斯基《白痴》"},
    {zh: "你必须准备好在自己的火焰中燃烧：若不先化为灰烬，又怎能重新升起？", en: "You must be ready to burn yourself in your own flame; how could you rise anew if you have not first become ashes?", hant: "你必須準備好在自己的火焰中燃燒：若不先化為灰燼，又怎能重新升起？", source: "尼采《查拉图斯特拉如是说》"},
    {zh: "生活从来不是被处境变得无法忍受，而是因为缺少意义和目标。", en: "Life is never made unbearable by circumstances, but only by lack of meaning and purpose.", hant: "生活從來不是被處境變得無法忍受，而是因為缺少意義和目標。", source: "维克多·弗兰克尔《活出意义来》"},
    {zh: "我们不该盼望烦恼消失，而该祈求恩典，将它们转化。", en: "In general we must not wish for the disappearance of any of our troubles, but grace to transform them.", hant: "我們不該盼望煩惱消失，而該祈求恩典，將它們轉化。", source: "薇依《重负与神恩》"},
    {zh: "大多数人追逐快乐时匆匆忙忙，以至于与快乐擦肩而过。", en: "Most men pursue pleasure with such breathless haste that they hurry past it.", hant: "大多數人追逐快樂時匆匆忙忙，以至於與快樂擦肩而過。", source: "克尔凯郭尔《非此即彼》"},
    {zh: "出于爱而做的事，永远发生在善恶之外。", en: "What is done out of love always takes place beyond good and evil.", hant: "出於愛而做的事，永遠發生在善惡之外。", source: "尼采《善恶的彼岸》"}
];

// ========== 出处（人物 / 作品）英译 ==========
// 英文模式下，语录下方的出处也显示英文；没有对应译名的沿用中文原文。
// 双语模式显示“中文 · English”。
const sourceTranslations = {
    "中国谚语": "Chinese Proverb",
    "亚里士多德": "Aristotle",
    "亨利·大卫·梭罗《瓦尔登湖》": "Henry David Thoreau, Walden",
    "保罗·柯艾略《牧羊少年奇幻之旅》": "Paulo Coelho, The Alchemist",
    "克尔凯郭尔": "Søren Kierkegaard",
    "凯瑟琳·布恩": "Catherine Boon",
    "刘禹锡": "Liu Yuxi",
    "加缪": "Albert Camus",
    "加缪《反抗者》": "Albert Camus, The Rebel",
    "加缪《西西弗斯神话》": "Albert Camus, The Myth of Sisyphus",
    "卡尔·罗杰斯": "Carl Rogers",
    "哲学": "Philosophy",
    "埃里克森": "Erik Erikson",
    "塞涅卡": "Seneca",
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
    "海德格尔": "Martin Heidegger",
    "海德格尔《存在与时间》": "Martin Heidegger, Being and Time",
    "海明威": "Ernest Hemingway",
    "海明威《老人与海》": "Ernest Hemingway, The Old Man and the Sea",
    "王阳明龙场悟道": "Wang Yangming, Enlightenment at Longchang",
    "生活智慧": "Life Wisdom",
    "白居易": "Bai Juyi",
    "禅宗": "Zen",
    "禅宗语录": "Zen Sayings",
    "福克纳": "William Faulkner",
    "维克多·弗兰克尔《活出意义来》": "Viktor Frankl, Man's Search for Meaning",
    "罗杰斯": "Carl Rogers",
    "罗杰斯《成为一个人》": "Carl Rogers, On Becoming a Person",
    "苏格拉底": "Socrates",
    "荣格《红书》": "Carl Jung, The Red Book",
    "萨特": "Jean-Paul Sartre",
    "萨特《存在与虚无》": "Jean-Paul Sartre, Being and Nothingness",
    "薇依": "Simone Weil",
    "路易·费迪南·塞利纳": "Louis-Ferdinand Céline",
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
    "西蒙·波伏瓦《模棱两可的伦理》": "Simone de Beauvoir, The Ethics of Ambiguity",
    "塞缪尔·贝克特《最坏的打算》": "Samuel Beckett, Worstward Ho",
    "陀思妥耶夫斯基《罪与罚》": "Fyodor Dostoevsky, Crime and Punishment",
    "梅洛-庞蒂《知觉现象学》": "Maurice Merleau-Ponty, Phenomenology of Perception",
    "马丁·布伯《我与你》": "Martin Buber, I and Thou",
    "加缪《青年习作》": "Albert Camus, Youthful Writings",
    "萨特《存在主义是一种人道主义》": "Jean-Paul Sartre, Existentialism Is a Humanism",
    "西蒙·波伏瓦《衰老》": "Simone de Beauvoir, The Coming of Age",
    "塞缪尔·贝克特《无名者》": "Samuel Beckett, The Unnamable",
    "陀思妥耶夫斯基《卡拉马佐夫兄弟》": "Fyodor Dostoevsky, The Brothers Karamazov",
    "尼采《查拉图斯特拉如是说》": "Friedrich Nietzsche, Thus Spoke Zarathustra",
    "保罗·蒂利希《信仰的动力》": "Paul Tillich, Dynamics of Faith",
    "海德格尔《论人道主义》": "Martin Heidegger, Letter on Humanism",
    "罗洛·梅《寻找自我的人》": "Rollo May, Man's Search for Himself",
    "西蒙·波伏瓦《第二性》": "Simone de Beauvoir, The Second Sex",
    "克尔凯郭尔《致死的疾病》": "Søren Kierkegaard, The Sickness Unto Death",
    "陀思妥耶夫斯基《白痴》": "Fyodor Dostoevsky, The Idiot",
    "尼采《快乐的科学》": "Friedrich Nietzsche, The Gay Science",
    "萨特《苍蝇》": "Jean-Paul Sartre, The Flies",
    "保罗·蒂利希《永恒的当下》": "Paul Tillich, The Eternal Now",
    "加布里埃尔·马塞尔《漫游者》": "Gabriel Marcel, Homo Viator",
    "薇依《重负与神恩》": "Simone Weil, Gravity and Grace",
    "克尔凯郭尔《非此即彼》": "Søren Kierkegaard, Either/Or",
    "尼采《善恶的彼岸》": "Friedrich Nietzsche, Beyond Good and Evil"
};

// ========== 出处（人物 / 作品）繁体 ==========
// 繁體模式下，语录下方的出处也显示繁體；没有对应译名的沿用原文。
const sourceHantTranslations = {
    "中国谚语": "中國諺語",
    "亚里士多德": "亞里士多德",
    "亨利·大卫·梭罗《瓦尔登湖》": "亨利·大衛·梭羅《瓦爾登湖》",
    "保罗·柯艾略《牧羊少年奇幻之旅》": "保羅·柯艾略《牧羊少年奇幻之旅》",
    "克尔凯郭尔": "克爾凱郭爾",
    "凯瑟琳·布恩": "凱瑟琳·布恩",
    "刘禹锡": "劉禹錫",
    "加缪": "加繆",
    "加缪《反抗者》": "加繆《反抗者》",
    "加缪《西西弗斯神话》": "加繆《西西弗斯神話》",
    "卡尔·罗杰斯": "卡爾·羅傑斯",
    "哲学": "哲學",
    "埃里克森": "埃里克森",
    "塞涅卡": "塞涅卡",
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
    "海德格尔": "海德格爾",
    "海德格尔《存在与时间》": "海德格爾《存在與時間》",
    "海明威": "海明威",
    "海明威《老人与海》": "海明威《老人與海》",
    "王阳明龙场悟道": "王陽明龍場悟道",
    "生活智慧": "生活智慧",
    "白居易": "白居易",
    "禅宗": "禪宗",
    "禅宗语录": "禪宗語錄",
    "福克纳": "福克納",
    "维克多·弗兰克尔《活出意义来》": "維克多·弗蘭克爾《活出意義來》",
    "罗杰斯": "羅傑斯",
    "罗杰斯《成为一个人》": "羅傑斯《成為一個人》",
    "苏格拉底": "蘇格拉底",
    "荣格《红书》": "榮格《紅書》",
    "萨特": "薩特",
    "萨特《存在与虚无》": "薩特《存在與虛無》",
    "薇依": "薇依",
    "路易·费迪南·塞利纳": "路易·費迪南·塞利納",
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
    "西蒙·波伏瓦《模棱两可的伦理》": "西蒙·波伏瓦《模棱兩可的倫理》",
    "塞缪尔·贝克特《最坏的打算》": "塞繆爾·貝克特《最壞的打算》",
    "陀思妥耶夫斯基《罪与罚》": "陀思妥耶夫斯基《罪與罰》",
    "梅洛-庞蒂《知觉现象学》": "梅洛-龐蒂《知覺現象學》",
    "马丁·布伯《我与你》": "馬丁·布伯《我與你》",
    "加缪《青年习作》": "加繆《青年習作》",
    "萨特《存在主义是一种人道主义》": "薩特《存在主義是一種人道主義》",
    "西蒙·波伏瓦《衰老》": "西蒙·波伏瓦《衰老》",
    "塞缪尔·贝克特《无名者》": "塞繆爾·貝克特《無名者》",
    "陀思妥耶夫斯基《卡拉马佐夫兄弟》": "陀思妥耶夫斯基《卡拉馬佐夫兄弟》",
    "尼采《查拉图斯特拉如是说》": "尼采《查拉圖斯特拉如是說》",
    "保罗·蒂利希《信仰的动力》": "保羅·蒂利希《信仰的動力》",
    "海德格尔《论人道主义》": "海德格爾《論人道主義》",
    "罗洛·梅《寻找自我的人》": "羅洛·梅《尋找自我的人》",
    "西蒙·波伏瓦《第二性》": "西蒙·波伏瓦《第二性》",
    "克尔凯郭尔《致死的疾病》": "克爾凱郭爾《致死的疾病》",
    "陀思妥耶夫斯基《白痴》": "陀思妥耶夫斯基《白痴》",
    "尼采《快乐的科学》": "尼采《快樂的科學》",
    "萨特《苍蝇》": "薩特《蒼蠅》",
    "保罗·蒂利希《永恒的当下》": "保羅·蒂利希《永恆的當下》",
    "加布里埃尔·马塞尔《漫游者》": "加布里埃爾·馬塞爾《漫遊者》",
    "薇依《重负与神恩》": "薇依《重負與神恩》",
    "克尔凯郭尔《非此即彼》": "克爾凱郭爾《非此即彼》",
    "尼采《善恶的彼岸》": "尼采《善惡的彼岸》"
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
