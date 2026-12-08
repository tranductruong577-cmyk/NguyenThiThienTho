/* =====================================================================
   GỬI THIÊN THƠ — toàn bộ logic nằm trong file này.
   Muốn đổi chữ: sửa khối CONFIG ngay bên dưới (không cần đụng phần còn lại).
   ===================================================================== */
(function () {
    'use strict';

    var CONFIG = {
        // tên hiển thị (dòng nhỏ + dòng lớn)
        nameSmall: 'Nguyễn Thị',
        nameBig: 'Thiên Thơ',

        // dòng chữ dưới ảnh, ứng với 4 viên: Toàn cảnh / Vương miện / Nụ cười / Mái tóc
        captions: [
            'Một khung hình, cả một trời lấp lánh.',
            'Vương miện thì sáng, nhưng người đội nó còn sáng hơn.',
            'Nụ cười nhẹ, ấm và rất thật. Nhìn một lần là nhớ.',
            'Những lọn sóng mềm buông xuống như một đoạn thơ.'
        ],

        // bài thơ (hiện trong thư khi mở lời khen): mỗi nhóm [ ... ] là một khổ, mỗi chuỗi là một dòng thơ
        letterTitle: 'Nàng Thơ Đội Vương Miện 👑',
        poem: [
            [
                'Nàng mang nét đẹp dịu dàng,',
                'Tóc buông óng ả, mây ngàn cũng thua.',
                'Môi cười tựa nắng ban trưa,',
                'Má hồng e ấp, say chưa lối về.'
            ],
            [
                'Vương miện lấp lánh trên đầu,',
                'Tựa như tiên nữ bước vào nhân gian.',
                'Ánh nhìn đằm thắm dịu dàng,',
                'Khiến bao quân tử ngỡ ngàng vấn vương.'
            ],
            [
                'Dung nhan tựa ánh trăng vàng,',
                'Nụ cười tỏa nắng, muôn vàn nét duyên.',
                'Nếu đời có một nàng tiên,',
                'Ắt là cô gái dịu hiền Thiên Thơ.'
            ]
        ],
        // chữ ký cuối bài thơ
        signature: 'Trần Đức Trường',

        music: 'audio/nhac-nen.mp3',
        musicVolume: 0.6,

        // thời gian màn chờ chạy từ 0% đến 100% (mili-giây)
        loadingMs: 4800
    };

    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var $ = function (s) { return document.querySelector(s); };
    var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
    var nfc = function (s) { return s.normalize ? s.normalize('NFC') : s; };

    /* ------------------------------------------------------------------
       1. MÀN CHỜ: vương miện tự vẽ từng nét theo % tải
       ------------------------------------------------------------------ */
    var crown = $('#crown'), draws = $$('.draw'), bar = $('#bar'), pct = $('#pct');
    var phrase = $('#phrase'), enter = $('#enter'), curtain = $('#curtain');
    var PHRASES = [
        [0, 'Thắp sáng ánh đèn…'],
        [34, 'Đặt vương miện vào đúng chỗ…'],
        [68, 'Gieo vài vần thơ…'],
        [100, 'Mọi thứ đã sẵn sàng']
    ];
    var phraseIdx = 0;

    function setProgress(p) {
        var off = String(100 - p);
        draws.forEach(function (el) { el.style.strokeDashoffset = off; });
        bar.style.width = p + '%';
        pct.textContent = Math.round(p);
        for (var k = PHRASES.length - 1; k > phraseIdx; k--) {
            if (p >= PHRASES[k][0]) { changePhrase(k); break; }
        }
    }
    function changePhrase(k) {
        phraseIdx = k;
        phrase.classList.add('swap');
        setTimeout(function () {
            phrase.textContent = PHRASES[k][1];
            phrase.classList.remove('swap');
        }, 380);
    }
    function runLoading() {
        var t0 = null, total = CONFIG.loadingMs;
        function frame(ts) {
            if (t0 === null) t0 = ts;
            var t = Math.min((ts - t0) / total, 1);
            var e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // easeInOutQuad
            setProgress(e * 100);
            if (t < 1) { requestAnimationFrame(frame); } else { loadingDone(); }
        }
        requestAnimationFrame(frame);
    }
    function loadingDone() {
        crown.classList.add('done');
        enter.disabled = false;
        setTimeout(function () { enter.classList.add('ready'); }, 700);
    }

    enter.addEventListener('click', function () {
        enter.disabled = true;
        startMusic(); // bấm nút = có tương tác, nên trình duyệt cho phép phát nhạc
        curtain.classList.add('open');
        setTimeout(function () {
            document.body.classList.add('show');
            startDust();
            typeName();
        }, reduce ? 100 : 900);
        setTimeout(function () { curtain.classList.add('gone'); }, reduce ? 600 : 2600);
    });

    /* ------------------------------------------------------------------
       2. TÊN GÕ CHỮ
       ------------------------------------------------------------------ */
    function typeInto(el, text, speed) {
        text = nfc(text);
        return new Promise(function (resolve) {
            var i = 0;
            el.classList.add('typing');
            (function tick() {
                i++;
                el.textContent = text.slice(0, i);
                if (i < text.length) { setTimeout(tick, speed); }
                else { el.classList.remove('typing'); resolve(); }
            })();
        });
    }
    function typeName() {
        var sm = $('#nameSm'), lg = $('#nameLg');
        document.title = 'Gửi ' + CONFIG.nameBig + ' ✦';
        setTimeout(function () {
            typeInto(sm, CONFIG.nameSmall, 70)
                .then(function () { return typeInto(lg, CONFIG.nameBig, 120); })
                .then(function () {
                    lg.classList.add('typing');
                    setTimeout(function () { lg.classList.remove('typing'); }, 1600);
                });
        }, 700);
        setTimeout(startAutoCycle, 3800);
    }

    /* ------------------------------------------------------------------
       3. KHUNG ẢNH + 4 VIÊN CHỌN
       ------------------------------------------------------------------ */
    var chips = $$('.chip'), phs = $$('.ph'), caption = $('#caption');
    var current = 0, capTimer = null, autoTimer = null;

    caption.textContent = CONFIG.captions[0];

    function select(i) {
        current = i;
        chips.forEach(function (c, k) {
            c.classList.toggle('on', k === i);
            c.setAttribute('aria-selected', k === i ? 'true' : 'false');
        });
        phs.forEach(function (p, k) { p.classList.toggle('on', k === i); });
        caption.classList.add('out');
        clearTimeout(capTimer);
        capTimer = setTimeout(function () {
            caption.textContent = CONFIG.captions[i];
            caption.classList.remove('out');
        }, 300);
    }
    function startAutoCycle() {
        stopAutoCycle();
        autoTimer = setInterval(function () { select((current + 1) % chips.length); }, 5200);
    }
    function stopAutoCycle() { clearInterval(autoTimer); autoTimer = null; }

    chips.forEach(function (c) {
        c.addEventListener('click', function () {
            stopAutoCycle(); // bạn ấy đã tự bấm thì không tự chuyển nữa
            select(parseInt(c.getAttribute('data-i'), 10));
        });
    });

    /* ------------------------------------------------------------------
       4. NÚT "NHẬN LỜI KHEN" -> MƯA SAO -> CHẠM SAO ĐỂ MỞ
       ------------------------------------------------------------------ */
    var cta = $('#cta'), rain = $('#rain'), hint = $('#hint');
    var rainTimer = null, rainOn = false, hasOpened = false;

    cta.addEventListener('click', function () {
        if (hasOpened) { openLetter(); return; }
        startRain();
    });

    function startRain() {
        if (rainOn) return;
        rainOn = true;
        cta.classList.add('wait');
        hint.classList.add('on');
        spawnStar();
        rainTimer = setInterval(spawnStar, 650);
    }
    function stopRain(clear) {
        rainOn = false;
        clearInterval(rainTimer);
        hint.classList.remove('on');
        if (clear) $$('.star').forEach(function (s) { s.remove(); });
    }
    function spawnStar() {
        if (rain.children.length > 14) return;
        var s = document.createElement('button');
        s.type = 'button';
        s.className = 'star';
        s.setAttribute('aria-label', 'Chạm để mở lời khen');
        s.style.left = Math.round(Math.random() * Math.max(window.innerWidth - 58, 0)) + 'px';
        s.style.setProperty('--dur', (7 + Math.random() * 4).toFixed(1) + 's');
        s.style.setProperty('--dx', Math.round((Math.random() - .5) * 120) + 'px');
        s.style.setProperty('--rot', Math.round((Math.random() < .5 ? -1 : 1) * (120 + Math.random() * 240)) + 'deg');
        s.addEventListener('animationend', function (e) { if (e.animationName === 'fall') s.remove(); });
        s.addEventListener('click', function (e) { e.stopPropagation(); openLetter(); });
        rain.appendChild(s);
    }

    /* ------------------------------------------------------------------
       5. LỜI KHEN (BÀI THƠ): tiêu đề gõ chữ, từng dòng thơ hiện dần từng chữ
       ------------------------------------------------------------------ */
    var letter = $('#letter'), body = $('#paperBody'), title = $('#letterTitle');
    var text = $('#letterText'), sign = $('#sign'), skip = $('#skip'), closeBtn = $('#close');
    var seq = [], step = 0, writeTimer = null, titleTimer = null, writing = false, userScrolled = false, openTimer = null;

    function buildLetter() {
        title.textContent = '';
        text.innerHTML = '';
        sign.textContent = nfc(CONFIG.signature);
        sign.classList.remove('on');
        seq = [];
        CONFIG.poem.forEach(function (stanza) {
            var p = document.createElement('p');
            p.className = 'stanza';
            stanza.forEach(function (line, li) {
                var ln = document.createElement('span');
                ln.className = 'ln';
                var parts = nfc(line).split(/\s+/);
                parts.forEach(function (w, i) {
                    var span = document.createElement('span');
                    span.className = 'w';
                    span.textContent = w;
                    ln.appendChild(span);
                    if (i < parts.length - 1) ln.appendChild(document.createTextNode(' '));
                    seq.push({
                        el: span, word: w,
                        lineEnd: i === parts.length - 1,
                        stanzaEnd: i === parts.length - 1 && li === stanza.length - 1
                    });
                });
                p.appendChild(ln);
            });
            text.appendChild(p);
        });
        body.scrollTop = 0;
        userScrolled = false;
    }

    function openLetter() {
        hasOpened = true;
        stopRain(true);
        stopAutoCycle();
        clearTimeout(openTimer);
        buildLetter();
        letter.hidden = false;
        requestAnimationFrame(function () {
            requestAnimationFrame(function () { letter.classList.add('on'); });
        });
        skip.textContent = 'Hiện toàn bộ';
        writing = true;
        openTimer = setTimeout(writeTitle, 900);
        closeBtn.focus({ preventScroll: true });
    }

    function writeTitle() {
        var full = Array.from(nfc(CONFIG.letterTitle)), i = 0; // Array.from để không cắt đôi emoji
        clearInterval(titleTimer);
        titleTimer = setInterval(function () {
            i++;
            title.textContent = full.slice(0, i).join('');
            if (i >= full.length) {
                clearInterval(titleTimer);
                writeTimer = setTimeout(writeWords, 500);
            }
        }, 75);
    }

    // hiện từng chữ một, chậm hơn ở dấu câu và cuối đoạn
    function writeWords() {
        step = 0;
        (function next() {
            if (!writing) return;
            if (step >= seq.length) { finishWriting(); return; }
            var w = seq[step];
            w.el.classList.add('on');
            keepInView(w.el);
            step++;
            var d = 120;
            if (/[,;:]$/.test(w.word)) d = 200;
            if (w.lineEnd) d = 420;
            if (w.stanzaEnd) d = 900;
            writeTimer = setTimeout(next, d);
        })();
    }

    function keepInView(el) {
        if (userScrolled) return;
        var br = body.getBoundingClientRect(), er = el.getBoundingClientRect();
        if (er.bottom > br.bottom - 30) { body.scrollTop += er.bottom - br.bottom + 110; }
    }
    ['wheel', 'touchmove'].forEach(function (ev) {
        body.addEventListener(ev, function () { userScrolled = true; }, { passive: true });
    });

    function finishWriting() {
        writing = false;
        clearTimeout(writeTimer);
        clearInterval(titleTimer);
        title.textContent = nfc(CONFIG.letterTitle);
        seq.forEach(function (w) { w.el.classList.add('on'); });
        sign.classList.add('on');
        skip.textContent = 'Đóng';
        if (!userScrolled) { setTimeout(function () { body.scrollTop = body.scrollHeight; }, 60); }
    }

    skip.addEventListener('click', function () {
        if (writing) { clearTimeout(openTimer); finishWriting(); } else { closeLetter(); }
    });

    function closeLetter() {
        writing = false;
        clearTimeout(openTimer);
        clearTimeout(writeTimer);
        clearInterval(titleTimer);
        letter.classList.remove('on');
        setTimeout(function () {
            letter.hidden = true;
            cta.querySelector('span').textContent = 'Đọc lại lời khen';
            cta.classList.remove('wait');
        }, 500);
        cta.focus({ preventScroll: true });
    }
    closeBtn.addEventListener('click', closeLetter);
    letter.addEventListener('click', function (e) { if (e.target === letter) closeLetter(); });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !letter.hidden) closeLetter();
    });

    /* ------------------------------------------------------------------
       6. NHẠC NỀN
       ------------------------------------------------------------------ */
    var audio = new Audio(CONFIG.music);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = CONFIG.musicVolume;
    var musicBtn = $('#music'), wantMusic = false;

    function musicUI() {
        var on = !audio.paused;
        musicBtn.classList.toggle('playing', on);
        musicBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    audio.addEventListener('play', musicUI);
    audio.addEventListener('pause', musicUI);
    function startMusic() {
        wantMusic = true;
        var p = audio.play();
        if (p && p.catch) p.catch(function () { musicUI(); });
    }
    musicBtn.addEventListener('click', function () {
        if (audio.paused) { startMusic(); } else { wantMusic = false; audio.pause(); }
    });
    // khoá màn hình / chuyển tab thì tạm dừng, quay lại thì phát tiếp
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) { audio.pause(); }
        else if (wantMusic) { audio.play().catch(function () {}); }
    });

    /* ------------------------------------------------------------------
       7. BỤI VÀNG BAY LÊN (canvas)
       ------------------------------------------------------------------ */
    var dustStarted = false;
    function startDust() {
        if (dustStarted) return;
        dustStarted = true;
        var cv = $('#dust'), ctx = cv.getContext('2d');
        var w = 0, h = 0, dpr = 1, parts = [];
        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth; h = window.innerHeight;
            cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        function make(initial) {
            return {
                x: Math.random() * w,
                y: initial ? Math.random() * h : h + 10,
                r: .6 + Math.random() * 1.7,
                vy: .12 + Math.random() * .38,
                sway: Math.random() * 40 + 10,
                ph: Math.random() * 6.28,
                sp: .4 + Math.random() * .9
            };
        }
        resize();
        var N = w < 600 ? 34 : 64;
        for (var i = 0; i < N; i++) parts.push(make(true));
        window.addEventListener('resize', resize);

        function draw(t) {
            ctx.clearRect(0, 0, w, h);
            for (var k = 0; k < parts.length; k++) {
                var p = parts[k];
                if (!reduce) p.y -= p.vy;
                if (p.y < -10) parts[k] = p = make(false);
                var x = p.x + Math.sin(t / 1000 * p.sp + p.ph) * p.sway;
                var a = .25 + .6 * (.5 + .5 * Math.sin(t / 1000 * p.sp * 2 + p.ph));
                ctx.globalAlpha = a * .18;
                ctx.fillStyle = '#f7e3ad';
                ctx.beginPath(); ctx.arc(x, p.y, p.r * 3.2, 0, 6.283); ctx.fill();
                ctx.globalAlpha = a;
                ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.283); ctx.fill();
            }
            if (!reduce) requestAnimationFrame(draw);
        }
        requestAnimationFrame(draw);
    }

    /* ------------------------------------------------------------------
       8. TIA SÁNG KHI CHẠM / DI CHUỘT
       ------------------------------------------------------------------ */
    function burst(x, y, n, spread) {
        for (var i = 0; i < n; i++) {
            var s = document.createElement('span');
            s.className = 'tapspark';
            s.textContent = Math.random() < .65 ? '✦' : '✧';
            s.style.fontSize = (9 + Math.random() * 12) + 'px';
            document.body.appendChild(s);
            var ang = Math.random() * 6.283, d = spread * (.4 + Math.random() * .6);
            var dx = Math.cos(ang) * d, dy = Math.sin(ang) * d - 10, rot = (Math.random() - .5) * 160;
            var a = s.animate([
                { transform: 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%) scale(.3) rotate(0deg)', opacity: 1 },
                { transform: 'translate3d(' + (x + dx) + 'px,' + (y + dy) + 'px,0) translate(-50%,-50%) scale(1) rotate(' + rot + 'deg)', opacity: 0 }
            ], { duration: 650 + Math.random() * 450, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' });
            a.onfinish = (function (el) { return function () { el.remove(); }; })(s);
        }
    }
    document.addEventListener('pointerdown', function (e) { burst(e.clientX, e.clientY, 9, 70); });
    var lastMove = 0;
    document.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var t = performance.now();
        if (t - lastMove < 70) return;
        lastMove = t;
        burst(e.clientX, e.clientY, 1, 26);
    });

    /* ------------------------------------------------------------------ */
    runLoading();
})();
