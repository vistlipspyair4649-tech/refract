# Refract — Android（Google Play）版

リポジトリ直下の `index.html`（Webサイト版）を、そのままアプリの中に同梱して Android アプリにしています（Capacitor）。
Webサイト版のファイルは変更しません。サイトを更新すると、次のビルドからアプリにも入ります。

## ビルド（GitHub Actions）

`main` に push するか、Actions タブの「Android (Google Play)」→「Run workflow」で実行します。
終わったら実行結果のページ下部「Artifacts」から次を取り出せます。

| 名前 | 中身 |
|---|---|
| `refract-play-bundle-…` | Google Play に提出する `.aab`（署名用の秘密情報を登録していれば署名済み） |
| `refract-test-apk-…` | スマホに直接入れて試せる `.apk`（テスト用） |

`versionCode`（Google Play が更新を見分ける番号）は実行のたびに自動で増えます。
表示用のバージョン（例 1.0.1）は `app/package.json` の `version`、または「Run workflow」の入力欄で変えられます。

## 署名用の鍵（アップロード鍵）を作る — 最初に1回だけ

Google Play に提出する `.aab` は、あなただけが持つ鍵で署名します。鍵はこのリポジトリには入れず、GitHub の「Secrets」に暗号化して預けます。

1. Java を入れる（Windows）：https://adoptium.net/ から「Temurin 21 (LTS)」の Windows 用 `.msi` を入れる
2. PowerShell を開き、鍵を置くフォルダで次を実行（パスワードを2回聞かれます。名前や組織は空欄でも可）

   ```powershell
   keytool -genkeypair -v -keystore refract-upload.jks -alias upload -keyalg RSA -keysize 4096 -validity 10000
   ```

3. 鍵ファイルを文字に変換してクリップボードへコピー

   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("refract-upload.jks")) | Set-Clipboard
   ```

4. GitHub のこのリポジトリ → Settings → Secrets and variables → Actions → 「New repository secret」で4つ登録

   | 名前 | 値 |
   |---|---|
   | `REFRACT_KEYSTORE_BASE64` | 手順3でコピーした文字（貼り付け） |
   | `REFRACT_KEYSTORE_PASSWORD` | 手順2で決めたパスワード |
   | `REFRACT_KEY_ALIAS` | `upload` |
   | `REFRACT_KEY_PASSWORD` | 手順2で決めたパスワード（同じもの） |

5. `refract-upload.jks` とパスワードは、パスワードマネージャーなど安全な場所に保管（GitHub以外にも控えを1つ）。
   Google Play の「Play アプリ署名」を使うので、万一なくしても Google に申請して鍵を作り直せます。

## アプリとしての違い（Webサイト版との差）

- ネット接続の権限を持たず、どこにも通信しません（作品は端末の中だけ）
- 「PNGで書き出し」→「保存・共有」で、Android の共有画面からフォト・ファイル・ほかのアプリへ保存できます
- Android の「戻る」でパネルやダイアログを閉じ、何も開いていなければアプリを閉じます（作品は自動保存）
- アプリの識別子（パッケージ名）は `io.github.vistlipspyair4649tech.refract`。Google Play に一度出すと変えられません

## 手元でビルドする場合（任意）

Node.js 24 以上と Android Studio が必要です。

```
cd app
npm ci
npm run sync          # index.html などをアプリに取り込む
npx cap open android  # Android Studio で開く
```
