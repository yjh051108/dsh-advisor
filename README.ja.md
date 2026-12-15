<div align="center">

<img src="promo/cover.png" alt="ADVISOR — ONE MIND WRITES. A SECOND ONE catches." width="880">

# ADVISOR for DeepSeek Harness

**One mind writes. A second one catches.**

**書くのは、ひとつの頭脳。見落としを拾うのは、もうひとつ。**

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · **日本語**

</div>

> これは日本語のクイックスタートです。現在、完全に整備されているドキュメントは [English](README.md) と [简体中文](README.zh-CN.md) です。各言語は段階的に充実させていきます。翻訳の参加は [docs/translations.md](docs/translations.md) へ。

**設計のクレジット：本プロジェクトは MiniMax Code の「エキスパートモード（Expert Mode / Advisor）」の設計を参考にしています。**ひとつのモデルが作業し、もうひとつのモデルが同じ文脈を見て、見落としを指摘し助言します。コードとドキュメントはすべて独自に実装しています。MiniMax、DeepSeek との提携・スポンサー・公式承認関係はありません。

## ADVISOR とは

DeepSeek Harness（DSH）向けの独立したオープンソース・アドバイザープラグインです。もう一つのモデルが隣に座り、メインモデルが見落とした証拠・ズレた方向・あと一歩足りない成果物を見つけ、より正しい次の一手を返します。アドバイザーは提案だけを行い、ファイルを直接編集しません。

**60 秒のショートフィルム：** [▶ 1080p30 MP4 を見る](promo/dsh-advisor-promo-1080p30.mp4) · [オフラインで触れるデモ](promo/demo/index.html) · [ポスター](promo/poster.png) · [ストーリーボード](promo/storyboard.png) · [キービジュアル 16:9](promo/cover.png) / [4:3](promo/cover-4x3.png)

3 つの現場：`EVIDENCE.`（`acme ≠ acme-prod`、1 箇所直して `200 OK`）、`DIRECTION.`（`PAGE 2 NEVER RAN.`、6 ステップ全部が間違ったファイル）、`TASTE.`（`ALMOST ≠ DONE.`、Vision Reviewer が CTA・日付・見切れた余白を指摘）。映像は画面録画ではなく、決定論的テストモデルとプリセットシナリオによるデモです。

## 主な機能

- **一度オンにすれば、すべての新規セッションでデフォルト有効。** **設定 → アドバイザー** で全体スイッチを入れると、新しいセッションに自動でアドバイザーが付きます。**デフォルトのアドバイザーモデル**を固定するか、**メインモデルに追従（メインモデルと同じ）**を選べます。
- **セッションごとの上書き**：モデルメニュー → アドバイザーから、固定モデル・推論の強さ・メインモデルに追従・「なし」を選択。過去にセッションで手動選択した内容はグローバル既定より優先されます。
- **3 つの介入タイミング**：必要なときだけ呼ぶゼロ引数 `advisor` ツール／定期レビュー（N ステップごと＋納品前）／納品前チェック。
- **ビジョン対応**：画像入力を宣言したモデルにはネイティブ画像ブロックを渡し、テキスト専用モデルには `[image omitted]` を明示。
- **ネイティブ DSH UI**：設定、モデルメニュー、アドバイザーツール行、入力欄のステータス。ライト／ダーク対応。追加ポート・テレメトリ・キー保存なし。
- **失敗時も安全**：タイムアウト、キャンセル、プロバイダーエラー、コンテキスト超過時は短い説明とともにメインモデルへ返し、処理を継続します。

## インストール

DSH `0.3.0-rc.2`（他のバージョンは未検証）と Node.js ≥ 22.12 が必要です。`lib/` はビルド済みで、実行時の npm 依存はありません。

```bash
git clone https://github.com/yjh051108/dsh-advisor.git
cd dsh-advisor
node scripts/install-profile.mjs desktop
```

スクリプトはプロファイルの `package.json` をバックアップし、このフォルダーをプロファイルの `node_modules` にリンクし、`dsh.profile.bundles` に追加します。DSH 本体のインストールは変更しません。DSH を再起動し、**設定 → アドバイザー** を開いてスイッチをオンにし、**デフォルトのアドバイザーモデル**を選ぶか、メインモデル追従のままにします。

アンインストール：`node scripts/install-profile.mjs --uninstall desktop`、またはタイムスタンプ付きバックアップを復元。GitHub Releases には手動インストール用の `.tgz` も添付しています。

## 「メインモデルに追従」とは

そのセッション（または新規セッションの既定）がメインモデル追従を選んでいる状態です。アドバイザーはそのセッションの現在のメインモデルを使い、メインモデルを変えればアドバイザーも変わります。固定モデルにしたい場合は設定ページ、またはモデルメニューのアドバイザーパネルで指定してください。詳しい解決規則：[docs/default-advisor.md](docs/default-advisor.md)（簡体字中国語）。

## プライバシーと制限

有効にすると、会話トランスクリプト（system prompt、メッセージ、ツール呼び出しと結果、ビジョン担当が保持した画像）は DSH の `ctx.llm` を通じて、あなたが選んだアドバイザーのプロバイダー／モデルにのみ送信されます。テレメトリ、追加エンドポイント、キー保存は追加しません。既定はオフで、レビューごとにプロバイダーの利用枠を消費します。

実モデルの品質・遅延・課金・画像理解はプロバイダー依存です。ユニット／UI テストは決定論的モックを使用します。DSH のカタログには「メインモデルより強い」というランキング情報はありません。本プロジェクトの設計は MiniMax Code のエキスパートモード（Expert Mode / Advisor）を参考にしたもので、コードは独自に実装しています。MiniMax および DeepSeek は本プロジェクトを運営、スポンサー、公式に承認していません。

## ビルドとテスト

```bash
npm run typecheck
npm run build
npm test   # 42 テスト
```

## 翻訳・コントリビューション

言語の状況と用語集：[docs/translations.md](docs/translations.md)。参加方法：[CONTRIBUTING.md](CONTRIBUTING.md)。ライセンス：Apache License 2.0（[LICENSE](LICENSE)）。
