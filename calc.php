<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

$input = json_decode(file_get_contents('php://input'), true);
$mode = $input['mode'] ?? '';

function gcd($a, $b) {
    return $b == 0 ? abs($a) : gcd($b, $a % $b);
}

function simplify($n, $d) {
    if ($d == 0) return 'Ошибка (деление на 0)';
    $g = gcd($n, $d);
    $n /= $g;
    $d /= $g;
    if ($d < 0) { $n = -$n; $d = -$d; }
    return $d == 1 ? (string)$n : "$n/$d";
}

$result = null;

switch ($mode) {
    case 'basic':
        $expr = $input['expr'] ?? '0';
        // Безопасное вычисление (только числа и операторы)
        if (preg_match('/^[0-9+\-*\/.() ]+$/', $expr)) {
            try {
                $result = eval("return $expr;");
                if (is_float($result)) $result = round($result, 8);
            } catch (Throwable $e) {
                $result = 'Ошибка';
            }
        } else {
            $result = 'Недопустимое выражение';
        }
        break;

    case 'fractions':
        $n1 = (int)($input['n1'] ?? 0);
        $d1 = (int)($input['d1'] ?? 1);
        $n2 = (int)($input['n2'] ?? 0);
        $d2 = (int)($input['d2'] ?? 1);
        $op = $input['op'] ?? '+';
        if ($d1 == 0 || $d2 == 0) {
            $result = 'Ошибка (деление на 0)';
            break;
        }
        switch ($op) {
            case '+':
                $rn = $n1 * $d2 + $n2 * $d1;
                $rd = $d1 * $d2;
                break;
            case '-':
                $rn = $n1 * $d2 - $n2 * $d1;
                $rd = $d1 * $d2;
                break;
            case '*':
                $rn = $n1 * $n2;
                $rd = $d1 * $d2;
                break;
            case '/':
                $rn = $n1 * $d2;
                $rd = $d1 * $n2;
                break;
            default:
                $rn = 0; $rd = 1;
        }
        $result = simplify($rn, $rd);
        break;

    case 'roots':
        $num = (float)($input['num'] ?? 0);
        $deg = (float)($input['deg'] ?? 2);
        if ($deg == 0) $result = 'Ошибка';
        else $result = round(pow($num, 1 / $deg), 8);
        break;

    case 'percent':
        $val = (float)($input['val'] ?? 0);
        $perc = (float)($input['perc'] ?? 0);
        $type = $input['type'] ?? 'of';
        switch ($type) {
            case 'of':
                $result = round($val * $perc / 100, 6);
                break;
            case 'add':
                $result = round($val * (1 + $perc / 100), 6);
                break;
            case 'sub':
                $result = round($val * (1 - $perc / 100), 6);
                break;
            case 'what':
                $result = $val != 0 ? round(($perc / $val) * 100, 4) . '%' : 'Ошибка';
                break;
        }
        break;

    case 'power':
        $base = (float)($input['base'] ?? 0);
        $exp = (float)($input['exp'] ?? 0);
        $result = round(pow($base, $exp), 8);
        break;

    default:
        $result = 'Неизвестный режим';
}

echo json_encode(['result' => $result]);