# مفتاح توقيع تطبيق أندرويد (Muse)

التطبيق `com.museedu.app` (Trusted Web Activity) بيتوقّع بمفتاح ثابت لازم يفضل هو هو في كل نسخة.

## مكان المفتاح

- الملف الأصلي: `muse-release.jks` (مش موجود في الريبو، ولا المفروض يتضاف).
- محفوظ كـ secret في GitHub: `KEYSTORE_B64` (الملف مشفّر base64)، ومعاه `KEYSTORE_PASS` و`KEY_PASS`.
- الـ alias: `muse`.
- البصمة (SHA-256) اللي لازم تتطابق مع `.well-known/assetlinks.json`:

```
9B:68:B5:E4:61:91:5E:AC:90:23:76:54:79:8D:2F:80:34:AA:D6:2A:EB:4E:F9:4D:E7:21:5C:72:C1:38:A2:5E
```

## قواعد لازم تتنفذ

1. أي نسخة جديدة تتوقّع بنفس المفتاح. لو المفتاح اتغير، أندرويد مش هيثبّت التحديث فوق النسخة القديمة، والطلبة هيضطروا يمسحوا التطبيق ويثبتوه من جديد.
2. `appVersionCode` في `twa/twa-manifest.json` لازم يزيد في كل نسخة تنشرها (2، 3، 4…)، وإلا التحديث مش هيتثبت.
3. لو الـ secret ضاع، مفيش استرجاع من الريبو. لازم تتحفظ نسخة من `muse-release.jks` والكلمة السرية في مكان آمن برّه GitHub (مثلاً كلمة سرية عند أحمد أو نسخة مشفرة محفوظة عنده).
4. الـ workflow `.github/workflows/apk.yml` بيقرا المفتاح من الـ secrets، وبيتحقق من البصمة قبل النشر، وبيرفع `muse.apk` في جذر الموقع.

## إصدار نسخة جديدة

1. زوّد `appVersionCode` و`appVersionName` في `twa/twa-manifest.json`.
2. شغّل workflow «Build TWA APK» من تبويب Actions.
3. الـ workflow بيبني ويوقّع ويتحقق من البصمة ويرفع `muse.apk` على `muse-edu.github.io/muse.apk`.
