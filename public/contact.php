<?php
declare(strict_types=1);

/**
 * Inquiry mailer for the static FormiqLab site.
 * Hostinger runs this with PHP mail(). The local preview does not.
 */

$locale = (($_POST['locale'] ?? '') === 'de') ? 'de' : 'en';
$target = $locale === 'de' ? '/de/kontakt/' : '/contact/';

function back(string $target, string $flag): void
{
    header('Location: ' . $target . '?sent=' . $flag, true, 303);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: ' . $target, true, 303);
    exit;
}

if (trim((string) ($_POST['website'] ?? '')) !== '') {
    back($target, '1');
}

$name = trim((string) ($_POST['name'] ?? ''));
$email = trim((string) ($_POST['email'] ?? ''));
$need = trim((string) ($_POST['need'] ?? ''));
$quantity = trim((string) ($_POST['quantity'] ?? ''));
$message = trim((string) ($_POST['message'] ?? ''));
$privacy = (string) ($_POST['privacy'] ?? '');

$tooLong = strlen($name) > 200
    || strlen($email) > 200
    || strlen($need) > 500
    || strlen($quantity) > 100
    || strlen($message) > 5000;

if (
    $privacy !== '1'
    || $name === ''
    || $need === ''
    || $quantity === ''
    || $message === ''
    || $tooLong
    || !filter_var($email, FILTER_VALIDATE_EMAIL)
    || preg_match('/[\r\n\0]/', $name . $email) === 1
) {
    back($target, '0');
}

$clean = static function (string $value): string {
    return str_replace(["\r", "\n", "\0"], ' ', $value);
};

$body = "Name: " . $clean($name) . "\n"
    . "Email: " . $email . "\n"
    . "Need: " . $clean($need) . "\n"
    . "Quantity: " . $clean($quantity) . "\n\n"
    . $message . "\n";

$subject = $locale === 'de'
    ? 'Anfrage über formiqlab.com'
    : 'Inquiry from formiqlab.com';

$headers = implode("\r\n", [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'From: FormiqLab <website@formiqlab.com>',
    'Reply-To: ' . $email,
]);

$sent = mail('info@formiqlab.com', '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers);
back($target, $sent ? '1' : '0');
