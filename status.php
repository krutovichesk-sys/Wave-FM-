<?php
// Прокси для списка треков Wave FM: кладите рядом с wave-fm-live.html (переименуйте в index.html)
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');
$u = 'https://myradio24.com/users/wavefm/status.json';
$ctx = stream_context_create(['http' => ['timeout' => 6]]);
$r = @file_get_contents($u, false, $ctx);
echo $r ? $r : '{}';
