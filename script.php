<?php
include("lbapi.php");

$params = explode(",", $argv[1]);

$username = trim($params[0]);
$password = trim($params[1]);


$url = 'https://flow-editions.learnybox.com/api';
$api_key = getenv('LEARNYBOX_API_KEY');

$error = null;

$lbApi = new LBApi($url, $api_key);

//echo($username . "</br>");
  $lbApi->set('action', 'formation/membre/connect')
    ->set('email', $username)
    ->set('password', $password);

//appel
try {
$member = $lbApi->call();
	echo "true";
} catch (Exception $e) {
    //echo 'Une erreur est survenue : '.$e->getMessage();
	echo "false";
    exit();
	
	
}

?>






