# Store release preparation

## First Google Play production submission (2026-12-20)

- Submitted all six changes in Play Console. Publishing overview showed **Changes in review** with quick checks running. Google will forward the submission for review when those checks succeed. Managed publishing is off. Approval and public availability have not been verified.
- Production full rollout of 5 (1.0.4), using the signed AAB verified below. Selected all 178 destinations including Rest of World. Open testing shares the country selection. Google showed one nonblocking deobfuscation warning. Release minification is disabled.
- Submitted Hebrew short and full descriptions and five phone screenshots. The full description explains offline directory access and warns users abroad that daily and Shabbat times are based on Israeli cities. The AI asset selector offered only the icon, feature graphic and five screenshots, which were left unlabeled as approved.
- The precise location form identified only Alpha 2 and internal 1. No justification for precise location was submitted for 5. Recheck served tracks, Data safety and App content after rollout and address outstanding location requirements before January 28, 2027.

## Offline mikveh directory — 5 (1.0.4), 2026-12-17

- Supersedes candidate 4. Signed AAB SHA-256 `f5515526c839dd31ddb7940b73d557b1e6a6404041113061d1a03f0f937a8c80`. Signed APK SHA-256 `b77a271163068191d99a0e9017d63895221bf8ab24c6b6885a6ee3ed220c3619`. Both signatures verified. All 110 web files matched both packages. Release lint reported 0 errors and 18 warnings. All 472 Angular tests passed. No Play upload.
- The directory persists a nonempty server result after a successful online load. Empty Firestore snapshots or refresh failures no longer replace the saved directory. The search screen labels saved results and refreshes on reconnect. A first installation needs an online directory load before offline search is available.
- Physical retest on Samsung SM-S731B, Android 17, updated in place. Loaded the directory online, disabled Wi-Fi and cellular data, verified no default network, force-stopped the app and cold-launched it. The directory displayed the saved-list notice and nearby results. Searching for 379 returned the Safed entry on HaNesharim 379 while Android still reported no network. Restored Wi-Fi and mobile data, confirmed an active network and cleared the query. No crash or ANR recorded.

## Android fixes — 4 (1.0.3), 2026-12-17

- Supersedes candidate 3. Signed AAB SHA-256 `d07e12cde1cc765d8c802c08597e6d0669cb0e7480abbcaeaf829ae3843b32fd`. Signed APK SHA-256 `b3b72d2fd84661fb5cbd50e360954a5815b2de3294935bfbd8c37f8412d2bd69`. All 110 production web files matched both archives. Both signatures verified. Release lint found 0 errors and 18 warnings. All 467 Angular tests passed. No Play upload.
- Shabbat end now uses a copy of the time returned by Hebcal. A regression test verifies four subscriptions without accumulating extra minutes.
- Android tries a foreground approximate fix up to three times, waiting at most 12 seconds per attempt and two seconds between attempts. Only the last attempt without a manual city can use a fix up to 15 minutes old. A label distinguishes the last known location from a current fix. Manual city selection or backgrounding stops retries. The application ignores late responses from the native plugin.

- Physical retest on Samsung SM-S731B with Android 17. The installed APK digest matched the signed build. With coarse permission already granted the app showed current location near Safed. The directory showed nearby results and Shabbat end remained 17:18 before and after three trips through the directory and back to day times. This verifies display consistency, not independent validation of the time.

- Offline cold start on the same phone with airplane mode enabled, Wi-Fi off and no default network loaded Hebrew content, the calendar and day times near Safed. The directory displayed a no-results message with an empty query, despite having previously loaded online. Review offline cache and empty-state handling.
- Physical one-minute notification test with Android notification and exact-alarm permissions granted and reminders enabled. Temporary signed instrumentation invoked the installed Capacitor notification manager on the calendar channel with a sample target of 10 Tevet 5787 (Dec 20). The app process was absent before delivery. Android delivered the alarm at 20:57:39.757 local time for a target of 20:57:39.752, posted the notification and logged an alert while offline. The temporary instrumentation package was removed. This exercises native delivery separately from the normal 09:00 calendar schedule.

- The Android click event at 20:59:10 opened the calendar on the intended 20 Dec 2026 (10 Tevet 5787), daytime selected, while offline. No calendar event was saved. No test notification or scheduled alarm remained.

- After airplane mode was disabled and Wi-Fi restored, opening the directory showed nearby results again without a manual app restart. No app crash or ANR was recorded.

## Android readiness check (2026-12-17)

- Clean reinstall of the same signed APK at 20:27. Network and fused providers already had a last location, unlike the earlier run. Android displayed the approximate permission prompt on first launch and the app identified Safed without a manual retry after approval. Uninstalling the app did not reset system location state. The original failure remains intermittent. The Android single-position call does not use the configured 6-second timeout, and the app has no automatic retry while remaining in the foreground.
- Release blocker found during retest. For Safed on the same date the device showed different Shabbat end times. Repeated subscriptions to the actual EventsService calculation for Dec 17 reproduced 17:18, 17:21, 17:24, 17:27. Each subscription mutates the shared eventTime by another three minutes. Apply the adjustment once to a copy and verify repeated subscriptions before release.
- Play Console confirmed production access, Production inactive (0/5 tasks), Alpha serving 2 (1.0.1), internal serving 1 (1.0), and no bundle 3 uploaded. Policy status showed no issues. App content still requires attention for location by January 28, 2027. Data safety currently selects precise location only. Reassess across active tracks and actual off-device data flows before submission.
- Verified the recorded bundle digest and signature. All 110 files from a fresh production web build matched the AAB. All 460 current tests passed. Live privacy and support pages matched source, and the published Firebase JSON matched the Firestore SHA-256.
- Fresh local install of signed APK 3 (1.0.2) on Samsung SM-S731B, Android 17. The system permission activity appeared at first launch. Confirmed coarse-only dialog, denial fallback, directory loading, sample calendar event persistence after force-stop, then deletion. Manual Safed selection updated times and directory order and survived restart.
- Automatic positioning failed on initial attempts despite granted coarse permission and enabled location. At first the system reported no last location. A later explicit retry and a subsequent cold app launch both automatically identified Safed. No code changes. Recheck first-use recovery when location is slow before rollout. Physical offline and notification delivery/tap tests remain open for this build.

## Google Play production access (2026-12-16)

- Play Console confirmed all three closed-test milestones, including the 14-day continuous opt-in requirement. The production-access application was submitted at 10:17 Israel time. The Dashboard confirmed that Google received it and is reviewing it. Production remains inactive; the usual decision time shown is seven days or less.
- The signed Android candidate is `3 (1.0.2)`, package `com.mikveh4u.app`, target SDK 36. It was built from fork `dev` at `7461f7590b7288fb9d35599d717b23bd6cd95ccd`, plus the release version and privacy page changes. Its AAB SHA-256 is `c50fbdf6bb21b5b007cc043e7bab0c014a7f4b37f5363eb55b3f69bd0be951bb`. Build, signature verification and release lint passed (0 errors, 18 warnings). The packaged permissions and Android 15 emulator prompt showed approximate location only. All 454 Angular tests passed.
- The Hebrew short and full descriptions and five 1080×1920 phone screenshots were saved as a Play Console draft. The images show home, calendar, mikveh search, guidance and daily times in the signed Android build. The new copy describes the current reading controls, local calendar, city selection, and external mikveh navigation.
- On the Android 15 emulator, the signed APK loaded the mikveh directory, opened the Hebrew content and calendar in airplane mode, and retained a sample event after force-stop and relaunch. This run did not include a physical-device or reminder-delivery check.
- App content still flags the existing location permission declaration, with a console deadline of January 28, 2027. Data safety currently declares precise location for the previously distributed builds. Recheck both after the new bundle replaces the older served builds. The new bundle declares coarse foreground location only.
- After the user approved the Hosting update, published the revised privacy policy in live Hosting version `124599338fee31f3`. The file manifest changed only at `/privacy.html`. The public response matched the source page, and the support and admin URLs still loaded.
- App Store work was paused at the user's request while Apple Developer enrollment is pending.

## Android approximate location preparation (2026-12-07)

- Removed `ACCESS_FINE_LOCATION`; Android now requests only `ACCESS_COARSE_LOCATION`. Kept low-accuracy position reads, manual city selection and permission-denial fallback.
- Added an app-local Capacitor 6 Geolocation subclass with both permission aliases mapped to coarse location. This also prevents the upstream pre-Android-12 position path from requesting an undeclared fine-location permission. iOS retains its `location` permission alias.
- Validation: 14 focused location/search browser tests and 2 Android plugin unit tests passed. Production web build and Android Java compilation succeeded. The merged debug manifest contains coarse location and no fine/background location. Existing build-size/CommonJS and Gradle warnings remain.
- This is source preparation only: no store upload, deployment or installed-app update. Physical-device checks of the approximate permission prompt, nearby ordering and local times remain required before release. Existing Play builds still require follow-up before the January 27, 2027 policy deadline.

## Official release preparation — embedded map removal (2026-12-03)

- User chose to keep the existing simple mikveh list and external per-mikveh navigation, removing the embedded map and its button without adding replacement controls.
- Removed the Maps key, loader, Angular Maps dependencies and map-only code from current source. Location-based search and saved-coordinate navigation are retained. Firebase configuration remains necessary for content and the mikveh directory.
- Updated the bundled privacy page for external navigation. Hosted pages and store privacy declarations have not been changed; review them against the official release before submission.
- Production web build and 13 focused search/location/menu tests passed; local browser verification confirmed live mikveh results, filtering and retained coordinate links with no embedded map or Maps script.
- No Cloud settings, key revocation, Git history rewrite, deployment, store upload or tester-app update was performed. The old key remains exposed in Git history and installed builds; schedule restriction/revocation separately after older versions are accounted for. Native device acceptance remains required before official release.

## Current preparation (2026-11-25)

- Android compile/target SDK: 36. Existing AGP 8.11.1 / Gradle 8.13 supports this API level.
- Android 15+ native content insets keep the Capacitor 6 WebView clear of system bars and cutouts. Verify keyboard, rotation, gesture navigation and three-button navigation on a device before release.
- Native launcher name: Mikveh4U; store listing title: Mikveh4U – טוהר לבנה; location permission message explains nearby mikvehs and local times in Hebrew.
- Shared Xcode `App` scheme is checked in for cloud builds.
- `codemagic.yaml` contains manually run validation workflows. It has no automatic triggers or store publishing, and contains no account secrets.
- The current Capacitor 6 dependencies are retained. Android build validation is separate from validation of iOS compatibility with Xcode 26; the first cloud build must establish the latter. A dependency migration may be needed if that build exposes incompatibilities.

### Validation record

Validated locally on 2026-11-24:

- `npm ci --dry-run --ignore-scripts --no-audit --no-fund` succeeded (dependency-resolution check; not a fresh installation).
- `npm run build` succeeded after all source changes. Existing bundle/style-size and CommonJS warnings remain.
- `npx cap sync android` succeeded.
- `:app:assembleDebug :app:bundleRelease :app:lintRelease` succeeded with the installed Java 21 / SDK 36. The first offline attempt could not resolve uncached test dependencies; rerunning online resolved them successfully.
- Android release lint: 0 errors, 21 warnings, mainly dependency versions and icon/resource checks. Report: `android/app/build/reports/lint-results-release.html`.
- APK manifest inspected with `aapt`: compile SDK 36, target SDK 36, min SDK 22; application ID still `io.ionic.app` pending final selection.
- APK and AAB both contain the final production web entrypoint, without the removed precise-location log. APK is signed for debugging; AAB has no JAR signing certificate.
- Workflow YAML, embedded shell syntax, shared scheme target and iOS plist parsed successfully.
- No Android device was connected. Native runtime checks, actual Codemagic execution and the iOS build remain unverified.

### Signed Android validation (2026-11-25)

- `scripts/build_android_release.py` completed successfully: production Angular build, Capacitor sync, signed release APK/AAB, release lint (0 errors, 18 warnings).
- Final package: `com.mikveh4u.app`, version code 1 / version name 1.0, target SDK 36 / min SDK 22. Launcher name: יומן טהרה.
- AAB signature verified with `jarsigner`; a self-signed upload certificate is expected. APK signature verified with `apksigner`.
- Artifacts: `android/app/build/outputs/bundle/release/app-release.aab` and `android/app/build/outputs/apk/release/app-release.apk`. These replace the prior unsigned/template-ID build outputs; that earlier record is historical.
- This is a build/signature check, not store approval or a native-device acceptance test. No artifact has been uploaded yet.

## Run the validation workflows

Connect this repository to Codemagic after the account is available, and choose a workflow:

1. `android-validation`: Node 22, Java 21, production Angular build, Capacitor Android sync, debug APK, unsigned release AAB and release lint report.
2. `ios-validation`: Xcode 26.0, production Angular build, Capacitor iOS sync (including CocoaPods), unsigned simulator build and zipped `.app` artifact, followed by an unsigned device archive. This does not need Apple signing credentials, cannot be installed on a physical iPhone, and is not an App Store upload.
3. `ios-distribution`: manually run signed App Store archive/IPA export, requiring matching distribution signing assets in Codemagic. Set `IOS_BUILD_NUMBER` before each new upload. This workflow does not upload or publish the app.

All workflows run `npm ci` against the committed lockfile. The validation workflows do not use upload credentials. Signed local Android builds use the script below; iOS distribution signing and store uploads still require account enrollment. Codemagic build usage may incur charges according to the selected plan.

### iOS preparation update (2026-12-03)

The user has now enrolled in Apple Developer and reports `Shai Rubin (Pending)`, with an Apple estimate of two business days. This supersedes older entries saying Apple is outside the active scope or enrollment has not started; active membership has not been verified. The user has since created a personal Codemagic account, observed as Shai Rubin in the in-app browser. No applications are connected yet; the GitHub connection wizard shows `Next: Install App`. Opening that step was blocked by automatic approval review pending explicit authorization for the GitHub integration. See [the iOS setup and acceptance checklist](ios-release-he.md).

The validation workflow now also checks an unsigned device archive and retains Xcode logs. A separate manual `ios-distribution` workflow prepares a signed IPA after signing setup, without store upload. Xcode generic versioning is enabled for `agvtool` build numbering. Local production web build and `cap copy ios` succeeded; icon dimensions/opacity, YAML/shell syntax and XML were checked. Xcode/CocoaPods, Codemagic execution, archive privacy review and device acceptance remain unverified. Browser attachment failed with “Browser attachment requires a network policy”, so account setup could not be performed through the agent's browser connection.

The in-app browser connection subsequently worked. The user chose to update **`shaiRubin770/mikveh`**, building specifically from **`dev`**, based on the latest source `dev` HEAD plus the iOS preparation. Source `origin/dev` was fetched and verified at `bf3b4d8`; the fork's `dev` was 59 commits behind with no unique commits. The user explicitly approved the GitHub App's displayed permissions for this repository only. The installation attempt reached GitHub `Confirm access`; authentication completion and the final integration state remain to be verified.

**Completed later the same day:** GitHub authentication and repository integration succeeded. Preparation commit `52c03df` was pushed as a fast-forward update to `shaiRubin770/mikveh:dev`, preserving existing commits. Codemagic app `6b114508a7ed7beb092ac7f9` ran `ios-validation` against that exact commit on Mac M2 / Xcode 26.0. [Build 1](https://codemagic.io/app/6b114508a7ed7beb092ac7f9/build/6b114557620e0c1c9d750e96) finished successfully in 3m 34s: dependency installation, production web build, Capacitor/CocoaPods sync, simulator compilation and unsigned physical-device archive all passed. The simulator ZIP (6.91 MB) and logs (168.10 KB) are available on the build page. No paid subscription was enabled; 0/500 free macOS minutes had been used before this run. This supersedes earlier unverified cloud-build status. Native runtime acceptance, distribution signing, archive privacy review and TestFlight remain outstanding. Future builds must select `dev` in the user's fork; the local `ios-fork` remote points there, while `origin` remains the upstream source.

Local Android equivalent (use your installed JDK and SDK locations):

```bash
npm ci
npm run build
npx cap sync android
cd android
./gradlew --no-daemon :app:assembleDebug :app:bundleRelease :app:lintRelease
```

Without signing environment variables, the validation AAB is unsigned. The debug APK is for testing only.

### Signed Android build

Run `scripts/build_android_release.py` with `JAVA_HOME` (Java 21) and `ANDROID_HOME` configured. It creates a local RSA upload key on first use, runs the production web build and Capacitor sync, and builds signed release APK/AAB plus release lint. The Gradle release signing configuration reads all four `MIKVEH_UPLOAD_*` environment variables together and rejects partial configuration. Cloud validation remains unsigned when none are set.

The key and its password are in ignored `.release-secrets/android-upload.p12` and `.release-secrets/android-upload.json` (directory 0700, files 0600). Back up this directory securely outside this machine; never commit or send its passwords in chat. The script reuses the key on later runs and refuses to replace an orphaned keystore. Do not upload Gradle logs with environment dumps. Store enrollment, Play App Signing, privacy/listing completion and native testing are separate from producing a signed bundle.

## Before creating the store app records

- **Current decision (2026-11-25): personal developer accounts in the developer's own verified legal identity, using `mikveh4u@gmail.com`.** The user explicitly confirmed Miri agrees to this arrangement, superseding the earlier Miri-owned personal-account plan. Store listing title: **Mikveh4U – טוהר לבנה**. This records the publishing-account plan, not an intellectual-property transfer. The user will pay the store fees and receive reimbursement from Miri; a nonprofit-named receipt is no longer required.
- Google Play personal developer account **Mikveh4u** is created in `mikveh4u@gmail.com`; Console account ID `6609445324319876576`, verified in the account home UI on 2026-11-25. The user completed signup and reports entering his own credit card. The agent did not make the payment or inspect/store card details. Account home currently disables Create app until verification is completed. Trader status is now shown as **Trader** in the account details UI; the user explicitly confirmed this classification. Outstanding: identity verification, physical Android device verification and contact phone verification (the last depends on identity approval). The first identity submission was rejected. The user supplied Google's notice requiring the document back side, an original photo rather than a photocopy, and an exact match between the entered name and the ID. Account home is back to **Verify your identity / Action required**; the retry dialog explicitly asks for a clearly visible back side and matching name. A corrected submission must be made by the user directly to Google; no ID file was copied to the repo or submitted by the agent. Android device verification is still action required; phone-number verification depends on identity approval. No store app record or bundle upload yet.
- Collect the developer's own full legal name and residential/contact details as required by the actual personal-enrollment form; do not substitute a brand name, Miri's identity, or the nonprofit's registered address. Submit identity evidence through the store's verification flow, not the repository. The confirmed client contact is **מירי דמדינא, 052-6425770**; the exact legal spelling for enrollment still needs confirmation against her identity document.
- Personal Google account enrollment requires identity/contact verification, the one-time registration fee, access verification using a physical Android device, and the new-personal-account closed testing / production-access process. The developer can prepare and run tests; the store makes the production-access decision.
- Personal Apple enrollment will use the developer's legal name as the public seller name and his own credit card. The account creation form is open with `mikveh4u@gmail.com`; the user must complete personal details, a new password and verification. No Apple Account or paid membership has been completed by the agent. The personal route does not include the nonprofit fee waiver.
- **Payment constraint:** Apple membership is for one year only, via website enrollment, with Auto-renew disabled; verify the final renewal setting after payment. Do not use the Apple Developer app subscription route. No automatic annual charge is authorized. The user also asked to avoid retaining payment details for other purchases; verify removal after purchase where supported. Google signup was completed by the user; Apple payment has not been completed by the agent.
- D-U-N-S, nonprofit documents and a domain-associated organization email are no longer part of the active personal-enrollment checklist. Public support/privacy pages for the app are still needed before release.
- **Historical organization research, retained only for reference:** the client previously confirmed **טוהר לבנה (ע״ר), 580660587**. No organization account was enrolled. Legal representation/signing authority for the nonprofit was not verified.
- Public-record research on 2026-11-24: the live [Guidestar profile](https://www.guidestar.org.il/organization/580660587) confirms registered-association status, founding year 2018, and registered address **סמ נחל בוקק 7, מעלה אדומים, 9843055**. Its [official contact tab](https://www.guidestar.org.il/organization/580660587/contact) lists **mastax00@gmail.com**, described as contact information from the latest online annual report. This is a public-record contact, not proof that the client controls that mailbox; no message was sent.
- [Israelgives](https://www.israelgives.org/amuta/580660587) lists the English label **Purity of Levana Association** for this exact registration number. Treat it as a directory label until matched to official enrollment/D&B records, not as a verified registered English legal name.
- Public searches did not establish a D-U-N-S number, an organization-owned website or a domain-associated organization email. `kfitzat-haderech.site` describes the client's accommodation/mikveh activity with the same phone number, but has not been established as the nonprofit's official website. Do not substitute it as the legal organization's site without verification.
- Guidestar's people/documents sections require CAPTCHA; no challenge was completed and no authority to sign was inferred. If the user later returns to organization enrollment, revisit the organization documents, website, domain email and optional Apple nonprofit fee waiver then.
- Dedicated Gmail `mikveh4u@gmail.com` was created and verified in the account UI on 2026-11-24 with the developer completing personal details and password entry. Google enrollment now proceeds past the two-factor requirement; recovery settings remain a separate check. Enrollment remains separate from Gmail creation. Do not put passwords, recovery codes, signing keys or API private keys into the repository.
- Android application ID / namespace and Apple bundle ID are now **`com.mikveh4u.app`**, aligned with Capacitor. Confirm availability when creating store records; no identifier has been registered remotely yet. Changing it makes a separate application and does not automatically migrate local calendar entries from installed development builds. Preserve/export any needed user data before switching.
- Create Play Console / Apple Developer memberships, verify identities, and create app records.
- Configure Play App Signing and securely back up the Android upload key. Configure Apple distribution signing and App Store Connect access in Codemagic secrets/integrations.
- Assign release version/build numbers and retain a record of uploaded versions.

## Store listing and privacy work

### Public pages and Android preparation (2026-11-25)

- Added standalone Hebrew pages in `src/public`: `privacy.html`, `support.html`, `terms.html`, and shared `legal.css`. They are copied to the app's web root by the Angular assets configuration. Published public URLs: `https://mikveh4u.web.app/privacy.html`, `https://mikveh4u.web.app/support.html`, `https://mikveh4u.web.app/terms.html`.
- Privacy describes local calendar storage, OS backup caveat, foreground location and Google Maps, Firebase content/mikveh reads, local notifications, external links and support/deletion contact. Publisher: שי רובין, support: `mikveh4u@gmail.com`.
- Source audit found Analytics screen/user tracking and Performance providers in `src/main.ts`. Removed those providers/imports from the consumer app. Do not claim the app has no network traffic: Google Maps and Firebase services remain. Store aggregate reports are a separate integration.
- Added accessible public privacy/support links to the app's side menu. Desktop and 390px mobile browser checks of legal pages and menu links passed; native link behavior still requires the device test.
- Rebuilt signed APK/AAB successfully after these changes; signatures verified; Android release lint has zero errors. Rebuilt admin and copied `www-admin/browser` into `www/browser/admin`, preserving it in the prepared Hosting output.
- Firebase CLI 15.37.0 login was completed with the user's browser authorization. Initial login as `mikveh4u@gmail.com` had no project access. The user explicitly approved connecting `rubinshai@gmail.com` with Firebase/Google Cloud scopes; login and access to the existing `mikveh-bo` project / `mikveh4u` site were verified. `firebase deploy --only hosting:mikveh4u --project mikveh-bo --non-interactive` completed successfully with 127 files. Only Hosting was deployed; no Firestore/Storage rules or published content bundle was changed. Live privacy/support pages and the admin entrypoint were checked in the browser.
- The user connected and authorized a Samsung SM-S731B over USB. Signed APK installation (`adb install -r`) succeeded; package-manager inspection confirms `com.mikveh4u.app`, version 1.0 / code 1, target SDK 36, installed 2026-11-25. No uninstall or data clear occurred. The app was not previously installed under this ID. Device runs Android 17 / API 37. The user confirmed the app opens with content and calendar, a sample event survives reopening, and calendar/content remain available after reopening in airplane mode. A scoped error-log check for the running app process returned no AndroidRuntime/Chromium/Capacitor errors. The user also enabled reminders without error. Device checks confirm granted notification/foreground-location permissions, exact-alarm appop allowed, and exact native alarms registered for the app. The user confirmed map/mikveh loading and native privacy-link opening/return. Actual reminder delivery/tap navigation is not yet verified. The user then deleted the sample event; an AlarmManager check found zero active app alarms, verifying cleanup/cancellation. No device settings were changed by the agent and no user data was cleared. Native test checklist: `docs/android-device-test-he.md`.

- Hebrew listing draft: `docs/store-listing-he.txt`. Prepare final icons, Android/iPhone screenshots and public support/privacy URLs. Confirm the owner name and contact details before finalizing them.
- Calendar events are stored in Ionic Storage on the device. Keep them out of analytics, logs sent to servers, and the statistics dashboard.
- Audit actual SDK traffic before answering store privacy forms: Firestore/Storage supply mikveh/content/media data and Google Maps renders the map. The app requests foreground location. Do not claim that the entire app has no server communication simply because calendar entries stay local.
- Android currently allows OS backup; determine how calendar data should be handled by system backups before making absolute device-only storage claims.
- Removed precise-coordinate logging from `LocationService` in both browser and native paths.
- Review the combined iOS privacy manifests of the app and plugins and any required API reasons against the actual archive. This is not verified by the simulator workflow alone.
- Complete Google's Data safety / applicable health-app declaration and Apple's privacy / age-rating questions based on the actual app and policies at submission time.

## Required native acceptance checks

- Android API 36: clean install, existing development-build update, calendar persistence, all three approaches, offline launch, content refresh, location denied/granted, exact-alarm permission, reminders after closing/reopening and notification tap navigation.
- Android system bars: portrait/landscape, gesture/three-button navigation, keyboard opening and dismissal, and device cutout.
- Physical iPhone through TestFlight: the same calendar/offline/location/reminder flows, including a cold launch from a notification and safe areas.
- Begin with internal native testing, then run the required closed test for a new personal Play account: at least 12 opted-in testers continuously for at least 14 days, followed by a production-access application. Arrange real test participation and feedback. Time/participant thresholds alone do not guarantee approval.

## Management usage dashboard

Store credentials must stay in a server-side integration, not in Angular code or a public Firestore document. Reuse the existing admin authentication and server authorization. The existing Hosting deployment is a static app; select and configure a backend/job before connecting store reports.

Start with aggregate downloads/installations by date and store, plus available ratings and quality metrics. Clearly label each metric's definition, source, last refresh, delay and any missing data. Do not display missing data as zero or present downloads as unique active users.

- Google: installation statistics are available in private Cloud Storage exports; Play Developer Reporting API mainly exposes Android vitals. These require different integrations and permissions.
- Apple: select the appropriate App Store Connect sales/analytics reports after access is available. Coverage and consent/threshold limits depend on the report.
- No store credentials or live statistics are connected yet. In-app screen/activity tracking would be separate work and must not include personal calendar data.

## Official references

- [Apple organization enrollment](https://developer.apple.com/programs/enroll/)
- [Apple nonprofit fee waiver](https://developer.apple.com/help/account/membership/fee-waivers/)
- [Google organization enrollment details](https://support.google.com/googleplay/android-developer/answer/13628312)
- [Codemagic Ionic/Capacitor workflow](https://docs.codemagic.io/yaml-quick-start/building-an-ionic-app/)
- [Android target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878)
- [AGP 8.11 compatibility](https://developer.android.com/build/releases/agp-8-11-0-release-notes)
- [Apple upload SDK requirements](https://developer.apple.com/news/upcoming-requirements/)
- [Google report exports](https://support.google.com/googleplay/android-developer/answer/6135870)
- [Google Developer Reporting API](https://developers.google.com/play/developer/reporting)

### עדכון ממשק מידע — 25.11.2026

הקישורים הקבועים לפרטיות ותמיכה הוסרו מתפריט הצד. במסך הבית (`odot` / אודות) בלבד מופיע אייקון מידע עדין, הפותח תפריט לפרטיות, תמיכה ותנאי שימוש. האייקון בגודל 21px עם שטח לחיצה של 44px ותווית נגישה. נבדקו תצוגת 390×844, פתיחת התפריט וקישור הפרטיות, והיעדר האייקון בנושא אחר. בניית production ו־Android release/lint עברו; APK חתום עודכן בטלפון ב־install -r בהצלחה, ללא מחיקת נתונים. אין שינוי בלוגיקת היומן או ההתראות.

הגרסה פורסמה בהצלחה ב־Firebase Hosting (127 קבצים, כולל בניית מערכת הניהול), ואייקון המידע והתפריט אומתו גם באתר החי.

### שם שיווקי — 25.11.2026

המשתמש בחר בשם „טוהר לבנה”. שם התצוגה באנדרואיד וב־iOS, כותרת האתר, כותרות דפי המידע וטיוטת הרישום לחנויות עודכנו. המזהה `com.mikveh4u.app` וכתובת התמיכה `mikveh4u@gmail.com` נשארו כפי שהם.

### החלטת מיתוג מעודכנת — 25.11.2026

ההחלטה האחרונה מחליפה את שם התצוגה הקודם: ליד האייקון באנדרואיד וב־iOS יופיע `Mikveh4U`; שם הרישום לחנויות יהיה `Mikveh4U – טוהר לבנה`. כותרת האתר ודפי המידע הותאמו. אין עדיין רשומת אפליקציה בחנויות, ולכן שם החנויות עודכן בטיוטה לפרסום. מזהה החבילה וכתובת המייל נשארו ללא שינוי.

### Google Play — 28.11.2026

אימות החשבון הושלם לפי המשתמש, ו־Play Console מאפשר ליצור אפליקציה. טופס יצירה הוכן בשם `Mikveh4U – טוהר לבנה`, עברית (`iw-IL`), App וחינמית. המזהה `com.mikveh4u.app` נבדק ב־Console והוצג כפנוי. הרשומה טרם נוצרה: נדרש אישור בזמן הפעולה לתנאי החתימה והצהרת היצוא. קובץ AAB קיים, חתימתו אומתה; SHA-256: `8af030eb70f902c707b9e1d761f35f2bfc2354bcf4df5778c1237d6c0b4ef468`. אפל הוצאה מהיקף הצ׳אט לבקשת המשתמש.

לאחר אישור מפורש בזמן הפעולה, שלוש ההצהרות אושרו והרשומה נוצרה בהצלחה. Google app ID: `4975439612921635978`. לוח האפליקציה מציג במפורש דרישת 12 בודקים למשך 14 ימים וגישה לייצור נעולה. נפתחה יצירת גרסה במסלול בדיקה פנימית.

### גרסת Google Play ראשונה — פורסמה לבדיקה פנימית

בתאריך 28.11.2026 פורסמה גרסה `1 (1.0)` למסלול הפנימי `4701181571000032993`, ומוצג `Available to internal testers` / `Not reviewed`. המסלול עדיין `Inactive` מפני שלא הוגדרו בודקים. קישור ההצטרפות המוצג (טרם פעיל): `https://play.google.com/apps/internaltest/4701181571000032993`.

ההעלאה הראשונית נדחתה מפני ש־Play automatic protection דורש minSdk 24. עודכן `android/variables.gradle` מ־22 ל־24 ונבנתה גרסה חתומה מחדש, כולל lint. הגרסה המתוקנת התקבלה: API 24+, target 36, שם מותקן `Mikveh4U`. SHA-256 של AAB שהתקבל: `b589ff2a9783be6d0a5228929876701e9f198710dcbfd33fd2776d528dea51a5`. לא הותקנה במכשיר: אין חיבור ADB.

נשמרו קישור הפרטיות, גישה ללא התחברות והצהרה שאינה ממשלתית. תיאור קצר ומלא נשמרו כטיוטת רישום בעברית; הנכסים הגרפיים טרם הועלו. הצהרת פרסומות ממתינה לבירור האם הבאנרים מציגים עסקים חיצוניים. צירוף `mikveh4u@gmail.com` לבדיקה ממתין לאישור המשתמש לאחר חסימת auto-review, ללא רשימת בודקים שנוצרה. הועלתה למשתמש גם שאלת ארגון 12 בודקים לבדיקה הסגורה.

### השלמת דף החנות והצהרות — 28.11.2026

- המשתמש הבהיר שפרסומות הן אפשרות עתידית בלבד. נשמרו Ads: No ו־Advertising ID: No; ב־APK אין הרשאת AD_ID.
- נשמרו הצהרת Health בקטגוריית Period tracking (לפי תפקוד היומן, בלי שינוי ההגדרה השיווקית/ההלכתית), Trader עם תנאי השימוש הציבוריים, וקטגוריית Lifestyle.
- פרטי הקשר הציבוריים נשמרו: `mikveh4u@gmail.com`, אתר התמיכה `https://mikveh4u.web.app/support.html`. לא נוסף מספר טלפון.
- דף החנות בעברית כולל כעת אייקון 512×512, תמונת כותרת 1024×500 ושלושה צילומי מסך 432×768. הסטטוס שנצפה לאחר השמירה: Ready to send for review. הנכסים שמורים ב־`docs/google-play-assets/`. האייקון הוא העתק של הנכס הקיים; תמונת הכותרת הורכבה ב־HTML/CSS מנכסי המותג, וצילומי המסך נלקחו מממשק האפליקציה הציבורי המשותף לגרסת Android (בית, הלכות וזמנים), ללא מידע אישי. לא נעשה שימוש ביצירת תמונות גנרטיבית.
- Data safety הושלם עד Preview ונשמר כטיוטה: מיקום מדויק נאסף/משותף עם Google Maps לצורך תפקוד, אופציונלי, אינו מוגדר כעיבוד זמני בלבד, מוצפן בתעבורה; אין יצירת חשבון/כניסה באפליקציה. אירועי היומן המקומיים לא הוצהרו כמידע שנשלח לשרת. טופס Google חוסם Save סופי עד להשלמת קהל היעד. לפני הגשה סופית יש להשלים בדיקת סוגי המידע הטכניים של Maps JavaScript (אין להעתיק אוטומטית את גילוי הנתונים של Maps SDK for Android, שאינו בשימוש). ניסיון להוסיף גם מיקום מקורב נחסם ב־auto-review כי טרם הוכח בנפרד; בטיוטה נבחר רק מיקום מדויק המאומת בקוד. ראו [תנאי Maps, סעיף 4.4](https://cloud.google.com/maps-platform/terms) ביחס למיקום, IP ושימוש לשיפור השירותים.
- לוח Google מציג כעת **9 מתוך 12** משימות הגדרת האפליקציה כשלמות. נותרו Content rating, Target audience ו־Data safety. בדיקה סגורה נעולה עד סיום ההגדרה; בייצור עדיין 0 בודקים שהצטרפו.
- ממתינים לתשובת המשתמש לאישור תנאי IARC ושימוש בכתובת הייעודית לצורך דירוג התוכן, ולהחלטה אם קהל היעד 18+ בלבד או כולל 16–17. בחירת גיל ללא תשובה מפורשת נחסמה ב־auto-review. לא התקבלו עדיין כתובות בודקים, ולא נוספה כתובת לבדיקה ללא אישור.
- אפל נשארת מחוץ להיקף הצ׳אט. האפליקציה אינה זמינה עדיין לציבור; גרסה פנימית קיימת, אך אין להתחיל לספור את 14 ימי הבדיקה הסגורה לפני הפעלת המסלול והצטרפות 12 בודקים.

### הגשה לבדיקה סגורה — 28.11.2026

המשתמש אישר קהל יעד **18 ומעלה בלבד**, וכן קבלת תנאי IARC הנדרשים. קהל היעד נשמר; הוזנה כתובת `mikveh4u@gmail.com` לצורך דירוג התוכן ואושרו תנאי IARC. השאלון הושלם לפי התוכן הארוז והמקוון: אזכורי יחסי אישות בטקסט ללא תיאור המעשה, אזכור מועט ליין במסגרת דיני ההרחקות, ללא תמונות מיניות, אלימות, הימורים, תוכן משתמשות או שיתוף מיקום עם משתמשות אחרות. סקירת כל האזכורים הרלוונטיים ב־topics.json והגדרת Google ל־References to Sex without Detail אפשרו לפתור חסימת auto-review ראשונית. אזכורי תרופה אגבית בדוגמאות לא סווגו כתוכן Medical Drugs אחרי שבדיקת האישור חסמה סיווג לא מבוסס. דירוג התוכן נשמר בהצלחה. גיל קהל היעד 18+ הוא החלטה נפרדת מדירוגי IARC שהופקו (למשל ESRB Everyone 10+, PEGI 3).

הצהרת Data safety נשמרה סופית אחרי השלמת קהל היעד. כל 12 משימות הגדרת האפליקציה הושלמו, והקמת המסלול הסגור נפתחה.

מסלול **Closed testing – Alpha**, מזהה `4700922813615872937`: נבחרה ישראל, צורפה מספריית Google החבילה הקיימת **1 (1.0)** (API24+, target36), ונשמרו הערות גרסה בעברית. בבדיקת הגרסה הופיעו שתי אזהרות בלבד: אין עדיין רשימת בודקים, ואין קובץ deobfuscation (הבנייה אינה משתמשת ב־minify). הגרסה נשמרה לקראת הגשה.

**13 שינויים נשלחו לבדיקה בהצלחה** דרך Publishing overview, כולל גרסת Alpha, דף החנות והצהרות התוכן/פרטיות. המצב המאומת: **Changes in review / Running quick checks for commonly found issues**, עם עד 14 דקות לבדיקות המקדימות בעת הצפייה. לאחר שהן יסתיימו בהצלחה ההגשה תעבור לבדיקת Google. Managed publishing off; אישור צפוי להפיץ למסלול הסגור בלבד, ולא לייצור. אין בודקים מוגדרים עדיין, כך שהגרסה אינה זמינה למשתמשות ואין ספירת 14 ימים פעילה. נדרשות כתובות הבודקים כדי להפעיל השתתפות אמיתית של לפחות 12 בודקים ברצף 14 ימים, ולאחר מכן בקשת גישה לייצור.


### Closed testing update — 2026-12-02

- User authorized uploading the tester fixes to the existing Google Play closed test.
- Before submission, Console confirmed Alpha was Active with release `1 (1.0)` and the Dashboard marked the minimum 12 opted-in testers requirement complete. The continuous 14-day requirement remains pending. No track, country or tester configuration was changed.
- Android version increased to `2 (1.0.1)`, retaining `com.mikveh4u.app`, min SDK 24, target SDK 36 and the existing upload signing key.
- Production web build, Capacitor Android sync, signed APK/AAB and release lint succeeded. Lint: 0 errors, 18 warnings. APK signature verified; AAB JAR signature verified (self-signed upload certificate warning expected). Packaged production JavaScript matches the built web output. The 16 focused navigation, topic, location and search tests passed before this release build. No new native-device runtime test was performed for this update.
- Uploaded AAB SHA-256: `4311859e99101fb6579f9f613071e6c8fcd41e5cc4c313be2572fa81d4206c60`. Console accepted the bundle, confirmed unchanged supported-device counts and showed one non-blocking deobfuscation-file warning; minification is disabled.
- Submitted exactly one change for review: `Closed testing - Alpha`, release `2 (1.0.1)`, full rollout. Track ID remains `4700922813615872937`. Hebrew release notes describe navigation/scrolling fixes, selected-topic indication, mikveh search/location and reading/accessibility improvements.
- Verified final Console status: **Changes in review**, **Running quick checks for commonly found issues** (up to 14 minutes shown). After successful checks the release proceeds to Google review. **Managed publishing off**; approval should publish to this existing closed track. This is submission confirmation, not confirmation of approval or availability to testers.
