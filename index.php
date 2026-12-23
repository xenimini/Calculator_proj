<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Кристальный калькулятор</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="app">
        <header class="glass header">
            <h1>Калькулятор</h1>
            <button class="menu-btn" id="menuBtn" aria-label="Меню">⋮</button>
            <div class="menu" id="menu">
                <div class="menu-section">
                    <p>Режим</p>
                    <button data-mode="basic">Обычный</button>
                    <button data-mode="fractions">Дроби</button>
                    <button data-mode="roots">Корни</button>
                    <button data-mode="percent">Проценты</button>
                    <button data-mode="power">Степени</button>
                </div>
                <div class="menu-section">
                    <p>Тема</p>
                    <button id="themeToggle">Светлая / Тёмная</button>
                </div>
            </div>
        </header>

        <main class="glass main">
            <div id="display" class="display">0</div>
            <div id="content" class="content">
                <!-- Динамически подставляется режим -->
            </div>
        </main>
    </div>

    <script src="script.js"></script>
</body>
</html>