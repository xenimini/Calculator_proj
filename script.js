let currentMode = 'basic';
let expression = '';
let theme = localStorage.getItem('theme') || 'light';

document.documentElement.setAttribute('data-theme', theme);

const display = document.getElementById('display');
const content = document.getElementById('content');
const menu = document.getElementById('menu');
const menuBtn = document.getElementById('menuBtn');
const themeToggle = document.getElementById('themeToggle');

menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.classList.toggle('show');
});

document.addEventListener('click', () => menu.classList.remove('show'));

document.querySelectorAll('[data-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
        currentMode = btn.dataset.mode;
        document.querySelectorAll('[data-mode]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        menu.classList.remove('show');
        loadMode();
    });
});

themeToggle.addEventListener('click', () => {
    theme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    menu.classList.remove('show');
});

function loadMode() {
    expression = '';
    display.textContent = '0';
    content.innerHTML = '';

    if (currentMode === 'basic') renderBasic();
    else if (currentMode === 'fractions') renderFractions();
    else if (currentMode === 'roots') renderRoots();
    else if (currentMode === 'percent') renderPercent();
    else if (currentMode === 'power') renderPower();
}

function renderBasic() {
    content.innerHTML = `
        <div class="mode-title">Обычный</div>
        <div class="btn-grid">
            <button class="calc-btn" data-val="C">C</button>
            <button class="calc-btn" data-val="±">±</button>
            <button class="calc-btn" data-val="%">%</button>
            <button class="calc-btn op" data-val="/">÷</button>
            <button class="calc-btn" data-val="7">7</button>
            <button class="calc-btn" data-val="8">8</button>
            <button class="calc-btn" data-val="9">9</button>
            <button class="calc-btn op" data-val="*">×</button>
            <button class="calc-btn" data-val="4">4</button>
            <button class="calc-btn" data-val="5">5</button>
            <button class="calc-btn" data-val="6">6</button>
            <button class="calc-btn op" data-val="-">−</button>
            <button class="calc-btn" data-val="1">1</button>
            <button class="calc-btn" data-val="2">2</button>
            <button class="calc-btn" data-val="3">3</button>
            <button class="calc-btn op" data-val="+">+</button>
            <button class="calc-btn" data-val="0">0</button>
            <button class="calc-btn" data-val=".">.</button>
            <button class="calc-btn eq" data-val="=">=</button>
        </div>
    `;
    attachBasicEvents();
}

function attachBasicEvents() {
    content.querySelectorAll('.calc-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const val = btn.dataset.val;
            if (val === 'C') {
                expression = '';
                display.textContent = '0';
            } else if (val === '=') {
                calculateBasic();
            } else if (val === '±') {
                expression = expression.startsWith('-') ? expression.slice(1) : '-' + expression;
                display.textContent = expression || '0';
            } else if (val === '%') {
                expression = String(parseFloat(expression) / 100);
                display.textContent = expression;
            } else {
                expression += val;
                display.textContent = expression;
            }
        });
    });
}

async function calculateBasic() {
    try {
        const res = await fetch('calc.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mode: 'basic', expr: expression })
        });
        const data = await res.json();
        display.textContent = data.result ?? 'Ошибка';
        expression = String(data.result);
    } catch {
        display.textContent = 'Ошибка';
    }
}

function renderFractions() {
    content.innerHTML = `
        <div class="mode-title">Дроби</div>
        <div class="input-row">
            <input id="f1n" placeholder="Числитель 1" type="number">
            <input id="f1d" placeholder="Знаменатель 1" type="number">
        </div>
        <div class="input-row">
            <input id="f2n" placeholder="Числитель 2" type="number">
            <input id="f2d" placeholder="Знаменатель 2" type="number">
        </div>
        <div class="btn-grid" style="grid-template-columns: repeat(4,1fr);">
            <button class="calc-btn op" data-op="+">+</button>
            <button class="calc-btn op" data-op="-">−</button>
            <button class="calc-btn op" data-op="*">×</button>
            <button class="calc-btn op" data-op="/">÷</button>
        </div>
    `;
    content.querySelectorAll('[data-op]').forEach(btn => {
        btn.addEventListener('click', () => calcFraction(btn.dataset.op));
    });
}

async function calcFraction(op) {
    const n1 = document.getElementById('f1n').value;
    const d1 = document.getElementById('f1d').value;
    const n2 = document.getElementById('f2n').value;
    const d2 = document.getElementById('f2d').value;
    const res = await fetch('calc.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'fractions', n1, d1, n2, d2, op })
    });
    const data = await res.json();
    display.textContent = data.result ?? 'Ошибка';
}

function renderRoots() {
    content.innerHTML = `
        <div class="mode-title">Корни</div>
        <div class="input-row">
            <input id="rootNum" placeholder="Число" type="number">
            <input id="rootDeg" placeholder="Степень корня (2=√)" type="number" value="2">
        </div>
        <button class="calc-btn eq" style="width:100%;" id="rootCalc">Вычислить</button>
    `;
    document.getElementById('rootCalc').addEventListener('click', calcRoot);
}

async function calcRoot() {
    const num = document.getElementById('rootNum').value;
    const deg = document.getElementById('rootDeg').value || 2;
    const res = await fetch('calc.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'roots', num, deg })
    });
    const data = await res.json();
    display.textContent = data.result ?? 'Ошибка';
}

function renderPercent() {
    content.innerHTML = `
        <div class="mode-title">Проценты</div>
        <div class="input-row">
            <input id="percVal" placeholder="Число" type="number">
            <input id="perc" placeholder="Процент" type="number">
        </div>
        <div class="btn-grid" style="grid-template-columns:1fr 1fr;">
            <button class="calc-btn" id="percOf">% от числа</button>
            <button class="calc-btn" id="percAdd">Прибавить %</button>
            <button class="calc-btn" id="percSub">Вычесть %</button>
            <button class="calc-btn" id="percWhat">Сколько % составляет</button>
        </div>
    `;
    document.getElementById('percOf').onclick = () => calcPercent('of');
    document.getElementById('percAdd').onclick = () => calcPercent('add');
    document.getElementById('percSub').onclick = () => calcPercent('sub');
    document.getElementById('percWhat').onclick = () => calcPercent('what');
}

async function calcPercent(type) {
    const val = document.getElementById('percVal').value;
    const perc = document.getElementById('perc').value;
    const res = await fetch('calc.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'percent', val, perc, type })
    });
    const data = await res.json();
    display.textContent = data.result ?? 'Ошибка';
}

function renderPower() {
    content.innerHTML = `
        <div class="mode-title">Степени</div>
        <div class="input-row">
            <input id="base" placeholder="Основание" type="number">
            <input id="exp" placeholder="Показатель" type="number">
        </div>
        <button class="calc-btn eq" style="width:100%;" id="powerCalc">Вычислить</button>
    `;
    document.getElementById('powerCalc').addEventListener('click', calcPower);
}

async function calcPower() {
    const base = document.getElementById('base').value;
    const exp = document.getElementById('exp').value;
    const res = await fetch('calc.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'power', base, exp })
    });
    const data = await res.json();
    display.textContent = data.result ?? 'Ошибка';
}

// Инициализация
loadMode();
document.querySelector('[data-mode="basic"]').classList.add('active');