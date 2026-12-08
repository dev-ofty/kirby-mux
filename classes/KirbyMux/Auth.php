<?php
namespace KirbyMux;
use MuxPhp;
use GuzzleHttp;

class Auth
{
    public static function assetsApi() {
        // Guard clause: Check if credentials are available
        if (!Env::hasCredentials()) {
            return null;
        }

        try {
            // Authentication setup
            $config = MuxPhp\Configuration::getDefaultConfiguration()
                ->setUsername($_ENV['MUX_TOKEN_ID'])
                ->setPassword($_ENV['MUX_TOKEN_SECRET']);

            // API client initialization, with timeouts so a slow Mux API
            // cannot stall Panel or frontend requests indefinitely
            $assetsApi = new MuxPhp\Api\AssetsApi(
                new GuzzleHttp\Client([
                    'connect_timeout' => self::seconds('connectTimeout', 5),
                    'timeout'         => self::seconds('timeout', 10),
                ]),
                $config
            );

            return $assetsApi;
        } catch (\Exception $e) {
            // Return null if authentication fails
            return null;
        }
    }

    /**
     * Reads a timeout option in seconds; falls back to the default
     * when the option is missing, non-numeric or not positive.
     */
    public static function seconds(string $key, float $default): float {
        $value = function_exists('option') ? option('robinscholz.kirby-mux.' . $key) : null;

        if (!is_numeric($value) || (float)$value <= 0) {
            return $default;
        }

        return (float)$value;
    }
}
