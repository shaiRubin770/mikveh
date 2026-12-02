#!/usr/bin/env python3
"""Build a signed Android bundle using an ignored, local upload key.

Back up .release-secrets separately. Never commit it or share its passwords.
Requires npm dependencies, Java 21 and Android SDK 36 to be installed.
"""
import json
import os
from pathlib import Path
import secrets
import shutil
import subprocess

ROOT = Path(__file__).resolve().parent.parent
PRIVATE = ROOT / '.release-secrets'
CONFIG = PRIVATE / 'android-upload.json'
KEYSTORE = PRIVATE / 'android-upload.p12'


def run(args, *, cwd=ROOT, env=None, **kwargs):
    subprocess.run(args, cwd=cwd, env=env, check=True, **kwargs)


def main():
    os.umask(0o077)
    java_home = os.environ.get('JAVA_HOME')
    keytool = str(Path(java_home) / 'bin/keytool') if java_home else shutil.which('keytool')
    if not keytool:
        raise SystemExit('Set JAVA_HOME to a Java 21 installation.')
    PRIVATE.mkdir(mode=0o700, exist_ok=True)
    PRIVATE.chmod(0o700)
    if not CONFIG.exists():
        if KEYSTORE.exists():
            raise SystemExit('Keystore exists without its configuration; restore the matching configuration.')
        password = secrets.token_urlsafe(36)
        key_env = {**os.environ, 'MIKVEH_NEW_UPLOAD_PASSWORD': password}
        run([keytool, '-genkeypair', '-keystore', str(KEYSTORE), '-storetype', 'PKCS12',
             '-alias', 'upload', '-keyalg', 'RSA', '-keysize', '3072', '-validity', '10000',
             '-dname', 'CN=Mikveh4u Upload Key',
             '-storepass:env', 'MIKVEH_NEW_UPLOAD_PASSWORD',
             '-keypass:env', 'MIKVEH_NEW_UPLOAD_PASSWORD'], env=key_env)
        with CONFIG.open('x') as output:
            json.dump({'alias': 'upload', 'password': password}, output)
        print('Created local upload key. Back up .release-secrets securely.', flush=True)
    if not KEYSTORE.is_file():
        raise SystemExit('Missing upload keystore; restore it rather than generating a replacement.')
    CONFIG.chmod(0o600)
    KEYSTORE.chmod(0o600)
    credentials = json.loads(CONFIG.read_text())
    signing_env = {
        **os.environ,
        'MIKVEH_UPLOAD_STORE_FILE': str(KEYSTORE),
        'MIKVEH_UPLOAD_STORE_PASSWORD': credentials['password'],
        'MIKVEH_UPLOAD_KEY_ALIAS': credentials['alias'],
        'MIKVEH_UPLOAD_KEY_PASSWORD': credentials['password'],
    }
    run(['npm', 'run', 'build'])
    run(['npx', 'cap', 'sync', 'android'])
    run(['./gradlew', '--no-daemon', '--console=plain', ':app:assembleRelease',
         ':app:bundleRelease', ':app:lintRelease'], cwd=ROOT / 'android', env=signing_env)
    print('Signed APK and AAB built in android/app/build/outputs/.', flush=True)


if __name__ == '__main__':
    main()
