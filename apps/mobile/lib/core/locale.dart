enum AppLocale { en, ta }

String tr(AppLocale locale, String en, String ta) =>
    locale == AppLocale.ta ? ta : en;
