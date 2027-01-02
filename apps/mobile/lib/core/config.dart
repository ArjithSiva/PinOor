/// Compile-time configuration for PinOor mobile.
/// Override via: `--dart-define=API_BASE_URL=https://pin-oor.vercel.app`
class AppConfig {
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://pin-oor.vercel.app',
  );

  static const String userAgent = 'PinOorMobile/1.0';
  static const int maxUploadBytes = 2 * 1024 * 1024; // 2 MB server cap
  static const int targetCompressedBytes = 1500 * 1024; // 1.5 MB client target
  static const int maxImageDimension = 1600;
  static const String osmTileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
}
